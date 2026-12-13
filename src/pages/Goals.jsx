import { useMemo, useState } from 'react';
import { Target, Plus, SearchX } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import GoalCard from '../components/goals/GoalCard';
import GoalForm from '../components/goals/GoalForm';
import { useApp } from '../context/AppContext';
import { GOAL_CATEGORIES } from '../data/categories';
import { getActiveGoals, getCompletedGoals, overallGoalProgress } from '../utils/selectors';
import { todayISO, addMonths, addDays } from '../utils/dates';
import { plural } from '../utils/format';

const SCOPES = [
  { id: 'all', label: 'All' },
  { id: 'year', label: 'This year' },
  { id: 'month', label: 'This month' },
  { id: 'week', label: 'This week' },
];

const STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'all', label: 'All' },
];

export default function Goals() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const [scope, setScope] = useState('all');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const today = todayISO();

  const filtered = useMemo(() => {
    let list = [...(data.goals || [])];
    if (statusFilter === 'active') list = list.filter((g) => g.status !== 'completed');
    if (statusFilter === 'completed') list = list.filter((g) => g.status === 'completed');
    if (category !== 'all') list = list.filter((g) => g.category === category);
    if (scope !== 'all') {
      const horizon =
        scope === 'week' ? addDays(today, 7) : scope === 'month' ? addMonths(today, 1) : addMonths(today, 12);
      list = list.filter((g) => g.deadline && g.deadline >= today && g.deadline <= horizon);
    }
    return list.sort((a, b) => {
      const ad = a.deadline || '9999';
      const bd = b.deadline || '9999';
      return ad < bd ? -1 : ad > bd ? 1 : 0;
    });
  }, [data.goals, statusFilter, category, scope, today]);

  const active = getActiveGoals(data.goals);
  const completed = getCompletedGoals(data.goals);
  const overdue = active.filter((g) => g.deadline && g.deadline < today).length;

  const saveGoal = (values) => {
    if (editing) updateItem('goals', editing.id, values);
    else addItem('goals', { ...values, status: 'active' });
    setFormOpen(false);
    setEditing(null);
  };

  const completeGoal = (goal) => {
    const wasCompleted = goal.status === 'completed';
    updateItem('goals', goal.id, {
      status: wasCompleted ? 'active' : 'completed',
      progress: wasCompleted ? goal.progress : 100,
    });
  };

  return (
    <>
      <PageHeader
        title="Goals"
        subtitle={`${plural(active.length, 'active goal')} · ${overallGoalProgress(data.goals)}% average progress`}
      >
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          New goal
        </button>
      </PageHeader>

      {/* Stats */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">{active.length}</p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">active</p>
        </div>
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">{completed.length}</p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">completed</p>
        </div>
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">{overdue}</p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">overdue</p>
        </div>
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-sage-700 dark:text-sage-300">
            {overallGoalProgress(data.goals)}%
          </p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">average progress</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 space-y-2">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-xs font-medium text-ink/50 dark:text-ink-dark/50">Horizon:</span>
          {SCOPES.map((s) => (
            <button key={s.id} className={`chip shrink-0 ${scope === s.id ? 'chip-active' : ''}`} onClick={() => setScope(s.id)}>
              {s.label}
            </button>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-line dark:bg-line-dark sm:block" />
          {STATUSES.map((s) => (
            <button
              key={s.id}
              className={`chip shrink-0 ${statusFilter === s.id ? 'chip-active' : ''}`}
              onClick={() => setStatusFilter(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
          <button className={`chip shrink-0 ${category === 'all' ? 'chip-active' : ''}`} onClick={() => setCategory('all')}>
            All categories
          </button>
          {GOAL_CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`chip shrink-0 ${category === c.id ? 'chip-active' : ''}`}
              onClick={() => setCategory(category === c.id ? 'all' : c.id)}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c.color }} />
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Target}
            title={
              statusFilter === 'completed' ? 'No completed goals yet' : 'No goals match these filters'
            }
            description={
              statusFilter === 'completed'
                ? 'Finish one and it will be celebrated here.'
                : 'Try the All horizon, or create a goal in this category.'
            }
            action={
              (category !== 'all' || scope !== 'all' || statusFilter !== 'active') && (
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => {
                    setScope('all');
                    setCategory('all');
                    setStatusFilter('active');
                  }}
                >
                  <SearchX size={14} />
                  Clear filters
                </button>
              ) || (
                <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                  <Plus size={14} />
                  Create your first goal
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((g) => (
            <GoalCard
              key={g.id}
              goal={g}
              onEdit={(goal) => { setEditing(goal); setFormOpen(true); }}
              onDelete={(goal) =>
                setConfirm({
                  title: 'Delete goal?',
                  message: `“${goal.title}” and its milestones will be removed permanently.`,
                  action: () => removeItem('goals', goal.id),
                })
              }
              onRequestComplete={(goal) =>
                setConfirm({
                  title: goal.status === 'completed' ? 'Reopen this goal?' : 'Mark goal as completed?',
                  message:
                    goal.status === 'completed'
                      ? `“${goal.title}” will move back to active goals.`
                      : `“${goal.title}” will be marked as achieved. Nice work.`,
                  confirmLabel: goal.status === 'completed' ? 'Reopen' : 'Complete',
                  danger: false,
                  action: () => completeGoal(goal),
                })
              }
            />
          ))}
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit goal' : 'New goal'} size="lg">
        <GoalForm initial={editing} onSave={saveGoal} onCancel={() => { setFormOpen(false); setEditing(null); }} />
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        danger={confirm?.danger !== false}
        onConfirm={() => confirm?.action?.()}
      />
    </>
  );
}
