import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ADMIN_USER,
  CONVERSATIONS,
  CUSTOMERS,
  Conversation,
  DEMO_ACCOUNTS,
  JobStatus,
  LIFECYCLE,
  MESSAGES,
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
  matchProviders,
  statusIndex,
} from '@/data/taskly';
import * as db from '@/lib/tasklyDb';
import { supabase } from '@/lib/supabase';

// ── Payment abstraction (mock implementation, Stripe-ready interface) ────────
export interface PaymentProviderApi {
  createPayment(input: { requestId: string; amount: number; customerId: string; providerId: string }): Promise<Payment>;
  confirmPayment(id: string): Promise<Payment>;
  refundPayment(id: string): Promise<Payment>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type Session = { role: Role; userId: string; name: string; avatar: string; email: string };

type Store = {
  // session
  session: Session | null;
  signIn: (email: string, password: string) => { ok: boolean; error?: string };
  signInAs: (role: Role) => void;
  signUp: (input: { name: string; email: string; phone?: string; role: Role; smsOptIn: boolean }) => Promise<void>;
  signOut: () => void;
  needsOnboarding: boolean;
  completeOnboarding: () => void;
  // data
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
  online: boolean;
  syncing: boolean;
  dbReady: boolean;
  refresh: () => Promise<void>;
  // customer actions
  createRequest: (input: Omit<ServiceRequest, 'id' | 'status' | 'createdAt' | 'timeline' | 'distance' | 'customerId' | 'customerName' | 'customerAvatar'>) => string;
  runMatching: (requestId: string) => Promise<void>;
  selectProvider: (requestId: string, providerId: string, quote: number) => void;
  advanceStatus: (requestId: string, status?: JobStatus) => void;
  cancelRequest: (requestId: string) => void;
  toggleFavorite: (providerId: string) => void;
  submitReview: (input: Omit<Review, 'id' | 'createdAt' | 'customerId' | 'customerName'>) => void;
  // provider actions
  acceptRequest: (requestId: string, providerId: string, quote: number) => void;
  rejectRequest: (requestId: string) => void;
  setAvailability: (providerId: string, available: boolean) => void;
  // messaging
  ensureConversation: (customerId: string, providerId: string, requestId?: string) => string;
  sendMessage: (conversationId: string, body: string, image?: string) => void;
  markConversationRead: (conversationId: string) => void;
  // notifications
  pushNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllRead: (audience: Role) => void;
  // admin
  suspendUser: (id: string) => void;
  verifyProvider: (id: string) => void;
  refund: (paymentId: string) => Promise<void>;
  resolveReview: (reviewId: string) => void;
  // payments
  paymentApi: PaymentProviderApi;
};

const StoreCtx = createContext<Store | null>(null);

export const useTaskly = () => {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useTaskly must be used inside TasklyProvider');
  return ctx;
};

let seq = 1000;
const nextId = (p: string) => `${p}_${Date.now().toString(36)}_${++seq}`;

/** Merge database rows with any local rows that have not synced yet (by id). */
function mergeById<T extends { id: string }>(remote: T[], local: T[]): T[] {
  const ids = new Set(remote.map((r) => r.id));
  const extras = local.filter((l) => !ids.has(l.id));
  return [...remote, ...extras];
}

export const TasklyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [customers, setCustomers] = useState<User[]>(CUSTOMERS);
  const [providerUsers, setProviderUsers] = useState<User[]>(PROVIDER_USERS);
  const [providers, setProviders] = useState<ProviderProfile[]>(PROVIDERS);
  const [requests, setRequests] = useState<ServiceRequest[]>(REQUESTS);
  const [reviews, setReviews] = useState<Review[]>(REVIEWS);
  const [payments, setPayments] = useState<Payment[]>(PAYMENTS);
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);
  const [messages, setMessages] = useState<Message[]>(MESSAGES);
  const [favorites, setFavorites] = useState<string[]>(['prv_1', 'prv_4', 'prv_9']);
  const [online, setOnline] = useState<boolean>(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [syncing, setSyncing] = useState(true);
  const [dbReady, setDbReady] = useState(false);
  const completeOnboarding = useCallback(() => setNeedsOnboarding(false), []);
  const favoritesOwner = useRef<string>('cus_1');

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  // ── Hydrate from the database (seeding it first if this is a cold start) ──
  const hydrate = useCallback(async () => {
    const snap = await db.loadSnapshot(favoritesOwner.current);
    if (snap.providers.length) {
      setCustomers(snap.customers);
      setProviderUsers(snap.providerUsers);
      setProviders(snap.providers);
      setReviews(snap.reviews);
      setPayments(snap.payments);
      setNotifications(snap.notifications);
      setConversations(snap.conversations);
      setFavorites(snap.favorites);
      setRequests(snap.requests);

      setMessages(snap.messages);
      setDbReady(true);
    }
  }, []);

  const refresh = useCallback(async () => {
    setSyncing(true);
    try {
      await hydrate();
    } catch (err) {
      console.warn('[taskly] refresh failed', err);
    } finally {
      setSyncing(false);
    }
  }, [hydrate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await db.seedIfEmpty();
        if (!cancelled) await hydrate();
      } catch (err) {
        console.warn('[taskly] database unavailable, running on local seed data', err);
      } finally {
        if (!cancelled) setSyncing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrate]);

  // ── Realtime: live requests + messages (with a polling fallback) ──────────
  useEffect(() => {
    if (!dbReady) return;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel('taskly-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests' }, async () => {
          setRequests(await db.fetchRequests());
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async () => {
          setMessages(await db.fetchMessages());
        })
        .subscribe();
    } catch (err) {
      console.warn('[taskly] realtime unavailable, using polling', err);
    }

    const poll = window.setInterval(async () => {
      if (document.hidden || !navigator.onLine) return;
      try {
        const [remoteRequests, remoteMessages] = await Promise.all([db.fetchRequests(), db.fetchMessages()]);
        setRequests((local) => mergeById(remoteRequests, local));
        setMessages((local) => mergeById(remoteMessages, local));
      } catch {
        /* offline — keep cached state */
      }
    }, 15000);

    return () => {
      window.clearInterval(poll);
      if (channel) supabase.removeChannel(channel);
    };
  }, [dbReady]);

  // ── session ───────────────────────────────────────────────────────────────
  const sessionFor = useCallback((role: Role): Session => {
    if (role === 'admin') return { role, userId: ADMIN_USER.id, name: ADMIN_USER.name, avatar: ADMIN_USER.avatar, email: ADMIN_USER.email };
    if (role === 'provider') {
      const p = providers.find((x) => x.id === 'prv_1') ?? providers[0];
      return { role, userId: p.id, name: p.name, avatar: p.avatar, email: DEMO_ACCOUNTS.provider.email };
    }
    const c = customers.find((x) => x.id === 'cus_1') ?? customers[0];
    return { role, userId: c.id, name: c.name, avatar: c.avatar, email: DEMO_ACCOUNTS.customer.email };
  }, [customers, providers]);

  const loadFavoritesFor = useCallback(async (userId: string) => {
    favoritesOwner.current = userId;
    try {
      const { data } = await supabase.from('favorites').select('provider_id').eq('user_id', userId).limit(200);
      setFavorites((data ?? []).map((f: { provider_id: string }) => f.provider_id));
    } catch {
      /* keep current favorites */
    }
  }, []);

  const signInAs = useCallback((role: Role) => {
    const s = sessionFor(role);
    setNeedsOnboarding(false);
    setSession(s);
    void loadFavoritesFor(s.userId);
    toast.success(`Signed in as ${s.name}`, { description: `${role.charAt(0).toUpperCase() + role.slice(1)} workspace · data persisted` });
  }, [loadFavoritesFor, sessionFor]);

  const signIn = useCallback((email: string, password: string) => {
    const e = email.trim().toLowerCase();
    const match = (Object.entries(DEMO_ACCOUNTS) as [Role, { email: string; password: string }][]).find(([, v]) => v.email === e);
    if (!match) return { ok: false, error: 'No account found. Try one of the demo accounts below.' };
    if (password !== match[1].password) return { ok: false, error: 'Incorrect password. Demo password is Demo123!' };
    signInAs(match[0]);
    return { ok: true };
  }, [signInAs]);

  const signUp = useCallback(async (input: { name: string; email: string; phone?: string; role: Role; smsOptIn: boolean }) => {
    try {
      await fetch('https://famous.ai/api/crm/6a6948badcb331cec32a8d19/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: input.email,
          name: input.name || undefined,
          phone: input.phone || undefined,
          sms_opt_in: input.smsOptIn === true,
          source: 'signup',
          tags: ['taskly', input.role === 'provider' ? 'provider-waitlist' : 'customer-signup'],
        }),
      });
    } catch {
      /* simulator continues offline */
    }

    if (input.role === 'provider') {
      const id = nextId('prv');
      const base = providers.find((x) => x.id === 'prv_1') ?? providers[0];
      const profile: ProviderProfile = {
        ...base,
        id,
        userId: nextId('usr'),
        name: input.name || 'New Pro',
        headline: 'New on Taskly — building a reputation',
        rating: 0,
        reviewCount: 0,
        jobsCompleted: 0,
        earningsMonth: 0,
        badges: ['New'],
        verified: false,
        status: 'pending',
      };
      setProviders((prev) => [profile, ...prev]);
      db.saveProvider(profile);
      const account: User = {
        id: profile.userId,
        role: 'provider',
        name: profile.name,
        email: input.email,
        phone: input.phone ?? '',
        avatar: profile.avatar,
        city: profile.city,
        lat: profile.lat,
        lng: profile.lng,
        joined: new Date().toISOString(),
        status: 'active',
      };
      setProviderUsers((prev) => [account, ...prev]);
      db.saveUser(account);
      setSession({ role: 'provider', userId: id, name: profile.name, avatar: profile.avatar, email: input.email });
      favoritesOwner.current = id;
    } else {
      const id = nextId('cus');
      const base = customers.find((x) => x.id === 'cus_1') ?? customers[0];
      const account: User = {
        ...base,
        id,
        role: 'customer',
        name: input.name || 'New Customer',
        email: input.email,
        phone: input.phone ?? base.phone,
        joined: new Date().toISOString(),
        status: 'active',
      };
      setCustomers((prev) => [account, ...prev]);
      db.saveUser(account);
      setSession({ role: 'customer', userId: id, name: account.name, avatar: account.avatar, email: input.email });
      favoritesOwner.current = id;
    }
    setFavorites([]);
    setNeedsOnboarding(true);
    toast.success('Account created', { description: 'Saved to the database — it will still be here after a reload.' });
  }, [customers, providers]);

  const signOut = useCallback(() => {
    setSession(null);
    toast('Signed out of the simulator');
  }, []);

  // ── notifications ─────────────────────────────────────────────────────────
  const pushNotification = useCallback((n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const notif: Notification = { ...n, id: nextId('ntf'), createdAt: new Date().toISOString(), read: false };
    setNotifications((prev) => [notif, ...prev]);
    db.saveNotification(notif);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    db.setNotificationRead(id);
  }, []);

  const markAllRead = useCallback((audience: Role) => {
    setNotifications((prev) => prev.map((n) => (n.audience === audience ? { ...n, read: true } : n)));
    db.setAllNotificationsRead(audience);
  }, []);

  // ── requests ──────────────────────────────────────────────────────────────
  const createRequest: Store['createRequest'] = useCallback((input) => {
    const id = nextId('req');
    const me = session ?? sessionFor('customer');
    const now = new Date().toISOString();
    const req: ServiceRequest = {
      ...input,
      id,
      customerId: me.userId,
      customerName: me.name,
      customerAvatar: me.avatar,
      status: 'MATCHING',
      createdAt: now,
      distance: 0,
      timeline: [
        { status: 'REQUEST_CREATED', at: now },
        { status: 'MATCHING', at: now },
      ],
    };
    setRequests((prev) => [req, ...prev]);
    db.saveRequest(req);
    return id;
  }, [session, sessionFor]);

  const runMatching: Store['runMatching'] = useCallback(async (requestId) => {
    await wait(2400);
    let matched: ServiceRequest | undefined;
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        matched = { ...r, matches: matchProviders({ category: r.category, budget: r.budget }, providers, 5) };
        return matched;
      })
    );
    if (matched) {
      db.saveRequest(matched);
      db.saveMatches(matched.id, matched.matches ?? []);
    }
    pushNotification({ audience: 'customer', title: '5 pros matched', body: 'We scored the best professionals for your request.', kind: 'match' });
  }, [providers, pushNotification]);

  const ensureConversation: Store['ensureConversation'] = useCallback((customerId, providerId, requestId) => {
    const existing = conversations.find((c) => c.customerId === customerId && c.providerId === providerId);
    if (existing) return existing.id;
    const conv: Conversation = { id: nextId('cnv'), customerId, providerId, requestId, updatedAt: new Date().toISOString() };
    setConversations((prev) => [conv, ...prev]);
    db.saveConversation(conv);
    return conv.id;
  }, [conversations]);

  /** Patch one request in state and persist it. */
  const patchRequest = useCallback((requestId: string, patch: (r: ServiceRequest) => ServiceRequest) => {
    let updated: ServiceRequest | undefined;
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        updated = patch(r);
        return updated;
      })
    );
    if (updated) db.saveRequest(updated);
    return updated;
  }, []);

  const selectProvider: Store['selectProvider'] = useCallback((requestId, providerId, quote) => {
    patchRequest(requestId, (r) => ({
      ...r,
      providerId,
      quote,
      status: 'PROVIDER_SELECTED',
      timeline: [...r.timeline, { status: 'PROVIDER_SELECTED' as JobStatus, at: new Date().toISOString() }],
    }));
    const p = providers.find((x) => x.id === providerId);
    pushNotification({ audience: 'provider', title: 'New nearby request', body: `You have a new job offer worth $${quote}. Respond within 15 minutes.`, kind: 'match' });
    toast.success(`Request sent to ${p?.name ?? 'pro'}`, { description: 'They have 15 minutes to accept.' });
  }, [patchRequest, providers, pushNotification]);

  const acceptRequest: Store['acceptRequest'] = useCallback((requestId, providerId, quote) => {
    const at = new Date().toISOString();
    patchRequest(requestId, (r) => ({
      ...r,
      providerId,
      quote,
      status: 'PROVIDER_ACCEPTED',
      acceptedAt: at,
      timeline: [...r.timeline, { status: 'PROVIDER_ACCEPTED' as JobStatus, at }],
    }));
    pushNotification({ audience: 'customer', title: 'Job accepted', body: 'Your pro accepted the job and is scheduled.', kind: 'status' });
    toast.success('Job accepted', { description: 'The customer has been notified.' });
  }, [patchRequest, pushNotification]);

  const rejectRequest: Store['rejectRequest'] = useCallback((requestId) => {
    patchRequest(requestId, (r) => ({ ...r, status: 'MATCHING', providerId: undefined }));
    toast('Request declined', { description: 'It has been returned to the matching pool.' });
  }, [patchRequest]);

  const advanceStatus: Store['advanceStatus'] = useCallback((requestId, status) => {
    const at = new Date().toISOString();
    patchRequest(requestId, (r) => {
      const nextIdx = Math.min(LIFECYCLE.length - 1, statusIndex(r.status) + 1);
      const next = status ?? LIFECYCLE[nextIdx].status;
      return {
        ...r,
        status: next,
        completedAt: next === 'COMPLETED' ? at : r.completedAt,
        timeline: [...r.timeline, { status: next, at }],
      };
    });
    const label = LIFECYCLE.find((l) => l.status === status)?.label;
    pushNotification({ audience: 'customer', title: 'Job update', body: label ? `Status moved to “${label}”.` : 'Your job status was updated.', kind: 'status' });
  }, [patchRequest, pushNotification]);

  const cancelRequest: Store['cancelRequest'] = useCallback((requestId) => {
    patchRequest(requestId, (r) => ({ ...r, status: 'CANCELLED' }));
    toast('Request cancelled');
  }, [patchRequest]);

  const toggleFavorite: Store['toggleFavorite'] = useCallback((providerId) => {
    const owner = session?.userId ?? favoritesOwner.current;
    setFavorites((prev) => {
      const has = prev.includes(providerId);
      if (has) db.removeFavorite(owner, providerId);
      else db.addFavorite(owner, providerId);
      toast(has ? 'Removed from favorites' : 'Saved to favorites');
      return has ? prev.filter((p) => p !== providerId) : [...prev, providerId];
    });
  }, [session]);

  const submitReview: Store['submitReview'] = useCallback((input) => {
    const me = session ?? sessionFor('customer');
    const review: Review = { ...input, id: nextId('rev'), customerId: me.userId, customerName: me.name, createdAt: new Date().toISOString() };
    setReviews((prev) => [review, ...prev]);
    db.saveReview(review);
    patchRequest(input.requestId, (r) => ({ ...r, reviewId: review.id }));
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id !== input.providerId) return p;
        const total = p.rating * p.reviewCount + input.rating;
        const count = p.reviewCount + 1;
        const updated = { ...p, reviewCount: count, rating: parseFloat((total / count).toFixed(2)) };
        db.setProviderStatus(p.id, { rating: updated.rating, review_count: updated.reviewCount });
        return updated;
      })
    );
    pushNotification({ audience: 'provider', title: 'Review received', body: `You received a ${input.rating}-star review.`, kind: 'review' });
    toast.success('Review submitted', { description: 'Saved to the database.' });
  }, [patchRequest, pushNotification, session, sessionFor]);

  const setAvailability: Store['setAvailability'] = useCallback((providerId, available) => {
    setProviders((prev) => prev.map((p) => (p.id === providerId ? { ...p, available } : p)));
    db.setProviderStatus(providerId, { available });
    toast(available ? 'You are now accepting jobs' : 'You are offline — no new job offers');
  }, []);

  // ── messaging ─────────────────────────────────────────────────────────────
  const sendMessage: Store['sendMessage'] = useCallback((conversationId, body, image) => {
    const me = session ?? sessionFor('customer');
    const msg: Message = {
      id: nextId('msg'),
      conversationId,
      senderId: me.userId,
      body,
      image,
      createdAt: new Date().toISOString(),
      read: true,
    };
    setMessages((prev) => [...prev, msg]);
    db.saveMessage(msg);
    const updatedAt = msg.createdAt;
    setConversations((prev) => prev.map((c) => (c.id === conversationId ? { ...c, updatedAt } : c)));
    const conv = conversations.find((c) => c.id === conversationId);
    if (conv) {
      db.saveConversation({ ...conv, updatedAt });
      const otherId = me.userId === conv.customerId ? conv.providerId : conv.customerId;
      const replies = ['Got it, thanks!', 'Sounds good — I can work with that.', 'Let me check and confirm in a minute.', 'Perfect, see you then.'];
      setTimeout(() => {
        const reply: Message = {
          id: nextId('msg'),
          conversationId,
          senderId: otherId,
          body: replies[Math.floor(Math.random() * replies.length)],
          createdAt: new Date().toISOString(),
          read: false,
        };
        setMessages((prev) => [...prev, reply]);
        db.saveMessage(reply);
      }, 1800);
    }
  }, [conversations, session, sessionFor]);

  const markConversationRead: Store['markConversationRead'] = useCallback((conversationId) => {
    setMessages((prev) => prev.map((m) => (m.conversationId === conversationId ? { ...m, read: true } : m)));
    db.markMessagesRead(conversationId);
  }, []);

  // ── payments ──────────────────────────────────────────────────────────────
  const paymentApi = useMemo<PaymentProviderApi>(() => ({
    async createPayment({ requestId, amount, customerId, providerId }) {
      const payment: Payment = {
        id: nextId('pay'),
        requestId,
        customerId,
        providerId,
        amount,
        fee: parseFloat((amount * 0.12).toFixed(2)),
        status: 'processing',
        method: 'Demo Card •••• 4242',
        createdAt: new Date().toISOString(),
      };
      setPayments((prev) => [payment, ...prev]);
      db.savePayment(payment);
      await wait(1600);
      return payment;
    },
    async confirmPayment(id) {
      await wait(900);
      let updated: Payment | undefined;
      setPayments((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          updated = { ...p, status: 'completed' };
          return updated;
        })
      );
      db.updatePaymentStatus(id, 'completed');
      return updated!;
    },
    async refundPayment(id) {
      await wait(700);
      let updated: Payment | undefined;
      setPayments((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          updated = { ...p, status: 'refunded' };
          return updated;
        })
      );
      db.updatePaymentStatus(id, 'refunded');
      return updated!;
    },
  }), []);

  const refund: Store['refund'] = useCallback(async (paymentId) => {
    await paymentApi.refundPayment(paymentId);
    toast.success('Refund issued (simulated)');
  }, [paymentApi]);

  // ── admin ─────────────────────────────────────────────────────────────────
  const suspendUser: Store['suspendUser'] = useCallback((id) => {
    const flip = (u: User) => {
      if (u.id !== id) return u;
      const status: User['status'] = u.status === 'active' ? 'suspended' : 'active';
      db.setUserStatus(u.id, status);
      return { ...u, status };
    };
    setCustomers((prev) => prev.map(flip));
    setProviderUsers((prev) => prev.map(flip));
    setProviders((prev) =>
      prev.map((p) => {
        if (p.userId !== id && p.id !== id) return p;
        const status = p.status === 'suspended' ? 'active' : 'suspended';
        db.setProviderStatus(p.id, { status });
        return { ...p, status } as ProviderProfile;
      })
    );
    toast.success('User status updated');
  }, []);

  const verifyProvider: Store['verifyProvider'] = useCallback((id) => {
    setProviders((prev) => prev.map((p) => (p.id === id ? { ...p, verified: true, status: 'active' } : p)));
    db.setProviderStatus(id, { verified: true, status: 'active' });
    toast.success('Provider verified', { description: 'They can now receive job offers.' });
  }, []);

  const resolveReview: Store['resolveReview'] = useCallback((reviewId) => {
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, flagged: false } : r)));
    db.setReviewFlag(reviewId, false);
    toast.success('Dispute resolved');
  }, []);

  const value: Store = {
    session,
    signIn,
    signInAs,
    signUp,
    signOut,
    needsOnboarding,
    completeOnboarding,
    customers,
    providerUsers,
    providers,
    requests,
    reviews,
    payments,
    notifications,
    conversations,
    messages,
    favorites,
    online,
    syncing,
    dbReady,
    refresh,
    createRequest,
    runMatching,
    selectProvider,
    advanceStatus,
    cancelRequest,
    toggleFavorite,
    submitReview,
    acceptRequest,
    rejectRequest,
    setAvailability,
    ensureConversation,
    sendMessage,
    markConversationRead,
    pushNotification,
    markNotificationRead,
    markAllRead,
    suspendUser,
    verifyProvider,
    refund,
    resolveReview,
    paymentApi,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
};
