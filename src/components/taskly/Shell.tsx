import React, { useMemo, useState } from 'react';
import {
  Bell, Briefcase, CalendarDays, CreditCard, Heart, Home, LayoutDashboard, LogOut, MessageSquare,
  Search, Settings, ShieldCheck, Sparkles, Star, Users, WifiOff, ClipboardList, BarChart3, Menu, X, RefreshCw,
} from 'lucide-react';
import { Avatar, Badge, Btn, Card } from './ui';
import { APP_CONFIG, BRAND, Role, timeAgo } from '@/data/taskly';
import { useTaskly } from '@/lib/tasklyStore';
import CustomerApp, { CustomerTab } from './customer/CustomerApp';
import ProviderApp, { ProviderTab } from './provider/ProviderApp';
import AdminApp, { AdminTab } from './admin/AdminApp';


type NavItem = { key: string; label: string; icon: React.ReactNode };

const CUSTOMER_NAV: NavItem[] = [
  { key: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
  { key: 'browse', label: 'Browse pros', icon: <Search className="h-4 w-4" /> },
  { key: 'requests', label: 'My requests', icon: <ClipboardList className="h-4 w-4" /> },
  { key: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" /> },
  { key: 'favorites', label: 'Favorites', icon: <Heart className="h-4 w-4" /> },
  { key: 'profile', label: 'Profile', icon: <Settings className="h-4 w-4" /> },
];

const PROVIDER_NAV: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { key: 'jobs', label: 'My jobs', icon: <Briefcase className="h-4 w-4" /> },
  { key: 'calendar', label: 'Calendar', icon: <CalendarDays className="h-4 w-4" /> },
  { key: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" /> },
  { key: 'profile', label: 'Profile', icon: <Settings className="h-4 w-4" /> },
];

const ADMIN_NAV: NavItem[] = [
  { key: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { key: 'users', label: 'Customers', icon: <Users className="h-4 w-4" /> },
  { key: 'providers', label: 'Providers', icon: <ShieldCheck className="h-4 w-4" /> },
  { key: 'requests', label: 'Requests', icon: <ClipboardList className="h-4 w-4" /> },
  { key: 'payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
  { key: 'reviews', label: 'Reviews', icon: <Star className="h-4 w-4" /> },
  { key: 'analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
  { key: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

const WORKSPACES: { role: Role; label: string }[] = [
  { role: 'customer', label: 'Customer app' },
  { role: 'provider', label: 'Provider app' },
  { role: 'admin', label: 'Admin console' },
];

const Shell: React.FC = () => {
  const { session, signInAs, signOut, notifications, markNotificationRead, markAllRead, online, syncing, dbReady, refresh } = useTaskly();

  const role = session!.role;
  const [customerTab, setCustomerTab] = useState<CustomerTab>('home');
  const [providerTab, setProviderTab] = useState<ProviderTab>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navSeq, setNavSeq] = useState(0);

  const nav = role === 'customer' ? CUSTOMER_NAV : role === 'provider' ? PROVIDER_NAV : ADMIN_NAV;
  const activeKey = role === 'customer' ? customerTab : role === 'provider' ? providerTab : adminTab;
  const setActive = (k: string) => {
    if (role === 'customer') setCustomerTab(k as CustomerTab);
    else if (role === 'provider') setProviderTab(k as ProviderTab);
    else setAdminTab(k as AdminTab);
    setNavSeq((n) => n + 1);
    setMenuOpen(false);
  };


  const myNotifs = useMemo(() => notifications.filter((n) => n.audience === role), [notifications, role]);
  const unread = myNotifs.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {!online && (
        <div className="flex items-center justify-center gap-2 bg-amber-500 py-1.5 text-xs font-semibold text-white">
          <WifiOff className="h-3.5 w-3.5" /> You are offline — cached data is shown and actions will retry automatically.
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:px-6">
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle navigation">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="hidden sm:block">
              <p className="text-sm font-extrabold tracking-tight text-slate-900">{BRAND.name}</p>
              <p className="-mt-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-indigo-500">{APP_CONFIG.APP_MODE}</p>
            </div>
          </div>

          <div className="ml-2 hidden items-center gap-1 rounded-xl bg-slate-100 p-1 md:flex">
            {WORKSPACES.map((w) => (
              <button
                key={w.role}
                onClick={() => signInAs(w.role)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${role === w.role ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button onClick={() => setBellOpen((v) => !v)} aria-label="Notifications" className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 font-mono text-[9px] font-bold text-white">{unread}</span>}
              </button>
              {bellOpen && (
                <div className="absolute right-0 top-12 z-50 w-[min(92vw,380px)]">
                  <Card className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">Notifications</p>
                      <Btn size="sm" variant="ghost" onClick={() => markAllRead(role)}>Mark all read</Btn>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {myNotifs.length === 0 && <p className="p-4 text-sm text-slate-500">Nothing here yet.</p>}
                      {myNotifs.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`block w-full border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50 ${n.read ? '' : 'bg-indigo-50/50'}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                            <span className="shrink-0 font-mono text-[10px] text-slate-400">{timeAgo(n.createdAt)}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">{n.body}</p>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-100 px-4 py-2.5 text-center font-mono text-[10px] text-slate-400">
                      NOTIFICATION_MODE={APP_CONFIG.NOTIFICATION_MODE}
                    </div>
                  </Card>
                </div>
              )}
            </div>
            <div className="hidden items-center gap-2.5 rounded-xl bg-slate-50 py-1.5 pl-1.5 pr-3 sm:flex">
              <Avatar src={session!.avatar} alt={session!.name} size={32} />
              <div className="leading-tight">
                <p className="text-xs font-bold text-slate-900">{session!.name}</p>
                <p className="text-[10px] capitalize text-slate-500">{role}</p>
              </div>
            </div>
            <Btn variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Exit</span></Btn>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] gap-6 px-4 py-6 sm:px-6">
        <aside className={`${menuOpen ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-60`}>
          <div className="sticky top-24 space-y-4">
            <Card className="p-2">
              <nav className="space-y-1">
                {nav.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setActive(item.key)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      activeKey === item.key ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {item.icon} {item.label}
                  </button>
                ))}
              </nav>
            </Card>
            <Card className="p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Workspace</p>
              <div className="mt-2 space-y-1.5 md:hidden">
                {WORKSPACES.map((w) => (
                  <button key={w.role} onClick={() => signInAs(w.role)} className={`block w-full rounded-lg px-2.5 py-2 text-left text-xs font-semibold ${role === w.role ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                    {w.label}
                  </button>
                ))}
              </div>
              <Badge className={`mt-2 ${dbReady ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${dbReady ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {!online ? 'Offline cache' : syncing ? 'Syncing database…' : dbReady ? 'Database connected' : 'Local seed data'}
              </Badge>
              <Btn size="sm" variant="ghost" className="mt-2" full onClick={() => void refresh()} disabled={syncing}>
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} /> Refresh data
              </Btn>
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-slate-400">
                PAYMENT_MODE={APP_CONFIG.PAYMENT_MODE}<br />MAP_MODE={APP_CONFIG.MAP_MODE}
              </p>
            </Card>

          </div>
        </aside>

        <main className={`${menuOpen ? 'hidden' : 'block'} min-w-0 flex-1 lg:block`}>
          {role === 'customer' && <CustomerApp key={`c${navSeq}`} tab={customerTab} setTab={setCustomerTab} />}
          {role === 'provider' && <ProviderApp key={`p${navSeq}`} tab={providerTab} setTab={setProviderTab} />}
          {role === 'admin' && <AdminApp tab={adminTab} setTab={setAdminTab} />}
        </main>

      </div>
    </div>
  );
};

export default Shell;
