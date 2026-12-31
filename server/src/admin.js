import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { uploadsDir } from './config.js';
import { getContent } from './content.js';
import { query, transaction } from './db.js';
import * as v from './validation.js';

export const adminRouter = Router();
const notFound = (res) => res.status(404).json({ error: 'Not found' });

adminRouter.get('/content', async (_req, res) => res.json(await getContent({ includeHidden: true })));

adminRouter.put('/settings', async (req, res) => {
  const data = v.settingsSchema.parse(req.body);
  await query('UPDATE settings SET data = ? WHERE id = 1', [JSON.stringify(data)]);
  res.json(data);
});

// Sections
adminRouter.put('/sections/order', async (req, res) => {
  const { order } = v.orderSchema.parse(req.body);
  await transaction(async (conn) => {
    for (const [i, key] of order.entries()) await conn.execute('UPDATE sections SET sort_order = ? WHERE section_key = ?', [i, key]);
  });
  res.json({ ok: true });
});

adminRouter.put('/sections/:key', async (req, res) => {
  const { key } = req.params;
  if (!Object.hasOwn(v.contentSchemas, key)) return notFound(res);
  const { label, visible } = v.sectionSchema.parse(req.body);
  const content = v.contentSchemas[key].parse(req.body.content);
  await query('UPDATE sections SET label = ?, visible = ?, content = ? WHERE section_key = ?', [label, visible, JSON.stringify(content), key]);
  res.json({ ok: true });
});

// Items (services, projects, steps, questions and other lists)
adminRouter.put('/sections/:key/items/order', async (req, res) => {
  const { order } = v.orderSchema.parse(req.body);
  await transaction(async (conn) => {
    for (const [i, id] of order.entries()) await conn.execute('UPDATE items SET sort_order = ? WHERE id = ? AND section_key = ?', [i, id, req.params.key]);
  });
  res.json({ ok: true });
});

adminRouter.post('/sections/:key/items', async (req, res) => {
  const { key } = req.params;
  if (!v.listSections.includes(key)) return notFound(res);
  const item = v.itemSchema.parse(req.body);
  const [{ next }] = await query('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM items WHERE section_key = ?', [key]);
  const result = await query('INSERT INTO items (section_key, title, subtitle, body, image, category, icon, details, visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [key, item.title, item.subtitle, item.body, item.image, item.category, item.icon, item.details, item.visible, next]);
  res.status(201).json({ id: result.insertId, ...item });
});

adminRouter.put('/items/:id', async (req, res) => {
  const item = v.itemSchema.parse(req.body);
  const result = await query('UPDATE items SET title = ?, subtitle = ?, body = ?, image = ?, category = ?, icon = ?, details = ?, visible = ? WHERE id = ?',
    [item.title, item.subtitle, item.body, item.image, item.category, item.icon, item.details, item.visible, req.params.id]);
  if (!result.affectedRows) return notFound(res);
  res.json({ ok: true });
});

adminRouter.delete('/items/:id', async (req, res) => {
  await query('DELETE FROM items WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// Media
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

// Decide the type from the file's own bytes, not the name the browser sent.
function imageExtension(buffer) {
  const hex = buffer.subarray(0, 8).toString('hex');
  if (hex.startsWith('ffd8ff')) return '.jpg';
  if (hex === '89504e470d0a1a0a') return '.png';
  if (hex.startsWith('474946383961') || hex.startsWith('474946383761')) return '.gif';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return '.webp';
  return null;
}

async function saveUpload(req, res) {
  const extension = req.file && imageExtension(req.file.buffer);
  if (!extension) {
    res.status(400).json({ error: 'Choose a JPG, PNG, WebP or GIF image' });
    return null;
  }
  const name = randomUUID() + extension;
  await fs.writeFile(path.join(uploadsDir, name), req.file.buffer);
  // Browsers send file names as UTF-8; multer decodes them as latin1.
  return { url: `/uploads/${name}`, name: Buffer.from(req.file.originalname, 'latin1').toString('utf8').slice(0, 255), size: req.file.size };
}

const removeFile = (url) => fs.rm(path.join(uploadsDir, path.basename(url)), { force: true });

adminRouter.get('/media', async (_req, res) => {
  res.json(await query('SELECT id, url, original_name AS name, alt, size FROM media ORDER BY id DESC'));
});

adminRouter.post('/media', upload.single('file'), async (req, res) => {
  const file = await saveUpload(req, res);
  if (!file) return;
  const result = await query('INSERT INTO media (url, original_name, size) VALUES (?, ?, ?)', [file.url, file.name, file.size]);
  res.status(201).json({ id: result.insertId, alt: '', ...file });
});

adminRouter.put('/media/:id', async (req, res) => {
  const { alt } = v.altSchema.parse(req.body);
  await query('UPDATE media SET alt = ? WHERE id = ?', [alt, req.params.id]);
  res.json({ ok: true });
});

// Swap the file and update every place that shows it.
adminRouter.put('/media/:id/file', upload.single('file'), async (req, res) => {
  const [old] = await query('SELECT url FROM media WHERE id = ?', [req.params.id]);
  if (!old) return notFound(res);
  const file = await saveUpload(req, res);
  if (!file) return;
  await transaction(async (conn) => {
    await conn.execute('UPDATE media SET url = ?, original_name = ?, size = ? WHERE id = ?', [file.url, file.name, file.size, req.params.id]);
    await conn.execute('UPDATE settings SET data = REPLACE(data, ?, ?)', [old.url, file.url]);
    await conn.execute('UPDATE sections SET content = REPLACE(content, ?, ?)', [old.url, file.url]);
    await conn.execute('UPDATE items SET image = ? WHERE image = ?', [file.url, old.url]);
  });
  await removeFile(old.url);
  res.json({ ok: true });
});

adminRouter.delete('/media/:id', async (req, res) => {
  const [media] = await query('SELECT url FROM media WHERE id = ?', [req.params.id]);
  if (!media) return notFound(res);
  const { settings, sections } = await getContent({ includeHidden: true });
  const usedIn = sections.filter((s) => Object.values(s.content).includes(media.url) || s.items.some((i) => i.image === media.url)).map((s) => s.label);
  if (settings.logo === media.url) usedIn.push('Logo');
  if (usedIn.length) return res.status(409).json({ error: `This image is used in: ${usedIn.join(', ')}. Remove it there first, or use Replace.` });
  await query('DELETE FROM media WHERE id = ?', [req.params.id]);
  await removeFile(media.url);
  res.json({ ok: true });
});

// Messages
adminRouter.get('/messages', async (_req, res) => {
  const rows = await query('SELECT id, name, phone, email, service, property_type AS propertyType, location, message, is_read, created_at FROM messages ORDER BY id DESC LIMIT 500');
  res.json(rows.map(({ is_read, created_at, ...m }) => ({ ...m, isRead: Boolean(is_read), createdAt: created_at })));
});

adminRouter.put('/messages/:id', async (req, res) => {
  const { isRead } = v.readSchema.parse(req.body);
  await query('UPDATE messages SET is_read = ? WHERE id = ?', [isRead, req.params.id]);
  res.json({ ok: true });
});

adminRouter.delete('/messages/:id', async (req, res) => {
  await query('DELETE FROM messages WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});
