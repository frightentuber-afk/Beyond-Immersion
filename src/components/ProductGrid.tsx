import { Check, ChevronLeft, ChevronRight, Eye, Search, Shirt, SlidersHorizontal, X, ZoomIn } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import type { GarmentSize, StoreProduct } from '../data/catalog';
import { buildPaginationTokens, paginateProducts } from '../utils/store';

export interface CategoryFilterOption<T extends string> {
  id: T;
  label: string;
  count: number;
}

interface ProductGridProps<TProduct extends StoreProduct, TCategory extends string> {
  testId: string;
  products: TProduct[];
  totalCount: number;
  categories: CategoryFilterOption<TCategory>[];
  activeCategory: TCategory;
  availableSizes: GarmentSize[];
  selectedSizes: GarmentSize[];
  availableColors: { name: string; hex: string }[];
  selectedColors: string[];
  searchQuery: string;
  searchPlaceholder: string;
  searchLabel: string;
  emptyTitle: string;
  extraSidebarSection?: ReactNode;
  extraActiveCount?: number;
  onCategoryChange: (category: TCategory) => void;
  onToggleSize: (size: GarmentSize) => void;
  onToggleColor: (colorName: string) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  onQuickView: (product: TProduct) => void;
}

function ZoomableProductCard<TProduct extends StoreProduct>({
  product,
  onQuickView,
}: {
  product: TProduct;
  onQuickView: (product: TProduct) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const isRetail = product.kind === 'retail';

  return (
    <article
      data-testid={isRetail ? 'retail-card' : 'bulk-card'}
      className="group flex flex-col"
    >
      {/* Interactive Hover-to-Zoom Media Stage with Quick View Bar */}
      <div
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => {
          setIsZoomed(false);
          setZoomOrigin({ x: 50, y: 50 });
        }}
        onMouseMove={handleMouseMove}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#C8CCD4]/15 bg-[#161619] transition-colors group-hover:border-[#FF1E2D]/65"
      >
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.name}`}
          className="block h-full w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={
                isRetail
                  ? `${product.name} back and front view`
                  : product.name
              }
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: isZoomed ? 'scale(1.42)' : 'scale(1)',
              }}
              className={`h-full w-full object-cover transition-transform duration-200 ease-out motion-reduce:transition-none ${
                !isRetail && product.imageClass
                  ? product.imageClass
                  : 'object-center'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C1C21] to-[#111114] p-6 text-center text-[#B4BAC4]">
              <Shirt className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
              <span className="text-xs font-medium">{product.name}</span>
            </div>
          )}
        </button>

        {/* Subtle Zoom Indicator + Hover Quick View Trigger */}
        <div className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1 rounded-sm bg-[#09090B]/80 px-2 py-1 text-[10px] font-medium text-[#C8CCD4] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <ZoomIn className="h-3 w-3 text-[#FF1E2D]" aria-hidden="true" />
          <span>Hover Zoom</span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/45 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-sm bg-[#FF1E2D] px-4 py-1.5 text-xs font-bold text-[#09090B] shadow-md transition-colors hover:bg-[#FF424F] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="mt-4 flex flex-1 flex-col justify-between gap-2.5">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#9BA3B0]">
            {isRetail ? (
              <>
                <span>{product.garmentLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.characterSeries}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#FF1E2D]">Free Shipping</span>
              </>
            ) : (
              <>
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {product.gsmOptions.join(' / ')} GSM
                </span>
                {product.tag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#FF1E2D]">{product.tag}</span>
                  </>
                )}
              </>
            )}
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold text-[#F2F4F8] transition-colors group-hover:text-[#FF1E2D]">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left cursor-pointer hover:text-[#FF1E2D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
            >
              {product.name}
            </button>
          </h3>

          {/* Swatches */}
          <div className="mt-2.5 flex items-center gap-1.5" aria-label="Available colors">
            {product.colors.map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="h-3.5 w-3.5 rounded-full border border-[#C8CCD4]/35"
                style={{ backgroundColor: color.hex }}
              />
            ))}
            <span className="ml-1 truncate text-[11px] text-[#9BA3B0]">
              {product.sizes.join(' · ')}
            </span>
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between border-t border-[#C8CCD4]/12 pt-3">
          <span className="font-mono text-sm font-semibold tabular-nums text-[#F2F4F8]">
            {isRetail
              ? `$${product.price}.00`
              : `$${product.minPrice}–$${product.maxPrice}`}
          </span>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B4BAC4] transition-colors hover:text-[#FF1E2D] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quick View</span>
          </button>
        </div>
      </div>
    </article>
  );
}

const ITEMS_PER_PAGE = 12;

