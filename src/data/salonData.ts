import type { ReviewRecord, SalonService, ServiceCategory, StaffMember } from '../types/salon';

export const ADMIN_EMAIL = 'radharapusairam@gmail.com';
export const TAX_RATE = 0.18; // 18% GST for salon services in India
export const DEPOSIT_RATE = 0.25;

export const SALON_LOCATION = {
  address: 'Main Road, Thirukanjal, Hyderabad, Telangana',
  shortCity: 'Thirukanjal, Hyderabad',
  phone: '+91 98490 42018',
  hours: '10:00 AM – 9:00 PM',
  days: 'Open Daily · Mon – Sun',
};

export const SALON_IMAGES = {
  hero: '/src/assets/images/hero_ner_salon_1798655281818.jpg',
  hair: '/src/assets/images/service_hair_atelier_1798647123543.jpg',
  bridal: '/src/assets/images/service_bridal_makeup_1798647126530.jpg',
  facial: '/src/assets/images/service_facial_spa_1798647125700.jpg',
  tattoo: '/src/assets/images/service_tattoo_art_1798647127409.jpg',
  nails: '/src/assets/images/service_nail_bar_1798647127171.jpg',
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Haircuts & Styling',
  'Coloring',
  'Hair Treatments',
  'Bridal Makeup',
  'Facial Treatments',
  'Nail Studio',
  'Fine-Line Tattoos',
];

export const DISCIPLINE_SHOWCASES: {
  category: ServiceCategory;
  headline: string;
  subtitle: string;
  image: string;
  startingPrice: number;
}[] = [
  {
    category: 'Haircuts & Styling',
    headline: 'Hair, Color & Styling',
    subtitle: 'Signature cuts, balayage, global color, and Keratin or Botox hair rituals.',
    image: SALON_IMAGES.hair,
    startingPrice: 600,
  },
  {
    category: 'Bridal Makeup',
    headline: 'Bridal & Groom Studio',
    subtitle: 'HD & airbrush bridal makeup with saree draping, trials, and groom grooming.',
    image: SALON_IMAGES.bridal,
    startingPrice: 4500,
  },
  {
    category: 'Facial Treatments',
    headline: 'Luxury Facial Rituals',
    subtitle: '24K gold glow, glass-skin hydrafacial, de-tan renewal, and sculpting therapy.',
    image: SALON_IMAGES.facial,
    startingPrice: 1800,
  },
  {
    category: 'Nail Studio',
    headline: 'Nail Care & Artistry',
    subtitle: 'Gel extensions, Russian manicure, bridal nail art, and mineral spa pedicures.',
    image: SALON_IMAGES.nails,
    startingPrice: 900,
  },
  {
    category: 'Fine-Line Tattoos',
    headline: 'Fine-Line Tattoo Suite',
    subtitle: 'Sterile single-needle botanical, script, and minimal custom ink.',
    image: SALON_IMAGES.tattoo,
    startingPrice: 2500,
  },
];

