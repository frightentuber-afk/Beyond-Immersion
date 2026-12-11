import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE } from '../data/catalog';

interface HeroSectionProps {
  onShopNow: () => void;
}

export function HeroSection({ onShopNow }: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="top"
      aria-label="Featured Collection"
      className="relative isolate flex min-h-[76vh] max-h-[820px] w-full items-end overflow-hidden border-b border-[#C8CCD4]/15 bg-[#09090B]"
    >
      {/* Background Photography */}
      {!imageFailed ? (
        <img
          src={HERO_IMAGE}
          alt="Curated rack of heavyweight Beyond Immersion cotton hoodies and fleece sweatshirts inside an architectural concrete studio"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center brightness-[0.72] contrast-[1.08]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-gradient-to-br from-[#18181C] via-[#0E0E11] to-[#09090B]"
        />
      )}

      {/* Measured Dark Scrim for >= 4.5:1 Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#09090B] via-[#09090B]/60 to-[#09090B]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#09090B]/88 via-[#09090B]/48 to-transparent"
      />

      {/* Minimalist Foreground Composition */}
      <div className="mx-auto w-full max-w-[1280px] px-6 pb-16 pt-28 sm:pb-20 lg:px-10 lg:pb-24">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-[#D1D5DB] uppercase">
            <span className="text-[#FF1E2D]">Anime Retail Drop</span> · $50 Flat · Free Shipping
          </p>

          <h1
            className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.025em] text-[#F2F4F8] sm:text-5xl lg:text-[64px]"
            style={{ textWrap: 'balance' }}
          >
            Engineered for Warmth. Built to Last.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C8CCD4] sm:text-lg">
            Heavyweight anime character hoodies and crewneck sweatshirts in Black, Navy, Cream, and White — $50 each with free shipping.
          </p>

          <div className="mt-8 flex items-center gap-6">
            <button
              type="button"
              onClick={onShopNow}
              className="group inline-flex min-h-12 items-center gap-3 rounded-sm bg-[#FF1E2D] px-8 py-3.5 text-sm font-bold tracking-wide text-[#09090B] shadow-[0_0_28px_rgba(255,30,45,0.35)] transition-all duration-200 hover:bg-[#FF424F] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF1E2D]"
            >
              <span>Shop Now</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
