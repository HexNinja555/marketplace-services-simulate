// ─────────────────────────────────────────────────────────────────────────────
// TASKLY — Single source of truth for brand, config, categories, seed data,
// matching algorithm and job lifecycle. Imported everywhere; never duplicated.
// ─────────────────────────────────────────────────────────────────────────────

export const APP_CONFIG = {
  APP_MODE: 'SIMULATOR',
  PAYMENT_MODE: 'MOCK',
  MAP_MODE: 'SIMULATION',
  NOTIFICATION_MODE: 'SIMULATION',
} as const;

export const BRAND = {
  name: 'Taskly',
  tagline: 'Find trusted help. Get things done.',
  colors: {
    primary: '#4F46E5',
    secondary: '#10B981',
    background: '#F8FAFC',
    dark: '#111827',
    accent: '#F59E0B',
  },
};

export const IMAGES = {
  hero: 'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284930417_f0450ec1.jpg',
  avatars: [
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284945745_32ca2ec2.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284950029_bbd62617.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284949924_7e94d3ae.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284950454_a33d1e42.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284950140_595cd660.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284952965_8541b596.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284951733_907b073a.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284954112_5ee658ec.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284954482_67e16f2b.jpg',
  ],
  work: [
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284971350_6532ac12.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284972664_7cae37ee.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284972775_7a2c1dac.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284975019_61d9eabc.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284975229_b9439d4a.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a6948badcb331cec32a8d19_1785284976388_edff1b08.jpg',
  ],
};

// ── Categories ───────────────────────────────────────────────────────────────
export type Category = {
  id: string;
  name: string;
  icon: string; // lucide icon key mapped in CategoryIcon
  gradient: string;
  avgPrice: number;
  featured: boolean;
};

export const CATEGORIES: Category[] = [
  { id: 'cleaning', name: 'Cleaning', icon: 'sparkles', gradient: 'from-indigo-500 to-violet-500', avgPrice: 120, featured: true },
  { id: 'plumbing', name: 'Plumbing', icon: 'droplet', gradient: 'from-sky-500 to-blue-600', avgPrice: 180, featured: true },
  { id: 'electrical', name: 'Electrical', icon: 'zap', gradient: 'from-amber-400 to-orange-500', avgPrice: 210, featured: true },
  { id: 'moving', name: 'Moving', icon: 'truck', gradient: 'from-emerald-500 to-teal-600', avgPrice: 340, featured: true },
  { id: 'delivery', name: 'Delivery', icon: 'package', gradient: 'from-rose-500 to-pink-600', avgPrice: 45, featured: true },
  { id: 'beauty', name: 'Beauty', icon: 'scissors', gradient: 'from-fuchsia-500 to-purple-600', avgPrice: 90, featured: true },
  { id: 'repair', name: 'Repair', icon: 'wrench', gradient: 'from-slate-600 to-gray-800', avgPrice: 160, featured: true },
  { id: 'tutoring', name: 'Tutoring', icon: 'book', gradient: 'from-blue-500 to-indigo-600', avgPrice: 65, featured: true },
  { id: 'photography', name: 'Photography', icon: 'camera', gradient: 'from-cyan-500 to-sky-600', avgPrice: 280, featured: true },
  { id: 'petcare', name: 'Pet Care', icon: 'paw', gradient: 'from-orange-400 to-amber-600', avgPrice: 55, featured: true },
  { id: 'gardening', name: 'Gardening', icon: 'leaf', gradient: 'from-lime-500 to-green-600', avgPrice: 130, featured: false },
  { id: 'painting', name: 'Painting', icon: 'brush', gradient: 'from-violet-500 to-indigo-600', avgPrice: 420, featured: false },
  { id: 'assembly', name: 'Furniture Assembly', icon: 'hammer', gradient: 'from-amber-500 to-yellow-600', avgPrice: 95, featured: false },
  { id: 'appliance', name: 'Appliance Install', icon: 'plug', gradient: 'from-teal-500 to-cyan-600', avgPrice: 175, featured: false },
  { id: 'hvac', name: 'Heating & Cooling', icon: 'wind', gradient: 'from-sky-400 to-indigo-500', avgPrice: 260, featured: false },
  { id: 'laundry', name: 'Laundry', icon: 'shirt', gradient: 'from-blue-400 to-cyan-500', avgPrice: 40, featured: false },
  { id: 'chef', name: 'Private Chef', icon: 'chef', gradient: 'from-red-500 to-rose-600', avgPrice: 320, featured: false },
  { id: 'fitness', name: 'Fitness Coach', icon: 'dumbbell', gradient: 'from-emerald-400 to-green-600', avgPrice: 75, featured: false },
  { id: 'itsupport', name: 'IT Support', icon: 'laptop', gradient: 'from-indigo-400 to-blue-700', avgPrice: 110, featured: false },
  { id: 'autodetail', name: 'Auto Detailing', icon: 'car', gradient: 'from-gray-600 to-slate-800', avgPrice: 150, featured: false },
];

