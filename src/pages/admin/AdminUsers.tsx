import { useEffect, useState } from 'react';
import { getAllUsers, deleteUser, updateUserByAdmin } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import type { User } from '../../types';

type UserRow = User & { _id?: string; id?: string; createdAt?: string; isActive?: boolean };

export function AdminUsers() {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const loadUsers = () => {
    setLoading(true);
    getAllUsers()
      .then((data: UserRow[]) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const userId = (u: UserRow) => u._id ?? u.id ?? '';

  const handleDelete = async (u: UserRow) => {
    const id = userId(u);
    if (!id) return;
    setError('');
    setActionLoading(id);
    try {
      await deleteUser(id);
      setDeleteConfirm(null);
      loadUsers();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || 'Failed to delete user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleActive = async (u: UserRow) => {
    const id = userId(u);
    if (!id) return;
    setError('');
    setActionLoading(id);
    try {
      await updateUserByAdmin(id, { isActive: !(u.isActive !== false) });
      loadUsers();
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setError(ax.response?.data?.message || 'Failed to update user');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Users</h1>
      <p className="mt-1 text-slate-400">Manage user accounts. Deactivated users cannot sign in.</p>
      {error && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>
      )}
      {loading ? (
        <p className="mt-6 text-slate-400">Loading...</p>
      ) : (
        <div className="mt-6 overflow-x-auto overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-left text-sm text-slate-400">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const id = userId(u);
                const isCurrentUser = id && id === currentUserId;
                const isActive = u.isActive !== false;
                const busy = actionLoading === id;
                const confirmDelete = deleteConfirm === id;
                return (
                  <tr
                    key={id || u.email}
                    className={`border-b border-white/5 text-slate-300 ${!isActive ? 'opacity-60' : ''}`}
                  >
                    <td className="p-4 font-medium text-white">{u.name}</td>
                    <td className="p-4">{u.email}</td>
                    <td className="p-4 capitalize text-slate-400">{u.role}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'
                        }`}
                      >
                        {isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={busy || isCurrentUser}
                          onClick={() => handleToggleActive(u)}
                          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                            isActive
                              ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                          } disabled:opacity-50`}
                        >
                          {busy ? '…' : isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        {confirmDelete ? (
                          <>
                            <span className="text-xs text-slate-500">Delete?</span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDelete(u)}
                              className="rounded-lg bg-red-500/20 px-3 py-1.5 text-sm font-medium text-red-400 hover:bg-red-500/30"
                            >
                              {busy ? '…' : 'Yes'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setDeleteConfirm(null)}
                              className="rounded-lg bg-white/10 px-3 py-1.5 text-sm text-slate-400 hover:bg-white/20"
                            >
                              No
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={busy || isCurrentUser}
                            onClick={() => setDeleteConfirm(id)}
                            className="rounded-lg bg-red-500/20 px-3 py-1.5 text-sm font-medium text-red-400 hover:bg-red-500/30 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && <p className="p-8 text-center text-slate-500">No users.</p>}
        </div>
      )}
    </div>
  );
}
