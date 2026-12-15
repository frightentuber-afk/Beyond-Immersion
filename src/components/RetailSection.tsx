import { ArrowRight } from 'lucide-react';
import {
  RETAIL_CATEGORY_TABS,
  RETAIL_PRODUCTS,
  type GarmentSize,
  type RetailCategoryId,
  type RetailProduct,
} from '../data/catalog';
import { collectAvailableFacets } from '../utils/store';
import { ProductGrid } from './ProductGrid';

interface RetailSectionProps {
  products: RetailProduct[];
  activeCategory: RetailCategoryId;
  selectedSizes: GarmentSize[];
  selectedColors: string[];
  searchQuery: string;
  onCategoryChange: (category: RetailCategoryId) => void;
  onToggleSize: (size: GarmentSize) => void;
  onToggleColor: (colorName: string) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  onSelectProduct: (product: RetailProduct) => void;
  onGoToBulk: () => void;
}

const RETAIL_FACETS = collectAvailableFacets(RETAIL_PRODUCTS);

export function RetailSection({
  products,
  activeCategory,
  selectedSizes,
  selectedColors,
  searchQuery,
  onCategoryChange,
  onToggleSize,
  onToggleColor,
  onSearchChange,
  onResetFilters,
  onSelectProduct,
  onGoToBulk,
}: RetailSectionProps) {
  const categoriesWithCounts = RETAIL_CATEGORY_TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    count:
      tab.id === 'all'
        ? RETAIL_PRODUCTS.length
        : RETAIL_PRODUCTS.filter((p) => p.garmentType === tab.id).length,
  }));

  return (
    <section
      id="retail-catalog"
      aria-labelledby="retail-heading"
      className="mx-auto max-w-[1280px] px-6 py-16 sm:py-20 lg:px-10 lg:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-[#C8CCD4]/15 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
            Retail Collection · 100 Anime Designs
          </p>
          <h2
            id="retail-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F4F8] sm:text-4xl"
          >
            Anime Hoodies & Sweatshirts
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#B4BAC4]">
          Browse 50 signature anime hoodies and 50 boxy anime sweatshirts — every piece is $50 flat with free shipping in Black, Navy, Cream, and White.
        </p>
      </div>

      {/* Responsive Product Grid with Filter Sidebar */}
      <ProductGrid
        testId="retail-product-grid"
        products={products}
        totalCount={RETAIL_PRODUCTS.length}
        categories={categoriesWithCounts}
        activeCategory={activeCategory}
        availableSizes={RETAIL_FACETS.sizes}
        selectedSizes={selectedSizes}
        availableColors={RETAIL_FACETS.colors}
        selectedColors={selectedColors}
        searchQuery={searchQuery}
        searchPlaceholder="Search Ronin, Kitsune, Mecha..."
        searchLabel="Search anime hoodies and sweatshirts"
        emptyTitle="No anime drops match your active filters"
        onCategoryChange={onCategoryChange}
        onToggleSize={onToggleSize}
        onToggleColor={onToggleColor}
        onSearchChange={onSearchChange}
        onResetFilters={onResetFilters}
        onQuickView={onSelectProduct}
      />

      {/* Route Forward to Bulk Wholesale Section */}
      <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[#C8CCD4]/15 pt-10 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
            Wholesale & Custom Manufacturing
          </p>
          <p className="mt-1.5 text-base font-medium text-[#F2F4F8]">
            Ordering blank heavyweight hoodies, sweatshirts, or tees in bulk?
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToBulk}
          className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-[#C8CCD4]/25 bg-[#141417] px-6 py-2.5 text-xs font-semibold text-[#F2F4F8] transition-colors hover:border-[#FF1E2D] hover:text-[#FF1E2D] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Explore Bulk Pages</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
