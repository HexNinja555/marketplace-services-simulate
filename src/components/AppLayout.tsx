import React from 'react';
import { BellRing, MapPinned, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { TasklyProvider, useTaskly } from '@/lib/tasklyStore';
import Welcome from '@/components/taskly/Welcome';
import Shell from '@/components/taskly/Shell';
import Onboarding from '@/components/taskly/Onboarding';
import { APP_CONFIG, BRAND, DEMO_ACCOUNTS } from '@/data/taskly';

const FLAGS = [
  { icon: <Sparkles className="h-3.5 w-3.5" />, label: `APP_MODE=${APP_CONFIG.APP_MODE}` },
  { icon: <Wallet className="h-3.5 w-3.5" />, label: `PAYMENT_MODE=${APP_CONFIG.PAYMENT_MODE}` },
  { icon: <MapPinned className="h-3.5 w-3.5" />, label: `MAP_MODE=${APP_CONFIG.MAP_MODE}` },
  { icon: <BellRing className="h-3.5 w-3.5" />, label: `NOTIFICATION_MODE=${APP_CONFIG.NOTIFICATION_MODE}` },
];

/** Renders the active Taskly experience: landing → onboarding → role workspace. */
const TasklyExperience: React.FC = () => {
  const { session, needsOnboarding } = useTaskly();
  if (!session) return <Welcome />;
  if (needsOnboarding) return <Onboarding />;
  return <Shell />;
};

const AppLayout: React.FC = () => (
  <TasklyProvider>
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 antialiased">
      {/* Simulator status ribbon */}
      <div className="w-full bg-slate-950 px-4 py-1.5 text-white sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {BRAND.name} · {BRAND.tagline}
          </p>
          <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 md:flex">
            {FLAGS.map((f) => (
              <span key={f.label} className="flex items-center gap-1 font-mono text-[10px] text-slate-300">
                {f.icon} {f.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main application surface: customer app, provider app or admin console */}
      <main>
        <TasklyExperience />
      </main>

      {/* Demo credentials bar — always available for investor / QA walkthroughs */}
      <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Demo accounts · password {DEMO_ACCOUNTS.customer.password}
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(DEMO_ACCOUNTS).map(([role, acc]) => (
              <span key={role} className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[10px] text-slate-600">
                {role}: {acc.email}
              </span>
            ))}
          </div>
          <p className="font-mono text-[10px] text-slate-400">
            Seeded: 50 customers · 100 pros · 200 requests · 500 reviews · 1,000 messages
          </p>
        </div>
      </footer>
    </div>
  </TasklyProvider>
);

export default AppLayout;
