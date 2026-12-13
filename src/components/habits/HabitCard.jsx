import { useState } from 'react';
import { Flame, Pencil, Trash2, CalendarDays, TrendingUp, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { todayISO, addDays, formatWeekday, monthKey } from '../../utils/dates';
import { habitStreak, bestStreak, checkinsInRange, monthStats } from '../../utils/habits';
import { habitIconById } from '../../data/categories';
import HabitCalendar from './HabitCalendar';

/** Habit card: 7-day strip, streak, weekly and monthly stats, month calendar toggle. */
export default function HabitCard({ habit, onEdit, onDelete }) {
  const { toggleHabitDay } = useApp();
  const today = todayISO();
  const [showCalendar, setShowCalendar] = useState(false);
  const [month, setMonth] = useState(monthKey(today));

  const Icon = habitIconById(habit.icon).icon;
  const streak = habitStreak(habit, today);
  const best = bestStreak(habit);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const weekStart = addDays(today, -6);
  const weekDone = checkinsInRange(habit, weekStart, today);
  const stats = monthStats(habit, month, today);

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-500/10 text-sage-600 dark:bg-sage-400/10 dark:text-sage-300">
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-semibold text-ink dark:text-ink-dark sm:text-[15px]">{habit.name}</h3>
            <div className="flex shrink-0 items-center gap-0.5">
              <button onClick={() => onEdit(habit)} className="btn-icon h-8 w-8" aria-label={`Edit ${habit.name}`}>
                <Pencil size={14} />
              </button>
              <button
                onClick={() => onDelete(habit)}
                className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                aria-label={`Delete ${habit.name}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink/50 dark:text-ink-dark/50">
            <span className="inline-flex items-center gap-1 font-semibold text-honey-600 dark:text-honey-300">
              <Flame size={12} />
              {streak} day streak
            </span>
            <span className="inline-flex items-center gap-1">
              <Trophy size={11} />
              best {best}
            </span>
            <span className="inline-flex items-center gap-1">
              <TrendingUp size={11} />
              {weekDone}/7 this week{habit.target && habit.target < 7 ? ` (goal ${habit.target})` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* 7-day strip */}
      <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
        {days.map((d) => {
          const done = !!(habit.checkins || {})[d];
          const isToday = d === today;
          return (
            <button
              key={d}
              onClick={() => toggleHabitDay(habit, d)}
              aria-label={`${done ? 'Undo' : 'Check in'} for ${formatWeekday(d)} ${d}`}
              className={`flex flex-col items-center gap-1 rounded-lg py-1.5 transition-all active:scale-90 ${
                isToday ? 'bg-sage-500/10 dark:bg-sage-400/10' : 'hover:bg-hover dark:hover:bg-hover-dark'
              }`}
            >
              <span className={`text-[9px] font-medium uppercase ${isToday ? 'text-sage-700 dark:text-sage-300' : 'text-ink/35 dark:text-ink-dark/35'}`}>
                {formatWeekday(d).slice(0, 1)}
              </span>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                  done
                    ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                    : 'border-ink/15 text-[9px] text-ink/40 dark:border-ink-dark/20 dark:text-ink-dark/40'
                }`}
              >
                {done ? '' : Number(d.slice(8))}
              </span>
            </button>
          );
        })}
      </div>

      {/* Calendar toggle */}
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 dark:border-line-dark">
        <button
          onClick={() => setShowCalendar((s) => !s)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
        >
          <CalendarDays size={13} />
          {showCalendar ? 'Hide month view' : 'Month view'}
        </button>
        <span className="text-[11px] text-ink/45 dark:text-ink-dark/45">
          {stats.done} check-ins this month
        </span>
      </div>

      {showCalendar && (
        <div className="mt-3">
          <HabitCalendar habit={habit} month={month} onMonthChange={setMonth} onToggleDay={(d) => toggleHabitDay(habit, d)} />
        </div>
      )}
    </article>
  );
}
