import {
  Calendar,
  Check,
  Copy,
  Globe,
  Lock,
  Mail,
  Monitor,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BUILDER_ACCENT_SWATCHES,
  BUILDER_CATEGORIES,
  BUILDER_FONT_MOODS,
  BUILDER_THEMES,
  INITIAL_STOREFRONT_DRAFT,
  SERVICE_CTA_PRESETS,
  STORE_CTA_PRESETS,
  WEBSITE_BUILD_PRICE,
  buildPreviewDomainSlug,
  buildWebsiteInquiryEmail,
  buildWebsiteInquiryMailtoHref,
  getCategoryConfig,
  getFontMoodConfig,
  getThemePreset,
  resolveAccentContrastText,
  resolveEffectiveAccent,
  type BuilderCategoryId,
  type StorefrontDraft,
  type WebsiteInquiryCustomer,
} from '../utils/storeBuilder';

export function StoreBuilderSection() {
  const [draft, setDraft] = useState<StorefrontDraft>(INITIAL_STOREFRONT_DRAFT);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [showPricing, setShowPricing] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [customer, setCustomer] = useState<WebsiteInquiryCustomer>({
    customerName: '',
    customerEmail: '',
    desiredDomain: '',
    notes: '',
  });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const activeTheme = useMemo(() => getThemePreset(draft.themeId), [draft.themeId]);
  const activeCategory = useMemo(() => getCategoryConfig(draft.categoryId), [draft.categoryId]);
  const activeFontMood = useMemo(() => getFontMoodConfig(draft.fontMood), [draft.fontMood]);
  const effectiveAccent = useMemo(() => resolveEffectiveAccent(draft), [draft]);
  const accentTextColor = useMemo(
    () => resolveAccentContrastText(effectiveAccent),
    [effectiveAccent]
  );
  const previewDomain = useMemo(
    () => customer.desiredDomain.trim() || buildPreviewDomainSlug(draft.brandName),
    [customer.desiredDomain, draft.brandName]
  );

  const inquiryEmail = useMemo(
    () => buildWebsiteInquiryEmail(draft, customer),
    [draft, customer]
  );
  const mailtoHref = useMemo(
    () => buildWebsiteInquiryMailtoHref(draft, customer),
    [draft, customer]
  );

  const handleCategorySelect = (categoryId: BuilderCategoryId) => {
    const nextCat = getCategoryConfig(categoryId);
    const prevCat = getCategoryConfig(draft.categoryId);
    setDraft((prev) => ({
      ...prev,
      categoryId,
      siteMode: nextCat.defaultMode,
      brandName:
        prev.brandName === prevCat.defaultBrandName ? nextCat.defaultBrandName : prev.brandName,
      announcement:
        prev.announcement === prevCat.defaultAnnouncement
          ? nextCat.defaultAnnouncement
          : prev.announcement,
      headline:
        prev.headline === prevCat.defaultHeadline ? nextCat.defaultHeadline : prev.headline,
      tagline:
        prev.tagline === prevCat.defaultTagline ? nextCat.defaultTagline : prev.tagline,
      ctaLabel: prev.ctaLabel === prevCat.defaultCta ? nextCat.defaultCta : prev.ctaLabel,
    }));
    setPreviewNotice(null);
  };

  const handleRevealPricing = () => {
    setShowPricing(true);
    window.setTimeout(() => {
      const el = document.getElementById('builder-pricing');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleLockedInteraction = (featureName: string) => {
    setPreviewNotice(
      `${featureName} is locked in preview mode. Unlock full functionality with the $${WEBSITE_BUILD_PRICE} Launch Package.`
    );
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${inquiryEmail.to}\nSubject: ${inquiryEmail.subject}\n\n${inquiryEmail.body}`
      );
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      // Clipboard fallback ignored when browser denies permission
    }
  };

  const visibleItems =
    previewMode === 'mobile'
      ? activeCategory.items.slice(0, 2)
      : activeCategory.items.slice(0, draft.gridColumns);

  const ctaOptions = draft.siteMode === 'service' ? SERVICE_CTA_PRESETS : STORE_CTA_PRESETS;
  const isServiceMode = draft.siteMode === 'service';
  const previewHeaderBtnLabel =
    draft.categoryId === 'custom'
      ? isServiceMode
        ? 'Book Call'
        : 'Bag (0)'
      : isServiceMode
        ? activeCategory.headerActionLabel
        : 'Bag (0)';

  return (
    <section
      aria-labelledby="builder-heading"
      className="mx-auto max-w-[1280px] px-6 py-14 lg:px-10 lg:py-20"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col gap-5 border-b border-[#C8CCD4]/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
            Universal Business Website Studio · Preview Only
          </p>
          <h1
            id="builder-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F4F8] sm:text-4xl text-balance"
          >
            Preview a Custom Website for Any Business
          </h1>
        </div>
        <p className="max-w-lg text-sm leading-relaxed text-[#9BA3B0]">
          Built for barbershops, dental clinics, restaurants, gyms, online stores, and local brands. Customize your theme below to get a live visual glimpse, then click <strong className="font-semibold text-[#F2F4F8]">Get More Details</strong> to launch the complete website with our team.
        </p>
      </div>

      {/* Main Split Workspace: Controls Left (5 cols) + Sticky Theme Glimpse Preview Right (7 cols) */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Business & Theme Configurator */}
        <div className="space-y-6 rounded-sm border border-[#C8CCD4]/15 bg-[#121215] p-6 lg:col-span-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2F4F8]">
              1. Business Type &amp; Copy
            </h2>
            <p className="mt-1 text-xs text-[#9BA3B0]">
              Switch industries anytime — updates your live website glimpse immediately.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="builder-category"
                  className="block text-xs font-medium tracking-wide text-[#C8CCD4]"
                >
                  Business Industry
                </label>
                <select
                  id="builder-category"
                  value={draft.categoryId}
                  onChange={(e) => handleCategorySelect(e.target.value as BuilderCategoryId)}
                  className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#09090B] px-3 py-2 text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
                >
                  {BUILDER_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="builder-brand-name"
                  className="block text-xs font-medium tracking-wide text-[#C8CCD4]"
                >
                  Business Name
                </label>
                <input
                  id="builder-brand-name"
                  type="text"
                  maxLength={40}
                  value={draft.brandName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, brandName: e.target.value }))}
                  placeholder="e.g., Crown & Blade Barbers"
                  className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#09090B] px-3 py-2 text-sm text-[#F2F4F8] placeholder-[#6F7682] focus:border-[#FF1E2D] focus:outline-none"
                />
              </div>
            </div>

            {/* Format Switch: Service Booking vs Online Store */}
            <div>
              <p className="text-xs font-medium tracking-wide text-[#C8CCD4]">Website Format</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      siteMode: 'service',
                      ctaLabel: SERVICE_CTA_PRESETS[0],
                    }))
                  }
                  className={`min-h-9 rounded-sm border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isServiceMode
                      ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                      : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0] hover:text-[#F2F4F8]'
                  }`}
                >
                  Service &amp; Booking
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      siteMode: 'store',
                      ctaLabel: STORE_CTA_PRESETS[0],
                    }))
                  }
                  className={`min-h-9 rounded-sm border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    !isServiceMode
                      ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                      : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0] hover:text-[#F2F4F8]'
                  }`}
                >
                  Online Store
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="builder-announcement"
                className="block text-xs font-medium tracking-wide text-[#C8CCD4]"
              >
                Top Announcement Strip
              </label>
              <input
                id="builder-announcement"
                type="text"
                maxLength={70}
                value={draft.announcement}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, announcement: e.target.value }))
                }
                placeholder="Walk-Ins Welcome · Open Daily 9 AM – 8 PM"
                className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#09090B] px-3 py-2 text-sm text-[#F2F4F8] placeholder-[#6F7682] focus:border-[#FF1E2D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="builder-headline"
                className="block text-xs font-medium tracking-wide text-[#C8CCD4]"
              >
                Hero Headline
              </label>
              <input
                id="builder-headline"
                type="text"
                maxLength={60}
                value={draft.headline}
                onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
                className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#09090B] px-3 py-2 text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="builder-tagline"
                className="block text-xs font-medium tracking-wide text-[#C8CCD4]"
              >
                Subheadline
              </label>
              <input
                id="builder-tagline"
                type="text"
                maxLength={110}
                value={draft.tagline}
                onChange={(e) => setDraft((prev) => ({ ...prev, tagline: e.target.value }))}
                className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#09090B] px-3 py-2 text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
              />
            </div>
          </div>

          <div className="border-t border-[#C8CCD4]/12 pt-5">
            <h2 className="font-display text-lg font-semibold text-[#F2F4F8]">
              2. Pick Your Website Theme
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2" role="radiogroup" aria-label="Website themes">
              {BUILDER_THEMES.map((theme) => {
                const selected = draft.themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        themeId: theme.id,
                        customAccentHex: null,
                      }))
                    }
                    className={`flex items-center justify-between gap-3 rounded-sm border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#FF1E2D] bg-[#FF1E2D]/10'
                        : 'border-[#C8CCD4]/15 bg-[#09090B] hover:border-[#C8CCD4]/35'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F2F4F8]">{theme.name}</p>
                      <p className="truncate text-xs text-[#9BA3B0]">{theme.tagline}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                      <span
                        className="h-4 w-4 rounded-sm border border-white/20"
                        style={{ backgroundColor: theme.bgHex }}
                      />
                      <span
                        className="h-4 w-4 rounded-sm border border-white/20"
                        style={{ backgroundColor: theme.accentHex }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#C8CCD4]/12 pt-5">
            <h2 className="font-display text-sm font-semibold text-[#F2F4F8]">
              3. Typography &amp; Layout Style
            </h2>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {BUILDER_FONT_MOODS.map((mood) => {
                const active = draft.fontMood === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, fontMood: mood.id }))}
                    className={`min-h-10 rounded-sm border px-2.5 py-2 text-center text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                        : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0] hover:text-[#F2F4F8]'
                    }`}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#C8CCD4]">Accent Override</p>
                <div className="mt-2 flex items-center gap-1.5" role="group" aria-label="Accent color swatches">
                  {BUILDER_ACCENT_SWATCHES.map((hex) => {
                    const active = effectiveAccent.toLowerCase() === hex.toLowerCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Select accent color ${hex}`}
                        onClick={() => setDraft((prev) => ({ ...prev, customAccentHex: hex }))}
                        className={`h-6 w-6 shrink-0 rounded-sm border transition-transform cursor-pointer ${
                          active ? 'scale-110 border-[#F2F4F8] ring-2 ring-[#FF1E2D]' : 'border-white/25'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium tracking-wide text-[#C8CCD4]">Card Grid Layout</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {([2, 3] as const).map((cols) => {
                    const active = draft.gridColumns === cols;
                    return (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, gridColumns: cols }))}
                        className={`min-h-9 rounded-sm border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                            : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0] hover:text-[#F2F4F8]'
                        }`}
                      >
                        {cols}-Col Grid
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium tracking-wide text-[#C8CCD4]">Hero Button Text</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ctaOptions.map((label) => {
                  const active = draft.ctaLabel === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, ctaLabel: label }))}
                      className={`min-h-9 rounded-sm border px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                          : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0] hover:text-[#F2F4F8]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-[#C8CCD4]/15 pt-5">
            <button
              type="button"
              onClick={handleRevealPricing}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-[#FF1E2D] px-6 py-3 text-sm font-bold tracking-wide text-[#09090B] transition-colors hover:bg-[#FF424F] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
            >
              Get More Details
            </button>
            <p className="mt-2.5 text-center text-xs text-[#9BA3B0]">
              Visual theme glimpse only. Launch your complete website with our team for{' '}
              <span className="font-mono font-semibold tabular-nums text-[#F2F4F8]">
                ${WEBSITE_BUILD_PRICE}
              </span>
              .
            </p>
          </div>
        </div>

        {/* Right: Sticky Live Website Glimpse Preview */}
        <div className="space-y-4 lg:col-span-7 lg:sticky lg:top-24">
          {/* Preview Viewport Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#C8CCD4]/15 bg-[#121215] px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-[#C8CCD4]">
              <Lock className="h-3.5 w-3.5 text-[#FF1E2D]" aria-hidden="true" />
              <span className="font-semibold text-[#F2F4F8]">Live Visual Glimpse</span>
              <span aria-hidden="true" className="text-[#6F7682]">·</span>
              <span className="text-[#9BA3B0]">{activeTheme.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'desktop'
                    ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                    : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'mobile'
                    ? 'border-[#FF1E2D] bg-[#FF1E2D]/15 text-[#F2F4F8]'
                    : 'border-[#C8CCD4]/20 bg-[#09090B] text-[#9BA3B0]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          {/* Sandboxed Glimpse Preview Frame */}
          <div
            aria-label="Business website theme preview"
            className={`relative mx-auto overflow-hidden rounded-sm border border-[#C8CCD4]/20 shadow-2xl transition-all duration-200 ${
              previewMode === 'mobile' ? 'max-w-[390px]' : 'w-full'
            }`}
            style={{
              backgroundColor: activeTheme.bgHex,
              color: activeTheme.textHex,
            }}
          >
            {/* Simulated Browser Address Chrome */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#050507] px-4 py-2 text-[11px] text-[#9BA3B0]">
              <div className="flex items-center gap-1.5">
                <Globe className="h-3 w-3 text-[#C8CCD4]" aria-hidden="true" />
                <span className="font-mono tracking-tight text-[#C8CCD4]">
                  https://{previewDomain}
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-[#7E8592]">
                Theme Preview
              </span>
            </div>

            {/* Optional Announcement Bar */}
            {draft.announcement.trim().length > 0 && (
              <div
                className="px-4 py-1.5 text-center text-[11px] font-semibold tracking-wider uppercase"
                style={{
                  backgroundColor: effectiveAccent,
                  color: accentTextColor,
                }}
              >
                {draft.announcement.trim()}
              </div>
            )}

            {/* Preview Mock Header */}
            <div
              className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
              style={{
                borderColor: activeTheme.borderHex,
                backgroundColor: activeTheme.surfaceHex,
              }}
            >
              <span className="truncate font-display text-sm font-bold tracking-wider uppercase">
                {draft.brandName.trim() || 'Your Business'}
              </span>
              {previewMode === 'desktop' && (
                <div
                  className="hidden items-center gap-5 text-xs font-medium sm:flex"
                  style={{ color: activeTheme.mutedHex }}
                >
                  {activeCategory.navLinks.map((navLabel) => (
                    <button
                      key={navLabel}
                      type="button"
                      onClick={() => handleLockedInteraction(`${navLabel} Section`)}
                      className="cursor-pointer hover:opacity-80 whitespace-nowrap"
                    >
                      {navLabel}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  handleLockedInteraction(
                    isServiceMode
                      ? 'Online Appointment Scheduler'
                      : 'Live Shopping Bag & Checkout'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: effectiveAccent,
                  color: accentTextColor,
                }}
              >
                {isServiceMode ? (
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{previewHeaderBtnLabel}</span>
              </button>
            </div>

            {/* Preview Interactive Glimpse Alert Banner */}
            {previewNotice && (
              <div
                className="flex items-center justify-between gap-3 border-b px-5 py-2.5 text-xs"
                style={{
                  borderColor: effectiveAccent,
                  backgroundColor: activeTheme.isDark
                    ? 'rgba(255, 30, 45, 0.14)'
                    : 'rgba(20, 20, 19, 0.08)',
                }}
              >
                <span className="font-medium">{previewNotice}</span>
                <button
                  type="button"
                  onClick={handleRevealPricing}
                  className="shrink-0 font-bold underline underline-offset-4 cursor-pointer"
                  style={{ color: effectiveAccent }}
                >
                  View $500 Offer
                </button>
              </div>
            )}

            {/* Preview Hero Section */}
            <div
              className="border-b px-6 py-9 sm:px-8 sm:py-11"
              style={{ borderColor: activeTheme.borderHex }}
            >
              <p
                className="text-[11px] font-bold tracking-[0.16em] uppercase"
                style={{ color: effectiveAccent }}
              >
                {activeCategory.label}
              </p>
              <h3
                className={`mt-2 max-w-xl text-2xl sm:text-3xl text-balance ${activeFontMood.headlineClass}`}
              >
                {draft.headline.trim() || activeCategory.defaultHeadline}
              </h3>
              <p
                className="mt-2.5 max-w-lg text-xs leading-relaxed sm:text-sm"
                style={{ color: activeTheme.mutedHex }}
              >
                {draft.tagline.trim() || activeCategory.defaultTagline}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleRevealPricing}
                  className="rounded-sm px-5 py-2.5 text-xs font-bold tracking-wide cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: effectiveAccent,
                    color: accentTextColor,
                  }}
                >
                  {draft.ctaLabel} →
                </button>
                <span className="text-xs" style={{ color: activeTheme.mutedHex }}>
                  {activeCategory.trustNote}
                </span>
              </div>
            </div>

            {/* Preview Offerings / Collection Glimpse Row */}
            <div className="px-6 pt-7 pb-8 sm:px-8">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-sm font-semibold">
                  {activeCategory.sectionHeading}
                </p>
                <span className="text-xs" style={{ color: activeTheme.mutedHex }}>
                  Click card to test lock
                </span>
              </div>

              <div
                className={`grid gap-4 ${
                  previewMode === 'mobile'
                    ? 'grid-cols-2'
                    : draft.gridColumns === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                {visibleItems.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      handleLockedInteraction(
                        isServiceMode
                          ? `"${item.name}" Booking Slot`
                          : `"${item.name}" Quick View`
                      )
                    }
                    className="overflow-hidden rounded-sm border text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.surfaceHex,
                      borderColor: activeTheme.borderHex,
                    }}
                  >
                    <div
                      className="flex aspect-[4/3] items-center justify-center overflow-hidden"
                      style={{
                        backgroundColor: activeTheme.isDark ? '#0B0B0E' : '#EFECE6',
                      }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
                          <span
                            className="h-10 w-10 rounded-sm border border-white/15"
                            style={{ backgroundColor: item.swatchHex }}
                          />
                          <span
                            className="text-[11px] font-medium uppercase tracking-wider"
                            style={{ color: activeTheme.mutedHex }}
                          >
                            {item.subtitle}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold">{item.name}</p>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                        <span className="truncate" style={{ color: activeTheme.mutedHex }}>
                          {item.subtitle}
                        </span>
                        <span
                          className="font-mono font-bold tabular-nums shrink-0"
                          style={{ color: effectiveAccent }}
                        >
                          {item.priceLabel}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Locked Lower Page Preview Teaser */}
              <div
                className="mt-6 rounded-sm border border-dashed p-4 opacity-80"
                style={{
                  borderColor: activeTheme.borderHex,
                  backgroundColor: activeTheme.surfaceHex,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">Locked Sections Beyond Glimpse:</span>
                  <span style={{ color: activeTheme.mutedHex }}>
                    {activeCategory.lockedFeaturesSummary}
                  </span>
                </div>
              </div>
            </div>

            {/* Preview Cutoff / Paywall Continuation Bar */}
            <div
              className="border-t px-6 py-5 sm:px-8"
              style={{
                borderColor: activeTheme.borderHex,
                backgroundColor: activeTheme.surfaceHex,
              }}
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <Lock
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: effectiveAccent }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold sm:text-sm">
                      Visual Glimpse Only — {isServiceMode ? 'Booking, Reviews & Domain' : 'Checkout, Catalog & Domain'} Locked
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: activeTheme.mutedHex }}>
                      Want your business live like this? Unlock the complete site with our team.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRevealPricing}
                  className="min-h-10 shrink-0 rounded-sm px-4 py-2 text-xs font-bold tracking-wide cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: effectiveAccent,
                    color: accentTextColor,
                  }}
                >
                  Get More Details →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* $500 Full Custom Website Pricing & Email Redirection Panel */}
      <div
        id="builder-pricing"
        className={`mt-14 scroll-mt-24 rounded-sm border transition-colors ${
          showPricing
            ? 'border-[#FF1E2D] bg-[#121215]'
            : 'border-[#C8CCD4]/15 bg-[#121215]/75'
        } p-6 sm:p-10`}
      >
        {/* 3-Step Launch Roadmap */}
        <div className="mb-10 grid grid-cols-1 gap-4 border-b border-[#C8CCD4]/12 pb-8 md:grid-cols-3">
          {[
            {
              step: '01. Send Theme Spec',
              desc: 'Click Proceed via Email to send us your business name, industry, and selected theme.',
            },
            {
              step: '02. Custom Build & SSL',
              desc: 'We build out your full pages, booking/store checkout, mobile layout, and custom domain HTTPS.',
            },
            {
              step: '03. Ready for Customers',
              desc: 'Your website goes live on your domain—ready for Google Maps, TikTok, and client bookings or orders.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-sm border border-[#C8CCD4]/12 bg-[#09090B] p-4">
              <p className="text-xs font-bold tracking-wide text-[#FF1E2D]">{item.step}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B4BAC4]">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: $500 Pricing Summary */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
              Proceed Through Beyond Immersion
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F2F4F8] sm:text-3xl text-balance">
              Complete Website Launch Package
            </h2>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-4xl font-bold tabular-nums text-[#F2F4F8] sm:text-5xl">
                ${WEBSITE_BUILD_PRICE}
              </span>
              <span className="text-sm text-[#9BA3B0]">
                One-time build · Zero monthly platform fees
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#B4BAC4]">
              Your preview shows the visual direction of <strong className="text-[#F2F4F8]">{draft.brandName.trim() || 'your business'}</strong> in the <strong className="text-[#F2F4F8]">{activeTheme.name}</strong> theme. To go further and launch the real working website, proceed through us below.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-[#C8CCD4]">
              {[
                `Full custom build styled in ${activeTheme.name} (${activeFontMood.label})`,
                isServiceMode
                  ? 'Appointment/booking request forms, service menus & client reviews'
                  : 'Interactive Quick View modal, variant swatches & live filters',
                isServiceMode
                  ? 'Automated email alerts for new bookings & customer inquiries'
                  : 'Slide-over shopping bag & automated email order confirmations',
                `Custom domain (${previewDomain}) + HTTPS SSL security setup`,
                'Mobile-first tuning across iOS, Android, and desktop',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1E2D]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Customer Details + Direct Email Redirect */}
          <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#09090B] p-6 lg:col-span-6">
            <h3 className="font-display text-lg font-semibold text-[#F2F4F8]">
              Send Your Theme Design to Proceed
            </h3>
            <p className="mt-1 text-xs text-[#9BA3B0]">
              Redirects directly to{' '}
              <span className="font-medium text-[#F2F4F8]">business.beyondimmersion@gmail.com</span>{' '}
              with your chosen industry, theme, and <span className="font-mono tabular-nums">$500</span> package prefilled.
            </p>

            {/* Live Selected Spec Summary Strip */}
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-sm border border-[#C8CCD4]/12 bg-[#121215] px-3.5 py-2.5 text-xs">
              <div className="truncate text-[#9BA3B0]">
                Business: <span className="font-medium text-[#F2F4F8]">{draft.brandName || 'Your Business'}</span>
              </div>
              <div className="truncate text-[#9BA3B0]">
                Theme: <span className="font-medium text-[#F2F4F8]">{activeTheme.name}</span>
              </div>
              <div className="truncate text-[#9BA3B0]">
                Industry: <span className="font-medium text-[#F2F4F8]">{activeCategory.label}</span>
              </div>
              <div className="truncate text-[#9BA3B0]">
                Price: <span className="font-mono font-bold tabular-nums text-[#FF1E2D]">${WEBSITE_BUILD_PRICE} USD</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-xs font-medium text-[#C8CCD4]"
                >
                  Your Name
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  value={customer.customerName}
                  onChange={(e) =>
                    setCustomer((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  placeholder="Alex Mercer"
                  className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#121215] px-3 py-2 text-sm text-[#F2F4F8] placeholder-[#6F7682] focus:border-[#FF1E2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-email"
                  className="block text-xs font-medium text-[#C8CCD4]"
                >
                  Your Email
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  value={customer.customerEmail}
                  onChange={(e) =>
                    setCustomer((prev) => ({ ...prev, customerEmail: e.target.value }))
                  }
                  placeholder="you@business.com"
                  className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#121215] px-3 py-2 text-sm text-[#F2F4F8] placeholder-[#6F7682] focus:border-[#FF1E2D] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="inquiry-domain"
                className="block text-xs font-medium text-[#C8CCD4]"
              >
                Desired Domain (optional)
              </label>
              <input
                id="inquiry-domain"
                type="text"
                value={customer.desiredDomain}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, desiredDomain: e.target.value }))
                }
                placeholder={`e.g., ${previewDomain}`}
                className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#121215] px-3 py-2 text-sm text-[#F2F4F8] placeholder-[#6F7682] focus:border-[#FF1E2D] focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label
                htmlFor="inquiry-notes"
                className="block text-xs font-medium text-[#C8CCD4]"
              >
                Notes for Your Build (optional)
              </label>
              <textarea
                id="inquiry-notes"
                rows={2}
                value={customer.notes}
                onChange={(e) =>
                  setCustomer((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Services/products, custom pages, booking links, or timeline..."
                className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#121215] px-3 py-2 text-sm text-[#F2F4F8] placeholder-[#6F7682] focus:border-[#FF1E2D] focus:outline-none"
              />
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={mailtoHref}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-sm bg-[#FF1E2D] px-5 py-3 text-sm font-bold tracking-wide text-[#09090B] transition-colors hover:bg-[#FF424F] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Proceed via Email — ${WEBSITE_BUILD_PRICE}</span>
              </a>

              <button
                type="button"
                onClick={() => void handleCopyBrief()}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-[#C8CCD4]/25 bg-[#121215] px-4 py-3 text-xs font-semibold text-[#F2F4F8] transition-colors hover:border-[#C8CCD4]/50 cursor-pointer whitespace-nowrap"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-[#FF1E2D]" aria-hidden="true" />
                    <span>Copied Spec</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Details</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
