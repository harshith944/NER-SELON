import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { SALON_IMAGES, SALON_LOCATION } from '../data/salonData';

interface HeroProps {
  onStartBooking: () => void;
}

export function Hero({ onStartBooking }: HeroProps) {
  const [imgError, setImgError] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      setScrollRatio(Math.max(0, Math.min(1, window.scrollY / vh)));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex items-end overflow-hidden bg-[#0C1311] text-[#F7F3EA]"
    >
      {/* Full-bleed salon interior photography with subtle parallax */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `translate3d(0, ${scrollRatio * 44}px, 0) scale(${1 + scrollRatio * 0.08})`,
        }}
      >
        {!imgError ? (
          <img
            src={SALON_IMAGES.hero}
            alt="NER UNISEX SELON luxury interior in Thirukanjal"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-[76%_center] sm:object-center brightness-[0.95] saturate-[0.98] contrast-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#192822] via-[#0F1815] to-[#0C1311]" />
        )}
      </div>

      {/* Light Emerald Noir Atmospheric Vignettes (keep background rich and visible) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0C1311]/82 via-[#0C1311]/16 to-[#0C1311]/26"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0C1311]/62 via-[#0E1815]/18 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(216,188,130,0.1),transparent_55%)]"
      />

      {/* Luxury Hero Composition */}
      <div
        className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-10 pb-12 sm:pb-20 pt-28 sm:pt-32 flex items-end justify-between gap-8 will-change-transform"
        style={{
          transform: `translate3d(0, ${scrollRatio * -24}px, 0)`,
          opacity: Math.max(0, 1 - scrollRatio * 1.15),
        }}
      >
        <div className="w-full max-w-2xl">
          {/* Quiet Haute-Maison Whisper Eyebrow */}
          <p className="hero-rise text-luminous font-sans text-[10px] sm:text-[12px] uppercase tracking-[0.2em] sm:tracking-[0.34em] text-[#D8BC82]/95 mb-3 sm:mb-4 cursor-default">
            Haute Beauty &amp; Grooming House
          </p>

          {/* Sculptural Cinzel Serif NER Wordmark over Wide-Tracked UNISEX SELON */}
          <h1 className="ner-lockup flex flex-col items-start cursor-default select-none">
            <span className="ner-kinetic font-brand font-semibold uppercase text-[clamp(3.3rem,17vw,7.8rem)] leading-[0.9] tracking-[0.12em] sm:tracking-[0.14em]">
              NER
            </span>
            <span className="ner-subbrand font-sans font-light uppercase text-[clamp(0.88rem,3.6vw,1.65rem)] leading-[1.2] tracking-[0.26em] sm:tracking-[0.42em] text-[#D8BC82] mt-2 sm:mt-2.5">
              UNISEX SELON
            </span>
          </h1>

          {/* Delicate Animated Champagne Hairline */}
          <div className="gold-rule hero-rule-anim w-28 sm:w-44 my-5 sm:my-6" aria-hidden="true" />

          {/* Poetic Cormorant Garamond Salon Copy */}
          <p className="hero-rise hero-rise-d1 text-luminous font-editorial italic text-[clamp(1.12rem,4.5vw,1.62rem)] text-[#F7F3EA]/92 leading-[1.5] max-w-xl font-normal cursor-default">
            Where timeless Indian elegance meets contemporary hair couture, bridal artistry, radiant
            skin rituals, bespoke nails, and fine-line ink.
          </p>

          {/* Quiet Location & Hours Meta Line */}
          <p className="hero-rise hero-rise-d2 text-luminous mt-4 sm:mt-5 inline-flex flex-wrap items-center gap-x-2 sm:gap-x-2.5 gap-y-1 font-sans text-[11px] sm:text-[12px] tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#D8BC82]/95 cursor-default">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{SALON_LOCATION.shortCity}</span>
            <span className="text-[#D8BC82]/40">·</span>
            <span className="text-[#F7F3EA]/80 normal-case tracking-[0.03em] text-[12.5px] sm:text-[13px]">
              Daily, {SALON_LOCATION.hours}
            </span>
          </p>

          {/* Clean Dual CTAs */}
          <div className="hero-rise hero-rise-d3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mt-7 sm:mt-8">
            <button
              type="button"
              onClick={onStartBooking}
              className="pill-gold w-full sm:w-auto inline-flex items-center justify-center rounded-full h-[50px] px-7 sm:px-8 font-sans text-[12.5px] sm:text-[13px] uppercase tracking-[0.16em] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve Your Visit
            </button>
            <a
              href="#services"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full h-[50px] px-7 sm:px-8 border border-[#D8BC82]/55 bg-[#0C1311]/55 backdrop-blur-sm font-sans text-[12.5px] sm:text-[13px] uppercase tracking-[0.16em] text-[#F7F3EA] font-medium hover:bg-[#D8BC82]/16 hover:border-[#D8BC82] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(216,188,130,0.4)] active:translate-y-0 transition-all duration-300 whitespace-nowrap shrink-0"
            >
              Discover Suites
            </a>
          </div>
        </div>

        {/* Quiet Vertical Scroll Cue (Desktop) */}
        <a
          href="#services"
          aria-label="Explore salon suites"
          className="hidden md:flex flex-col items-center gap-3 pb-2 text-[#D8BC82]/80 hover:text-[#EFE0BE] transition-colors shrink-0"
        >
          <span className="font-sans text-[10px] uppercase tracking-[0.3em] [writing-mode:vertical-rl]">
            Explore
          </span>
          <span className="w-[1px] h-14 bg-[#D8BC82]/22 relative overflow-hidden">
            <span className="scroll-cue-line absolute inset-0 bg-[#D8BC82]" />
          </span>
        </a>
      </div>
    </section>
  );
}
