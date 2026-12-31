import { ArrowUp, Menu, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router';
import { api, errorText } from '../api';
import type { Page, Section, SectionKey, Settings, SiteContent } from '../types';
import { Button, Logo, telLink } from './parts';
import { sectionViews } from './sections';

// Dark or white text, whichever reads better on the chosen color.
function textOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.19 ? '#0d0e10' : '#ffffff';
}

// Menu entries in order. Each appears while its section is visible.
const menu: { key: SectionKey; to: string }[] = [
  { key: 'hero', to: '/' }, { key: 'about_intro', to: '/about' }, { key: 'services_intro', to: '/services' },
  { key: 'portfolio', to: '/#portfolio' }, { key: 'contact', to: '#contact' },
];
const menuLinks = (sections: Section[]) => menu.flatMap((m) => {
  const section = sections.find((s) => s.key === m.key && s.visible);
  return section ? [{ ...m, label: section.label }] : [];
});
const toTop = () => window.scrollTo({ top: 0 });

// "Contact" stays on the current page, since every page ends with the form.
function MenuLink({ to, onClick, ...props }: { to: string; onClick?: () => void; className?: string; children: string; 'aria-current'?: 'page' }) {
  if (to.startsWith('#')) return <a href={to} onClick={onClick} {...props} />;
  return <Link to={to} onClick={() => { if (to === '/') toTop(); onClick?.(); }} {...props} />;
}

function Header({ settings, sections, page, overlay }: { settings: Settings; sections: Section[]; page: Page; overlay: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [spied, setSpied] = useState<SectionKey>('hero');
  const links = menuLinks(sections);
  const active = page === 'home' ? spied : `${page}_intro`;
  const overHero = overlay && !scrolled && !open;

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 40);
      // On the home page, underline the menu entry for the section in view.
      const at = (key: string) => document.getElementById(key)?.getBoundingClientRect();
      const inView = (['portfolio', 'contact'] as const).find((key) => { const box = at(key); return box && box.top <= innerHeight / 3 && box.bottom > innerHeight / 3; });
      setSpied(inView ?? 'hero');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-30 border-b text-white transition-colors ${overHero ? 'border-white/60' : 'border-white/20 bg-ink'}`}>
      <div className="wrap flex h-[95px] items-center justify-between gap-6">
        <Link to="/" onClick={toTop} aria-label={`${settings.siteName}, home page`}><Logo settings={settings} /></Link>
        <nav aria-label="Main" className="hidden gap-11 text-base font-medium lg:flex">
          {links.map((l) => <MenuLink key={l.key} to={l.to} aria-current={active === l.key ? 'page' : undefined} className="border-b-2 border-transparent py-1 hover:border-white aria-[current]:border-brand">{l.label}</MenuLink>)}
        </nav>
        <div className="hidden items-center gap-7 lg:flex">
          {settings.phone && (
            <a href={telLink(settings.phone)} className="hidden items-center gap-2.5 xl:flex">
              <Phone size={18} className="text-brand" aria-hidden />
              <span><span className="block font-mono text-[10px] tracking-[.12em] text-fog uppercase">Call us</span><span className="block font-semibold">{settings.phone}</span></span>
            </a>
          )}
          <Button kind="brand" small href="#contact" label="Get a quote" />
        </div>
        <button className="grid size-11 place-items-center lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav aria-label="Main" className="wrap flex flex-col items-start pb-7 lg:hidden">
          {links.map((l) => <MenuLink key={l.key} to={l.to} onClick={() => setOpen(false)} aria-current={active === l.key ? 'page' : undefined} className="w-full border-t border-white/15 py-3.5 text-lg font-semibold aria-[current]:text-brand">{l.label}</MenuLink>)}
          {settings.phone && <a href={telLink(settings.phone)} className="w-full border-t border-white/15 py-3.5 text-lg font-semibold">{settings.phone}</a>}
        </nav>
      )}
    </header>
  );
}

function Footer({ settings, sections }: { settings: Settings; sections: Section[] }) {
  const socials = ([['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['whatsapp', 'WhatsApp']] as const).filter(([key]) => settings[key]);
  const services = sections.find((s) => s.key === 'services')?.items ?? [];
  const title = 'mb-5 font-mono text-[13px] font-normal tracking-[.14em] text-brand uppercase';
  const link = 'underline-offset-4 hover:underline';
  return (
    <footer className="overflow-hidden bg-ink pt-20 text-white lg:pt-[120px]">
      <div className="wrap">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-[72px]">
          <div className="max-w-[360px]">
            <Logo settings={settings} />
            <p className="mt-6 mb-6 text-sm leading-[22px] text-fog">{settings.footerText}</p>
            <Button kind="brand" small href="#contact" label="Get a free quote" />
          </div>
          <nav aria-label="Quick links">
            <h2 className={title}>Quick links</h2>
            <ul className="grid gap-2 font-medium">{menuLinks(sections).map((l) => <li key={l.key}><MenuLink className={link} to={l.to}>{l.label}</MenuLink></li>)}</ul>
          </nav>
          {services.length > 0 && (
            <div>
              <h2 className={title}>Services</h2>
              <ul className="grid gap-2 font-medium">{services.map((s) => <li key={s.id}><Link className={link} to={`/services#service-${s.id}`}>{s.title}</Link></li>)}</ul>
            </div>
          )}
          <div>
            <h2 className={title}>Contact</h2>
            <ul className="grid gap-2 font-medium">
              {settings.phone && <li><a className={link} href={telLink(settings.phone)}>{settings.phone}</a></li>}
              {settings.email && <li><a className={link} href={`mailto:${settings.email}`}>{settings.email}</a></li>}
              {settings.address && <li>{settings.address}</li>}
              {socials.map(([key, name]) => <li key={key}><a className={link} href={settings[key]} target="_blank" rel="noreferrer">{name}</a></li>)}
            </ul>
          </div>
        </div>
        {/* An SVG so the name always fills the full width, whatever its length. */}
        <svg viewBox="0 0 1312 200" aria-hidden className="mt-14 block w-full text-[#5f646c]">
          <text x="0" y="192" textLength="1308" lengthAdjust="spacingAndGlyphs" fill="none" stroke="currentColor" strokeWidth="1.5" className="font-display uppercase" style={{ fontSize: 232, fontWeight: 800 }}>{settings.siteName}</text>
        </svg>
        <div className="label mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white py-8 text-fog">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p>{settings.address}</p>
          <a href="#" className="flex items-center gap-3 text-white">Back to top <ArrowUp size={16} className="text-brand" aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}

