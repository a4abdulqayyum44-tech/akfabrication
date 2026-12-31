import { ArrowDown, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { ButtonBody, Button, buttonClass, Eyebrow, lines, pad2 } from './parts';
import type { SectionProps } from './sections';

// Sections of the About Us and Services pages.

const Breadcrumb = ({ label }: { label: string }) => (
  <nav aria-label="Breadcrumb" className="label mb-10 flex gap-3 text-fog lg:mb-14">
    <Link to="/" className="underline-offset-4 hover:text-white hover:underline">Home</Link><span aria-hidden>/</span><span aria-current="page" className="text-white">{label}</span>
  </nav>
);
const pageTitle = 'display text-balance text-[clamp(3.25rem,14vw,6rem)] leading-[.88] lg:text-[96px]';

function AboutIntro({ section: { content, label }, alts }: SectionProps) {
  const facts = lines(content.facts);
  return (
    <section id="about_intro" className="overflow-hidden bg-ink text-white">
      <div className="wrap grid gap-14 pt-12 pb-20 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-20 lg:pt-16 lg:pb-0">
        <div className="lg:pb-28">
          <Breadcrumb label={label} />
          <h1 className={pageTitle}>{content.heading} {content.highlight && <span className="text-brand">{content.highlight}</span>}</h1>
          <p className="mt-8 mb-9 max-w-[560px] text-lg leading-8 font-medium text-[#c3c6ca] lg:text-xl lg:leading-8">{content.text}</p>
          <Button kind="brand" href={content.buttonLink} label={content.buttonLabel} />
        </div>
        {content.image && (
          <div className="relative self-end pl-6 lg:pl-0">
            <span aria-hidden className="absolute -top-6 left-0 h-2/3 w-1/2 bg-brand lg:-left-6" />
            <img src={content.image} alt={alts[content.image] ?? ''} className="relative aspect-[4/5] w-full object-cover" />
          </div>
        )}
      </div>
      {facts.length > 0 && (
        <div className="bg-brand text-on-brand">
          <dl className="wrap grid gap-6 py-9 sm:grid-cols-3 lg:py-11">
            {facts.map((fact) => {
              const [name, value = ''] = fact.split('|').map((part) => part.trim());
              return <div key={fact}><dt className="font-medium">{name}</dt><dd className="mt-1 font-display text-[44px] leading-[44px] font-extrabold uppercase">{value}</dd></div>;
            })}
          </dl>
        </div>
      )}
    </section>
  );
}

function AboutStory({ section: { content }, alts, number }: SectionProps) {
  return (
    <section id="about_story" className="pad bg-cream">
      <div className="wrap">
        <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
        <h2 className="h2 max-w-[960px]">{content.heading}</h2>
        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[480px_minmax(0,1fr)] lg:gap-24">
          {content.image && <img src={content.image} alt={alts[content.image] ?? ''} loading="lazy" className="aspect-[4/3] w-full self-start object-cover" />}
          <div className="max-w-[640px]">
            <p className="text-lg leading-[30px] font-medium whitespace-pre-line text-[#25282c]">{content.text}</p>
            {content.quote && <p className="mt-10 font-display text-[34px] leading-[38px] font-bold">{content.quote}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutValues({ section: { content, items }, number }: SectionProps) {
  return (
    <section id="about_values" className="pad bg-steel text-white">
      <div className="wrap">
        <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
        <h2 className="h2 max-w-[800px]">{content.heading}</h2>
        {content.text && <p className="mt-6 max-w-[600px] leading-[26px] text-[#c3c6ca]">{content.text}</p>}
        <ul className="mt-12 border-t border-white/30 lg:mt-16">
          {items.map((item) => (
            <li key={item.id} className="grid gap-3 border-b border-white/30 py-8 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-10">
              <h3 className="text-4xl leading-10 uppercase lg:text-5xl lg:leading-[50px]">{item.title}</h3>
              <p className="max-w-[520px] text-lg leading-7 text-[#c3c6ca]">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function AboutClients({ section: { content, items }, alts, number }: SectionProps) {
  return (
    <section id="about_clients" className="pad bg-white">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[760px]"><Eyebrow number={number}>{content.eyebrow}</Eyebrow><h2 className="h2">{content.heading}</h2></div>
          <p className="max-w-[380px] leading-[26px] text-muted">{content.text}</p>
        </div>
        <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id}>
              {item.image && <img src={item.image} alt={alts[item.image] ?? ''} loading="lazy" className="aspect-[4/5] w-full object-cover" />}
              <h3 className="mt-5 border-t-4 border-brand pt-4 text-[28px] leading-8 uppercase">{item.title}</h3>
              <p className="mt-2 leading-[26px] text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const servicesOf = (sections: SectionProps['sections']) => sections.find((s) => s.key === 'services')?.items ?? [];

function ServicesIntro({ section: { content, label }, sections }: SectionProps) {
  return (
    <section id="services_intro" className="bg-ink text-white">
      <div className="wrap grid gap-14 pt-12 pb-20 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-20 lg:pt-16 lg:pb-28">
        <div>
          <Breadcrumb label={label} />
          <h1 className={pageTitle}>{content.heading} {content.highlight && <span className="text-brand">{content.highlight}</span>}</h1>
          <p className="mt-8 mb-9 max-w-[540px] text-lg leading-8 font-medium text-[#c3c6ca] lg:text-xl lg:leading-8">{content.text}</p>
          <Button kind="brand" href={content.buttonLink} label={content.buttonLabel} />
        </div>
        <nav aria-label="Services on this page" className="self-end border-t border-white/30">
          {servicesOf(sections).map((item) => (
            <a key={item.id} href={`#service-${item.id}`} className="group flex items-center justify-between gap-4 border-b border-white/30 py-4 transition-colors hover:border-brand hover:text-brand">
              <span className="font-display text-[28px] leading-8 font-bold uppercase">{item.title}</span>
              <ArrowDown size={20} aria-hidden className="shrink-0 text-brand" />
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

function ServicesList({ section: { content }, sections, alts, number, onService }: SectionProps) {
  return (
    <section id="services_list" className="pad bg-cream">
      <div className="wrap">
        <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
        <h2 className="h2 max-w-[800px]">{content.heading}</h2>
        {content.text && <p className="mt-6 max-w-[600px] leading-[26px] text-muted">{content.text}</p>}
        <div className="mt-14 grid gap-20 lg:mt-20 lg:gap-28">
          {servicesOf(sections).map((item, i) => {
            const details = lines(item.details);
            return (
              <article key={item.id} id={`service-${item.id}`} className="grid scroll-mt-32 items-center gap-8 lg:grid-cols-2 lg:gap-20">
                {item.image && (
                  <div className={`relative ${i % 2 ? 'lg:order-last' : ''}`}>
                    <img src={item.image} alt={alts[item.image] ?? ''} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <span aria-hidden className={`absolute bottom-0 grid h-[72px] w-20 place-items-center bg-brand font-display text-[40px] font-extrabold text-on-brand ${i % 2 ? 'right-0' : 'left-0'}`}>{pad2(i + 1)}</span>
                  </div>
                )}
                <div>
                  <h3 className="text-[44px] leading-[46px] font-extrabold uppercase lg:text-[56px] lg:leading-[54px]">{item.title}</h3>
                  <p className="mt-5 max-w-[540px] text-lg leading-[30px] font-medium text-[#25282c]">{item.body}</p>
                  {details.length > 0 && (
                    <>
                      {content.listTitle && <h4 className="mt-7 font-bold">{content.listTitle}</h4>}
                      <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
                        {details.map((detail) => <li key={detail} className="flex items-center gap-3 border-b border-ink/20 py-3"><span aria-hidden className="size-2 shrink-0 bg-brand" />{detail}</li>)}
                      </ul>
                    </>
                  )}
                  {content.linkLabel && <a href="#contact" onClick={() => onService(item.title)} className={`${buttonClass('dark')} mt-8`}><ButtonBody kind="dark">{content.linkLabel}</ButtonBody></a>}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ServicesPrepare({ section: { content, items }, alts, number }: SectionProps) {
  return (
    <section id="services_prepare" className="pad bg-brand text-on-brand">
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-20">
        <div>
          <Eyebrow number={number} plain>{content.eyebrow}</Eyebrow>
          <h2 className="h2">{content.heading}</h2>
          {content.text && <p className="mt-6 max-w-[560px] text-lg leading-7 font-medium">{content.text}</p>}
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {items.map((item) => <li key={item.id} className="border-t-2 border-current pt-4"><h3 className="text-[28px] leading-8 uppercase">{item.title}</h3><p className="mt-2 leading-[26px] font-medium">{item.body}</p></li>)}
          </ul>
        </div>
        {content.image && <img src={content.image} alt={alts[content.image] ?? ''} loading="lazy" className="aspect-[4/3] size-full object-cover lg:aspect-auto" />}
      </div>
    </section>
  );
}

function ServicesFaq({ section: { content, items }, number }: SectionProps) {
  return (
    <section id="services_faq" className="pad bg-white">
      <div className="wrap grid gap-12 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-20">
        <div>
          <Eyebrow number={number}>{content.eyebrow}</Eyebrow>
          <h2 className="h2">{content.heading}</h2>
          {content.text && <p className="mt-6 leading-[26px] text-muted">{content.text}</p>}
        </div>
        <div className="self-start border-t border-ink">
          {items.map((item) => (
            <details key={item.id} className="group border-b border-ink">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-semibold hover:underline [&::-webkit-details-marker]:hidden">{item.title}<Plus aria-hidden className="shrink-0 text-brand transition-transform group-open:rotate-45" /></summary>
              <p className="max-w-[640px] pb-7 text-lg leading-[30px] whitespace-pre-line text-muted">{item.body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export const pageViews = {
  about_intro: AboutIntro, about_story: AboutStory, about_values: AboutValues, about_clients: AboutClients,
  services_intro: ServicesIntro, services_list: ServicesList, services_prepare: ServicesPrepare, services_faq: ServicesFaq,
};
