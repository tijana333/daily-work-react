export default function PageHeader({ title, description, children }) {
  return (
    <header className="page-header">
      <title>{title + " · Daily Work"}</title>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}
