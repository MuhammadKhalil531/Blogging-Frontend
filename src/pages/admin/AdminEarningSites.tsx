import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminEarningSites,
  createEarningSite,
  updateEarningSite,
  deleteEarningSite,
} from '../../api/client';
import type { EarningSite } from '../../types';

export function AdminEarningSites() {
  const [sites, setSites] = useState<EarningSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    url: '',
    price: 0,
    currency: 'USD',
    active: true,
    paymentAddress: '',
    paymentAmountWei: '',
  });

  const load = () => {
    setLoading(true);
    getAdminEarningSites()
      .then(setSites)
      .catch(() => setSites([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      url: '',
      price: 0,
      currency: 'USD',
      active: true,
      paymentAddress: '',
      paymentAmountWei: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (site: EarningSite) => {
    setForm({
      title: site.title,
      description: site.description || '',
      url: site.url,
      price: site.price,
      currency: site.currency || 'USD',
      active: site.active !== false,
      paymentAddress: site.paymentAddress ?? '',
      paymentAmountWei: site.paymentAmountWei ?? '',
    });
    setEditingId(site._id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      paymentAddress: form.paymentAddress.trim() || undefined,
      paymentAmountWei: form.paymentAmountWei.trim() || undefined,
    };
    try {
      if (editingId) {
        await updateEarningSite(editingId, payload);
      } else {
        await createEarningSite(payload);
      }
      resetForm();
      load();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string | string[] } } };
      const msg = ax.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to save');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this earning site?')) return;
    setError('');
    try {
      await deleteEarningSite(id);
      if (editingId === id) resetForm();
      load();
    } catch {
      setError('Failed to delete');
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Earning Sites</h1>
      <p className="mt-1 text-slate-400">
        Add URLs and set a price. Users pay to unlock access from the Earning Tools page.
      </p>
      {error && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>
      )}

      {showForm ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="font-display text-lg font-semibold text-white">
            {editingId ? 'Edit earning site' : 'Add earning site'}
          </h2>
          <div>
            <label className="block text-sm font-medium text-slate-400">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="input-glass mt-1 w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="input-glass mt-1 w-full"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400">URL</label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              className="input-glass mt-1 w-full"
              placeholder="https://..."
              required
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400">Price</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                className="input-glass mt-1 w-28"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400">Currency</label>
              <input
                value={form.currency}
                onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                className="input-glass mt-1 w-24"
              />
            </div>
            <div className="flex items-end gap-2">
              <label className="flex items-center gap-2 text-slate-400">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                  className="rounded border-white/20"
                />
                Active
              </label>
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="mb-3 text-sm font-medium text-slate-300">MetaMask payment (optional)</p>
            <p className="mb-3 text-xs text-slate-500">
              If set, users will pay this amount (in wei) to the address below before requesting access.
            </p>
            <div>
              <label className="block text-sm font-medium text-slate-400">Payment address (Ethereum)</label>
              <input
                value={form.paymentAddress}
                onChange={(e) => setForm((f) => ({ ...f, paymentAddress: e.target.value }))}
                className="input-glass mt-1 w-full font-mono text-sm"
                placeholder="0x..."
              />
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-slate-400">Payment amount (wei)</label>
              <input
                value={form.paymentAmountWei}
                onChange={(e) => setForm((f) => ({ ...f, paymentAmountWei: e.target.value }))}
                className="input-glass mt-1 w-full font-mono text-sm"
                placeholder="e.g. 1000000000000000000 for 1 ETH"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              {editingId ? 'Save' : 'Add'}
            </button>
            <button type="button" onClick={resetForm} className="btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="mt-6 btn-primary"
        >
          + Add earning site
        </button>
      )}

      {loading ? (
        <p className="mt-8 text-slate-400">Loading...</p>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-left text-sm text-slate-400">
                <th className="p-4">Title</th>
                <th className="p-4">URL</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((site) => (
                <tr key={site._id} className="border-b border-white/5 text-slate-300">
                  <td className="p-4 font-medium text-white">{site.title}</td>
                  <td className="max-w-[200px] truncate p-4 text-slate-500">{site.url}</td>
                  <td className="p-4">
                    {site.price === 0 ? 'Free' : `${site.currency} ${site.price}`}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs ${
                        site.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'
                      }`}
                    >
                      {site.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleEdit(site)}
                      className="mr-2 text-sm text-indigo-400 hover:text-indigo-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(site._id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sites.length === 0 && !loading && (
            <p className="p-8 text-center text-slate-500">No earning sites. Add one above.</p>
          )}
        </div>
      )}
    </div>
  );
}
