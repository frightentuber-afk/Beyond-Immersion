interface FooterProps {
  onOpenBuilder?: () => void;
}

export function Footer({ onOpenBuilder }: FooterProps) {
  return (
    <footer className="border-t border-[#C8CCD4]/15 bg-[#060608] text-[#B4BAC4]">
      <div className="mx-auto max-w-[1280px] px-6 py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[#F2F4F8] p-0.5 ring-1 ring-[#C8CCD4]/30">
                <img
                  src="/assets/aistudio/1000251027_96156903.png"
                  alt="Beyond Immersion logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <p className="font-display text-base font-bold tracking-[0.06em] text-[#F2F4F8] uppercase">
                Beyond Immersion
              </p>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#9BA3B0]">
              Wholesale and retail heavyweight basics and streetwear silhouettes engineered in Karachi, Pakistan (ZIP 71500).
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#F2F4F8] uppercase">
              Direct Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#9BA3B0]">
              <li>
                <a
                  href="mailto:business.beyondimmersion@gmail.com"
                  className="transition-colors hover:text-[#FF1E2D]"
                >
                  business.beyondimmersion@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://api.whatsapp.com/send/?phone=923148878782"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[#FF1E2D]"
                >
                  WhatsApp: +92-314-8878782
                </a>
              </li>
              <li className="flex gap-4 pt-1">
                <a
                  href="https://www.instagram.com/beyond__immersion/?hl=en"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-[#FF1E2D]"
                >
                  Instagram
                </a>
                <a
                  href="https://www.facebook.com/profile.php?id=61550649694822"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-[#FF1E2D]"
                >
                  Facebook
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#F2F4F8] uppercase">
              Shipping & Terms
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#9BA3B0]">
              Free USA shipping on all listed apparel. Worldwide shipping available with international carrier rates. Card, bank wire, and cash on delivery accepted.
            </p>
            {onOpenBuilder && (
              <button
                type="button"
                onClick={onOpenBuilder}
                className="mt-4 inline-flex text-xs font-semibold text-[#FF1E2D] underline underline-offset-4 transition-colors hover:text-[#FF424F] cursor-pointer"
              >
                Want a website like this? Preview Website Builder ($500) →
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#C8CCD4]/12 pt-6 text-xs text-[#7E8592] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Beyond Immersion. All rights reserved.</p>
          <p>Associated with Immersive Threads</p>
        </div>
      </div>
    </footer>
  );
}
