import { monthKey, todayISO, diffDays, monthLabel } from './dates';
import { sum } from './format';
import { habitStreak } from './habits';

/**
 * Cross-entity derived data used by the dashboard, calendar and finance pages.
 * Pure functions over arrays so every page stays consistent.
 */

/* ---------- Tasks ---------- */

export const isOverdue = (task, today = todayISO()) =>
  !task.completed && task.dueDate && task.dueDate < today;

export const getTodayTasks = (tasks, today = todayISO()) =>
  tasks
    .filter((t) => !t.completed && t.dueDate && t.dueDate <= today)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));

export const getUpcomingTasks = (tasks, today = todayISO()) =>
  tasks
    .filter((t) => !t.completed && t.dueDate && t.dueDate > today)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));

export const getOverdueTasks = (tasks, today = todayISO()) =>
  tasks.filter((t) => isOverdue(t, today)).sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));

export const getCompletedTasks = (tasks) =>
  tasks
    .filter((t) => t.completed)
    .sort((a, b) => ((b.completedAt || '') > (a.completedAt || '') ? 1 : -1));

export const getOpenTasks = (tasks) => tasks.filter((t) => !t.completed);

/* ---------- Goals ---------- */

export const getActiveGoals = (goals) => goals.filter((g) => g.status !== 'completed');

export const getCompletedGoals = (goals) => goals.filter((g) => g.status === 'completed');

export const goalProgress = (goal) => {
  if (goal.milestones && goal.milestones.length > 0) {
    const done = goal.milestones.filter((m) => m.done).length;
    return Math.round((100 * done) / goal.milestones.length);
  }
  return Math.round(Number(goal.progress) || 0);
};

export const overallGoalProgress = (goals) => {
  const active = getActiveGoals(goals);
  if (!active.length) return 0;
  return Math.round(active.reduce((acc, g) => acc + goalProgress(g), 0) / active.length);
};

export const goalDueInfo = (goal, today = todayISO()) => {
  if (!goal.deadline) return null;
  const d = diffDays(today, goal.deadline);
  if (goal.status === 'completed') return { label: 'Completed', tone: 'success' };
  if (d < 0) return { label: `Overdue ${-d}d`, tone: 'danger' };
  if (d === 0) return { label: 'Due today', tone: 'accent' };
  if (d <= 30) return { label: `${d} days left`, tone: 'neutral' };
  return { label: `${Math.round(d / 30)} months left`, tone: 'neutral' };
};

/* ---------- Finance ---------- */

export const monthIncomeTotal = (income, mk) =>
  sum(income.filter((i) => monthKey(i.date || '') === mk), (i) => i.amount);

export const monthExpenseTotal = (expenses, mk) =>
  sum(expenses.filter((e) => monthKey(e.date || '') === mk), (e) => e.amount);

export const expensesByCategory = (expenses, mk) => {
  const totals = {};
  expenses.forEach((e) => {
    if (monthKey(e.date || '') !== mk) return;
    const cat = e.category || 'Other';
    totals[cat] = (totals[cat] || 0) + Number(e.amount || 0);
  });
  return totals;
};

export const budgetStatuses = (budgets, expenses, mk) => {
  const spentMap = expensesByCategory(expenses, mk);
  return budgets.map((b) => {
    const spent = spentMap[b.category] || 0;
    const pct = b.amount > 0 ? Math.round((100 * spent) / b.amount) : 0;
    return { ...b, spent, pct, over: spent > b.amount };
  });
};

export const lastMonthsTotals = (income, expenses, monthKeys) =>
  monthKeys.map((mk) => ({
    key: mk,
    income: monthIncomeTotal(income, mk),
    expenses: monthExpenseTotal(expenses, mk),
  }));

export const savingsTotal = (savingsGoals) =>
  sum(savingsGoals, (s) => s.currentAmount) || 0;

/* ---------- Payday wishlist ---------- */

export const wishlistByList = (wishlist, list) => wishlist.filter((w) => w.list === list);

export const wishlistTotals = (items) => {
  const pending = items.filter((i) => !i.purchased);
  const purchased = items.filter((i) => i.purchased);
  return {
    pendingCount: pending.length,
    pendingTotal: sum(pending, (i) => i.price),
    purchasedCount: purchased.length,
    purchasedTotal: sum(purchased, (i) => i.price),
    total: sum(items, (i) => i.price),
  };
};

/* ---------- Calendar event feed ---------- */

