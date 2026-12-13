import { clamp } from '../../utils/format';

/** Slim progress bar. tone: sage | rust | honey */
export default function ProgressBar({ value = 0, tone = 'sage', className = '', height = 6 }) {
  const pct = clamp(Math.round(value), 0, 100);
  const fill =
    tone === 'rust'
      ? 'bg-rust-500'
      : tone === 'honey'
      ? 'bg-honey-500'
      : 'bg-sage-500';
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-ink/10 dark:bg-ink-dark/15 ${className}`}
      style={{ height }}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full ${fill} transition-[width] duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
