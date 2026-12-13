import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Target,
  ListTodo,
  Flame,
  CalendarDays,
  Wallet,
  ShoppingBag,
  Bookmark,
  StickyNote,
  FolderKanban,
  NotebookText,
  Settings,
  Sprout,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Planning',
    items: [
      { to: '/goals', label: 'Goals', icon: Target },
      { to: '/tasks', label: 'Tasks', icon: ListTodo },
      { to: '/habits', label: 'Habits', icon: Flame },
      { to: '/calendar', label: 'Calendar', icon: CalendarDays },
    ],
  },
  {
    label: 'Money',
    items: [
      { to: '/finances', label: 'Finances', icon: Wallet },
      { to: '/payday', label: 'Payday planner', icon: ShoppingBag },
    ],
  },
  {
    label: 'Library',
    items: [
      { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
      { to: '/notes', label: 'Notes & ideas', icon: StickyNote },
      { to: '/projects', label: 'Projects', icon: FolderKanban },
    ],
  },
  {
    label: 'Life',
    items: [{ to: '/reviews', label: 'Monthly review', icon: NotebookText }],
  },
];

export default function Sidebar() {
  return (
    <aside className="hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-card px-3 py-4 dark:border-line-dark dark:bg-card-dark md:flex lg:w-64 lg:px-4">
      <Link to="/" className="mb-5 flex items-center gap-3 px-2 py-1.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm">
          <Sprout size={19} />
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-ink dark:text-ink-dark">
          LifePlanner
        </span>
      </Link>

      <nav className="flex-1 space-y-4 overflow-y-auto no-scrollbar">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="section-title mb-1.5 px-3">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    <item.icon size={17} strokeWidth={2} />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-3 border-t border-line pt-3 dark:border-line-dark">
        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
          <Settings size={17} strokeWidth={2} />
          Settings
        </NavLink>
        <p className="px-3 pb-1 pt-2 text-[10px] text-ink/30 dark:text-ink-dark/30">
          Personal edition · v1.0.0
        </p>
      </div>
    </aside>
  );
}
