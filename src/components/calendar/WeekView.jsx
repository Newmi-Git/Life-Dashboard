import { ChevronRight } from 'lucide-react';
import { weekDays, todayISO, formatWeekday } from '../../utils/dates';
import { EVENT_KIND_META } from '../../utils/selectors';

/**
 * Week view: 7 columns on md+, stacked day sections on mobile.
 * Tapping an item navigates to its section.
 */
export default function WeekView({ weekStart, feed, onNavigate }) {
  const days = weekDays(weekStart);
  const today = todayISO();

  return (
    <div>
      {/* Mobile: stacked days */}
      <div className="space-y-2 md:hidden">
        {days.map((d) => {
          const items = feed.filter((f) => f.date === d);
          const isToday = d === today;
          return (
            <div key={d} className={`card px-3.5 py-2.5 ${isToday ? 'border-sage-500/60 dark:border-sage-400/50' : ''}`}>
              <div className="flex items-center justify-between">
                <p className={`text-xs font-semibold ${isToday ? 'text-sage-700 dark:text-sage-300' : 'text-ink/60 dark:text-ink-dark/60'}`}>
                  {formatWeekday(d)} {Number(d.slice(8))}
                  {isToday && <span className="ml-1.5 text-[10px] uppercase tracking-wide">today</span>}
                </p>
                <span className="text-[10px] text-ink/40 dark:text-ink-dark/40">{items.length || ''}</span>
              </div>
              <div className="mt-1 space-y-1">
                {items.length === 0 && <p className="text-[11px] text-ink/35 dark:text-ink-dark/35">—</p>}
                {items.map((ev, i) => (
                  <button
                    key={`${ev.kind}-${ev.id}-${i}`}
                    onClick={() => onNavigate(ev.to)}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-hover dark:hover:bg-hover-dark"
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: EVENT_KIND_META[ev.kind].color }} />
                    <span className="min-w-0 flex-1 truncate text-xs text-ink/80 dark:text-ink-dark/80">{ev.title}</span>
                    <span className="shrink-0 text-[9px] uppercase tracking-wide text-ink/35 dark:text-ink-dark/35">
                      {EVENT_KIND_META[ev.kind].label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* md+: 7-column grid */}
      <div className="hidden gap-2 md:grid md:grid-cols-7">
        {days.map((d) => {
          const items = feed.filter((f) => f.date === d);
          const isToday = d === today;
          return (
            <div
              key={d}
              className={`flex min-h-[220px] flex-col rounded-xl border p-2 ${
                isToday
                  ? 'border-sage-500/60 bg-sage-500/5 dark:border-sage-400/50 dark:bg-sage-400/5'
                  : 'border-line bg-card/40 dark:border-line-dark dark:bg-card-dark/40'
              }`}
            >
              <div className="mb-2 flex items-baseline justify-between">
                <p className={`text-xs font-semibold ${isToday ? 'text-sage-700 dark:text-sage-300' : 'text-ink/55 dark:text-ink-dark/55'}`}>
                  {formatWeekday(d)}
                </p>
                <p className={`tabular text-sm font-semibold ${isToday ? 'text-sage-700 dark:text-sage-300' : 'text-ink/70 dark:text-ink-dark/70'}`}>
                  {Number(d.slice(8))}
                </p>
              </div>
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto no-scrollbar">
                {items.map((ev, i) => (
                  <button
                    key={`${ev.kind}-${ev.id}-${i}`}
                    onClick={() => onNavigate(ev.to)}
                    className="flex w-full items-start gap-1.5 rounded-lg bg-card px-2 py-1.5 text-left transition-colors hover:bg-hover dark:bg-card-dark dark:hover:bg-hover-dark"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: EVENT_KIND_META[ev.kind].color }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] leading-tight text-ink/85 dark:text-ink-dark/85">{ev.title}</span>
                      <span className="block text-[9px] uppercase tracking-wide text-ink/40 dark:text-ink-dark/40">
                        {EVENT_KIND_META[ev.kind].label}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
