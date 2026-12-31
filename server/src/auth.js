import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { isProduction } from './config.js';
import { query } from './db.js';
import { loginSchema, passwordSchema } from './validation.js';

const COOKIE = 'admin_session';
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: isProduction, path: '/' };
const WEEK = 7 * 24 * 60 * 60;
// Compared against when the email is unknown, so timing does not reveal it.
const dummyHash = bcrypt.hashSync('unused', 12);

function startSession(res, admin) {
  const token = jwt.sign({ sub: String(admin.id), v: admin.token_version }, process.env.JWT_SECRET, { expiresIn: WEEK });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK * 1000 });
}

export async function requireAdmin(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies[COOKIE] ?? '', process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Please sign in' });
  }
  const [admin] = await query('SELECT * FROM admins WHERE id = ?', [payload.sub]);
  if (!admin || admin.token_version !== payload.v) return res.status(401).json({ error: 'Please sign in' });
  req.admin = admin;
  next();
}

export const authRouter = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, message: { error: 'Too many attempts. Try again in 15 minutes.' } });

authRouter.post('/login', limiter, async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const [admin] = await query('SELECT * FROM admins WHERE email = ?', [email.toLowerCase()]);
  const matches = await bcrypt.compare(password, admin?.password_hash ?? dummyHash);
  if (!admin || !matches) return res.status(401).json({ error: 'Wrong email or password' });
  startSession(res, admin);
  res.json({ email: admin.email });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions).json({ ok: true });
});

authRouter.get('/me', requireAdmin, (req, res) => res.json({ email: req.admin.email }));

authRouter.put('/password', limiter, requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = passwordSchema.parse(req.body);
  if (!(await bcrypt.compare(currentPassword, req.admin.password_hash))) {
    return res.status(400).json({ error: 'Current password is wrong' });
  }
  // Raising token_version signs out every other device.
  const version = req.admin.token_version + 1;
  await query('UPDATE admins SET password_hash = ?, token_version = ? WHERE id = ?', [await bcrypt.hash(newPassword, 12), version, req.admin.id]);
  startSession(res, { id: req.admin.id, token_version: version });
  res.json({ ok: true });
});
