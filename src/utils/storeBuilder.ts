import { STORE_ORDER_EMAIL } from './store';

export const WEBSITE_BUILD_PRICE = 500;

export type BuilderThemeId =
  | 'obsidian-neon'
  | 'alabaster-minimal'
  | 'midnight-cobalt'
  | 'forest-archive'
  | 'chalk-crimson';

export type BuilderCategoryId =
  | 'barbershop'
  | 'dentist'
  | 'restaurant'
  | 'fitness'
  | 'streetwear'
  | 'footwear'
  | 'jewelry'
  | 'custom';

export type BuilderSiteMode = 'service' | 'store';

export type BuilderFontMood = 'architectural' | 'editorial' | 'condensed';

export type BuilderGridColumns = 2 | 3;

export interface StoreThemePreset {
  id: BuilderThemeId;
  name: string;
  tagline: string;
  bgHex: string;
  surfaceHex: string;
  borderHex: string;
  textHex: string;
  mutedHex: string;
  accentHex: string;
  accentTextHex: string;
  isDark: boolean;
}

export interface BuilderSampleItem {
  name: string;
  subtitle: string;
  priceLabel: string;
  swatchHex: string;
  image?: string;
}

export interface BuilderCategoryConfig {
  id: BuilderCategoryId;
  label: string;
  defaultMode: BuilderSiteMode;
  defaultBrandName: string;
  defaultAnnouncement: string;
  defaultHeadline: string;
  defaultTagline: string;
  defaultCta: string;
  navLinks: [string, string, string];
  headerActionLabel: string;
  trustNote: string;
  sectionHeading: string;
  lockedFeaturesSummary: string;
  items: BuilderSampleItem[];
}

export interface StorefrontDraft {
  brandName: string;
  announcement: string;
  headline: string;
  tagline: string;
  ctaLabel: string;
  themeId: BuilderThemeId;
  categoryId: BuilderCategoryId;
  siteMode: BuilderSiteMode;
  fontMood: BuilderFontMood;
  gridColumns: BuilderGridColumns;
  customAccentHex: string | null;
}

export interface WebsiteInquiryCustomer {
  customerName: string;
  customerEmail: string;
  desiredDomain: string;
  notes: string;
}

export const BUILDER_THEMES: StoreThemePreset[] = [
  {
    id: 'obsidian-neon',
    name: 'Obsidian Neon',
    tagline: 'Dark architectural concrete & crimson accent',
    bgHex: '#09090B',
    surfaceHex: '#121216',
    borderHex: '#27272A',
    textHex: '#F2F4F8',
    mutedHex: '#9BA3B0',
    accentHex: '#FF1E2D',
    accentTextHex: '#09090B',
    isDark: true,
  },
  {
    id: 'alabaster-minimal',
    name: 'Alabaster Minimal',
    tagline: 'Warm stone gallery & matte charcoal ink',
    bgHex: '#F6F5F1',
    surfaceHex: '#FFFFFF',
    borderHex: '#E4E2DC',
    textHex: '#141413',
    mutedHex: '#63625C',
    accentHex: '#141413',
    accentTextHex: '#FAF9F6',
    isDark: false,
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt',
    tagline: 'Deep navy studio & electric cobalt',
    bgHex: '#070D1A',
    surfaceHex: '#0F172A',
    borderHex: '#1E293B',
    textHex: '#F1F5F9',
    mutedHex: '#94A3B8',
    accentHex: '#3B82F6',
    accentTextHex: '#FFFFFF',
    isDark: true,
  },
  {
    id: 'forest-archive',
    name: 'Forest Archive',
    tagline: 'Heritage pine obsidian & brushed gold',
    bgHex: '#0A120E',
    surfaceHex: '#121F18',
    borderHex: '#21352B',
    textHex: '#F3F1EA',
    mutedHex: '#9CB0A4',
    accentHex: '#D4AF37',
    accentTextHex: '#0A120E',
    isDark: true,
  },
  {
    id: 'chalk-crimson',
    name: 'Chalk Crimson',
    tagline: 'Editorial white canvas & racing red',
    bgHex: '#FAF8F5',
    surfaceHex: '#FFFFFF',
    borderHex: '#E5E0D8',
    textHex: '#18181B',
    mutedHex: '#68676E',
    accentHex: '#D91A2A',
    accentTextHex: '#FFFFFF',
    isDark: false,
  },
];