export const SALON_SERVICES: SalonService[] = [
  // Haircuts & Styling
  {
    id: 'svc-signature-cut-w',
    name: 'Signature Precision Haircut',
    category: 'Haircuts & Styling',
    durationMinutes: 60,
    price: 1500,
    description: 'Style consultation, clarifying hair wash, tailored cut, and sleek blow-dry finish.',
    featured: true,
    image: SALON_IMAGES.hair,
  },
  {
    id: 'svc-mens-cut',
    name: "Men's Bespoke Cut & Finish",
    category: 'Haircuts & Styling',
    durationMinutes: 45,
    price: 900,
    description: 'Scissor-over-comb shaping, sharp fade detailing, hot towel rinse, and styling.',
  },
  {
    id: 'svc-beard-sculpt',
    name: 'Beard Sculpt & Royal Shave',
    category: 'Haircuts & Styling',
    durationMinutes: 30,
    price: 600,
    description: 'Warm eucalyptus compress, contoured beard trim, razor edge, and cedarwood oil.',
  },
  {
    id: 'svc-editorial-blowout',
    name: 'Signature Blowout & Soft Waves',
    category: 'Haircuts & Styling',
    durationMinutes: 45,
    price: 1200,
    description: 'Bouncy round-brush blow dry or effortless waves finished with anti-humidity gloss.',
  },
  {
    id: 'svc-event-updo',
    name: 'Sangeet & Festive Hair Styling',
    category: 'Haircuts & Styling',
    durationMinutes: 60,
    price: 2500,
    description: 'Modern buns, floral bridal updos, or sculpted waves crafted for Indian celebrations.',
  },

  // Coloring
  {
    id: 'svc-balayage',
    name: 'Hand-Painted Balayage & Toner',
    category: 'Coloring',
    durationMinutes: 150,
    price: 7500,
    description: 'Dimensional caramel, mocha, or sunlit tones with bond protection and blow dry.',
    featured: true,
  },
  {
    id: 'svc-global-color',
    name: 'Ammonia-Free Global Hair Color',
    category: 'Coloring',
    durationMinutes: 90,
    price: 4500,
    description: 'Rich root-to-tip shine tailored to Indian skin undertones with gloss seal.',
  },
  {
    id: 'svc-root-touchup',
    name: 'Root Touch-Up & Gloss',
    category: 'Coloring',
    durationMinutes: 60,
    price: 2200,
    description: 'Seamless grey coverage blended smoothly with a nourishing mid-length glaze.',
  },
  {
    id: 'svc-highlights',
    name: 'Global Highlights & Babylights',
    category: 'Coloring',
    durationMinutes: 120,
    price: 6200,
    description: 'Fine woven dimension around the crown and face frame with toning finish.',
  },

  // Hair Treatments
  {
    id: 'svc-keratin',
    name: 'Keratin & Hair Botox Smoothing',
    category: 'Hair Treatments',
    durationMinutes: 120,
    price: 6800,
    description: 'Humidity-proof frizz control and deep fiber repair lasting up to 4 months.',
  },
  {
    id: 'svc-bond-repair',
    name: 'Olaplex Molecular Bond Repair',
    category: 'Hair Treatments',
    durationMinutes: 45,
    price: 2400,
    description: 'Intensive peptide reconstruction for colored, heat-styled, or dry strands.',
  },
  {
    id: 'svc-scalp-detox',
    name: 'Ayurvedic Scalp Detox & Hair Spa',
    category: 'Hair Treatments',
    durationMinutes: 60,
    price: 1900,
    description: 'Herbal oil infusion, steam therapy, pressure-point head massage, and hydration mask.',
  },

  // Bridal Makeup
  {
    id: 'svc-bridal-full',
    name: 'Signature Bridal HD & Airbrush Makeup',
    category: 'Bridal Makeup',
    durationMinutes: 150,
    price: 22000,
    description: 'Waterproof luminous bridal complexion, eye artistry, hair styling, and saree/dupatta draping.',
    featured: true,
    image: SALON_IMAGES.bridal,
  },
  {
    id: 'svc-bridal-trial',
    name: 'Bridal Look Trial & Consultation',
    category: 'Bridal Makeup',
    durationMinutes: 90,
    price: 4500,
    description: 'Full preview session to lock your jewellery placement, makeup palette, and hairstyle.',
  },
  {
    id: 'svc-bridal-party',
    name: 'Engagement & Reception Glamour',
    category: 'Bridal Makeup',
    durationMinutes: 90,
    price: 8500,
    description: 'Camera-ready soft glam or traditional festive finish for brides, sisters, and guests.',
  },
  {
    id: 'svc-groom-editorial',
    name: 'Groom Royal Wedding Grooming',
    category: 'Bridal Makeup',
    durationMinutes: 75,
    price: 5500,
    description: 'Precision haircut, beard sculpt, de-tan radiance facial, and matte camera finish.',
  },

  // Facial Treatments
  {
    id: 'svc-glass-facial',
    name: 'Glass-Skin Luxury Hydrafacial',
    category: 'Facial Treatments',
    durationMinutes: 75,
    price: 4200,
    description: 'Deep pore vortex cleanse, hyaluronic serum infusion, cooling cryo-sculpt, and LED glow.',
    featured: true,
    image: SALON_IMAGES.facial,
  },
  {
    id: 'svc-detox-facial',
    name: 'Pre-Bridal 24K Gold Radiance Facial',
    category: 'Facial Treatments',
    durationMinutes: 75,
    price: 3800,
    description: 'Luminous gold-leaf renewal, gentle exfoliation, and firming botanical mask.',
  },
  {
    id: 'svc-sculpt-facial',
    name: 'Lymphatic Sculpt & Anti-Age Ritual',
    category: 'Facial Treatments',
    durationMinutes: 75,
    price: 3600,
    description: 'Gua-sha contouring massage paired with collagen peptides for lifted, toned skin.',
  },
  {
    id: 'svc-vitamin-glow',
    name: 'De-Tan & Vitamin C Brightening Facial',
    category: 'Facial Treatments',
    durationMinutes: 45,
    price: 1800,
    description: 'Instant tan removal and antioxidant glow boost tailored for Indian weather.',
  },

  // Nail Studio
  {
    id: 'svc-gel-builder',
    name: 'Gel Extensions & Builder Manicure',
    category: 'Nail Studio',
    durationMinutes: 60,
    price: 2200,
    description: 'Cuticle precision, sculpted builder overlay or extensions, and mirror-shine gel finish.',
    featured: true,
    image: SALON_IMAGES.nails,
  },
  {
    id: 'svc-spa-pedicure',
    name: 'Rose & Mineral Spa Pedicure',
    category: 'Nail Studio',
    durationMinutes: 60,
    price: 1600,
    description: 'Warm petal soak, volcanic scrub, heel smoothing, relaxing massage, and gel polish.',
  },
  {
    id: 'svc-nail-art',
    name: 'Bridal & Chrome Custom Nail Art',
    category: 'Nail Studio',
    durationMinutes: 75,
    price: 2800,
    description: 'Micro-French tips, pearl chrome, delicate 3D accents, or hand-painted motifs.',
  },
  {
    id: 'svc-classic-mani',
    name: 'Classic Care Manicure',
    category: 'Nail Studio',
    durationMinutes: 30,
    price: 900,
    description: 'Precision shaping, warm oil cuticle care, hand massage, and high-gloss polish.',
  },

  // Fine-Line Tattoos
  {
    id: 'svc-tattoo-botanical',
    name: 'Custom Fine-Line Botanical Tattoo',
    category: 'Fine-Line Tattoos',
    durationMinutes: 120,
    price: 7500,
    description: 'Bespoke single-needle floral or mandala artwork up to 4 inches with sterile aftercare.',
    featured: true,
    image: SALON_IMAGES.tattoo,
  },
  {
    id: 'svc-tattoo-micro',
    name: 'Minimalist Micro Symbol Tattoo',
    category: 'Fine-Line Tattoos',
    durationMinutes: 45,
    price: 2500,
    description: 'Crisp emblem, zodiac, or geometric mark under 2 inches using hypoallergenic ink.',
  },
  {
    id: 'svc-tattoo-script',
    name: 'Fine-Line Script & Name Tattoo',
    category: 'Fine-Line Tattoos',
    durationMinutes: 60,
    price: 3800,
    description: 'Custom-styled Sanskrit, English, or calligraphy lettering with clean healed lines.',
  },
  {
    id: 'svc-tattoo-consult',
    name: 'Custom Design & Placement Consult',
    category: 'Fine-Line Tattoos',
    durationMinutes: 30,
    price: 800,
    description: 'Concept sketching, stencil sizing, placement preview, and quote planning.',
  },
];

