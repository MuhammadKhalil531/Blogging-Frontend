import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMySubscriptions } from '../../api/client';
import type { SubscriptionItem } from '../../types';

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { dateStyle: 'medium' }) + ' ' + d.toLocaleTimeString(undefined, { timeStyle: 'short' });
  } catch {
    return iso;
  }
}

export function DashboardSubscriptions() {
  const [list, setList] = useState<SubscriptionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMySubscriptions()
      .then(setList)
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="animate-fade-in">
        <h1 className="font-display text-2xl font-bold text-white">My subscriptions</h1>
        <p className="mt-1 text-slate-400">Transaction details and plan access.</p>
        <p className="mt-6 text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">My subscriptions</h1>
      <p className="mt-1 text-slate-400">Earning site plans you’re subscribed to, payment status, and transaction details.</p>

      {list.length === 0 ? (
        <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-slate-400">You don’t have any subscriptions yet.</p>
          <p className="mt-2 text-sm text-slate-500">Unlock earning tools from the Earning Tools page; each purchase is a one-time payment for access.</p>
          <Link to="/tools" className="btn-primary mt-4 inline-block">
            Browse Earning Tools
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {list.map((sub) => (
            <div
              key={sub.earningSiteId}
              className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">{sub.title}</h2>
                  {sub.description && (
                    <p className="mt-1 text-sm text-slate-400 line-clamp-2">{sub.description}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Payment confirmed
                  </span>
                  <a
                    href={sub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-sm font-medium text-indigo-400 transition hover:bg-indigo-500/20"
                  >
                    Open tool →
                  </a>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Transaction date</dt>
                  <dd className="font-medium text-slate-300">{formatDate(sub.grantedAt)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Amount</dt>
                  <dd className="font-medium text-slate-300">
                    {sub.currency} {typeof sub.price === 'number' ? sub.price.toFixed(2) : sub.price}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-500">Plan / reference</dt>
                  <dd className="font-mono text-xs text-slate-400 break-all">{sub.earningSiteId}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
