import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthMatrix, monthLabel, todayISO } from '../../utils/dates';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Visual habit calendar for a month — tap any day to toggle a check-in. */
export default function HabitCalendar({ habit, month, onMonthChange, onToggleDay }) {
  const [y, m] = month.split('-').map(Number);
  const cells = monthMatrix(y, m - 1);
  const today = todayISO();
  const checkins = habit.checkins || {};

  const shift = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const current = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;

  return (
    <div className="rounded-xl border border-line p-2.5 dark:border-line-dark">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold text-ink dark:text-ink-dark">{monthLabel(month)}</p>
        <div className="flex items-center gap-0.5">
          <button onClick={() => shift(-1)} className="btn-icon h-7 w-7" aria-label="Previous month">
            <ChevronLeft size={14} />
          </button>
          {month !== current && (
            <button onClick={() => onMonthChange(current)} className="btn-icon h-7 w-7 text-[10px]" aria-label="Current month">
              Now
            </button>
          )}
          <button onClick={() => shift(1)} className="btn-icon h-7 w-7" aria-label="Next month">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="py-0.5 text-center text-[9px] font-semibold uppercase text-ink/35 dark:text-ink-dark/35">
            {d}
          </span>
        ))}
        {cells.map((cell) => {
          const done = !!checkins[cell.iso];
          const isToday = cell.iso === today;
          return (
            <button
              key={cell.iso}
              onClick={() => onToggleDay(cell.iso)}
              aria-label={`${done ? 'Undo' : 'Check in'} ${cell.iso}`}
              className={`flex h-7 w-full items-center justify-center rounded-md text-[10px] font-medium transition-all active:scale-90 ${
                cell.inMonth ? (done ? 'bg-sage-500 text-white' : 'text-ink/60 hover:bg-hover dark:text-ink-dark/60 dark:hover:bg-hover-dark') : 'text-transparent'
              } ${isToday ? 'ring-2 ring-sage-500 ring-offset-1 ring-offset-card dark:ring-offset-card-dark' : ''}`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
