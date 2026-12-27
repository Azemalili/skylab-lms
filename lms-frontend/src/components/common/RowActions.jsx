import { useEffect, useRef, useState } from 'react';

const MENU_GAP = 6;

/** One visible action per table row; the rest open from "⋯". Falsy entries are skipped.
 *  Per action: primary = the visible one, accent = filled button, danger = red, and in the menu unless it is primary. */
export default function RowActions({ actions, name }) {
  const [place, setPlace] = useState(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const available = actions.filter(Boolean);
  const main = available.find((action) => action.primary) || available.find((action) => !action.danger);
  const rest = available.filter((action) => action !== main);
  const isOpen = Boolean(place);

  const close = () => setPlace(null);
  const toggle = () => {
    if (isOpen) return close();
    const box = trigger.current.getBoundingClientRect();
    // The menu is fixed to the window, so a scrolling table cannot cut it off.
    const height = rest.length * 44 + 12;
    const above = box.bottom + MENU_GAP + height > window.innerHeight && box.top > height;
    setPlace({
      right: Math.max(8, document.documentElement.clientWidth - box.right),
      ...(above ? { bottom: window.innerHeight - box.top + MENU_GAP } : { top: box.bottom + MENU_GAP }),
    });
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    menu.current?.querySelector('button')?.focus();
    const outside = (event) => {
      if (!menu.current?.contains(event.target) && !trigger.current?.contains(event.target)) setPlace(null);
    };
    const dismiss = () => setPlace(null);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [isOpen]);

  const onMenuKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
      trigger.current.focus();
    } else if (event.key === 'Tab') {
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const items = [...menu.current.querySelectorAll('button')];
      const step = event.key === 'ArrowDown' ? 1 : -1;
      items[(items.indexOf(document.activeElement) + step + items.length) % items.length].focus();
    }
  };

  return (
    <div className="row-actions">
      {main && <button type="button" className={main.accent ? 'accept' : main.danger ? 'delete' : undefined} onClick={main.onClick}>{main.label}</button>}
      {rest.length > 0 && (
        <button ref={trigger} type="button" className="row-more" aria-haspopup="menu" aria-expanded={isOpen} aria-label={`Më shumë veprime: ${name}`} onClick={toggle}>⋯</button>
      )}
      {isOpen && (
        <div ref={menu} className="row-menu" role="menu" tabIndex={-1} style={place} onKeyDown={onMenuKeyDown}>
          {rest.map((action) => (
            <button key={action.label} type="button" role="menuitem" className={action.danger ? 'delete' : ''} onClick={() => { close(); action.onClick(); }}>{action.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
