import { useEffect, useId, useRef, useState } from 'react';

/** A dropdown where several options can be ticked. `value` is a list of option values. */
export default function MultiSelect({ label, options, value, onChange, className = '', error }) {
  const [isOpen, setIsOpen] = useState(false);
  const field = useRef(null);
  const trigger = useRef(null);
  const list = useRef(null);
  const id = useId();
  const chosen = value.map(Number);
  const chosenLabels = options.filter((option) => chosen.includes(Number(option.value))).map((option) => option.label);

  useEffect(() => {
    if (!isOpen) return undefined;
    list.current.scrollIntoView?.({ block: 'nearest' });
    const outside = (event) => !field.current.contains(event.target) && setIsOpen(false);
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [isOpen]);

  const onKeyDown = (event) => {
    if (event.key !== 'Escape' || !isOpen) return;
    event.stopPropagation(); // Escape would also close the panel around the form.
    setIsOpen(false);
    trigger.current.focus();
  };
  const onBlur = (event) => {
    if (event.relatedTarget && !field.current.contains(event.relatedTarget)) setIsOpen(false);
  };
  const toggle = (optionValue) => onChange(chosen.includes(optionValue)
    ? chosen.filter((item) => item !== optionValue)
    : [...chosen, optionValue]);

  return (
    <div ref={field} className={`multi-select ${className}`} onKeyDown={onKeyDown} onBlur={onBlur}>
      <span id={`${id}-label`} className="multi-select-label">{label}</span>
      <button
        ref={trigger}
        type="button"
        className={`multi-select-trigger ${chosenLabels.length ? '' : 'is-empty'}`}
        aria-expanded={isOpen}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span id={`${id}-value`}>{chosenLabels.join(', ') || `Zgjidhni: ${label.toLowerCase()}`}</span>
      </button>
      {isOpen && (
        <div ref={list} className="multi-select-list" role="group" aria-labelledby={`${id}-label`}>
          {options.map((option) => (
            <label key={option.value}>
              <input type="checkbox" checked={chosen.includes(Number(option.value))} onChange={() => toggle(Number(option.value))} />
              <span>{option.label}</span>
            </label>
          ))}
          {options.length === 0 && <p>Nuk ka asgjë për të zgjedhur.</p>}
        </div>
      )}
      {error && <span id={`${id}-error`} className="field-error">{error}</span>}
    </div>
  );
}
