import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export function Home() {
  const token = useAuthStore((s) => s.token);

  return (
    <section className="animate-fade-in">
      <div className="mx-auto max-w-4xl py-16 text-center">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
          Make Money Online
          <span className="block bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
            Tools & Blog
          </span>
        </h1>
        <p className="mt-6 text-lg text-slate-400">
          Discover guides, curated earning sites, and strategies to grow your income online.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to="/blog" className="btn-primary">
            Browse Blog
          </Link>
          <Link to="/tools" className="btn-ghost border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 hover:border-indigo-500/50">
            Earning Tools
          </Link>
          {!token && (
            <Link to="/signup" className="btn-ghost">
              Get Started
            </Link>
          )}
        </div>
      </div>

      {/* Main sections */}
      <div className="mt-20 grid gap-8 sm:grid-cols-2">
        <Link
          to="/blog"
          className="glass-card-hover group block rounded-2xl p-8 text-left animate-slide-up"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
              <BlogIcon className="h-6 w-6" />
            </span>
            <h2 className="font-display text-xl font-semibold text-white">Blog</h2>
          </div>
          <p className="mt-4 text-slate-400">
            Guides, strategies, and step-by-step tutorials to earn online. Free to read.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-indigo-400 group-hover:text-indigo-300">
            Browse posts →
          </span>
        </Link>

        <Link
          to="/tools"
          className="glass-card-hover group block rounded-2xl p-8 text-left animate-slide-up"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <ToolsIcon className="h-6 w-6" />
            </span>
            <h2 className="font-display text-xl font-semibold text-white">Earning Tools</h2>
          </div>
          <p className="mt-4 text-slate-400">
            Curated money-making sites and tools. Unlock access with one payment per resource.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-emerald-400 group-hover:text-emerald-300">
            View tools →
          </span>
        </Link>
      </div>
    </section>
  );
}

function BlogIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A7.967 7.967 0 006 12c0 3.552 2.905 6.042 6 6.042M12 18V6m0 12a7.967 7.967 0 006-6.042M12 18a7.967 7.967 0 016-6.042" />
    </svg>
  );
}

function ToolsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
    </svg>
  );
}
