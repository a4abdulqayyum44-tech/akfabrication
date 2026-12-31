import { CircleCheck, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { api, errorText, fieldErrors } from '../api';
import type { Settings } from '../types';
import { ButtonBody, buttonClass, Eyebrow, lines, telLink } from './parts';
import type { SectionProps } from './sections';

const Labelled = ({ label, wide, error, children }: { label: string; wide?: boolean; error?: string; children: ReactNode }) => (
  <label className={`grid content-start gap-2.5 text-xs font-bold tracking-[.06em] uppercase ${wide ? 'sm:col-span-2' : ''}`}>{label}{children}{error && <span className="text-sm font-semibold tracking-normal text-red-700 normal-case">{error}</span>}</label>
);

function Info({ settings, title }: { settings: Settings; title: string }) {
  const rows = [
    { label: 'Phone', value: settings.phone, icon: Phone, href: telLink(settings.phone) },
    { label: 'Email', value: settings.email, icon: Mail, href: `mailto:${settings.email}` },
    { label: 'Location', value: settings.address, icon: MapPin },
    { label: 'Hours', value: settings.hours, icon: Clock },
  ].filter((row) => row.value);
  return (
    <div className="flex flex-col bg-ink p-6 text-white sm:p-11">
      <h3 className="mb-6 text-4xl leading-9 uppercase">{title}</h3>
      <dl className="grid gap-3">
        {rows.map(({ label, value, icon: Icon, href }) => (
          <div key={label} className="flex gap-[18px]">
            <span className="grid h-12 w-[22px] shrink-0 place-items-center rounded-[1px] bg-brand text-on-brand"><Icon size={20} strokeWidth={1.8} aria-hidden /></span>
            <div className="min-w-0 flex-1 border-b border-white pb-2">
              <dt className="label text-fog">{label}</dt>
              <dd className="text-lg font-semibold break-words">{href ? <a href={href} className="underline-offset-4 hover:underline">{value}</a> : value}</dd>
            </div>
          </div>
        ))}
      </dl>
      {settings.mapUrl
        ? <iframe src={settings.mapUrl} title="Map" loading="lazy" className="mt-8 min-h-[340px] w-full flex-1" />
        : (
          <div aria-hidden className="relative mt-8 grid min-h-[340px] flex-1 place-content-center justify-items-center gap-3 overflow-hidden bg-[#1e2125] [background-image:linear-gradient(#ffffff40_1px,transparent_1px),linear-gradient(90deg,#ffffff40_1px,transparent_1px)] [background-size:40px_40px]">
            <span className="absolute top-2/3 -left-4 h-2.5 w-[120%] origin-left rotate-[18deg] bg-[#59616c]" />
            <span className="relative grid size-14 place-items-center rounded-full bg-brand text-on-brand ring-[12px] ring-brand/40"><MapPin size={24} /></span>
            <span className="label relative mt-2 bg-ink px-2.5 py-2">{settings.address}</span>
          </div>
        )}
    </div>
  );
}

export default function Contact({ section: { content }, sections, settings, number, service, onService }: SectionProps) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const services = sections.find((s) => s.key === 'services')?.items ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus('sending');
    setError('');
    setFields({});
    try {
      await api('/messages', 'POST', data);
      setStatus('sent');
    } catch (e) {
      const invalid = fieldErrors(e);
      const first = Object.keys(invalid)[0];
      setFields(invalid);
      setError(first ? 'Your enquiry was not sent. Please correct the fields marked in red.' : errorText(e));
      setStatus('idle');
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }

  return (
    <section id="contact" className="pad bg-cream">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[600px]"><Eyebrow number={number}>{content.eyebrow}</Eyebrow><h2 className="h2">{content.heading}</h2></div>
          <p className="max-w-[440px] leading-[26px] text-muted">{content.text}</p>
        </div>
        <div className="mt-14 grid gap-6 lg:mt-[68px] lg:grid-cols-[520fr_768fr]">
          <Info settings={settings} title={content.infoTitle} />
          <div className="border border-ink bg-white p-6 sm:p-12">
            {status === 'sent' ? (
              <div role="status">
                <CircleCheck size={44} className="mb-4 text-green-700" aria-hidden />
                <h3 className="text-4xl leading-9 uppercase">Enquiry submitted successfully</h3>
                <p className="mt-3 text-lg text-muted">Thank you. We will get back to you soon.</p>
                <button className="mt-6 font-semibold underline underline-offset-4" onClick={() => setStatus('idle')}>Send another enquiry</button>
              </div>
            ) : (
              <>
                <h3 className="text-4xl leading-9 uppercase">{content.formTitle}</h3>
                <p className="mt-3 mb-7 text-sm text-muted">{content.formText}</p>
                <form onSubmit={submit} noValidate className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
                  <Labelled label="Full name" error={fields.name}><input className="input" aria-invalid={!!fields.name} name="name" required maxLength={120} autoComplete="name" placeholder="Enter your full name" /></Labelled>
                  <Labelled label="Phone number" error={fields.phone}><input className="input" aria-invalid={!!fields.phone} name="phone" type="tel" required maxLength={40} autoComplete="tel" placeholder="+91" /></Labelled>
                  <Labelled label="Email address (optional)" error={fields.email}><input className="input" aria-invalid={!!fields.email} name="email" type="email" maxLength={190} autoComplete="email" placeholder="you@example.com" /></Labelled>
                  <Labelled label="Service required">
                    <select className="input" name="service" value={service} onChange={(e) => onService(e.target.value)}>
                      <option value="">Select a service</option>
                      {services.map((s) => <option key={s.id}>{s.title}</option>)}
                    </select>
                  </Labelled>
                  <Labelled label="Property type">
                    <select className="input" name="propertyType" defaultValue="">
                      <option value="">Select a property type</option>
                      {lines(content.propertyTypes).map((type) => <option key={type}>{type}</option>)}
                    </select>
                  </Labelled>
                  <Labelled label="Location / area" error={fields.location}><input className="input" aria-invalid={!!fields.location} name="location" maxLength={200} placeholder="e.g. Andheri, Mumbai" /></Labelled>
                  <Labelled label="Project details" wide error={fields.message}><textarea aria-invalid={!!fields.message} className="input h-[148px] py-4" name="message" required maxLength={5000} placeholder="Tell us about your site, measurements and requirements…" /></Labelled>
                  <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  {error && <p role="alert" className="font-semibold text-red-700 sm:col-span-2">{error}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-5 sm:col-span-2">
                    <p className="max-w-[360px] text-sm leading-[22px] text-muted">{content.privacy}</p>
                    <button disabled={status === 'sending'} className={buttonClass('brand')}><ButtonBody kind="brand">{status === 'sending' ? 'Sending…' : 'Send enquiry'}</ButtonBody></button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