export const EVENT_KIND_META = {
  task: { label: 'Task', color: '#5d8a6c' },
  goal: { label: 'Goal deadline', color: '#8a6ba6' },
  project: { label: 'Project deadline', color: '#3e7e8c' },
  event: { label: 'Event', color: '#b98a3c' },
  reminder: { label: 'Reminder', color: '#b35257' },
  occasion: { label: 'Occasion', color: '#a66b5c' },
};

export const buildEventFeed = ({ tasks, goals, projects, events }) => {
  const feed = [];
  (tasks || []).forEach((t) => {
    if (t.dueDate && !t.completed)
      feed.push({ date: t.dueDate, kind: 'task', title: t.title, to: '/tasks', id: t.id });
  });
  (goals || []).forEach((g) => {
    if (g.deadline && g.status !== 'completed')
      feed.push({ date: g.deadline, kind: 'goal', title: g.title, to: '/goals', id: g.id });
  });
  (projects || []).forEach((p) => {
    if (p.deadline && (p.status === 'active' || p.status === 'on-hold' || p.status === 'planning'))
      feed.push({ date: p.deadline, kind: 'project', title: p.name, to: '/projects', id: p.id });
  });
  (events || []).forEach((ev) => {
    feed.push({
      date: ev.date,
      kind: ev.type === 'occasion' ? 'occasion' : ev.type === 'reminder' ? 'reminder' : 'event',
      title: ev.title,
      to: '/calendar',
      id: ev.id,
    });
  });
  return feed.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
};

export const upcomingEvents = (feed, days = 14, today = todayISO()) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const limitISO = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
  return feed.filter((f) => f.date >= today && f.date <= limitISO);
};

/* ---------- Recently updated ---------- */

const RECENT_META = {
  goal: { title: (x) => x.title, to: '/goals' },
  task: { title: (x) => x.title, to: '/tasks' },
  habit: { title: (x) => x.name, to: '/habits' },
  income: { title: (x) => `${x.source} (+)`, to: '/finances' },
  expense: { title: (x) => x.description, to: '/finances' },
  budget: { title: (x) => `${x.category} budget`, to: '/finances' },
  savings: { title: (x) => x.name, to: '/finances' },
  wishlist: { title: (x) => x.name, to: '/payday' },
  bookmark: { title: (x) => x.name, to: '/bookmarks' },
  note: { title: (x) => x.title || String(x.content || '').slice(0, 40), to: '/notes' },
  project: { title: (x) => x.name, to: '/projects' },
  review: { title: (x) => `${monthLabel(x.month)} review`, to: '/reviews' },
  event: { title: (x) => x.title, to: '/calendar' },
};

const COLLECTION_KIND = {
  goals: 'goal',
  tasks: 'task',
  habits: 'habit',
  income: 'income',
  expenses: 'expense',
  budgets: 'budget',
  savingsGoals: 'savings',
  wishlist: 'wishlist',
  bookmarks: 'bookmark',
  notes: 'note',
  projects: 'project',
  reviews: 'review',
  events: 'event',
};

export const getRecentlyUpdated = (data, limit = 6) => {
  const rows = [];
  Object.entries(COLLECTION_KIND).forEach(([collection, kind]) => {
    (data[collection] || []).forEach((item) => {
      const meta = RECENT_META[kind];
      if (!meta) return;
      rows.push({
        kind,
        id: item.id,
        title: meta.title(item) || 'Untitled',
        to: meta.to,
        updatedAt: item.updatedAt || item.createdAt,
      });
    });
  });
  rows.sort((a, b) => (b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1);
  return rows.slice(0, limit);
};

/* ---------- Dashboard aggregates ---------- */

export const dashboardStats = (data, today = todayISO()) => {
  const mk = monthKey(today);
  const open = getOpenTasks(data.tasks || []);
  return {
    dueToday: getTodayTasks(data.tasks || [], today).length,
    overdue: getOverdueTasks(data.tasks || [], today).length,
    openTasks: open.length,
    activeGoals: getActiveGoals(data.goals || []).length,
    completedGoals: getCompletedGoals(data.goals || []).length,
    goalProgress: overallGoalProgress(data.goals || []),
    monthIncome: monthIncomeTotal(data.income || [], mk),
    monthExpenses: monthExpenseTotal(data.expenses || [], mk),
    savings: savingsTotal(data.savingsGoals || []),
    activeProjects: (data.projects || []).filter((p) => p.status === 'active').length,
    habitsToday: (data.habits || []).filter((h) => !((h.checkins || {})[today])).length,
  };
};

/* ---------- Habit streak aggregate ---------- */

export const habitStreaks = (habits, today = todayISO()) =>
  (habits || []).map((h) => ({ habit: h, streak: habitStreak(h, today) }));
