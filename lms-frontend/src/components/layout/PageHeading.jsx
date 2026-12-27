/** Sticky page bar with the title and its actions (children); the label and description, if any, sit below it. */
export default function PageHeading({ eyebrow, title, description, children }) {
  return (
    <>
      <header className="page-bar">
        <h1>{title}</h1>
        {children && <div className="page-bar-actions">{children}</div>}
      </header>
      {(eyebrow || description) && <div className="page-intro">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        {description && <p>{description}</p>}
      </div>}
    </>
  );
}
