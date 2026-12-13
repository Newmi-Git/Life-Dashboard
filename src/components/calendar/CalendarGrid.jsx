import { useMemo } from 'react';
import { monthMatrix, todayISO } from '../../utils/dates';
import { EVENT_KIND_META } from '../../utils/selectors';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Month grid. Dots + labels on sm+, dots + counts on small screens. */
export default function CalendarGrid({ year, month, feed, selected, onSelectDay }) {
  const cells = useMemo(() => monthMatrix(year, month), [year, month]);
  const byDate = useMemo(() => {
    const map = new Map();
    feed.forEach((f) => {
      if (!map.has(f.date)) map.set(f.date, []);
      map.get(f.date).push(f);
    });
    return map;
  }, [feed]);

  const today = todayISO();

  return (
    <div>
      <div className="mb-1.5 grid grid-cols-7 gap-1 sm:gap-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1 text-center text-[10px] font-semibold uppercase tracking-wide text-ink/40 dark:text-ink-dark/40">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {cells.map((cell) => {
          const items = byDate.get(cell.iso) || [];
          const isToday = cell.iso === today;
          const isSelected = cell.iso === selected;
          return (
            <button
              key={cell.iso}
              onClick={() => onSelectDay(cell.iso)}
              aria-label={`Open ${cell.iso}`}
              className={`relative min-h-[58px] rounded-lg border p-1 text-left transition-colors sm:min-h-[88px] sm:p-2 sm:rounded-xl lg:min-h-[100px] ${
                cell.inMonth
                  ? isSelected
                    ? 'border-sage-500 bg-sage-500/5 dark:border-sage-400/80 dark:bg-sage-400/5'
                    : 'border-line bg-card/50 hover:border-sage-300 dark:border-line-dark dark:bg-card-dark/50 dark:hover:border-sage-700'
                  : 'border-transparent opacity-30'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                  isToday
                    ? 'bg-sage-600 text-white dark:bg-sage-500'
                    : 'text-ink/70 dark:text-ink-dark/70'
                }`}
              >
                {cell.day}
              </span>
              <div className="mt-1 space-y-1">
                {items.slice(0, 2).map((ev, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: EVENT_KIND_META[ev.kind].color }} />
                    <span className="hidden truncate text-[10px] leading-tight text-ink/70 dark:text-ink-dark/70 sm:block">
                      {ev.title}
                    </span>
                  </div>
                ))}
                {items.length > 2 && (
                  <span className="text-[9px] font-medium text-ink/45 dark:text-ink-dark/45">+{items.length - 2}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
