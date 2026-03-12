import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { firstTimeAdminSignup } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { PasswordInput } from '../../components/PasswordInput';

export function AdminFirstTimeSignup() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await firstTimeAdminSignup({ name, email, password });
      setAuth(res.user, res.access_token);
      localStorage.setItem('user', JSON.stringify(res.user));
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string | string[] } } };
      const msg = ax.response?.data?.message;
      setError(Array.isArray(msg) ? msg[0] : msg || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md animate-fade-in">
      <div className="glass-card rounded-2xl p-8">
        <h1 className="font-display text-2xl font-bold text-white">Create admin account</h1>
        <p className="mt-1 text-slate-400">No admin exists yet. Sign up to become the first admin.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>
          )}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-400">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-glass mt-1"
              placeholder="Your name"
              required
            />
          </div>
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
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="Min 6 characters"
              minLength={6}
              required
            />
          </div>
          <div>
            <PasswordInput
              id="confirmPassword"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Repeat your password"
              minLength={6}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating admin...' : 'Create admin account'}
          </button>
        </form>
      </div>
    </div>
  );
}
