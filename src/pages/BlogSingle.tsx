import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { getBlogBySlug } from '../api/client';
import type { Blog } from '../types';

export function BlogSingle() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    getBlogBySlug(slug)
      .then(setBlog)
      .catch(() => setError('Post not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="py-12 text-center text-slate-400">Loading...</div>;
  if (error || !blog) {
    return (
      <div className="py-12 text-center">
        <p className="text-slate-400">{error || 'Not found'}</p>
        <Link to="/blog" className="btn-primary mt-4 inline-block">Back to Blog</Link>
      </div>
    );
  }

  const author = typeof blog.author === 'object' ? blog.author : { name: 'Unknown', email: '' };

  return (
    <article className="animate-fade-in">
      <Link to="/blog" className="text-sm text-indigo-400 hover:underline">← Back to Blog</Link>
      <header className="mt-4">
        <h1 className="font-display text-3xl font-bold text-white md:text-4xl">
          {blog.title}
        </h1>
        <p className="mt-2 text-slate-400">{blog.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
          <span>By {author.name}</span>
          <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
          {blog.tags?.length > 0 && (
            <div className="flex gap-2">
              {blog.tags.map((tag) => (
                <span key={tag} className="rounded bg-white/10 px-2 py-0.5 text-slate-400">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>
      <div
        className="prose prose-invert mt-8 max-w-none prose-headings:text-white prose-p:text-slate-300 prose-a:text-indigo-400"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content) }}
      />
    </article>
  );
}
