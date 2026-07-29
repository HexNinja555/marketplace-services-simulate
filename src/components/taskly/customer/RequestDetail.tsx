import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, MapPin, MessageSquare, Phone, Receipt, Shield, Star, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Badge, Btn, Card, Field, Modal, Progress, SimMap, Stars, Verified, inputCls } from '../ui';
import { CategoryChip, StatusBadge, Timeline } from '../shared';
import { LIFECYCLE, ServiceRequest, categoryById, dateLabel, money, statusIndex } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

const ReviewModal: React.FC<{ request: ServiceRequest; open: boolean; onClose: () => void }> = ({ request, open, onClose }) => {
  const { submitReview } = useTaskly();
  const [rating, setRating] = useState(5);
  const [quality, setQuality] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [reliability, setReliability] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const row = (label: string, value: number, set: (n: number) => void) => (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <span className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} onClick={() => set(i)} aria-label={`${label} ${i} stars`}>
            <Star className={`h-5 w-5 transition ${i <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300 hover:text-amber-300'}`} />
          </button>
        ))}
      </span>
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} title="Rate your experience">
      <div className="space-y-3">
        {row('Overall', rating, setRating)}
        {row('Quality of work', quality, setQuality)}
        {row('Communication', communication, setCommunication)}
        {row('Reliability', reliability, setReliability)}
        <Field label="Your review">
          <textarea className={`${inputCls} min-h-[100px]`} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What stood out about this job?" />
        </Field>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
        <Btn
          full
          size="lg"
          onClick={() => {
            if (comment.trim().length < 10) { setError('Please write at least 10 characters.'); return; }
            submitReview({ requestId: request.id, providerId: request.providerId!, rating, quality, communication, reliability, comment: comment.trim() });
            onClose();
          }}
        >
          Submit review
        </Btn>
      </div>
    </Modal>
  );
};

