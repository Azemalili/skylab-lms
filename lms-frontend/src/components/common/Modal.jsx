import { useEffect } from 'react';

export default function Modal({ title, subtitle, children, onClose, wide = false, side = false }) {
  useEffect(() => {
    const close = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);

  return (
    <div className={`modal-backdrop ${side ? 'is-side' : ''}`} role="presentation" onMouseDown={onClose}>
      <section
        className={`modal-card ${wide ? 'wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button onClick={onClose} aria-label="Mbyll dialogun">×</button>
        </header>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}
