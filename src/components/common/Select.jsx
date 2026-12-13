import { ChevronDown } from 'lucide-react';

/** Native select styled to match .input — reliable on mobile keyboards & a11y. */
export default function Select({ options, value, onChange, className = '', ariaLabel }) {
  return (
    <div className={`relative ${className}`}>
      <select
        className="input appearance-none pr-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/40 dark:text-ink-dark/40"
      />
    </div>
  );
}
