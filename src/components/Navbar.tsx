import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getMySubscriptions } from '../api/client';
import type { SubscriptionItem } from '../types';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/blog', label: 'Blog' },
  { to: '/tools', label: 'Earning Tools' },
] as const;

export function Navbar() {
  const { user, token, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[] | null>(null);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);

  useEffect(() => {
    if (!planOpen || !token) return;
    setSubscriptionsLoading(true);
    getMySubscriptions()
      .then(setSubscriptions)
      .catch(() => setSubscriptions([]))
      .finally(() => setSubscriptionsLoading(false));
  }, [planOpen, token]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setMobileOpen(false);
    navigate('/');
  };

  const closeAll = () => {
    setMobileOpen(false);
    setPlanOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-2 focus:ring-offset-white rounded-lg"
          onClick={closeAll}
          aria-label="Home"
        >
          <span className="font-display text-xl font-bold text-slate-900 sm:text-2xl">Baikaar</span>
        </Link>

        {/* Desktop: main nav */}
        <nav className="hidden md:flex md:items-center md:gap-1" aria-label="Main">
          {navItems.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Desktop: right actions */}
        <div className="hidden md:flex md:items-center md:gap-2">
          {token ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPlanOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-2.5 text-sm font-medium text-indigo-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/20"
                  title="My plan"
                >
                  <PlanIcon className="h-4 w-4" />
                  <span>My plan</span>
                </button>
                {planOpen && (
                  <>
                    <div className="fixed inset-0 z-40" aria-hidden onClick={() => setPlanOpen(false)} />
                    <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/98 shadow-2xl shadow-black/30 backdrop-blur-xl">
                      <div className="bg-gradient-to-br from-indigo-500/10 via-slate-900/98 to-slate-900 p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20">
                            <PlanIcon className="h-5 w-5 text-indigo-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">Earning site plan</p>
                            <p className="text-xs text-slate-500">Your subscriptions & status</p>
                          </div>
                        </div>
                        {subscriptionsLoading ? (
                          <p className="mt-4 text-sm text-slate-400">Loading...</p>
                        ) : (subscriptions?.length ?? 0) > 0 ? (
                          <div className="mt-4 space-y-3">
                            <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
                              <span className="text-sm font-medium text-white">
                                {subscriptions!.length} plan{subscriptions!.length !== 1 ? 's' : ''}
                              </span>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                                <CheckIcon className="h-3.5 w-3.5" />
                                Confirmed
                              </span>
                            </div>
                            <ul className="space-y-1.5">
                              {(subscriptions ?? []).slice(0, 3).map((s) => (
                                <li key={s.earningSiteId} className="flex items-center gap-2 truncate rounded-lg bg-white/5 py-2 px-3 text-xs text-slate-300">
                                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                                  {s.title}
                                </li>
                              ))}
                              {(subscriptions ?? []).length > 3 && (
                                <li className="py-1.5 px-3 text-xs text-slate-500">+{(subscriptions ?? []).length - 3} more</li>
                              )}
                            </ul>
                          </div>
                        ) : (
                          <p className="mt-4 rounded-xl bg-white/5 py-3 px-3 text-sm text-slate-400">No plans yet. Unlock tools from Earning Tools.</p>
                        )}
                      </div>
                      <div className="border-t border-white/10 bg-slate-900/50 p-2">
                        <Link
                          to="/dashboard/subscriptions"
                          onClick={() => setPlanOpen(false)}
                          className="flex items-center justify-between rounded-xl bg-indigo-500/10 px-4 py-2.5 text-sm font-medium text-indigo-400 transition hover:bg-indigo-500/20"
                        >
                          View transaction details
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <Link
                to="/dashboard"
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Dashboard
              </Link>
              {isAdmin() && (
                <Link
                  to="/admin"
                  className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Admin
                </Link>
              )}
              <div className="ml-1 h-6 w-px bg-slate-200" aria-hidden />
              <div className="flex items-center gap-3">
                <span className="max-w-[10rem] truncate text-sm text-slate-500" title={user?.name}>
                  {user?.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile: menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-lg p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-slate-50/98 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-0.5" aria-label="Main">
            {navItems.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={closeAll}
                className="rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
              >
                {label}
              </Link>
            ))}
            {token ? (
              <>
                <div className="my-2 h-px bg-slate-200" />
                <Link
                  to="/dashboard/subscriptions"
                  onClick={closeAll}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200/60"
                >
                  <PlanIcon className="h-5 w-5 text-slate-500" />
                  My plan
                </Link>
                <Link
                  to="/dashboard"
                  onClick={closeAll}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200/60"
                >
                  Dashboard
                </Link>
                {isAdmin() && (
                  <Link
                    to="/admin"
                    onClick={closeAll}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200/60"
                  >
                    Admin
                  </Link>
                )}
                <div className="my-2 h-px bg-slate-200" />
                <p className="px-4 py-2 text-xs text-slate-500">{user?.name}</p>
                <button
                  type="button"
                  onClick={() => { closeAll(); handleLogout(); }}
                  className="rounded-lg px-4 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="my-2 h-px bg-slate-200" />
                <Link
                  to="/login"
                  onClick={closeAll}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-200/60"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={closeAll}
                  className="mt-2 rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function PlanIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}
