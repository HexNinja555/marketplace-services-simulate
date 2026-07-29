import { supabase } from '@/lib/supabase';
import {
  ADMIN_USER,
  CONVERSATIONS,
  CUSTOMERS,
  Conversation,
  MESSAGES,
  MatchResult,
  Message,
  NOTIFICATIONS,
  Notification,
  PAYMENTS,
  PROVIDERS,
  PROVIDER_USERS,
  Payment,
  ProviderProfile,
  REQUESTS,
  REVIEWS,
  Review,
  Role,
  ServiceRequest,
  User,
} from '@/data/taskly';

/* ────────────────────────────────────────────────────────────────────────────
   Row ⇄ domain mappers. Database columns are snake_case, the app is camelCase.
   These are the ONLY place the two shapes are translated.
   ────────────────────────────────────────────────────────────────────────── */

type Row = Record<string, any>;

/**
 * The REST layer expects jsonb columns to be sent as JSON *strings* and may
 * return them either parsed or as strings — these two helpers normalise both.
 */
const jsonIn = (value: unknown): string | null => (value === undefined || value === null ? null : JSON.stringify(value));

const jsonOut = <T,>(value: unknown, fallback: T): T => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
};


export const toUser = (r: Row): User => ({
  id: r.id,
  role: r.role as Role,
  name: r.name ?? '',
  email: r.email ?? '',
  phone: r.phone ?? '',
  avatar: r.avatar ?? '',
  city: r.city ?? '',
  lat: Number(r.lat ?? 0),
  lng: Number(r.lng ?? 0),
  joined: r.joined ?? new Date().toISOString(),
  status: (r.status ?? 'active') as User['status'],
});

export const userRow = (u: User): Row => ({
  id: u.id,
  role: u.role,
  name: u.name,
  email: u.email,
  phone: u.phone,
  avatar: u.avatar,
  city: u.city,
  lat: u.lat,
  lng: u.lng,
  joined: u.joined,
  status: u.status,
});

export const toProvider = (r: Row): ProviderProfile => ({
  id: r.id,
  userId: r.user_id ?? '',
  name: r.name ?? '',
  avatar: r.avatar ?? '',
  headline: r.headline ?? '',
  bio: r.bio ?? '',
  services: jsonOut<string[]>(r.services, []),

  rating: Number(r.rating ?? 0),
  reviewCount: Number(r.review_count ?? 0),
  jobsCompleted: Number(r.jobs_completed ?? 0),
  completionRate: Number(r.completion_rate ?? 0),
  responseMins: Number(r.response_mins ?? 0),
  hourlyRate: Number(r.hourly_rate ?? 0),
  priceLow: Number(r.price_low ?? 0),
  priceHigh: Number(r.price_high ?? 0),
  distance: Number(r.distance ?? 0),
  verified: !!r.verified,
  available: !!r.available,
  portfolio: jsonOut<string[]>(r.portfolio, []),
  city: r.city ?? '',
  lat: Number(r.lat ?? 0),
  lng: Number(r.lng ?? 0),
  earningsMonth: Number(r.earnings_month ?? 0),
  badges: jsonOut<string[]>(r.badges, []),
  status: (r.status ?? 'active') as ProviderProfile['status'],
});

export const providerRow = (p: ProviderProfile): Row => ({
  id: p.id,
  user_id: p.userId,
  name: p.name,
  avatar: p.avatar,
  headline: p.headline,
  bio: p.bio,
  services: jsonIn(p.services),
  rating: p.rating,
  review_count: p.reviewCount,
  jobs_completed: p.jobsCompleted,
  completion_rate: p.completionRate,
  response_mins: p.responseMins,
  hourly_rate: p.hourlyRate,
  price_low: p.priceLow,
  price_high: p.priceHigh,
  distance: p.distance,
  verified: p.verified,
  available: p.available,
  portfolio: jsonIn(p.portfolio),
  city: p.city,
  lat: p.lat,
  lng: p.lng,
  earnings_month: p.earningsMonth,
  badges: jsonIn(p.badges),
  status: p.status,
});