export const BUILDER_ACCENT_SWATCHES: string[] = [
  '#FF1E2D',
  '#3B82F6',
  '#D4AF37',
  '#10B981',
  '#F97316',
  '#141413',
];

export const BUILDER_FONT_MOODS: {
  id: BuilderFontMood;
  label: string;
  description: string;
  headlineClass: string;
}[] = [
  {
    id: 'architectural',
    label: 'Modern Sans',
    description: 'Clean geometric look',
    headlineClass: 'font-display tracking-tight font-bold',
  },
  {
    id: 'editorial',
    label: 'Luxury Serif',
    description: 'Refined clinic & boutique look',
    headlineClass: 'font-serif tracking-normal font-semibold',
  },
  {
    id: 'condensed',
    label: 'Bold Impact',
    description: 'High-contrast uppercase energy',
    headlineClass: 'font-display uppercase tracking-[0.04em] font-extrabold',
  },
];

export const BUILDER_CATEGORIES: BuilderCategoryConfig[] = [
  {
    id: 'barbershop',
    label: 'Barbershop & Grooming',
    defaultMode: 'service',
    defaultBrandName: 'Crown & Blade Barbers',
    defaultAnnouncement: 'Walk-Ins Welcome · Open Daily 9 AM – 8 PM',
    defaultHeadline: 'Sharp Fades. Classic Craft.',
    defaultTagline: 'Precision tapers, straight-razor hot towel shaves, and beard sculpting.',
    defaultCta: 'Book Appointment',
    navLinks: ['Services', 'Barbers', 'Reviews'],
    headerActionLabel: 'Book Chair',
    trustNote: '5.0 ★ Local Grooming',
    sectionHeading: 'Signature Grooming Menu',
    lockedFeaturesSummary: 'Live Chair Calendar · Barber Bios · SMS Reminders · Reviews',
    items: [
      {
        name: 'Skin Fade & Lineup',
        subtitle: '45 min · Master Barber',
        priceLabel: '$40',
        swatchHex: '#18181B',
      },
      {
        name: 'Hot Towel Razor Shave',
        subtitle: '35 min · Essential Oils',
        priceLabel: '$35',
        swatchHex: '#78350F',
      },
      {
        name: 'Executive Cut & Beard',
        subtitle: '60 min · Full Grooming',
        priceLabel: '$65',
        swatchHex: '#D4AF37',
      },
    ],
  },
  {
    id: 'dentist',
    label: 'Dental & Medical Clinic',
    defaultMode: 'service',
    defaultBrandName: 'Brighton Dental Studio',
    defaultAnnouncement: 'New Patients Welcome · Same-Week Appointments',
    defaultHeadline: 'Gentle Care. Confident Smiles.',
    defaultTagline: 'Modern digital dentistry, cosmetic whitening, and family checkups in calm comfort.',
    defaultCta: 'Book Visit',
    navLinks: ['Treatments', 'Doctors', 'Insurance'],
    headerActionLabel: 'Book Visit',
    trustNote: 'Most PPO Insurance Accepted',
    sectionHeading: 'Featured Patient Treatments',
    lockedFeaturesSummary: 'Patient Booking Form · Insurance Checker · Clinic Map · Reviews',
    items: [
      {
        name: '3D Exam & Cleaning',
        subtitle: '50 min · Digital X-Ray',
        priceLabel: '$129',
        swatchHex: '#0284C7',
      },
      {
        name: 'Laser Smile Whitening',
        subtitle: '60 min · Enamel Safe',
        priceLabel: '$249',
        swatchHex: '#E2E8F0',
      },
      {
        name: 'Clear Aligner Consult',
        subtitle: '30 min · 3D Scan',
        priceLabel: 'Free',
        swatchHex: '#3B82F6',
      },
    ],
  },
  {
    id: 'restaurant',
    label: 'Restaurant & Cafe',
    defaultMode: 'service',
    defaultBrandName: 'Saffron & Ember Kitchen',
    defaultAnnouncement: 'Fresh Wood-Fired Menu · Reserve Your Table Tonight',
    defaultHeadline: 'Bold Flavors. Warm Hospitality.',
    defaultTagline: 'Seasonal small plates, specialty espresso, and chef-curated evening dining.',
    defaultCta: 'Reserve Table',
    navLinks: ['Menu', 'Hours', 'Catering'],
    headerActionLabel: 'Reserve',
    trustNote: 'Dine-In & Private Events',
    sectionHeading: 'Popular Plates & Drinks',
    lockedFeaturesSummary: 'Full Interactive Menu · Table Reservations · Catering Form · Map',
    items: [
      {
        name: 'Charred Wagyu Bowl',
        subtitle: 'Chef Special · Truffle Rice',
        priceLabel: '$24',
        swatchHex: '#991B1B',
      },
      {
        name: 'Smoked Maple Latte',
        subtitle: 'Single-Origin Espresso',
        priceLabel: '$7',
        swatchHex: '#92400E',
      },
      {
        name: 'Evening Tasting Board',
        subtitle: 'For Two · 4 Courses',
        priceLabel: '$68',
        swatchHex: '#D97706',
      },
    ],
  },
  {
    id: 'fitness',
    label: 'Gym & Personal Training',
    defaultMode: 'service',
    defaultBrandName: 'Ironhouse Athletic Club',
    defaultAnnouncement: 'First Trial Session Free · No Long-Term Contracts',
    defaultHeadline: 'Train Harder. Move Stronger.',
    defaultTagline: 'Strength coaching, athletic conditioning, and small-group performance classes.',
    defaultCta: 'Claim Free Pass',
    navLinks: ['Programs', 'Coaches', 'Memberships'],
    headerActionLabel: 'Join Now',
    trustNote: '24/7 Keycard Access',
    sectionHeading: 'Coaching & Class Passes',
    lockedFeaturesSummary: 'Class Schedule · Coach Profiles · Trial Pass Form · Pricing',
    items: [
      {
        name: '1-on-1 Strength Coaching',
        subtitle: '60 min · Custom Plan',
        priceLabel: '$85',
        swatchHex: '#DC2626',
      },
      {
        name: 'Unlimited Group Classes',
        subtitle: 'Monthly Club Pass',
        priceLabel: '$119/mo',
        swatchHex: '#1E293B',
      },
      {
        name: 'Recovery & Cold Plunge',
        subtitle: 'Sauna + Contrast Suite',
        priceLabel: '$45',
        swatchHex: '#0F766E',
      },
    ],
  },
  {
    id: 'streetwear',
    label: 'Streetwear & Apparel',
    defaultMode: 'store',
    defaultBrandName: 'Kurogane Studio',
    defaultAnnouncement: 'Free Worldwide Shipping · New Drop Available Now',
    defaultHeadline: 'Engineered Fleece. Limited Drops.',
    defaultTagline: '400 GSM boxy hoodies and graphic crewnecks shipped worldwide.',
    defaultCta: 'Shop Collection',
    navLinks: ['Drops', 'Lookbook', 'Bulk'],
    headerActionLabel: 'Bag (0)',
    trustNote: 'Free Worldwide Shipping',
    sectionHeading: 'Featured Collection Glimpse',
    lockedFeaturesSummary: 'Live Filters · Quick View · Bag Checkout · Bulk Portal',
    items: [
      {
        name: 'Signature Graphic Hoodie',
        subtitle: '400 GSM Heavyweight',
        priceLabel: '$55',
        swatchHex: '#18181B',
        image: '/src/assets/images/anime_hoodie_ronin_duo_1797014167739.jpg',
      },
      {
        name: 'Capsule Crewneck Fleece',
        subtitle: 'Drop-Shoulder Cut',
        priceLabel: '$50',
        swatchHex: '#1E3A5F',
        image: '/src/assets/images/anime_sweatshirt_mecha_duo_1797014168910.jpg',
      },
      {
        name: 'Archive Pullover Drop',
        subtitle: 'Limited Run · S–2XL',
        priceLabel: '$60',
        swatchHex: '#EDE4D3',
        image: '/src/assets/images/anime_hoodie_eclipse_duo_1797014168758.jpg',
      },
    ],
  },
  {
    id: 'footwear',
    label: 'Sneakers & Footwear',
    defaultMode: 'store',
    defaultBrandName: 'Atelier Stride',
    defaultAnnouncement: 'Small-Batch Footwear · Express Global Delivery',
    defaultHeadline: 'Sculpted Leather. Built for Miles.',
    defaultTagline: 'Small-batch court runners and vulcanized suede silhouettes.',
    defaultCta: 'Explore Drops',
    navLinks: ['Releases', 'Archive', 'Sizing'],
    headerActionLabel: 'Bag (0)',
    trustNote: 'Hand-Finished In-House',
    sectionHeading: 'Featured Footwear Drops',
    lockedFeaturesSummary: 'Size Stock Picker · Quick View · Checkout Bag · Tracking',
    items: [
      {
        name: 'Monolith Court Low',
        subtitle: 'Full-Grain Calfskin',
        priceLabel: '$165',
        swatchHex: '#18181B',
      },
      {
        name: 'Metro Runner V2',
        subtitle: 'Vibram Sole · Mesh',
        priceLabel: '$185',
        swatchHex: '#3B82F6',
      },
      {
        name: 'Heritage Suede Trainer',
        subtitle: 'Raw Rubber Cupsole',
        priceLabel: '$145',
        swatchHex: '#92704D',
      },
    ],
  },
  {
    id: 'jewelry',
    label: 'Watches & Jewelry',
    defaultMode: 'store',
    defaultBrandName: 'Vespera Fine Goods',
    defaultAnnouncement: 'Insured Express Shipping · Lifetime Craftsmanship Warranty',
    defaultHeadline: 'Solid Metal. Timeless Precision.',
    defaultTagline: 'Brushed 925 sterling chains, signet rings, and sapphire-glass watches.',
    defaultCta: 'Shop Collection',
    navLinks: ['Collections', 'Craft', 'Care'],
    headerActionLabel: 'Bag (0)',
    trustNote: 'Certified Precious Metals',
    sectionHeading: 'Curated Studio Pieces',
    lockedFeaturesSummary: 'Metal & Ring Filters · Insured Bag Checkout · Custom Engraving',
    items: [
      {
        name: 'Cuban Link Bracelet',
        subtitle: '925 Sterling Silver',
        priceLabel: '$140',
        swatchHex: '#C8CCD4',
      },
      {
        name: 'Obsidian Chrono 40mm',
        subtitle: 'Sapphire · Automatic',
        priceLabel: '$320',
        swatchHex: '#141413',
      },
      {
        name: 'Crest Signet Ring',
        subtitle: '18K Gold Vermeil',
        priceLabel: '$95',
        swatchHex: '#D4AF37',
      },
    ],
  },
  {
    id: 'custom',
    label: 'Any Other Business (Custom)',
    defaultMode: 'service',
    defaultBrandName: 'Apex Local Studio',
    defaultAnnouncement: 'Now Accepting New Clients · Fast Online Estimates',
    defaultHeadline: 'Your Business. Elevated Online.',
    defaultTagline: 'Tailored showcase website built for local services, agencies, salons, or shops.',
    defaultCta: 'Get Started',
    navLinks: ['Services', 'Work', 'Contact'],
    headerActionLabel: 'Book Call',
    trustNote: 'Custom Built For Your Brand',
    sectionHeading: 'Featured Offerings',
    lockedFeaturesSummary: 'Custom Service Pages · Lead Forms · Client Portal · Domain SSL',
    items: [
      {
        name: 'Signature Package',
        subtitle: 'Core Client Service',
        priceLabel: '$150',
        swatchHex: '#FF1E2D',
      },
      {
        name: 'Premium Consultation',
        subtitle: 'Dedicated 1-on-1 Session',
        priceLabel: '$95',
        swatchHex: '#3B82F6',
      },
      {
        name: 'Monthly Care Plan',
        subtitle: 'Priority Client Support',
        priceLabel: '$299',
        swatchHex: '#D4AF37',
      },
    ],
  },
];