export const categoryById = (id: string): Category =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

// ── Job lifecycle ────────────────────────────────────────────────────────────
export type JobStatus =
  | 'REQUEST_CREATED'
  | 'MATCHING'
  | 'PROVIDER_SELECTED'
  | 'PROVIDER_ACCEPTED'
  | 'ON_THE_WAY'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'WORK_COMPLETED'
  | 'PAYMENT_PENDING'
  | 'COMPLETED'
  | 'CANCELLED';

export const LIFECYCLE: { status: JobStatus; label: string; hint: string }[] = [
  { status: 'REQUEST_CREATED', label: 'Request created', hint: 'Your request has been submitted' },
  { status: 'MATCHING', label: 'Matching', hint: 'Scoring nearby professionals' },
  { status: 'PROVIDER_SELECTED', label: 'Pro selected', hint: 'Waiting for the pro to accept' },
  { status: 'PROVIDER_ACCEPTED', label: 'Pro accepted', hint: 'Job confirmed and scheduled' },
  { status: 'ON_THE_WAY', label: 'On the way', hint: 'Your pro is en route' },
  { status: 'ARRIVED', label: 'Arrived', hint: 'Your pro is at the location' },
  { status: 'IN_PROGRESS', label: 'In progress', hint: 'Work has started' },
  { status: 'WORK_COMPLETED', label: 'Work completed', hint: 'Pro marked the job complete' },
  { status: 'PAYMENT_PENDING', label: 'Payment pending', hint: 'Awaiting payment confirmation' },
  { status: 'COMPLETED', label: 'Completed', hint: 'Paid & closed' },
];

export const statusIndex = (s: JobStatus) => Math.max(0, LIFECYCLE.findIndex((l) => l.status === s));

export const STATUS_STYLE: Record<JobStatus, { label: string; cls: string }> = {
  REQUEST_CREATED: { label: 'Created', cls: 'bg-slate-100 text-slate-700' },
  MATCHING: { label: 'Matching', cls: 'bg-indigo-100 text-indigo-700' },
  PROVIDER_SELECTED: { label: 'Awaiting pro', cls: 'bg-amber-100 text-amber-700' },
  PROVIDER_ACCEPTED: { label: 'Scheduled', cls: 'bg-indigo-100 text-indigo-700' },
  ON_THE_WAY: { label: 'On the way', cls: 'bg-sky-100 text-sky-700' },
  ARRIVED: { label: 'Arrived', cls: 'bg-cyan-100 text-cyan-700' },
  IN_PROGRESS: { label: 'In progress', cls: 'bg-violet-100 text-violet-700' },
  WORK_COMPLETED: { label: 'Work done', cls: 'bg-emerald-100 text-emerald-700' },
  PAYMENT_PENDING: { label: 'Payment due', cls: 'bg-amber-100 text-amber-800' },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700' },
  CANCELLED: { label: 'Cancelled', cls: 'bg-rose-100 text-rose-700' },
};

// ── Types ────────────────────────────────────────────────────────────────────
export type Role = 'customer' | 'provider' | 'admin';

export type User = {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  city: string;
  lat: number;
  lng: number;
  joined: string;
  status: 'active' | 'suspended';
};

export type ProviderProfile = {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  headline: string;
  bio: string;
  services: string[];
  rating: number;
  reviewCount: number;
  jobsCompleted: number;
  completionRate: number; // 0..1
  responseMins: number;
  hourlyRate: number;
  priceLow: number;
  priceHigh: number;
  distance: number; // miles from active customer
  verified: boolean;
  available: boolean;
  portfolio: string[];
  city: string;
  lat: number;
  lng: number;
  earningsMonth: number;
  badges: string[];
  status: 'active' | 'pending' | 'suspended';
};

