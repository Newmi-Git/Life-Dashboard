import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  Wallet,
  MoreHorizontal,
  Target,
  Flame,
  ShoppingBag,
  Bookmark,
  StickyNote,
  FolderKanban,
  NotebookText,
  Settings,
  X,
} from 'lucide-react';
import Modal from '../common/Modal';

const PRIMARY = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'Tasks', icon: ListTodo },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/finances', label: 'Money', icon: Wallet },
];

const MORE = [
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/habits', label: 'Habits', icon: Flame },
  { to: '/payday', label: 'Payday planner', icon: ShoppingBag },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/notes', label: 'Notes & ideas', icon: StickyNote },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/reviews', label: 'Monthly review', icon: NotebookText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/** Mobile bottom navigation + "More" sheet with the remaining sections. */
export default function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <nav
        className="z-40 shrink-0 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] dark:border-line-dark dark:bg-card-dark md:hidden"
        aria-label="Primary mobile navigation"
      >
        <ul className="grid grid-cols-5">
          {PRIMARY.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
                    isActive
                      ? 'text-sage-600 dark:text-sage-300'
                      : 'text-ink/45 dark:text-ink-dark/45'
                  }`
                }
              >
                <item.icon size={20} strokeWidth={2} />
                {item.label}
              </NavLink>
            </li>
          ))}
          <li>
            <button
              onClick={() => setMoreOpen(true)}
              className="flex w-full flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-ink/45 transition-colors hover:text-ink dark:text-ink-dark/45 dark:hover:text-ink-dark"
            >
              <MoreHorizontal size={20} strokeWidth={2} />
              More
            </button>
          </li>
        </ul>
      </nav>

      <Modal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="All sections"
        subtitle="Everything in your planner"
        size="sm"
        footer={
          <button className="btn-secondary btn-sm" onClick={() => setMoreOpen(false)}>
            <X size={14} />
            Close
          </button>
        }
      >
        <ul className="grid grid-cols-2 gap-2">
          {MORE.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-sage-500 bg-sage-500/10 text-sage-700 dark:border-sage-400/60 dark:bg-sage-400/10 dark:text-sage-300'
                      : 'border-line bg-card text-ink/70 hover:bg-hover dark:border-line-dark dark:bg-card-dark dark:text-ink-dark/70 dark:hover:bg-hover-dark'
                  }`
                }
              >
                <item.icon size={17} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
