import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getProfile } from '../api/client';
import { useAuthStore } from '../store/authStore';

export function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');
    const err = searchParams.get('error');
    if (err) {
      setError(err === 'oauth_failed' ? 'Sign-in failed. Please try again.' : err);
      return;
    }
    if (!token) {
      setError('Missing token');
      return;
    }
    localStorage.setItem('token', token);
    getProfile()
      .then((user) => {
        const id = typeof user._id === 'string' ? user._id : (user as { _id: { toString: () => string } })._id?.toString?.() ?? (user as { id?: string }).id;
        setAuth(
          { id: id || '', name: user.name, email: user.email, role: user.role },
          token,
        );
        localStorage.setItem('user', JSON.stringify({ id, name: user.name, email: user.email, role: user.role }));
        navigate('/dashboard', { replace: true });
      })
      .catch(() => {
        setError('Failed to load profile');
        localStorage.removeItem('token');
      });
  }, [searchParams, setAuth, navigate]);

  if (error) {
    return (
      <div className="mx-auto max-w-md animate-fade-in text-center">
        <div className="glass-card rounded-2xl p-8">
          <p className="text-red-400">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="btn-primary mt-4"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-md py-12 text-center text-slate-400">
      Signing you in...
    </div>
  );
}
