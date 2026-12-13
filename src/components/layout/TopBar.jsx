import { useState } from 'react';
import { Search, Sun, Moon, Plus, Sprout } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import GlobalSearch from './GlobalSearch';

/** Top utility bar: global search (desktop), theme toggle, quick add. */
export default function TopBar() {
  const { theme, toggleTheme } = useApp();
  const [mobileSearch, setMobileSearch] = useState(false);

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-card px-3 dark:border-line-dark dark:bg-card-dark sm:px-4 md:gap-3 md:px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage-600 text-white md:hidden">
          <Sprout size={16} />
        </span>

        <div className="hidden min-w-0 flex-1 md:block">
          <GlobalSearch />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            className="btn-icon md:hidden"
            onClick={() => setMobileSearch(true)}
            aria-label="Open search"
          >
            <Search size={18} />
          </button>
          <button
            className="btn-icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="btn-primary btn-sm hidden sm:inline-flex"
            onClick={() => window.dispatchEvent(new CustomEvent('lifeplanner:quickadd'))}
          >
            <Plus size={15} />
            Quick add
          </button>
        </div>
      </header>

      {mobileSearch && <GlobalSearch variant="overlay" onClose={() => setMobileSearch(false)} />}
    </>
  );
}
