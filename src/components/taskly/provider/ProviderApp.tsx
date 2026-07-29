import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award, BadgeCheck, CalendarDays, Check, Clock, DollarSign, MapPin, MessageSquare, Star, TrendingUp, Wallet, X } from 'lucide-react';
import { toast } from 'sonner';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Avatar, Badge, Btn, Card, CategoryIcon, Field, Modal, Progress, SectionHeader, SimMap, StatCard, Stars, inputCls } from '../ui';
import { CategoryChip, StatusBadge, Timeline } from '../shared';
import Chat from '../Chat';
import { ANALYTICS, LIFECYCLE, ServiceRequest, categoryById, dateLabel, money, statusIndex, timeAgo } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

export type ProviderTab = 'dashboard' | 'jobs' | 'calendar' | 'messages' | 'profile';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS = ['8:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

const AcceptTimer: React.FC<{ seconds: number }> = ({ seconds }) => {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = Math.floor(left / 60).toString().padStart(2, '0');
  const ss = (left % 60).toString().padStart(2, '0');
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold ${left < 120 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
      <Clock className="h-3 w-3" /> {mm}:{ss}
    </span>
  );
};

const QuoteModal: React.FC<{ request: ServiceRequest | null; onClose: () => void; providerId: string }> = ({ request, onClose, providerId }) => {
  const { acceptRequest } = useTaskly();
  const [amount, setAmount] = useState(request?.budget ?? 100);
  const [note, setNote] = useState('');
  useEffect(() => { if (request) setAmount(request.quote ?? request.budget); }, [request]);
  if (!request) return null;
  return (
    <Modal open={!!request} onClose={onClose} title="Send a quote">
      <div className="space-y-4">
        <Card className="p-4">
          <p className="text-sm font-bold text-slate-900">{request.title}</p>
          <p className="mt-1 text-xs text-slate-500">{request.address} · budget {money(request.budget)}{request.flexible ? ' (flexible)' : ''}</p>
        </Card>
        <Field label="Your quote">
          <div className="relative">
            <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9 font-mono`} type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          </div>
        </Field>
        <Field label="Message to customer">
          <textarea className={`${inputCls} min-h-[90px]`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What is included, how long it takes, what you need on site…" />
        </Field>
        <Btn full size="lg" onClick={() => { acceptRequest(request.id, providerId, amount); onClose(); }}>Accept job & send quote</Btn>
      </div>
    </Modal>
  );
};

const ProviderApp: React.FC<{ tab: ProviderTab; setTab: (t: ProviderTab) => void }> = ({ tab, setTab }) => {
  const { session, providers, requests, reviews, payments, acceptRequest, rejectRequest, advanceStatus, setAvailability } = useTaskly();
  const me = providers.find((p) => p.id === session!.userId) ?? providers[0];
  const [quoteFor, setQuoteFor] = useState<ServiceRequest | null>(null);
  const [openJob, setOpenJob] = useState<string | null>(null);

  const myJobs = useMemo(
    () => requests.filter((r) => r.providerId === me.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [requests, me.id]
  );
  const activeJobs = myJobs.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status));
  const pending = myJobs.filter((r) => r.status === 'PROVIDER_SELECTED');
  const nearby = useMemo(
    () => requests.filter((r) => r.status === 'MATCHING' && !r.providerId).slice(0, 6),
    [requests]
  );
  const myReviews = reviews.filter((r) => r.providerId === me.id).slice(0, 8);
  const myPayments = payments.filter((p) => p.providerId === me.id);
  const earnings = myPayments.filter((p) => p.status === 'completed').reduce((s, p) => s + p.amount - p.fee, 0);

  if (openJob) {
    const job = myJobs.find((j) => j.id === openJob);
    if (job) {
      const idx = statusIndex(job.status);
      const nextStatus = LIFECYCLE[Math.min(idx + 1, LIFECYCLE.length - 1)];
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <Btn variant="ghost" size="sm" onClick={() => setOpenJob(null)}><ArrowLeft className="h-4 w-4" /> Back to jobs</Btn>
            <StatusBadge status={job.status} />
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-5">
              <Card className="overflow-hidden">
                <img src={job.photos[0]} alt={job.title} loading="lazy" className="h-40 w-full object-cover" />
                <div className="p-5">
                  <CategoryChip id={job.category} />
                  <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">{job.title}</h1>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{job.description}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {[['Quote', money(job.quote ?? job.budget)], ['Distance', `${job.distance} mi`], ['Schedule', job.scheduleLabel]].map(([k, v]) => (
                      <div key={k} className="rounded-2xl bg-slate-50 p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k}</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{v}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> {job.address}</p>
                </div>
              </Card>
              <Card className="p-5">
                <h2 className="mb-4 text-base font-bold text-slate-900">Lifecycle</h2>
                <Timeline request={job} />
              </Card>
            </div>
            <div className="space-y-5">
              <Card className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Customer</p>
                <div className="mt-3 flex items-center gap-3">
                  <Avatar src={job.customerAvatar} alt={job.customerName} size={48} />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{job.customerName}</p>
                    <p className="text-xs text-slate-500">{job.address.split(',')[1] ?? 'San Francisco'}</p>
                  </div>
                </div>
                <Btn full className="mt-4" variant="outline" onClick={() => setTab('messages')}><MessageSquare className="h-4 w-4" /> Open chat</Btn>
              </Card>
              <Card className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Update status</p>
                {['COMPLETED', 'CANCELLED'].includes(job.status) ? (
                  <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">This job is closed. {money((job.quote ?? job.budget) * 0.88)} was released to your balance.</p>
                ) : (
                  <>
                    <p className="mt-2 text-xs text-slate-500">Next: {nextStatus.label} — {nextStatus.hint}</p>
                    <Btn full className="mt-3" onClick={() => advanceStatus(job.id, nextStatus.status)}>Mark “{nextStatus.label}”</Btn>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS'] as const).map((s) => (
                        <Btn key={s} size="sm" variant="outline" onClick={() => advanceStatus(job.id, s)}>{LIFECYCLE.find((l) => l.status === s)!.label}</Btn>
                      ))}
                    </div>
                  </>
                )}
              </Card>
              <Card className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Route</p>
                <SimMap className="mt-3" height={180} route={{ progress: 60 }} pins={[{ x: 20, y: 76, label: 'You', tone: 'indigo' }, { x: 82, y: 26, label: 'Job', tone: 'emerald' }]} />
              </Card>
            </div>
          </div>
        </div>
      );
    }
  }

  if (tab === 'dashboard')
    return (
      <div className="space-y-6">
        <Card className="flex flex-col gap-4 bg-gradient-to-br from-slate-900 to-indigo-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar src={me.avatar} alt={me.name} size={60} ring />
            <div>
              <p className="text-sm text-slate-300">Welcome back,</p>
              <h1 className="text-xl font-extrabold tracking-tight">{me.name}</h1>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-300">
                <Stars value={me.rating} size={12} /> <span className="font-mono">{me.rating.toFixed(2)}</span> · {me.jobsCompleted} jobs · {me.city}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Accepting jobs</p>
              <p className="font-mono text-sm font-bold">{me.available ? 'ONLINE' : 'OFFLINE'}</p>
            </div>
            <button
              onClick={() => setAvailability(me.id, !me.available)}
              className={`relative h-7 w-12 rounded-full transition ${me.available ? 'bg-emerald-500' : 'bg-slate-500'}`}
              aria-label="Toggle availability"
            >
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${me.available ? 'left-6' : 'left-1'}`} />
            </button>
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Today's jobs" value={activeJobs.length.toString()} sub={`${pending.length} awaiting your response`} icon={<CalendarDays className="h-5 w-5" />} />
          <StatCard label="Monthly earnings" value={money(Math.round(earnings || me.earningsMonth))} sub="+18% vs last month" tone="emerald" icon={<Wallet className="h-5 w-5" />} />
          <StatCard label="Rating" value={me.rating.toFixed(2)} sub={`${me.reviewCount} reviews`} tone="amber" icon={<Star className="h-5 w-5" />} />
          <StatCard label="Completion rate" value={`${Math.round(me.completionRate * 100)}%`} sub={`replies in ${me.responseMins}m`} tone="slate" icon={<TrendingUp className="h-5 w-5" />} />
        </div>

        <section>
          <SectionHeader title="Pending job offers" subtitle="Respond within 15 minutes to keep your response score" action={<Btn variant="ghost" size="sm" onClick={() => setTab('jobs')}>All jobs</Btn>} />
          {pending.length === 0 ? (
            <Card className="p-5 text-sm text-slate-500">No offers waiting. Nearby requests below are open to quotes.</Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {pending.map((r) => (
                <Card key={r.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CategoryChip id={r.category} />
                      <h3 className="mt-2 text-base font-bold text-slate-900">{r.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{r.address}</p>
                    </div>
                    <AcceptTimer seconds={900} />
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-slate-600">
                    <span>{r.distance} mi away</span><span>est. {money(r.quote ?? r.budget)}</span><span>{r.scheduleLabel}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Btn full onClick={() => acceptRequest(r.id, me.id, r.quote ?? r.budget)}><Check className="h-4 w-4" /> Accept</Btn>
                    <Btn variant="outline" onClick={() => setQuoteFor(r)}>Send quote</Btn>
                    <Btn variant="ghost" onClick={() => rejectRequest(r.id)}><X className="h-4 w-4" /></Btn>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="Available nearby jobs" subtitle="Open requests inside your service area" />
          <div className="grid gap-4 lg:grid-cols-3">
            {nearby.map((r) => (
              <Card key={r.id} className="p-5" onClick={() => setQuoteFor(r)}>
                <div className="flex items-center justify-between">
                  <CategoryChip id={r.category} />
                  <span className="font-mono text-xs text-slate-500">{r.distance} mi</span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{r.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{r.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-mono text-sm font-bold text-slate-900">{money(r.budget)}</span>
                  <span className="text-[11px] text-slate-400">{timeAgo(r.createdAt)}</span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Earnings trend</h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ANALYTICS.volume.slice(-8).map((v) => ({ month: v.month, earnings: Math.round(v.revenue / 22) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} formatter={(v: number) => money(v)} />
                  <Bar dataKey="earnings" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Badge progress</h2>
            <div className="mt-4 space-y-4">
              {[
                { label: 'Elite Pro (500 jobs)', value: (me.jobsCompleted / 500) * 100, note: `${me.jobsCompleted}/500` },
                { label: 'Top Rated (4.9★)', value: (me.rating / 4.9) * 100, note: me.rating.toFixed(2) },
                { label: 'Fast Responder (<5m)', value: Math.max(0, 100 - me.responseMins * 12), note: `${me.responseMins}m` },
              ].map((b) => (
                <div key={b.label}>
                  <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-slate-700">{b.label}</span><span className="font-mono text-slate-500">{b.note}</span></div>
                  <Progress value={b.value} tone="bg-amber-400" />
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {me.badges.map((b) => <Badge key={b} className="bg-amber-50 text-amber-700"><Award className="h-3 w-3" /> {b}</Badge>)}
            </div>
          </Card>
        </section>

        <QuoteModal request={quoteFor} onClose={() => setQuoteFor(null)} providerId={me.id} />
      </div>
    );

  if (tab === 'jobs')
    return (
      <div className="space-y-5">
        <SectionHeader title="My jobs" subtitle={`${activeJobs.length} active · ${myJobs.length} lifetime`} />
        <div className="grid gap-3 lg:grid-cols-2">
          {myJobs.slice(0, 24).map((j) => (
            <Card key={j.id} className="p-4" onClick={() => setOpenJob(j.id)}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><CategoryChip id={j.category} /><span className="font-mono text-[10px] text-slate-400">{j.id}</span></div>
                  <h3 className="mt-1.5 truncate text-sm font-bold text-slate-900">{j.title}</h3>
                  <p className="truncate text-xs text-slate-500">{j.customerName} · {j.address}</p>
                </div>
                <StatusBadge status={j.status} />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-xs">
                <span className="font-bold text-slate-900">{money(j.quote ?? j.budget)}</span>
                <span className="text-slate-500">{j.scheduleLabel}</span>
                <span className="text-slate-400">{timeAgo(j.createdAt)}</span>
              </div>
            </Card>
          ))}
        </div>
        <QuoteModal request={quoteFor} onClose={() => setQuoteFor(null)} providerId={me.id} />
      </div>
    );

  if (tab === 'calendar')
    return (
      <div className="space-y-5">
        <SectionHeader title="Calendar & availability" subtitle="Tap a slot to open or block it" />
        <Card className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-center text-xs">
              <thead><tr><th className="p-2" />{DAYS.map((d) => <th key={d} className="p-2 font-semibold text-slate-600">{d}</th>)}</tr></thead>
              <tbody>
                {SLOTS.map((slot, si) => (
                  <tr key={slot}>
                    <td className="p-2 text-right font-mono text-slate-500">{slot}</td>
                    {DAYS.map((d, di) => {
                      const booked = (si + di * 2) % 5 === 0;
                      return (
                        <td key={d} className="p-1.5">
                          <button
                            onClick={() => toast(booked ? `${d} ${slot}: booked job — open it from My jobs` : `${d} ${slot} marked available`)}
                            className={`h-10 w-full rounded-xl text-[10px] font-bold transition ${booked ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                          >
                            {booked ? 'Job' : 'Open'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Booked hours" value="26h" sub="this week" tone="indigo" />
          <StatCard label="Open hours" value="16h" sub="available to book" tone="emerald" />
          <StatCard label="Utilization" value="62%" sub="target 70%" tone="amber" />
        </div>
      </div>
    );

  if (tab === 'messages')
    return (
      <div className="space-y-5">
        <SectionHeader title="Messages" subtitle="Customer conversations across your active jobs" />
        <Chat role="provider" />
      </div>
    );

  return (
    <div className="space-y-5">
      <SectionHeader title="Provider profile" subtitle="Services, pricing, portfolio, verification and earnings" />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Avatar src={me.avatar} alt={me.name} size={72} ring />
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-lg font-bold text-slate-900">{me.name}</h2>
                {me.verified && <BadgeCheck className="h-4 w-4 text-indigo-600" />}
              </div>
              <p className="text-sm text-slate-500">{me.headline}</p>
              <Badge className="mt-1.5 bg-emerald-50 text-emerald-700">{me.status === 'active' ? 'Active pro' : me.status}</Badge>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <Field label="Headline"><input className={inputCls} defaultValue={me.headline} /></Field>
            <Field label="Hourly rate"><input className={`${inputCls} font-mono`} type="number" defaultValue={me.hourlyRate} /></Field>
            <Field label="Service radius (miles)"><input className={`${inputCls} font-mono`} type="number" defaultValue={12} /></Field>
            <Btn full onClick={() => toast.success('Provider profile saved')}>Save profile</Btn>
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-sm font-bold text-slate-900">Services & pricing</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {me.services.map((s) => {
                const c = categoryById(s);
                return (
                  <div key={s} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white`}><CategoryIcon icon={c.icon} className="h-4 w-4" /></span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{money(me.priceLow)}–{money(me.priceHigh)}</p>
                    </div>
                    <Btn size="sm" variant="ghost" onClick={() => toast('Service editor is stubbed in simulator mode')}>Edit</Btn>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-bold text-slate-900">Portfolio</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {me.portfolio.map((img, i) => <img key={i} src={img} alt={`work ${i}`} loading="lazy" className="h-24 w-full rounded-xl object-cover" />)}
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-bold text-slate-900">Earnings & payouts</p>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {[['This month', money(Math.round(earnings || me.earningsMonth))], ['Pending', money(Math.round((earnings || me.earningsMonth) * 0.18))], ['Lifetime', money(me.jobsCompleted * 96)]].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-slate-50 p-3 text-center">
                  <p className="font-mono text-sm font-bold text-slate-900">{v}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{k}</p>
                </div>
              ))}
            </div>
            <Btn full className="mt-4" variant="secondary" onClick={() => toast.success('Payout initiated (simulated)', { description: 'Funds arrive in 1–2 business days.' })}>
              <Wallet className="h-4 w-4" /> Withdraw to bank
            </Btn>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-bold text-slate-900">Recent reviews</p>
            <div className="mt-3 space-y-2.5">
              {myReviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{r.customerName}</span>
                    <span className="flex items-center gap-2"><Stars value={r.rating} size={12} /><span className="font-mono text-[10px] text-slate-500">{dateLabel(r.createdAt)}</span></span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProviderApp;
