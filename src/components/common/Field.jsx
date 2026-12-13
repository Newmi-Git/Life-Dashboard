/** Form field wrapper: label, control, optional hint and error. */
export default function Field({ label, hint, error, children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink/40 dark:text-ink-dark/40">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
