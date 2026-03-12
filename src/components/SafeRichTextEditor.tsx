type SafeRichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

/**
 * Content editor for blog posts. Uses a textarea because react-quill relies on
 * findDOMNode, which was removed in React 19. You can paste HTML or write plain text.
 */
export function SafeRichTextEditor({ value, onChange, placeholder, className = '' }: SafeRichTextEditorProps) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={14}
      className={`w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${className}`}
    />
  );
}
