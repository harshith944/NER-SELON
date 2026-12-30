import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  Plus,
  Printer,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  DEPOSIT_RATE,
  formatCurrency,
  formatReadableDate,
  formatTimeDisplay,
  generateTimeSlots,
  getRequiredSlots,
  getTodayIsoDate,
  getUpcomingDates,
  SALON_SERVICES,
  SERVICE_CATEGORIES,
  STAFF_MEMBERS,
  TAX_RATE,
  timeToMinutes,
} from '../data/salonData';
import {
  createAtomicBooking,
  subscribeSlotLocksForDate,
  upsertUserProfile,
} from '../lib/firebase';
import type {
  AppointmentRecord,
  PaymentMethod,
  PaymentOption,
  SalonService,
  ServiceCategory,
  SlotLockRecord,
  StaffMember,
} from '../types/salon';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  selectedIds: string[];
  onToggleService: (service: SalonService) => void;
  preselectedStaffId: string | null;
  preselectedCategory: ServiceCategory | null;
  onBookingConfirmed: (record: AppointmentRecord) => void;
}

type Step = 1 | 2 | 3 | 4 | 5;

export function BookingModal({
  open,
  onClose,
  user,
  onSignIn,
  selectedIds,
  onToggleService,
  preselectedStaffId,
  preselectedCategory,
  onBookingConfirmed,
}: BookingModalProps) {
  const upcomingDates = useMemo(() => getUpcomingDates(14), []);
  const [step, setStep] = useState<Step>(1);
  const [serviceFilter, setServiceFilter] = useState<'All' | ServiceCategory>('All');
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [dateLocks, setDateLocks] = useState<SlotLockRecord[]>([]);
  const [loadingLocks, setLoadingLocks] = useState(false);

  // Guest details
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Payment
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('full');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [walletType, setWalletType] = useState<'Google Pay' | 'PhonePe' | 'Paytm'>('Google Pay');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRecord | null>(null);

  // Sync modal open state & preselection
  useEffect(() => {
    if (!open) return;
    setFormError('');
    if (preselectedCategory) {
      setServiceFilter(preselectedCategory);
    } else {
      setServiceFilter('All');
    }
    if (preselectedStaffId) {
      setSelectedStaffId(preselectedStaffId);
    }
    if (confirmedBooking) {
      setConfirmedBooking(null);
      setStep(1);
    } else if (selectedIds.length > 0 && preselectedStaffId) {
      setStep(2);
    } else if (selectedIds.length > 0) {
      setStep(2);
    } else {
      setStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, preselectedStaffId, preselectedCategory]);

  useEffect(() => {
    if (user) {
      if (!clientName && user.displayName) setClientName(user.displayName);
      if (!clientEmail && user.email) setClientEmail(user.email);
      if (!cardName && user.displayName) setCardName(user.displayName);
    }
  }, [user, clientName, clientEmail, cardName]);

  // Subscribe to live slot locks for the selected date while modal is open
  useEffect(() => {
    if (!open) return;
    setLoadingLocks(true);
    const unsub = subscribeSlotLocksForDate(
      selectedDate,
      (locks) => {
        setDateLocks(locks);
        setLoadingLocks(false);
      },
      () => setLoadingLocks(false)
    );
    return () => unsub();
  }, [open, selectedDate]);

  const selectedServices = useMemo(
    () => SALON_SERVICES.filter((s) => selectedIds.includes(s.id)),
    [selectedIds]
  );

  const subtotal = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );
  const totalDuration = useMemo(
    () => Math.max(30, selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0)),
    [selectedServices]
  );
  const tax = useMemo(() => Math.round(subtotal * TAX_RATE * 100) / 100, [subtotal]);
  const totalAmount = useMemo(() => Math.round((subtotal + tax) * 100) / 100, [subtotal, tax]);
  const depositAmount = useMemo(
    () => Math.round(totalAmount * DEPOSIT_RATE * 100) / 100,
    [totalAmount]
  );
  const dueNow =
    paymentOption === 'full' ? totalAmount : paymentOption === 'deposit' ? depositAmount : 0;

  // Match specialists who cover the primary/selected categories
  const eligibleStaff: StaffMember[] = useMemo(() => {
    if (selectedServices.length === 0) return STAFF_MEMBERS;
    const needed = new Set(selectedServices.map((s) => s.category));
    const exact = STAFF_MEMBERS.filter((m) =>
      [...needed].every((cat) => m.specialties.includes(cat))
    );
    if (exact.length > 0) return exact;
    const partial = STAFF_MEMBERS.filter((m) =>
      [...needed].some((cat) => m.specialties.includes(cat))
    );
    return partial.length > 0 ? partial : STAFF_MEMBERS;
  }, [selectedServices]);

  // Keep selectedStaffId valid inside eligibleStaff
  useEffect(() => {
    if (!open) return;
    const exists = eligibleStaff.some((m) => m.id === selectedStaffId);
    if (!exists && eligibleStaff.length > 0) {
      setSelectedStaffId(eligibleStaff[0].id);
      setSelectedTime('');
    }
  }, [eligibleStaff, selectedStaffId, open]);

  const activeStaff = eligibleStaff.find((m) => m.id === selectedStaffId) || eligibleStaff[0];

  const availableSlots = useMemo(() => {
    if (!activeStaff) return [];
    const dateObj = new Date(`${selectedDate}T00:00:00`);
    const dayOfWeek = dateObj.getDay();
    if (!activeStaff.workingDays.includes(dayOfWeek)) return [];

    const shiftSlots = generateTimeSlots(activeStaff.shiftStart, activeStaff.shiftEnd);
    const shiftEndMin = timeToMinutes(activeStaff.shiftEnd);
    const bookedSet = new Set(
      dateLocks.filter((l) => l.staffId === activeStaff.id).map((l) => l.time)
    );

    return shiftSlots.map((slot) => {
      const blocksNeeded = getRequiredSlots(slot, totalDuration);
      const lastBlockEnd = timeToMinutes(blocksNeeded[blocksNeeded.length - 1]) + 30;
      const exceedsShift = lastBlockEnd > shiftEndMin;
      const conflictsBooked = blocksNeeded.some((b) => bookedSet.has(b));
      return {
        time: slot,
        available: !exceedsShift && !conflictsBooked,
        reason: conflictsBooked ? 'Booked' : exceedsShift ? 'Too late' : 'Available',
      };
    });
  }, [activeStaff, selectedDate, dateLocks, totalDuration]);

  // Clear selectedTime if it became unavailable due to live update
  useEffect(() => {
    if (!selectedTime) return;
    const match = availableSlots.find((s) => s.time === selectedTime);
    if (!match || !match.available) {
      setSelectedTime('');
    }
  }, [availableSlots, selectedTime]);

  if (!open) return null;

  const filteredServices =
    serviceFilter === 'All'
      ? SALON_SERVICES
      : SALON_SERVICES.filter((s) => s.category === serviceFilter);

  function handleFormatCard(val: string) {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.match(/.{1,4}/g)?.join(' ') || digits;
    setCardNumber(grouped);
  }

  function handleFormatExpiry(val: string) {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  }

  async function handleProceedFromStep3() {
    setFormError('');
    if (!user) {
      setFormError('Please sign in with Google to save your booking and payment receipt.');
      return;
    }
    if (clientName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clientEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (clientPhone.trim().length < 7) {
      setFormError('Please enter a valid phone number so we can reach you if needed.');
      return;
    }
    setStep(4);
  }

  async function handleConfirmAndPay() {
    setFormError('');
    if (!user) {
      setFormError('Please sign in with Google before completing checkout.');
      return;
    }
    if (!activeStaff || !selectedTime || selectedServices.length === 0) {
      setFormError('Please verify your selected services, specialist, and time slot.');
      return;
    }

    if (paymentOption !== 'salon') {
      if (paymentMethod === 'card') {
        const cleanNum = cardNumber.replace(/\s/g, '');
        if (cardName.trim().length < 2) {
          setFormError('Enter the cardholder name.');
          return;
        }
        if (cleanNum.length < 13 || cleanNum.length > 16) {
          setFormError('Enter a valid 13–16 digit card number.');
          return;
        }
        if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
          setFormError('Enter card expiry as MM/YY.');
          return;
        }
        if (!/^\d{3,4}$/.test(cardCvv)) {
          setFormError('Enter a valid 3 or 4 digit security code.');
          return;
        }
      } else if (paymentMethod === 'upi') {
        if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
          setFormError('Enter a valid UPI ID (for example, name@upi).');
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      await upsertUserProfile(user, clientPhone.trim());
      const serviceSummary = selectedServices.map((s) => s.name).join(', ').slice(0, 300);
      const record = await createAtomicBooking({
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        staffId: activeStaff.id,
        staffName: activeStaff.name,
        staffRole: activeStaff.role,
        date: selectedDate,
        startTime: selectedTime,
        durationMinutes: totalDuration,
        serviceIds: selectedServices.map((s) => s.id),
        serviceSummary,
        subtotal,
        tax,
        totalAmount,
        amountPaid: dueNow,
        balanceDue: Math.max(0, Math.round((totalAmount - dueNow) * 100) / 100),
        paymentOption,
        paymentMethod: paymentOption === 'salon' ? 'salon' : paymentMethod,
        notes: notes.trim(),
      });
      setConfirmedBooking(record);
      setStep(5);
      onBookingConfirmed(record);
    } catch (err) {
      let msg = 'Could not complete your reservation. That slot may have just been booked.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string };
          if (parsed.error?.toLowerCase().includes('permission')) {
            msg = 'This slot is no longer available or your session needs verification. Please pick another time or sign in again.';
          } else if (parsed.error) {
            msg = parsed.error;
          }
        } catch {
          msg = err.message;
        }
      }
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090E0C]/85 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Book salon appointment"
    >
      <div className="bg-[#0C1311] w-full max-w-[980px] h-full sm:h-auto sm:max-h-[92vh] flex flex-col border-0 sm:border border-[#D8BC82]/38 sm:rounded-[20px] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-[#101916] border-b border-[#D8BC82]/26 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-[20px] sm:text-[26px] leading-none font-bold uppercase tracking-tight text-[#F7F3EA] truncate">
              {step === 5 ? 'Reservation Confirmed' : 'Reserve Appointment'}
            </h2>
            {step < 5 && (
              <p className="text-[12px] text-[#F7F3EA]/60 mt-1.5">
                Step {step} of 4 ·{' '}
                {step === 1
                  ? 'Select Services'
                  : step === 2
                    ? 'Specialist & Time'
                    : step === 3
                      ? 'Guest Details'
                      : 'Online Payment'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[#F7F3EA]/75 hover:text-[#F7F3EA] hover:bg-[#D8BC82]/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        {step < 5 && (
          <div className="grid grid-cols-4 bg-[#0E1613] border-b border-[#D8BC82]/22 shrink-0">
            {[
              { n: 1, label: '01. Services', shortLabel: '01. Services' },
              { n: 2, label: '02. Availability', shortLabel: '02. Time' },
              { n: 3, label: '03. Details', shortLabel: '03. Details' },
              { n: 4, label: '04. Payment', shortLabel: '04. Pay' },
            ].map((item) => {
              const active = step === item.n;
              const done = step > item.n;
              return (
                <button
                  key={item.n}
                  type="button"
                  disabled={item.n > step}
                  onClick={() => {
                    if (item.n < step) setStep(item.n as Step);
                  }}
                  className={`py-2.5 sm:py-3 px-1 sm:px-2 text-[11px] sm:text-[12px] font-medium border-b-2 transition-colors whitespace-nowrap truncate ${
                    active
                      ? 'border-[#D8BC82] text-[#F7F3EA] bg-[#D8BC82]/12'
                      : done
                        ? 'border-[#D8BC82]/45 text-[#D8BC82] hover:text-[#F7F3EA] cursor-pointer'
                        : 'border-transparent text-[#F7F3EA]/40 cursor-default'
                  }`}
                >
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* STEP 1: Services */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible gap-2 pb-1 sm:pb-0">
                {(['All', ...SERVICE_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      serviceFilter === cat
                        ? 'bg-[#D8BC82] border-[#EFE0BE] text-[#0C1512] font-semibold'
                        : 'bg-[#141F1B] border-[#D8BC82]/24 text-[#F7F3EA]/75 hover:border-[#D8BC82]/65 hover:text-[#F7F3EA]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredServices.map((svc) => {
                  const isPicked = selectedIds.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => onToggleService(svc)}
                      className={`text-left p-4 rounded-[12px] border transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                        isPicked
                          ? 'bg-[#D8BC82]/14 border-[#D8BC82]'
                          : 'bg-[#141F1B] border-[#D8BC82]/22 hover:border-[#D8BC82]/60'
                      }`}
                    >
                      <div>
                        <p className="text-[11px] text-[#F7F3EA]/55">
                          {svc.category} · {svc.durationMinutes} min
                        </p>
                        <p className="font-medium text-[14px] text-[#F7F3EA] mt-0.5">{svc.name}</p>
                        <p className="font-mono text-[13px] text-[#D8BC82] mt-1 tabular-nums">
                          {formatCurrency(svc.price)}
                        </p>
                      </div>
                      <span
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 border transition-colors ${
                          isPicked
                            ? 'bg-[#D8BC82] border-[#EFE0BE] text-[#0C1512]'
                            : 'border-[#D8BC82]/40 text-[#F7F3EA]/80'
                        }`}
                      >
                        {isPicked ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Specialist & Real-Time Availability */}
          {step === 2 && (
            <div className="space-y-8">
              {/* Specialist Picker */}
              <div>
                <p className="text-[13px] font-medium text-[#F7F3EA] mb-3">
                  Choose Your Specialist
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {eligibleStaff.map((member) => {
                    const isPicked = activeStaff?.id === member.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          setSelectedStaffId(member.id);
                          setSelectedTime('');
                        }}
                        className={`p-4 rounded-[12px] text-left border transition-colors cursor-pointer flex items-center gap-3.5 ${
                          isPicked
                            ? 'bg-[#D8BC82] text-[#0C1512] border-[#EFE0BE]'
                            : 'bg-[#141F1B] text-[#F7F3EA] border-[#D8BC82]/24 hover:border-[#D8BC82]/65'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-[15px] shrink-0 ${
                            isPicked
                              ? 'bg-[#0C1512] text-[#D8BC82]'
                              : 'bg-[#D8BC82]/14 border border-[#D8BC82]/40 text-[#D8BC82]'
                          }`}
                        >
                          {member.monogram}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold truncate">{member.name}</p>
                          <p
                            className={`text-[12px] truncate ${
                              isPicked ? 'text-[#0C1512]/75' : 'text-[#F7F3EA]/60'
                            }`}
                          >
                            {member.role}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date Strip */}
              <div>
                <p className="text-[13px] font-medium text-[#F7F3EA] mb-3">Select Date</p>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                  {upcomingDates.map((d) => {
                    const active = selectedDate === d.iso;
                    const worksDay = activeStaff ? activeStaff.workingDays.includes(d.dayOfWeek) : true;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        disabled={!worksDay}
                        onClick={() => {
                          setSelectedDate(d.iso);
                          setSelectedTime('');
                        }}
                        className={`min-w-[74px] py-3 px-2 rounded-[12px] border text-center shrink-0 transition-colors ${
                          active
                            ? 'bg-[#D8BC82] text-[#0C1512] border-[#EFE0BE]'
                            : worksDay
                              ? 'bg-[#141F1B] text-[#F7F3EA] border-[#D8BC82]/24 hover:border-[#D8BC82]/65 cursor-pointer'
                              : 'bg-[#0E1613] text-[#F7F3EA]/30 border-white/10 cursor-not-allowed'
                        }`}
                      >
                        <p className="text-[11px] opacity-80">{d.dayShort}</p>
                        <p className="font-mono text-[17px] font-semibold my-0.5 tabular-nums">
                          {d.dayNum}
                        </p>
                        <p className="text-[11px] opacity-75">{d.monthShort}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-[13px] font-medium text-[#F7F3EA]">
                    Available Times for {activeStaff?.name} ({totalDuration} min needed)
                  </p>
                  {loadingLocks && (
                    <span className="text-[12px] text-[#D8BC82]">Checking calendar...</span>
                  )}
                </div>

                {availableSlots.length === 0 ? (
                  <div className="bg-[#141F1B] border border-[#D8BC82]/24 rounded-[12px] p-6 text-center text-[14px] text-[#F7F3EA]/60">
                    {activeStaff?.name} is off duty on this date. Please select another day above.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                    {availableSlots.map((slot) => {
                      const isPicked = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`py-2.5 px-2 rounded-[10px] border text-center transition-colors tabular-nums ${
                            isPicked
                              ? 'bg-[#D8BC82] text-[#0C1512] border-[#EFE0BE] font-semibold'
                              : slot.available
                                ? 'bg-[#141F1B] text-[#F7F3EA] border-[#D8BC82]/24 hover:border-[#D8BC82]/65 cursor-pointer'
                                : 'bg-[#0E1613] text-[#F7F3EA]/35 border-white/10 cursor-not-allowed line-through'
                          }`}
                        >
                          <span className="block text-[13px] font-medium">
                            {formatTimeDisplay(slot.time)}
                          </span>
                          <span className="block text-[10px] mt-0.5 no-underline opacity-75">
                            {isPicked ? 'Selected' : slot.reason}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Guest Details */}
          {step === 3 && (
            <div className="max-w-xl space-y-6">
              {!user && (
                <div className="bg-[#141F1B] border border-[#D8BC82]/32 rounded-[14px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[14px] font-semibold text-[#F7F3EA]">
                      Sign in to secure your booking
                    </p>
                    <p className="text-[13px] text-[#F7F3EA]/60 mt-0.5">
                      Your appointment, payment receipt, and cancellation options are saved to your account.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="pill-gold px-5 py-2.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-[8px] bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 focus:outline-none focus:border-[#D8BC82]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={32}
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-[8px] bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 focus:outline-none focus:border-[#D8BC82]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 focus:outline-none focus:border-[#D8BC82]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                  Appointment Notes (optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share hair history, bridal event date, skin sensitivities, or tattoo placement ideas..."
                  className="w-full px-3.5 py-2.5 rounded-[8px] bg-[#0E1613] border border-[#D8BC82]/30 text-[16px] sm:text-[14px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 focus:outline-none focus:border-[#D8BC82]"
                />
              </div>

              {formError && <p className="text-[13px] text-[#FF948A]">{formError}</p>}
            </div>
          )}

          {/* STEP 4: Online Payment */}
          {step === 4 && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 space-y-6">
                {/* Payment Option */}
                <div>
                  <p className="text-[13px] font-medium text-[#F7F3EA] mb-3">
                    Payment Schedule
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'full' as PaymentOption, title: 'Pay in Full', desc: formatCurrency(totalAmount) },
                      { id: 'deposit' as PaymentOption, title: '25% Advance', desc: formatCurrency(depositAmount) },
                      { id: 'salon' as PaymentOption, title: 'Pay at Salon', desc: '₹0 due now' },
                    ].map((opt) => {
                      const active = paymentOption === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentOption(opt.id)}
                          className={`p-3.5 rounded-[12px] text-left border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D8BC82] text-[#0C1512] border-[#EFE0BE]'
                              : 'bg-[#141F1B] text-[#F7F3EA] border-[#D8BC82]/24 hover:border-[#D8BC82]/65'
                          }`}
                        >
                          <p className="text-[13px] font-semibold">{opt.title}</p>
                          <p
                            className={`font-mono text-[12px] mt-1 tabular-nums ${
                              active ? 'text-[#0C1512]/80' : 'text-[#D8BC82]'
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Online Method Inputs */}
                {paymentOption !== 'salon' ? (
                  <div className="bg-[#141F1B] border border-[#D8BC82]/30 rounded-[14px] p-5 space-y-5">
                    <div className="flex flex-wrap gap-2 border-b border-[#D8BC82]/20 pb-4">
                      {[
                        { id: 'upi' as PaymentMethod, label: 'UPI / QR', Icon: Smartphone },
                        { id: 'card' as PaymentMethod, label: 'Card', Icon: CreditCard },
                        { id: 'wallet' as PaymentMethod, label: 'Wallets', Icon: Wallet },
                      ].map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaymentMethod(id)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                            paymentMethod === id
                              ? 'bg-[#D8BC82]/18 border-[#D8BC82] text-[#F7F3EA]'
                              : 'bg-[#0E1613] border-[#D8BC82]/22 text-[#F7F3EA]/65 hover:text-[#F7F3EA] hover:border-[#D8BC82]/55'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#D8BC82]" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>

                    {paymentMethod === 'card' && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                            Name on Card
                          </label>
                          <input
                            type="text"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Cardholder full name"
                            className="w-full px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 rounded-[8px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 text-[16px] sm:text-[14px] focus:outline-none focus:border-[#D8BC82]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                            Card Number
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardNumber}
                            onChange={(e) => handleFormatCard(e.target.value)}
                            placeholder="4532 8910 2345 6789"
                            className="w-full px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 rounded-[8px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 font-mono text-[16px] sm:text-[14px] tabular-nums focus:outline-none focus:border-[#D8BC82]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                          <div>
                            <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                              Expiry (MM/YY)
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={cardExpiry}
                              onChange={(e) => handleFormatExpiry(e.target.value)}
                              placeholder="08/29"
                              className="w-full px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 rounded-[8px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 font-mono text-[16px] sm:text-[14px] tabular-nums focus:outline-none focus:border-[#D8BC82]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                              CVV
                            </label>
                            <input
                              type="password"
                              inputMode="numeric"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              placeholder="•••"
                              className="w-full px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 rounded-[8px] text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 font-mono text-[16px] sm:text-[14px] focus:outline-none focus:border-[#D8BC82]"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'upi' && (
                      <div>
                        <label className="block text-[12px] font-medium text-[#F7F3EA]/75 mb-1.5">
                          UPI ID
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okaxis / @ybl / @paytm"
                          className="w-full px-3.5 py-2.5 bg-[#0E1613] border border-[#D8BC82]/30 text-[#F7F3EA] placeholder:text-[#F7F3EA]/35 rounded-[8px] text-[16px] sm:text-[14px] focus:outline-none focus:border-[#D8BC82]"
                        />
                        <p className="text-[12px] text-[#F7F3EA]/55 mt-2">
                          Supports Google Pay, PhonePe, Paytm, BHIM, and all Indian UPI handles.
                        </p>
                      </div>
                    )}

                    {paymentMethod === 'wallet' && (
                      <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {(['Google Pay', 'PhonePe', 'Paytm'] as const).map((wallet) => (
                          <button
                            key={wallet}
                            type="button"
                            onClick={() => setWalletType(wallet)}
                            className={`py-3.5 sm:py-4 px-2 sm:px-3 border rounded-[10px] text-[12.5px] sm:text-[14px] font-medium transition-colors cursor-pointer ${
                              walletType === wallet
                                ? 'bg-[#D8BC82] text-[#0C1512] border-[#EFE0BE] font-semibold'
                                : 'bg-[#0E1613] text-[#F7F3EA] border-[#D8BC82]/24 hover:border-[#D8BC82]/65'
                            }`}
                          >
                            {wallet}
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="flex items-start gap-2 text-[12px] text-[#F7F3EA]/55 border-t border-[#D8BC82]/18 pt-3">
                      <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D8BC82]" />
                      <span>
                        Demo payment checkout — no real card or bank account is charged. Your
                        confirmed appointment and receipt are saved securely to your account.
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="bg-[#141F1B] border border-[#D8BC82]/30 rounded-[14px] p-5 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#D8BC82] shrink-0 mt-0.5" />
                    <p className="text-[14px] text-[#F7F3EA]/75 leading-relaxed">
                      Your slot with <strong className="text-[#F7F3EA]">{activeStaff?.name}</strong> is locked immediately. You
                      may settle the full balance of{' '}
                      <strong className="font-mono text-[#D8BC82] tabular-nums">{formatCurrency(totalAmount)}</strong>{' '}
                      at the reception desk after your appointment.
                    </p>
                  </div>
                )}

                {formError && <p className="text-[13px] text-[#FF948A]">{formError}</p>}
              </div>

              {/* Order Summary */}
              <aside className="lg:col-span-2 bg-[#141F1B] border border-[#D8BC82]/30 rounded-[14px] p-5 space-y-4 h-fit">
                <h3 className="font-display text-[20px] font-bold uppercase tracking-tight text-[#F7F3EA]">
                  Booking Summary
                </h3>
                <div className="text-[13px] text-[#F7F3EA]/75 space-y-1.5 border-b border-[#D8BC82]/18 pb-4">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#D8BC82]" />
                    <span>{formatReadableDate(selectedDate)}</span>
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Clock className="w-4 h-4 text-[#D8BC82]" />
                    <span>
                      {selectedTime ? formatTimeDisplay(selectedTime) : ''} · {totalDuration} min
                    </span>
                  </p>
                  <p className="pt-1 font-medium text-[#F7F3EA]">
                    {activeStaff?.name} · {activeStaff?.role}
                  </p>
                </div>

                <ul className="space-y-2 border-b border-[#D8BC82]/18 pb-4">
                  {selectedServices.map((s) => (
                    <li key={s.id} className="flex items-start justify-between gap-3 text-[13px]">
                      <span className="text-[#F7F3EA]/80">{s.name}</span>
                      <span className="font-mono text-[#F7F3EA] tabular-nums shrink-0">
                        {formatCurrency(s.price)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1.5 text-[13px]">
                  <div className="flex justify-between text-[#F7F3EA]/70">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#F7F3EA]/70">
                    <span>GST (18%)</span>
                    <span className="font-mono tabular-nums">{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between text-[#F7F3EA] font-semibold pt-2 border-t border-[#D8BC82]/18">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">{formatCurrency(totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[#D8BC82] font-semibold pt-1">
                    <span>Due Now</span>
                    <span className="font-mono tabular-nums">{formatCurrency(dueNow)}</span>
                  </div>
                  {paymentOption !== 'full' && (
                    <div className="flex justify-between text-[#F7F3EA]/55 text-[12px]">
                      <span>Balance at Salon</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(Math.max(0, totalAmount - dueNow))}
                      </span>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}

          {/* STEP 5: Confirmation Receipt */}
          {step === 5 && confirmedBooking && (
            <div className="max-w-xl mx-auto bg-[#141F1B] border border-[#D8BC82]/38 rounded-[16px] p-5 sm:p-8 space-y-6">
              <div className="text-center space-y-2 border-b border-[#D8BC82]/18 pb-6">
                <CheckCircle2 className="w-10 h-10 text-[#82D9A9] mx-auto" />
                <h3 className="font-display text-[28px] font-bold uppercase tracking-tight text-[#F7F3EA]">
                  We look forward to welcoming you
                </h3>
                <p className="text-[14px] text-[#F7F3EA]/70">
                  Confirmation code{' '}
                  <span className="font-mono font-semibold text-[#D8BC82]">
                    {confirmedBooking.bookingCode}
                  </span>
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] border-b border-[#D8BC82]/18 pb-6">
                <div>
                  <dt className="text-[#F7F3EA]/55">Specialist</dt>
                  <dd className="font-semibold text-[#F7F3EA] mt-0.5">
                    {confirmedBooking.staffName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#F7F3EA]/55">Date & Time</dt>
                  <dd className="font-semibold text-[#F7F3EA] mt-0.5 tabular-nums">
                    {formatReadableDate(confirmedBooking.date)} at{' '}
                    {formatTimeDisplay(confirmedBooking.startTime)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#F7F3EA]/55">Services Reserved ({confirmedBooking.durationMinutes} min)</dt>
                  <dd className="font-medium text-[#F7F3EA] mt-0.5">
                    {confirmedBooking.serviceSummary}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#F7F3EA]/55">Payment Reference</dt>
                  <dd className="font-mono font-medium text-[#D8BC82] mt-0.5">
                    {confirmedBooking.paymentRef}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#F7F3EA]/55">Payment Summary</dt>
                  <dd className="font-mono font-medium text-[#F7F3EA] mt-0.5 tabular-nums">
                    Paid {formatCurrency(confirmedBooking.amountPaid)} · Due{' '}
                    {formatCurrency(confirmedBooking.balanceDue)}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D8BC82]/45 text-[#F7F3EA] text-[13px] font-medium hover:bg-[#D8BC82]/14 hover:border-[#D8BC82] transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#D8BC82]" />
                  <span>Print Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="pill-gold px-7 py-2.5 rounded-full text-[13px] font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Action Bar */}
        {step < 5 && (
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-[#101916] border-t border-[#D8BC82]/26 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 shrink-0">
            <div className="text-[13px] tabular-nums">
              <span className="font-semibold text-[#F7F3EA]">
                {selectedServices.length}{' '}
                {selectedServices.length === 1 ? 'service' : 'services'}
              </span>
              <span className="text-[#F7F3EA]/55"> · {totalDuration} min · Subtotal </span>
              <span className="font-mono font-medium text-[#D8BC82]">
                {formatCurrency(subtotal)}
              </span>
            </div>

            <div className="flex items-center justify-end gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setStep((prev) => (prev - 1) as Step);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#D8BC82]/40 text-[#F7F3EA] text-[13px] font-medium hover:border-[#D8BC82] hover:bg-[#D8BC82]/12 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}

              {step === 1 && (
                <button
                  type="button"
                  disabled={selectedServices.length === 0}
                  onClick={() => setStep(2)}
                  className="pill-gold px-6 py-2.5 rounded-full text-[13px] font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Continue to Availability
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  disabled={!activeStaff || !selectedTime}
                  onClick={() => setStep(3)}
                  className="pill-gold px-6 py-2.5 rounded-full text-[13px] font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Continue to Details
                </button>
              )}

              {step === 3 && (
                <button
                  type="button"
                  onClick={handleProceedFromStep3}
                  className="pill-gold px-6 py-2.5 rounded-full text-[13px] font-semibold cursor-pointer"
                >
                  Continue to Payment
                </button>
              )}

              {step === 4 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmAndPay}
                  className="pill-gold px-6 py-2.5 rounded-full text-[13px] font-semibold disabled:opacity-50 cursor-pointer tabular-nums"
                >
                  {submitting
                    ? 'Confirming...'
                    : paymentOption === 'salon'
                      ? 'Confirm Appointment'
                      : `Pay ${formatCurrency(dueNow)} & Confirm`}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
