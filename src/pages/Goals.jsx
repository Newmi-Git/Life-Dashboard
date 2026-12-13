import React, { useMemo, useState } from 'react';
import {
  Plus, Search, GraduationCap, Briefcase, Wallet, Heart, Users, Sprout,
  Palette, Plane, Target, ChevronDown, ChevronUp, CheckCircle2, Circle,
  Trash2, Pencil, Flag, Calendar, Loader2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import ProgressBar from '../components/common/ProgressBar';
import { fmtDate, todayStr, daysUntil } from '../utils/format';

const CATEGORIES = [
  { value: 'education', label: 'Education', icon: GraduationCap, color: 'text-blue-500 bg-blue-100 dark:bg-blue-900/40' },
  { value: 'career', label: 'Career', icon: Briefcase, color: 'text-indigo-500 bg-indigo-100 dark:bg-indigo-900/40' },
  { value: 'financial', label: 'Financial', icon: Wallet, color: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/40' },
  { value: 'health', label: 'Health', icon: Heart, color: 'text-red-500 bg-red-100 dark:bg-red-900/40' },
  { value: 'relationships', label: 'Relationships', icon: Users, color: 'text-pink-500 bg-pink-100 dark:bg-pink-900/40' },
  { value: 'personal_development', label: 'Personal Development', icon: Sprout, color: 'text-teal-500 bg-teal-100 dark:bg-teal-900/40' },
  { value: 'hobbies_creative', label: 'Hobbies & Creative', icon: Palette, color: 'text-purple-500 bg-purple-100 dark:bg-purple-900/40' },
  { value: 'travel_experiences', label: 'Travel & Experiences', icon: Plane, color: 'text-orange-500 bg-orange-100 dark:bg-orange-900/40' },
  { value: 'general', label: 'General', icon: Target, color: 'text-slate-500 bg-slate-100 dark:bg-slate-700' },
];

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['active', 'completed', 'archived'];

const catMeta = (v) => CATEGORIES.find((c) => c.value === v) || CATEGORIES[CATEGORIES.length - 1];

const EMPTY_FORM = {
  title: '',
  description: '',
  notes: '',
  category: 'general',
  priority: 'medium',
  status: 'active',
  target_date: '',
  planning_year: '',
  planning_month: '',
  planning_week: '',
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function GoalForm({ initial, onSubmit, onClose, saving }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          title: initial.title || '',
          description: initial.description || '',
          notes: initial.notes || '',
          category: initial.category || 'general',
          priority: initial.priority || 'medium',
          status: initial.status || 'active',
          target_date: initial.target_date || '',
          planning_year: initial.planning_year || '',
          planning_month: initial.planning_month || '',
          planning_week: initial.planning_week || '',
        }
      : EMPTY_FORM
  );
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      notes: form.notes.trim(),
      category: form.category,
      priority: form.priority,
      status: form.status,
      target_date: form.target_date || null,
      planning_year: form.planning_year ? Number(form.planning_year) : null,
      planning_month: form.planning_month ? Number(form.planning_month) : null,
      planning_week: form.planning_week ? Number(form.planning_week) : null,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="label">Title *</label>
        <input className="input" value={form.title} onChange={set('title')} placeholder="e.g. Complete my degree" required autoFocus />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={2} value={form.description} onChange={set('description')} placeholder="What does success look like?" />
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={2} value={form.notes} onChange={set('notes')} placeholder="Extra details, links, resources…" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select className="input" value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Target date</label>
          <input type="date" className="input" value={form.target_date} onChange={set('target_date')} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label">Planning year</label>
          <input type="number" min="2000" max="2100" className="input" value={form.planning_year} onChange={set('planning_year')} placeholder="—" />
        </div>
        <div>
          <label className="label">Month</label>
          <select className="input" value={form.planning_month} onChange={set('planning_month')}>
            <option value="">—</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Week</label>
          <input type="number" min="1" max="53" className="input" value={form.planning_week} onChange={set('planning_week')} placeholder="—" />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={saving || !form.title.trim()}>
          {saving && <Loader2 size={16} className="animate-spin" />}
          {initial ? 'Save Changes' : 'Create Goal'}
        </button>
      </div>
    </form>
  );
}

