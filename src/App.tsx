/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowRight } from 'lucide-react';
import { BookingModal } from './components/BookingModal';
import { BookingsDrawer } from './components/BookingsDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ReviewsSection } from './components/ReviewsSection';
import { ServiceCatalog } from './components/ServiceCatalog';
import { SpecialistsSection } from './components/SpecialistsSection';
import { useReveal } from './hooks/useReveal';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import {
  formatCurrency,
  getTodayIsoDate,
  INITIAL_REVIEWS,
  SALON_SERVICES,
  STAFF_MEMBERS,
} from './data/salonData';
import {
  auth,
  createReview,
  deleteReview,
  fetchReviews,
  signInWithGoogle,
  signOutUser,
  subscribeSlotLocksForDate,
} from './lib/firebase';
import type {
  ReviewRecord,
  SalonService,
  ServiceCategory,
  SlotLockRecord,
  StaffMember,
} from './types/salon';

function SalonApp() {
  const [user, setUser] = useState<User | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingsDrawerOpen, setBookingsDrawerOpen] = useState(false);
  const [preselectedStaffId, setPreselectedStaffId] = useState<string | null>(null);
  const [preselectedCategory, setPreselectedCategory] = useState<ServiceCategory | null>(null);
  const [todayLocks, setTodayLocks] = useState<SlotLockRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>(INITIAL_REVIEWS);
  const [bookingsRefreshToken, setBookingsRefreshToken] = useState(0);

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const progressBarRef = useRef<HTMLDivElement>(null);
  useReveal();
  useSmoothScroll(progressBarRef, bookingOpen || bookingsDrawerOpen);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    const unsubLocks = subscribeSlotLocksForDate(todayIso, (locks) => {
      setTodayLocks(locks);
    });
    return () => unsubLocks();
  }, [todayIso]);

  useEffect(() => {
    let mounted = true;
    void fetchReviews().then((remote) => {
      if (mounted && remote.length > 0) {
        setReviews([...remote, ...INITIAL_REVIEWS]);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const selectedSubtotal = useMemo(
    () =>
      SALON_SERVICES.filter((s) => selectedIds.includes(s.id)).reduce(
        (sum, s) => sum + s.price,
        0
      ),
    [selectedIds]
  );

  function handleToggleService(service: SalonService) {
    setSelectedIds((prev) =>
      prev.includes(service.id)
        ? prev.filter((id) => id !== service.id)
        : [...prev, service.id]
    );
  }

  function handleOpenBooking() {
    setPreselectedStaffId(null);
    setPreselectedCategory(null);
    setBookingOpen(true);
  }

  function handleBookWithStaff(staff: StaffMember) {
    setPreselectedStaffId(staff.id);
    setPreselectedCategory(staff.specialties[0] || null);
    setBookingOpen(true);
  }

  function handleQuickBookCategory(category: ServiceCategory) {
    setPreselectedStaffId(null);
    setPreselectedCategory(category);
    setBookingOpen(true);
  }

  async function handleSignIn() {
    await signInWithGoogle();
  }

  async function handleSignOut() {
    await signOutUser();
  }

  async function handleSubmitReview(data: {
    authorName: string;
    serviceCategory: ServiceCategory;
    rating: number;
    comment: string;
  }) {
    const created = await createReview(data);
    setReviews((prev) => [created, ...prev]);
  }

  async function handleDeleteReview(reviewId: string) {
    await deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r.reviewId !== reviewId));
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#0C1311] text-[#F7F3EA]">
      <div ref={progressBarRef} aria-hidden="true" className="scroll-progress-bar" />
      <Navbar
        selectedCount={selectedIds.length}
        onOpenBooking={handleOpenBooking}
        onOpenBookingsDrawer={() => setBookingsDrawerOpen(true)}
      />

      <main className="flex-1 w-full max-w-full overflow-x-clip">
        <Hero onStartBooking={handleOpenBooking} />

        <ServiceCatalog
          selectedIds={selectedIds}
          onToggleService={handleToggleService}
          onQuickBookCategory={handleQuickBookCategory}
        />

        <SpecialistsSection
          todayLocks={todayLocks}
          todayIso={todayIso}
          onBookWithStaff={handleBookWithStaff}
        />

        <ReviewsSection
          reviews={reviews}
          user={user}
          onSignIn={handleSignIn}
          onSubmitReview={handleSubmitReview}
          onDeleteReview={handleDeleteReview}
        />
      </main>

      <Footer
        onOpenBooking={handleOpenBooking}
        onOpenBookingsDrawer={() => setBookingsDrawerOpen(true)}
      />

      {/* Slim Bottom Selection Bar (appears only when user picks services) */}
      {selectedIds.length > 0 && !bookingOpen && (
        <div className="sticky bottom-0 z-30 bg-[#0D1512]/95 backdrop-blur-md text-[#F7F3EA] border-t border-[#D8BC82]/40 shadow-[0_-14px_38px_rgba(0,0,0,0.55)] pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-10 py-3 sm:py-3.5 flex items-center justify-between gap-3 sm:gap-4">
            <div className="text-[13px] sm:text-[14px] tabular-nums truncate min-w-0">
              <span className="font-semibold">
                {selectedIds.length} {selectedIds.length === 1 ? 'service' : 'services'}
              </span>
              <span className="text-white/45 mx-1.5 sm:mx-2">·</span>
              <span className="font-mono text-[#D8BC82]">{formatCurrency(selectedSubtotal)}</span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-rich text-[12.5px] sm:text-[13px] text-white/65 hover:text-[#EFE0BE] cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleOpenBooking}
                className="pill-gold inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-4 sm:px-6 py-2.5 text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Choose Time</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        user={user}
        onSignIn={handleSignIn}
        selectedIds={selectedIds}
        onToggleService={handleToggleService}
        preselectedStaffId={preselectedStaffId}
        preselectedCategory={preselectedCategory}
        onBookingConfirmed={() => {
          setSelectedIds([]);
          setBookingsRefreshToken((t) => t + 1);
        }}
      />

      <BookingsDrawer
        open={bookingsDrawerOpen}
        onClose={() => setBookingsDrawerOpen(false)}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        refreshToken={bookingsRefreshToken}
        onStartNewBooking={handleOpenBooking}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SalonApp />
    </ErrorBoundary>
  );
}
