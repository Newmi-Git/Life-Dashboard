import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Target, CheckSquare, Flame, Wallet, Bookmark, Lightbulb,
  FolderKanban, CalendarDays, ClipboardCheck, Settings, Sun, Moon, LogOut, Zap
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/habits', icon: Flame, label: 'Habits' },
  { to: '/finance', icon: Wallet, label: 'Finance' },
  { to: '/calendar', icon: CalendarDays, label: 'Calendar' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks' },
  { to: '/notes', icon: Lightbulb, label: 'Notes' },
  { to: '/review', icon: ClipboardCheck, label: 'Review' },
  { to: '/settings', icon: Settings, label: 'Settings' }
];

export default function Layout({ children }) {
  const { theme, toggle } = useTheme();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const mainLinks = links.filter((l) => l.to !== '/settings');

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 px-4 h-14 border-b border-slate-200 dark:border-slate-700">
          <Zap className="text-primary-500" size={22} />
          <span className="font-bold text-lg">LifeDash</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${
                  isActive
                    ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 font-medium'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex gap-2">
          <button className="btn-ghost flex-1" onClick={toggle}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button className="btn-ghost" title="Log out" onClick={() => signOut()}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between h-14 px-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Zap className="text-primary-500" size={20} />
            <span className="font-bold">LifeDash</span>
          </div>
          <div className="flex gap-1">
            <button className="btn-ghost !p-2" onClick={toggle}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="btn-ghost !p-2" onClick={() => navigate('/settings')}><Settings size={18} /></button>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 md:pb-6 max-w-6xl w-full mx-auto">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 safe-bottom">
          <div className="grid grid-cols-6">
            {mainLinks.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center py-2 text-[10px] ${
                    isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'
                  }`
                }
              >
                <Icon size={20} />
                <span className="mt-0.5 truncate w-full text-center px-0.5">{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
