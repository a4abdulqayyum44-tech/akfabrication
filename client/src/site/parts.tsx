import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Settings } from '../types';

export const lines = (text = '') => text.split('\n').map((line) => line.trim()).filter(Boolean);
export const pad2 = (n: number) => String(n).padStart(2, '0');
// The design's phone number is a placeholder, so only link real numbers.
export const telLink = (phone: string) => (phone.replace(/\D/g, '').length >= 7 ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined);

const buttonStyles = {
  brand: { box: 'bg-brand text-on-brand hover:brightness-110', arrow: 'bg-ink text-white' },
  outline: { box: 'border border-white text-white hover:bg-white hover:text-ink', arrow: 'border border-current' },
  dark: { box: 'bg-ink text-white hover:bg-[#2a2d32]', arrow: 'bg-brand text-on-brand' },
};
export const buttonClass = (kind: keyof typeof buttonStyles, small = false) =>
  `inline-flex items-stretch gap-5 rounded-[2px] p-2 font-bold uppercase tracking-[.06em] transition ${small ? 'min-h-[50px] pl-[22px] text-[13px]' : 'min-h-14 pl-7 text-sm'} ${buttonStyles[kind].box}`;

export const ButtonBody = ({ kind, children }: { kind: keyof typeof buttonStyles; children: string }) => (
  <>
    <span className="self-center">{children}</span>
    <span className={`grid w-[18px] place-items-center ${buttonStyles[kind].arrow}`}><ArrowUpRight size={14} strokeWidth={2.5} aria-hidden /></span>
  </>
);

export function Button({ kind, href, label, small }: { kind: keyof typeof buttonStyles; href: string; label: string; small?: boolean }) {
  if (!href || !label) return null;
  const body = <ButtonBody kind={kind}>{label}</ButtonBody>;
  return href.startsWith('/')
    ? <Link to={href} className={buttonClass(kind, small)}>{body}</Link>
    : <a href={href} className={buttonClass(kind, small)}>{body}</a>;
}

export function Eyebrow({ number, plain, children }: { number: number; plain?: boolean; children: string }) {
  if (!children) return null;
  return (
    <p className="mb-6 flex items-center gap-3.5 font-mono text-[13px] font-medium uppercase tracking-[.14em]">
      <span className={plain ? "" : "text-brand"}>{pad2(number)}</span><span aria-hidden className="h-px w-8 bg-current opacity-70" />{children}
    </p>
  );
}

export function Logo({ settings }: { settings: Settings }) {
  if (settings.logo) return <img src={settings.logo} alt={settings.siteName} className="h-12 w-auto" />;
  return (
    <span className="flex items-center gap-3.5 text-white">
      {settings.logoMark && <span aria-hidden className="grid h-12 min-w-[26px] place-items-center rounded-[2px] bg-brand font-display text-[26px] font-extrabold tracking-[-.02em] text-on-brand">{settings.logoMark}</span>}
      <span>
        <span className="block font-display text-2xl leading-7 font-bold tracking-[.01em] uppercase">{settings.siteName}</span>
        {settings.tagline && <span className="block font-mono text-[10px] tracking-[.17em] text-fog uppercase">{settings.tagline}</span>}
      </span>
    </span>
  );
}
