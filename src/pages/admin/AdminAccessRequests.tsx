import { useEffect, useState } from 'react';
import {
  getAccessRequests,
  approveAccessRequest,
  rejectAccessRequest,
  revokeAccessRequest,
  type AccessRequestItem,
} from '../../api/client';

const ETHERSCAN_TX = 'https://etherscan.io/tx/';

export function AdminAccessRequests() {
  const [list, setList] = useState<AccessRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'revoked'>('pending');
  const [actingId, setActingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    const status = filter === 'all' ? undefined : filter;
    getAccessRequests(status)
      .then(setList)
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const handleApprove = async (id: string) => {
    setError('');
    setActingId(id);
    try {
      await approveAccessRequest(id);
      load();
    } catch {
      setError('Failed to approve');
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setError('');
    setActingId(id);
    try {
      await rejectAccessRequest(id);
      load();
    } catch {
      setError('Failed to reject');
    } finally {
      setActingId(null);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!window.confirm('Remove this user\'s access? They will need to pay again to unlock.')) return;
    setError('');
    setActingId(id);
    try {
      await revokeAccessRequest(id);
      load();
    } catch {
      setError('Failed to revoke');
    } finally {
      setActingId(null);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
    } catch {
      return iso;
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Access requests</h1>
      <p className="mt-1 text-slate-400">
        Users who paid appear here. Approve to grant access. Revoke to remove access and require repayment.
      </p>
      {error && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {(['pending', 'all', 'approved', 'rejected', 'revoked'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
              filter === f
                ? 'bg-indigo-500/30 text-indigo-300'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-slate-400">Loading...</p>
      ) : list.length === 0 ? (
        <p className="mt-6 text-slate-500">No access requests.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="px-4 py-3 font-medium text-slate-400">User</th>
                <th className="px-4 py-3 font-medium text-slate-400">Earning tool</th>
                <th className="px-4 py-3 font-medium text-slate-400">Date</th>
                <th className="px-4 py-3 font-medium text-slate-400">Payment (tx)</th>
                <th className="px-4 py-3 font-medium text-slate-400">Status</th>
                <th className="px-4 py-3 font-medium text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{r.userName}</p>
                    <p className="text-xs text-slate-500">{r.userEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{r.title}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-3">
                    {r.paymentTxHash ? (
                      <a
                        href={`${ETHERSCAN_TX}${r.paymentTxHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-400 hover:underline"
                      >
                        View tx
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.status === 'pending'
                          ? 'bg-amber-500/20 text-amber-400'
                          : r.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : r.status === 'revoked'
                              ? 'bg-slate-500/20 text-slate-400'
                              : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {r.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={actingId !== null}
                          onClick={() => handleApprove(r.id)}
                          className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 disabled:opacity-50"
                        >
                          {actingId === r.id ? '…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          disabled={actingId !== null}
                          onClick={() => handleReject(r.id)}
                          className="rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/30 disabled:opacity-50"
                        >
                          {actingId === r.id ? '…' : 'Reject'}
                        </button>
                      </div>
                    )}
                    {r.status === 'approved' && (
                      <button
                        type="button"
                        disabled={actingId !== null}
                        onClick={() => handleRevoke(r.id)}
                        className="rounded-lg bg-slate-500/20 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-500/30 disabled:opacity-50"
                        title="Remove access – user must repay"
                      >
                        {actingId === r.id ? '…' : 'Revoke (repay)'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
