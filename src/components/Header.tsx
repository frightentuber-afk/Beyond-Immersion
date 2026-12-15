import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { PageId } from '../data/catalog';

interface HeaderProps {
  activePage: PageId;
  cartCount: number;
  isSignedIn: boolean;
  onNavigate: (page: PageId) => void;
  onOpenCart: () => void;
}

export function Header({
  activePage,
  cartCount,
  isSignedIn,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handlePageClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: PageId; label: string }[] = [
    { id: 'retail', label: 'Retail' },
    { id: 'bulk', label: 'Bulk Apparel' },
    { id: 'custom', label: 'Custom Orders' },
    { id: 'builder', label: 'Site Builder' },
    { id: 'account', label: isSignedIn ? 'Bulk Account' : 'Bulk Login' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#C8CCD4]/15 bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 md:gap-8 lg:px-10">
        {/* Zone 1: Brand Emblem & Wordmark */}
        <a
          href="#retail"
          onClick={(e) => {
            e.preventDefault();
            handlePageClick('retail');
          }}
          className="inline-flex min-w-0 items-center gap-2 sm:gap-3 font-display text-xs font-bold tracking-[0.02em] text-[#F2F4F8] uppercase whitespace-nowrap shrink-0 sm:text-lg sm:tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF1E2D]"
        >
          <span className="inline-flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-sm bg-[#F2F4F8] p-0.5 ring-1 ring-[#C8CCD4]/35">
            <img
              src="/assets/aistudio/1000251027_96156903.png"
              alt="Beyond Immersion logo"
              className="h-full w-full object-contain"
            />
          </span>
          <span>Beyond Immersion</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-8 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handlePageClick(item.id)}
                className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF1E2D] ${
                  active
                    ? 'text-[#FF1E2D] underline decoration-[#FF1E2D] decoration-2 underline-offset-8'
                    : 'text-[#B4BAC4] hover:text-[#F2F4F8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="inline-flex min-h-9 sm:min-h-10 items-center gap-1.5 sm:gap-2 rounded-sm bg-[#FF1E2D] px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs font-bold tracking-wide text-[#09090B] transition-colors hover:bg-[#FF424F] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-sm border border-[#C8CCD4]/20 text-[#F2F4F8] md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#C8CCD4]/15 bg-[#121215] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2 text-sm font-medium">
            {navItems.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handlePageClick(item.id)}
                  className={`min-h-11 text-left py-2 border-b border-[#C8CCD4]/10 last:border-b-0 cursor-pointer ${
                    active ? 'text-[#FF1E2D] font-semibold' : 'text-[#F2F4F8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
