export type ServiceCategory =
  | 'Haircuts & Styling'
  | 'Coloring'
  | 'Hair Treatments'
  | 'Bridal Makeup'
  | 'Facial Treatments'
  | 'Nail Studio'
  | 'Fine-Line Tattoos';

export interface SalonService {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMinutes: number;
  price: number;
  description: string;
  featured?: boolean;
  image?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  monogram: string;
  experienceYears: number;
  specialties: ServiceCategory[];
  workingDays: number[]; // 0 = Sun, 6 = Sat
  shiftStart: string; // "10:00"
  shiftEnd: string; // "20:00"
  bio: string;
  rating: number;
  completedClients: number;
}

export type PaymentOption = 'full' | 'deposit' | 'salon';
export type PaymentMethod = 'card' | 'upi' | 'wallet' | 'salon';
export type PaymentStatus = 'paid' | 'deposit_paid' | 'pay_at_salon' | 'refund_pending';
export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';

export interface AppointmentRecord {
  appointmentId: string;
  bookingCode: string;
  ownerId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  durationMinutes: number;
  serviceIds: string[];
  serviceSummary: string;
  primarySlotId: string;
  lockedSlotIds: string[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentOption: PaymentOption;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  status: AppointmentStatus;
  notes: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface SlotLockRecord {
  slotId: string;
  staffId: string;
  date: string;
  time: string;
  appointmentId: string;
  ownerId: string;
  status: 'booked';
}

export interface ReviewRecord {
  reviewId: string;
  ownerId: string;
  authorName: string;
  serviceCategory: ServiceCategory;
  rating: number;
  comment: string;
  createdAtLabel?: string;
  isStatic?: boolean;
}
