import { useEffect, useState } from 'react';
import { getAdminStats } from '../../api/client';
import type { AdminStats } from '../../types';

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-400">Loading stats...</div>;

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Admin Dashboard</h1>
      <p className="mt-1 text-slate-400">Overview of your site.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-slate-500">Total Users</p>
          <p className="mt-1 font-display text-3xl font-bold text-white">{stats?.totalUsers ?? 0}</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-slate-500">Total Blogs</p>
          <p className="mt-1 font-display text-3xl font-bold text-white">{stats?.totalBlogs ?? 0}</p>
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-display font-semibold text-white">Latest Users</h3>
          <ul className="mt-4 space-y-2">
            {(stats?.latestUsers ?? []).map((u: { _id: string; name: string; email: string; createdAt: string }) => (
              <li key={u._id} className="flex justify-between text-sm">
                <span className="text-slate-300">{u.name}</span>
                <span className="text-slate-500">{u.email}</span>
              </li>
            ))}
            {(!stats?.latestUsers?.length) && <li className="text-slate-500">No users yet.</li>}
          </ul>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-display font-semibold text-white">Latest Blogs</h3>
          <ul className="mt-4 space-y-2">
            {(stats?.latestBlogs ?? []).map((b) => (
              <li key={b._id} className="flex justify-between text-sm">
                <span className="text-slate-300 line-clamp-1">{b.title}</span>
                <span className="text-slate-500">{b.published ? 'Published' : 'Draft'}</span>
              </li>
            ))}
            {(!stats?.latestBlogs?.length) && <li className="text-slate-500">No blogs yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