export const STAFF_MEMBERS: StaffMember[] = [
  {
    id: 'staff-arjun',
    name: 'Arjun Reddy',
    role: 'Creative Hair Director',
    monogram: 'AR',
    experienceYears: 11,
    specialties: ['Haircuts & Styling', 'Coloring', 'Hair Treatments'],
    workingDays: [1, 2, 3, 4, 5, 6], // Mon–Sat
    shiftStart: '10:00',
    shiftEnd: '21:00',
    bio: 'Trained in Mumbai and London, specializing in architectural precision cuts and textured finishes.',
    rating: 4.9,
    completedClients: 1640,
  },
  {
    id: 'staff-ananya',
    name: 'Ananya Rao',
    role: 'Master Colorist & Hair Spa Lead',
    monogram: 'AN',
    experienceYears: 9,
    specialties: ['Coloring', 'Hair Treatments', 'Haircuts & Styling'],
    workingDays: [0, 2, 3, 4, 5, 6], // Sun, Tue–Sat
    shiftStart: '10:00',
    shiftEnd: '20:30',
    bio: 'Known for caramel balayage tailored to Indian undertones and gentle Botox smoothing rituals.',
    rating: 4.9,
    completedClients: 1290,
  },
  {
    id: 'staff-meera',
    name: 'Meera Nair',
    role: 'Lead Bridal Makeup Artist',
    monogram: 'MN',
    experienceYears: 10,
    specialties: ['Bridal Makeup', 'Haircuts & Styling'],
    workingDays: [0, 1, 3, 4, 5, 6], // Sun, Mon, Wed–Sat
    shiftStart: '10:00',
    shiftEnd: '20:30',
    bio: 'Celebrated for skin-first South & North Indian bridal makeup, flawless draping, and luminous HD finishes.',
    rating: 5.0,
    completedClients: 980,
  },
  {
    id: 'staff-kavya',
    name: 'Kavya Menon',
    role: 'Senior Skin Aesthetician',
    monogram: 'KM',
    experienceYears: 8,
    specialties: ['Facial Treatments', 'Bridal Makeup'],
    workingDays: [0, 1, 2, 3, 4, 5, 6], // Daily
    shiftStart: '10:00',
    shiftEnd: '21:00',
    bio: 'Specializes in pre-bridal radiance programs, Hydrafacials, and soothing lymphatic sculpting.',
    rating: 4.9,
    completedClients: 1120,
  },
  {
    id: 'staff-tara',
    name: 'Tara Kapoor',
    role: 'Senior Nail Architect',
    monogram: 'TK',
    experienceYears: 7,
    specialties: ['Nail Studio'],
    workingDays: [0, 1, 2, 4, 5, 6], // Sun–Tue, Thu–Sat
    shiftStart: '10:30',
    shiftEnd: '21:00',
    bio: 'Precision Russian manicure artist crafting durable gel extensions and timeless bridal nail art.',
    rating: 4.8,
    completedClients: 1060,
  },
  {
    id: 'staff-rohan',
    name: 'Rohan Verma',
    role: 'Resident Fine-Line Tattoo Artist',
    monogram: 'RV',
    experienceYears: 8,
    specialties: ['Fine-Line Tattoos'],
    workingDays: [2, 3, 4, 5, 6], // Tue–Sat
    shiftStart: '11:00',
    shiftEnd: '21:00',
    bio: 'Single-needle minimalist artist focused on botanical art, clean Sanskrit script, and micro-symbols.',
    rating: 4.9,
    completedClients: 780,
  },
];

