import fs from 'node:fs/promises';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import { ZodError } from 'zod';
import { adminRouter } from './admin.js';
import { authRouter, requireAdmin } from './auth.js';
import { distDir, isProduction, uploadsDir } from './config.js';
import { getContent, getSettings } from './content.js';
import { parseJson, query } from './db.js';
import { messageSchema } from './validation.js';

if ((process.env.JWT_SECRET ?? '').length < 32) {
  console.error('JWT_SECRET is missing or too short. Run "npm run setup" first.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));
app.use(helmet({
  contentSecurityPolicy: { directives: { frameSrc: ['https://www.google.com'], upgradeInsecureRequests: null } },
}));
// Keeps every page and image out of search results. See also client/index.html.
app.use((_req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next(); });
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

app.use('/uploads', express.static(uploadsDir, { immutable: true, maxAge: '1y', dotfiles: 'ignore', fallthrough: false }));

app.get('/api/site', async (_req, res) => res.json(await getContent()));

const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, skipFailedRequests: true, message: { error: 'Too many messages. Please try again later.' } });
app.post('/api/messages', contactLimiter, async (req, res) => {
  const { website, ...m } = messageSchema.parse(req.body);
  // "website" is a hidden field that only bots fill in.
  if (!website) await query('INSERT INTO messages (name, phone, email, service, property_type, location, message) VALUES (?, ?, ?, ?, ?, ?, ?)', [m.name, m.phone, m.email, m.service, m.propertyType, m.location, m.message]);
  res.status(201).json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/admin', requireAdmin, adminRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

if (isProduction) {
  const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  app.use(express.static(distDir, { index: false }));
  // Put the SEO text in the HTML itself so search engines and link previews see it.
  app.get('/{*path}', async (req, res) => {
    const page = req.path.match(/^\/(about|services)\/?$/)?.[1];
    const isPage = req.path === '/' || page || /^\/admin(\/|$)/.test(req.path);
    let { seoTitle, seoDescription } = await getSettings();
    if (page) {
      const [intro] = await query('SELECT content FROM sections WHERE section_key = ?', [`${page}_intro`]);
      const content = intro ? parseJson(intro.content) : {};
      seoTitle = content.seoTitle || seoTitle;
      seoDescription = content.seoDescription || seoDescription;
    }
    const title = escapeHtml(seoTitle);
    const description = escapeHtml(seoDescription);
    const head = `<title>${title}</title><meta name="description" content="${description}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}">`;
    res.status(isPage ? 200 : 404).type('html').send(template.replace(/<title>.*?<\/title>/, () => head));
  });
}

app.use((error, _req, res, _next) => {
  if (error instanceof ZodError) {
    // One message per field, so the form can show each beside its input.
    const fields = {};
    for (const issue of error.issues) fields[issue.path.at(-1) ?? 'form'] ??= issue.message;
    return res.status(400).json({ error: 'Not saved. Please correct the fields marked in red.', fields });
  }
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'Images can be up to 5 MB' : 'Upload failed' });
  }
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: 'Invalid request' });
  console.error(error);
  res.status(500).json({ error: error.code === 'ECONNREFUSED' ? 'The database is not running' : 'Something went wrong on the server' });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));

// Says in the log straight away whether the database settings are right.
query('SELECT COUNT(*) AS total FROM sections').then(
  ([{ total }]) => console.log(`Database connected (${total} sections)`),
  (error) => console.error(`Database problem: ${error.code ?? ''} ${error.message}`),
);