export const SERVICE_CTA_PRESETS = ['Book Appointment', 'Get Quote', 'Book Visit'];
export const STORE_CTA_PRESETS = ['Shop Collection', 'Explore Drops', 'Order Now'];

export const INITIAL_STOREFRONT_DRAFT: StorefrontDraft = {
  brandName: 'Crown & Blade Barbers',
  announcement: 'Walk-Ins Welcome · Open Daily 9 AM – 8 PM',
  headline: 'Sharp Fades. Classic Craft.',
  tagline: 'Precision tapers, straight-razor hot towel shaves, and beard sculpting.',
  ctaLabel: 'Book Appointment',
  themeId: 'obsidian-neon',
  categoryId: 'barbershop',
  siteMode: 'service',
  fontMood: 'architectural',
  gridColumns: 3,
  customAccentHex: null,
};

export function getThemePreset(themeId: BuilderThemeId): StoreThemePreset {
  return BUILDER_THEMES.find((t) => t.id === themeId) ?? BUILDER_THEMES[0];
}

export function getCategoryConfig(categoryId: BuilderCategoryId): BuilderCategoryConfig {
  return BUILDER_CATEGORIES.find((c) => c.id === categoryId) ?? BUILDER_CATEGORIES[0];
}

export function getFontMoodConfig(mood: BuilderFontMood) {
  return BUILDER_FONT_MOODS.find((f) => f.id === mood) ?? BUILDER_FONT_MOODS[0];
}

