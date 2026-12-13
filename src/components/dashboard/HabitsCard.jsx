import { Flame } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import { useApp } from '../../context/AppContext';
import { todayISO, formatWeekday } from '../../utils/dates';
import { habitStreak } from '../../utils/habits';
import { habitIconById } from '../../data/categories';
import { addDays } from '../../utils/dates';

const last7 = (today) => Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

/** Habit summary: today's check-ins with streaks. */
export default function HabitsCard() {
  const { data, toggleHabitDay } = useApp();
  const today = todayISO();
  const habits = data.habits || [];

  return (
    <SectionCard title="Habits today" to="/habits">
      {habits.length === 0 ? (
        <EmptyState
          compact
          icon={Flame}
          title="No habits yet"
          description="Small daily wins build the big goals."
        />
      ) : (
        <ul className="space-y-1">
          {habits.map((h) => {
            const Icon = habitIconById(h.icon).icon;
            const streak = habitStreak(h, today);
            const done = !!(h.checkins || {})[today];
            return (
              <li key={h.id} className="flex items-center gap-2.5 py-1">
                <button
                  onClick={() => toggleHabitDay(h, today)}
                  aria-label={`${done ? 'Undo' : 'Check in'} ${h.name}`}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 ${
                    done
                      ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                      : 'border-line text-ink/50 hover:border-sage-400 hover:text-sage-600 dark:border-line-dark dark:text-ink-dark/50'
                  }`}
                >
                  <Icon size={16} />
                </button>
                <span
                  className={`min-w-0 flex-1 truncate text-sm ${
                    done ? 'text-ink/40 line-through dark:text-ink-dark/40' : 'font-medium text-ink dark:text-ink-dark'
                  }`}
                >
                  {h.name}
                </span>
                {streak > 0 && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-honey-600 dark:text-honey-300">
                    <Flame size={13} />
                    {streak}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
