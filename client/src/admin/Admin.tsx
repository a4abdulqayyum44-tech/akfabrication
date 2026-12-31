import { ExternalLink, Image, Inbox, LayoutList, LogOut, Menu, Settings as SettingsIcon, UserRound, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { api, ApiError, errorText } from '../api';
import type { SiteContent } from '../types';
import Account from './Account';
import MediaPage from './MediaPage';
import MessagesPage from './MessagesPage';
import SectionEditor from './SectionEditor';
import SectionsPage from './SectionsPage';
import SettingsPage from './SettingsPage';
import { Toaster } from './toast';
import { ErrorText, useUnsavedGuard } from './ui';

function Login({ onLogin }: { onLogin: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/auth/login', 'POST', Object.fromEntries(new FormData(event.currentTarget)));
      onLogin();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-mist p-5">
      <form onSubmit={submit} className="grid w-full max-w-sm gap-5 rounded-lg bg-white p-7">
        <h1 className="text-2xl font-semibold">Sign in to the admin</h1>
        <label className="grid gap-1.5 font-medium">Email<input className="field" name="email" type="email" required autoComplete="username" /></label>
        <label className="grid gap-1.5 font-medium">Password<input className="field" name="password" type="password" required autoComplete="current-password" /></label>
        <ErrorText>{error}</ErrorText>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}

const nav = [
  { to: '/admin/sections', label: 'Sections', icon: LayoutList },
  { to: '/admin/media', label: 'Images', icon: Image },
  { to: '/admin/messages', label: 'Messages', icon: Inbox },
  { to: '/admin/settings', label: 'Site settings', icon: SettingsIcon },
  { to: '/admin/account', label: 'Account', icon: UserRound },
];

export default function Admin() {
  const [signedIn, setSignedIn] = useState<boolean>();
  const [content, setContent] = useState<SiteContent>();
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  useUnsavedGuard();

  const reload = useCallback(async () => {
    try {
      setContent(await api<SiteContent>('/admin/content'));
      setSignedIn(true);
      setError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setSignedIn(false);
      else setError(errorText(e));
    }
  }, []);

  useEffect(() => { document.title = 'Admin'; reload(); }, [reload]);
  useEffect(() => setMenuOpen(false), [pathname]);

  if (signedIn === false) return <Login onLogin={reload} />;
  if (!content) return <main className="p-6">{error ? <><ErrorText>{error}</ErrorText><button className="btn btn-plain mt-4" onClick={reload}>Try again</button></> : 'Loading…'}</main>;

  async function logout() {
    try {
      await api('/auth/logout', 'POST');
      setContent(undefined);
      setSignedIn(false);
    } catch (e) { setError(errorText(e)); }
  }

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <Toaster />
      <aside className="border-b border-line bg-mist md:border-r md:border-b-0">
        <div className="md:sticky md:top-0">
          <div className="flex items-center justify-between p-4">
            <p className="truncate font-display text-lg font-semibold">{content.settings.siteName}</p>
            <button className="btn-icon md:hidden" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          </div>
          <nav className={`${menuOpen ? 'grid' : 'hidden'} gap-1 px-2 pb-4 md:grid`}>
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 ${isActive ? 'bg-ink text-white' : 'hover:bg-line'}`}><Icon size={18} />{label}</NavLink>
            ))}
            <a href="/" target="_blank" className="mt-4 flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-line"><ExternalLink size={18} />View website</a>
            <button onClick={logout} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left hover:bg-line"><LogOut size={18} />Sign out</button>
          </nav>
        </div>
      </aside>
      <main className="w-full max-w-4xl px-5 py-8 md:px-10">
        <ErrorText>{error}</ErrorText>
        <Routes>
          <Route path="sections" element={<SectionsPage sections={content.sections} reload={reload} />} />
          <Route path="sections/:key" element={<SectionEditor sections={content.sections} reload={reload} />} />
          <Route path="media" element={<MediaPage reload={reload} />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="settings" element={<SettingsPage settings={content.settings} reload={reload} />} />
          <Route path="account" element={<Account />} />
          <Route path="*" element={<Navigate to="/admin/sections" replace />} />
        </Routes>
      </main>
    </div>
  );
}