export const toRequest = (r: Row): ServiceRequest => ({
  id: r.id,
  customerId: r.customer_id ?? '',
  customerName: r.customer_name ?? '',
  customerAvatar: r.customer_avatar ?? '',
  category: r.category ?? '',
  title: r.title ?? '',
  description: r.description ?? '',
  photos: jsonOut<string[]>(r.photos, []),
  address: r.address ?? '',
  lat: Number(r.lat ?? 0),
  lng: Number(r.lng ?? 0),
  schedule: r.schedule ?? '',
  scheduleLabel: r.schedule_label ?? '',
  budget: Number(r.budget ?? 0),
  flexible: !!r.flexible,
  status: r.status,
  providerId: r.provider_id ?? undefined,
  quote: r.quote === null || r.quote === undefined ? undefined : Number(r.quote),
  createdAt: r.created_at ?? new Date().toISOString(),
  acceptedAt: r.accepted_at ?? undefined,
  completedAt: r.completed_at ?? undefined,
  paymentId: r.payment_id ?? undefined,
  reviewId: r.review_id ?? undefined,
  timeline: jsonOut<ServiceRequest['timeline']>(r.timeline, []),
  distance: Number(r.distance ?? 0),
  matches: jsonOut<ServiceRequest['matches']>(r.matches, undefined),
});

export const requestRow = (r: ServiceRequest): Row => ({
  id: r.id,
  customer_id: r.customerId,
  customer_name: r.customerName,
  customer_avatar: r.customerAvatar,
  category: r.category,
  title: r.title,
  description: r.description,
  photos: jsonIn(r.photos),
  address: r.address,
  lat: r.lat,
  lng: r.lng,
  schedule: r.schedule,
  schedule_label: r.scheduleLabel,
  budget: r.budget,
  flexible: r.flexible,
  status: r.status,
  provider_id: r.providerId ?? null,
  quote: r.quote ?? null,
  created_at: r.createdAt,
  accepted_at: r.acceptedAt ?? null,
  completed_at: r.completedAt ?? null,
  payment_id: r.paymentId ?? null,
  review_id: r.reviewId ?? null,
  timeline: jsonIn(r.timeline),
  distance: r.distance,
  matches: jsonIn(r.matches),
});


export const toConversation = (r: Row): Conversation => ({
  id: r.id,
  customerId: r.customer_id ?? '',
  providerId: r.provider_id ?? '',
  requestId: r.request_id ?? undefined,
  updatedAt: r.updated_at ?? new Date().toISOString(),
});

export const conversationRow = (c: Conversation): Row => ({
  id: c.id,
  customer_id: c.customerId,
  provider_id: c.providerId,
  request_id: c.requestId ?? null,
  updated_at: c.updatedAt,
});

export const toMessage = (r: Row): Message => ({
  id: r.id,
  conversationId: r.conversation_id ?? '',
  senderId: r.sender_id ?? '',
  body: r.body ?? '',
  image: r.image ?? undefined,
  createdAt: r.created_at ?? new Date().toISOString(),
  read: !!r.read,
});

export const messageRow = (m: Message): Row => ({
  id: m.id,
  conversation_id: m.conversationId,
  sender_id: m.senderId,
  body: m.body,
  image: m.image ?? null,
  created_at: m.createdAt,
  read: m.read,
});

export const toPayment = (r: Row): Payment => ({
  id: r.id,
  requestId: r.request_id ?? '',
  customerId: r.customer_id ?? '',
  providerId: r.provider_id ?? '',
  amount: Number(r.amount ?? 0),
  fee: Number(r.fee ?? 0),
  status: r.status,
  method: r.method ?? 'Demo Card •••• 4242',
  createdAt: r.created_at ?? new Date().toISOString(),
});

export const paymentRow = (p: Payment): Row => ({
  id: p.id,
  request_id: p.requestId,
  customer_id: p.customerId,
  provider_id: p.providerId,
  amount: p.amount,
  fee: p.fee,
  status: p.status,
  method: p.method,
  created_at: p.createdAt,
});

export const toReview = (r: Row): Review => ({
  id: r.id,
  requestId: r.request_id ?? '',
  customerId: r.customer_id ?? '',
  customerName: r.customer_name ?? '',
  providerId: r.provider_id ?? '',
  rating: Number(r.rating ?? 5),
  quality: Number(r.quality ?? 5),
  communication: Number(r.communication ?? 5),
  reliability: Number(r.reliability ?? 5),
  comment: r.comment ?? '',
  createdAt: r.created_at ?? new Date().toISOString(),
  flagged: !!r.flagged,
});

export const reviewRow = (r: Review): Row => ({
  id: r.id,
  request_id: r.requestId,
  customer_id: r.customerId,
  customer_name: r.customerName,
  provider_id: r.providerId,
  rating: r.rating,
  quality: r.quality,
  communication: r.communication,
  reliability: r.reliability,
  comment: r.comment,
  created_at: r.createdAt,
  flagged: r.flagged ?? false,
});