export default function Site() {
  const [site, setSite] = useState<SiteContent>();
  const [error, setError] = useState('');
  const [service, setService] = useState('');
  const { pathname, hash, key } = useLocation();
  const navigation = useNavigationType();
  const lastPath = useRef(pathname);
  const page: Page = pathname.startsWith('/about') ? 'about' : pathname.startsWith('/services') ? 'services' : 'home';

  useEffect(() => {
    api<SiteContent>('/site').then((data) => {
      setSite(data);
    }, (e) => setError(errorText(e)));
  }, []);

  useEffect(() => {
    if (!site) return;
    const intro = site.sections.find((s) => s.key === `${page}_intro`);
    document.title = intro?.content.seoTitle || site.settings.seoTitle;
  }, [site, page]);

  // The browser cannot do this itself: the page content appears after the address changes.
  useEffect(() => {
    if (!site) return;
    const changedPage = lastPath.current !== pathname;
    lastPath.current = pathname;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: changedPage ? 'instant' : 'auto' });
    else if (changedPage && navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [site, key]);

  if (error) {
    return (
      <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
        <h1 className="text-3xl">The page could not load</h1>
        <p className="text-muted">{error}</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>Try again</button>
      </main>
    );
  }
  if (!site) return <div className="min-h-dvh bg-ink" aria-busy="true" />;

  const { settings, sections, alts } = site;
  const colors = { '--brand': settings.primaryColor, '--on-brand': textOn(settings.primaryColor) } as CSSProperties;
  const shown = sections.filter((s) => s.visible && (s.page === page || (page !== 'home' && s.key === 'contact')))
    .sort((a, b) => Number(a.key === 'contact' && page !== 'home') - Number(b.key === 'contact' && page !== 'home'));
  const overlay = shown[0]?.key === 'hero';
  return (
    <div style={colors}>
      <Header settings={settings} sections={sections} page={page} overlay={overlay} />
      <main className={overlay ? '' : 'pt-24'}>
        {shown.map((section, i) => {
          const View = sectionViews[section.key];
          return <View key={section.key} number={i + 1} section={section} sections={sections} settings={settings} alts={alts} service={service} onService={setService} />;
        })}
      </main>
      <Footer settings={settings} sections={sections} />
    </div>
  );
}
