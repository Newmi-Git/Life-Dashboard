/** Priority / status / generic badges. */

const PRIORITY_STYLES = {
  high: 'bg-rust-50 text-rust-700 dark:bg-rust-600/15 dark:text-rust-300',
  medium: 'bg-honey-50 text-honey-700 dark:bg-honey-600/15 dark:text-honey-300',
  low: 'bg-surface text-ink/60 dark:bg-hover-dark dark:text-ink-dark/60',
};

export function PriorityBadge({ priority }) {
  const p = String(priority || 'medium').toLowerCase();
  return <span className={`badge ${PRIORITY_STYLES[p] || PRIORITY_STYLES.medium}`}>{p}</span>;
}

const STATUS_STYLES = {
  active: 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300',
  completed: 'bg-sage-600 text-white dark:bg-sage-700',
  planning: 'bg-surface text-ink/60 dark:bg-hover-dark dark:text-ink-dark/60',
  'on-hold': 'bg-honey-50 text-honey-700 dark:bg-honey-600/15 dark:text-honey-300',
  done: 'bg-sage-600 text-white dark:bg-sage-700',
};

export function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  return (
    <span className={`badge ${STATUS_STYLES[key] || STATUS_STYLES.planning}`}>
      {label || status}
    </span>
  );
}

/** Toned chip for due labels / meta. */
const TONE_STYLES = {
  danger: 'bg-rust-50 text-rust-700 dark:bg-rust-600/15 dark:text-rust-300',
  accent: 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300',
  neutral: 'bg-surface text-ink/60 dark:bg-hover-dark dark:text-ink-dark/60',
  success: 'bg-sage-600 text-white dark:bg-sage-700',
  honey: 'bg-honey-50 text-honey-700 dark:bg-honey-600/15 dark:text-honey-300',
};

export function ToneBadge({ tone = 'neutral', children }) {
  return <span className={`badge ${TONE_STYLES[tone] || TONE_STYLES.neutral}`}>{children}</span>;
}