export type ServiceRequest = {
  id: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  category: string;
  title: string;
  description: string;
  photos: string[];
  address: string;
  lat: number;
  lng: number;
  schedule: string;
  scheduleLabel: string;
  budget: number;
  flexible: boolean;
  status: JobStatus;
  providerId?: string;
  quote?: number;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
  paymentId?: string;
  reviewId?: string;
  timeline: { status: JobStatus; at: string }[];
  distance: number;
  matches?: MatchResult[];
};

export type MatchResult = {
  providerId: string;
  score: number;
  breakdown: { distance: number; rating: number; availability: number; price: number; experience: number };
  quote: number;
  eta: number;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  image?: string;
  createdAt: string;
  read: boolean;
};

export type Conversation = {
  id: string;
  customerId: string;
  providerId: string;
  requestId?: string;
  updatedAt: string;
};

export type Payment = {
  id: string;
  requestId: string;
  customerId: string;
  providerId: string;
  amount: number;
  fee: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  method: string;
  createdAt: string;
};

export type Review = {
  id: string;
  requestId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  rating: number;
  quality: number;
  communication: number;
  reliability: number;
  comment: string;
  createdAt: string;
  flagged?: boolean;
};

export type Notification = {
  id: string;
  audience: Role;
  title: string;
  body: string;
  kind: 'match' | 'quote' | 'status' | 'message' | 'payment' | 'review' | 'system';
  createdAt: string;
  read: boolean;
};

// ── Deterministic PRNG so demo data is stable across reloads ─────────────────
function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20260729);
const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
const between = (a: number, b: number, dp = 0) => {
  const v = a + rnd() * (b - a);
  return dp === 0 ? Math.round(v) : parseFloat(v.toFixed(dp));
};

const FIRST = ['Sarah', 'Marcus', 'Elena', 'Devin', 'Priya', 'Jonas', 'Amara', 'Luis', 'Naomi', 'Theo', 'Chloe', 'Ravi', 'Grace', 'Hugo', 'Mia', 'Omar', 'Iris', 'Felix', 'Zoe', 'Caleb', 'Nina', 'Andre', 'Lena', 'Jamal', 'Sofia', 'Ethan', 'Maya', 'Victor', 'Rosa', 'Kai'];
const LAST = ['Chen', 'Rivera', 'Novak', 'Okafor', 'Patel', 'Berg', 'Silva', 'Hayes', 'Kim', 'Moreau', 'Bennett', 'Costa', 'Nguyen', 'Weber', 'Torres', 'Haddad', 'Lindqvist', 'Rossi', 'Duarte', 'Foster'];
const CITIES = [
  { city: 'SoMa, San Francisco', lat: 37.7785, lng: -122.4056 },
  { city: 'Mission District', lat: 37.7599, lng: -122.4148 },
  { city: 'Nob Hill', lat: 37.7930, lng: -122.4161 },
  { city: 'Hayes Valley', lat: 37.7759, lng: -122.4245 },
  { city: 'Noe Valley', lat: 37.7502, lng: -122.4337 },
  { city: 'Marina District', lat: 37.8021, lng: -122.4368 },
  { city: 'Potrero Hill', lat: 37.7576, lng: -122.4008 },
  { city: 'Oakland Uptown', lat: 37.8100, lng: -122.2680 },
];
const STREETS = ['Folsom St', 'Valencia St', 'Bryant St', 'Haight St', 'Divisadero St', '24th St', 'Post St', 'Sutter St', 'Church St', 'Grand Ave'];

const HEADLINES: Record<string, string[]> = {
  cleaning: ['Deep-clean specialist, eco products only', 'Move-out cleans done right, first time'],
  plumbing: ['Licensed plumber — leaks, drains, installs', '24/7 emergency pipe repair'],
  electrical: ['Master electrician, panel & EV chargers', 'Lighting design and safe rewiring'],
  moving: ['Two-person crew with 16ft truck', 'Careful movers, blankets & straps included'],
  delivery: ['Same-day courier across the city', 'Large-item pickup and delivery'],
  beauty: ['Mobile stylist — cuts, color, blowouts', 'Bridal hair & makeup on location'],
  repair: ['Handyman for the 100 small things', 'Drywall, doors, tile and trim'],
  tutoring: ['Math & physics, grades 6–12', 'SAT prep with a 95% score-lift rate'],
  photography: ['Editorial portraits & events', 'Real-estate and interior photography'],
  petcare: ['Certified dog walker & sitter', 'Cat care, meds and playtime'],
  gardening: ['Garden design and seasonal upkeep', 'Hedges, lawns and irrigation'],
  painting: ['Interior painting, crisp lines', 'Cabinet refinishing specialist'],
  assembly: ['Flat-pack furniture in half the time', 'Mounts, shelves and IKEA rescue'],
  appliance: ['Washer, dryer and dishwasher installs', 'Appliance diagnostics and repair'],
  hvac: ['Mini-split installs and tune-ups', 'Furnace service and duct cleaning'],
  laundry: ['Wash, dry, fold with pickup', 'Delicates and dry-clean runs'],
  chef: ['Private dinners for 2–12 guests', 'Weekly meal-prep chef'],
  fitness: ['Strength coaching at your place', 'Mobility and post-injury training'],
  itsupport: ['Home network and Wi-Fi fixes', 'Mac & PC tune-ups, data recovery'],
  autodetail: ['Ceramic coating and interior detail', 'Mobile wash at your curb'],
};

