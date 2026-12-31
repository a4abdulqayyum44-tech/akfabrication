import { api } from '../api';
import type { Settings } from '../types';
import { Field, SaveBar, useForm, type FieldDef } from './ui';

const groups: { title: string; fields: (FieldDef & { name: keyof Settings })[] }[] = [
  { title: 'Brand', fields: [{ name: 'siteName', label: 'Business name' }, { name: 'logoMark', label: 'Letters in the logo square' }, { name: 'tagline', label: 'Line under the name' }, { name: 'logo', label: 'Logo image (optional)', type: 'image' }, { name: 'primaryColor', label: 'Accent color', type: 'color' }, { name: 'footerText', label: 'Footer text', type: 'textarea' }] },
  { title: 'Contact details', fields: [{ name: 'phone', label: 'Phone' }, { name: 'email', label: 'Email', type: 'email' }, { name: 'address', label: 'Address' }, { name: 'hours', label: 'Opening hours' }, { name: 'mapUrl', label: 'Google Map', hint: 'In Google Maps choose Share, then Embed a map, and paste the code here.' }] },
  { title: 'Social links', fields: [{ name: 'facebook', label: 'Facebook' }, { name: 'instagram', label: 'Instagram' }, { name: 'linkedin', label: 'LinkedIn' }, { name: 'youtube', label: 'YouTube' }, { name: 'whatsapp', label: 'WhatsApp', hint: 'For example https://wa.me/ followed by your number.' }] },
  { title: 'Search engines', fields: [{ name: 'seoTitle', label: 'Page title', hint: 'Shown in the browser tab and in search results.' }, { name: 'seoDescription', label: 'Description', type: 'textarea' }] },
];

export default function SettingsPage({ settings, reload }: { settings: Settings; reload: () => Promise<void> }) {
  const form = useForm(settings, async (values) => { await api('/admin/settings', 'PUT', values); await reload(); }, 'Site settings updated successfully');
  return (
    <form onSubmit={(e) => { e.preventDefault(); form.submit(); }}>
      <h1 className="mb-6 text-3xl font-semibold">Site settings</h1>
      {groups.map((group) => (
        <fieldset key={group.title} className="mb-10 grid gap-5">
          <legend className="mb-4 font-display text-xl font-semibold">{group.title}</legend>
          {group.fields.map((def) => <Field key={def.name} def={def} error={form.fields[def.name]} value={form.values[def.name]} onChange={(value) => form.set({ [def.name]: value })} />)}
        </fieldset>
      ))}
      <div className="sticky bottom-0 border-t border-line bg-white py-4"><SaveBar form={form} /></div>
    </form>
  );
}
