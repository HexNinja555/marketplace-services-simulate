import React from 'react';
import {
  Sparkles, Droplet, Zap, Truck, Package, Scissors, Wrench, BookOpen, Camera, PawPrint,
  Leaf, Paintbrush, Hammer, Plug, Wind, Shirt, ChefHat, Dumbbell, Laptop, Car, Star, Check,
  MapPin, Navigation, Inbox, ShieldCheck, X,
} from 'lucide-react';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles, droplet: Droplet, zap: Zap, truck: Truck, package: Package, scissors: Scissors,
  wrench: Wrench, book: BookOpen, camera: Camera, paw: PawPrint, leaf: Leaf, brush: Paintbrush,
  hammer: Hammer, plug: Plug, wind: Wind, shirt: Shirt, chef: ChefHat, dumbbell: Dumbbell,
  laptop: Laptop, car: Car,
};

export const CategoryIcon: React.FC<{ icon: string; className?: string }> = ({ icon, className = 'h-5 w-5' }) => {
  const C = ICONS[icon] ?? Sparkles;
  return <C className={className} />;
};

export const Card: React.FC<{ className?: string; children: React.ReactNode; onClick?: () => void }> = ({ className = '', children, onClick }) => (
  <div
    onClick={onClick}
    className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_-8px_rgba(16,24,40,0.10)] ${onClick ? 'cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(16,24,40,0.06),0_16px_36px_-12px_rgba(79,70,229,0.22)]' : ''} ${className}`}
  >
    {children}
  </div>
);

type BtnProps = {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
  full?: boolean;
};

export const Btn: React.FC<BtnProps> = ({ children, onClick, variant = 'primary', size = 'md', className = '', disabled, type = 'button', full }) => {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-6 py-3.5 text-base' }[size];
  const variants = {
    primary: 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-700',
    secondary: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600',
    ghost: 'text-slate-600 hover:bg-slate-100',
    outline: 'border border-slate-300 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/60',
    danger: 'bg-rose-500 text-white hover:bg-rose-600',
    dark: 'bg-slate-900 text-white hover:bg-slate-800',
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes} ${variants} ${full ? 'w-full' : ''} ${className}`}>
      {children}
    </button>
  );
};

export const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = 'bg-slate-100 text-slate-700' }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${className}`}>{children}</span>
);

export const Stars: React.FC<{ value: number; size?: number; className?: string }> = ({ value, size = 14, className = '' }) => (
  <span className={`inline-flex items-center gap-0.5 ${className}`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
    ))}
  </span>
);

export const Avatar: React.FC<{ src: string; alt: string; size?: number; ring?: boolean; className?: string }> = ({ src, alt, size = 44, ring, className = '' }) => (
  <img
    src={src}
    alt={alt}
    loading="lazy"
    width={size}
    height={size}
    style={{ width: size, height: size }}
    className={`shrink-0 rounded-full object-cover ${ring ? 'ring-2 ring-white shadow-md' : ''} ${className}`}
  />
);

export const Verified: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <span title="Verified pro" className="inline-flex items-center text-indigo-600">
    <ShieldCheck className={className} />
  </span>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />
);

export const CardSkeleton: React.FC = () => (
  <Card className="p-4">
    <div className="flex gap-3">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
    <Skeleton className="mt-4 h-24 w-full rounded-xl" />
  </Card>
);

export const StatCard: React.FC<{ label: string; value: string; sub?: string; icon?: React.ReactNode; tone?: 'indigo' | 'emerald' | 'amber' | 'slate' }> = ({ label, value, sub, icon, tone = 'indigo' }) => {
  const tones = {
    indigo: 'from-indigo-500/10 to-indigo-500/0 text-indigo-600',
    emerald: 'from-emerald-500/10 to-emerald-500/0 text-emerald-600',
    amber: 'from-amber-500/10 to-amber-500/0 text-amber-600',
    slate: 'from-slate-500/10 to-slate-500/0 text-slate-600',
  }[tone];
  return (
    <Card className={`relative overflow-hidden bg-gradient-to-br p-5 ${tones}`}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        {icon && <span className="opacity-80">{icon}</span>}
      </div>
      <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </Card>
  );
};

export const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="mb-4 flex items-end justify-between gap-4">
    <div>
      <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Modal: React.FC<{ open: boolean; onClose: () => void; children: React.ReactNode; title?: string; wide?: boolean }> = ({ open, onClose, children, title, wide }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center">
      <div className={`my-8 w-full ${wide ? 'max-w-4xl' : 'max-w-lg'} animate-[fadeUp_.25s_ease-out] rounded-[24px] bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; body: string; action?: React.ReactNode; icon?: React.ReactNode }> = ({ title, body, action, icon }) => (
  <Card className="flex flex-col items-center px-6 py-14 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-emerald-500/10 text-indigo-500">
      {icon ?? <Inbox className="h-7 w-7" />}
    </div>
    <h3 className="text-base font-bold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>
    {action && <div className="mt-5">{action}</div>}
  </Card>
);

export const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string; error?: string }> = ({ label, children, hint, error }) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
    {children}
    {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
  </label>
);

export const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10';

export const Progress: React.FC<{ value: number; className?: string; tone?: string }> = ({ value, className = 'h-2', tone = 'bg-indigo-600' }) => (
  <div className={`w-full overflow-hidden rounded-full bg-slate-200 ${className}`}>
    <div className={`h-full rounded-full ${tone} transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
);

/** Simulated map canvas — grid streets, markers, optional animated route. */
export const SimMap: React.FC<{
  height?: number;
  pins?: { x: number; y: number; label?: string; tone?: 'indigo' | 'emerald' | 'amber' }[];
  route?: { progress: number } | null;
  className?: string;
}> = ({ height = 220, pins = [], route = null, className = '' }) => {
  const tones = { indigo: 'bg-indigo-600', emerald: 'bg-emerald-500', amber: 'bg-amber-500' };
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-[#EEF2F7] ${className}`} style={{ height }}>
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(0deg, rgba(148,163,184,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,.25) 1px, transparent 1px), linear-gradient(0deg, rgba(148,163,184,.5) 2px, transparent 2px)',
          backgroundSize: '28px 28px, 28px 28px, 140px 140px',
        }}
      />
      <div className="absolute -left-10 top-1/3 h-16 w-[140%] -rotate-6 bg-emerald-200/40 blur-[2px]" />
      <div className="absolute bottom-4 left-0 h-10 w-[130%] rotate-3 bg-sky-200/50 blur-[1px]" />
      {route && (
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M18,78 C36,70 40,46 62,40 C76,36 80,28 84,22" fill="none" stroke="#4F46E5" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.85" />
        </svg>
      )}
      {pins.map((p, i) => (
        <div key={i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <div className="flex flex-col items-center">
            {p.label && <span className="mb-1 whitespace-nowrap rounded-lg bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow">{p.label}</span>}
            <span className={`flex h-6 w-6 items-center justify-center rounded-full ${tones[p.tone ?? 'indigo']} text-white shadow-lg ring-4 ring-white/70`}>
              {p.tone === 'emerald' ? <MapPin className="h-3.5 w-3.5" /> : <Navigation className="h-3.5 w-3.5" />}
            </span>
          </div>
        </div>
      ))}
      <span className="absolute bottom-2 right-2 rounded-md bg-white/85 px-2 py-0.5 text-[10px] font-medium text-slate-500">MAP_MODE=SIMULATION</span>
    </div>
  );
};

export const CheckPill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
    <Check className="h-3 w-3" /> {children}
  </span>
);
