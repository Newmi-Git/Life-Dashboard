import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import { useApp } from '../../context/AppContext';
import { getRecentlyUpdated } from '../../utils/selectors';
import { timeAgo } from '../../utils/dates';
import {
  Target,
  ListTodo,
  Flame,
  Wallet,
  PiggyBank,
  ShoppingBag,
  Bookmark,
  StickyNote,
  FolderKanban,
  NotebookText,
  CalendarDays,
  Receipt,
} from 'lucide-react';

const ICONS = {
  goal: Target,
  task: ListTodo,
  habit: Flame,
  income: Wallet,
  budget: Wallet,
  savings: PiggyBank,
  wishlist: ShoppingBag,
  bookmark: Bookmark,
  note: StickyNote,
  project: FolderKanban,
  review: NotebookText,
  event: CalendarDays,
  expense: Receipt,
};

/** Recently updated items across the whole app. */
export default function RecentActivityCard() {
  const { data } = useApp();
  const rows = getRecentlyUpdated(data, 6);

  return (
    <SectionCard title="Recently updated">
      {rows.length === 0 ? (
        <EmptyState compact icon={History} title="No activity yet" description="Changes appear here as you work." />
      ) : (
        <ul className="divide-y divide-line/60 dark:divide-line-dark/60">
          {rows.map((r) => {
            const Icon = ICONS[r.kind] || History;
            return (
              <li key={`${r.kind}-${r.id}`}>
                <Link
                  to={r.to}
                  className="flex items-center gap-2.5 py-2 transition-colors hover:opacity-80"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-50 text-sage-600 dark:bg-sage-500/10 dark:text-sage-300">
                    <Icon size={13} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink/80 dark:text-ink-dark/80">
                    {r.title}
                  </span>
                  <span className="shrink-0 text-[10px] uppercase tracking-wide text-ink/35 dark:text-ink-dark/35">
                    {r.kind} · {timeAgo(r.updatedAt)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
