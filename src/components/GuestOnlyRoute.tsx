import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

/** Only show children (e.g. Login/Signup) when user is NOT logged in. Otherwise redirect to dashboard. */
export function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  if (token) {
    return <Navigate to={from || '/dashboard'} replace />;
  }
  return <>{children}</>;
}
