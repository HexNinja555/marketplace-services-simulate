import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCheck, Image as ImageIcon, Search, Send } from 'lucide-react';
import { Avatar, Btn, Card, EmptyState, inputCls } from './ui';
import { IMAGES, Role, clockTime, timeAgo } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';

const QUICK_REPLIES = ['On my way 🙂', 'Can you share a photo?', 'Sounds good — confirmed.', 'What time works for you?', 'Thanks!'];

const Chat: React.FC<{ role: Role; initialConversationId?: string | null }> = ({ role, initialConversationId }) => {
  const { session, conversations, messages, providers, customers, sendMessage, markConversationRead } = useTaskly();
  const me = session!.userId;

  const myConvs = useMemo(() => {
    const list = conversations.filter((c) => (role === 'customer' ? c.customerId === me : c.providerId === me));
    const fallback = conversations.slice(0, 8);
    return (list.length ? list : fallback).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  }, [conversations, me, role]);

  const [activeId, setActiveId] = useState<string | null>(initialConversationId ?? myConvs[0]?.id ?? null);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (initialConversationId) setActiveId(initialConversationId); }, [initialConversationId]);
  useEffect(() => { if (activeId) markConversationRead(activeId); }, [activeId, markConversationRead]);

  const active = myConvs.find((c) => c.id === activeId) ?? myConvs[0];
  const thread = useMemo(
    () => messages.filter((m) => m.conversationId === active?.id).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)),
    [messages, active?.id]
  );

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [thread.length, typing]);

  const counterparty = (convId: string) => {
    const c = conversations.find((x) => x.id === convId);
    if (!c) return { name: 'Unknown', avatar: IMAGES.avatars[0] };
    if (role === 'customer') {
      const p = providers.find((x) => x.id === c.providerId);
      return { name: p?.name ?? 'Pro', avatar: p?.avatar ?? IMAGES.avatars[0] };
    }
    const cu = customers.find((x) => x.id === c.customerId);
    return { name: cu?.name ?? 'Customer', avatar: cu?.avatar ?? IMAGES.avatars[3] };
  };

  const send = (body: string) => {
    if (!body.trim() || !active) return;
    sendMessage(active.id, body.trim());
    setDraft('');
    setTyping(true);
    setTimeout(() => setTyping(false), 1900);
  };

  const attach = () => {
    if (!active) return;
    sendMessage(active.id, 'Here is a photo of the area.', IMAGES.work[Math.floor(Math.random() * IMAGES.work.length)]);
  };

  const filtered = myConvs.filter((c) => counterparty(c.id).name.toLowerCase().includes(query.toLowerCase()));

  if (!myConvs.length || !active) {
    return <EmptyState title="No conversations yet" body="Once a job is matched you can message directly here." />;
  }

  const cp = counterparty(active.id);

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Card className="flex max-h-[74vh] flex-col overflow-hidden">
        <div className="border-b border-slate-100 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-9`} placeholder="Search conversations" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.map((c) => {
            const person = counterparty(c.id);
            const last = messages.filter((m) => m.conversationId === c.id).slice(-1)[0];
            const unread = messages.filter((m) => m.conversationId === c.id && !m.read && m.senderId !== me).length;
            return (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`flex w-full items-center gap-3 border-b border-slate-50 px-3.5 py-3 text-left transition ${c.id === active.id ? 'bg-indigo-50/70' : 'hover:bg-slate-50'}`}
              >
                <div className="relative">
                  <Avatar src={person.avatar} alt={person.name} size={40} />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{person.name}</p>
                    <span className="shrink-0 text-[10px] text-slate-400">{last ? timeAgo(last.createdAt) : ''}</span>
                  </div>
                  <p className="truncate text-xs text-slate-500">{last?.body ?? 'Start the conversation'}</p>
                </div>
                {unread > 0 && <span className="ml-1 rounded-full bg-indigo-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">{unread}</span>}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex max-h-[74vh] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <Avatar src={cp.avatar} alt={cp.name} size={40} />
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-900">{cp.name}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online now
            </p>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[10px] text-slate-500">{active.requestId ?? 'general'}</span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
          {thread.map((m) => {
            const mine = m.senderId === me;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${mine ? 'rounded-br-md bg-indigo-600 text-white' : 'rounded-bl-md bg-white text-slate-800'}`}>
                  {m.image && <img src={m.image} alt="attachment" loading="lazy" className="mb-2 h-36 w-full rounded-xl object-cover" />}
                  <p className="leading-relaxed">{m.body}</p>
                  <p className={`mt-1 flex items-center justify-end gap-1 font-mono text-[10px] ${mine ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {clockTime(m.createdAt)}
                    {mine && (m.read ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
                  </p>
                </div>
              </div>
            );
          })}
          {typing && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((q) => (
              <button key={q} onClick={() => send(q)} className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700">
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(draft); }}
            className="flex items-center gap-2"
          >
            <button type="button" onClick={attach} aria-label="Attach image" className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50">
              <ImageIcon className="h-4 w-4" />
            </button>
            <input className={inputCls} placeholder="Write a message…" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <Btn type="submit" disabled={!draft.trim()}><Send className="h-4 w-4" /> Send</Btn>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default Chat;
