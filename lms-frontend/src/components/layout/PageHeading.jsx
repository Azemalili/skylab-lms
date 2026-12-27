export default function PageHeading({ title, children }) {
  return (
    <header className="page-bar">
      <h1>{title}</h1>
      {children && <div className="page-bar-actions">{children}</div>}
    </header>
  );
}
