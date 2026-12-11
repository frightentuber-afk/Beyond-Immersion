import { Lock, LogIn, Unlock } from 'lucide-react';
import {
  BULK_CATEGORY_TABS,
  BULK_PRODUCTS,
  type BulkCategoryId,
  type BulkProduct,
  type GarmentSize,
  type GsmWeight,
} from '../data/catalog';
import { collectAvailableFacets } from '../utils/store';
import { ProductGrid } from './ProductGrid';

interface CatalogSectionProps {
  products: BulkProduct[];
  activeCategory: BulkCategoryId;
  activeGsm: GsmWeight | 'all';
  selectedSizes: GarmentSize[];
  selectedColors: string[];
  searchQuery: string;
  isSignedIn: boolean;
  userEmail: string | null;
  authBusy: boolean;
  authError: string | null;
  onSignIn: () => void;
  onCategoryChange: (category: BulkCategoryId) => void;
  onGsmChange: (gsm: GsmWeight | 'all') => void;
  onToggleSize: (size: GarmentSize) => void;
  onToggleColor: (colorName: string) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: BulkProduct) => void;
}

const GSM_FILTERS: { id: GsmWeight | 'all'; label: string }[] = [
  { id: 'all', label: 'All Weights' },
  { id: 280, label: '280 GSM' },
  { id: 350, label: '350 GSM' },
  { id: 400, label: '400 GSM' },
];

const BULK_FACETS = collectAvailableFacets(BULK_PRODUCTS);

export function CatalogSection({
  products,
  activeCategory,
  activeGsm,
  selectedSizes,
  selectedColors,
  searchQuery,
  isSignedIn,
  userEmail,
  authBusy,
  authError,
  onSignIn,
  onCategoryChange,
  onGsmChange,
  onToggleSize,
  onToggleColor,
  onSearchChange,
  onResetFilters,
  onSelectProduct,
}: CatalogSectionProps) {
  const categoriesWithCounts = BULK_CATEGORY_TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    count:
      tab.id === 'all'
        ? BULK_PRODUCTS.length
        : BULK_PRODUCTS.filter((p) => p.category === tab.id).length,
  }));

  const gsmSidebarSection = (
    <div>
      <h3 className="text-xs font-semibold tracking-[0.12em] text-[#9BA3B0] uppercase">
        Fabric Weight (GSM)
      </h3>
      <div
        role="group"
        aria-label="Filter by fabric GSM weight"
        className="mt-3 grid grid-cols-2 gap-2"
      >
        {GSM_FILTERS.map((item) => {
          const selected = activeGsm === item.id;
          return (
            <button
              key={String(item.id)}
              type="button"
              aria-pressed={selected}
              onClick={() => onGsmChange(item.id)}
              className={`min-h-9 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selected
                  ? 'border-[#FF1E2D] bg-[#FF1E2D] font-bold text-[#09090B]'
                  : 'border-[#C8CCD4]/20 bg-[#141417] text-[#C8CCD4] hover:border-[#C8CCD4]/50'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="bulk-catalog"
      aria-labelledby="catalog-heading"
      className="mx-auto max-w-[1280px] px-6 py-12 sm:py-16 lg:px-10 lg:py-20"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-[#C8CCD4]/15 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
            Wholesale & Factory Direct
          </p>
          <h1
            id="catalog-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F4F8] sm:text-4xl"
          >
            Bulk Apparel
          </h1>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#B4BAC4]">
          Blank heavyweight hoodies, sweatshirts, and everyday tees priced for bulk orders. Automatic savings apply at 10+ (10% off) and 50+ units (20% off).
        </p>
      </div>

      {/* Wholesale Login Gate Banner */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-sm border border-[#C8CCD4]/18 bg-[#141417] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          {isSignedIn ? (
            <Unlock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8CCD4]" aria-hidden="true" />
          ) : (
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1E2D]" aria-hidden="true" />
          )}
          <div>
            <p className="text-sm font-semibold text-[#F2F4F8]">
              {isSignedIn
                ? `Wholesale access active (${userEmail})`
                : 'Login required for bulk purchases'}
            </p>
            <p className="mt-0.5 text-xs text-[#9BA3B0]">
              {isSignedIn
                ? 'Select any garment below to configure GSM weight and add wholesale units to your bag.'
                : 'You can browse factory specifications below. Sign in with Google to add bulk items and place wholesale orders.'}
            </p>
            {authError && (
              <p className="mt-1.5 text-xs text-[#FF4D58]">{authError}</p>
            )}
          </div>
        </div>

        {!isSignedIn && (
          <button
            type="button"
            disabled={authBusy}
            onClick={onSignIn}
            className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-[#FF1E2D] px-5 py-2 text-xs font-bold text-[#09090B] transition-colors hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>
        )}
      </div>

      {/* Responsive Product Grid with Filter Sidebar */}
      <ProductGrid
        testId="bulk-product-grid"
        products={products}
        totalCount={BULK_PRODUCTS.length}
        categories={categoriesWithCounts}
        activeCategory={activeCategory}
        availableSizes={BULK_FACETS.sizes}
        selectedSizes={selectedSizes}
        availableColors={BULK_FACETS.colors}
        selectedColors={selectedColors}
        searchQuery={searchQuery}
        searchPlaceholder="Search blanks, hoodies, polos..."
        searchLabel="Search bulk clothing"
        emptyTitle="No bulk garments match those filters"
        extraSidebarSection={gsmSidebarSection}
        extraActiveCount={activeGsm !== 'all' ? 1 : 0}
        onCategoryChange={onCategoryChange}
        onToggleSize={onToggleSize}
        onToggleColor={onToggleColor}
        onSearchChange={onSearchChange}
        onResetFilters={onResetFilters}
        onQuickView={onSelectProduct}
      />
    </section>
  );
}
