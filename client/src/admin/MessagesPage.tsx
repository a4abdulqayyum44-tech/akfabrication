import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../api';
import type { Message } from '../types';
import { notify } from './toast';
import { ErrorText } from './ui';

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>();
  const [error, setError] = useState('');
  const load = useCallback(async () => setMessages(await api<Message[]>('/admin/messages')), []);
  useEffect(() => { load().catch((e) => setError(errorText(e))); }, [load]);
  async function run(action: () => Promise<unknown>, message: string) {
    setError('');
    try { await action(); await load(); notify('success', message); } catch (e) { setError(errorText(e)); notify('error', errorText(e)); }
  }
  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold">Messages</h1>
      <ErrorText>{error}</ErrorText>
      {messages?.length === 0 && <p className="text-muted">No messages yet. Messages from the contact form appear here.</p>}
      <ul className="divide-y divide-line">
        {messages?.map((m) => (
          <li key={m.id} className="py-6">
            <p className="text-lg font-semibold">{m.name}{!m.isRead && <span className="ml-2 rounded bg-ink px-2 py-0.5 text-sm text-white">New</span>}</p>
            <p className="text-muted"><a className="underline" href={`tel:${m.phone.replace(/[^\d+]/g, '')}`}>{m.phone}</a>{m.email && <>, <a className="underline" href={`mailto:${m.email}`}>{m.email}</a></>}, {new Date(m.createdAt).toLocaleString()}</p>
            <dl className="mt-2">
              {([['Service', m.service], ['Property', m.propertyType], ['Location', m.location]] as const).map(([name, value]) => value && <div key={name} className="flex gap-2"><dt className="text-muted">{name}:</dt><dd>{value}</dd></div>)}
            </dl>
            <p className="my-4 max-w-prose whitespace-pre-line break-words">{m.message}</p>
            <div className="flex gap-2">
              <button className="btn btn-plain" onClick={() => run(() => api(`/admin/messages/${m.id}`, 'PUT', { isRead: !m.isRead }), `Marked as ${m.isRead ? 'unread' : 'read'}`)}>Mark as {m.isRead ? 'unread' : 'read'}</button>
              <button className="btn btn-plain text-red-700" onClick={() => { if (window.confirm(`Delete the message from ${m.name}?`)) run(() => api(`/admin/messages/${m.id}`, 'DELETE'), 'Message deleted'); }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
