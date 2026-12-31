// Creates server/.env, the database, tables, sample content and first admin.
// Safe to run again: it never overwrites existing content or accounts.
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { dbConfig, dbName, envFile, uploadsDir } from './config.js';
import * as seed from './seed.js';

if (!fs.existsSync(envFile)) {
  fs.writeFileSync(envFile, `PORT=4000
DB_HOST=${dbConfig.host}
DB_PORT=3306
DB_USER=${dbConfig.user}
DB_PASSWORD=${dbConfig.password}
DB_NAME=${dbName}
JWT_SECRET=${randomBytes(48).toString('hex')}
# Used only by "npm run setup" to create the first admin account.
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=${randomBytes(9).toString('base64url')}
TRUST_PROXY=0
`);
  dotenv.config({ path: envFile, quiet: true });
  console.log('Created server/.env');
}

let conn;
try {
  conn = await mysql.createConnection({ ...dbConfig, multipleStatements: true });
} catch (error) {
  console.error(`\nCould not connect to MySQL at ${dbConfig.host}:${dbConfig.port} (${error.code}).`);
  console.error('Start MySQL in the XAMPP Control Panel, check the DB_ values in server/.env, then run "npm run setup" again.\n');
  process.exit(1);
}

await conn.query(`CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(dbName)} CHARACTER SET utf8mb4`);
await conn.changeUser({ database: dbName });
await conn.query(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

// Add columns that newer versions need to a database made by an older one.
for (const [table, column, definition] of [
  ['sections', 'page', "VARCHAR(20) NOT NULL DEFAULT 'home' AFTER section_key"],
  ['items', 'details', "VARCHAR(2000) NOT NULL DEFAULT '' AFTER icon"],
]) {
  const [found] = await conn.query('SELECT 1 FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?', [dbName, table, column]);
  if (found.length) continue;
  await conn.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  // Only on this first upgrade, so text cleared later in the admin stays cleared.
  if (column === 'details') {
    for (const item of seed.sections.find((s) => s.key === 'services').items) {
      await conn.query("UPDATE items SET details = ? WHERE section_key = 'services' AND title = ?", [item.details, item.title]);
    }
  }
  console.log(`Added ${table}.${column}`);
}

async function ensureImage(url) {
  const image = seed.images.find((i) => url === `/uploads/${i.file}`);
  if (!image) return;
  const [found] = await conn.query('SELECT id FROM media WHERE url = ?', [url]);
  if (found.length) return;
  const source = new URL(`../seed-images/${image.file}`, import.meta.url);
  fs.copyFileSync(source, path.join(uploadsDir, image.file));
  await conn.query('INSERT INTO media (url, original_name, alt, size) VALUES (?, ?, ?, ?)', [url, image.file, image.alt, fs.statSync(source).size]);
}

// Add only what is missing. Sections already in the database are never changed.
await conn.beginTransaction();
await conn.query('INSERT IGNORE INTO settings (id, data) VALUES (1, ?)', [JSON.stringify(seed.settings)]);
for (const [order, section] of seed.sections.entries()) {
  const [found] = await conn.query('SELECT section_key FROM sections WHERE section_key = ?', [section.key]);
  if (found.length) continue;
  for (const value of Object.values(section.content)) await ensureImage(value);
  await conn.query('INSERT INTO sections (section_key, page, label, content, sort_order) VALUES (?, ?, ?, ?, ?)',
    [section.key, section.page ?? 'home', section.label, JSON.stringify(section.content), order]);
  for (const [itemOrder, item] of (section.items ?? []).entries()) {
    await ensureImage(item.image);
    await conn.query('INSERT INTO items (section_key, title, subtitle, body, image, category, icon, details, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [section.key, item.title, item.subtitle ?? '', item.body, item.image ?? '', item.category ?? '', item.icon ?? '', item.details ?? '', itemOrder]);
  }
  console.log(`Added section: ${section.page ?? 'home'} / ${section.label}`);
}
await conn.commit();

const [admins] = await conn.query('SELECT id FROM admins');
if (!admins.length) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env, then run setup again.');
    process.exit(1);
  }
  await conn.query('INSERT INTO admins (email, password_hash) VALUES (?, ?)',
    [ADMIN_EMAIL.toLowerCase(), await bcrypt.hash(ADMIN_PASSWORD, 12)]);
  console.log(`Created admin account ${ADMIN_EMAIL}. The password is ADMIN_PASSWORD in server/.env`);
}
await conn.end();
console.log('Setup complete. Start the site with "npm run dev".');
