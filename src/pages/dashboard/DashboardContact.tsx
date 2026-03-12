export function DashboardContact() {
  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-white">Contact Us</h1>
      <p className="mt-1 text-slate-400">Get in touch with any questions or feedback.</p>

      <div className="mt-6 max-w-2xl space-y-6">
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white">General inquiries</h2>
          <p className="mt-2 text-slate-400">
            For support, partnerships, or general questions, email us at{' '}
            <a
              href="mailto:support@makemoneytools.com"
              className="text-indigo-400 hover:underline"
            >
              support@makemoneytools.com
            </a>
            . We aim to respond within 1–2 business days.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white">Feedback</h2>
          <p className="mt-2 text-slate-400">
            Suggestions and bug reports help us improve. Use the same email above with the
            subject line &quot;Feedback&quot; or &quot;Bug report&quot; so we can route it quickly.
          </p>
        </div>
      </div>
    </div>
  );
}