export function buildPreviewDomainSlug(brandName: string): string {
  const cleaned = brandName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24);
  return `${cleaned || 'yourbusiness'}.com`;
}

export function resolveEffectiveAccent(draft: StorefrontDraft): string {
  const theme = getThemePreset(draft.themeId);
  return draft.customAccentHex || theme.accentHex;
}

export function resolveAccentContrastText(hex: string): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return '#FFFFFF';
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#09090B' : '#FFFFFF';
}

export function buildWebsiteInquiryEmail(
  draft: StorefrontDraft,
  customer: WebsiteInquiryCustomer
): { to: string; subject: string; body: string } {
  const theme = getThemePreset(draft.themeId);
  const category = getCategoryConfig(draft.categoryId);
  const fontMood = getFontMoodConfig(draft.fontMood);
  const effectiveAccent = resolveEffectiveAccent(draft);
  const brand = draft.brandName.trim() || 'My Business Website';
  const contactName = customer.customerName.trim() || 'Prospective Client';
  const contactEmail = customer.customerEmail.trim() || 'Not provided';
  const domain = customer.desiredDomain.trim() || buildPreviewDomainSlug(brand);
  const notes = customer.notes.trim() || 'Ready to review full $500 launch details.';
  const modeLabel =
    draft.siteMode === 'service' ? 'Service & Booking Website' : 'Online Store & Checkout';

  const subject = `$500 Custom Website Request — ${brand} (${category.label} · ${theme.name})`;
  const body = [
    'Hello Beyond Immersion Team,',
    '',
    `I designed a website theme preview on your builder and want to get more details about proceeding with the $${WEBSITE_BUILD_PRICE} Complete Website Launch package.`,
    '',
    'WEBSITE THEME DESIGN:',
    `Business / Brand Name: ${brand}`,
    `Industry / Niche: ${category.label}`,
    `Website Format: ${modeLabel}`,
    `Selected Theme: ${theme.name}`,
    `Typography Style: ${fontMood.label}`,
    `Accent Color: ${effectiveAccent}`,
    `Layout Grid: ${draft.gridColumns} Columns`,
    `Announcement Bar: ${draft.announcement.trim() || 'None'}`,
    `Hero Headline: ${draft.headline.trim() || category.defaultHeadline}`,
    `Hero Tagline: ${draft.tagline.trim() || category.defaultTagline}`,
    '',
    'PACKAGE & CLIENT DETAILS:',
    `Package Selected: Complete Custom Website Launch — $${WEBSITE_BUILD_PRICE} USD`,
    `Client Name: ${contactName}`,
    `Client Email: ${contactEmail}`,
    `Desired Domain: ${domain}`,
    `Additional Notes: ${notes}`,
    '',
    'Please reply with next steps, timeline, and payment instructions.',
    '',
    'Thank you,',
    contactName,
  ].join('\n');

  return {
    to: STORE_ORDER_EMAIL,
    subject,
    body,
  };
}

export function buildWebsiteInquiryMailtoHref(
  draft: StorefrontDraft,
  customer: WebsiteInquiryCustomer
): string {
  const email = buildWebsiteInquiryEmail(draft, customer);
  return `mailto:${email.to}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
}
