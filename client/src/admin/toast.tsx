import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useSyncExternalStore } from 'react';

type Toast = { id: number; kind: 'success' | 'error'; text: string };
let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const update = (next: Toast[]) => { toasts = next; listeners.forEach((listener) => listener()); };
const dismiss = (id: number) => update(toasts.filter((t) => t.id !== id));
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

// Shows a message in the corner. Only the newest is kept, so old results never mislead.
export function notify(kind: Toast['kind'], text: string) {
  const id = nextId++;
  update([{ id, kind, text }]);
  setTimeout(() => dismiss(id), kind === 'success' ? 4000 : 8000);
}

export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => toasts);
  return (
    <div aria-live="assertive" className="fixed inset-x-4 top-4 z-50 grid justify-items-end gap-3 sm:left-auto sm:right-6 sm:top-6">
      {list.map((t) => (
        <div key={t.id} data-toast={t.kind} className={`flex w-full max-w-sm items-start gap-3 rounded-md p-4 font-medium text-white shadow-lg ${t.kind === 'success' ? 'bg-green-800' : 'bg-red-800'}`}>
          {t.kind === 'success' ? <CircleCheck className="shrink-0" aria-hidden /> : <CircleAlert className="shrink-0" aria-hidden />}
          <p className="flex-1">{t.text}</p>
          <button aria-label="Close message" onClick={() => dismiss(t.id)}><X size={20} /></button>
        </div>
      ))}
    </div>
  );
}