const REVIEW_TEXT = [
  'Showed up early, worked fast, left the place spotless. Booking again.',
  'Great communication the whole way through — no surprises on price.',
  'Genuinely impressive craftsmanship. Fixed something two others could not.',
  'Friendly, professional and tidy. Exactly what the listing promised.',
  'Slightly late but messaged ahead, and the work itself was excellent.',
  'Fair quote, fast turnaround, and helpful advice for next time.',
  'Handled a tricky job calmly and explained every step.',
  'Second time booking. Consistent quality, always on time.',
];

const CHAT_LINES = [
  'Hi! I just accepted your request — happy to help.',
  'Could you send a photo of the area?',
  'Sure, one moment.',
  'Thanks, that helps. I can be there by 2pm.',
  'Perfect, the gate code is 4402.',
  'Got it. Bringing everything I need.',
  'On my way now, about 8 minutes out.',
  'Great, see you soon!',
  'All wrapped up — let me know if anything needs a touch-up.',
  'Looks fantastic, thank you so much!',
];

const REQ_TITLES: Record<string, string[]> = {
  cleaning: ['Deep clean 2-bed apartment', 'Post-renovation dust cleanup', 'Weekly tidy for a studio'],
  plumbing: ['Kitchen sink draining slowly', 'Leaking shower valve', 'Install new dishwasher line'],
  electrical: ['Install 3 ceiling fixtures', 'Outlet sparks when plugged in', 'Add EV charger in garage'],
  moving: ['Move 1-bed apartment across town', 'Move a piano to second floor', 'Load storage unit'],
  delivery: ['Pick up sofa from warehouse', 'Same-day document courier', 'Grocery run and drop-off'],
  beauty: ['Bridal hair for 4 people', 'Haircut at home Saturday', 'Makeup for a photo shoot'],
  repair: ['Patch and paint drywall hole', 'Fix sticking front door', 'Regrout bathroom tile'],
  tutoring: ['Algebra II tutoring twice weekly', 'SAT math intensive', 'Physics exam prep'],
  photography: ['Headshots for a small team', 'Apartment listing photos', 'Birthday party coverage'],
  petcare: ['Two dog walks daily this week', 'Cat sitting for 5 days', 'Puppy training session'],
  gardening: ['Trim hedges and haul clippings', 'Plant a raised vegetable bed', 'Lawn revival treatment'],
  painting: ['Paint living room and hallway', 'Refinish kitchen cabinets', 'Touch up rental before handover'],
  assembly: ['Assemble a wardrobe and bed', 'Mount 65-inch TV on brick', 'Build 4 office desks'],
  appliance: ['Install washer and dryer stack', 'Dishwasher not draining', 'Replace oven heating element'],
  hvac: ['Mini-split install for bedroom', 'Furnace making noise', 'AC annual service'],
  laundry: ['Wash and fold, 3 bags', 'Dry-clean run for suits', 'Weekly laundry pickup'],
  chef: ['Dinner party for 8 guests', 'Weekly meal prep, 5 dinners', 'Anniversary tasting menu'],
  fitness: ['Strength program, 3x weekly', 'Post-injury mobility work', 'Marathon prep coaching'],
  itsupport: ['Wi-Fi dead zones upstairs', 'Migrate data to new laptop', 'Set up home office network'],
  autodetail: ['Full interior detail on SUV', 'Ceramic coating for sedan', 'Pre-sale car cleanup'],
};

