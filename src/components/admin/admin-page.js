// The title and spacing of every dashboard page.
export function AdminPage({ title, intro, children }) {
  return (
    <div className="max-w-4xl">
      <h1 className="text-heading">{title}</h1>
      {intro && <p className="mt-3 text-muted">{intro}</p>}
      <div className="mt-8 grid gap-14">{children}</div>
    </div>
  );
}
