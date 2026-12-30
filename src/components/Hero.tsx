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
      if (window.innerWidth < 768) {
        setScrollRatio(0);
        return;
      }
      const vh = window.innerHeight || 1;
      setScrollRatio(Math.max(0, Math.min(1, window.scrollY / vh)));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex flex-col justify-between md:flex-row md:items-end overflow-hidden bg-[#0C1311] text-[#F7F3EA]"
    >
      {/* Mobile Showcase Photo: full salon + NER reception desk clearly visible above copy */}
      <div className="relative w-full aspect-[16/11] sm:aspect-[16/10] shrink-0 mt-[72px] sm:mt-[84px] md:hidden overflow-hidden bg-[#0C1311]">
        {!imgError ? (
          <img
            src={SALON_IMAGES.hero}
            alt="NER UNISEX SELON luxury interior in Thirukanjal"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center brightness-[0.98] saturate-[0.98] contrast-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#192822] via-[#0F1815] to-[#0C1311]" />
        )}
        {/* Soft top & bottom blends so photo melts seamlessly into Emerald Noir */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0C1311]/72 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0C1311] via-[#0C1311]/45 to-transparent"
        />
      </div>

      {/* Desktop Full-Bleed Salon Photography with Subtle Parallax */}
      <div
        className="hidden md:block absolute inset-0 will-change-transform"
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
            className="w-full h-full object-cover object-center brightness-[0.95] saturate-[0.98] contrast-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#192822] via-[#0F1815] to-[#0C1311]" />
        )}
      </div>

      {/* Desktop Atmospheric Vignettes */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#0C1311]/82 via-[#0C1311]/16 to-[#0C1311]/26"
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0C1311]/62 via-[#0E1815]/18 to-transparent"
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(216,188,130,0.1),transparent_55%)]"
      />

      {/* Luxury Hero Composition (centered editorial on mobile, cinematic left-aligned on desktop) */}
      <div
        className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 md:px-10 -mt-6 pt-2 pb-[max(2.25rem,env(safe-area-inset-bottom))] md:mt-0 md:pt-32 md:pb-20 flex-1 md:flex-none flex flex-col justify-center md:flex-row md:items-end md:justify-between gap-8 will-change-transform"
        style={{
          transform: scrollRatio > 0 ? `translate3d(0, ${scrollRatio * -24}px, 0)` : undefined,
          opacity: scrollRatio > 0 ? Math.max(0, 1 - scrollRatio * 1.15) : 1,
        }}
      >
        <div className="w-full max-w-2xl mx-auto md:mx-0 flex flex-col items-center text-center md:items-start md:text-left">
          {/* Quiet Haute-Maison Whisper Eyebrow */}
          <p className="hero-rise text-luminous font-sans text-[10px] sm:text-[11px] md:text-[12px] uppercase tracking-[0.22em] md:tracking-[0.34em] text-[#D8BC82]/95 mb-2.5 md:mb-4 cursor-default">
            ONE ROOF EVERY LOOK
          </p>

          {/* Sculptural Cinzel Serif NER Wordmark over Wide-Tracked UNISEX SELON */}
          <h1 className="ner-lockup flex flex-col items-center md:items-start cursor-default select-none">
            <span className="ner-kinetic font-brand font-semibold uppercase text-[clamp(3.6rem,16vw,7.8rem)] leading-[0.88] md:leading-[0.9] tracking-[0.12em] md:tracking-[0.14em]">
              NER
            </span>
            <span className="ner-subbrand font-sans font-light uppercase text-[clamp(0.86rem,3.4vw,1.65rem)] leading-[1.2] tracking-[0.26em] md:tracking-[0.42em] text-[#D8BC82] mt-2 md:mt-2.5">
              UNISEX SELON
            </span>
          </h1>

          {/* Delicate Animated Champagne Hairline */}
          <div
            className="gold-rule gold-rule-hero hero-rule-anim w-32 sm:w-36 md:w-44 my-4 md:my-6"
            aria-hidden="true"
          />

          {/* Poetic Cormorant Garamond Salon Copy */}
          <p className="hero-rise hero-rise-d1 text-luminous font-editorial italic text-[clamp(1.12rem,4.4vw,1.62rem)] text-[#F7F3EA]/90 leading-[1.48] md:leading-[1.52] max-w-sm sm:max-w-lg md:max-w-xl font-normal cursor-default">
            Where timeless Indian elegance meets contemporary hair couture, bridal artistry, radiant
            skin rituals, bespoke nails, and fine-line ink.
          </p>

          {/* Quiet Location & Hours Meta Line */}
          <p className="hero-rise hero-rise-d2 text-luminous mt-4 md:mt-5 inline-flex flex-wrap items-center justify-center md:justify-start gap-x-2 md:gap-x-2.5 gap-y-1 font-sans text-[11px] md:text-[12px] tracking-[0.14em] md:tracking-[0.16em] uppercase text-[#D8BC82]/95 cursor-default">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{SALON_LOCATION.shortCity}</span>
            <span className="text-[#D8BC82]/40">·</span>
            <span className="text-[#F7F3EA]/78 normal-case tracking-[0.03em] text-[12.5px] md:text-[13px]">
              Daily, {SALON_LOCATION.hours}
            </span>
          </p>

          {/* Clean Dual CTAs */}
          <div className="hero-rise hero-rise-d3 w-full max-w-sm md:max-w-none flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3 md:gap-4 mt-6 md:mt-8">
            <button
              type="button"
              onClick={onStartBooking}
              className="pill-gold w-full sm:w-auto inline-flex items-center justify-center rounded-full h-[48px] md:h-[50px] px-7 md:px-8 font-sans text-[12.5px] md:text-[13px] uppercase tracking-[0.16em] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve Your Visit
            </button>
            <a
              href="#services"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full h-[48px] md:h-[50px] px-7 md:px-8 border border-[#D8BC82]/55 bg-[#0C1311]/55 backdrop-blur-sm font-sans text-[12.5px] md:text-[13px] uppercase tracking-[0.16em] text-[#F7F3EA] font-medium hover:bg-[#D8BC82]/16 hover:border-[#D8BC82] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(216,188,130,0.4)] active:translate-y-0 transition-all duration-300 whitespace-nowrap shrink-0"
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
