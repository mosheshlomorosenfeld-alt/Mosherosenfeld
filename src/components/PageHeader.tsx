export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="page-head">
      <h1 className="title-1">{title}</h1>
      {intro && <p className="lede">{intro}</p>}
    </header>
  );
}
