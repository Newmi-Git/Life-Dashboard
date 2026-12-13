import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Target, ListTodo, Flame, Wallet, ShoppingCart, FolderKanban, Bookmark,
  StickyNote, Plus, CheckCircle2, Circle, ArrowRight, Loader2, TrendingUp,
  TrendingDown, Zap,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { useData } from '../context/DataContext';
import ProgressBar from '../components/common/ProgressBar';
import { fmtZAR, fmtDate, todayStr, computeStreak } from '../utils/format';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function Card({ to, icon: Icon, title, accent, children }) {
  const navigate = useNavigate();
  const inner = (
    <>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && (
            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${accent || 'bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300'}`}>
              <Icon size={16} />
            </span>
          )}
          <h2 className="font-semibold">{title}</h2>
        </div>
        {to && <ArrowRight size={16} className="text-slate-400" />}
      </div>
      {children}
    </>
  );
  if (!to) return <div className="card p-4">{inner}</div>;
  return (
    <div
      className="card p-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(to)}
    >
      {inner}
    </div>
  );
}

export default function Dashboard() {
  const {
    goals, tasks, habits, habitLogs, transactions, paydayItems,
    projects, projectTasks, bookmarks, notes, settings,
  } = useData();
  const navigate = useNavigate();
  const today = todayStr();

  const [quickTask, setQuickTask] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [quickExpense, setQuickExpense] = useState({ amount: '', description: '' });

  // ---- Goals ----
  const activeGoals = useMemo(() => goals.rows.filter((g) => g.status === 'active'), [goals.rows]);
  const avgGoalProgress = activeGoals.length
    ? Math.round(activeGoals.reduce((s, g) => s + (g.progress || 0), 0) / activeGoals.length)
    : 0;
  const upcomingGoals = useMemo(
    () =>
      [...activeGoals]
        .filter((g) => g.target_date)
        .sort((a, b) => (a.target_date || '').localeCompare(b.target_date || ''))
        .slice(0, 3),
    [activeGoals]
  );
  const noDateGoals = useMemo(
    () => activeGoals.filter((g) => !g.target_date).slice(0, Math.max(0, 3 - upcomingGoals.length)),
    [activeGoals, upcomingGoals.length]
  );
  const topGoals = [...upcomingGoals, ...noDateGoals];

  // ---- Today's tasks ----
  const todayTasks = useMemo(
    () =>
      tasks.rows.filter(
        (t) => !t.is_done && (t.due_date === today || (!t.due_date && t.scope === 'daily'))
      ),
    [tasks.rows, today]
  );
  const completedToday = useMemo(
    () => tasks.rows.filter((t) => t.is_done && t.completed_at && t.completed_at.slice(0, 10) === today).length,
    [tasks.rows, today]
  );
  const toggleTask = (t) =>
    t.is_done
      ? tasks.update(t.id, { is_done: false, completed_at: null })
      : tasks.update(t.id, { is_done: true, completed_at: new Date().toISOString() });

  // ---- Habits ----
  const activeHabits = useMemo(() => habits.rows.filter((h) => !h.archived), [habits.rows]);
  const habitState = useMemo(() => {
    const map = {};
    habitLogs.rows.forEach((l) => {
      (map[l.habit_id] = map[l.habit_id] || []).push(l.logged_on);
    });
    return map;
  }, [habitLogs.rows]);
  const loggedToday = (habitId) => (habitState[habitId] || []).includes(today);
  const toggleHabitLog = (habit) => {
    if (loggedToday(habit.id)) {
      const log = habitLogs.rows.find((l) => l.habit_id === habit.id && l.logged_on === today);
      if (log) habitLogs.remove(log.id);
    } else {
      habitLogs.add({ habit_id: habit.id, logged_on: today });
    }
  };

  // ---- Finance ----
  const monthStr = today.slice(0, 7); // YYYY-MM
  const monthTx = useMemo(
    () => transactions.rows.filter((t) => (t.occurred_on || '').slice(0, 7) === monthStr),
    [transactions.rows, monthStr]
  );
  const income = monthTx
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const expense = monthTx
    .filter((t) => t.type !== 'income')
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const net = income - expense;
  const chartData = [
    { name: 'Income', amount: Math.round(income) },
    { name: 'Expenses', amount: Math.round(expense) },
  ];

  // ---- Payday ----
  const unbought = paydayItems.rows.filter((i) => !i.is_bought);
  const unboughtTotal = unbought.reduce((s, i) => s + (Number(i.estimated_cost) || 0), 0);
  const paydayDay = settings?.payday_day || 25;
  const now = new Date();
  const paydayDate = new Date(now.getFullYear(), now.getMonth(), paydayDay);
  const daysToPayday = Math.max(
    0,
    Math.ceil((paydayDate - now) / 86400000)
  );

  // ---- Projects ----
  const activeProjects = useMemo(() => projects.rows.filter((p) => p.status === 'active'), [projects.rows]);
  const projectProgress = (projectId) => {
    const pts = projectTasks.rows.filter((t) => t.project_id === projectId);
    if (!pts.length) return 0;
    return Math.round((pts.filter((t) => t.is_done).length / pts.length) * 100);
  };

  // ---- Quick add ----
  const addQuickTask = async (e) => {
    e.preventDefault();
    const title = quickTask.trim();
    if (!title) return;
    setQuickTask('');
    await tasks.add({ title, scope: 'daily', is_done: false, due_date: today });
  };

  const addQuickNote = async (e) => {
    e.preventDefault();
    const title = quickNote.trim();
    if (!title) return;
    setQuickNote('');
    await notes.add({ title, content: '', pinned: false });
  };

  const addQuickExpense = async (e) => {
    e.preventDefault();
    const amount = Number(quickExpense.amount);
    const description = quickExpense.description.trim();
    if (!amount || amount <= 0 || !description) return;
    setQuickExpense({ amount: '', description: '' });
    await transactions.add({
      amount,
      description,
      type: 'expense',
      category: 'other',
      occurred_on: today,
    });
  };

  const recentBookmarks = useMemo(() => bookmarks.rows.slice(0, 5), [bookmarks.rows]);
  const recentNotes = useMemo(
    () =>
      [...notes.rows]
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
          (b.updated_at || b.created_at || '').localeCompare(a.updated_at || a.created_at || ''))
        .slice(0, 3),
    [notes.rows]
  );

  const loading =
    goals.loading || tasks.loading || habits.loading || habitLogs.loading ||
    transactions.loading || projects.loading;

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 text-slate-400">
        <Loader2 size={28} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">{greeting()}!</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{fmtDate(today)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Goals summary */}
        <Card to="/goals" icon={Target} title="Life Goals" accent="bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300">
          <p className="text-2xl font-bold mb-1">{avgGoalProgress}% <span className="text-sm font-normal text-slate-400">avg across {activeGoals.length} active</span></p>
          <div className="space-y-2">
            {topGoals.length === 0 && (
              <p className="text-sm text-slate-400">No active goals yet.</p>
            )}
            {topGoals.map((g) => (
              <div key={g.id}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="truncate pr-2 font-medium">{g.title}</span>
                  <span className="text-slate-400 shrink-0">{g.target_date ? fmtDate(g.target_date) : 'no date'}</span>
                </div>
                <ProgressBar value={g.progress || 0} />
              </div>
            ))}
          </div>
        </Card>

        {/* Today's tasks */}
        <Card to="/tasks" icon={ListTodo} title="Today" accent="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
          <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
            {todayTasks.length === 0 && (
              <p className="text-sm text-slate-400">Nothing due today — enjoy the calm.</p>
            )}
            {todayTasks.slice(0, 5).map((t) => (
              <button
                key={t.id}
                className="flex items-center gap-2 w-full text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-700 rounded px-1 py-0.5"
                onClick={() => toggleTask(t)}
              >
                {t.is_done ? <CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> : <Circle size={16} className="text-slate-400 shrink-0" />}
                <span className="truncate">{t.title}</span>
              </button>
            ))}
            {todayTasks.length > 5 && (
              <p className="text-xs text-slate-400">+{todayTasks.length - 5} more…</p>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-3">{completedToday} completed today</p>
        </Card>

        {/* Habits */}
        <Card to="/habits" icon={Flame} title="Habits" accent="bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300">
          <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
            {activeHabits.length === 0 && (
              <p className="text-sm text-slate-400">No habits yet.</p>
            )}
            {activeHabits.slice(0, 6).map((h) => {
              const done = loggedToday(h.id);
              const streak = computeStreak(habitState[h.id] || []);
              return (
                <button
                  key={h.id}
                  className="flex items-center justify-between gap-2 w-full text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-700 rounded px-1 py-0.5"
                  onClick={() => toggleHabitLog(h)}
                >
                  <span className="flex items-center gap-2 truncate">
                    {done ? <CheckCircle2 size={16} className="text-emerald-500 shrink-0" /> : <Circle size={16} className="text-slate-400 shrink-0" />}
                    <span className="truncate">{h.name}</span>
                  </span>
                  <span className={`text-xs shrink-0 ${streak > 0 ? 'text-orange-500 font-medium' : 'text-slate-400'}`}>
                    {streak > 0 ? `${streak}d 🔥` : '—'}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Finance */}
        <Card to="/finance" icon={Wallet} title={`Finance · ${new Date().toLocaleDateString('en-ZA', { month: 'long' })}`} accent="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-lg font-bold">{fmtZAR(net)}</span>
            <span className="text-xs text-slate-400">net this month</span>
          </div>
          <div className="h-28">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" tickFormatter={(v) => `R${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} width={44} />
                <Tooltip
                  formatter={(v) => fmtZAR(v)}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Bar dataKey="amount" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between text-xs mt-1">
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={12} /> In {fmtZAR(income)}
            </span>
            <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
              <TrendingDown size={12} /> Out {fmtZAR(expense)}
            </span>
          </div>
        </Card>

        {/* Payday */}
        <Card to="/finance" icon={ShoppingCart} title="Payday List" accent="bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300">
          <p className="text-2xl font-bold">{unbought.length} <span className="text-sm font-normal text-slate-400">items to buy</span></p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Estimated: <span className="font-semibold">{fmtZAR(unboughtTotal)}</span></p>
          <p className="text-xs text-slate-400 mt-3">Payday in {daysToPayday} day{daysToPayday === 1 ? '' : 's'} (day {paydayDay})</p>
        </Card>

        {/* Projects */}
        <Card to="/projects" icon={FolderKanban} title="Active Projects" accent="bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300">
          <div className="space-y-2">
            {activeProjects.length === 0 && (
              <p className="text-sm text-slate-400">No active projects.</p>
            )}
            {activeProjects.slice(0, 4).map((p) => (
              <div key={p.id}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="truncate pr-2 font-medium">{p.name || p.title}</span>
                  <span className="text-slate-400">{projectProgress(p.id)}%</span>
                </div>
                <ProgressBar value={projectProgress(p.id)} />
              </div>
            ))}
          </div>
        </Card>

        {/* Bookmarks */}
        <Card to="/bookmarks" icon={Bookmark} title="Recent Bookmarks" accent="bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-300">
          <ul className="space-y-1.5">
            {recentBookmarks.length === 0 && <p className="text-sm text-slate-400">No bookmarks yet.</p>}
            {recentBookmarks.map((b) => (
              <li key={b.id}>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm text-primary-600 dark:text-primary-400 hover:underline truncate block"
                >
                  {b.title || b.url}
                </a>
              </li>
            ))}
          </ul>
        </Card>

        {/* Notes */}
        <Card to="/notes" icon={StickyNote} title="Quick Notes" accent="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-300">
          <ul className="space-y-1.5">
            {recentNotes.length === 0 && <p className="text-sm text-slate-400">No notes yet.</p>}
            {recentNotes.map((n) => (
              <li key={n.id} className="text-sm truncate">
                {n.pinned && <span className="text-yellow-500 mr-1">★</span>}
                {n.title}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Quick add */}
      <div className="card p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300">
            <Zap size={16} />
          </span>
          <h2 className="font-semibold">Quick Add</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <form onSubmit={addQuickTask} className="flex gap-2">
            <input
              className="input"
              placeholder="Quick task for today…"
              value={quickTask}
              onChange={(e) => setQuickTask(e.target.value)}
            />
            <button type="submit" className="btn-primary !px-3 shrink-0" disabled={!quickTask.trim()}>
              <Plus size={16} />
            </button>
          </form>
          <form onSubmit={addQuickNote} className="flex gap-2">
            <input
              className="input"
              placeholder="Quick note title…"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
            />
            <button type="submit" className="btn-primary !px-3 shrink-0" disabled={!quickNote.trim()}>
              <Plus size={16} />
            </button>
          </form>
          <form onSubmit={addQuickExpense} className="flex gap-2">
            <input
              className="input !w-24 shrink-0"
              type="number"
              min="0"
              step="0.01"
              placeholder="R"
              value={quickExpense.amount}
              onChange={(e) => setQuickExpense((q) => ({ ...q, amount: e.target.value }))}
            />
            <input
              className="input"
              placeholder="Expense description…"
              value={quickExpense.description}
              onChange={(e) => setQuickExpense((q) => ({ ...q, description: e.target.value }))}
            />
            <button
              type="submit"
              className="btn-primary !px-3 shrink-0"
              disabled={!(Number(quickExpense.amount) > 0) || !quickExpense.description.trim()}
            >
              <Plus size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