const DESCRIPTIONS = [
  'Job is straightforward but I would like someone experienced. Building has an elevator and street parking is usually available after 10am.',
  'Been putting this off for weeks — hoping to get it handled this week. Flexible on exact timing, just need it done properly.',
  'Please bring your own supplies. Happy to pay a bit more for someone with strong reviews and quick communication.',
  'There is a friendly dog at home. Access instructions will be shared in chat once the job is confirmed.',
  'Second attempt at this — a previous pro started and did not finish, so some prep work is already done.',
];

const now = Date.now();
const iso = (msAgo: number) => new Date(now - msAgo).toISOString();
const HOUR = 3600_000;
const DAY = 24 * HOUR;

// ── Seed generation ──────────────────────────────────────────────────────────
export const DEMO_ACCOUNTS = {
  customer: { email: 'customer@test.com', password: 'Demo123!' },
  provider: { email: 'provider@test.com', password: 'Demo123!' },
  admin: { email: 'admin@test.com', password: 'Demo123!' },
};

function makeName(i: number) {
  return `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`;
}

export const CUSTOMERS: User[] = Array.from({ length: 50 }, (_, i) => {
  const loc = CITIES[i % CITIES.length];
  const name = i === 0 ? 'Alex Morgan' : makeName(i + 3);
  return {
    id: `cus_${i + 1}`,
    role: 'customer' as Role,
    name,
    email: i === 0 ? DEMO_ACCOUNTS.customer.email : `${name.split(' ')[0].toLowerCase()}${i}@taskly.app`,
    phone: `+1 415 ${200 + i} ${1000 + i * 7}`,
    avatar: IMAGES.avatars[(i + 4) % IMAGES.avatars.length],
    city: loc.city,
    lat: loc.lat + (rnd() - 0.5) * 0.02,
    lng: loc.lng + (rnd() - 0.5) * 0.02,
    joined: iso(between(10, 600) * DAY),
    status: i === 37 ? 'suspended' : 'active',
  };
});

export const PROVIDERS: ProviderProfile[] = Array.from({ length: 100 }, (_, i) => {
  const loc = CITIES[(i * 3) % CITIES.length];
  const primary = CATEGORIES[i % CATEGORIES.length].id;
  const extra = CATEGORIES[(i * 5 + 3) % CATEGORIES.length].id;
  const name = i === 0 ? 'Sarah Chen' : makeName(i);
  const rating = parseFloat((3.6 + rnd() * 1.4).toFixed(2));
  const jobs = between(12, 480);
  const rate = Math.round(categoryById(primary).avgPrice * (0.5 + rnd() * 0.7));
  const badges: string[] = [];
  if (rating >= 4.8) badges.push('Top Rated');
  if (jobs > 250) badges.push('Elite Pro');
  if (rnd() > 0.6) badges.push('Fast Responder');
  return {
    id: `prv_${i + 1}`,
    userId: `usr_p${i + 1}`,
    name,
    avatar: IMAGES.avatars[i % IMAGES.avatars.length],
    headline: (HEADLINES[primary] ?? ['Trusted local professional'])[i % 2] ?? 'Trusted local professional',
    bio: `${name.split(' ')[0]} has been serving the Bay Area for ${between(2, 14)} years, with a focus on ${categoryById(primary).name.toLowerCase()}. Background-checked, insured, and known for tidy work and clear communication.`,
    services: primary === extra ? [primary] : [primary, extra],
    rating,
    reviewCount: Math.max(3, Math.round(jobs * (0.4 + rnd() * 0.4))),
    jobsCompleted: jobs,
    completionRate: parseFloat((0.82 + rnd() * 0.18).toFixed(3)),
    responseMins: between(2, 90),
    hourlyRate: rate,
    priceLow: Math.round(rate * 0.8),
    priceHigh: Math.round(rate * 2.1),
    distance: parseFloat((0.3 + rnd() * 12).toFixed(1)),
    verified: rnd() > 0.25,
    available: rnd() > 0.3,
    portfolio: [IMAGES.work[i % IMAGES.work.length], IMAGES.work[(i + 2) % IMAGES.work.length], IMAGES.work[(i + 4) % IMAGES.work.length]],
    city: loc.city,
    lat: loc.lat + (rnd() - 0.5) * 0.05,
    lng: loc.lng + (rnd() - 0.5) * 0.05,
    earningsMonth: between(800, 9400),
    badges,
    status: i === 12 || i === 44 ? 'pending' : i === 61 ? 'suspended' : 'active',
  };
});

