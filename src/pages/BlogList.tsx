import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBlogs } from '../api/client';
import type { PaginatedBlogs } from '../types';

export function BlogList() {
  const [data, setData] = useState<PaginatedBlogs | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getBlogs(page, 9)
      .then(setData)
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && !data) {
    return (
      <div className="py-12 text-center text-slate-400">
        Loading posts...
      </div>
    );
  }

  const totalPages = data ? Math.ceil(data.total / 9) : 0;

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-white">Blog</h1>
      <p className="mt-2 text-slate-400">Latest articles and guides.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.blogs.map((blog) => (
          <Link
            key={blog._id}
            to={`/blog/${blog.slug}`}
            className="glass-card-hover block overflow-hidden rounded-2xl p-6 animate-slide-up"
          >
            <h2 className="font-display text-lg font-semibold text-white line-clamp-2">
              {blog.title}
            </h2>
            <p className="mt-2 line-clamp-2 text-sm text-slate-400">
              {blog.description || 'No description.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {blog.tags?.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-white/10 px-2 py-0.5 text-xs text-slate-400"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {new Date(blog.createdAt).toLocaleDateString()}
            </p>
          </Link>
        ))}
      </div>
      {data?.blogs.length === 0 && (
        <p className="py-12 text-center text-slate-500">No posts yet.</p>
      )}
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-ghost disabled:opacity-50"
          >
            Previous
          </button>
          <span className="flex items-center px-4 text-slate-400">
            {page} / {totalPages}
          </span>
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
