import { useState } from 'react';
import { Link } from 'react-router';
import { api, errorText } from '../api';
import type { Page, Section } from '../types';
import { notify } from './toast';
import { ErrorText, moved, MoveButtons } from './ui';

const pages: { page: Page; title: string; note?: string }[] = [
  { page: 'home', title: 'Home page' },
  { page: 'about', title: 'About Us page', note: 'The Contact Us section from the home page is added at the end.' },
  { page: 'services', title: 'Services page', note: 'The Contact Us section from the home page is added at the end.' },
];

export default function SectionsPage({ sections, reload }: { sections: Section[]; reload: () => Promise<void> }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError('');
    try { await action(); await reload(); notify('success', message); } catch (e) { setError(errorText(e)); notify('error', errorText(e)); }
    setBusy(false);
  }
  return (
    <>
      <h1 className="text-3xl font-semibold">Pages and sections</h1>
      <p className="mt-2 text-muted">This is the order visitors see. Hidden sections stay here but do not appear on the website.</p>
      <ErrorText>{error}</ErrorText>
      {pages.map(({ page, title, note }) => {
        const list = sections.filter((s) => s.page === page);
        return (
      <section key={page} className="mt-10">
      <h2 className="text-2xl">{title}</h2>
      {note && <p className="text-muted">{note}</p>}
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {list.map((s, i) => (
          <li key={s.key} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
            <MoveButtons index={i} count={list.length} name={s.label} disabled={busy}
              onMove={(to) => run(() => api('/admin/sections/order', 'PUT', { order: moved(list, i, to).map((x) => x.key) }), 'Section order updated')} />
            <div className="min-w-40 flex-1">
              <p className="font-semibold">{s.label}{!s.visible && <span className="ml-2 rounded bg-line px-2 py-0.5 text-sm font-medium">Hidden</span>}</p>
              <p className="line-clamp-1 text-muted">{s.content.heading}</p>
            </div>
            <button className="btn btn-plain" disabled={busy} onClick={() => run(() => api(`/admin/sections/${s.key}`, 'PUT', { label: s.label, content: s.content, visible: !s.visible }), s.visible ? `${s.label} is now hidden from the website` : `${s.label} is now shown on the website`)}>{s.visible ? 'Hide' : 'Show'}</button>
            <Link className="btn btn-primary" to={`/admin/sections/${s.key}`}>Edit</Link>
          </li>
        ))}
      </ul>
      </section>
        );
      })}
    </>
  );
}