export function ProductGrid<TProduct extends StoreProduct, TCategory extends string>({
  testId,
  products,
  totalCount,
  categories,
  activeCategory,
  availableSizes,
  selectedSizes,
  availableColors,
  selectedColors,
  searchQuery,
  searchPlaceholder,
  searchLabel,
  emptyTitle,
  extraSidebarSection,
  extraActiveCount = 0,
  onCategoryChange,
  onToggleSize,
  onToggleColor,
  onSearchChange,
  onResetFilters,
  onQuickView,
}: ProductGridProps<TProduct, TCategory>) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const gridContainerRef = useRef<HTMLDivElement | null>(null);

  const sizeKey = selectedSizes.join(',');
  const colorKey = selectedColors.join(',');

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, sizeKey, colorKey, searchQuery, products.length]);

  const pagination = paginateProducts(products, currentPage, ITEMS_PER_PAGE);
  const paginationTokens = buildPaginationTokens(
    pagination.page,
    pagination.totalPages
  );

  const handlePageSelect = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), pagination.totalPages);
    setCurrentPage(clamped);
    gridContainerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const activeFilterCount =
    (activeCategory !== 'all' ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length +
    (searchQuery.trim().length > 0 ? 1 : 0) +
    extraActiveCount;

  const sidebarContent = (
    <div className="space-y-6">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-[#C8CCD4]/15 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#FF1E2D]" aria-hidden="true" />
          <span className="font-display text-sm font-bold tracking-wide text-[#F2F4F8] uppercase">
            Filters
          </span>
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-semibold text-[#FF1E2D] hover:text-[#FF424F] cursor-pointer"
          >
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold tracking-[0.12em] text-[#9BA3B0] uppercase">
          Categories
        </h3>
        <div role="radiogroup" aria-label="Filter by category" className="mt-3 space-y-1.5">
          {categories.map((cat) => {
            const selected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onCategoryChange(cat.id)}
                className={`flex w-full items-center justify-between rounded-sm px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#FF1E2D] font-bold text-[#09090B]'
                    : 'bg-[#141417] text-[#C8CCD4] hover:bg-[#1B1B20] hover:text-[#F2F4F8]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    selected ? 'text-[#09090B]/80' : 'text-[#7E8592]'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes Filter */}
      <div className="border-t border-[#C8CCD4]/12 pt-5">
        <h3 className="text-xs font-semibold tracking-[0.12em] text-[#9BA3B0] uppercase">
          Sizes
        </h3>
        <div
          role="group"
          aria-label="Filter by garment size"
          className="mt-3 grid grid-cols-3 gap-2"
        >
          {availableSizes.map((size) => {
            const selected = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggleSize(size)}
                className={`min-h-9 rounded-sm border px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#FF1E2D] bg-[#FF1E2D] text-[#09090B]'
                    : 'border-[#C8CCD4]/20 bg-[#141417] text-[#E5E7EB] hover:border-[#C8CCD4]/50'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colors Filter */}
      <div className="border-t border-[#C8CCD4]/12 pt-5">
        <h3 className="text-xs font-semibold tracking-[0.12em] text-[#9BA3B0] uppercase">
          Colors
        </h3>
        <div role="group" aria-label="Filter by garment color" className="mt-3 space-y-1.5">
          {availableColors.map((color) => {
            const selected = selectedColors.includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggleColor(color.name)}
                className={`flex w-full items-center justify-between rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#FF1E2D] bg-[#FF1E2D]/12 text-[#F2F4F8]'
                    : 'border-[#C8CCD4]/15 bg-[#141417] text-[#C8CCD4] hover:border-[#C8CCD4]/35 hover:text-[#F2F4F8]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-[#C8CCD4]/45"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  <span>{color.name}</span>
                </span>
                {selected && (
                  <Check className="h-3.5 w-3.5 text-[#FF1E2D]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {extraSidebarSection && (
        <div className="border-t border-[#C8CCD4]/12 pt-5">{extraSidebarSection}</div>
      )}
    </div>
  );

  return (
    <div ref={gridContainerRef} className="mt-8 scroll-mt-24">
      {/* Top Toolbar: Mobile Filters Toggle + Result Count + Search */}
      <div className="flex flex-col gap-3 border-b border-[#C8CCD4]/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#C8CCD4]/25 bg-[#141417] px-4 py-2 text-xs font-semibold text-[#F2F4F8] hover:border-[#FF1E2D] lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF1E2D]" aria-hidden="true" />
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>

          <p className="text-xs font-medium text-[#9BA3B0]">
            {pagination.totalItems === 0 ? (
              <>
                Showing{' '}
                <span className="font-mono font-semibold text-[#F2F4F8] tabular-nums">
                  0
                </span>{' '}
                of{' '}
                <span className="font-mono tabular-nums">{totalCount}</span> pieces
              </>
            ) : pagination.totalPages > 1 ? (
              <>
                Showing{' '}
                <span className="font-mono font-semibold text-[#F2F4F8] tabular-nums">
                  {pagination.startItem}–{pagination.endItem}
                </span>{' '}
                of{' '}
                <span className="font-mono font-semibold text-[#F2F4F8] tabular-nums">
                  {pagination.totalItems}
                </span>{' '}
                pieces
                {pagination.totalItems !== totalCount && (
                  <>
                    {' '}
                    (<span className="font-mono tabular-nums">{totalCount}</span> total)
                  </>
                )}
              </>
            ) : (
              <>
                Showing{' '}
                <span className="font-mono font-semibold text-[#F2F4F8] tabular-nums">
                  {products.length}
                </span>{' '}
                of{' '}
                <span className="font-mono tabular-nums">{totalCount}</span> pieces
              </>
            )}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor={`${testId}-search`} className="sr-only">
            {searchLabel}
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9BA3B0]"
            aria-hidden="true"
          />
          <input
            id={`${testId}-search`}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#141417] pl-9 pr-8 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-[#9BA3B0] hover:text-[#F2F4F8] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Main Sidebar + Responsive Product Grid */}
      <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-start">
        {/* Desktop Sticky Filter Sidebar */}
        <aside
          aria-label="Product filters"
          data-testid={`${testId}-sidebar`}
          className="hidden w-64 shrink-0 rounded-sm border border-[#C8CCD4]/15 bg-[#121215] p-5 lg:sticky lg:top-24 lg:block"
        >
          {sidebarContent}
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
            className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-[3px] lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <div
              className="flex h-full w-full max-w-xs flex-col border-r border-[#C8CCD4]/15 bg-[#121215] p-6 shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-base font-bold text-[#F2F4F8]">
                  Filter Apparel
                </span>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#B4BAC4] hover:bg-[#1E1E24] hover:text-[#F2F4F8] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {sidebarContent}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-6 w-full min-h-10 rounded-sm bg-[#FF1E2D] px-4 py-2.5 text-xs font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
              >
                View {products.length} Result{products.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        )}

        {/* Product Grid Area */}
        <div className="min-w-0 flex-1">
          {products.length === 0 ? (
            <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#141417] px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-[#F2F4F8]">
                {emptyTitle}
              </p>
              <p className="mt-2 text-sm text-[#B4BAC4]">
                Try removing a size, color, or category filter to see more styles.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 inline-flex min-h-10 items-center rounded-sm bg-[#FF1E2D] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div
                data-testid={testId}
                className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 xl:grid-cols-3"
              >
                {pagination.items.map((product) => (
                  <ZoomableProductCard
                    key={product.id}
                    product={product}
                    onQuickView={onQuickView}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <nav
                  aria-label="Catalog pagination"
                  data-testid={`${testId}-pagination`}
                  className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#C8CCD4]/15 pt-8 sm:flex-row"
                >
                  <p className="text-xs text-[#9BA3B0]">
                    Page{' '}
                    <span className="font-mono font-semibold text-[#F2F4F8] tabular-nums">
                      {pagination.page}
                    </span>{' '}
                    of{' '}
                    <span className="font-mono tabular-nums">
                      {pagination.totalPages}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => handlePageSelect(pagination.page - 1)}
                      aria-label="Previous catalog page"
                      className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-[#C8CCD4]/20 bg-[#141417] px-3 py-1.5 text-xs font-semibold text-[#E5E7EB] transition-colors hover:border-[#FF1E2D] hover:text-[#F2F4F8] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>

                    {paginationTokens.map((token, idx) =>
                      token === 'ellipsis' ? (
                        <span
                          key={`ellipsis-${idx}`}
                          aria-hidden="true"
                          className="px-2 font-mono text-xs text-[#7E8592]"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={token}
                          type="button"
                          aria-label={`Page ${token}`}
                          aria-current={
                            pagination.page === token ? 'page' : undefined
                          }
                          onClick={() => handlePageSelect(token)}
                          className={`min-h-9 min-w-9 rounded-sm border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                            pagination.page === token
                              ? 'border-[#FF1E2D] bg-[#FF1E2D] text-[#09090B]'
                              : 'border-[#C8CCD4]/20 bg-[#141417] text-[#E5E7EB] hover:border-[#C8CCD4]/50 hover:text-[#F2F4F8]'
                          }`}
                        >
                          {token}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => handlePageSelect(pagination.page + 1)}
                      aria-label="Next catalog page"
                      className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-[#C8CCD4]/20 bg-[#141417] px-3 py-1.5 text-xs font-semibold text-[#E5E7EB] transition-colors hover:border-[#FF1E2D] hover:text-[#F2F4F8] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
