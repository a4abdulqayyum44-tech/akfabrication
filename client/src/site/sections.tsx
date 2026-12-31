import { ArrowUpRight, CircleCheck } from 'lucide-react';
import { useState, type ComponentType } from 'react';
import type { Item, Section, SectionKey, Settings } from '../types';
import Contact from './Contact';
import { icons } from './icons';
import { pageViews } from './pages';
import { Button, Eyebrow, lines, pad2 } from './parts';

export type SectionProps = {
  section: Section; sections: Section[]; settings: Settings; alts: Record<string, string>; number: number;
  service: string; onService: (name: string) => void;
};

function Hero({ section: { content }, sections, alts }: SectionProps) {
  const services = sections.find((s) => s.key === 'services')?.items ?? [];
  const list = lines(content.list);
  return (
    <>
      <section id="hero" className="relative isolate overflow-hidden bg-ink text-white">
        {content.image && (
          <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-40 lg:w-1/2 lg:opacity-100">
            <img src={content.image} alt="" fetchPriority="high" className="size-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/25 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-t from-ink/80 to-transparent to-50%" />
          </div>
        )}
        <div className="wrap relative flex flex-col pt-[150px] pb-14 lg:min-h-[980px] lg:pt-[176px]">
          <div aria-hidden className="absolute inset-y-0 left-10 -z-10 hidden w-[656px] grid-cols-2 border-x border-white/15 lg:grid"><span className="border-r border-white/15" /></div>
          {content.eyebrow && <p className="flex items-center gap-3.5 font-mono text-[13px] font-medium tracking-[.14em] uppercase"><span aria-hidden className="h-0.5 w-10 shrink-0 bg-brand" />{content.eyebrow}</p>}
          <h1 className="display mt-7 max-w-[760px] text-[clamp(3.25rem,14vw,6.5rem)] leading-[.86] tracking-[-.02em] lg:text-[104px] lg:leading-[88px]">
            {content.heading} {content.highlight && <span className="text-brand">{content.highlight}</span>}
          </h1>
          <p className="mt-8 max-w-[570px] text-lg leading-8 font-medium text-[#c3c6ca] lg:text-xl lg:leading-8">{content.text}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button kind="brand" href={content.buttonLink} label={content.buttonLabel} />
            <Button kind="outline" href={content.button2Link} label={content.button2Label} />
          </div>
          <dl className="mt-14 grid max-w-[720px] gap-6 border-t border-white pt-6 sm:grid-cols-3">
            {lines(content.facts).map((fact) => {
              const [label, value = ''] = fact.split('|').map((part) => part.trim());
              return <div key={fact}><dt className="label text-fog">{label}</dt><dd className="mt-1.5 font-display text-2xl font-bold uppercase">{value}</dd></div>;
            })}
          </dl>
          <div className="mt-14 flex flex-wrap items-end gap-8 lg:absolute lg:right-[90px] lg:bottom-[78px] lg:mt-0 lg:gap-14">
            {content.cardImage && (
              <figure className="relative w-[210px]">
                {content.cardLabel && <figcaption className="absolute -top-5 left-0 bg-brand px-2.5 py-1.5 font-mono text-[10px] tracking-[.1em] text-on-brand uppercase">{content.cardLabel}</figcaption>}
                <img src={content.cardImage} alt={alts[content.cardImage] ?? ''} className="h-[270px] w-full object-cover" />
              </figure>
            )}
            {list.length > 0 && (
              <div className="w-[230px] border border-white min-w-fit bg-steel/90 p-6">
                <h2 className="mb-3 font-mono text-[11px] font-normal tracking-[.16em] text-brand uppercase">{content.listTitle}</h2>
                <ul className="grid gap-3.5 text-sm font-medium">{list.map((entry) => <li key={entry} className="flex items-center gap-3 whitespace-nowrap"><span aria-hidden className="size-1.5 shrink-0 bg-brand" />{entry}</li>)}</ul>
              </div>
            )}
          </div>
          <p aria-hidden className="label absolute right-6 bottom-[224px] hidden items-center gap-3.5 [writing-mode:vertical-rl] xl:flex">Scroll to explore<span className="h-12 w-px bg-white" /></p>
        </div>
      </section>
      {services.length > 0 && (
        <div className="overflow-hidden bg-brand text-on-brand">
          <div className="marquee flex w-max">
            {/* Two identical halves make the loop seamless. */}
            {[0, 1].map((half) => (
              <ul key={half} aria-hidden={half === 1} className="flex shrink-0">
                {services.map((s) => <li key={s.id} className="flex h-24 items-center font-display text-[40px] font-bold uppercase"><span className="px-10 whitespace-nowrap">{s.title}</span><span aria-hidden className="size-3 rotate-45 bg-current" /></li>)}
              </ul>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function About({ section: { content }, alts, number }: SectionProps) {
  return (
    <section id="about" className="pad overflow-hidden bg-cream">
      <div className="wrap grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,616px)] lg:gap-[76px]">
        <div className="relative isolate max-w-[620px] self-start pb-[120px]">
          {content.badgeNumber && <span aria-hidden className="outline-text absolute bottom-[112px] -left-4 -z-10 hidden font-display text-[455px] leading-[.8] font-extrabold tracking-[-.02em] lg:block" style={{ WebkitTextStrokeColor: '#0d0e10' }}>{content.badgeNumber}</span>}
          {content.image && <img src={content.image} alt={alts[content.image] ?? ''} loading="lazy" className="aspect-[25/32] w-[81%] object-cover" />}
          {content.image2 && <img src={content.image2} alt={alts[content.image2] ?? ''} loading="lazy" className="absolute right-0 bottom-0 aspect-[14/17] w-[47%] border-t-[10px] border-l-[10px] border-cream object-cover" />}
          {content.badgeNumber && (
            <div className="absolute -top-8 left-0 bg-brand px-7 py-6 text-on-brand lg:-top-11 lg:-left-10">
              <p className="label">{content.badgeTop}</p>
              <p className="display my-1 text-[84px] leading-[76px]">{content.badgeNumber}</p>
              <p className="label">{content.badgeBottom}</p>
            </div>
          )}
        </div>
        <div>
          <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
          <h2 className="h2">{content.heading}</h2>
          <p className="mt-8 text-lg leading-[30px] font-medium whitespace-pre-line text-[#25282c]">{content.text}</p>
          {content.text2 && <p className="mt-6 leading-[26px] whitespace-pre-line text-muted">{content.text2}</p>}
          {content.quote && <p className="mt-7 border-l-[3px] border-brand pl-6 text-xl leading-8 font-medium">{content.quote}</p>}
          {content.list && <p className="label mt-8 mb-4 text-muted">{content.listTitle}</p>}
          <ul className="flex flex-wrap gap-3">
            {lines(content.list).map((entry) => <li key={entry} className="flex h-11 items-center gap-2.5 rounded-[1px] border border-ink bg-white px-4 text-[15px] font-semibold"><CircleCheck size={18} className="text-brand" aria-hidden />{entry}</li>)}
          </ul>
          <div className="mt-7"><Button kind="dark" href={content.buttonLink} label={content.buttonLabel} /></div>
        </div>
      </div>
    </section>
  );
}

function Services({ section: { content, items }, alts, number, onService }: SectionProps) {
  return (
    <section id="services" className="pad bg-ink text-white">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[780px]"><Eyebrow number={number}>{content.eyebrow}</Eyebrow><h2 className="h2">{content.heading}</h2></div>
          <div className="max-w-[400px]">
            <p className="mb-7 leading-[26px] text-[#c3c6ca]">{content.text}</p>
            <Button kind="outline" small href={content.buttonLink} label={content.buttonLabel} />
          </div>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:mt-[72px] lg:grid-cols-3 lg:pb-[160px]">
          {items.map((item, i) => (
            <li key={item.id} className={['', 'lg:translate-y-20', 'lg:translate-y-40'][i % 3]}>
              <a href="#contact" onClick={() => onService(item.title)} className="group relative isolate flex h-[460px] flex-col justify-end overflow-hidden rounded-[2px] bg-steel p-7 lg:h-[540px]">
                {item.image && <img src={item.image} alt={alts[item.image] ?? ''} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover transition duration-500 group-hover:scale-105" />}
                <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/60 via-35% to-ink/10" />
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand transition group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                <span aria-hidden className="absolute top-11 left-7 font-mono text-[13px] font-semibold tracking-[.12em] [text-shadow:0_0_6px_#000]">{pad2(i + 1)}</span>
                <span aria-hidden className="absolute top-7 right-7 grid h-12 w-[22px] place-items-center border border-white bg-ink transition group-hover:border-brand group-hover:bg-brand group-hover:text-on-brand"><ArrowUpRight size={16} className="transition group-hover:rotate-45" /></span>
                <h3 className="text-[34px] leading-10 uppercase">{item.title}</h3>
                <p className="mt-3 text-sm leading-[22px] font-medium text-[#e2e3e5]">{item.body}</p>
                <span aria-hidden className="mt-3.5 h-px w-12 bg-white transition-all duration-300 group-hover:w-full group-hover:bg-brand" />
                {content.linkLabel && <span className="label mt-4 text-[#c3c6ca] group-hover:text-brand">{content.linkLabel}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Why({ section: { content, items }, alts, number }: SectionProps) {
  return (
    <section id="why" className="pad bg-steel text-white">
      <div className="wrap grid gap-12 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-[38px]">
        <div className="max-w-[400px] self-start">
          <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
          <h2 className="h2">{content.heading}</h2>
          {content.highlight && <p className="mt-7 font-display text-[28px] leading-[30px] font-bold text-brand uppercase">{content.highlight}</p>}
          <p className="mt-7 leading-[26px] text-[#c3c6ca]">{content.text}</p>
          {content.image && (
            <figure className="relative mt-7">
              <img src={content.image} alt={alts[content.image] ?? ''} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              {content.imageLabel && <figcaption className="label absolute bottom-0.5 left-0 bg-brand px-3 py-2 text-on-brand">{content.imageLabel}</figcaption>}
            </figure>
          )}
        </div>
        <ul className="grid self-start border-t border-l border-white sm:grid-cols-2">
          {items.map((item, i) => {
            const Icon = icons[item.icon] ?? icons.badge;
            return (
              <li key={item.id} className="group flex min-h-[260px] flex-col border-r border-b border-white p-7 transition-colors hover:bg-[#1e2226] lg:min-h-[300px] lg:p-10">
                <div className="flex items-start justify-between">
                  <span className="grid h-14 w-7 place-items-center rounded-[1px] border border-brand text-brand transition-colors group-hover:bg-brand group-hover:text-on-brand"><Icon size={24} strokeWidth={1.6} aria-hidden /></span>
                  <span aria-hidden className="font-mono text-xs tracking-[.1em] text-fog">/{pad2(i + 1)}</span>
                </div>
                <h3 className="mt-auto pt-8 text-[26px] leading-8 uppercase">{item.title}</h3>
                <p className="mt-3.5 text-sm leading-[22px] text-[#c3c6ca]">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// Places six projects as in the design; the same pattern repeats for more.
const mosaic = [
  'lg:col-[1/3] lg:row-span-2', 'lg:col-[3] lg:row-span-2', 'lg:col-[4]',
  'lg:col-[4] lg:row-span-2', 'lg:col-[1]', 'lg:col-[2/4]',
];

function Project({ item, alts, className }: { item: Item; alts: Record<string, string>; className: string }) {
  return (
    <li className={className}>
      <a href="#contact" className="group relative isolate flex h-full min-h-[300px] flex-col justify-end overflow-hidden rounded-[2px] bg-steel p-6 text-white">
      {item.image && <img src={item.image} alt={alts[item.image] ?? ''} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover transition duration-500 group-hover:scale-105" />}
      <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-ink/80 to-transparent" />
      <p className="label font-semibold group-hover:text-brand">{item.subtitle}</p>
      {/* With a mouse the title appears on hover, as designed. Touch screens always show it. */}
      <h3 className="mt-1 pr-8 text-[28px] leading-8 uppercase transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:hover)]:not-group-hover:not-group-focus-visible:opacity-0">{item.title}</h3>
      <span aria-hidden className="absolute right-6 bottom-6 grid h-11 w-[18px] place-items-center rounded-full bg-brand text-on-brand opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><ArrowUpRight size={14} strokeWidth={2.5} /></span>
      </a>
    </li>
  );
}

function Portfolio({ section: { content, items }, alts, number }: SectionProps) {
  const [filter, setFilter] = useState('');
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];
  const shown = filter ? items.filter((i) => i.category === filter) : items;
  const inMosaic = filter ? 0 : Math.floor(shown.length / 6) * 6;
  const groups = Array.from({ length: inMosaic / 6 }, (_, i) => shown.slice(i * 6, i * 6 + 6));
  const rest = shown.slice(inMosaic);
  return (
    <section id="portfolio" className="pad bg-cream">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[720px]"><Eyebrow number={number}>{content.eyebrow}</Eyebrow><h2 className="h2">{content.heading}</h2></div>
          <p className="max-w-[440px] leading-[26px] text-muted">{content.text}</p>
        </div>
        {categories.length > 1 && (
          <div role="group" aria-label="Filter projects" className="mt-14 flex flex-wrap gap-2.5">
            {['', ...categories].map((c) => <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)} className="h-10 rounded-full border border-ink px-5 text-sm font-semibold hover:bg-white aria-pressed:bg-ink aria-pressed:text-white">{c || 'All Projects'}</button>)}
          </div>
        )}
        {groups.map((group) => (
          <ul key={group[0].id} className="mt-6 grid gap-6 first-of-type:mt-14 sm:grid-cols-2 lg:grid-cols-[400fr_216fr_312fr_312fr] lg:grid-rows-[300px_156px_300px]">
            {group.map((item, i) => <Project key={item.id} item={item} alts={alts} className={mosaic[i]} />)}
          </ul>
        ))}
        {rest.length > 0 && (
          <ul className="mt-6 grid gap-6 first-of-type:mt-14 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => <Project key={item.id} item={item} alts={alts} className="lg:h-[400px]" />)}
          </ul>
        )}
        <div className="mt-14 text-center"><Button kind="dark" href={content.buttonLink} label={content.buttonLabel} /></div>
      </div>
    </section>
  );
}

function Process({ section: { content, items }, number }: SectionProps) {
  return (
    <section id="process" className="pad border-t border-ink bg-white">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[720px]"><Eyebrow number={number}>{content.eyebrow}</Eyebrow><h2 className="h2">{content.heading}</h2></div>
          <p className="max-w-[420px] leading-[26px] text-muted">{content.text}</p>
        </div>
        <ol className="mt-16 grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((item, i) => {
            const filled = i < 2;
            return (
              <li key={item.id}>
                <span aria-hidden className={`block font-display text-[96px] leading-[84px] font-extrabold ${filled ? 'text-brand' : 'outline-text'}`} style={filled ? undefined : { WebkitTextStrokeColor: '#0d0e10' }}>{pad2(i + 1)}</span>
                <span aria-hidden className={`mt-4 mb-6 flex items-center ${filled ? 'text-brand' : 'text-ink'}`}><span className={`size-3.5 rounded-full border-2 border-current ${filled ? 'bg-current' : ''}`} /><span className="h-0.5 flex-1 bg-current" /></span>
                <h3 className="max-w-[215px] text-[26px] leading-[29px] uppercase">{item.title}</h3>
                <p className="mt-5 max-w-[215px] text-sm leading-[22px] text-muted">{item.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Cta({ section: { content }, number }: SectionProps) {
  return (
    <section id="cta" className="relative isolate overflow-hidden border-t-8 border-brand bg-ink py-20 text-white lg:pt-[104px] lg:pb-11">
      {content.image && <img src={content.image} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/75 to-ink/20" />
      <div className="wrap flex flex-col justify-between gap-12 lg:flex-row lg:items-center">
        <div className="max-w-[760px]">
          <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
          <h2 className="display text-[clamp(3rem,13vw,6.4rem)] leading-[.86] lg:text-[102px] lg:leading-[87px]">{content.heading} {content.highlight && <span className="text-brand">{content.highlight}</span>}</h2>
          <p className="mt-9 max-w-[690px] text-lg leading-8 font-medium text-[#e2e3e5] lg:text-xl lg:leading-8">{content.text}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button kind="brand" href={content.buttonLink} label={content.buttonLabel} />
            <Button kind="outline" href={content.button2Link} label={content.button2Label} />
          </div>
          {content.note && <p className="label mt-16">{content.note}</p>}
        </div>
        {content.circleLabel && content.buttonLink && (
          <div className="hidden shrink-0 rounded-full border border-dashed border-brand p-4 lg:block">
            <a href={content.buttonLink} className="grid size-[200px] place-content-center justify-items-center gap-3 rounded-full bg-brand text-on-brand transition hover:brightness-110">
              <ArrowUpRight size={30} strokeWidth={1.5} aria-hidden /><span className="font-display text-[28px] font-bold uppercase">{content.circleLabel}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export const sectionViews: Record<SectionKey, ComponentType<SectionProps>> = {
  hero: Hero, about: About, services: Services, why: Why, portfolio: Portfolio, process: Process, cta: Cta, contact: Contact, ...pageViews,
};
