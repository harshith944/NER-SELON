import { useState } from 'react';
import { Check, ChevronDown, Plus, Sparkles } from 'lucide-react';
import {
  DISCIPLINE_SHOWCASES,
  formatCurrency,
  SALON_SERVICES,
  SERVICE_CATEGORIES,
} from '../data/salonData';
import type { SalonService, ServiceCategory } from '../types/salon';

interface ServiceCatalogProps {
  selectedIds: string[];
  onToggleService: (service: SalonService) => void;
  onQuickBookCategory: (category: ServiceCategory) => void;
}

export function ServiceCatalog({
  selectedIds,
  onToggleService,
  onQuickBookCategory,
}: ServiceCatalogProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'All' | ServiceCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleServices =
    activeCategory === 'All'
      ? SALON_SERVICES
      : SALON_SERVICES.filter((s) => s.category === activeCategory);

  function openMenuWithCategory(category: 'All' | ServiceCategory) {
    setActiveCategory(category);
    setMenuOpen(true);
    window.requestAnimationFrame(() => {
      const menuEl = document.getElementById('service-menu-ledger');
      menuEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  return (
    <section
      id="services"
      className="relative bg-gradient-to-b from-[#0C1311] via-[#101916] to-[#0C1311] py-16 sm:py-24 lg:py-32"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <p className="rv-air font-display uppercase text-[11px] sm:text-[12px] font-bold tracking-[0.22em] text-[#D8BC82] mb-2.5 sm:mb-3">
              Signature Suites
            </p>
            <h2 className="rv-left text-luminous font-display font-extrabold uppercase text-[clamp(1.85rem,7vw,3.4rem)] leading-[1.02] sm:leading-[0.98] tracking-[-0.02em] text-[#F7F3EA] text-balance cursor-default">
              Crafted for every ritual.
            </h2>
          </div>
          <p className="rv-right text-[14.5px] sm:text-[15px] text-[#F7F3EA]/68 max-w-md leading-relaxed">
            Browse our luxury suites below, or expand the service menu dropdown to view every
            treatment and INR price.
          </p>
        </div>

        {/* Emerald Noir & Champagne-Gold Showcase Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7 mb-10 sm:mb-16">
          {DISCIPLINE_SHOWCASES.map((item, idx) => {
            const isFailed = failedImages[item.category];
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => openMenuWithCategory(item.category)}
                style={{ transitionDelay: `${Math.min(idx * 80, 320)}ms` }}
                className="rv-card luxury-card glass-panel glass-panel-hover group rounded-[16px] overflow-hidden text-left flex flex-col cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121D19] border-b border-[#D8BC82]/22">
                  {!isFailed ? (
                    <img
                      src={item.image}
                      alt={`${item.headline} at NER UNISEX SELON`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.category]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06] brightness-[0.86] saturate-[0.92]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#1B2C26] to-[#0C1311]">
                      <span className="font-display font-bold uppercase text-lg text-[#D8BC82]">
                        {item.headline}
                      </span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0C1311]/88 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-3 left-5 font-mono text-[11.5px] text-[#EFE0BE] tabular-nums">
                    From {formatCurrency(item.startingPrice)}
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-3.5 sm:gap-4">
                  <div>
                    <h3 className="text-luminous font-display font-extrabold uppercase text-[18.5px] sm:text-[20px] leading-snug text-[#F7F3EA] mb-2">
                      {item.headline}
                    </h3>
                    <p className="text-[14px] text-[#F7F3EA]/68 leading-relaxed">{item.subtitle}</p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#D8BC82] group-hover:translate-x-1.5 group-hover:text-[#EFE0BE] transition-all duration-300 inline-block">
                    View Suite Prices →
                  </span>
                </div>
              </button>
            );
          })}

          {/* Sixth Highlight Card */}
          <div
            style={{ transitionDelay: '340ms' }}
            className="rv-card luxury-card glass-panel glass-panel-hover group rounded-[16px] p-6 sm:p-8 flex flex-col justify-between min-h-0 sm:min-h-[300px] border-[#D8BC82]/42"
          >
            <div>
              <p className="font-display uppercase text-[11px] font-bold tracking-[0.22em] text-[#D8BC82] mb-3">
                Custom Packages
              </p>
              <h3 className="text-luminous font-display font-extrabold uppercase text-[26px] leading-[1.05] text-[#F7F3EA] mb-4 text-balance">
                Build your complete salon session.
              </h3>
              <div className="gold-rule max-w-[140px] mb-4" aria-hidden="true" />
              <p className="text-[14px] text-[#F7F3EA]/72 leading-relaxed">
                Combine a haircut, Hydrafacial, bridal trial, or nail set in one seamless online
                booking with GST-transparent INR pricing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickBookCategory('Haircuts & Styling')}
              className="pill-gold mt-8 w-full rounded-full py-3.5 text-[14px] font-semibold cursor-pointer"
            >
              Start Custom Booking
            </button>
          </div>
        </div>

        {/* Premium Collapsible Service Menu Dropdown (Hidden by default) */}
        <div
          id="service-menu-ledger"
          className="rv-card scroll-mt-24 glass-panel rounded-[18px] border border-[#D8BC82]/38 overflow-hidden transition-colors hover:border-[#D8BC82]/68"
        >
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="service-menu-panel"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-full px-5 sm:px-8 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left cursor-pointer group transition-colors hover:bg-white/[0.02]"
          >
            <div className="flex items-start sm:items-center gap-4">
              <span className="w-12 h-12 rounded-full bg-[#D8BC82]/14 border border-[#D8BC82]/45 flex items-center justify-center shrink-0 text-[#D8BC82] group-hover:bg-[#D8BC82] group-hover:text-[#0C1512] transition-colors">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <p className="font-display uppercase text-[11px] font-bold tracking-[0.22em] text-[#D8BC82]">
                  Full Price List · INR
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                  <h3 className="text-luminous font-display font-extrabold uppercase text-[clamp(1.35rem,2.4vw,1.9rem)] leading-none text-[#F7F3EA]">
                    Service Menu
                  </h3>
                  {selectedIds.length > 0 && (
                    <span className="font-mono text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#D8BC82]/22 border border-[#D8BC82]/55 text-[#EFE0BE] tabular-nums">
                      {selectedIds.length} selected
                    </span>
                  )}
                </div>
                <p className="text-[13.5px] text-[#F7F3EA]/60 mt-1.5 tabular-nums">
                  {menuOpen
                    ? `Showing ${visibleServices.length} ${visibleServices.length === 1 ? 'treatment' : 'treatments'} · Click to collapse`
                    : `${SALON_SERVICES.length} treatments across ${SERVICE_CATEGORIES.length} suites · Click to view all services`}
                </p>
              </div>
            </div>

            <div className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t border-[#D8BC82]/14 sm:border-t-0">
              <span className="rounded-full px-5 py-2.5 border border-[#D8BC82]/50 bg-[#0C1311]/75 text-[13px] font-semibold text-[#F7F3EA] group-hover:bg-[#D8BC82] group-hover:text-[#0C1512] group-hover:border-[#D8BC82] transition-colors whitespace-nowrap">
                {menuOpen ? 'Hide Services' : 'Explore All Services'}
              </span>
              <span
                className={`w-10 h-10 rounded-full border border-[#D8BC82]/45 bg-[#0C1311]/75 inline-flex items-center justify-center text-[#D8BC82] transition-transform duration-400 ${
                  menuOpen ? 'rotate-180 bg-[#D8BC82]/20 text-[#EFE0BE]' : ''
                }`}
              >
                <ChevronDown className="w-5 h-5" />
              </span>
            </div>
          </button>

          {/* Animated Collapsible Content */}
          <div id="service-menu-panel" className={`dropdown-grid ${menuOpen ? 'open' : ''}`}>
            <div>
              <div className="px-4 sm:px-8 pb-6 sm:pb-7 pt-2 border-t border-[#D8BC82]/25 bg-[#0D1613]/72">
                {/* Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter services by category"
                  className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible items-center gap-2 py-4 sm:py-5 border-b border-[#D8BC82]/18"
                >
                  {(['All', ...SERVICE_CATEGORIES] as const).map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(category)}
                        className={`rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-[12px] sm:text-[13px] font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                          isActive
                            ? 'bg-[#D8BC82] text-[#0C1512] border-[#EFE0BE] font-semibold shadow-[0_6px_18px_-6px_rgba(216,188,130,0.65)]'
                            : 'bg-[#141F1B] text-[#F7F3EA]/75 border-[#D8BC82]/24 hover:border-[#D8BC82]/65 hover:text-[#F7F3EA]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {/* Service List */}
                <div className="divide-y divide-[#D8BC82]/15">
                  {visibleServices.map((service) => {
                    const isSelected = selectedIds.includes(service.id);
                    return (
                      <div
                        key={service.id}
                        className={`group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 px-2 sm:px-4 sm:-mx-4 rounded-[12px] transition-all duration-300 ${
                          isSelected
                            ? 'bg-[#D8BC82]/12 border border-[#D8BC82]/35 my-1'
                            : 'hover:bg-[#D8BC82]/[0.045] active:bg-[#D8BC82]/[0.07]'
                        }`}
                      >
                        <div className="max-w-2xl">
                          <p className="font-mono text-[11.5px] text-[#D8BC82] mb-1 tabular-nums">
                            {service.category} · {service.durationMinutes} min
                          </p>
                          <h4 className="text-luminous font-display font-bold uppercase text-[16.5px] text-[#F7F3EA] leading-snug">
                            {service.name}
                          </h4>
                          <p className="text-[14px] text-[#F7F3EA]/64 leading-relaxed mt-1">
                            {service.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                          <span className="font-mono text-[17px] font-medium text-[#F7F3EA] tabular-nums">
                            {formatCurrency(service.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleService(service)}
                            className={`inline-flex items-center gap-1.5 min-w-[116px] sm:min-w-[122px] min-h-[42px] justify-center rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                              isSelected
                                ? 'bg-[#D8BC82] border-[#EFE0BE] text-[#0C1512]'
                                : 'border-[#D8BC82]/48 text-[#F7F3EA] hover:bg-[#D8BC82] hover:text-[#0C1512] hover:border-[#D8BC82]'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>Selected</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Select</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Collapse Footer */}
                <div className="pt-5 mt-2 border-t border-[#D8BC82]/22 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[12.5px] text-[#F7F3EA]/52">
                    Prices are in INR (₹) · 18% GST calculated at checkout.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      document
                        .getElementById('service-menu-ledger')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 border border-[#D8BC82]/40 text-[12.5px] font-medium text-[#F7F3EA]/80 hover:text-[#F7F3EA] hover:border-[#D8BC82] transition-colors cursor-pointer"
                  >
                    <span>Hide Service Menu</span>
                    <ChevronDown className="w-4 h-4 rotate-180 text-[#D8BC82]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