// Demo provider account is prv_1 (Sarah Chen) — make her stats hero-worthy.
PROVIDERS[0] = {
  ...PROVIDERS[0],
  headline: 'Deep-clean specialist, eco products only',
  services: ['cleaning', 'laundry'],
  rating: 4.94,
  reviewCount: 312,
  jobsCompleted: 486,
  completionRate: 0.98,
  responseMins: 4,
  hourlyRate: 65,
  priceLow: 90,
  priceHigh: 260,
  distance: 1.2,
  verified: true,
  available: true,
  earningsMonth: 6480,
  badges: ['Top Rated', 'Elite Pro', 'Fast Responder'],
  status: 'active',
};

export const PROVIDER_USERS: User[] = PROVIDERS.map((p, i) => ({
  id: p.userId,
  role: 'provider' as Role,
  name: p.name,
  email: i === 0 ? DEMO_ACCOUNTS.provider.email : `${p.name.split(' ')[0].toLowerCase()}.pro${i}@taskly.app`,
  phone: `+1 628 ${300 + i} ${2000 + i * 3}`,
  avatar: p.avatar,
  city: p.city,
  lat: p.lat,
  lng: p.lng,
  joined: iso(between(20, 900) * DAY),
  status: p.status === 'suspended' ? 'suspended' : 'active',
}));

export const ADMIN_USER: User = {
  id: 'usr_admin',
  role: 'admin',
  name: 'Jordan Reyes',
  email: DEMO_ACCOUNTS.admin.email,
  phone: '+1 415 555 0100',
  avatar: IMAGES.avatars[2],
  city: 'SoMa, San Francisco',
  lat: 37.7785,
  lng: -122.4056,
  joined: iso(720 * DAY),
  status: 'active',
};

const ACTIVE_STATUSES: JobStatus[] = ['MATCHING', 'PROVIDER_SELECTED', 'PROVIDER_ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS', 'WORK_COMPLETED', 'PAYMENT_PENDING'];

function buildTimeline(status: JobStatus, createdMsAgo: number): { status: JobStatus; at: string }[] {
  const upto = statusIndex(status);
  const steps = LIFECYCLE.slice(0, upto + 1);
  return steps.map((s, i) => ({ status: s.status, at: iso(createdMsAgo - i * (createdMsAgo / (steps.length + 1))) }));
}

export const REQUESTS: ServiceRequest[] = Array.from({ length: 200 }, (_, i) => {
  const cust = CUSTOMERS[i % CUSTOMERS.length];
  const cat = CATEGORIES[(i * 3) % CATEGORIES.length].id;
  const completed = i % 10 > 2; // ~70% completed history
  const status: JobStatus = i % 37 === 5 ? 'CANCELLED' : completed ? 'COMPLETED' : ACTIVE_STATUSES[i % ACTIVE_STATUSES.length];
  const createdMsAgo = between(1, 120) * HOUR + (completed ? between(1, 90) * DAY : 0);
  const budget = Math.round(categoryById(cat).avgPrice * (0.7 + rnd() * 0.9));
  const provider = status === 'MATCHING' || status === 'REQUEST_CREATED' ? undefined : PROVIDERS[(i * 7) % PROVIDERS.length].id;
  const titles = REQ_TITLES[cat] ?? ['Service request'];
  return {
    id: `req_${i + 1}`,
    customerId: cust.id,
    customerName: cust.name,
    customerAvatar: cust.avatar,
    category: cat,
    title: titles[i % titles.length],
    description: DESCRIPTIONS[i % DESCRIPTIONS.length],
    photos: [IMAGES.work[i % IMAGES.work.length]],
    address: `${between(100, 2400)} ${STREETS[i % STREETS.length]}, ${cust.city}`,
    lat: cust.lat,
    lng: cust.lng,
    schedule: iso(-between(2, 200) * HOUR),
    scheduleLabel: pick(['ASAP', 'Today, 2:00 PM', 'Tomorrow, 9:00 AM', 'Sat, 11:00 AM']),
    budget,
    flexible: rnd() > 0.5,
    status,
    providerId: provider,
    quote: provider ? Math.round(budget * (0.85 + rnd() * 0.4)) : undefined,
    createdAt: iso(createdMsAgo),
    acceptedAt: provider ? iso(createdMsAgo - HOUR) : undefined,
    completedAt: status === 'COMPLETED' ? iso(createdMsAgo - 4 * HOUR) : undefined,
    timeline: buildTimeline(status === 'CANCELLED' ? 'MATCHING' : status, createdMsAgo),
    distance: parseFloat((0.4 + rnd() * 9).toFixed(1)),
  };
});

