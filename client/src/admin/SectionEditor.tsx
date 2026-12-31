import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { api, errorText } from '../api';
import { icons } from '../site/icons';
import type { Item, Section, SectionKey } from '../types';
import { notify } from './toast';
import { Checkbox, ErrorText, Field, moved, MoveButtons, SaveBar, useForm, type FieldDef } from './ui';

const iconNames = Object.keys(icons);
const base: FieldDef[] = [{ name: 'eyebrow', label: 'Small line above the heading' }, { name: 'heading', label: 'Heading' }];
const highlight: FieldDef = { name: 'highlight', label: 'Heading, colored part' };
const text: FieldDef = { name: 'text', label: 'Text', type: 'textarea' };
const image: FieldDef = { name: 'image', label: 'Image', type: 'image' };
const button: FieldDef[] = [{ name: 'buttonLabel', label: 'Button text' }, { name: 'buttonLink', label: 'Button link', hint: 'Use #contact to jump to the contact form, or a full link.' }];
const button2: FieldDef[] = [{ name: 'button2Label', label: 'Second button text' }, { name: 'button2Link', label: 'Second button link' }];
const list: FieldDef[] = [{ name: 'listTitle', label: 'List title' }, { name: 'list', label: 'List', type: 'textarea', hint: 'One per line.' }];

const facts: FieldDef = { name: 'facts', label: 'Facts', type: 'textarea', hint: 'One per line, as: Label | Value' };
const seo: FieldDef[] = [{ name: 'seoTitle', label: 'Page title for Google', hint: 'Also shown in the browser tab.' }, { name: 'seoDescription', label: 'Page description for Google', type: 'textarea' }];

const sectionFields: Record<SectionKey, FieldDef[]> = {
  hero: [...base, highlight, text, ...button, ...button2, { ...image, label: 'Background image' }, facts, { name: 'cardImage', label: 'Small image', type: 'image' }, { name: 'cardLabel', label: 'Small image label' }, ...list],
  about: [...base, text, { name: 'text2', label: 'Second paragraph', type: 'textarea' }, { name: 'quote', label: 'Highlighted paragraph', type: 'textarea' }, { ...image, label: 'Large image' }, { name: 'image2', label: 'Small image', type: 'image' }, { name: 'badgeTop', label: 'Badge, top line' }, { name: 'badgeNumber', label: 'Badge, large number' }, { name: 'badgeBottom', label: 'Badge, bottom line' }, ...list, ...button],
  services: [...base, text, ...button, { name: 'linkLabel', label: 'Link text on each service' }],
  why: [...base, { ...highlight, label: 'Colored line under the heading' }, text, image, { name: 'imageLabel', label: 'Image label' }],
  portfolio: [...base, text, ...button],
  process: [...base, text],
  cta: [...base, highlight, text, ...button, ...button2, { name: 'circleLabel', label: 'Round button text' }, { name: 'note', label: 'Small line at the bottom' }, { ...image, label: 'Background image' }],
  about_intro: [...base, highlight, text, ...button, image, facts, ...seo],
  about_story: [...base, text, { name: 'quote', label: 'Highlighted sentence', type: 'textarea' }, image],
  about_values: [...base, text],
  about_clients: [...base, text],
  services_intro: [...base, highlight, text, ...button, ...seo],
  services_list: [...base, text, { name: 'listTitle', label: 'Title above each list' }, { name: 'linkLabel', label: 'Button text on each service' }],
  services_prepare: [...base, text, image],
  services_faq: [...base, text],
  contact: [...base, text, { name: 'infoTitle', label: 'Contact box title' }, { name: 'formTitle', label: 'Form title' }, { name: 'formText', label: 'Form text' }, { name: 'propertyTypes', label: 'Property types in the form', type: 'textarea', hint: 'One per line.' }, { name: 'privacy', label: 'Privacy note' }],
};
const title: FieldDef = { name: 'title', label: 'Title' };
const body: FieldDef = { name: 'body', label: 'Description', type: 'textarea' };
const itemConfig: Partial<Record<SectionKey, { title: string; one: string; fields: FieldDef[] }>> = {
  services: { title: 'Services', one: 'service', fields: [title, body, image, { name: 'details', label: 'Typical work (Services page)', type: 'textarea', hint: 'One per line.' }] },
  why: { title: 'Reasons', one: 'reason', fields: [title, body, { name: 'icon', label: 'Icon', type: 'select', options: iconNames }] },
  portfolio: { title: 'Projects', one: 'project', fields: [title, { name: 'subtitle', label: 'Small label' }, { name: 'category', label: 'Filter group', hint: 'Projects with the same group share one filter button.' }, image] },
  process: { title: 'Steps', one: 'step', fields: [title, body] },
  about_values: { title: 'Points', one: 'point', fields: [title, body] },
  about_clients: { title: 'Customer types', one: 'customer type', fields: [title, body, image] },
  services_prepare: { title: 'Checklist', one: 'checklist item', fields: [title, body] },
  services_faq: { title: 'Questions', one: 'question', fields: [{ ...title, label: 'Question' }, { ...body, label: 'Answer' }] },
};
type Values = Omit<Item, 'id'>;
const emptyItem: Values = { title: '', subtitle: '', body: '', image: '', category: '', icon: iconNames[0], details: '', visible: true };

