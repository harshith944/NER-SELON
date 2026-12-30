import { Calendar, Clock, Star } from 'lucide-react';
import {
  formatTimeDisplay,
  generateTimeSlots,
  STAFF_MEMBERS,
} from '../data/salonData';
import type { SlotLockRecord, StaffMember } from '../types/salon';

interface SpecialistsSectionProps {
  todayLocks: SlotLockRecord[];
  todayIso: string;
  onBookWithStaff: (staff: StaffMember) => void;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function SpecialistsSection({
  todayLocks,
  todayIso,
  onBookWithStaff,
}: SpecialistsSectionProps) {
  const todayDay = new Date(`${todayIso}T00:00:00`).getDay();

  return (
    <section
      id="specialists"
      className="relative bg-[#101916] border-y border-[#D8BC82]/22 py-16 sm:py-24 lg:py-32"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <p className="rv-air font-display uppercase text-[11px] sm:text-[12px] font-bold tracking-[0.22em] text-[#D8BC82] mb-2.5 sm:mb-3">
              Live Availability
            </p>
            <h2 className="rv-left text-luminous font-display font-extrabold uppercase text-[clamp(1.85rem,6.8vw,3.3rem)] leading-[1.02] sm:leading-[0.98] tracking-[-0.02em] text-[#F7F3EA] text-balance cursor-default">
              Master specialists.
            </h2>
          </div>
          <p className="rv-right text-[14.5px] sm:text-[15px] text-[#F7F3EA]/68 max-w-md leading-relaxed">
            Real-time calendars update instantly as appointments are booked or cancelled.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {STAFF_MEMBERS.map((member, idx) => {
            const worksToday = member.workingDays.includes(todayDay);
            const allSlotsToday = worksToday
              ? generateTimeSlots(member.shiftStart, member.shiftEnd)
              : [];
            const bookedToday = new Set(
              todayLocks.filter((l) => l.staffId === member.id).map((l) => l.time)
            );
            const openCount = allSlotsToday.filter((slot) => !bookedToday.has(slot)).length;
            const daysLabel = member.workingDays.map((d) => DAY_NAMES[d]).join(' · ');

            return (
              <div
                key={member.id}
                style={{ transitionDelay: `${Math.min(idx * 75, 320)}ms` }}
                className="rv-card luxury-card glass-panel glass-panel-hover rounded-[16px] p-5 sm:p-7 flex flex-col justify-between gap-5 sm:gap-6 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-14 h-14 rounded-[12px] bg-[#D8BC82]/14 border border-[#D8BC82]/45 text-[#D8BC82] font-display font-extrabold text-[19px] tracking-[0.06em] flex items-center justify-center shrink-0 group-hover:bg-[#D8BC82] group-hover:text-[#0C1512] group-hover:border-[#D8BC82] transition-colors">
                      {member.monogram}
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[12px] text-[#F7F3EA]/75 inline-flex items-center gap-1 justify-end tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#D8BC82] text-[#D8BC82]" />
                        <span>{member.rating.toFixed(1)}</span>
                        <span>· {member.experienceYears} yrs</span>
                      </p>
                      <p
                        className={`text-[12px] font-medium mt-1 tabular-nums ${
                          worksToday && openCount > 0 ? 'text-[#82D9A9]' : 'text-[#F7F3EA]/48'
                        }`}
                      >
                        {worksToday
                          ? openCount > 0
                            ? `${openCount} open slots today`
                            : 'Fully booked today'
                          : 'Off duty today'}
                      </p>
                    </div>
                  </div>

                  <h3 className="text-luminous font-display font-extrabold uppercase text-[21px] leading-snug text-[#F7F3EA]">
                    {member.name}
                  </h3>
                  <p className="text-[13px] font-medium text-[#D8BC82] mt-0.5 mb-3">
                    {member.role}
                  </p>
                  <p className="text-[14px] text-[#F7F3EA]/68 leading-relaxed mb-4">{member.bio}</p>

                  <p className="text-[12px] text-[#F7F3EA]/55 border-t border-[#D8BC82]/18 pt-4 leading-relaxed">
                    {member.specialties.join(' · ')}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5 text-[12px] text-[#F7F3EA]/68">
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#D8BC82]" />
                      <span>{daysLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-2 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#D8BC82]" />
                      <span>
                        {formatTimeDisplay(member.shiftStart)} – {formatTimeDisplay(member.shiftEnd)}
                      </span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookWithStaff(member)}
                    className="w-full min-h-[46px] rounded-full py-2.5 border border-[#D8BC82]/48 text-[#F7F3EA] text-[13px] font-semibold hover:bg-[#D8BC82] hover:text-[#0C1512] hover:border-[#D8BC82] transition-colors cursor-pointer"
                  >
                    Book with {member.name.split(' ')[0]}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
