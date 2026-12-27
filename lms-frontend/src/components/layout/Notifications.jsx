import { useEffect, useRef, useState } from 'react';
import NavigationIcon from './NavigationIcon.jsx';

/** The bell in the page bar. The LMS has no notifications yet, so the list is always empty. */
export default function Notifications() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const bell = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => { if (!box.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      bell.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="notifications" ref={box}>
      <button ref={bell} type="button" aria-label="Njoftimet" title="Njoftimet" aria-expanded={open} onClick={() => setOpen(!open)}><NavigationIcon name="bell" /></button>
      {open && <div className="notifications-panel" role="status"><strong>Njoftimet</strong><p>Nuk ka njoftime</p></div>}
    </div>
  );
}
