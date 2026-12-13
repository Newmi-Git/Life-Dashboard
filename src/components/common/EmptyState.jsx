/** Friendly empty state with optional call-to-action. */
export default function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${compact ? 'py-6' : 'py-12 px-6'}`}
    >
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-50 text-sage-600 dark:bg-sage-500/10 dark:text-sage-300">
        {Icon ? <Icon size={22} /> : null}
      </span>
      <p className="text-sm font-semibold text-ink dark:text-ink-dark">{title}</p>
      {description && (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink/50 dark:text-ink-dark/50">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