export const INITIAL_REVIEWS: ReviewRecord[] = [
  {
    reviewId: 'rev-static-1',
    ownerId: 'system',
    authorName: 'Sneha Reddy',
    serviceCategory: 'Bridal Makeup',
    rating: 5,
    comment: 'Meera made me look effortlessly radiant for my muhurtham and reception. My makeup stayed fresh for fourteen hours straight.',
    createdAtLabel: 'November 2026',
    isStatic: true,
  },
  {
    reviewId: 'rev-static-2',
    ownerId: 'system',
    authorName: 'Karthik V.',
    serviceCategory: 'Haircuts & Styling',
    rating: 5,
    comment: 'Booking Arjun online with live slot availability and UPI checkout was super smooth. Easily the finest salon experience in Hyderabad.',
    createdAtLabel: 'December 2026',
    isStatic: true,
  },
  {
    reviewId: 'rev-static-3',
    ownerId: 'system',
    authorName: 'Divya Sharma',
    serviceCategory: 'Fine-Line Tattoos',
    rating: 5,
    comment: 'The tattoo suite is spotless and serene. Rohan executed my delicate lotus linework with incredible patience and precision.',
    createdAtLabel: 'December 2026',
    isStatic: true,
  },
];

export function generateTimeSlots(start: string, end: string): string[] {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const startTotal = sh * 60 + sm;
  const endTotal = eh * 60 + em;
  const slots: string[] = [];
  for (let m = startTotal; m < endTotal; m += 30) {
    const h = Math.floor(m / 60).toString().padStart(2, '0');
    const min = (m % 60).toString().padStart(2, '0');
    slots.push(`${h}:${min}`);
  }
  return slots;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
  const m = (totalMinutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function formatTimeDisplay(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

export function buildSlotId(staffId: string, date: string, time: string): string {
  return `${staffId}_${date.replace(/-/g, '')}_${time.replace(':', '')}`;
}

export function getRequiredSlots(startTime: string, durationMinutes: number): string[] {
  const blockCount = Math.max(1, Math.ceil(durationMinutes / 30));
  const startMin = timeToMinutes(startTime);
  const blocks: string[] = [];
  for (let i = 0; i < blockCount; i++) {
    blocks.push(minutesToTime(startMin + i * 30));
  }
  return blocks;
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getUpcomingDates(count = 14): { iso: string; dayShort: string; dayNum: string; monthShort: string; dayOfWeek: number }[] {
  const list = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    list.push({
      iso: `${y}-${m}-${day}`,
      dayShort: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dayNum: day,
      monthShort: d.toLocaleDateString('en-IN', { month: 'short' }),
      dayOfWeek: d.getDay(),
    });
  }
  return list;
}

export function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasDecimals = rounded % 1 !== 0;
  return `₹${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}
