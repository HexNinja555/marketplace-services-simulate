import React, { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, LayoutDashboard, Lock, Mail, MessageSquare, Phone, Search, ShieldCheck, Sparkles, Star, User as UserIcon, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { Badge, Btn, Card, CategoryIcon, Field, Modal, inputCls } from './ui';
import { APP_CONFIG, BRAND, CATEGORIES, DEMO_ACCOUNTS, IMAGES, PROVIDERS, Role } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

const ROLE_CARDS: { role: Role; title: string; body: string; icon: React.ReactNode; bullets: string[] }[] = [
  {
    role: 'customer',
    title: 'I need a service',
    body: 'Post a request, get matched with scored pros nearby, track the job and pay in-app.',
    icon: <UserIcon className="h-5 w-5" />,
    bullets: ['6-step request wizard', 'Top-5 matched pros', 'Live job tracking & chat'],
  },
  {
    role: 'provider',
    title: 'I provide services',
    body: 'Receive nearby jobs, send quotes, manage your calendar and watch earnings grow.',
    icon: <Briefcase className="h-5 w-5" />,
    bullets: ['Nearby job queue', '15-minute accept timers', 'Earnings & rating dashboard'],
  },
  {
    role: 'admin',
    title: 'Marketplace operator',
    body: 'Monitor supply and demand, verify pros, resolve disputes and read the analytics.',
    icon: <LayoutDashboard className="h-5 w-5" />,
    bullets: ['Full CRUD on users & jobs', 'Dispute queue', 'Revenue analytics'],
  },
];

const HOW_IT_WORKS = [
  { icon: <Search className="h-5 w-5" />, title: 'Describe the job', body: 'Category, photos, location, schedule and budget in a guided 6-step flow.' },
  { icon: <Sparkles className="h-5 w-5" />, title: 'Get matched', body: 'Our weighted engine scores distance, rating, availability, price and experience.' },
  { icon: <MessageSquare className="h-5 w-5" />, title: 'Chat & track', body: 'Message your pro, follow 10 lifecycle states and watch them arrive on the map.' },
  { icon: <Wallet className="h-5 w-5" />, title: 'Pay & review', body: 'Mock checkout with receipts, then rate quality, communication and reliability.' },
];

export const AuthModal: React.FC<{ open: boolean; onClose: () => void; initialRole?: Role; initialMode?: 'signin' | 'signup' }> = ({ open, onClose, initialRole = 'customer', initialMode = 'signin' }) => {
  const { signIn, signUp } = useTaskly();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [role, setRole] = useState<Role>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  React.useEffect(() => {
    if (open) { setMode(initialMode); setRole(initialRole); setError(''); }
  }, [open, initialMode, initialRole]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return; }
    if (mode === 'signin') {
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
      const res = signIn(email, password);
      if (!res.ok) { setError(res.error ?? 'Unable to sign in.'); return; }
      onClose();
      return;
    }
    if (name.trim().length < 2) { setError('Please enter your full name.'); return; }
    if (password.length < 6) { setError('Choose a password with at least 6 characters.'); return; }
    setBusy(true);
    await signUp({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, role, smsOptIn });
    setBusy(false);
    onClose();
  };

  const quickFill = (r: Role) => {
    setMode('signin');
    setEmail(DEMO_ACCOUNTS[r].email);
    setPassword(DEMO_ACCOUNTS[r].password);
    setError('');
  };

  return (
    <Modal open={open} onClose={onClose} title={mode === 'signin' ? 'Sign in to Taskly' : 'Create your Taskly account'}>
      <form onSubmit={submit} className="space-y-4">
        {mode === 'signup' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {(['customer', 'provider'] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-xl border-2 p-3 text-left transition ${role === r ? 'border-indigo-500 bg-indigo-50/70' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <p className="text-sm font-bold text-slate-900">{r === 'customer' ? 'I need a service' : 'I provide services'}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{r === 'customer' ? 'Book trusted pros' : 'Earn on your schedule'}</p>
                </button>
              ))}
            </div>
            <Field label="Full name">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" />
            </Field>
          </>
        )}
        <Field label="Email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          </div>
        </Field>
        {mode === 'signup' && (
          <Field label="Phone number (optional)" hint="Used for job status texts only.">
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className={`${inputCls} pl-9`} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 415 555 0134" />
            </div>
          </Field>
        )}
        <Field label="Password">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Demo123!" />
          </div>
        </Field>
        {mode === 'signup' && (
          <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <input type="checkbox" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
            <span>Text me job updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.</span>
          </label>
        )}
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
        <Btn type="submit" full size="lg" disabled={busy}>
          {busy ? 'Creating account…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          <ArrowRight className="h-4 w-4" />
        </Btn>
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="outline" onClick={() => toast('Google sign-in is stubbed in simulator mode')}>Google</Btn>
          <Btn variant="outline" onClick={() => toast('Apple sign-in is stubbed in simulator mode')}>Apple</Btn>
        </div>
        <p className="text-center text-xs text-slate-500">
          {mode === 'signin' ? 'New to Taskly?' : 'Already have an account?'}{' '}
          <button type="button" className="font-semibold text-indigo-600 hover:underline" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }}>
            {mode === 'signin' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
        <div className="rounded-xl border border-dashed border-slate-300 p-3">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Demo accounts · password Demo123!</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(DEMO_ACCOUNTS) as Role[]).map((r) => (
              <button key={r} type="button" onClick={() => quickFill(r)} className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 transition hover:bg-indigo-100 hover:text-indigo-700">
                {DEMO_ACCOUNTS[r].email}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
};

const Welcome: React.FC = () => {
  const { signInAs } = useTaskly();
  const [authOpen, setAuthOpen] = useState(false);
  const [authRole, setAuthRole] = useState<Role>('customer');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const topPros = PROVIDERS.slice(0, 4);

  const open = (role: Role, mode: 'signin' | 'signup') => { setAuthRole(role); setAuthMode(mode); setAuthOpen(true); };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold tracking-tight text-slate-900">{BRAND.name}</p>
              <p className="-mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-indigo-500">MVP Simulator</p>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#how" className="transition hover:text-indigo-600">How it works</a>
            <a href="#categories" className="transition hover:text-indigo-600">Categories</a>
            <a href="#pros" className="transition hover:text-indigo-600">Top pros</a>
            <a href="#roles" className="transition hover:text-indigo-600">Workspaces</a>
          </div>
          <div className="flex items-center gap-2">
            <Btn variant="ghost" onClick={() => open('customer', 'signin')}>Sign in</Btn>
            <Btn onClick={() => open('customer', 'signup')}>Get started</Btn>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img src={IMAGES.hero} alt="Taskly professionals" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-indigo-900/40" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:py-28">
          <div>
            <Badge className="bg-white/15 text-white backdrop-blur">
              <span className="mr-1 h-1.5 w-1.5 rounded-full bg-emerald-400" /> {APP_CONFIG.APP_MODE} · seeded with 100 pros
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find trusted professionals <span className="bg-gradient-to-r from-indigo-300 to-emerald-300 bg-clip-text text-transparent">near you</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-200">
              {BRAND.tagline} Taskly is a complete two-sided marketplace simulator — customer app, provider app and admin console, all wired to one live dataset.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn size="lg" onClick={() => open('customer', 'signup')}>Post a request <ArrowRight className="h-4 w-4" /></Btn>
              <Btn size="lg" variant="secondary" onClick={() => open('provider', 'signup')}>Become a pro</Btn>
              <Btn size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => signInAs('customer')}>
                Guest demo mode
              </Btn>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6">
              {[['4.9', 'Avg. rating'], ['12k+', 'Jobs simulated'], ['8 min', 'Median match time']].map(([v, l]) => (
                <div key={l}>
                  <dt className="font-mono text-2xl font-bold text-white">{v}</dt>
                  <dd className="text-xs uppercase tracking-wider text-slate-300">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="hidden lg:block">
            <Card className="border-white/20 bg-white/95 p-5 backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Live matching preview</p>
              <div className="mt-3 space-y-2.5">
                {topPros.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                    <img src={p.avatar} alt={p.name} loading="lazy" className="h-10 w-10 rounded-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{p.headline}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-indigo-600">{(96 - i * 4.3).toFixed(1)}</p>
                      <p className="flex items-center gap-0.5 text-[10px] text-slate-500">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />{p.rating.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-center text-[11px] text-slate-400">Scored on distance · rating · availability · price · experience</p>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">A full marketplace loop, end to end</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">Every step below is interactive in the simulator — no dead buttons, no lorem ipsum.</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((s, i) => (
            <Card key={s.title} className="p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/25">{s.icon}</span>
              <p className="mt-4 font-mono text-xs text-indigo-500">STEP {i + 1}</p>
              <h3 className="mt-1 text-base font-bold text-slate-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">20 service categories, seeded and bookable</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <Card key={c.id} className="p-4" onClick={() => open('customer', 'signup')}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white shadow-md`}>
                <CategoryIcon icon={c.icon} className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-slate-900">{c.name}</p>
              <p className="font-mono text-[11px] text-slate-500">avg ${c.avgPrice}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Top pros */}
      <section id="pros" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Meet a few of the 100 seeded pros</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROVIDERS.slice(0, 8).map((p) => (
              <Card key={p.id} className="overflow-hidden" onClick={() => open('customer', 'signup')}>
                <img src={p.portfolio[0]} alt={p.name} loading="lazy" className="h-36 w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <img src={p.avatar} alt={p.name} loading="lazy" className="h-9 w-9 rounded-full object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{p.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{p.rating.toFixed(2)} · {p.jobsCompleted} jobs</p>
                    </div>
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-xs text-slate-600">{p.headline}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Choose your workspace</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">Three distinct products, one design system. Jump straight in — the simulator seeds everything you need.</p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {ROLE_CARDS.map((r) => (
            <Card key={r.role} className="flex flex-col p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-lg">{r.icon}</span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{r.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{r.body}</p>
              <ul className="mt-4 space-y-2">
                {r.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> {b}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex gap-2">
                <Btn full onClick={() => signInAs(r.role)}>Enter workspace</Btn>
                {r.role !== 'admin' && <Btn variant="outline" onClick={() => open(r.role, 'signup')}>Sign up</Btn>}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-slate-200 bg-white py-10">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            { icon: <ShieldCheck className="h-5 w-5" />, t: 'Background-checked pros', b: 'Verification workflow built into the admin console.' },
            { icon: <Wallet className="h-5 w-5" />, t: 'Mock payments only', b: `PAYMENT_MODE=${APP_CONFIG.PAYMENT_MODE} — no cards are ever charged.` },
            { icon: <MessageSquare className="h-5 w-5" />, t: 'In-app messaging', b: 'Typing indicators, read receipts and attachments.' },
            { icon: <Sparkles className="h-5 w-5" />, t: 'Seeded demo data', b: '50 customers · 200 requests · 500 reviews · 1,000 messages.' },
          ].map((f) => (
            <div key={f.t} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">{f.icon}</span>
              <div>
                <p className="text-sm font-bold text-slate-900">{f.t}</p>
                <p className="mt-0.5 text-xs text-slate-600">{f.b}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-slate-950 py-12 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-lg font-extrabold text-white">{BRAND.name}</p>
              <p className="mt-1 text-sm">{BRAND.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {['Privacy', 'Terms', 'Trust & Safety', 'Careers', 'Press'].map((l) => (
                <button key={l} onClick={() => toast(`${l} page is stubbed in the simulator`)} className="transition hover:text-white">{l}</button>
              ))}
            </div>
          </div>
          <p className="mt-8 border-t border-white/10 pt-6 font-mono text-xs">
            APP_MODE={APP_CONFIG.APP_MODE} · PAYMENT_MODE={APP_CONFIG.PAYMENT_MODE} · MAP_MODE={APP_CONFIG.MAP_MODE} · NOTIFICATION_MODE={APP_CONFIG.NOTIFICATION_MODE}
          </p>
        </div>
      </footer>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} initialRole={authRole} initialMode={authMode} />
    </div>
  );
};

export default Welcome;
