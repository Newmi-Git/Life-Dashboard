import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, CalendarDays } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Ring from '../components/common/Ring';
import TodayTasksCard from '../components/dashboard/TodayTasksCard';
import HabitsCard from '../components/dashboard/HabitsCard';
import FinanceCard from '../components/dashboard/FinanceCard';
import PaydayCard from '../components/dashboard/PaydayCard';
import GoalsCard from '../components/dashboard/GoalsCard';
import ProjectsCard from '../components/dashboard/ProjectsCard';
import ResourcesCard from '../components/dashboard/ResourcesCard';
import NotesCard from '../components/dashboard/NotesCard';
import RecentActivityCard from '../components/dashboard/RecentActivityCard';
import { dashboardStats } from '../utils/selectors';
import { greeting, todayFull, todayISO } from '../utils/dates';
import { formatZAR } from '../utils/format';

/** Central life dashboard. Every card links to its section. */
export default function Dashboard() {
  const { data } = useApp();
  const today = todayISO();
  const stats = useMemo(() => dashboardStats(data, today), [data, today]);
  const net = stats.monthIncome - stats.monthExpenses;

  return (
    <>
      {/* Welcome + overall goal progress */}
      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <section className="card p-5 md:col-span-2">
          <p className="section-title mb-1 inline-flex items-center gap-1">
            <CalendarDays size={11} />
            {todayFull()}
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-2xl">
            {greeting()} — let’s make today count.
          </h1>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Link
              to="/tasks"
              className="rounded-xl border border-line bg-card px-3 py-2 transition-colors hover:border-sage-300 dark:border-line-dark dark:bg-card-dark dark:hover:border-sage-700"
            >
              <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">{stats.dueToday}</p>
              <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">due today</p>
            </Link>
            <Link
              to="/tasks"
              className={`rounded-xl border px-3 py-2 transition-colors ${
                stats.overdue > 0
                  ? 'border-rust-300/60 bg-rust-50 hover:border-rust-500/60 dark:border-rust-600/40 dark:bg-rust-600/10'
                  : 'border-line bg-card dark:border-line-dark dark:bg-card-dark'
              }`}
            >
              <p className={`tabular text-lg font-semibold ${stats.overdue > 0 ? 'text-rust-600 dark:text-rust-300' : 'text-ink dark:text-ink-dark'}`}>
                {stats.overdue}
              </p>
              <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">overdue</p>
            </Link>
            <Link
              to="/habits"
              className="rounded-xl border border-line bg-card px-3 py-2 transition-colors hover:border-sage-300 dark:border-line-dark dark:bg-card-dark dark:hover:border-sage-700"
            >
              <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">{stats.habitsToday}</p>
              <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">habits to check</p>
            </Link>
            <Link
              to="/finances"
              className="rounded-xl border border-line bg-card px-3 py-2 transition-colors hover:border-sage-300 dark:border-line-dark dark:bg-card-dark dark:hover:border-sage-700"
            >
              <p
                className={`tabular text-lg font-semibold ${
                  net >= 0 ? 'text-sage-700 dark:text-sage-300' : 'text-rust-600 dark:text-rust-300'
                }`}
              >
                {net >= 0 ? '+' : ''}
                {formatZAR(net).replace('R ', '')}
              </p>
              <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">net this month (R)</p>
            </Link>
          </div>
        </section>

        <section className="card flex items-center gap-4 p-5">
          <Ring value={stats.goalProgress} size={92}>
            <span className="tabular text-xl font-bold text-ink dark:text-ink-dark">{stats.goalProgress}%</span>
            <span className="mt-0.5 text-[9px] uppercase tracking-wider text-ink/40 dark:text-ink-dark/40">
              on track
            </span>
          </Ring>
          <div className="min-w-0">
            <p className="section-title mb-1 inline-flex items-center gap-1">
              <Sparkles size={11} />
              Life goals
            </p>
            <p className="text-sm font-medium leading-snug text-ink/80 dark:text-ink-dark/80">
              {stats.activeGoals} active · {stats.completedGoals} completed
            </p>
            <Link
              to="/goals"
              className="mt-1.5 inline-block text-xs font-medium text-sage-600 hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
            >
              Review goals →
            </Link>
          </div>
        </section>
      </div>

      {/* Widgets */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <TodayTasksCard />
        <HabitsCard />
        <GoalsCard />
        <FinanceCard />
        <PaydayCard />
        <ProjectsCard />
        <NotesCard />
        <ResourcesCard />
        <RecentActivityCard />
      </div>
    </>
  );
}