function ItemForm({ item, fields, onSave, onClose, successMessage }: { successMessage: string; item: Values; fields: FieldDef[]; onSave: (values: Values) => Promise<unknown>; onClose: () => void }) {
  const { title, subtitle, body, image, category, icon, details, visible } = item;
  const form = useForm<Values>({ title, subtitle, body, image, category, icon, details, visible }, onSave, successMessage);
  return (
    <form className="my-3 grid gap-5 rounded-lg bg-mist p-5" onSubmit={(e) => { e.preventDefault(); form.submit(); }}>
      {fields.map((def) => <Field key={def.name} def={def} error={form.fields[def.name]} value={String(form.values[def.name as keyof Values])} onChange={(value) => form.set({ [def.name]: value })} />)}
      <Checkbox label="Show on website" checked={form.values.visible} onChange={(visible) => form.set({ visible })} />
      <SaveBar form={form} />
      <button type="button" className="btn btn-plain justify-self-start" onClick={() => { if (!form.dirty || window.confirm('Close without saving your changes?')) onClose(); }}>Close</button>
    </form>
  );
}

function Items({ section, reload }: { section: Section; reload: () => Promise<void> }) {
  const config = itemConfig[section.key]!;
  const [open, setOpen] = useState<number | 'new' | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { items } = section;

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError('');
    try { await action(); await reload(); notify('success', message); } catch (e) { setError(errorText(e)); notify('error', errorText(e)); }
    setBusy(false);
  }
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">{config.title}</h2>
        <button className="btn btn-primary" disabled={open !== null} onClick={() => setOpen('new')}>Add {config.one}</button>
      </div>
      <ErrorText>{error}</ErrorText>
      {open === 'new' && <ItemForm successMessage={`New ${config.one} added successfully`} item={emptyItem} fields={config.fields} onClose={() => setOpen(null)}
        onSave={async (values) => { await api(`/admin/sections/${section.key}/items`, 'POST', values); setOpen(null); await reload(); }} />}
      {items.length === 0 && open !== 'new' && <p className="text-muted">Nothing here yet. Add your first {config.one}.</p>}
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item, i) => (
          <li key={item.id} className="py-3">
            <div className="flex flex-wrap items-center gap-3">
              <MoveButtons index={i} count={items.length} name={item.title} disabled={busy}
                onMove={(to) => run(() => api(`/admin/sections/${section.key}/items/order`, 'PUT', { order: moved(items, i, to).map((x) => x.id) }), 'Order updated')} />
              {item.image && <img src={item.image} alt="" className="size-12 rounded object-cover" />}
              <p className="min-w-32 flex-1 font-semibold">{item.title}{!item.visible && <span className="ml-2 rounded bg-line px-2 py-0.5 text-sm font-medium">Hidden</span>}</p>
              <button className="btn btn-plain" disabled={open !== null} onClick={() => setOpen(item.id)}>Edit</button>
              <button className="btn btn-plain text-red-700" disabled={busy || open !== null} onClick={() => { if (window.confirm(`Delete "${item.title}"? This cannot be undone.`)) run(() => api(`/admin/items/${item.id}`, 'DELETE'), `"${item.title}" deleted`); }}>Delete</button>
            </div>
            {open === item.id && <ItemForm successMessage={`${config.one[0].toUpperCase() + config.one.slice(1)} updated successfully`} item={item} fields={config.fields} onClose={() => setOpen(null)}
              onSave={async (values) => { await api(`/admin/items/${item.id}`, 'PUT', values); await reload(); }} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Editor({ section, reload }: { section: Section; reload: () => Promise<void> }) {
  const form = useForm({ label: section.label, visible: section.visible, content: section.content }, async (values) => {
    await api(`/admin/sections/${section.key}`, 'PUT', values);
    await reload();
  }, `${section.label} section updated successfully`);
  const { label, visible, content } = form.values;
  const inMenu = ['hero', 'about_intro', 'services_intro', 'portfolio', 'contact'].includes(section.key);
  return (
    <>
      <Link to="/admin/sections" className="underline underline-offset-4">All sections</Link>
      <h1 className="mt-3 mb-6 text-3xl font-semibold">{section.label}</h1>
      <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); form.submit(); }}>
        <Field def={{ name: 'label', label: inMenu ? 'Name in the menu' : 'Section name', hint: section.key.endsWith('_intro') ? 'Hiding this section also removes the page from the menu.' : inMenu ? undefined : 'Only shown here in the admin.' }} error={form.fields.label} value={label} onChange={(value) => form.set({ label: value })} />
        {sectionFields[section.key].map((def) => <Field key={def.name} def={def} error={form.fields[def.name]} value={content[def.name] ?? ''} onChange={(value) => form.set({ content: { ...content, [def.name]: value } })} />)}
        <Checkbox label="Show on website" checked={visible} onChange={(value) => form.set({ visible: value })} />
        <SaveBar form={form} />
      </form>
      {section.key === 'services_list' && <p className="mt-10 rounded-lg bg-mist p-5">This page shows the same services as the home page. <Link className="font-semibold underline underline-offset-4" to="/admin/sections/services">Edit the services</Link></p>}
      {section.key in itemConfig && <Items section={section} reload={reload} />}
    </>
  );
}

export default function SectionEditor({ sections, reload }: { sections: Section[]; reload: () => Promise<void> }) {
  const { key } = useParams();
  const section = sections.find((s) => s.key === key);
  return section ? <Editor key={section.key} section={section} reload={reload} /> : <Navigate to="/admin/sections" replace />;
}
