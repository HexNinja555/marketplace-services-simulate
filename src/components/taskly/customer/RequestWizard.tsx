import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Check, DollarSign, MapPin, Mic, Radar, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Badge, Btn, Card, CategoryIcon, Field, Progress, SimMap, inputCls } from '../ui';
import { ProviderCard } from '../shared';
import { CATEGORIES, IMAGES, MatchResult, categoryById, money } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

const STEPS = ['Category', 'Describe', 'Location', 'Schedule', 'Budget', 'Review'];
const SCHEDULES = ['ASAP', 'Today', 'Tomorrow', 'Custom date'];

type Props = { onDone: (requestId: string) => void; onCancel: () => void; presetCategory?: string };

const RequestWizard: React.FC<Props> = ({ onDone, onCancel, presetCategory }) => {
  const { createRequest, runMatching, requests, providers, selectProvider, favorites, toggleFavorite } = useTaskly();
  const [step, setStep] = useState(presetCategory ? 1 : 0);
  const [category, setCategory] = useState(presetCategory ?? '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [address, setAddress] = useState('1180 Folsom St, SoMa, San Francisco');
  const [schedule, setSchedule] = useState('ASAP');
  const [customDate, setCustomDate] = useState('');
  const [budget, setBudget] = useState(120);
  const [flexible, setFlexible] = useState(true);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'form' | 'matching' | 'matches'>('form');
  const [requestId, setRequestId] = useState<string | null>(null);

  const cat = category ? categoryById(category) : null;
  useEffect(() => { if (cat) setBudget(cat.avgPrice); }, [category]);

  const matches: MatchResult[] = useMemo(() => requests.find((r) => r.id === requestId)?.matches ?? [], [requests, requestId]);

  const next = () => {
    setError('');
    if (step === 0 && !category) return setError('Pick a category to continue.');
    if (step === 1) {
      if (title.trim().length < 5) return setError('Give your request a clear title (5+ characters).');
      if (description.trim().length < 20) return setError('Add a few more details (20+ characters) so pros can quote accurately.');
    }
    if (step === 2 && address.trim().length < 8) return setError('Enter a service address.');
    if (step === 3 && schedule === 'Custom date' && !customDate) return setError('Choose a date for your custom schedule.');
    if (step === 4 && (budget < 10 || budget > 5000)) return setError('Budget must be between $10 and $5,000.');
    if (step === STEPS.length - 1) return submit();
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const submit = async () => {
    const id = createRequest({
      category,
      title: title.trim(),
      description: description.trim(),
      photos: photos.length ? photos : [IMAGES.work[0]],
      address,
      lat: 37.7785,
      lng: -122.4056,
      schedule: customDate || new Date().toISOString(),
      scheduleLabel: schedule === 'Custom date' ? new Date(customDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : schedule,
      budget,
      flexible,
    });
    setRequestId(id);
    setPhase('matching');
    await runMatching(id);
    setPhase('matches');
  };

  // ── Matching animation ────────────────────────────────────────────────────
  if (phase === 'matching') {
    return (
      <Card className="mx-auto max-w-2xl overflow-hidden p-8 text-center">
        <div className="relative mx-auto flex h-52 w-52 items-center justify-center">
          {[0, 1, 2].map((i) => (
            <span key={i} className="absolute inset-0 animate-ping rounded-full border-2 border-indigo-400/50" style={{ animationDuration: `${2 + i * 0.6}s`, animationDelay: `${i * 0.4}s` }} />
          ))}
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-2xl shadow-indigo-500/40">
            <Radar className="h-9 w-9 animate-spin" style={{ animationDuration: '3s' }} />
          </span>
          {providers.slice(0, 5).map((p, i) => (
            <img
              key={p.id}
              src={p.avatar}
              alt={p.name}
              className="absolute h-10 w-10 animate-pulse rounded-full object-cover ring-2 ring-white shadow-lg"
              style={{
                left: `${50 + 42 * Math.cos((i / 5) * Math.PI * 2)}%`,
                top: `${50 + 42 * Math.sin((i / 5) * Math.PI * 2)}%`,
                transform: 'translate(-50%,-50%)',
                animationDelay: `${i * 220}ms`,
              }}
            />
          ))}
        </div>
        <h2 className="mt-6 text-xl font-bold text-slate-900">Finding nearby professionals…</h2>
        <p className="mt-1.5 text-sm text-slate-500">Scoring distance, rating, availability, price and experience across 100 active pros.</p>
        <div className="mx-auto mt-6 max-w-sm space-y-2 text-left">
          {['Filtering by category & service area', 'Checking live availability', 'Ranking by weighted match score'].map((t, i) => (
            <div key={t} className="flex items-center gap-2 text-xs text-slate-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><Check className="h-3 w-3" /></span>
              {t}
              <span className="ml-auto font-mono text-[10px] text-slate-400">{(0.4 + i * 0.3).toFixed(1)}s</span>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // ── Match results ─────────────────────────────────────────────────────────
  if (phase === 'matches' && requestId) {
    return (
      <div className="space-y-5">
        <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge className="bg-emerald-100 text-emerald-700"><Sparkles className="h-3 w-3" /> {matches.length} pros matched</Badge>
            <h2 className="mt-2 text-xl font-bold text-slate-900">Top matches for “{title}”</h2>
            <p className="text-sm text-slate-500">Ranked by our weighted score. Pick one to send the job — they get 15 minutes to accept.</p>
          </div>
          <Btn variant="outline" onClick={() => onDone(requestId)}>Skip & track request</Btn>
        </Card>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map((m) => {
            const p = providers.find((x) => x.id === m.providerId)!;
            return (
              <div key={m.providerId} className="space-y-2">
                <ProviderCard
                  provider={p}
                  score={m.score}
                  quote={m.quote}
                  eta={m.eta}
                  favorite={favorites.includes(p.id)}
                  onToggleFavorite={() => toggleFavorite(p.id)}
                  onOpen={() => toast(`${p.name} · ${p.rating.toFixed(2)}★ · ${p.jobsCompleted} jobs`)}
                  onSelect={() => { selectProvider(requestId, p.id, m.quote); onDone(requestId); }}
                  selectLabel="Choose pro"
                />
                <Card className="p-3">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Score breakdown</p>
                  {Object.entries(m.breakdown).map(([k, v]) => (
                    <div key={k} className="mb-1.5 flex items-center gap-2">
                      <span className="w-20 text-[11px] capitalize text-slate-500">{k}</span>
                      <Progress value={v} className="h-1.5" />
                      <span className="w-8 text-right font-mono text-[10px] text-slate-600">{v}</span>
                    </div>
                  ))}
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Wizard form ───────────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center gap-3">
        <Btn variant="ghost" size="sm" onClick={() => (step === 0 ? onCancel() : setStep((s) => s - 1))}>
          <ArrowLeft className="h-4 w-4" /> {step === 0 ? 'Cancel' : 'Back'}
        </Btn>
        <div className="flex-1">
          <Progress value={((step + 1) / STEPS.length) * 100} />
        </div>
        <span className="font-mono text-xs text-slate-500">{step + 1}/{STEPS.length}</span>
      </div>

      <div className="mb-5 hidden justify-between sm:flex">
        {STEPS.map((s, i) => (
          <div key={s} className={`flex items-center gap-2 text-xs font-semibold ${i === step ? 'text-indigo-600' : i < step ? 'text-emerald-600' : 'text-slate-400'}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${i === step ? 'bg-indigo-600 text-white' : i < step ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
              {i < step ? <Check className="h-3 w-3" /> : i + 1}
            </span>
            {s}
          </div>
        ))}
      </div>

      <Card className="p-6">
        {step === 0 && (
          <>
            <h2 className="text-xl font-bold text-slate-900">What do you need help with?</h2>
            <p className="mt-1 text-sm text-slate-500">Pick the closest category — you can add details next.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`rounded-2xl border-2 p-3.5 text-left transition ${category === c.id ? 'border-indigo-500 bg-indigo-50/70 shadow-md' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white`}>
                    <CategoryIcon icon={c.icon} className="h-5 w-5" />

                  </span>
                  <p className="mt-2 text-xs font-bold text-slate-900">{c.name}</p>
                  <p className="font-mono text-[10px] text-slate-500">avg ${c.avgPrice}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="text-xl font-bold text-slate-900">Describe the job</h2>
            <p className="mt-1 text-sm text-slate-500">Clear detail gets faster, more accurate quotes.</p>
            <div className="mt-5 space-y-4">
              <Field label="Title">
                <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`e.g. ${cat?.name ?? 'Service'} needed this week`} />
              </Field>
              <Field label="Description" hint={`${description.length} characters`}>
                <textarea className={`${inputCls} min-h-[120px]`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What needs doing, access notes, materials, anything a pro should know…" />
              </Field>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Photos</p>
                <div className="flex flex-wrap gap-2">
                  {photos.map((p) => <img key={p} src={p} alt="upload" className="h-20 w-20 rounded-xl object-cover" />)}
                  <button
                    onClick={() => setPhotos((prev) => [...prev, IMAGES.work[prev.length % IMAGES.work.length]])}
                    className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 transition hover:border-indigo-400 hover:text-indigo-500"
                  >
                    <Camera className="h-5 w-5" />
                    <span className="text-[10px] font-semibold">Add</span>
                  </button>
                  <button
                    onClick={() => toast('Voice notes are stubbed in simulator mode')}
                    className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 transition hover:border-indigo-400 hover:text-indigo-500"
                  >
                    <Mic className="h-5 w-5" />
                    <span className="text-[10px] font-semibold">Voice</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-xl font-bold text-slate-900">Where is the job?</h2>
            <p className="mt-1 text-sm text-slate-500">We only share your exact address once a pro is confirmed.</p>
            <div className="mt-5 space-y-4">
              <Field label="Service address">
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input className={`${inputCls} pl-9`} value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
              </Field>
              <Btn variant="outline" size="sm" onClick={() => { setAddress('1180 Folsom St, SoMa, San Francisco'); toast('Using simulated current location'); }}>
                <MapPin className="h-4 w-4" /> Use current location
              </Btn>
              <SimMap height={240} pins={[{ x: 46, y: 62, label: 'Job location', tone: 'emerald' }, { x: 70, y: 38, label: '3 pros nearby' }]} />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-xl font-bold text-slate-900">When should it happen?</h2>
            <p className="mt-1 text-sm text-slate-500">ASAP requests reach pros who are online right now.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SCHEDULES.map((s) => (
                <button key={s} onClick={() => setSchedule(s)} className={`rounded-2xl border-2 px-4 py-5 text-sm font-bold transition ${schedule === s ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}>
                  {s}
                </button>
              ))}
            </div>
            {schedule === 'Custom date' && (
              <div className="mt-4 max-w-xs">
                <Field label="Preferred date">
                  <input type="date" className={inputCls} value={customDate} onChange={(e) => setCustomDate(e.target.value)} />
                </Field>
              </div>
            )}
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-xl font-bold text-slate-900">What is your budget?</h2>
            <p className="mt-1 text-sm text-slate-500">Average for {cat?.name.toLowerCase()} in your area is {money(cat?.avgPrice ?? 100)}.</p>
            <div className="mt-6">
              <div className="flex items-end gap-2">
                <DollarSign className="mb-2 h-6 w-6 text-slate-400" />
                <span className="font-mono text-5xl font-bold tracking-tight text-slate-900">{budget}</span>
              </div>
              <input type="range" min={20} max={1200} step={5} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="mt-5 w-full accent-indigo-600" />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-400"><span>$20</span><span>$1,200</span></div>
              <label className="mt-5 flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                <input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />
                My budget is flexible for the right pro
              </label>
            </div>
          </>
        )}

        {step === 5 && cat && (
          <>
            <h2 className="text-xl font-bold text-slate-900">Review your request</h2>
            <p className="mt-1 text-sm text-slate-500">Everything look right? We will match you instantly.</p>
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.gradient} text-white`}>
                  <CategoryIcon icon={cat.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{title}</p>
                  <p className="text-xs text-slate-500">{cat.name} · {schedule === 'Custom date' ? customDate : schedule}</p>
                </div>
              </div>
              <p className="rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">{description}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[['Location', address], ['Budget', `${money(budget)}${flexible ? ' (flexible)' : ''}`], ['Photos', `${photos.length || 1} attached`]].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k}</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          {step > 0 && <Btn variant="outline" onClick={() => setStep((s) => s - 1)}>Back</Btn>}
          <Btn size="lg" onClick={next}>
            {step === STEPS.length - 1 ? 'Submit request' : 'Continue'} <ArrowRight className="h-4 w-4" />
          </Btn>
        </div>
      </Card>
    </div>
  );
};

export default RequestWizard;
