import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { login } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { SocialAuthButtons } from '../components/SocialAuthButtons';
import { PasswordInput } from '../components/PasswordInput';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((s) => s.setAuth);
  const fromProtected = (location.state as { from?: { pathname: string } })?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login({ email, password });
      setAuth(res.user, res.access_token);
      localStorage.setItem('user', JSON.stringify(res.user));
      navigate(fromProtected?.pathname || '/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md animate-fade-in">
      <div className="glass-card rounded-2xl p-8">
        <h1 className="font-display text-2xl font-bold text-white">Login</h1>
        <p className="mt-1 text-slate-400">
          {fromProtected ? 'Please sign in or sign up to continue.' : 'Welcome back.'}
        </p>
        {fromProtected && (
          <p className="mt-2 rounded-lg bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
            Don't have an account? <Link to="/signup" state={{ from: fromProtected }} className="font-medium underline">Sign up</Link> to get started.
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">
              <p>{error}</p>
              <p className="mt-2 text-slate-400">
                New here? <Link to="/signup" state={fromProtected ? { from: fromProtected } : undefined} className="text-indigo-400 hover:underline">Create an account</Link>.
              </p>
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-400">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-glass mt-1"
              placeholder="you@example.com"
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
        <SocialAuthButtons />
        <p className="mt-4 text-center text-sm text-slate-500">
          Don't have an account? <Link to="/signup" state={fromProtected ? { from: fromProtected } : undefined} className="text-indigo-400 hover:underline font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
