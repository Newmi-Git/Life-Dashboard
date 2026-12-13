import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MobileNav from './MobileNav';
import QuickAdd from './QuickAdd';
import { Plus } from 'lucide-react';

/** App shell: desktop sidebar / mobile bottom nav, top utility bar, scrollable main. */
export default function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="flex h-dvh overflow-hidden bg-surface text-ink dark:bg-surface-dark dark:text-ink-dark">
      <Sidebar />

      <div className="flex h-dvh min-w-0 flex-1 flex-col">
        <TopBar />

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div
            key={pathname}
            className="mx-auto w-full max-w-7xl animate-fade-in px-4 pb-24 pt-5 sm:px-6 sm:pt-6 md:pb-10 lg:px-8"
          >
            <Outlet />
          </div>
        </main>

        <MobileNav />
      </div>

      {/* Mobile quick-add floating button (sits above the bottom nav). */}
      <button
        onClick={() => {
          window.dispatchEvent(new CustomEvent('lifeplanner:quickadd'));
        }}
        className="fixed z-40 flex items-center justify-center rounded-full bg-sage-600 text-white shadow-card-hover transition-transform hover:bg-sage-700 active:scale-95 md:hidden"
        style={{
          right: 'max(1rem, env(safe-area-inset-right))',
          bottom: 'calc(5.5rem + env(safe-area-inset-bottom))',
          height: 52,
          width: 52,
        }}
        aria-label="Quick add"
      >
        <Plus size={24} />
      </button>

      <QuickAdd />
    </div>
  );
}
