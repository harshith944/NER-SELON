import { SALON_LOCATION } from '../data/salonData';

export function Footer({
  onOpenBooking,
  onOpenBookingsDrawer,
}: {
  onOpenBooking: () => void;
  onOpenBookingsDrawer: () => void;
}) {
  return (
    <footer className="bg-[#090E0C] text-[#F7F3EA] border-t border-[#D8BC82]/26">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-9 sm:gap-10">
        <div className="rv-air" style={{ transitionDelay: '0ms' }}>
          <a href="#top" className="ner-lockup inline-flex flex-col leading-none mb-4 group">
            <span className="font-brand font-semibold uppercase text-[28px] tracking-[0.18em] text-[#F7F3EA] leading-[0.9] group-hover:text-[#EFE0BE] group-hover:[text-shadow:0_0_24px_rgba(216,188,130,0.42)] transition-all duration-300">
              NER
            </span>
            <span className="font-sans font-light uppercase text-[9.5px] tracking-[0.34em] text-[#D8BC82] mt-1.5 group-hover:text-[#EFE0BE] transition-colors">
              UNISEX SELON
            </span>
          </a>
          <p className="text-[14px] text-[#F7F3EA]/62 leading-relaxed max-w-xs">
            Luxury hair, color, bridal makeup, skin rituals, nail artistry, and fine-line tattoos.
          </p>
        </div>

        <div className="rv-air" style={{ transitionDelay: '80ms' }}>
          <h3 className="font-display uppercase text-[11px] font-bold tracking-[0.2em] text-[#D8BC82] mb-4">
            Suites
          </h3>
          <ul className="space-y-2.5 text-[14px] text-[#F7F3EA]/70">
            <li><a href="#services" className="text-rich hover:text-[#EFE0BE] transition-colors">Haircuts &amp; Styling</a></li>
            <li><a href="#services" className="text-rich hover:text-[#EFE0BE] transition-colors">Coloring &amp; Hair Spa</a></li>
            <li><a href="#services" className="text-rich hover:text-[#EFE0BE] transition-colors">Bridal &amp; Groom Makeup</a></li>
            <li><a href="#services" className="text-rich hover:text-[#EFE0BE] transition-colors">Facial Treatments</a></li>
            <li><a href="#services" className="text-rich hover:text-[#EFE0BE] transition-colors">Nails &amp; Fine-Line Tattoos</a></li>
          </ul>
        </div>

        <div className="rv-air" style={{ transitionDelay: '160ms' }}>
          <h3 className="font-display uppercase text-[11px] font-bold tracking-[0.2em] text-[#D8BC82] mb-4">
            Visit Us
          </h3>
          <ul className="space-y-2 text-[14px] text-[#F7F3EA]/70 tabular-nums">
            <li>{SALON_LOCATION.days}</li>
            <li>{SALON_LOCATION.hours}</li>
            <li className="pt-2 text-[#F7F3EA]/55 break-words">{SALON_LOCATION.address}</li>
            <li className="text-[#F7F3EA]/55">{SALON_LOCATION.phone}</li>
          </ul>
        </div>

        <div className="rv-air" style={{ transitionDelay: '240ms' }}>
          <h3 className="font-display uppercase text-[11px] font-bold tracking-[0.2em] text-[#D8BC82] mb-4">
            Reservations
          </h3>
          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={onOpenBooking}
              className="pill-gold rounded-full px-7 py-2.5 text-[14px] font-semibold cursor-pointer"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={onOpenBookingsDrawer}
              className="text-rich text-[14px] text-[#F7F3EA]/70 hover:text-[#EFE0BE] transition-colors cursor-pointer"
            >
              View My Bookings →
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[#D8BC82]/16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[12px] text-[#F7F3EA]/48">
          <p>© 2026 NER UNISEX SELON. All rights reserved.</p>
          <p>Live availability · UPI, Card &amp; Wallet payments</p>
        </div>
      </div>
    </footer>
  );
}