// Make the demo customer (cus_1) own a rich spread of requests
REQUESTS.forEach((r, i) => {
  if (i % 9 === 0) {
    r.customerId = CUSTOMERS[0].id;
    r.customerName = CUSTOMERS[0].name;
    r.customerAvatar = CUSTOMERS[0].avatar;
  }
  // Give demo provider (prv_1) a healthy book of business
  if (i % 11 === 0 && r.providerId) r.providerId = PROVIDERS[0].id;
});

export const REVIEWS: Review[] = Array.from({ length: 500 }, (_, i) => {
  const req = REQUESTS[i % REQUESTS.length];
  const provider = req.providerId ?? PROVIDERS[i % PROVIDERS.length].id;
  const rating = between(3, 5);
  return {
    id: `rev_${i + 1}`,
    requestId: req.id,
    customerId: req.customerId,
    customerName: req.customerName,
    providerId: provider,
    rating,
    quality: Math.min(5, rating + (rnd() > 0.7 ? 0 : 0)),
    communication: Math.max(3, Math.min(5, rating + (rnd() > 0.5 ? 0 : -1))),
    reliability: Math.max(3, Math.min(5, rating)),
    comment: REVIEW_TEXT[i % REVIEW_TEXT.length],
    createdAt: iso(between(1, 200) * DAY),
    flagged: i % 97 === 0,
  };
});

export const CONVERSATIONS: Conversation[] = Array.from({ length: 40 }, (_, i) => {
  const req = REQUESTS.filter((r) => r.providerId)[i % 60] ?? REQUESTS[0];
  return {
    id: `cnv_${i + 1}`,
    customerId: req.customerId,
    providerId: req.providerId!,
    requestId: req.id,
    updatedAt: iso(between(1, 72) * HOUR),
  };
});

// Ensure the demo customer + demo provider share a live conversation
CONVERSATIONS[0] = { ...CONVERSATIONS[0], customerId: CUSTOMERS[0].id, providerId: PROVIDERS[0].id, updatedAt: iso(HOUR) };

export const MESSAGES: Message[] = CONVERSATIONS.flatMap((c, ci) =>
  Array.from({ length: 25 }, (_, mi) => {
    const fromProvider = mi % 2 === 0;
    return {
      id: `msg_${ci}_${mi}`,
      conversationId: c.id,
      senderId: fromProvider ? c.providerId : c.customerId,
      body: CHAT_LINES[mi % CHAT_LINES.length],
      image: mi === 5 ? IMAGES.work[ci % IMAGES.work.length] : undefined,
      createdAt: iso((25 - mi) * 22 * 60_000 + ci * HOUR),
      read: !(ci === 0 && mi > 22),
    };
  })
);

export const PAYMENTS: Payment[] = REQUESTS.filter((r) => r.status === 'COMPLETED' || r.status === 'PAYMENT_PENDING').map((r, i) => {
  const amount = r.quote ?? r.budget;
  return {
    id: `pay_${i + 1}`,
    requestId: r.id,
    customerId: r.customerId,
    providerId: r.providerId ?? PROVIDERS[i % PROVIDERS.length].id,
    amount,
    fee: parseFloat((amount * 0.12).toFixed(2)),
    status: r.status === 'COMPLETED' ? (i % 41 === 0 ? 'refunded' : 'completed') : 'pending',
    method: 'Demo Card •••• 4242',
    createdAt: r.completedAt ?? r.createdAt,
  };
});

