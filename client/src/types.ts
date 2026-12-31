export type Settings = Record<
  | 'siteName' | 'logoMark' | 'tagline' | 'logo' | 'primaryColor' | 'footerText' | 'hours' | 'phone' | 'email' | 'address' | 'mapUrl'
  | 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'whatsapp' | 'seoTitle' | 'seoDescription',
  string
>;
export type Item = { id: number; title: string; subtitle: string; body: string; image: string; category: string; icon: string; details: string; visible: boolean };
export type SectionKey = 'hero' | 'about' | 'services' | 'why' | 'portfolio' | 'process' | 'cta' | 'contact'
  | 'about_intro' | 'about_story' | 'about_values' | 'about_clients'
  | 'services_intro' | 'services_list' | 'services_prepare' | 'services_faq';
export type Page = 'home' | 'about' | 'services';
export type Section = { key: SectionKey; page: Page; label: string; visible: boolean; content: Record<string, string>; items: Item[] };
export type SiteContent = { settings: Settings; sections: Section[]; alts: Record<string, string> };
export type Media = { id: number; url: string; name: string; alt: string; size: number };
export type Message = { id: number; name: string; phone: string; email: string; service: string; propertyType: string; location: string; message: string; isRead: boolean; createdAt: string };
