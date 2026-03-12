import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { PasswordInput } from '../../components/PasswordInput';

export function AdminLogin() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);
  const isAdmin = useAuthStore((s) => s.isAdmin()); // boolean
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loggedInAsOther = !!token && !isAdmin;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login({ email, password });
      if (res.user.role !== 'admin') {
        setError('This account is not an admin. Use the main site to sign in.');
        setLoading(false);
        return;
      }
      setAuth(res.user, res.access_token);
      localStorage.setItem('user', JSON.stringify(res.user));
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Sign in failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md animate-fade-in">
      <div className="glass-card rounded-2xl p-8">
        <h1 className="font-display text-2xl font-bold text-white">Admin sign in</h1>
        <p className="mt-1 text-slate-400">Sign in with your admin account.</p>
        {loggedInAsOther && (
          <p className="mt-2 rounded-lg bg-amber-500/10 px-4 py-2 text-sm text-amber-400">
            You’re signed in as another account. Sign in below with an admin account.
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-400">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-glass mt-1"
              placeholder="admin@example.com"
              required
            />
          </div>
          <div>
            <PasswordInput
              id="password"
              value={password}
              onChange={setPassword}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
