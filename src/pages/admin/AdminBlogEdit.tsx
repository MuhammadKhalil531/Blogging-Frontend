import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBlogById, updateBlog } from '../../api/client';
import { SafeRichTextEditor } from '../../components/SafeRichTextEditor';
import type { Blog } from '../../types';

export function AdminBlogEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    if (!id) return;
    getBlogById(id)
      .then((b) => {
        setBlog(b);
        setTitle(b.title);
        setDescription(b.description || '');
        setContent(b.content || '');
        setTags(b.tags || []);
        setPublished(b.published);
      })
      .catch(() => setLoadErr('Blog not found'));
  }, [id]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError('');
    setLoading(true);
    try {
      await updateBlog(id, { title, description, content, tags, published });
      navigate('/admin/blogs');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  if (loadErr) {
    return (
      <div>
        <p className="text-slate-400">{loadErr}</p>
        <button type="button" onClick={() => navigate('/admin/blogs')} className="btn-primary mt-4">Back to list</button>
      </div>
    );
  }
  if (!blog) return <div className="text-slate-400">Loading...</div>;

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Edit Blog</h1>
      <p className="mt-1 text-slate-400">Update post.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">{error}</p>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-400">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-glass mt-1"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-glass mt-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400">Content</label>
          <div className="mt-1">
            <SafeRichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Post content..."
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400">Tags</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center rounded-lg bg-indigo-500/20 px-3 py-1 text-sm text-indigo-300"
              >
                {t}
                <button type="button" onClick={() => removeTag(t)} className="ml-2 text-slate-400 hover:text-white">
                  ×
                </button>
              </span>
            ))}
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              placeholder="Add tag..."
              className="input-glass w-32"
            />
            <button type="button" onClick={addTag} className="btn-ghost py-2">Add</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="published"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="rounded border-white/20 bg-white/5"
          />
          <label htmlFor="published" className="text-sm text-slate-400">Published</label>
        </div>
        <div className="flex gap-4">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={() => navigate('/admin/blogs')} className="btn-ghost">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
