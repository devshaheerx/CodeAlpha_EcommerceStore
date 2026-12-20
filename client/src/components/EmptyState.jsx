export default function EmptyState({ title, text, children, className = '' }) {
  return (
    <div className={`rounded-xl border border-dashed border-edge bg-surface px-4 py-14 text-center ${className}`}>
      <h2 className="mb-2">{title}</h2>
      <p className="mb-5 text-muted">{text}</p>
      {children}
    </div>
  );
}
