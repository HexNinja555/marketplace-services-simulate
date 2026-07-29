import React, { useMemo, useState } from 'react';
import { AlertTriangle, BadgeCheck, Ban, CheckCircle2, DollarSign, Download, Megaphone, Search, Star, TrendingUp, Users, Briefcase, Settings as SettingsIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Avatar, Badge, Btn, Card, Field, Modal, SectionHeader, StatCard, Stars, inputCls } from '../ui';
import { CategoryChip, StatusBadge } from '../shared';
import { ANALYTICS, APP_CONFIG, CATEGORIES, dateLabel, money, timeAgo } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

export type AdminTab = 'overview' | 'users' | 'providers' | 'requests' | 'payments' | 'reviews' | 'analytics' | 'settings';

const PIE_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#0EA5E9', '#8B5CF6', '#EF4444', '#14B8A6', '#EC4899', '#6366F1', '#22C55E'];

const AdminApp: React.FC<{ tab: AdminTab; setTab: (t: AdminTab) => void }> = ({ tab, setTab }) => {
  const { customers, providerUsers, providers, requests, reviews, payments, suspendUser, verifyProvider, refund, resolveReview } = useTaskly();
  const [q, setQ] = useState('');
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const totals = useMemo(() => {
    const completed = requests.filter((r) => r.status === 'COMPLETED').length;
    const revenue = payments.filter((p) => p.status === 'completed').reduce((s, p) => s + p.fee, 0);
    const gmv = payments.filter((p) => p.status === 'completed').reduce((s, p) => s + p.amount, 0);
    const csat = reviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, reviews.length);
    return { completed, revenue, gmv, csat };
  }, [requests, payments, reviews]);

  const disputes = reviews.filter((r) => r.flagged);
  const pendingPros = providers.filter((p) => p.status === 'pending' || !p.verified).slice(0, 8);

  const search = <T extends { name?: string; title?: string; id: string }>(list: T[]) =>
    !q.trim() ? list : list.filter((x) => `${x.name ?? ''}${x.title ?? ''}${x.id}`.toLowerCase().includes(q.toLowerCase()));

  const exportCsv = (name: string, rows: Record<string, unknown>[]) => {
    if (!rows.length) return;
    const header = Object.keys(rows[0]).join(',');
    const body = rows.map((r) => Object.values(r).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskly-${name}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} ${name}`);
  };

  const Table: React.FC<{ head: string[]; children: React.ReactNode }> = ({ head, children }) => (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>{head.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">{children}</tbody>
        </table>
      </div>
    </Card>
  );

  if (tab === 'overview' || tab === 'analytics')
    return (
      <div className="space-y-6">
        <SectionHeader
          title={tab === 'overview' ? 'Marketplace overview' : 'Analytics'}
          subtitle={`${APP_CONFIG.APP_MODE} · live seeded dataset`}
          action={
            <div className="flex gap-2">
              <Btn variant="outline" onClick={() => setAnnounceOpen(true)}><Megaphone className="h-4 w-4" /> Announcement</Btn>
              <Btn onClick={() => exportCsv('requests', requests.slice(0, 100).map((r) => ({ id: r.id, title: r.title, category: r.category, status: r.status, budget: r.budget, created: r.createdAt })))}>
                <Download className="h-4 w-4" /> Export CSV
              </Btn>
            </div>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total users" value={(customers.length + providerUsers.length).toString()} sub={`${customers.length} customers · ${providerUsers.length} pros`} icon={<Users className="h-5 w-5" />} />
          <StatCard label="Active providers" value={providers.filter((p) => p.status === 'active' && p.available).length.toString()} sub={`${providers.length} total on platform`} tone="emerald" icon={<Briefcase className="h-5 w-5" />} />
          <StatCard label="Platform revenue" value={money(Math.round(totals.revenue))} sub={`GMV ${money(Math.round(totals.gmv))}`} tone="amber" icon={<DollarSign className="h-5 w-5" />} />
          <StatCard label="Customer satisfaction" value={totals.csat.toFixed(2)} sub={`${reviews.length} reviews`} tone="slate" icon={<Star className="h-5 w-5" />} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Requests vs. completed jobs</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ANALYTICS.volume}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="requests" stroke="#4F46E5" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Category mix</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ANALYTICS.categoryMix} dataKey="value" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={2}>
                    {ANALYTICS.categoryMix.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ANALYTICS.categoryMix.slice(0, 6).map((c, i) => (
                <span key={c.name} className="inline-flex items-center gap-1 text-[10px] text-slate-600">
                  <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} /> {c.name}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Revenue simulation</h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ANALYTICS.volume}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} formatter={(v: number) => money(v)} />
                  <Area type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={2.5} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">CSAT & avg. completion time</h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ANALYTICS.satisfaction}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="csat" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="completionMins" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900"><AlertTriangle className="h-4 w-4 text-amber-500" /> Dispute queue ({disputes.length})</h2>
            <div className="mt-3 space-y-2">
              {disputes.slice(0, 5).map((d) => (
                <div key={d.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{d.customerName} · {d.requestId}</p>
                    <p className="truncate text-xs text-slate-500">{d.comment}</p>
                  </div>
                  <Btn size="sm" onClick={() => resolveReview(d.id)}>Resolve</Btn>
                </div>
              ))}
              {disputes.length === 0 && <p className="text-sm text-slate-500">No open disputes. Nice.</p>}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900"><BadgeCheck className="h-4 w-4 text-indigo-600" /> Verification queue</h2>
            <div className="mt-3 space-y-2">
              {pendingPros.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <Avatar src={p.avatar} alt={p.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="truncate text-xs text-slate-500">{p.headline}</p>
                  </div>
                  <Btn size="sm" variant="secondary" onClick={() => verifyProvider(p.id)}>Verify</Btn>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Modal open={announceOpen} onClose={() => setAnnounceOpen(false)} title="Send announcement">
          <div className="space-y-4">
            <Field label="Message to all users">
              <textarea className={`${inputCls} min-h-[110px]`} value={announcement} onChange={(e) => setAnnouncement(e.target.value)} placeholder="Weekend surge pricing is live for cleaning jobs…" />
            </Field>
            <Btn full size="lg" onClick={() => { if (announcement.trim().length < 5) { toast.error('Write a longer message'); return; } toast.success('Announcement queued to 150 users'); setAnnouncement(''); setAnnounceOpen(false); }}>
              Send announcement
            </Btn>
          </div>
        </Modal>
      </div>
    );

  if (tab === 'users')
    return (
      <div className="space-y-5">
        <SectionHeader title="Customers" subtitle={`${customers.length} seeded customer accounts`} action={<Btn variant="outline" onClick={() => exportCsv('customers', customers.map((c) => ({ id: c.id, name: c.name, email: c.email, city: c.city, status: c.status })))}><Download className="h-4 w-4" /> Export</Btn>} />
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Table head={['Customer', 'Email', 'Location', 'Requests', 'Joined', 'Status', 'Actions']}>
          {search(customers).slice(0, 25).map((c) => (
            <tr key={c.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar src={c.avatar} alt={c.name} size={32} />
                  <div><p className="font-semibold text-slate-900">{c.name}</p><p className="font-mono text-[10px] text-slate-400">{c.id}</p></div>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-600">{c.email}</td>
              <td className="px-4 py-3 text-slate-600">{c.city}</td>
              <td className="px-4 py-3 font-mono text-slate-700">{requests.filter((r) => r.customerId === c.id).length}</td>
              <td className="px-4 py-3 text-slate-500">{dateLabel(c.joined)}</td>
              <td className="px-4 py-3"><Badge className={c.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}>{c.status}</Badge></td>
              <td className="px-4 py-3">
                <Btn size="sm" variant={c.status === 'active' ? 'outline' : 'secondary'} onClick={() => suspendUser(c.id)}>
                  {c.status === 'active' ? <><Ban className="h-3.5 w-3.5" /> Suspend</> : <><CheckCircle2 className="h-3.5 w-3.5" /> Restore</>}
                </Btn>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    );

  if (tab === 'providers')
    return (
      <div className="space-y-5">
        <SectionHeader title="Providers" subtitle={`${providers.length} pros · ${providers.filter((p) => !p.verified).length} awaiting verification`} action={<Btn variant="outline" onClick={() => exportCsv('providers', providers.map((p) => ({ id: p.id, name: p.name, rating: p.rating, jobs: p.jobsCompleted, verified: p.verified, status: p.status })))}><Download className="h-4 w-4" /> Export</Btn>} />
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Search providers" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Table head={['Provider', 'Services', 'Rating', 'Jobs', 'Earnings (mo)', 'Status', 'Actions']}>
          {search(providers).slice(0, 25).map((p) => (
            <tr key={p.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar src={p.avatar} alt={p.name} size={32} />
                  <div>
                    <p className="flex items-center gap-1 font-semibold text-slate-900">{p.name}{p.verified && <BadgeCheck className="h-3.5 w-3.5 text-indigo-600" />}</p>
                    <p className="font-mono text-[10px] text-slate-400">{p.id}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3"><div className="flex flex-wrap gap-1">{p.services.map((s) => <CategoryChip key={s} id={s} />)}</div></td>
              <td className="px-4 py-3"><span className="flex items-center gap-1.5"><Stars value={p.rating} size={11} /><span className="font-mono text-xs">{p.rating.toFixed(2)}</span></span></td>
              <td className="px-4 py-3 font-mono text-slate-700">{p.jobsCompleted}</td>
              <td className="px-4 py-3 font-mono text-slate-700">{money(p.earningsMonth)}</td>
              <td className="px-4 py-3"><Badge className={p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : p.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}>{p.status}</Badge></td>
              <td className="px-4 py-3">
                <div className="flex gap-1.5">
                  {!p.verified && <Btn size="sm" variant="secondary" onClick={() => verifyProvider(p.id)}>Verify</Btn>}
                  <Btn size="sm" variant="outline" onClick={() => suspendUser(p.id)}>{p.status === 'suspended' ? 'Restore' : 'Suspend'}</Btn>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    );

  if (tab === 'requests')
    return (
      <div className="space-y-5">
        <SectionHeader title="Service requests" subtitle={`${requests.length} seeded requests · ${totals.completed} completed`} />
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Search requests" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Table head={['Request', 'Category', 'Customer', 'Provider', 'Budget', 'Status', 'Created']}>
          {search(requests).slice(0, 25).map((r) => {
            const p = providers.find((x) => x.id === r.providerId);
            return (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3"><p className="font-semibold text-slate-900">{r.title}</p><p className="font-mono text-[10px] text-slate-400">{r.id}</p></td>
                <td className="px-4 py-3"><CategoryChip id={r.category} /></td>
                <td className="px-4 py-3 text-slate-600">{r.customerName}</td>
                <td className="px-4 py-3 text-slate-600">{p?.name ?? '—'}</td>
                <td className="px-4 py-3 font-mono text-slate-700">{money(r.quote ?? r.budget)}</td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3 text-slate-500">{timeAgo(r.createdAt)}</td>
              </tr>
            );
          })}
        </Table>
      </div>
    );

  if (tab === 'payments')
    return (
      <div className="space-y-5">
        <SectionHeader title="Payments" subtitle={`${payments.length} simulated transactions · PAYMENT_MODE=${APP_CONFIG.PAYMENT_MODE}`} action={<Btn variant="outline" onClick={() => exportCsv('payments', payments.map((p) => ({ id: p.id, request: p.requestId, amount: p.amount, fee: p.fee, status: p.status })))}><Download className="h-4 w-4" /> Export</Btn>} />
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Completed volume" value={money(Math.round(totals.gmv))} sub="lifetime GMV" tone="emerald" />
          <StatCard label="Platform fees" value={money(Math.round(totals.revenue))} sub="12% take rate" tone="indigo" />
          <StatCard label="Refunded" value={payments.filter((p) => p.status === 'refunded').length.toString()} sub="disputes settled" tone="amber" />
        </div>
        <Table head={['Payment', 'Request', 'Amount', 'Fee', 'Method', 'Status', 'Actions']}>
          {payments.slice(0, 25).map((p) => (
            <tr key={p.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-mono text-xs text-slate-700">{p.id}</td>
              <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.requestId}</td>
              <td className="px-4 py-3 font-mono font-semibold text-slate-900">{money(p.amount)}</td>
              <td className="px-4 py-3 font-mono text-slate-600">{money(p.fee)}</td>
              <td className="px-4 py-3 text-slate-600">{p.method}</td>
              <td className="px-4 py-3"><Badge className={p.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : p.status === 'refunded' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}>{p.status}</Badge></td>
              <td className="px-4 py-3">{p.status === 'completed' && <Btn size="sm" variant="outline" onClick={() => refund(p.id)}>Refund</Btn>}</td>
            </tr>
          ))}
        </Table>
      </div>
    );

  if (tab === 'reviews')
    return (
      <div className="space-y-5">
        <SectionHeader title="Reviews & moderation" subtitle={`${reviews.length} reviews · avg ${totals.csat.toFixed(2)}★`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 18).map((r) => {
            const p = providers.find((x) => x.id === r.providerId);
            return (
              <Card key={r.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{p?.name ?? 'Pro'}</p>
                    <p className="truncate text-[11px] text-slate-500">by {r.customerName} · {dateLabel(r.createdAt)}</p>
                  </div>
                  <Stars value={r.rating} size={12} />
                </div>
                <p className="mt-2 line-clamp-3 text-xs text-slate-600">{r.comment}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  {r.flagged ? <Badge className="bg-rose-50 text-rose-700"><AlertTriangle className="h-3 w-3" /> Flagged</Badge> : <Badge className="bg-emerald-50 text-emerald-700">Clean</Badge>}
                  {r.flagged && <Btn size="sm" onClick={() => resolveReview(r.id)}>Resolve</Btn>}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );

  // settings
  return (
    <div className="space-y-5">
      <SectionHeader title="Platform settings" subtitle="Categories, fees and simulator flags" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900"><SettingsIcon className="h-4 w-4 text-indigo-600" /> Marketplace economics</p>
          <div className="mt-4 space-y-3">
            <Field label="Platform take rate (%)"><input className={`${inputCls} font-mono`} type="number" defaultValue={12} /></Field>
            <Field label="Provider accept window (minutes)"><input className={`${inputCls} font-mono`} type="number" defaultValue={15} /></Field>
            <Field label="Match radius (miles)"><input className={`${inputCls} font-mono`} type="number" defaultValue={15} /></Field>
            <Btn full onClick={() => toast.success('Settings saved')}>Save settings</Btn>
          </div>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-bold text-slate-900">Simulator flags</p>
          <div className="mt-3 space-y-2">
            {Object.entries(APP_CONFIG).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="font-mono text-xs text-slate-700">{k}</span>
                <Badge className="bg-indigo-50 font-mono text-indigo-700">{v}</Badge>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">Interfaces are prepared for Stripe, Firebase Messaging and Google Maps — swap the mock implementations without touching the UI layer.</p>
        </Card>
      </div>
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-slate-900">Service categories ({CATEGORIES.length})</p>
          <Btn size="sm" variant="outline" onClick={() => toast('Category editor is stubbed in simulator mode')}>Add category</Btn>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
              <span className="text-xs font-semibold text-slate-800">{c.name}</span>
              <span className="font-mono text-[11px] text-slate-500">${c.avgPrice}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-bold text-slate-900">Growth snapshot</p>
          <p className="text-xs text-slate-500">Requests are trending up 34% month over month across all categories.</p>
        </div>
        <Btn variant="outline" onClick={() => setTab('analytics')}><TrendingUp className="h-4 w-4" /> Open analytics</Btn>
      </Card>
    </div>
  );
};

export default AdminApp;
