import React, { useState } from 'react';
import { ArrowRight, Check, MapPin, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Btn, Card, CategoryIcon, Field, inputCls } from './ui';
import { CATEGORIES } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

const Onboarding: React.FC = () => {
  const { session, completeOnboarding } = useTaskly();
  const [step, setStep] = useState(0);
  const [code, setCode] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState('');
  const role = session?.role ?? 'customer';

  const steps = ['Verify phone', 'Location', role === 'provider' ? 'Your services' : 'Your interests'];

  const next = () => {
    setError('');
    if (step === 0 && code.trim() !== '482913') {
      setError('Simulator code is 482913 — tap “Autofill demo code”.');
      return;
    }
    if (step === 2) {
      if (interests.length === 0) { setError('Pick at least one category.'); return; }
      toast.success('Profile complete', { description: 'Your Taskly workspace is ready.' });
      completeOnboarding();
      return;
    }
    setStep((s) => s + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 py-12">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-white">Taskly onboarding</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-indigo-300">step {step + 1} of 3</p>
          </div>
        </div>

        <Card className="p-6">
          <div className="mb-5 flex gap-2">
            {steps.map((s, i) => (
              <div key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-indigo-600' : 'bg-slate-200'}`} />
            ))}
          </div>

          {step === 0 && (
            <>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><Smartphone className="h-6 w-6" /></span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Verify your phone</h1>
              <p className="mt-1 text-sm text-slate-500">We sent a 6-digit code to your number. This is a simulated verification — no SMS is sent.</p>
              <div className="mt-5">
                <Field label="Verification code" error={error}>
                  <input className={`${inputCls} text-center font-mono text-lg tracking-[0.4em]`} maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} placeholder="______" />
                </Field>
                <Btn variant="ghost" size="sm" className="mt-2" onClick={() => setCode('482913')}>Autofill demo code</Btn>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><MapPin className="h-6 w-6" /></span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Enable location</h1>
              <p className="mt-1 text-sm text-slate-500">Taskly uses your area to rank nearby pros. In simulator mode we use a fixed San Francisco location.</p>
              <div className="mt-5 space-y-2">
                {['SoMa, San Francisco (simulated)', 'Allow while using the app', 'Never share exact address until booking'].map((t) => (
                  <div key={t} className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
                    <Check className="h-4 w-4 text-emerald-500" /> {t}
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><ShieldCheck className="h-6 w-6" /></span>
              <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
                {role === 'provider' ? 'Which services do you offer?' : 'What are you likely to book?'}
              </h1>
              <p className="mt-1 text-sm text-slate-500">Pick as many as you like — this personalises your home feed and matching.</p>
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CATEGORIES.slice(0, 12).map((c) => {
                  const on = interests.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => setInterests((prev) => (on ? prev.filter((x) => x !== c.id) : [...prev, c.id]))}
                      className={`flex items-center gap-2 rounded-2xl border-2 p-3 text-left transition ${on ? 'border-indigo-500 bg-indigo-50/70' : 'border-slate-200 hover:border-slate-300'}`}
                    >
                      <span className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${c.gradient} text-white`}>
                        <CategoryIcon icon={c.icon} className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-slate-900">{c.name}</span>
                    </button>
                  );
                })}
              </div>
              {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
            </>
          )}

          <div className="mt-6 flex items-center justify-between">
            <Btn variant="ghost" onClick={completeOnboarding}>Skip for now</Btn>
            <Btn size="lg" onClick={next}>{step === 2 ? 'Enter Taskly' : 'Continue'} <ArrowRight className="h-4 w-4" /></Btn>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
