import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  selectedCount: number;
  onOpenBooking: () => void;
  onOpenBookingsDrawer: () => void;
}

export function Navbar({ selectedCount, onOpenBooking, onOpenBookingsDrawer }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-400 ${
        scrolled
          ? 'bg-[#0C1311]/92 backdrop-blur-md border-b border-[#D8BC82]/28 shadow-[0_12px_32px_rgba(0,0,0,0.55)]'
          : 'bg-gradient-to-b from-[#0C1311]/82 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 h-[72px] sm:h-[84px] flex items-center justify-between gap-4 sm:gap-6">
        {/* Stacked Couture Brand Mark: NER (Cinzel serif) over UNISEX SELON (Outfit light) */}
        <a
          href="#top"
          className="ner-lockup flex flex-col leading-none select-none whitespace-nowrap shrink-0 group"
          aria-label="NER UNISEX SELON Home"
        >
          <span className="font-brand font-semibold uppercase text-[23px] sm:text-[29px] tracking-[0.16em] sm:tracking-[0.2em] text-[#F7F3EA] leading-[0.95] group-hover:text-[#EFE0BE] group-active:text-[#EFE0BE] transition-all duration-300 group-hover:[text-shadow:0_0_24px_rgba(216,188,130,0.42)]">
            NER
          </span>
          <span className="font-sans font-light uppercase text-[8px] sm:text-[9.5px] tracking-[0.24em] sm:tracking-[0.34em] text-[#D8BC82] mt-1 leading-none group-hover:text-[#EFE0BE] transition-colors">
            UNISEX SELON
          </span>
        </a>

        {/* Refined Couture Navigation */}
        <nav
          className="hidden md:flex items-center gap-9 text-[12.5px] font-medium uppercase tracking-[0.18em] text-[#F7F3EA]/82"
          aria-label="Primary navigation"
        >
          <a
            href="#services"
            className="text-rich hover:text-[#EFE0BE] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Suites
          </a>
          <a
            href="#specialists"
            className="text-rich hover:text-[#EFE0BE] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Artisans
          </a>
          <a
            href="#reviews"
            className="text-rich hover:text-[#EFE0BE] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Testimonials
          </a>
          <button
            type="button"
            onClick={onOpenBookingsDrawer}
            className="text-rich uppercase tracking-[0.18em] hover:text-[#EFE0BE] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Reservations
          </button>
        </nav>

        {/* Single Refined Reserve Pill (compact on mobile, full on desktop) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="pill-gold inline-flex items-center justify-center rounded-full h-[38px] sm:h-[42px] px-4 sm:px-7 text-[11px] sm:text-[12.5px] uppercase tracking-[0.14em] sm:tracking-[0.16em] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {selectedCount > 0 ? `Reserve (${selectedCount})` : 'Reserve'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D8BC82]/40 text-[#F7F3EA] hover:text-[#D8BC82] active:bg-[#D8BC82]/15 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden glass-panel border-x-0 border-b border-[#D8BC82]/35 px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[calc(100svh-72px)] overflow-y-auto flex flex-col gap-1"
        >
          <a
            href="#services"
            onClick={() => setMobileOpen(false)}
            className="text-luminous py-3 text-[13px] uppercase tracking-[0.18em] font-medium text-[#F7F3EA] hover:text-[#D8BC82] active:text-[#EFE0BE] border-b border-[#D8BC82]/12"
          >
            Suites
          </a>
          <a
            href="#specialists"
            onClick={() => setMobileOpen(false)}
            className="text-luminous py-3 text-[13px] uppercase tracking-[0.18em] font-medium text-[#F7F3EA] hover:text-[#D8BC82] active:text-[#EFE0BE] border-b border-[#D8BC82]/12"
          >
            Artisans
          </a>
          <a
            href="#reviews"
            onClick={() => setMobileOpen(false)}
            className="text-luminous py-3 text-[13px] uppercase tracking-[0.18em] font-medium text-[#F7F3EA] hover:text-[#D8BC82] active:text-[#EFE0BE] border-b border-[#D8BC82]/12"
          >
            Testimonials
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenBookingsDrawer();
            }}
            className="text-luminous py-3 text-left text-[13px] uppercase tracking-[0.18em] font-medium text-[#F7F3EA] hover:text-[#D8BC82] active:text-[#EFE0BE] cursor-pointer"
          >
            Reservations
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenBooking();
            }}
            className="pill-gold mt-3 w-full rounded-full py-3.5 text-[13px] uppercase tracking-[0.16em] font-semibold cursor-pointer"
          >
            {selectedCount > 0 ? `Reserve Selected (${selectedCount})` : 'Reserve Your Visit'}
          </button>
        </nav>
      )}
    </header>
  );
}
