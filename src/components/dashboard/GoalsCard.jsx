import { Link } from 'react-router-dom';
import { Target, ChevronRight } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import ProgressBar from '../common/ProgressBar';
import { ToneBadge } from '../common/Badges';
import { useApp } from '../../context/AppContext';
import { getActiveGoals, goalProgress, goalDueInfo } from '../../utils/selectors';
import { goalCategoryById } from '../../data/categories';
import { todayISO, formatDateFull } from '../../utils/dates';

/** Active goals with progress and nearest deadlines. */
export default function GoalsCard() {
  const { data } = useApp();
  const today = todayISO();
  const active = getActiveGoals(data.goals)
    .slice()
    .sort((a, b) => {
      const ad = a.deadline || '9999';
      const bd = b.deadline || '9999';
      return ad < bd ? -1 : ad > bd ? 1 : 0;
    })
    .slice(0, 4);

  return (
    <SectionCard title="Active goals" to="/goals" className="md:col-span-2">
      {active.length === 0 ? (
        <EmptyState
          compact
          icon={Target}
          title="No active goals"
          description="Set a goal in any life category to start tracking it here."
        />
      ) : (
        <ul className="space-y-1">
          {active.map((g) => {
            const cat = goalCategoryById(g.category);
            const prog = goalProgress(g);
            const due = goalDueInfo(g, today);
            const done = (g.milestones || []).filter((m) => m.done).length;
            return (
              <li key={g.id}>
                <Link
                  to="/goals"
                  className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-hover dark:hover:bg-hover-dark"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <cat.icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-ink dark:text-ink-dark">{g.title}</span>
                      <span className="tabular shrink-0 text-xs font-semibold text-ink/50 dark:text-ink-dark/50">
                        {prog}%
                      </span>
                    </span>
                    <span className="mt-1 block">
                      <ProgressBar value={prog} height={5} />
                    </span>
                    <span className="mt-1 block truncate text-[11px] text-ink/45 dark:text-ink-dark/45">
                      {cat.label}
                      {g.milestones && g.milestones.length > 0 && ` · ${done}/${g.milestones.length} milestones`}
                      {g.deadline && ` · ${formatDateFull(g.deadline)}`}
                    </span>
                  </span>
                  {due && <ToneBadge tone={due.tone}>{due.label}</ToneBadge>}
                  <ChevronRight size={15} className="shrink-0 text-ink/30 dark:text-ink-dark/30" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