export const toNotification = (r: Row): Notification => ({
  id: r.id,
  audience: r.audience as Role,
  title: r.title ?? '',
  body: r.body ?? '',
  kind: r.kind,
  createdAt: r.created_at ?? new Date().toISOString(),
  read: !!r.read,
});

export const notificationRow = (n: Notification): Row => ({
  id: n.id,
  audience: n.audience,
  title: n.title,
  body: n.body,
  kind: n.kind,
  created_at: n.createdAt,
  read: n.read,
});

export const matchRows = (requestId: string, matches: MatchResult[]): Row[] =>
  matches.map((m) => ({
    id: `${requestId}:${m.providerId}`,
    request_id: requestId,
    provider_id: m.providerId,
    score: m.score,
    breakdown: jsonIn(m.breakdown),
    quote: m.quote,
    eta: m.eta,
    created_at: new Date().toISOString(),
  }));


export const jobRow = (r: ServiceRequest): Row => ({
  request_id: r.id,
  provider_id: r.providerId ?? '',
  status: r.status,
  started_at: r.acceptedAt ?? null,
  completed_at: r.completedAt ?? null,
});

/* ────────────────────────────────────────────────────────────────────────────
   Seeding — the demo dataset in src/data/taskly.ts is pushed to the database
   through the taskly-seed edge function the first time the app boots.
   ────────────────────────────────────────────────────────────────────────── */

const CHUNK = 200;

const chunked = <T,>(rows: T[]): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += CHUNK) out.push(rows.slice(i, i + CHUNK));
  return out;
};

async function seedTable(table: string, rows: Row[]) {
  for (const part of chunked(rows)) {
    const { error } = await supabase.functions.invoke('taskly-seed', {
      body: { action: 'seed', table, rows: part },
    });
    if (error) throw error;
  }
}

