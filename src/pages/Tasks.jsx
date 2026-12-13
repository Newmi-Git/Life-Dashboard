import React, { useMemo, useState } from 'react';
import {
  Plus, Search, CheckSquare, Square, Pencil, Trash2, Calendar,
  Repeat, Filter, ListTodo, Sun, CalendarDays, CalendarRange, Info
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import { fmtDate, todayStr, daysUntil } from '../utils/format';

const SCOPES = [
  { key: 'daily', label: 'Daily', icon: Sun },
  { key: 'weekly', label: 'Weekly', icon: CalendarDays },
  { key: 'monthly', label: 'Monthly', icon: CalendarRange },
];

const PRIORITIES = ['low', 'medium', 'high'];

const EMPTY_FORM = {
  title: '', notes: '', scope: 'daily', category: '',
  priority: 'medium', due_date: '', recurrence: 'none',
};

function addDays(dateStr, days) {
  const d = new Date(dateStr || todayStr());
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function addMonths(dateStr, months) {
  const d = new Date(dateStr || todayStr());
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  // Clamp to last day of target month (e.g. Jan 31 -> Feb 28)
  if (d.getDate() !== day) d.setDate(0);
  return d.toISOString().slice(0, 10);
}

function nextRecurrence(recurrence, fromDate) {
  if (!recurrence || recurrence === 'none') return null;
  if (recurrence === 'daily') return addDays(fromDate, 1);
  if (recurrence === 'weekly') return addDays(fromDate, 7);
  if (recurrence === 'monthly') return addMonths(fromDate, 1);
  return null;
}

function TaskForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    await onSubmit({
      title: form.title.trim(),
      notes: form.notes || null,
      scope: form.scope,
      category: form.category || null,
      priority: form.priority,
      due_date: form.due_date || null,
      recurrence: form.recurrence,
    });
    setSaving(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Title *</label>
        <input className="input" required value={form.title} onChange={set('title')}
          placeholder="What needs to be done?" autoFocus />
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={2} value={form.notes} onChange={set('notes')}
          placeholder="Optional details…" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Scope</label>
          <select className="input" value={form.scope} onChange={set('scope')}>
            {SCOPES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <input className="input" value={form.category} onChange={set('category')}
            placeholder="e.g. Home, Work, Health" list="task-categories" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Priority</label>
          <select className="input" value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Due date</label>
          <input type="date" className="input" value={form.due_date} onChange={set('due_date')} />
        </div>
      </div>
      <div>
        <label className="label">Recurrence</label>
        <select className="input" value={form.recurrence} onChange={set('recurrence')}>
          <option value="none">None (one-off)</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
        {form.recurrence !== 'none' && (
          <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            <Repeat size={13} />
            When completed, a next occurrence is scheduled automatically
            {form.due_date
              ? ` (${nextRecurrence(form.recurrence, form.due_date)})`
              : ' (relative to the completion date)'}.
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save task'}
        </button>
      </div>
    </form>
  );
}

export default function Tasks() {
  const { tasks, add, update, remove } = useData();
  const [scope, setScope] = useState('daily');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showCompleted, setShowCompleted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const categories = useMemo(
    () => [...new Set((tasks.rows || []).map((t) => t.category).filter(Boolean))].sort(),
    [tasks.rows]
  );

  const scoped = useMemo(
    () => (tasks.rows || []).filter((t) => t.scope === scope),
    [tasks.rows, scope]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped.filter((t) => {
      if (q && !(t.title?.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q))) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && (t.category || '') !== categoryFilter) return false;
      if (!showCompleted && t.is_done) return false;
      return true;
    });
  }, [scoped, search, priorityFilter, categoryFilter, showCompleted]);

  // Group by due date, undated last; open tasks before completed within each group.
  const groups = useMemo(() => {
    const map = new Map();
    filtered.forEach((t) => {
      const key = t.due_date || 'none';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    const keys = [...map.keys()].sort((a, b) => {
      if (a === 'none') return 1;
      if (b === 'none') return -1;
      return a.localeCompare(b);
    });
    return keys.map((key) => ({
      key,
      label: key === 'none' ? 'No due date' : fmtDate(key),
      items: map.get(key).sort((a, b) => {
        if (!!a.is_done !== !!b.is_done) return a.is_done ? 1 : -1;
        const po = { high: 0, medium: 1, low: 2 };
        return (po[a.priority] ?? 1) - (po[b.priority] ?? 1);
      }),
    }));
  }, [filtered]);

  // Stats
  const stats = useMemo(() => {
    const rows = tasks.rows || [];
    const today = todayStr();
    const doneToday = rows.filter(
      (t) => t.is_done && (t.completed_at || '').slice(0, 10) === today
    ).length;
    const totalToday = rows.filter(
      (t) => t.scope === 'daily' || (t.due_date || '') <= today
    ).length || doneToday || 0;
    const start = addDays(today, -6);
    const doneWeek = rows.filter((t) => {
      const c = (t.completed_at || '').slice(0, 10);
      return t.is_done && c >= start && c <= today;
    }).length;
    const totalWeek = rows.length;
    return {
      doneToday,
      totalToday,
      pctToday: totalToday ? Math.round((doneToday / totalToday) * 100) : 0,
      doneWeek,
      totalWeek,
      pctWeek: totalWeek ? Math.round((doneWeek / totalWeek) * 100) : 0,
    };
  }, [tasks.rows]);

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (t) => {
    setEditing({
      id: t.id,
      title: t.title || '',
      notes: t.notes || '',
      scope: t.scope || 'daily',
      category: t.category || '',
      priority: t.priority || 'medium',
      due_date: t.due_date || '',
      recurrence: t.recurrence || 'none',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    if (editing) await update(editing.id, values);
    else await add(values);
  };

  const toggleDone = async (t) => {
    const now = new Date().toISOString();
    if (!t.is_done) {
      const values = { is_done: true, completed_at: now };
      const next = nextRecurrence(t.recurrence, t.due_date || todayStr());
      if (next) values.recurrence_next = next;
      await update(t.id, values);
    } else {
      await update(t.id, { is_done: false, completed_at: null, recurrence_next: null });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await remove(deleteTarget.id);
    setDeleteTarget(null);
  };

  const tabIcon = (key) => SCOPES.find((s) => s.key === key)?.icon;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ListTodo className="text-blue-500" /> Tasks
        </h1>
        <button className="btn btn-primary w-full sm:w-auto" onClick={openAdd}>
          <Plus size={16} /> Add task
        </button>
      </div>

      {/* Completion stats */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600 dark:text-slate-300">Done today</span>
              <span className="font-semibold">{stats.doneToday} / {stats.totalToday}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${stats.pctToday}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600 dark:text-slate-300">This week (last 7 days)</span>
              <span className="font-semibold">{stats.doneWeek} / {stats.totalWeek}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${stats.pctWeek}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
        {SCOPES.map((s) => {
          const Icon = s.icon;
          const count = (tasks.rows || []).filter((t) => t.scope === s.key && !t.is_done).length;
          return (
            <button key={s.key}
              onClick={() => setScope(s.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                scope === s.key
                  ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}>
              <Icon size={15} /> {s.label}
              {count > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 dark:bg-slate-600">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search + filters */}
      <div className="card p-3 flex flex-col sm:flex-row gap-2 sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search tasks…" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <select className="input !w-auto text-sm" value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
          <select className="input !w-auto text-sm" value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            onClick={() => setShowCompleted((v) => !v)}
            className={`btn whitespace-nowrap text-sm ${showCompleted ? 'btn-primary' : 'btn-ghost'}`}>
            <Filter size={15} /> {showCompleted ? 'Showing completed' : 'Show completed'}
          </button>
        </div>
      </div>

      {/* Task list */}
      {groups.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title={search || priorityFilter !== 'all' || categoryFilter !== 'all'
            ? 'No matching tasks' : `No ${scope} tasks yet`}
          message={search || priorityFilter !== 'all' || categoryFilter !== 'all'
            ? 'Try adjusting your search or filters.'
            : 'Create your first task to start organising your day.'}
          action={
            <button className="btn btn-primary" onClick={openAdd}>
              <Plus size={16} /> Add task
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <div key={g.key}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Calendar size={13} /> {g.label}
                <span className="text-slate-400">({g.items.filter((t) => !t.is_done).length} open)</span>
              </h3>
              <div className="card divide-y divide-slate-100 dark:divide-slate-700 overflow-hidden">
                {g.items.map((t) => {
                  const due = daysUntil(t.due_date);
                  const overdue = !t.is_done && t.due_date && due < 0;
                  return (
                    <div key={t.id}
                      className={`flex items-start gap-3 px-3 py-2.5 ${t.is_done ? 'opacity-60' : ''}`}>
                      <button onClick={() => toggleDone(t)}
                        className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                        aria-label={t.is_done ? 'Mark as not done' : 'Mark as done'}>
                        {t.is_done
                          ? <CheckSquare size={20} className="text-emerald-500" />
                          : <Square size={20} />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-medium text-sm ${t.is_done ? 'line-through text-slate-500 dark:text-slate-400' : ''}`}>
                            {t.title}
                          </span>
                          <Badge color={t.priority || 'low'}>{t.priority || 'low'}</Badge>
                          {t.category && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">
                              {t.category}
                            </span>
                          )}
                          {t.recurrence && t.recurrence !== 'none' && (
                            <span className="flex items-center gap-0.5 text-xs text-purple-500 dark:text-purple-300">
                              <Repeat size={12} /> {t.recurrence}
                            </span>
                          )}
                        </div>
                        {t.notes && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{t.notes}</p>
                        )}
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-xs">
                          {t.due_date && (
                            <span className={overdue
                              ? 'text-red-600 dark:text-red-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400'}>
                              Due {fmtDate(t.due_date)}
                              {overdue && ` · ${Math.abs(due)}d overdue`}
                              {!overdue && !t.is_done && due === 0 && ' · today'}
                            </span>
                          )}
                          {t.is_done && t.completed_at && (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              Completed {fmtDate(t.completed_at.slice(0, 10))}
                            </span>
                          )}
                          {t.recurrence_next && (
                            <span className="flex items-center gap-0.5 text-purple-500 dark:text-purple-300">
                              <Info size={11} /> Next: {fmtDate(t.recurrence_next)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => openEdit(t)} className="btn-ghost !p-1.5 rounded-md"
                          aria-label="Edit task"><Pencil size={15} /></button>
                        <button onClick={() => setDeleteTarget(t)}
                          className="btn-ghost !p-1.5 rounded-md text-red-500 hover:text-red-600"
                          aria-label="Delete task"><Trash2 size={15} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? 'Edit task' : 'Add task'}>
        <TaskForm
          initial={editing || EMPTY_FORM}
          onSubmit={handleSubmit}
          onClose={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete task?"
        message={`"${deleteTarget?.title}" will be permanently deleted.`}
      />
    </div>
  );
}
