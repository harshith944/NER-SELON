import { useEffect, useState } from 'react';
import { Calendar, Clock, LogOut, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  formatCurrency,
  formatReadableDate,
  formatTimeDisplay,
} from '../data/salonData';
import {
  adminUpdateAppointmentStatus,
  cancelAtomicBooking,
  fetchAllAppointmentsAdmin,
  fetchUserAppointments,
} from '../lib/firebase';
import type { AppointmentRecord } from '../types/salon';

interface BookingsDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  refreshToken: number;
  onStartNewBooking: () => void;
}

const STATUS_LABEL: Record<AppointmentRecord['status'], string> = {
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const PAYMENT_LABEL: Record<AppointmentRecord['paymentStatus'], string> = {
  paid: 'Paid in Full',
  deposit_paid: '25% Advance Paid',
  pay_at_salon: 'Pay at Salon',
  refund_pending: 'Refund Pending',
};

export function BookingsDrawer({
  open,
  onClose,
  user,
  onSignIn,
  onSignOut,
  refreshToken,
  onStartNewBooking,
}: BookingsDrawerProps) {
  const isAdmin = Boolean(user?.email && user.email === ADMIN_EMAIL && user.emailVerified);
  const [tab, setTab] = useState<'mine' | 'admin'>('mine');
  const [myBookings, setMyBookings] = useState<AppointmentRecord[]>([]);
  const [allBookings, setAllBookings] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !user) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        if (tab === 'admin' && isAdmin) {
          const data = await fetchAllAppointmentsAdmin();
          if (active) setAllBookings(data);
        } else {
          const data = await fetchUserAppointments(user!.uid);
          if (active) setMyBookings(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load appointments.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [open, user, tab, isAdmin, refreshToken]);

  if (!open) return null;

  const list = tab === 'admin' && isAdmin ? allBookings : myBookings;
  const totalRevenue = allBookings
    .filter((a) => a.status !== 'cancelled')
    .reduce((sum, a) => sum + a.amountPaid, 0);

  async function handleCancel(apt: AppointmentRecord) {
    setBusyId(apt.appointmentId);
    setError('');
    try {
      await cancelAtomicBooking(apt);
      if (tab === 'admin' && isAdmin) {
        setAllBookings(await fetchAllAppointmentsAdmin());
      } else if (user) {
        setMyBookings(await fetchUserAppointments(user.uid));
      }
    } catch {
      setError('Unable to cancel right now. Please try again.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkCompleted(apt: AppointmentRecord) {
    setBusyId(apt.appointmentId);
    setError('');
    try {
      await adminUpdateAppointmentStatus(apt, 'completed', 'paid');
      setAllBookings(await fetchAllAppointmentsAdmin());
    } catch {
      setError('Could not update appointment status.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#090E0C]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="My Bookings"
    >
      <div className="bg-[#0C1311] w-full max-w-lg h-full flex flex-col border-0 sm:border-l border-[#D8BC82]/38 shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 bg-[#101916] border-b border-[#D8BC82]/26 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="font-display text-[24px] leading-none font-bold uppercase tracking-tight text-[#F7F3EA]">
              My Bookings
            </h2>
            {user && (
              <p className="text-[12px] text-[#F7F3EA]/60 mt-1.5 truncate max-w-[260px]">
                {user.displayName || user.email}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#F7F3EA]/75 hover:text-[#F7F3EA] hover:bg-[#D8BC82]/15 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bookings drawer"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#F7F3EA]/75 hover:text-[#F7F3EA] hover:bg-[#D8BC82]/15 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin / Client Tabs */}
        {user && isAdmin && (
          <div className="grid grid-cols-2 bg-[#101916] border-b border-[#D8BC82]/24">
            <button
              type="button"
              onClick={() => setTab('mine')}
              className={`py-3 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${
                tab === 'mine'
                  ? 'border-[#D8BC82] text-[#F7F3EA]'
                  : 'border-transparent text-[#F7F3EA]/55 hover:text-[#F7F3EA]/80'
              }`}
            >
              My Appointments
            </button>
            <button
              type="button"
              onClick={() => setTab('admin')}
              className={`py-3 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${
                tab === 'admin'
                  ? 'border-[#D8BC82] text-[#F7F3EA]'
                  : 'border-transparent text-[#F7F3EA]/55 hover:text-[#F7F3EA]/80'
              }`}
            >
              NER Unisex selon
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 sm:space-y-5">
          {!user ? (
            <div className="bg-[#141F1B] border border-[#D8BC82]/32 rounded-[14px] p-8 text-center space-y-4">
              <h3 className="font-display text-[22px] font-bold uppercase text-[#F7F3EA]">
                View your reservations
              </h3>
              <p className="text-[14px] text-[#F7F3EA]/70 leading-relaxed">
                Sign in with Google to check upcoming appointments, payment receipts, or reschedule
                with live availability.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="pill-gold px-6 py-3 rounded-full text-[13px] font-semibold cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          ) : (
            <>
              {tab === 'admin' && isAdmin && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#D8BC82] border border-[#EFE0BE]/55 text-[#0C1512] rounded-[12px] p-4">
                    <p className="text-[11px] font-medium text-[#0C1512]/75">Active Bookings</p>
                    <p className="font-mono text-[22px] font-semibold mt-1 tabular-nums">
                      {allBookings.filter((a) => a.status === 'confirmed').length}
                    </p>
                  </div>
                  <div className="bg-[#141F1B] border border-[#D8BC82]/32 rounded-[12px] p-4">
                    <p className="text-[11px] text-[#F7F3EA]/60">Collected Online</p>
                    <p className="font-mono text-[22px] text-[#F7F3EA] mt-1 tabular-nums">
                      {formatCurrency(totalRevenue)}
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-[13px] text-[#FF948A] bg-[#141F1B] border border-[#FF948A]/45 rounded-[10px] p-3">
                  {error}
                </p>
              )}

              {loading ? (
                <p className="text-[14px] text-[#F7F3EA]/60 py-8 text-center">Loading reservations...</p>
              ) : list.length === 0 ? (
                <div className="bg-[#141F1B] border border-[#D8BC82]/32 rounded-[14px] p-8 text-center space-y-4">
                  <p className="text-[15px] text-[#F7F3EA]/75">No appointments recorded yet.</p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartNewBooking();
                    }}
                    className="pill-gold px-5 py-2.5 rounded-full text-[13px] font-semibold cursor-pointer"
                  >
                    Book Your First Visit
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {list.map((apt) => (
                    <article
                      key={apt.appointmentId}
                      className="bg-[#141F1B] border border-[#D8BC82]/28 rounded-[14px] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-[12px] text-[#D8BC82]">{apt.bookingCode}</p>
                          <h3 className="font-display text-[20px] font-bold leading-snug text-[#F7F3EA]">
                            {apt.staffName}
                          </h3>
                          {tab === 'admin' && (
                            <p className="text-[12px] text-[#F7F3EA]/70">
                              Client: {apt.clientName} · {apt.clientPhone}
                            </p>
                          )}
                        </div>
                        <div className="text-right text-[12px]">
                          <p
                            className={`font-semibold ${
                              apt.status === 'confirmed'
                                ? 'text-[#82D9A9]'
                                : apt.status === 'cancelled'
                                  ? 'text-[#FF948A]'
                                  : 'text-[#F7F3EA]'
                            }`}
                          >
                            {STATUS_LABEL[apt.status]}
                          </p>
                          <p className="text-[#F7F3EA]/60 mt-0.5">
                            {PAYMENT_LABEL[apt.paymentStatus]}
                          </p>
                        </div>
                      </div>

                      <p className="text-[13px] text-[#F7F3EA]/85">{apt.serviceSummary}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#F7F3EA]/70 border-t border-[#D8BC82]/18 pt-3 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#D8BC82]" />
                          {formatReadableDate(apt.date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#D8BC82]" />
                          {formatTimeDisplay(apt.startTime)} · {apt.durationMinutes} min
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-[12px] font-mono tabular-nums">
                        <span className="text-[#F7F3EA]">
                          Total {formatCurrency(apt.totalAmount)} · Paid {formatCurrency(apt.amountPaid)}
                        </span>

                        {apt.status === 'confirmed' && (
                          <div className="flex items-center gap-2 font-sans self-start sm:self-auto">
                            {tab === 'admin' && isAdmin && (
                              <button
                                type="button"
                                disabled={busyId === apt.appointmentId}
                                onClick={() => handleMarkCompleted(apt)}
                                className="pill-gold px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                              >
                                Complete
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busyId === apt.appointmentId}
                              onClick={() => handleCancel(apt)}
                              className="px-3.5 py-1.5 rounded-full border border-[#D8BC82]/35 text-[#FF948A] text-[12px] font-medium hover:border-[#FF948A] hover:bg-[#FF948A]/10 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {busyId === apt.appointmentId ? 'Updating...' : 'Cancel'}
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
