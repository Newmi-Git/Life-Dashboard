import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ListTodo, Plus, SearchX } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchBar from '../components/common/SearchBar';
import Select from '../components/common/Select';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TaskItem from '../components/tasks/TaskItem';
import TaskForm from '../components/tasks/TaskForm';
import { useApp } from '../context/AppContext';
import { TASK_CATEGORIES } from '../data/categories';
import { todayISO, addDays } from '../utils/dates';
import { plural } from '../utils/format';
import {
  getTodayTasks,
  getUpcomingTasks,
  getOverdueTasks,
  getCompletedTasks,
  getOpenTasks,
} from '../utils/selectors';

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'all', label: 'All open' },
  { id: 'completed', label: 'Completed' },
];

const BUCKETS = (today) => [
  { label: 'Overdue', test: (d) => d < today },
  { label: 'Today', test: (d) => d === today },
  { label: 'Tomorrow', test: (d) => d === addDays(today, 1) },
  {
    label: 'This week',
    test: (d) => d > addDays(today, 1) && d <= addDays(today, 7),
  },
  { label: 'Later', test: (d) => d > addDays(today, 7) },
];

export default function Tasks() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const location = useLocation();
  const today = todayISO();

  const [tab, setTab] = useState('today');
  const [query, setQuery] = useState(location.state?.searchTerm || '');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const base = useMemo(() => {
    let list;
    if (tab === 'today') list = getTodayTasks(data.tasks, today);
    else if (tab === 'upcoming') list = getUpcomingTasks(data.tasks, today);
    else if (tab === 'overdue') list = getOverdueTasks(data.tasks, today);
    else if (tab === 'completed') list = getCompletedTasks(data.tasks);
    else list = getOpenTasks(data.tasks).filter((t) => t.dueDate).sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));
    return list;
  }, [data.tasks, tab, today]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return base.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (priority !== 'all' && t.priority !== priority) return false;
      if (q && !`${t.title} ${t.notes || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [base, query, category, priority]);

  const counts = useMemo(
    () => ({
      today: getTodayTasks(data.tasks, today).length,
      upcoming: getUpcomingTasks(data.tasks, today).length,
      overdue: getOverdueTasks(data.tasks, today).length,
      all: getOpenTasks(data.tasks).length,
      completed: getCompletedTasks(data.tasks).length,
    }),
    [data.tasks, today]
  );

  const groups = useMemo(() => {
    if (tab !== 'all' && tab !== 'upcoming') return [{ label: null, items: filtered }];
    const buckets = BUCKETS(today);
    const out = [];
    buckets.forEach((b) => {
      const items = filtered.filter((t) => t.dueDate && b.test(t.dueDate));
      if (items.length) out.push({ label: b.label, items });
    });
    const noDate = filtered.filter((t) => !t.dueDate);
    if (noDate.length) out.push({ label: 'No due date', items: noDate });
    return out;
  }, [filtered, tab, today]);

  const saveTask = (values) => {
    if (editing) updateItem('tasks', editing.id, { ...values, completed: editing.completed, completedAt: editing.completedAt });
    else addItem('tasks', { ...values, completed: false, completedAt: null });
    setFormOpen(false);
    setEditing(null);
  };

  const catOpts = [
    { value: 'all', label: 'All categories' },
    ...TASK_CATEGORIES.map((c) => ({ value: c.id, label: c.label })),
  ];
  const priOpts = [
    { value: 'all', label: 'Any priority' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  const filtersActive = query || category !== 'all' || priority !== 'all';

  return (
    <>
      <PageHeader
        title="Tasks"
        subtitle={`${plural(counts.all, 'open task')} · ${counts.today} due today · ${counts.overdue} overdue`}
      >
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          New task
        </button>
      </PageHeader>

      {/* Tabs */}
      <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} className={`chip shrink-0 ${tab === t.id ? 'chip-active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
            <span className="tabular text-[10px] text-ink/40 dark:text-ink-dark/40">{counts[t.id]}</span>
          </button>
        ))}
      </div>

      {/* Search + filters */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="sm:max-w-xs sm:flex-1">
          <SearchBar value={query} onChange={setQuery} placeholder="Search tasks…" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:w-80">
          <Select options={catOpts} value={category} onChange={setCategory} ariaLabel="Filter by category" />
          <Select options={priOpts} value={priority} onChange={setPriority} ariaLabel="Filter by priority" />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ListTodo}
            title={filtersActive ? 'No tasks match your filters' : 'Nothing here'}
            description={
              filtersActive
                ? 'Try clearing the search or filters.'
                : tab === 'completed'
                ? 'Completed tasks will be kept here as history.'
                : 'Add a task — daily, weekly or monthly repeats are supported.'
            }
            action={
              filtersActive ? (
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => { setQuery(''); setCategory('all'); setPriority('all'); }}
                >
                  <SearchX size={14} />
                  Clear filters
                </button>
              ) : (
                <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                  <Plus size={14} />
                  Add a task
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <section key={g.label || 'none'} className="card px-4 py-2 sm:px-5">
              {g.label && (
                <h2 className="section-title border-b border-line py-2.5 dark:border-line-dark">
                  {g.label}
                  {g.label === 'Overdue' && <span className="ml-1.5 text-rust-600 dark:text-rust-300">{g.items.length}</span>}
                </h2>
              )}
              <div className="divide-y divide-line/60 py-1 dark:divide-line-dark/60">
                {g.items.map((t) => (
                  <TaskItem
                    key={t.id}
                    task={t}
                    onEdit={(task) => { setEditing(task); setFormOpen(true); }}
                    onDelete={(task) =>
                      setConfirm({
                        title: 'Delete task?',
                        message: `“${task.title}” will be removed permanently.`,
                        action: () => removeItem('tasks', task.id),
                      })
                    }
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit task' : 'New task'}>
        <TaskForm initial={editing} onSave={saveTask} onCancel={() => { setFormOpen(false); setEditing(null); }} />
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.title}
        message={confirm?.message}
        onConfirm={() => confirm?.action?.()}
      />
    </>
  );
}
