import { ArrowDown, ArrowUp } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useBlocker } from 'react-router';
import { api, errorText, fieldErrors } from '../api';
import type { Media } from '../types';
import { notify } from './toast';

export const ErrorText = ({ children }: { children: ReactNode }) => (children ? <p role="alert" className="font-medium text-red-700">{children}</p> : null);

export type FieldDef = { name: string; label: string; type?: 'text' | 'textarea' | 'image' | 'color' | 'email' | 'select'; hint?: string; options?: string[] };

export function Field({ def, value, onChange, error }: { def: FieldDef; value: string; onChange: (value: string) => void; error?: string }) {
  if (def.type === 'image') return <ImageField label={def.label} value={value} onChange={onChange} />;
  return (
    <label className="grid gap-1.5 font-medium">
      {def.label}
      {def.type === 'select' ? <select className="field font-normal" value={value} onChange={(e) => onChange(e.target.value)}>{def.options?.map((o) => <option key={o} value={o}>{o[0].toUpperCase() + o.slice(1)}</option>)}</select>
        : def.type === 'textarea'
        ? <textarea className="field font-normal" rows={5} aria-invalid={!!error} value={value} onChange={(e) => onChange(e.target.value)} />
        : <input aria-invalid={!!error} className={def.type === 'color' ? 'h-11 w-24 rounded-md border border-line p-1' : 'field font-normal'} type={def.type ?? 'text'} value={value} onChange={(e) => onChange(e.target.value)} />}
      {error && <span className="text-sm font-semibold text-red-700">{error}</span>}
      {def.hint && <span className="text-sm font-normal text-muted">{def.hint}</span>}
    </label>
  );
}

export const Checkbox = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="flex min-h-10 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" className="size-5" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>
);

export function MoveButtons({ index, count, name, onMove, disabled }: { index: number; count: number; name: string; onMove: (to: number) => void; disabled?: boolean }) {
  return (
    <div className="flex">
      <button type="button" className="btn-icon" aria-label={`Move ${name} up`} disabled={disabled || index === 0} onClick={() => onMove(index - 1)}><ArrowUp size={18} /></button>
      <button type="button" className="btn-icon" aria-label={`Move ${name} down`} disabled={disabled || index === count - 1} onClick={() => onMove(index + 1)}><ArrowDown size={18} /></button>
    </div>
  );
}

export function moved<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

// The router supports one blocker at a time, and a page can hold several forms,
// so each form registers here and Admin runs this guard once.
const dirtyForms = new Set<string>();
export function useUnsavedGuard() {
  const blocker = useBlocker(() => dirtyForms.size > 0);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (window.confirm('Leave without saving your changes?')) blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirtyForms.size) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);
}

// Form state with saving and errors.
export function useForm<T extends object>(initial: T, save: (values: T) => Promise<unknown>, successMessage: string) {
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const id = useId();
  useEffect(() => {
    if (dirty) dirtyForms.add(id);
    return () => { dirtyForms.delete(id); };
  }, [dirty, id]);

  return {
    values, dirty, status, error, fields,
    set: (patch: Partial<T>) => { setValues((v) => ({ ...v, ...patch })); setStatus('idle'); },
    submit: async () => {
      setStatus('saving');
      setError('');
      setFields({});
      try {
        await save(values);
        setSaved(values);
        setStatus('saved');
        notify('success', successMessage);
      } catch (e) {
        setError(errorText(e));
        setFields(fieldErrors(e));
        notify('error', errorText(e));
        setStatus('idle');
      }
    },
  };
}

export function SaveBar({ form }: { form: { dirty: boolean; status: string; error: string } }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button className="btn btn-primary" disabled={!form.dirty || form.status === 'saving'}>{form.status === 'saving' ? 'Saving…' : 'Save changes'}</button>
      <span role="status" className="text-muted">{form.dirty ? 'You have unsaved changes' : form.status === 'saved' ? 'Saved' : ''}</span>
      <ErrorText>{form.error}</ErrorText>
    </div>
  );
}

export async function uploadImage(file: File, replaceId?: number) {
  const data = new FormData();
  data.append('file', file);
  return replaceId ? api<Media>(`/admin/media/${replaceId}/file`, 'PUT', data) : api<Media>('/admin/media', 'POST', data);
}

export function UploadButton({ label, onFile, disabled }: { label: string; onFile: (file: File) => void; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onFile(file); }} />
      <button type="button" className="btn btn-plain" disabled={disabled} onClick={() => input.current?.click()}>{label}</button>
    </>
  );
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [media, setMedia] = useState<Media[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const choose = (url: string) => { onChange(url); dialog.current?.close(); };

  async function open() {
    dialog.current?.showModal();
    setError('');
    try { setMedia(await api<Media[]>('/admin/media')); } catch (e) { setError(errorText(e)); }
  }
  async function upload(file: File) {
    setBusy(true);
    setError('');
    try { choose((await uploadImage(file)).url); notify('success', 'Image uploaded. Save the form to use it.'); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  }
  return (
    <div className="grid gap-1.5">
      <span className="font-medium">{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        {value && <img src={value} alt="" className="h-24 w-32 rounded-md border border-line object-contain" />}
        <button type="button" className="btn btn-plain" onClick={open}>{value ? 'Change image' : 'Choose image'}</button>
        {value && <button type="button" className="btn btn-plain" onClick={() => onChange('')}>Remove</button>}
      </div>
      <dialog ref={dialog} aria-label="Choose an image" className="m-auto w-[min(44rem,92vw)] rounded-lg p-6 backdrop:bg-black/50">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Choose an image</h2>
          <div className="flex gap-2">
            <UploadButton label={busy ? 'Uploading…' : 'Upload new'} disabled={busy} onFile={upload} />
            <button type="button" className="btn btn-plain" onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </div>
        <ErrorText>{error}</ErrorText>
        {media?.length === 0 && <p className="text-muted">No images yet. Upload one to use it here.</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {media?.map((m) => (
            <button type="button" key={m.id} onClick={() => choose(m.url)} aria-label={`Use ${m.alt || m.name}`} className={`rounded-md border-2 p-1 hover:border-ink ${m.url === value ? 'border-ink' : 'border-line'}`}>
              <img src={m.url} alt="" loading="lazy" className="aspect-square w-full object-contain" />
            </button>
          ))}
        </div>
      </dialog>
    </div>
  );
}
