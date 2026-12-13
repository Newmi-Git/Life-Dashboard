import { useState } from 'react';
import { Pencil, Trash2, Check, Flag, Plus, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import ProgressBar from '../common/ProgressBar';
import { PriorityBadge, StatusBadge } from '../common/Badges';
import { useApp } from '../../context/AppContext';
import { projectStatusById } from '../../data/categories';
import { relativeDue, formatDate } from '../../utils/dates';
import { uid } from '../../utils/format';

/** Project card: status, priority, dates, expandable tasks/milestones/notes/links. */
export default function ProjectCard({ project, onEdit, onDelete }) {
  const { updateItem } = useApp();
  const [open, setOpen] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [newMilestone, setNewMilestone] = useState('');

  const status = projectStatusById(project.status);
  const tasks = project.tasks || [];
  const milestones = project.milestones || [];
  const doneTasks = tasks.filter((t) => t.done).length;
  const doneMilestones = milestones.filter((m) => m.done).length;
  const progress = tasks.length ? Math.round((100 * doneTasks) / tasks.length) : project.progress || 0;
  const due = relativeDue(project.deadline);

  const patch = (values) => updateItem('projects', project.id, values);

  const toggleTask = (id) =>
    patch({ tasks: tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) });

  const addTask = () => {
    const t = newTask.trim();
    if (!t) return;
    patch({ tasks: [...tasks, { id: uid(), title: t, done: false }] });
    setNewTask('');
  };

  const removeTask = (id) => patch({ tasks: tasks.filter((t) => t.id !== id) });

  const toggleMilestone = (id) =>
    patch({ milestones: milestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m)) });

  const addMilestone = () => {
    const t = newMilestone.trim();
    if (!t) return;
    patch({ milestones: [...milestones, { id: uid(), title: t, done: false }] });
    setNewMilestone('');
  };

  return (
    <article className="card flex flex-col p-4 transition-shadow hover:shadow-card-hover sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-snug text-ink dark:text-ink-dark sm:text-[15px]">{project.name}</h3>
          <p className="mt-0.5 text-[11px] text-ink/45 dark:text-ink-dark/45">
            {project.startDate && `from ${formatDate(project.startDate)}`}
            {project.deadline && `${project.startDate ? ' · ' : ''}due ${formatDate(project.deadline)}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button onClick={() => onEdit(project)} className="btn-icon h-8 w-8" aria-label={`Edit ${project.name}`}>
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(project)}
            className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
            aria-label={`Delete ${project.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {project.description && (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/60 dark:text-ink-dark/60">
          {project.description}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <StatusBadge status={project.status} label={status.label} />
        <PriorityBadge priority={project.priority} />
        {due && <span className={`badge ${due.tone === 'danger' ? 'bg-rust-50 text-rust-700 dark:bg-rust-600/15 dark:text-rust-300' : 'bg-surface text-ink/60 dark:bg-hover-dark dark:text-ink-dark/60'}`}>{due.label}</span>}
        <span className="badge bg-surface text-ink/60 dark:bg-hover-dark dark:text-ink-dark/60">
          {doneTasks}/{tasks.length} tasks
        </span>
      </div>

      <div className="mt-3">
        <ProgressBar value={progress} />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink/50 dark:text-ink-dark/50">
          <span className="tabular font-semibold text-sage-700 dark:text-sage-300">{progress}%</span>
          <span>{milestones.length > 0 ? `${doneMilestones}/${milestones.length} milestones` : 'no milestones yet'}</span>
        </div>
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-3 inline-flex items-center gap-1 self-start text-xs font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
      >
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        {open ? 'Hide details' : 'Tasks, milestones & notes'}
      </button>

      {open && (
        <div className="mt-2 space-y-3 border-t border-line pt-3 dark:border-line-dark">
          {/* Milestones */}
          <div>
            <p className="section-title mb-1.5">Milestones</p>
            {milestones.length === 0 && <p className="text-[11px] text-ink/40 dark:text-ink-dark/40">None yet.</p>}
            <ul className="space-y-1">
              {milestones.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <button
                    onClick={() => toggleMilestone(m.id)}
                    aria-label={`Toggle ${m.title}`}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all active:scale-90 ${
                      m.done
                        ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                        : 'border-ink/25 text-transparent hover:border-sage-500 dark:border-ink-dark/30'
                    }`}
                  >
                    <Flag size={10} />
                  </button>
                  <span className={`min-w-0 flex-1 truncate text-xs ${m.done ? 'text-ink/40 line-through dark:text-ink-dark/40' : 'text-ink/75 dark:text-ink-dark/75'}`}>
                    {m.title}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                className="input py-2 text-xs"
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMilestone())}
                placeholder="Add milestone…"
              />
              <button className="btn-secondary btn-sm shrink-0" onClick={addMilestone}>
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Tasks */}
          <div>
            <p className="section-title mb-1.5">Tasks</p>
            {tasks.length === 0 && <p className="text-[11px] text-ink/40 dark:text-ink-dark/40">None yet.</p>}
            <ul className="space-y-1">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center gap-2">
                  <button
                    onClick={() => toggleTask(t.id)}
                    aria-label={`Toggle ${t.title}`}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all active:scale-90 ${
                      t.done
                        ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                        : 'border-ink/25 text-transparent hover:border-sage-500 dark:border-ink-dark/30'
                    }`}
                  >
                    <Check size={11} strokeWidth={3} />
                  </button>
                  <span className={`min-w-0 flex-1 truncate text-xs ${t.done ? 'text-ink/40 line-through dark:text-ink-dark/40' : 'text-ink/75 dark:text-ink-dark/75'}`}>
                    {t.title}
                  </span>
                  <button
                    onClick={() => removeTask(t.id)}
                    className="btn-icon h-6 w-6 shrink-0 hover:text-rust-600 dark:hover:text-rust-300"
                    aria-label={`Remove ${t.title}`}
                  >
                    <Trash2 size={11} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                className="input py-2 text-xs"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTask())}
                placeholder="Add task…"
              />
              <button className="btn-secondary btn-sm shrink-0" onClick={addTask}>
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Notes */}
          {project.notes && (
            <div>
              <p className="section-title mb-1">Notes</p>
              <p className="rounded-xl bg-surface p-2.5 text-[11px] leading-relaxed text-ink/65 dark:bg-hover-dark dark:text-ink-dark/65">
                {project.notes}
              </p>
            </div>
          )}

          {/* Links */}
          {(project.links || []).length > 0 && (
            <div>
              <p className="section-title mb-1">Links</p>
              <ul className="space-y-0.5">
                {(project.links || []).map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-600 hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
                    >
                      <ExternalLink size={11} />
                      {l.label || l.url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
