import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getHasAdmin } from '../api/client';
import { AdminFirstTimeSignup } from '../pages/admin/AdminFirstTimeSignup';
import { AdminLogin } from '../pages/admin/AdminLogin';
import { DashboardLayout } from './DashboardLayout';
import { ErrorBoundary } from './ErrorBoundary';

const pageStyles: React.CSSProperties = {
  minHeight: '100vh',
  background: '#0f172a',
  color: '#e2e8f0',
  padding: 24,
  fontFamily: 'system-ui, sans-serif',
};

/** Always visible fallback so the route is never blank */
function AdminFallback() {
  return (
    <div style={pageStyles}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>Admin</h1>
      <p style={{ color: '#94a3b8' }}>Loading…</p>
      <Link to="/" style={{ color: '#94a3b8', fontSize: 14, marginTop: 16, display: 'inline-block' }}>
        ← Back to site
      </Link>
    </div>
  );
}

function AdminEntryInner() {
  const token = useAuthStore((s) => s.token);
  const isAdmin = useAuthStore((s) => s.isAdmin()); // boolean
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    getHasAdmin()
      .then((r) => { if (!cancelled) setHasAdmin(r.hasAdmin); })
      .catch(() => { if (!cancelled) setHasAdmin(true); });
    return () => { cancelled = true; };
  }, [ready]);

  if (!ready) {
    return <AdminFallback />;
  }

  if (token && isAdmin) {
    return <DashboardLayout />;
  }

  const showSignup = hasAdmin === false;
  const GateForm = showSignup ? AdminFirstTimeSignup : AdminLogin;
  return (
    <div style={pageStyles}>
      <div style={{ maxWidth: 1152, margin: '0 auto' }}>
        <Link to="/" style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24, display: 'inline-block' }}>
          ← Back to site
        </Link>
        <div style={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
          <GateForm />
        </div>
      </div>
    </div>
  );
}

export function AdminEntry() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div style={pageStyles}>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>Admin</h1>
        <p style={{ color: '#94a3b8' }}>Loading…</p>
        <Link to="/" style={{ color: '#94a3b8', fontSize: 14, marginTop: 16, display: 'inline-block' }}>
          ← Back to site
        </Link>
      </div>
    );
  }

  return (
    <ErrorBoundary fallback={
      <div style={pageStyles}>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>Admin – Error</h1>
        <p style={{ color: '#f87171' }}>Check the browser console for details.</p>
        <Link to="/" style={{ color: '#94a3b8', fontSize: 14, marginTop: 16, display: 'inline-block' }}>
          ← Back to site
        </Link>
      </div>
    }>
      <AdminEntryInner />
    </ErrorBoundary>
  );
}
