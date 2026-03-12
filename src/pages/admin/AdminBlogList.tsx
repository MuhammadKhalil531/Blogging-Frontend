import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminBlogs, deleteBlog } from '../../api/client';
import type { PaginatedBlogs } from '../../types';

export function AdminBlogList() {
  const [data, setData] = useState<PaginatedBlogs | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getAdminBlogs(page, 15).then(setData).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [page]);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteBlog(id);
      load();
    } catch {
      alert('Failed to delete');
    }
  };

  const totalPages = data ? Math.ceil(data.total / 15) : 0;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-white">Manage Blogs</h1>
        <Link to="/admin/blogs/new" className="btn-primary">Create Blog</Link>
      </div>
      <p className="mt-1 text-slate-400">Edit or delete posts.</p>
      {loading && !data ? (
        <p className="mt-6 text-slate-400">Loading...</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-left text-sm text-slate-400">
                <th className="p-4">Title</th>
                <th className="p-4">Status</th>
                <th className="p-4">Created</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(data?.blogs ?? []).map((blog) => (
                <tr key={blog._id} className="border-b border-white/5 text-slate-300">
                  <td className="p-4 font-medium text-white">{blog.title}</td>
                  <td className="p-4">{blog.published ? 'Published' : 'Draft'}</td>
                  <td className="p-4 text-slate-400">{new Date(blog.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <Link
                      to={`/admin/blogs/${blog._id}`}
                      className="mr-2 text-indigo-400 hover:underline"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(blog._id, blog.title)}
                      className="text-red-400 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.blogs.length === 0 && (
            <p className="p-8 text-center text-slate-500">No blogs yet. Create one!</p>
          )}
        </div>
      )}
      {totalPages > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-ghost disabled:opacity-50"
          >
            Previous
          </button>
          <span className="flex items-center px-4 text-slate-400">{page} / {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-ghost disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
