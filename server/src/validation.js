import { z } from 'zod';

const text = (max) => z.string().trim().max(max, `Use at most ${max} characters`);
const required = (max) => text(max).min(1, 'This field is required');
const badEmail = 'Enter a valid email address, such as name@example.com';
const image = text(255).regex(/^(\/uploads\/[\w.-]+)?$/, 'Choose an image from the media library');
const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'Use a color such as #1f4d3f');
const webUrl = text(500).regex(/^(https?:\/\/\S+)?$/i, 'Enter a full link starting with https://');
const link = text(500).regex(/^((https?:\/\/|\/|#|mailto:|tel:)\S*)?$/i, 'Use a full link, or #contact to jump to a section');

export const settingsSchema = z.object({
  siteName: required(80), logoMark: text(4), tagline: text(80), logo: image, primaryColor: color,
  footerText: text(600), hours: text(120), phone: text(40), email: z.union([z.literal(''), z.email(badEmail)]), address: text(300),
  // Google's "Embed a map" gives a whole <iframe>; keep only its address.
  mapUrl: z.string().trim().max(3000)
    .transform((value) => value.match(/src="([^"]+)"/)?.[1] ?? value)
    .refine((value) => value === '' || value.startsWith('https://www.google.com/maps/embed'), 'Paste the code from Google Maps > Share > Embed a map'),
  facebook: webUrl, instagram: webUrl, linkedin: webUrl, youtube: webUrl, whatsapp: webUrl,
  seoTitle: required(120), seoDescription: text(320),
});

const heading = { eyebrow: text(80), heading: required(200), text: text(5000) };
const button = { buttonLabel: text(60), buttonLink: link };
const seo = { seoTitle: text(120), seoDescription: text(320) };
const button2 = { button2Label: text(60), button2Link: link };
export const contentSchemas = {
  hero: z.object({ ...heading, highlight: text(100), ...button, ...button2, image, facts: text(400), cardImage: image, cardLabel: text(60), listTitle: text(60), list: text(1000) }),
  about: z.object({ ...heading, text2: text(5000), quote: text(1000), image, image2: image, badgeTop: text(40), badgeNumber: text(8), badgeBottom: text(40), listTitle: text(60), list: text(1000), ...button }),
  services: z.object({ ...heading, ...button, linkLabel: text(60) }),
  why: z.object({ ...heading, highlight: text(200), image, imageLabel: text(60) }),
  portfolio: z.object({ ...heading, ...button }),
  process: z.object(heading),
  cta: z.object({ ...heading, highlight: text(100), ...button, ...button2, circleLabel: text(30), note: text(160), image }),
  about_intro: z.object({ ...heading, highlight: text(100), ...button, image, facts: text(400), ...seo }),
  about_story: z.object({ ...heading, quote: text(1000), image }),
  about_values: z.object(heading),
  about_clients: z.object(heading),
  services_intro: z.object({ ...heading, highlight: text(100), ...button, ...seo }),
  services_list: z.object({ ...heading, listTitle: text(60), linkLabel: text(60) }),
  services_prepare: z.object({ ...heading, image }),
  services_faq: z.object(heading),
  contact: z.object({ ...heading, infoTitle: text(80), formTitle: text(80), formText: text(300), propertyTypes: text(1000), privacy: text(400) }),
};
export const listSections = ['services', 'why', 'portfolio', 'process', 'about_values', 'about_clients', 'services_prepare', 'services_faq'];

export const sectionSchema = z.object({ label: required(60), visible: z.boolean() });
export const itemSchema = z.object({ title: required(200), subtitle: text(200), body: text(5000), image, category: text(80), icon: text(40), details: text(2000).default(''), visible: z.boolean() });
export const orderSchema = z.object({ order: z.array(z.union([z.string(), z.number()])).max(500) });
export const loginSchema = z.object({ email: text(190), password: z.string().max(200) });
export const passwordSchema = z.object({
  currentPassword: z.string().max(200),
  // bcrypt ignores everything after 72 bytes.
  newPassword: z.string().min(10, 'Use at least 10 characters').refine((v) => Buffer.byteLength(v) <= 72, 'Use at most 72 characters'),
});
export const messageSchema = z.object({
  name: required(120), 
  phone: required(40).regex(/^(?=(?:\D*\d){7,15}\D*$)[\d\s+().-]+$/, 'Enter a valid phone number, such as +91 98765 43210'),
  email: z.union([z.literal(''), z.email(badEmail).max(190)]).default(''),
  service: text(200).default(''), propertyType: text(100).default(''), location: text(200).default(''),
  message: required(5000), website: z.string().max(500).default(''),
});
export const altSchema = z.object({ alt: text(255) });
export const readSchema = z.object({ isRead: z.boolean() });
