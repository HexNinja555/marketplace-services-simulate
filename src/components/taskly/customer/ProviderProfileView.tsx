import React, { useState } from 'react';
import { ArrowLeft, Award, CalendarDays, Heart, MapPin, MessageSquare, Share2, Star, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Badge, Btn, Card, CategoryIcon, Stars, Verified } from '../ui';
import { categoryById, dateLabel, money } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS = ['8a', '10a', '12p', '2p', '4p', '6p'];

const ProviderProfileView: React.FC<{
  providerId: string;
  onBack: () => void;
  onOpenChat: (conversationId: string) => void;
  onBook: (categoryId: string) => void;
}> = ({ providerId, onBack, onOpenChat, onBook }) => {
  const { providers, reviews, favorites, toggleFavorite, ensureConversation, session } = useTaskly();
  const [tab, setTab] = useState<'about' | 'portfolio' | 'reviews' | 'availability'>('about');
  const provider = providers.find((p) => p.id === providerId);
  if (!provider) return null;
  const provReviews = reviews.filter((r) => r.providerId === providerId).slice(0, 12);
  const fav = favorites.includes(providerId);

  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: provReviews.filter((r) => r.rating === star).length,
  }));
  const maxCount = Math.max(1, ...dist.map((d) => d.count));

  return (
    <div className="space-y-5">
      <Btn variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="h-4 w-4" /> Back</Btn>

      <Card className="overflow-hidden">
        <div className="relative h-40 sm:h-52">
          <img src={provider.portfolio[0]} alt="cover" loading="lazy" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-slate-900/10" />
          <div className="absolute right-4 top-4 flex gap-2">
            <button onClick={() => toggleFavorite(providerId)} aria-label="Save pro" className="rounded-full bg-white/90 p-2.5 shadow transition hover:scale-110">
              <Heart className={`h-4 w-4 ${fav ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
            </button>
            <button onClick={() => toast('Share link copied (simulated)')} aria-label="Share" className="rounded-full bg-white/90 p-2.5 shadow transition hover:scale-110">
              <Share2 className="h-4 w-4 text-slate-600" />
            </button>
          </div>
        </div>
        <div className="px-5 pb-5">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar src={provider.avatar} alt={provider.name} size={84} ring />
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900">{provider.name}</h1>
                  {provider.verified && <Verified className="h-5 w-5" />}
                </div>
                <p className="text-sm text-slate-600">{provider.headline}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><Stars value={provider.rating} size={12} /><span className="font-mono font-semibold text-slate-700">{provider.rating.toFixed(2)}</span> ({provider.reviewCount})</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {provider.city} · <span className="font-mono">{provider.distance} mi</span></span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> replies in <span className="font-mono">{provider.responseMins}m</span></span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Btn variant="outline" onClick={() => onOpenChat(ensureConversation(session?.userId ?? 'cus_1', provider.id))}><MessageSquare className="h-4 w-4" /> Message</Btn>
              <Btn variant="secondary" onClick={() => toast.success('Quote requested', { description: `${provider.name} will respond within ${provider.responseMins} minutes.` })}>Request quote</Btn>
              <Btn onClick={() => onBook(provider.services[0])}>Book now</Btn>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Jobs completed', provider.jobsCompleted.toString()],
              ['Completion rate', `${Math.round(provider.completionRate * 100)}%`],
              ['Hourly rate', money(provider.hourlyRate)],
              ['Typical job', `${money(provider.priceLow)}–${money(provider.priceHigh)}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-slate-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k}</p>
                <p className="mt-0.5 font-mono text-base font-bold text-slate-900">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {provider.badges.map((b) => <Badge key={b} className="bg-amber-50 text-amber-700"><Award className="h-3 w-3" /> {b}</Badge>)}
            {provider.available ? <Badge className="bg-emerald-50 text-emerald-700">Available today</Badge> : <Badge className="bg-slate-100 text-slate-600">Booked out</Badge>}
          </div>
        </div>
      </Card>

      <div className="flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm">
        {(['about', 'portfolio', 'reviews', 'availability'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${tab === t ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'about' && (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">About {provider.name.split(' ')[0]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{provider.bio}</p>
            <h3 className="mt-5 text-sm font-bold text-slate-900">Services offered</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {provider.services.map((s) => {
                const c = categoryById(s);
                return (
                  <div key={s} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white`}><CategoryIcon icon={c.icon} className="h-4 w-4" /></span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">from {money(Math.round(c.avgPrice * 0.7))}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">Rating breakdown</h2>
            <div className="mt-3 space-y-2">
              {dist.map((d) => (
                <div key={d.star} className="flex items-center gap-2">
                  <span className="flex w-8 items-center gap-0.5 font-mono text-xs text-slate-600">{d.star}<Star className="h-3 w-3 fill-amber-400 text-amber-400" /></span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right font-mono text-xs text-slate-500">{d.count}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-indigo-50/70 p-4">
              <p className="text-xs font-semibold text-indigo-900">Trust & safety</p>
              <ul className="mt-2 space-y-1 text-xs text-indigo-800/80">
                <li>Identity {provider.verified ? 'verified' : 'pending review'}</li>
                <li>Background check on file</li>
                <li>$1M liability coverage (simulated)</li>
              </ul>
            </div>
          </Card>
        </div>
      )}

      {tab === 'portfolio' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...provider.portfolio, ...provider.portfolio].map((img, i) => (
            <Card key={i} className="overflow-hidden">
              <img src={img} alt={`Portfolio ${i + 1}`} loading="lazy" className="h-48 w-full object-cover transition duration-300 hover:scale-105" />
              <div className="p-3.5">
                <p className="text-sm font-semibold text-slate-900">{categoryById(provider.services[i % provider.services.length]).name} project #{i + 1}</p>
                <p className="font-mono text-[11px] text-slate-500">{money(provider.priceLow + i * 35)} · completed</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {provReviews.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900">{r.customerName}</p>
                <Stars value={r.rating} size={13} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.comment}</p>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2.5 font-mono text-[10px] text-slate-500">
                <span>quality {r.quality}/5</span><span>comms {r.communication}/5</span><span>reliability {r.reliability}/5</span>
                <span className="ml-auto">{dateLabel(r.createdAt)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'availability' && (
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900"><CalendarDays className="h-4 w-4 text-indigo-600" /> Next 7 days</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-center text-xs">
              <thead>
                <tr><th className="p-2" /> {DAYS.map((d) => <th key={d} className="p-2 font-semibold text-slate-600">{d}</th>)}</tr>
              </thead>
              <tbody>
                {SLOTS.map((slot, si) => (
                  <tr key={slot}>
                    <td className="p-2 text-right font-mono text-slate-500">{slot}</td>
                    {DAYS.map((d, di) => {
                      const open = (si * 3 + di * 5 + provider.jobsCompleted) % 4 !== 0;
                      return (
                        <td key={d} className="p-1.5">
                          <button
                            onClick={() => open ? toast.success(`Slot held: ${d} ${slot}`, { description: 'Continue to booking to confirm.' }) : toast('That slot is already booked')}
                            className={`h-8 w-full rounded-lg text-[10px] font-semibold transition ${open ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-400'}`}
                          >
                            {open ? 'Open' : 'Booked'}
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
      )}
    </div>
  );
};

export default ProviderProfileView;
