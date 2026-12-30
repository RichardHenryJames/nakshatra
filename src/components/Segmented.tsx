import { useId, useLayoutEffect, useRef } from 'react';

interface Props<T extends string> {
  label: string;
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  hideLabel?: boolean;
  slide?: boolean;
}

/** A radio group styled as a segmented control, with full keyboard support. */
export function Segmented<T extends string>({ label, value, options, onChange, hideLabel, slide }: Props<T>) {
  const name = useId();
  const box = useRef<HTMLDivElement>(null);
  const keys = options.map((option) => option.label).join('|');

  // The highlight is measured from the chosen label, so it glides correctly even when options wrap onto two rows.
  useLayoutEffect(() => {
    const element = box.current!;
    const place = () => {
      const selected = element.querySelector<HTMLElement>('label.selected');
      if (!selected?.offsetWidth) {
        delete element.dataset.pill;
        return;
      }
      element.style.setProperty('--pill-x', `${selected.offsetLeft}px`);
      element.style.setProperty('--pill-y', `${selected.offsetTop}px`);
      element.style.setProperty('--pill-w', `${selected.offsetWidth}px`);
      element.style.setProperty('--pill-h', `${selected.offsetHeight}px`);
      element.dataset.pill = '';
    };
    place();
    // Moves animate only after the first placement.
    const frame = requestAnimationFrame(() => { element.dataset.ready = ''; });
    const observer = new ResizeObserver(place);
    [element, ...element.querySelectorAll('label')].forEach((node) => observer.observe(node));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [value, keys]);

  return (
    <fieldset className="segmented">
      <legend className={hideLabel ? 'sr-only' : 'field-label'}>{label}</legend>
      <div ref={box} className={`segmented-options${slide ? ' segmented-large' : ''}`}>
        {options.map((option) => (
          <label key={option.value} className={value === option.value ? 'selected' : ''}>
            <input type="radio" name={name} value={option.value} checked={value === option.value}
              onChange={() => onChange(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