export const NOTIFICATIONS: Notification[] = [
  { id: 'ntf_1', audience: 'customer', title: '5 pros matched', body: 'We scored 5 professionals for “Deep clean 2-bed apartment”.', kind: 'match', createdAt: iso(35 * 60_000), read: false },
  { id: 'ntf_2', audience: 'customer', title: 'Quote received', body: 'Sarah Chen sent a quote of $148 for your cleaning request.', kind: 'quote', createdAt: iso(2 * HOUR), read: false },
  { id: 'ntf_3', audience: 'customer', title: 'Your pro is arriving', body: 'Marcus Rivera is 4 minutes away.', kind: 'status', createdAt: iso(5 * HOUR), read: true },
  { id: 'ntf_4', audience: 'customer', title: 'Payment complete', body: '$120.00 paid to Elena Novak. Receipt saved.', kind: 'payment', createdAt: iso(2 * DAY), read: true },
  { id: 'ntf_5', audience: 'provider', title: 'New nearby request', body: 'Apartment cleaning • 2.4 mi • est. $120 — respond within 15 min.', kind: 'match', createdAt: iso(12 * 60_000), read: false },
  { id: 'ntf_6', audience: 'provider', title: 'New message', body: 'Alex Morgan: “Perfect, the gate code is 4402.”', kind: 'message', createdAt: iso(48 * 60_000), read: false },
  { id: 'ntf_7', audience: 'provider', title: 'Review received', body: 'You earned a 5-star review — 4.94 lifetime average.', kind: 'review', createdAt: iso(DAY), read: true },
  { id: 'ntf_8', audience: 'admin', title: 'Provider awaiting verification', body: '2 provider applications need document review.', kind: 'system', createdAt: iso(3 * HOUR), read: false },
  { id: 'ntf_9', audience: 'admin', title: 'Dispute opened', body: 'Request req_84 flagged by customer — refund requested.', kind: 'system', createdAt: iso(9 * HOUR), read: false },
];

// ── Matching engine ──────────────────────────────────────────────────────────
export const MATCH_WEIGHTS = { distance: 0.3, rating: 0.25, availability: 0.2, price: 0.15, experience: 0.1 };

export function scoreProvider(p: ProviderProfile, req: { category: string; budget: number }) {
  const distanceScore = Math.max(0, 1 - p.distance / 15);
  const ratingScore = Math.max(0, (p.rating - 3) / 2);
  const availabilityScore = (p.available ? 0.7 : 0.25) + Math.max(0, 0.3 * (1 - p.responseMins / 90));
  const priceScore = Math.max(0, Math.min(1, 1 - Math.abs(p.hourlyRate * 1.6 - req.budget) / Math.max(60, req.budget)));
  const experienceScore = Math.min(1, p.jobsCompleted / 400) * 0.6 + p.completionRate * 0.4;
  const score =
    distanceScore * MATCH_WEIGHTS.distance +
    ratingScore * MATCH_WEIGHTS.rating +
    Math.min(1, availabilityScore) * MATCH_WEIGHTS.availability +
    priceScore * MATCH_WEIGHTS.price +
    experienceScore * MATCH_WEIGHTS.experience;
  return {
    score: parseFloat((score * 100).toFixed(1)),
    breakdown: {
      distance: Math.round(distanceScore * 100),
      rating: Math.round(ratingScore * 100),
      availability: Math.round(Math.min(1, availabilityScore) * 100),
      price: Math.round(priceScore * 100),
      experience: Math.round(experienceScore * 100),
    },
  };
}

export function matchProviders(req: { category: string; budget: number }, providers: ProviderProfile[], limit = 5): MatchResult[] {
  return providers
    .filter((p) => p.status === 'active' && p.services.includes(req.category))
    .map((p) => {
      const { score, breakdown } = scoreProvider(p, req);
      return {
        providerId: p.id,
        score,
        breakdown,
        quote: Math.round((req.budget * 0.85 + p.hourlyRate * 0.6) / 5) * 5,
        eta: Math.max(4, Math.round(p.distance * 3 + 5)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// ── Helpers used across the app ──────────────────────────────────────────────
export const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

export const timeAgo = (isoStr: string) => {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.round(days / 30)}mo ago`;
};

export const clockTime = (isoStr: string) =>
  new Date(isoStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export const dateLabel = (isoStr: string) =>
  new Date(isoStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// ── Admin analytics series (deterministic) ───────────────────────────────────
export const ANALYTICS = {
  volume: Array.from({ length: 12 }, (_, i) => ({
    month: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i],
    requests: 180 + i * 34 + Math.round(rnd() * 40),
    completed: 140 + i * 29 + Math.round(rnd() * 30),
    revenue: 9200 + i * 2400 + Math.round(rnd() * 1200),
  })),
  categoryMix: CATEGORIES.filter((c) => c.featured).map((c, i) => ({
    name: c.name,
    value: 40 + Math.round(rnd() * 120) + (i < 3 ? 60 : 0),
  })),
  satisfaction: Array.from({ length: 8 }, (_, i) => ({
    week: `W${i + 1}`,
    csat: parseFloat((4.2 + rnd() * 0.7).toFixed(2)),
    completionMins: Math.round(95 + rnd() * 60),
  })),
};
