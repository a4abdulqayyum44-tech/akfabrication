import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../api';
import type { Media } from '../types';
import { notify } from './toast';
import { ErrorText, UploadButton, uploadImage } from './ui';

function AltField({ media, onError }: { media: Media; onError: (text: string) => void }) {
  const [alt, setAlt] = useState(media.alt);
  const [saved, setSaved] = useState(media.alt);
  async function save() {
    if (alt === saved) return;
    try { await api(`/admin/media/${media.id}`, 'PUT', { alt }); setSaved(alt); notify('success', 'Image description saved'); } catch (e) { onError(errorText(e)); notify('error', errorText(e)); }
  }
  return (
    <label className="grid gap-1 text-sm font-medium">Description
      <input className="field font-normal" value={alt} maxLength={255} onChange={(e) => setAlt(e.target.value)} onBlur={save} />
      <span role="status" className="font-normal text-muted">{alt !== saved ? 'Not saved yet' : alt ? 'Saved' : 'Describe it for screen readers'}</span>
    </label>
  );
}

export default function MediaPage({ reload }: { reload: () => Promise<void> }) {
  const [media, setMedia] = useState<Media[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => setMedia(await api<Media[]>('/admin/media')), []);
  useEffect(() => { load().catch((e) => setError(errorText(e))); }, [load]);

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError('');
    try { await action(); await load(); await reload(); notify('success', message); } catch (e) { setError(errorText(e)); notify('error', errorText(e)); }
    setBusy(false);
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-semibold">Images</h1><p className="mt-2 text-muted">JPG, PNG, WebP or GIF, up to 5 MB each.</p></div>
        <UploadButton label={busy ? 'Working…' : 'Upload image'} disabled={busy} onFile={(file) => run(() => uploadImage(file), 'Image uploaded successfully')} />
      </div>
      <ErrorText>{error}</ErrorText>
      {media?.length === 0 && <p className="text-muted">No images yet. Upload one, then choose it in a section.</p>}
      <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {media?.map((m) => (
          <li key={m.id} className="grid content-start gap-3">
            <img src={m.url} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full rounded-md bg-mist object-contain" />
            <p className="truncate text-sm text-muted" title={m.name}>{m.name} ({Math.ceil(m.size / 1024)} KB)</p>
            <AltField media={m} onError={setError} />
            <div className="flex gap-2">
              <UploadButton label="Replace" disabled={busy} onFile={(file) => run(() => uploadImage(file, m.id), 'Image replaced everywhere it is used')} />
              <button className="btn btn-plain text-red-700" disabled={busy} onClick={() => { if (window.confirm('Delete this image? This cannot be undone.')) run(() => api(`/admin/media/${m.id}`, 'DELETE'), 'Image deleted'); }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
