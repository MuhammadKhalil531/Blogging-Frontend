import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBlog } from '../../api/client';
import { SafeRichTextEditor } from '../../components/SafeRichTextEditor';

export function AdminBlogNew() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    setError('');
    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        content: typeof content === 'string' ? content : '',
        tags: tags.length ? tags : undefined,
        published: !!published,
      };
      await createBlog(payload);
      navigate('/admin/blogs');
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string | string[] } } };
      const msg = ax.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to create blog');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Create Blog</h1>
      <p className="mt-1 text-slate-400">Write a new post.</p>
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
            placeholder="Short summary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400">Content</label>
          <div className="mt-1">
            <SafeRichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Write your post content..."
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
          <label htmlFor="published" className="text-sm text-slate-400">Publish immediately</label>
        </div>
        <div className="flex gap-4">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating...' : 'Create Post'}
          </button>
          <button type="button" onClick={() => navigate('/admin/blogs')} className="btn-ghost">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