export async function seedIfEmpty(): Promise<void> {
  const { data, error } = await supabase.functions.invoke('taskly-seed', { body: { action: 'status' } });
  if (error) throw error;
  if (data?.seeded) return;

  const allUsers: Row[] = [...CUSTOMERS, ...PROVIDER_USERS, ADMIN_USER].map(userRow);
  await seedTable('users', allUsers);
  await seedTable('provider_profiles', PROVIDERS.map(providerRow));
  await seedTable('service_requests', REQUESTS.map(requestRow));
  await seedTable('jobs', REQUESTS.filter((r) => r.providerId).map(jobRow));
  await seedTable('conversations', CONVERSATIONS.map(conversationRow));
  await seedTable('messages', MESSAGES.map(messageRow));
  await seedTable('payments', PAYMENTS.map(paymentRow));
  await seedTable('reviews', REVIEWS.map(reviewRow));
  await seedTable('notifications', NOTIFICATIONS.map(notificationRow));
  await seedTable(
    'favorites',
    ['prv_1', 'prv_4', 'prv_9'].map((pid) => ({
      id: `cus_1:${pid}`,
      user_id: 'cus_1',
      provider_id: pid,
      created_at: new Date().toISOString(),
    }))
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Reads
   ────────────────────────────────────────────────────────────────────────── */

export type Snapshot = {
  customers: User[];
  providerUsers: User[];
  providers: ProviderProfile[];
  requests: ServiceRequest[];
  reviews: Review[];
  payments: Payment[];
  notifications: Notification[];
  conversations: Conversation[];
  messages: Message[];
  favorites: string[];
};

export async function loadSnapshot(favoritesUserId = 'cus_1'): Promise<Snapshot> {
  const [users, providers, requests, reviews, payments, notifications, conversations, messages, favorites] =
    await Promise.all([
      supabase.from('users').select('*').limit(400),
      supabase.from('provider_profiles').select('*').limit(300),
      supabase.from('service_requests').select('*').order('created_at', { ascending: false }).limit(400),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(600),
      supabase.from('payments').select('*').order('created_at', { ascending: false }).limit(400),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('conversations').select('*').order('updated_at', { ascending: false }).limit(200),
      supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(1500),
      supabase.from('favorites').select('*').eq('user_id', favoritesUserId).limit(200),
    ]);

  const userRows = (users.data ?? []).map(toUser);
  return {
    customers: userRows.filter((u) => u.role === 'customer'),
    providerUsers: userRows.filter((u) => u.role === 'provider'),
    providers: (providers.data ?? []).map(toProvider),
    requests: (requests.data ?? []).map(toRequest),
    reviews: (reviews.data ?? []).map(toReview),
    payments: (payments.data ?? []).map(toPayment),
    notifications: (notifications.data ?? []).map(toNotification),
    conversations: (conversations.data ?? []).map(toConversation),
    messages: (messages.data ?? []).map(toMessage),
    favorites: (favorites.data ?? []).map((f: Row) => f.provider_id as string),
  };
}

export async function fetchRequests(): Promise<ServiceRequest[]> {
  const { data } = await supabase.from('service_requests').select('*').order('created_at', { ascending: false }).limit(400);
  return (data ?? []).map(toRequest);
}

export async function fetchMessages(): Promise<Message[]> {
  const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(1500);
  return (data ?? []).map(toMessage);
}

/* ────────────────────────────────────────────────────────────────────────────
   Writes — fire and forget; the UI already updated optimistically.
   ────────────────────────────────────────────────────────────────────────── */

const swallow = (label: string) => (err: unknown) => console.warn(`[taskly-db] ${label}`, err);

export const saveRequest = (r: ServiceRequest) => {
  supabase.from('service_requests').upsert(requestRow(r)).then(undefined, swallow('saveRequest'));
  if (r.providerId) supabase.from('jobs').upsert(jobRow(r)).then(undefined, swallow('saveJob'));
};

export const saveMatches = (requestId: string, matches: MatchResult[]) => {
  supabase.from('matches').upsert(matchRows(requestId, matches)).then(undefined, swallow('saveMatches'));
};

export const saveMessage = (m: Message) =>
  supabase.from('messages').upsert(messageRow(m)).then(undefined, swallow('saveMessage'));

export const saveConversation = (c: Conversation) =>
  supabase.from('conversations').upsert(conversationRow(c)).then(undefined, swallow('saveConversation'));

export const markMessagesRead = (conversationId: string) =>
  supabase.from('messages').update({ read: true }).eq('conversation_id', conversationId).then(undefined, swallow('markMessagesRead'));

export const savePayment = (p: Payment) =>
  supabase.from('payments').upsert(paymentRow(p)).then(undefined, swallow('savePayment'));

export const updatePaymentStatus = (id: string, status: Payment['status']) =>
  supabase.from('payments').update({ status }).eq('id', id).then(undefined, swallow('updatePaymentStatus'));

export const saveReview = (r: Review) =>
  supabase.from('reviews').upsert(reviewRow(r)).then(undefined, swallow('saveReview'));

export const setReviewFlag = (id: string, flagged: boolean) =>
  supabase.from('reviews').update({ flagged }).eq('id', id).then(undefined, swallow('setReviewFlag'));

export const saveProvider = (p: ProviderProfile) =>
  supabase.from('provider_profiles').upsert(providerRow(p)).then(undefined, swallow('saveProvider'));

export const saveUser = (u: User) =>
  supabase.from('users').upsert(userRow(u)).then(undefined, swallow('saveUser'));

export const setUserStatus = (id: string, status: User['status']) =>
  supabase.from('users').update({ status }).eq('id', id).then(undefined, swallow('setUserStatus'));

export const setProviderStatus = (id: string, patch: Row) =>
  supabase.from('provider_profiles').update(patch).eq('id', id).then(undefined, swallow('setProviderStatus'));

export const saveNotification = (n: Notification) =>
  supabase.from('notifications').upsert(notificationRow(n)).then(undefined, swallow('saveNotification'));

export const setNotificationRead = (id: string) =>
  supabase.from('notifications').update({ read: true }).eq('id', id).then(undefined, swallow('setNotificationRead'));

export const setAllNotificationsRead = (audience: Role) =>
  supabase.from('notifications').update({ read: true }).eq('audience', audience).then(undefined, swallow('setAllNotificationsRead'));

export const addFavorite = (userId: string, providerId: string) =>
  supabase
    .from('favorites')
    .upsert({ id: `${userId}:${providerId}`, user_id: userId, provider_id: providerId, created_at: new Date().toISOString() })
    .then(undefined, swallow('addFavorite'));

export const removeFavorite = (userId: string, providerId: string) =>
  supabase.from('favorites').delete().eq('id', `${userId}:${providerId}`).then(undefined, swallow('removeFavorite'));
