import React, { useMemo, useState } from 'react';
import { ArrowRight, Filter, Gift, Heart, MapPin, Plus, Search, Settings, Sparkles, Star, User as UserIcon, CreditCard, Home as HomeIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Badge, Btn, Card, CardSkeleton, CategoryIcon, EmptyState, Field, SectionHeader, SimMap, Stars, inputCls } from '../ui';
import { ProviderCard, ProviderRow, RequestCard } from '../shared';
import Chat from '../Chat';
import RequestWizard from './RequestWizard';
import RequestDetail from './RequestDetail';
import ProviderProfileView from './ProviderProfileView';
import { CATEGORIES, IMAGES, categoryById, dateLabel, money } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

export type CustomerTab = 'home' | 'browse' | 'requests' | 'messages' | 'favorites' | 'profile';

type View =
  | { kind: 'tab'; tab: CustomerTab }
  | { kind: 'wizard'; category?: string }
  | { kind: 'request'; id: string }
  | { kind: 'provider'; id: string }
  | { kind: 'chat'; conversationId: string };

const CustomerApp: React.FC<{ tab: CustomerTab; setTab: (t: CustomerTab) => void }> = ({ tab, setTab }) => {
  const { session, requests, providers, reviews, payments, favorites, toggleFavorite } = useTaskly();
  const [view, setView] = useState<View>({ kind: 'tab', tab: 'home' });
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [minRating, setMinRating] = useState(0);
  const [maxDistance, setMaxDistance] = useState(15);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState<'rating' | 'distance' | 'price'>('rating');
  const [loading, setLoading] = useState(false);

  // keep external tab changes in sync
  React.useEffect(() => { setView({ kind: 'tab', tab }); }, [tab]);

  const me = session!;
  const myRequests = useMemo(() => {
    const mine = requests.filter((r) => r.customerId === me.userId);
    return (mine.length ? mine : requests.slice(0, 12)).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [requests, me.userId]);

  const activeRequests = myRequests.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status));

  const filteredProviders = useMemo(() => {
    let list = providers.filter((p) => p.status === 'active');
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.headline.toLowerCase().includes(q) || p.services.some((s) => categoryById(s).name.toLowerCase().includes(q)));
    }
    if (catFilter !== 'all') list = list.filter((p) => p.services.includes(catFilter));
    list = list.filter((p) => p.rating >= minRating && p.distance <= maxDistance);
    if (verifiedOnly) list = list.filter((p) => p.verified);
    return [...list].sort((a, b) => (sort === 'rating' ? b.rating - a.rating : sort === 'distance' ? a.distance - b.distance : a.hourlyRate - b.hourlyRate)).slice(0, 24);
  }, [providers, query, catFilter, minRating, maxDistance, verifiedOnly, sort]);

  const goBrowse = (cat: string) => {
    setCatFilter(cat);
    setLoading(true);
    setTab('browse');
    setTimeout(() => setLoading(false), 550);
  };

  // ── Sub views ─────────────────────────────────────────────────────────────
  if (view.kind === 'wizard')
    return (
      <RequestWizard
        presetCategory={view.category}
        onCancel={() => setView({ kind: 'tab', tab: 'home' })}
        onDone={(id) => { setView({ kind: 'request', id }); }}
      />
    );
  if (view.kind === 'request')
    return (
      <RequestDetail
        requestId={view.id}
        onBack={() => { setTab('requests'); setView({ kind: 'tab', tab: 'requests' }); }}
        onOpenChat={(cid) => setView({ kind: 'chat', conversationId: cid })}
        onOpenProvider={(pid) => setView({ kind: 'provider', id: pid })}
      />
    );
  if (view.kind === 'provider')
    return (
      <ProviderProfileView
        providerId={view.id}
        onBack={() => setView({ kind: 'tab', tab: tab })}
        onOpenChat={(cid) => setView({ kind: 'chat', conversationId: cid })}
        onBook={(cat) => setView({ kind: 'wizard', category: cat })}
      />
    );
  if (view.kind === 'chat')
    return (
      <div className="space-y-4">
        <Btn variant="ghost" size="sm" onClick={() => setView({ kind: 'tab', tab: tab })}>← Back</Btn>
        <Chat role="customer" initialConversationId={view.conversationId} />
      </div>
    );

  // ── Tabs ──────────────────────────────────────────────────────────────────
  if (tab === 'home')
    return (
      <div className="space-y-8">
        <Card className="relative overflow-hidden">
          <img src={IMAGES.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/70 to-indigo-800/40" />
          <div className="relative p-6 sm:p-9">
            <p className="text-sm text-slate-300">Good day, {me.name.split(' ')[0]} 👋</p>
            <h1 className="mt-1.5 max-w-lg text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
              Find trusted professionals near you
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-300"><MapPin className="h-3.5 w-3.5" /> SoMa, San Francisco · 100 pros active</p>
            <form
              onSubmit={(e) => { e.preventDefault(); goBrowse('all'); }}
              className="mt-5 flex max-w-xl gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className={`${inputCls} pl-10`} placeholder="Search cleaning, plumbing, moving…" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <Btn type="submit" size="lg">Search</Btn>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn variant="secondary" onClick={() => setView({ kind: 'wizard' })}><Plus className="h-4 w-4" /> New request</Btn>
              <Btn variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => setTab('requests')}>
                {activeRequests.length} active jobs
              </Btn>
            </div>
          </div>
        </Card>

        <section>
          <SectionHeader title="Browse categories" subtitle="20 seeded categories, each with matched pros" action={<Btn variant="ghost" size="sm" onClick={() => goBrowse('all')}>See all <ArrowRight className="h-3.5 w-3.5" /></Btn>} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {CATEGORIES.slice(0, 10).map((c) => (
              <Card key={c.id} className="p-4" onClick={() => goBrowse(c.id)}>
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${c.gradient} text-white shadow-md`}>
                  <CategoryIcon icon={c.icon} className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-bold text-slate-900">{c.name}</p>
                <p className="font-mono text-[11px] text-slate-500">avg {money(c.avgPrice)}</p>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <SectionHeader title="Recommended for you" subtitle="Ranked by your history and location" action={<Btn variant="ghost" size="sm" onClick={() => goBrowse('all')}>Browse all</Btn>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {providers.slice(0, 8).map((p) => (
              <ProviderCard
                key={p.id}
                provider={p}
                favorite={favorites.includes(p.id)}
                onToggleFavorite={() => toggleFavorite(p.id)}
                onOpen={() => setView({ kind: 'provider', id: p.id })}
                onSelect={() => setView({ kind: 'wizard', category: p.services[0] })}
                selectLabel="Book"
              />
            ))}
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeader title="Recent requests" action={<Btn variant="ghost" size="sm" onClick={() => setTab('requests')}>View all</Btn>} />
            <div className="space-y-3">
              {myRequests.slice(0, 4).map((r) => {
                const p = providers.find((x) => x.id === r.providerId);
                return <RequestCard key={r.id} request={r} providerName={p?.name} providerAvatar={p?.avatar} onOpen={() => setView({ kind: 'request', id: r.id })} />;
              })}
            </div>
          </div>
          <div className="space-y-5">
            <Card className="overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white">
              <Gift className="h-8 w-8" />
              <h3 className="mt-3 text-lg font-bold">Book your first service today</h3>
              <p className="mt-1 text-sm text-indigo-100">Get $25 off your first completed job with code TASKLY25.</p>
              <Btn className="mt-4 bg-white text-indigo-700 hover:bg-indigo-50" onClick={() => { toast.success('Promo TASKLY25 applied to your account'); setView({ kind: 'wizard' }); }}>
                Claim offer
              </Btn>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pros near you</p>
              <SimMap className="mt-3" height={170} pins={[{ x: 30, y: 62, tone: 'indigo' }, { x: 58, y: 40, tone: 'indigo' }, { x: 78, y: 70, label: 'You', tone: 'emerald' }]} />
            </Card>
          </div>
        </section>
      </div>
    );

  if (tab === 'browse')
    return (
      <div className="space-y-5">
        <SectionHeader title="Browse professionals" subtitle={`${filteredProviders.length} pros match your filters`} action={<Btn onClick={() => setView({ kind: 'wizard' })}><Plus className="h-4 w-4" /> New request</Btn>} />
        <Card className="p-4">
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className={`${inputCls} pl-9`} placeholder="Search by name, service or skill" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <select className={inputCls} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className={inputCls} value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
              {[0, 3, 4, 4.5, 4.8].map((r) => <option key={r} value={r}>{r === 0 ? 'Any rating' : `${r}+ stars`}</option>)}
            </select>
            <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="rating">Sort: rating</option>
              <option value="distance">Sort: distance</option>
              <option value="price">Sort: price</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Filter className="h-3.5 w-3.5" /> Max distance
              <input type="range" min={1} max={15} value={maxDistance} onChange={(e) => setMaxDistance(Number(e.target.value))} className="accent-indigo-600" />
              <span className="font-mono">{maxDistance} mi</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
              Verified only
            </label>
            <Btn size="sm" variant="ghost" onClick={() => { setQuery(''); setCatFilter('all'); setMinRating(0); setMaxDistance(15); setVerifiedOnly(false); }}>Reset filters</Btn>
          </div>
        </Card>
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}</div>
        ) : filteredProviders.length === 0 ? (
          <EmptyState title="No pros match those filters" body="Try widening the distance or lowering the rating threshold." action={<Btn onClick={() => { setMinRating(0); setMaxDistance(15); setVerifiedOnly(false); }}>Reset filters</Btn>} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProviders.map((p) => (
              <ProviderCard
                key={p.id}
                provider={p}
                favorite={favorites.includes(p.id)}
                onToggleFavorite={() => toggleFavorite(p.id)}
                onOpen={() => setView({ kind: 'provider', id: p.id })}
                onSelect={() => setView({ kind: 'wizard', category: p.services[0] })}
                selectLabel="Book"
              />
            ))}
          </div>
        )}
      </div>
    );

  if (tab === 'requests')
    return (
      <div className="space-y-5">
        <SectionHeader title="My requests" subtitle={`${activeRequests.length} active · ${myRequests.length} total`} action={<Btn onClick={() => setView({ kind: 'wizard' })}><Plus className="h-4 w-4" /> New request</Btn>} />
        {myRequests.length === 0 ? (
          <EmptyState title="No requests yet" body="Post your first job and get matched with pros in seconds." action={<Btn onClick={() => setView({ kind: 'wizard' })}>Create a request</Btn>} />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {myRequests.map((r) => {
                const p = providers.find((x) => x.id === r.providerId);
                return <RequestCard key={r.id} request={r} providerName={p?.name} providerAvatar={p?.avatar} onOpen={() => setView({ kind: 'request', id: r.id })} />;
              })}
            </div>
          </>
        )}
      </div>
    );

  if (tab === 'messages')
    return (
      <div className="space-y-5">
        <SectionHeader title="Messages" subtitle="Chat with your pros — typing indicators and read receipts included" />
        <Chat role="customer" />
      </div>
    );

  if (tab === 'favorites') {
    const favProviders = providers.filter((p) => favorites.includes(p.id));
    return (
      <div className="space-y-5">
        <SectionHeader title="Favorites" subtitle={`${favProviders.length} saved pros`} />
        {favProviders.length === 0 ? (
          <EmptyState icon={<Heart className="h-7 w-7" />} title="No favorites yet" body="Tap the heart on any pro to save them for later." action={<Btn onClick={() => goBrowse('all')}>Browse pros</Btn>} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {favProviders.map((p) => (
              <ProviderCard key={p.id} provider={p} favorite onToggleFavorite={() => toggleFavorite(p.id)} onOpen={() => setView({ kind: 'provider', id: p.id })} onSelect={() => setView({ kind: 'wizard', category: p.services[0] })} selectLabel="Book" />
            ))}
          </div>
        )}
        <SectionHeader title="Saved categories" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {CATEGORIES.slice(0, 5).map((c) => (
            <Card key={c.id} className="p-4" onClick={() => goBrowse(c.id)}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white`}><CategoryIcon icon={c.icon} className="h-4 w-4" /></span>
              <p className="mt-2.5 text-sm font-bold text-slate-900">{c.name}</p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // profile
  const myReviews = reviews.filter((r) => r.customerId === me.userId).slice(0, 4);
  const myPayments = payments.slice(0, 6);
  return (
    <div className="space-y-5">
      <SectionHeader title="Profile & settings" subtitle="Addresses, payment methods, history and preferences" />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Avatar src={me.avatar} alt={me.name} size={72} ring />
            <div>
              <h2 className="text-lg font-bold text-slate-900">{me.name}</h2>
              <p className="text-sm text-slate-500">{me.email}</p>
              <Badge className="mt-1.5 bg-indigo-50 text-indigo-700"><UserIcon className="h-3 w-3" /> Customer account</Badge>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[['Requests', myRequests.length], ['Favorites', favorites.length], ['Reviews', myReviews.length]].map(([k, v]) => (
              <div key={k as string} className="rounded-2xl bg-slate-50 p-3 text-center">
                <p className="font-mono text-lg font-bold text-slate-900">{v}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{k}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-3">
            <Field label="Full name"><input className={inputCls} defaultValue={me.name} /></Field>
            <Field label="Phone (optional)"><input className={inputCls} type="tel" defaultValue="+1 415 555 0134" /></Field>
            <Btn full onClick={() => toast.success('Profile saved')}>Save changes</Btn>
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><HomeIcon className="h-4 w-4 text-indigo-600" /> Saved addresses</p>
            <div className="mt-3 space-y-2">
              {['1180 Folsom St, SoMa — Home', '450 Bryant St, Suite 300 — Work', '77 Valencia St — Mom’s place'].map((a) => (
                <div key={a} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
                  {a}
                  <Btn size="sm" variant="ghost" onClick={() => toast('Address editor is stubbed in simulator mode')}>Edit</Btn>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><CreditCard className="h-4 w-4 text-indigo-600" /> Payment methods & history</p>
            <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-indigo-500 bg-indigo-50/60 px-3.5 py-2.5">
              <span className="text-sm font-semibold text-slate-900">Demo Card •••• 4242</span>
              <Badge className="bg-white text-indigo-700">Default</Badge>
            </div>
            <div className="mt-3 space-y-1.5">
              {myPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between border-b border-slate-100 pb-1.5 text-xs last:border-0">
                  <span className="text-slate-500">{dateLabel(p.createdAt)} · {p.id}</span>
                  <span className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">{money(p.amount)}</span>
                    <Badge className={p.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : p.status === 'refunded' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}>{p.status}</Badge>
                  </span>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><Settings className="h-4 w-4 text-indigo-600" /> Preferences</p>
            <div className="mt-3 space-y-2">
              {['Push notifications', 'Email receipts', 'SMS job updates', 'Share anonymous usage data'].map((s, i) => (
                <label key={s} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
                  {s}
                  <input type="checkbox" defaultChecked={i < 3} className="h-4 w-4 rounded border-slate-300 text-indigo-600" onChange={(e) => toast(`${s} ${e.target.checked ? 'enabled' : 'disabled'}`)} />
                </label>
              ))}
            </div>
          </Card>
          {myReviews.length > 0 && (
            <Card className="p-5">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><Star className="h-4 w-4 text-amber-500" /> Reviews you wrote</p>
              <div className="mt-3 space-y-3">
                {myReviews.map((r) => {
                  const p = providers.find((x) => x.id === r.providerId);
                  return (
                    <div key={r.id} className="rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">{p?.name ?? 'Pro'}</span>
                        <Stars value={r.rating} size={12} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>
      <Card className="flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">Want to earn on Taskly?</p>
          <p className="text-xs text-slate-500">Switch to the provider workspace from the top-right workspace switcher.</p>
        </div>
        <Btn variant="secondary" onClick={() => toast('Use the workspace switcher in the header to enter the provider app')}><Sparkles className="h-4 w-4" /> Become a pro</Btn>
      </Card>
    </div>
  );
};

export default CustomerApp;
