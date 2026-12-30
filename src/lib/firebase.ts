import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { buildSlotId, getRequiredSlots } from '../data/salonData';
import type {
  AppointmentRecord,
  AppointmentStatus,
  PaymentMethod,
  PaymentOption,
  PaymentStatus,
  ReviewRecord,
  ServiceCategory,
  SlotLockRecord,
} from '../types/salon';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function upsertUserProfile(user: User, phone?: string): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const safeName = (user.displayName || 'Valued Guest').trim().slice(0, 100);
    const safeEmail = (user.email || '').trim().slice(0, 160);
    if (!safeEmail) return;

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeName,
        email: safeEmail,
        phone: (phone || '').trim().slice(0, 32),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (phone !== undefined) {
      await updateDoc(ref, {
        displayName: safeName,
        phone: phone.trim().slice(0, 32),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Do not interrupt sign-in if profile upsert encounters a transient rules issue
    console.warn('Profile sync warning:', path, error);
  }
}

export function subscribeSlotLocksForDate(
  date: string,
  onData: (locks: SlotLockRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'slotLocks';
  const q = query(
    collection(db, path),
    where('date', '==', date),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const locks: SlotLockRecord[] = snapshot.docs.map((d) => d.data() as SlotLockRecord);
      onData(locks);
    },
    (error) => {
      console.error('SlotLock subscription error:', error);
      onError?.(error);
    }
  );
}

export async function fetchUserAppointments(uid: string): Promise<AppointmentRecord[]> {
  const path = 'appointments';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as AppointmentRecord)
      .sort((a, b) => {
        const bKey = `${b.date} ${b.startTime}`;
        const aKey = `${a.date} ${a.startTime}`;
        return bKey.localeCompare(aKey);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAppointmentsAdmin(): Promise<AppointmentRecord[]> {
  const path = 'appointments';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as AppointmentRecord)
      .sort((a, b) => {
        const bKey = `${b.date} ${b.startTime}`;
        const aKey = `${a.date} ${a.startTime}`;
        return bKey.localeCompare(aKey);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function randomCode(len: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export interface CreateBookingPayload {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  serviceIds: string[];
  serviceSummary: string;
  subtotal: number;
  tax: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentOption: PaymentOption;
  paymentMethod: PaymentMethod;
  notes: string;
}

export async function createAtomicBooking(payload: CreateBookingPayload): Promise<AppointmentRecord> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to confirm your reservation.');

  const appointmentId = `apt_${Date.now()}_${randomCode(6).toLowerCase()}`;
  const bookingCode = `NER-${randomCode(6)}`;
  const requiredTimes = getRequiredSlots(payload.startTime, payload.durationMinutes);
  const lockedSlotIds = requiredTimes.map((t) => buildSlotId(payload.staffId, payload.date, t));
  const primarySlotId = lockedSlotIds[0];

  const paymentStatus: PaymentStatus =
    payload.paymentOption === 'full'
      ? 'paid'
      : payload.paymentOption === 'deposit'
        ? 'deposit_paid'
        : 'pay_at_salon';

  const paymentRef =
    payload.paymentOption === 'salon'
      ? 'PAY-AT-DESK'
      : `NER-PAY-${randomCode(6)}`;

  const round2 = (n: number) => Math.round(n * 100) / 100;
  const subtotal = round2(payload.subtotal);
  const tax = round2(payload.tax);
  const totalAmount = round2(payload.totalAmount);
  const amountPaid =
    payload.paymentOption === 'full'
      ? totalAmount
      : payload.paymentOption === 'salon'
        ? 0
        : round2(payload.amountPaid);
  const balanceDue = round2(Math.max(0, totalAmount - amountPaid));

  const record: AppointmentRecord = {
    appointmentId,
    bookingCode,
    ownerId: user.uid,
    clientName: payload.clientName.trim().slice(0, 100),
    clientEmail: payload.clientEmail.trim().slice(0, 160),
    clientPhone: payload.clientPhone.trim().slice(0, 32),
    staffId: payload.staffId,
    staffName: payload.staffName.slice(0, 80),
    staffRole: payload.staffRole.slice(0, 80),
    date: payload.date,
    startTime: payload.startTime,
    durationMinutes: Math.min(480, Math.max(15, payload.durationMinutes)),
    serviceIds: payload.serviceIds.slice(0, 10),
    serviceSummary: payload.serviceSummary.slice(0, 300),
    primarySlotId,
    lockedSlotIds: lockedSlotIds.slice(0, 16),
    subtotal,
    tax,
    totalAmount,
    amountPaid,
    balanceDue,
    paymentOption: payload.paymentOption,
    paymentMethod: payload.paymentOption === 'salon' ? 'salon' : payload.paymentMethod,
    paymentStatus,
    paymentRef,
    status: 'confirmed',
    notes: payload.notes.trim().slice(0, 400),
  };

  try {
    const batch = writeBatch(db);
    const aptRef = doc(db, 'appointments', appointmentId);
    batch.set(aptRef, {
      ...record,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    lockedSlotIds.forEach((slotId, index) => {
      const slotRef = doc(db, 'slotLocks', slotId);
      batch.set(slotRef, {
        slotId,
        staffId: payload.staffId,
        date: payload.date,
        time: requiredTimes[index],
        appointmentId,
        ownerId: user.uid,
        status: 'booked',
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `appointments/${appointmentId}`);
  }
}

export async function cancelAtomicBooking(appointment: AppointmentRecord): Promise<void> {
  const path = `appointments/${appointment.appointmentId}`;
  try {
    const batch = writeBatch(db);
    const aptRef = doc(db, 'appointments', appointment.appointmentId);

    const nextPaymentStatus: PaymentStatus =
      appointment.paymentStatus === 'paid' || appointment.paymentStatus === 'deposit_paid'
        ? 'refund_pending'
        : appointment.paymentStatus;

    batch.update(aptRef, {
      status: 'cancelled',
      paymentStatus: nextPaymentStatus,
      updatedAt: serverTimestamp(),
    });

    appointment.lockedSlotIds.forEach((slotId) => {
      batch.delete(doc(db, 'slotLocks', slotId));
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateAppointmentStatus(
  appointment: AppointmentRecord,
  status: AppointmentStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const path = `appointments/${appointment.appointmentId}`;
  try {
    const batch = writeBatch(db);
    const aptRef = doc(db, 'appointments', appointment.appointmentId);
    const updatePayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (paymentStatus) updatePayload.paymentStatus = paymentStatus;
    batch.update(aptRef, updatePayload);

    if (status === 'cancelled') {
      appointment.lockedSlotIds.forEach((slotId) => {
        batch.delete(doc(db, 'slotLocks', slotId));
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchReviews(): Promise<ReviewRecord[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('rating', '>=', 1),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as ReviewRecord & { createdAt?: { toDate?: () => Date } };
      const label = data.createdAt?.toDate
        ? data.createdAt.toDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : 'Recent Visit';
      return {
        reviewId: data.reviewId,
        ownerId: data.ownerId,
        authorName: data.authorName,
        serviceCategory: data.serviceCategory,
        rating: data.rating,
        comment: data.comment,
        createdAtLabel: label,
      };
    });
  } catch (error) {
    console.warn('Reviews fetch skipped:', error);
    return [];
  }
}

export async function createReview(input: {
  authorName: string;
  serviceCategory: ServiceCategory;
  rating: number;
  comment: string;
}): Promise<ReviewRecord> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to leave a review.');

  const reviewId = `rev_${Date.now()}_${randomCode(5).toLowerCase()}`;
  const path = `reviews/${reviewId}`;
  try {
    const payload = {
      reviewId,
      ownerId: user.uid,
      authorName: input.authorName.trim().slice(0, 60),
      serviceCategory: input.serviceCategory,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      comment: input.comment.trim().slice(0, 360),
    };
    await setDoc(doc(db, 'reviews', reviewId), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      ...payload,
      createdAtLabel: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteReview(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
