import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const dashboardLinks = [
  { to: '/dashboard', label: 'Profile' },
  { to: '/dashboard/subscriptions', label: 'My subscriptions' },
  { to: '/dashboard/about', label: 'About Us' },
  { to: '/dashboard/contact', label: 'Contact Us' },
];

const adminLinks = [
  { to: '/admin', label: 'Analytics' },
  { to: '/admin/blogs', label: 'Manage Blogs' },
  { to: '/admin/blogs/new', label: 'Create Blog' },
  { to: '/admin/earning-sites', label: 'Earning Sites' },
  { to: '/admin/access-requests', label: 'Access requests' },
  { to: '/admin/users', label: 'Users' },
  { to: '/dashboard', label: 'My Profile' },
];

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

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
  );
}

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const isAdmin = useAuthStore((s) => s.isAdmin());
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setSidebarOpen(false);
    navigate(isAdminRoute ? '/admin' : '/');
  };

  const links = isAdminRoute && isAdmin ? adminLinks : dashboardLinks;

  const isActive = (to: string) => {
    if (to === '/admin') return location.pathname === '/admin';
    if (to === '/admin/blogs') return location.pathname.startsWith('/admin/blogs') && location.pathname !== '/admin/blogs/new';
    if (to === '/admin/blogs/new') return location.pathname === '/admin/blogs/new';
    if (to === '/admin/access-requests') return location.pathname === '/admin/access-requests';
    if (to === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname === to;
  };

  const navContent = (
    <ul className="space-y-0.5">
      {links.map(({ to, label }) => (
        <li key={to}>
          <Link
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive(to)
                ? 'bg-indigo-500/20 text-indigo-300'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {label}
          </Link>
        </li>
      ))}
      {isAdmin && !isAdminRoute && (
        <li>
          <Link
            to="/admin"
            onClick={() => setSidebarOpen(false)}
            className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white"
          >
            Admin →
          </Link>
        </li>
      )}
    </ul>
  );

  const sidebarTitle = (
    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
      {isAdminRoute ? 'Admin' : 'Dashboard'}
    </h2>
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 md:flex-row">
      {/* Mobile: menu button */}
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/95 px-4 py-3 md:hidden">
        <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          {isAdminRoute ? 'Admin' : 'Dashboard'}
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
        >
          {sidebarOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile overlay when sidebar open */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar: drawer on mobile, fixed column on desktop */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-64 shrink-0 transform border-r border-white/10 bg-slate-950/95 shadow-xl transition-transform duration-200 ease-out md:static md:z-auto md:block md:translate-x-0 md:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col overflow-y-auto p-4 pt-6 md:pt-4">
          <div className="mb-4 flex items-center justify-between">
            {sidebarTitle}
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded p-1.5 text-slate-500 hover:bg-white/10 hover:text-white md:hidden"
              aria-label="Close menu"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1">{navContent}</nav>

          {/* Profile + Logout */}
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="mb-3 flex items-center gap-3 rounded-lg px-3 py-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/30 text-sm font-semibold text-indigo-300">
                {user?.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user?.name || 'User'}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
                {isAdminRoute && (
                  <span className="mt-0.5 inline-block rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-400">
                    Admin
                  </span>
                )}
              </div>
            </div>
            <Link
              to={isAdminRoute ? '/dashboard' : '/'}
              className="mb-2 block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              {isAdminRoute ? '← Dashboard' : '← Back to site'}
            </Link>
            <button
              type="button"
              onClick={() => { setSidebarOpen(false); handleLogout(); }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
            >
              <LogoutIcon className="h-5 w-5 shrink-0" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 px-4 py-6 md:px-6 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
