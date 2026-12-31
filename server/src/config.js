import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const envFile = path.join(serverDir, '.env');
export const distDir = path.resolve(serverDir, '../client/dist');

dotenv.config({ path: envFile, quiet: true });

// Some hosts replace the app folder on every deployment. UPLOADS_DIR keeps images outside it.
// "~" means the home folder of the hosting account.
const bundledUploads = path.join(serverDir, 'uploads');
export const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR.replace(/^~(?=$|[\\/])/, () => os.homedir()))
  : bundledUploads;
if (uploadsDir !== bundledUploads) {
  // Bring over images that came with the app, without replacing any that are already there.
  fs.mkdirSync(uploadsDir, { recursive: true });
  if (fs.existsSync(bundledUploads)) fs.cpSync(bundledUploads, uploadsDir, { recursive: true, force: false });
}

export const isProduction = process.env.NODE_ENV === 'production';
export const dbName = process.env.DB_NAME || 'react_admin_pannel';
export const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  charset: 'utf8mb4',
};