function GoalCard({ goal, milestones, onEdit, onDelete, onComplete, onUncomplete, onSetProgress }) {
  const [expanded, setExpanded] = useState(false);
  const [newMilestone, setNewMilestone] = useState('');
  const [milestoneToDelete, setMilestoneToDelete] = useState(null);
  const { goalMilestones } = useData();

  const cat = catMeta(goal.category);
  const CatIcon = cat.icon;
  const ms = milestones.filter((m) => m.goal_id === goal.id);
  const doneCount = ms.filter((m) => m.is_done).length;
  const overdue = goal.status === 'active' && goal.target_date && daysUntil(goal.target_date) < 0;
  const due = goal.target_date ? daysUntil(goal.target_date) : null;
  const complete = goal.status === 'completed';

  const addMilestone = async (e) => {
    e.preventDefault();
    const title = newMilestone.trim();
    if (!title) return;
    setNewMilestone('');
    await goalMilestones.add({
      goal_id: goal.id,
      title,
      is_done: false,
      sort_order: ms.length,
    });
  };

  const toggleMilestone = async (m) => {
    await goalMilestones.update(m.id, { is_done: !m.is_done });
  };

  return (
    <div className={`card p-4 flex flex-col gap-3 ${complete ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${cat.color}`}>
            <CatIcon size={16} />
          </span>
          <h3 className={`font-semibold truncate ${complete ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
            {goal.title}
          </h3>
        </div>
        <Badge color={goal.priority}>{goal.priority}</Badge>
      </div>

      {goal.description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{goal.description}</p>
      )}

      <ProgressBar value={goal.progress || 0} />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Flag size={12} /> {doneCount}/{ms.length} milestones
        </span>
        {goal.target_date && (
          <span className={`inline-flex items-center gap-1 ${overdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}`}>
            <Calendar size={12} /> {fmtDate(goal.target_date)}
            {due !== null && goal.status === 'active' && (
              <span>{overdue ? `· ${Math.abs(due)}d overdue` : `· ${due}d left`}</span>
            )}
          </span>
        )}
        {complete && <Badge color="completed">completed</Badge>}
        {goal.status === 'archived' && <Badge color="archived">archived</Badge>}
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {complete ? (
          <button className="btn-ghost !px-2 !py-1 text-xs" onClick={() => onUncomplete(goal)}>
            <Circle size={14} /> Un-complete
          </button>
        ) : (
          <button className="btn-ghost !px-2 !py-1 text-xs text-emerald-600 dark:text-emerald-400" onClick={() => onComplete(goal)}>
            <CheckCircle2 size={14} /> Mark complete
          </button>
        )}
        <button className="btn-ghost !px-2 !py-1 text-xs" onClick={() => onEdit(goal)}>
          <Pencil size={14} /> Edit
        </button>
        <button className="btn-ghost !px-2 !py-1 text-xs text-red-600 dark:text-red-400" onClick={() => onDelete(goal)}>
          <Trash2 size={14} /> Delete
        </button>
        <button className="btn-ghost !px-2 !py-1 text-xs" onClick={() => setExpanded((v) => !v)}>
          {expanded ? <><ChevronUp size={14} /> Less</> : <><ChevronDown size={14} /> Details</>}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-3">
          {goal.notes && (
            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{goal.notes}</p>
          )}

          {ms.length > 0 && (
            <div className="flex justify-end">
              <button
                className="btn-ghost !px-2 !py-1 text-xs text-primary-600 dark:text-primary-400"
                onClick={() => onSetProgress(goal, Math.round((doneCount / ms.length) * 100))}
              >
                Set progress from milestones ({Math.round((doneCount / Math.max(ms.length, 1)) * 100)}%)
              </button>
            </div>
          )}

          <ul className="space-y-1">
            {ms.map((m) => (
              <li key={m.id} className="flex items-center gap-2 group">
                <button
                  className="shrink-0 text-slate-400 hover:text-primary-500"
                  onClick={() => toggleMilestone(m)}
                  title={m.is_done ? 'Mark as not done' : 'Mark as done'}
                >
                  {m.is_done ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} />}
                </button>
                <span className={`text-sm flex-1 ${m.is_done ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                  {m.title}
                </span>
                <button
                  className="btn-ghost !p-1 rounded opacity-0 group-hover:opacity-100 text-red-500"
                  onClick={() => setMilestoneToDelete(m)}
                  title="Delete milestone"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={addMilestone} className="flex gap-2">
            <input
              className="input"
              value={newMilestone}
              onChange={(e) => setNewMilestone(e.target.value)}
              placeholder="Add a milestone…"
            />
            <button type="submit" className="btn-primary !px-3 shrink-0" disabled={!newMilestone.trim()}>
              <Plus size={16} />
            </button>
          </form>

          <ConfirmDialog
            open={!!milestoneToDelete}
            onClose={() => setMilestoneToDelete(null)}
            onConfirm={() => milestoneToDelete && goalMilestones.remove(milestoneToDelete.id)}
            title="Delete milestone?"
            message={`"${milestoneToDelete?.title}" will be permanently removed from this goal.`}
          />
        </div>
      )}
    </div>
  );
}

