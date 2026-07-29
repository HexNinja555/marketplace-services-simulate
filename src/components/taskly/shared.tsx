import React from 'react';
import { Heart, MapPin, Clock, Star, ChevronRight, Check } from 'lucide-react';
import { Avatar, Badge, Btn, Card, CategoryIcon, Stars, Verified } from './ui';
import { LIFECYCLE, ProviderProfile, STATUS_STYLE, ServiceRequest, categoryById, dateLabel, money, statusIndex, timeAgo } from '@/data/taskly';

export const StatusBadge: React.FC<{ status: ServiceRequest['status'] }> = ({ status }) => {
  const s = STATUS_STYLE[status];
  return <Badge className={s.cls}>{s.label}</Badge>;
};

export const CategoryChip: React.FC<{ id: string }> = ({ id }) => {
  const cat = categoryById(id);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
      <CategoryIcon icon={cat.icon} className="h-3 w-3" /> {cat.name}
    </span>
  );
};

export const ProviderCard: React.FC<{
  provider: ProviderProfile;
  onOpen: () => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  score?: number;
  quote?: number;
  eta?: number;
  onSelect?: () => void;
  selectLabel?: string;
}> = ({ provider, onOpen, favorite, onToggleFavorite, score, quote, eta, onSelect, selectLabel = 'Request quote' }) => (
  <Card className="group flex flex-col overflow-hidden">
    <div className="relative">
      <img src={provider.portfolio[0]} alt={`${provider.name} work sample`} loading="lazy" className="h-32 w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 to-transparent" />
      {onToggleFavorite && (
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
          aria-label={favorite ? 'Remove favorite' : 'Save provider'}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow transition hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${favorite ? 'fill-rose-500 text-rose-500' : 'text-slate-500'}`} />
        </button>
      )}
      {typeof score === 'number' && (
        <span className="absolute left-3 top-3 rounded-full bg-indigo-600 px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-lg">
          {score.toFixed(1)} match
        </span>
      )}
      <div className="absolute -bottom-6 left-4">
        <Avatar src={provider.avatar} alt={provider.name} size={52} ring />
      </div>
    </div>
    <div className="flex flex-1 flex-col p-4 pt-8">
      <div className="flex items-center gap-1.5">
        <h3 className="truncate text-sm font-bold text-slate-900">{provider.name}</h3>
        {provider.verified && <Verified className="h-3.5 w-3.5" />}
      </div>
      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{provider.headline}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-mono font-semibold">{provider.rating.toFixed(2)}</span>
          <span className="text-slate-400">({provider.reviewCount})</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-mono">{provider.distance} mi</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-mono">{provider.responseMins}m</span>
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <div>
          <p className="font-mono text-sm font-bold text-slate-900">
            {quote ? money(quote) : `${money(provider.priceLow)}–${money(provider.priceHigh)}`}
          </p>
          <p className="text-[11px] text-slate-400">{quote ? `est. arrival ${eta}m` : `${provider.jobsCompleted} jobs done`}</p>
        </div>
        <div className="flex gap-2">
          <Btn size="sm" variant="outline" onClick={onOpen}>View</Btn>
          {onSelect && <Btn size="sm" onClick={onSelect}>{selectLabel}</Btn>}
        </div>
      </div>
    </div>
  </Card>
);

export const ProviderRow: React.FC<{ provider: ProviderProfile; onOpen: () => void; right?: React.ReactNode }> = ({ provider, onOpen, right }) => (
  <Card className="flex items-center gap-3 p-3.5" onClick={onOpen}>
    <Avatar src={provider.avatar} alt={provider.name} size={44} />
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        <p className="truncate text-sm font-semibold text-slate-900">{provider.name}</p>
        {provider.verified && <Verified className="h-3.5 w-3.5" />}
      </div>
      <p className="truncate text-xs text-slate-500">{provider.headline}</p>
      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
        <Stars value={provider.rating} size={11} />
        <span className="font-mono">{provider.rating.toFixed(2)}</span>
        <span>·</span>
        <span className="font-mono">{provider.distance} mi</span>
      </div>
    </div>
    {right ?? <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />}
  </Card>
);

export const RequestCard: React.FC<{
  request: ServiceRequest;
  providerName?: string;
  providerAvatar?: string;
  onOpen: () => void;
  compact?: boolean;
}> = ({ request, providerName, providerAvatar, onOpen, compact }) => {
  const cat = categoryById(request.category);
  const pct = ((statusIndex(request.status) + 1) / LIFECYCLE.length) * 100;
  return (
    <Card className="overflow-hidden" onClick={onOpen}>
      <div className="flex gap-4 p-4">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.gradient} text-white shadow-md`}>
          <CategoryIcon icon={cat.icon} className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900">{request.title}</h3>
              <p className="mt-0.5 truncate text-xs text-slate-500">{request.address}</p>
            </div>
            <StatusBadge status={request.status} />
          </div>
          {!compact && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="font-mono font-semibold text-slate-900">{money(request.quote ?? request.budget)}</span>
              <span>{request.scheduleLabel}</span>
              <span className="text-slate-400">created {timeAgo(request.createdAt)}</span>
            </div>
          )}
          {providerName && (
            <div className="mt-3 flex items-center gap-2">
              {providerAvatar && <Avatar src={providerAvatar} alt={providerName} size={22} />}
              <span className="text-xs text-slate-600">
                with <span className="font-semibold text-slate-800">{providerName}</span>
              </span>
            </div>
          )}
          {request.status !== 'CANCELLED' && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${request.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-indigo-500'} transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export const Timeline: React.FC<{ request: ServiceRequest }> = ({ request }) => {
  const current = statusIndex(request.status);
  return (
    <ol className="relative space-y-0">
      {LIFECYCLE.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const entry = request.timeline.find((t) => t.status === step.status);
        return (
          <li key={step.status} className="flex gap-4 pb-5 last:pb-0">
            <div className="relative flex flex-col items-center">
              <span
                className={`z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-all ${
                  done ? 'border-emerald-500 bg-emerald-500 text-white' : active ? 'animate-pulse border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-400'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              {i < LIFECYCLE.length - 1 && <span className={`absolute top-7 h-full w-0.5 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
            </div>
            <div className="pt-0.5">
              <p className={`text-sm font-semibold ${active ? 'text-indigo-700' : done ? 'text-slate-900' : 'text-slate-400'}`}>{step.label}</p>
              <p className="text-xs text-slate-500">{step.hint}</p>
              {entry && <p className="mt-0.5 font-mono text-[11px] text-slate-400">{dateLabel(entry.at)} · {timeAgo(entry.at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
