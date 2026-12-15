import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BUILDER_CATEGORIES,
  BUILDER_FONT_MOODS,
  BUILDER_THEMES,
  INITIAL_STOREFRONT_DRAFT,
  WEBSITE_BUILD_PRICE,
  buildPreviewDomainSlug,
  buildWebsiteInquiryEmail,
  buildWebsiteInquiryMailtoHref,
  getCategoryConfig,
  getFontMoodConfig,
  getThemePreset,
  resolveAccentContrastText,
  resolveEffectiveAccent,
} from './storeBuilder.ts';

test('WEBSITE_BUILD_PRICE is fixed at 500 USD', () => {
  assert.equal(WEBSITE_BUILD_PRICE, 500);
});

test('BUILDER_CATEGORIES includes barbershop, dentist, restaurant, streetwear, and custom', () => {
  const ids = BUILDER_CATEGORIES.map((c) => c.id);
  assert.ok(ids.includes('barbershop'));
  assert.ok(ids.includes('dentist'));
  assert.ok(ids.includes('restaurant'));
  assert.ok(ids.includes('streetwear'));
  assert.ok(ids.includes('custom'));
  assert.equal(BUILDER_THEMES.length, 5);
  assert.equal(BUILDER_FONT_MOODS.length, 3);

  const barber = getCategoryConfig('barbershop');
  assert.equal(barber.defaultMode, 'service');
  assert.equal(barber.headerActionLabel, 'Book Chair');

  const dentist = getCategoryConfig('dentist');
  assert.equal(dentist.defaultMode, 'service');
  assert.equal(dentist.headerActionLabel, 'Book Visit');

  const cobalt = getThemePreset('midnight-cobalt');
  assert.equal(cobalt.name, 'Midnight Cobalt');

  const editorial = getFontMoodConfig('editorial');
  assert.equal(editorial.label, 'Luxury Serif');
});

test('buildPreviewDomainSlug strips non-alphanumerics and formats .com URL', () => {
  assert.equal(buildPreviewDomainSlug('Crown & Blade Barbers!'), 'crownbladebarbers.com');
  assert.equal(buildPreviewDomainSlug('   '), 'yourbusiness.com');
});

test('resolveEffectiveAccent respects custom swatch overrides and computes readable button text', () => {
  const baseAccent = resolveEffectiveAccent(INITIAL_STOREFRONT_DRAFT);
  assert.equal(baseAccent, '#FF1E2D');

  const customDraft = {
    ...INITIAL_STOREFRONT_DRAFT,
    customAccentHex: '#D4AF37',
  };
  assert.equal(resolveEffectiveAccent(customDraft), '#D4AF37');
  assert.equal(resolveAccentContrastText('#D4AF37'), '#09090B');
  assert.equal(resolveAccentContrastText('#141413'), '#FFFFFF');
});

test('buildWebsiteInquiryEmail & mailto link support barber/dentist service sites and $500 launch fee', () => {
  const draft = {
    ...INITIAL_STOREFRONT_DRAFT,
    brandName: 'Brighton Dental Studio',
    themeId: 'alabaster-minimal' as const,
    categoryId: 'dentist' as const,
    siteMode: 'service' as const,
    fontMood: 'editorial' as const,
    gridColumns: 3 as const,
    customAccentHex: '#3B82F6',
  };
  const customer = {
    customerName: 'Dr. Elena Vance',
    customerEmail: 'elena@brightondental.com',
    desiredDomain: 'brightondental.com',
    notes: 'Need patient intake & whitening pricing page.',
  };

  const email = buildWebsiteInquiryEmail(draft, customer);
  assert.equal(email.to, 'business.beyondimmersion@gmail.com');
  assert.match(email.subject, /\$500 Custom Website Request/);
  assert.match(email.subject, /Brighton Dental Studio/);
  assert.match(email.subject, /Dental & Medical Clinic/);
  assert.match(email.body, /Service & Booking Website/);
  assert.match(email.body, /\$500 USD/);
  assert.match(email.body, /Luxury Serif/);
  assert.match(email.body, /brightondental\.com/);

  const href = buildWebsiteInquiryMailtoHref(draft, customer);
  assert.ok(href.startsWith('mailto:business.beyondimmersion@gmail.com?subject='));
  assert.ok(href.includes('%24500'));
});