const CheckoutModal: React.FC<{ request: ServiceRequest; open: boolean; onClose: () => void }> = ({ request, open, onClose }) => {
  const { paymentApi, advanceStatus, providers, pushNotification } = useTaskly();
  const [state, setState] = useState<'idle' | 'processing' | 'done' | 'failed'>('idle');
  const provider = providers.find((p) => p.id === request.providerId);
  const amount = request.quote ?? request.budget;
  const fee = parseFloat((amount * 0.12).toFixed(2));

  const pay = async () => {
    setState('processing');
    try {
      const p = await paymentApi.createPayment({ requestId: request.id, amount: amount + fee, customerId: request.customerId, providerId: request.providerId! });
      await paymentApi.confirmPayment(p.id);
      setState('done');
      advanceStatus(request.id, 'COMPLETED');
      pushNotification({ audience: 'provider', title: 'Payment received', body: `${money(amount)} released to your balance.`, kind: 'payment' });
      toast.success('Payment complete (simulated)');
    } catch {
      setState('failed');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Checkout">
      {state === 'done' ? (
        <div className="py-6 text-center">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/30" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30">
              <CheckCircle2 className="h-8 w-8" />
            </span>
          </div>
          <h3 className="mt-5 text-lg font-bold text-slate-900">Payment complete</h3>
          <p className="mt-1 text-sm text-slate-500">{money(amount + fee)} charged to Demo Card •••• 4242</p>
          <Card className="mt-5 p-4 text-left">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"><Receipt className="h-3.5 w-3.5" /> Receipt</p>
            {[['Service', request.title], ['Provider', provider?.name ?? '—'], ['Subtotal', money(amount)], ['Platform fee', money(fee)], ['Total', money(amount + fee)]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-slate-100 py-1.5 text-sm last:border-0">
                <span className="text-slate-500">{k}</span>
                <span className="font-medium text-slate-900">{v}</span>
              </div>
            ))}
          </Card>
          <Btn full className="mt-5" onClick={onClose}>Done</Btn>
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              {provider && <Avatar src={provider.avatar} alt={provider.name} size={44} />}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">{request.title}</p>
                <p className="text-xs text-slate-500">{provider?.name} · {categoryById(request.category).name}</p>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Agreed quote</span><span className="font-mono font-semibold">{money(amount)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Platform fee (12%)</span><span className="font-mono">{money(fee)}</span></div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold"><span>Total</span><span className="font-mono">{money(amount + fee)}</span></div>
            </div>
          </Card>
          <div className="flex items-center gap-3 rounded-xl border-2 border-indigo-500 bg-indigo-50/60 p-3.5">
            <CreditCard className="h-5 w-5 text-indigo-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">Demo Card •••• 4242</p>
              <p className="text-[11px] text-slate-500">PAYMENT_MODE=MOCK · no real charge</p>
            </div>
            <Badge className="bg-white text-indigo-700">Default</Badge>
          </div>
          {state === 'failed' && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">Simulated failure. Try again.</p>}
          <Btn full size="lg" onClick={pay} disabled={state === 'processing'}>
            {state === 'processing' ? 'Processing…' : `Pay ${money(amount + fee)}`}
          </Btn>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400"><Shield className="h-3.5 w-3.5" /> Funds are held until you confirm the job is done.</p>
        </div>
      )}
    </Modal>
  );
};

const RequestDetail: React.FC<{ requestId: string; onBack: () => void; onOpenChat: (conversationId: string) => void; onOpenProvider: (providerId: string) => void }> = ({ requestId, onBack, onOpenChat, onOpenProvider }) => {
  const { requests, providers, reviews, advanceStatus, cancelRequest, ensureConversation, session } = useTaskly();
  const request = requests.find((r) => r.id === requestId);
  const [payOpen, setPayOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [etaProgress, setEtaProgress] = useState(15);

  useEffect(() => {
    if (request?.status !== 'ON_THE_WAY') return;
    const t = setInterval(() => setEtaProgress((p) => Math.min(95, p + 7)), 1200);
    return () => clearInterval(t);
  }, [request?.status]);

  if (!request) return null;
  const provider = providers.find((p) => p.id === request.providerId);
  const cat = categoryById(request.category);
  const idx = statusIndex(request.status);
  const review = reviews.find((r) => r.requestId === request.id);
  const eta = Math.max(1, Math.round(12 - (etaProgress / 100) * 11));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Btn variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="h-4 w-4" /> Back to requests</Btn>
        <StatusBadge status={request.status} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <img src={request.photos[0]} alt={request.title} loading="lazy" className="h-44 w-full object-cover" />
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryChip id={request.category} />
                <span className="font-mono text-[11px] text-slate-400">{request.id}</span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{request.title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{request.description}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[['Budget', money(request.budget)], ['Quote', request.quote ? money(request.quote) : 'Pending'], ['Schedule', request.scheduleLabel]].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-slate-50 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k}</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{v}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> {request.address}</p>
            </div>
          </Card>

          {(request.status === 'ON_THE_WAY' || request.status === 'ARRIVED' || request.status === 'IN_PROGRESS') && (
            <Card className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Live tracking</h2>
                <Badge className="bg-sky-100 text-sky-700">
                  {request.status === 'ON_THE_WAY' ? `Arriving in ~${eta} min` : request.status === 'ARRIVED' ? 'Pro has arrived' : 'Work in progress'}
                </Badge>
              </div>
              <SimMap
                height={260}
                route={request.status === 'ON_THE_WAY' ? { progress: etaProgress } : null}
                pins={[
                  { x: 18, y: 78, label: provider?.name ?? 'Pro', tone: 'indigo' },
                  { x: 84, y: 24, label: 'You', tone: 'emerald' },
                ]}
              />
              <div className="mt-3">
                <Progress value={request.status === 'ON_THE_WAY' ? etaProgress : 100} tone="bg-sky-500" />
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500">
                  <span>{provider?.distance ?? 2.4} mi away</span>
                  <span>ETA {eta} min</span>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <h2 className="mb-4 text-base font-bold text-slate-900">Job timeline</h2>
            <Timeline request={request} />
          </Card>

          {review && (
            <Card className="p-5">
              <h2 className="mb-3 text-base font-bold text-slate-900">Your review</h2>
              <div className="flex items-center gap-2"><Stars value={review.rating} /><span className="font-mono text-sm font-bold">{review.rating}.0</span></div>
              <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
              <p className="mt-2 font-mono text-[11px] text-slate-400">{dateLabel(review.createdAt)}</p>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          {provider ? (
            <Card className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Your pro</p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar src={provider.avatar} alt={provider.name} size={56} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-slate-900">{provider.name}</p>
                    {provider.verified && <Verified className="h-4 w-4" />}
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Stars value={provider.rating} size={11} /> <span className="font-mono">{provider.rating.toFixed(2)}</span> · {provider.jobsCompleted} jobs
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Btn variant="outline" size="sm" onClick={() => onOpenChat(ensureConversation(request.customerId, provider.id, request.id))}>
                  <MessageSquare className="h-4 w-4" /> Message
                </Btn>
                <Btn variant="outline" size="sm" onClick={() => toast('Calling is stubbed in simulator mode')}><Phone className="h-4 w-4" /> Call</Btn>
              </div>
              <Btn full className="mt-2" size="sm" variant="ghost" onClick={() => onOpenProvider(provider.id)}>View full profile</Btn>
            </Card>
          ) : (
            <Card className="p-5">
              <p className="text-sm font-bold text-slate-900">Matching in progress</p>
              <p className="mt-1 text-xs text-slate-500">We are scoring nearby pros for this request. You will be notified when quotes arrive.</p>
            </Card>
          )}

          <Card className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Next step</p>
            <div className="mt-3 space-y-2">
              {request.status === 'WORK_COMPLETED' && (
                <Btn full variant="secondary" onClick={() => advanceStatus(request.id, 'PAYMENT_PENDING')}>Confirm work is done</Btn>
              )}
              {request.status === 'PAYMENT_PENDING' && <Btn full onClick={() => setPayOpen(true)}><CreditCard className="h-4 w-4" /> Pay {money(request.quote ?? request.budget)}</Btn>}
              {request.status === 'COMPLETED' && !review && <Btn full variant="secondary" onClick={() => setReviewOpen(true)}><Star className="h-4 w-4" /> Leave a review</Btn>}
              {request.status === 'COMPLETED' && review && <p className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">This job is closed. Thanks for reviewing your pro.</p>}
              {idx < statusIndex('WORK_COMPLETED') && request.status !== 'CANCELLED' && (
                <>
                  <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">{LIFECYCLE[Math.min(idx + 1, LIFECYCLE.length - 1)].hint}</p>
                  <Btn full variant="outline" onClick={() => cancelRequest(request.id)}><XCircle className="h-4 w-4" /> Cancel request</Btn>
                </>
              )}
              {request.status === 'CANCELLED' && <p className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">This request was cancelled.</p>}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Request meta</p>
            <div className="mt-3 space-y-2 text-sm">
              {[['Category', cat.name], ['Created', dateLabel(request.createdAt)], ['Flexible budget', request.flexible ? 'Yes' : 'No'], ['Customer', session?.name ?? request.customerName]].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-slate-100 pb-1.5 last:border-0">
                  <span className="text-slate-500">{k}</span><span className="font-medium text-slate-800">{v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <CheckoutModal request={request} open={payOpen} onClose={() => setPayOpen(false)} />
      {provider && <ReviewModal request={request} open={reviewOpen} onClose={() => setReviewOpen(false)} />}
    </div>
  );
};

export default RequestDetail;