export default function Goals() {
  const { goals, goalMilestones } = useData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState(null);

  const milestoneRows = goalMilestones.rows;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return goals.rows
      .filter((g) => {
        if (q && !(g.title?.toLowerCase().includes(q) || g.description?.toLowerCase().includes(q))) return false;
        if (category !== 'all' && g.category !== category) return false;
        if (status !== 'all' && g.status !== status) return false;
        if (priority !== 'all' && g.priority !== priority) return false;
        return true;
      })
      .sort((a, b) => {
        const order = { active: 0, completed: 1, archived: 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        const pr = { high: 0, medium: 1, low: 2 };
        if (pr[a.priority] !== pr[b.priority]) return pr[a.priority] - pr[b.priority];
        return (a.target_date || '9999').localeCompare(b.target_date || '9999');
      });
  }, [goals.rows, search, category, status, priority]);

  const stats = useMemo(() => {
    const all = goals.rows;
    const active = all.filter((g) => g.status === 'active');
    return {
      active: active.length,
      completed: all.filter((g) => g.status === 'completed').length,
      avgProgress: active.length
        ? Math.round(active.reduce((s, g) => s + (g.progress || 0), 0) / active.length)
        : 0,
      highPriority: active.filter((g) => g.priority === 'high').length,
    };
  }, [goals.rows]);

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (goal) => { setEditing(goal); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await goals.update(editing.id, values);
      } else {
        await goals.add(values);
      }
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!goalToDelete) return;
    const id = goalToDelete.id;
    const ms = milestoneRows.filter((m) => m.goal_id === id);
    await Promise.all(ms.map((m) => goalMilestones.remove(m.id)));
    await goals.remove(id);
  };

  const handleComplete = (goal) =>
    goals.update(goal.id, { status: 'completed', progress: 100, completed_at: new Date().toISOString() });
  const handleUncomplete = (goal) =>
    goals.update(goal.id, { status: 'active', progress: 0, completed_at: null });

  const setProgressFromMilestones = (goal, value) =>
    goals.update(goal.id, { progress: value });

  const hasFilters = search || category !== 'all' || status !== 'all' || priority !== 'all';

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Life Goals</h1>
        <button className="btn-primary" onClick={openNew}>
          <Plus size={16} /> New Goal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Goals</p>
          <p className="text-xl font-bold">{stats.active}</p>
        </div>
        <div className="card p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
          <p className="text-xl font-bold">{stats.completed}</p>
        </div>
        <div className="card p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg Progress</p>
          <p className="text-xl font-bold">{stats.avgProgress}%</p>
        </div>
        <div className="card p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">High Priority</p>
          <p className="text-xl font-bold text-red-600 dark:text-red-400">{stats.highPriority}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input !pl-9"
            placeholder="Search goals…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
        </select>
      </div>

      {/* Goal grid */}
      {goals.loading ? (
        <div className="flex justify-center py-12 text-slate-400"><Loader2 className="animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Target}
          title={hasFilters ? 'No goals match your filters' : 'No goals yet'}
          message={hasFilters ? 'Try adjusting your search or filters.' : 'Set your first life goal and start tracking progress towards it.'}
          action={<button className="btn-primary" onClick={openNew}><Plus size={16} /> New Goal</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              milestones={milestoneRows}
              onEdit={openEdit}
              onDelete={setGoalToDelete}
              onComplete={handleComplete}
              onUncomplete={handleUncomplete}
              onSetProgress={setProgressFromMilestones}
            />
          ))}
        </div>
      )}

      {/* Form modal */}
      <Modal open={modalOpen} onClose={closeModal} title={editing ? 'Edit Goal' : 'New Goal'} wide>
        <GoalForm initial={editing} onSubmit={handleSubmit} onClose={closeModal} saving={saving} />
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!goalToDelete}
        onClose={() => setGoalToDelete(null)}
        onConfirm={handleDelete}
        title="Delete goal?"
        message={`"${goalToDelete?.title}" and all its milestones will be permanently deleted.`}
      />
    </div>
  );
}
