import { useId } from 'react';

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
  const sliding = slide && options.length === 2;
  return (
    <fieldset className="segmented">
      <legend className={hideLabel ? 'sr-only' : 'field-label'}>{label}</legend>
      <div className={`segmented-options${sliding ? ' segmented-slide' : ''}`}
        data-active={sliding ? options.findIndex((option) => option.value === value) : undefined}>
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
