export function EmptyState({ title, children }) {
  return (
    <div className="rounded-card border border-dashed border-control px-6 py-14">
      <p className="font-display text-title font-semibold">{title}</p>
      <div className="mt-2 text-muted">{children}</div>
    </div>
  );
}
