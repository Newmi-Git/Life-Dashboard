import { useState } from 'react';
import { Pencil, Trash2, Check, Flag, Plus } from 'lucide-react';
import ProgressBar from '../common/ProgressBar';
import Ring from '../common/Ring';
import { PriorityBadge, ToneBadge } from '../common/Badges';
import { useApp } from '../../context/AppContext';
import { goalProgress, goalDueInfo } from '../../utils/selectors';
import { goalCategoryById } from '../../data/categories';
import { todayISO, formatDateFull } from '../../utils/dates';
import { uid } from '../../utils/format';

/** Goal card with milestone checkboxes and inline milestone add. */
export default function GoalCard({ goal, onEdit, onDelete, onRequestComplete }) {
  const { updateItem } = useApp();
  const [showMilestones, setShowMilestones] = useState(false);
  const [newMilestone, setNewMilestone] = useState('');
  const today = todayISO();

  const cat = goalCategoryById(goal.category);
  const prog = goalProgress(goal);
  const due = goalDueInfo(goal, today);
  const milestones = goal.milestones || [];
  const doneCount = milestones.filter((m) => m.done).length;
  const isDone = goal.status === 'completed';

  const toggleMilestone = (m) => {
    updateItem('goals', goal.id, {
      milestones: milestones.map((x) => (x.id === m.id ? { ...x, done: !x.done } : x)),
    });
  };

  const addMilestone = () => {
    const t = newMilestone.trim();
    if (!t) return;
    updateItem('goals', goal.id, {
      milestones: [...milestones, { id: uid(), title: t, done: false }],
    });
    setNewMilestone('');
  };

  return (
    <article
      className={`card flex flex-col p-4 transition-shadow hover:shadow-card-hover sm:p-5 ${
        isDone ? 'opacity-80' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ backgroundColor: cat.color }}
        >
          <cat.icon size={18} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug text-ink dark:text-ink-dark sm:text-[15px]">
              {goal.title}
            </h3>
            <Ring value={prog} size={44} stroke={5}>
              <span className="tabular text-[10px] font-bold text-ink dark:text-ink-dark">{prog}%</span>
            </Ring>
          </div>
          <p className="mt-1 text-xs text-ink/50 dark:text-ink-dark/50">
            {cat.label}
            {goal.deadline && ` · ${formatDateFull(goal.deadline)}`}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <PriorityBadge priority={goal.priority} />
            {due && <ToneBadge tone={due.tone}>{due.label}</ToneBadge>}
            {isDone && <ToneBadge tone="success">Completed</ToneBadge>}
            {milestones.length > 0 && (
              <span className="badge bg-surface text-ink/60 dark:bg-hover-dark dark:text-ink-dark/60">
                {doneCount}/{milestones.length} milestones
              </span>
            )}
          </div>
        </div>
      </div>

      {goal.description && (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink/60 dark:text-ink-dark/60">
          {goal.description}
        </p>
      )}

      {/* Milestones */}
      {milestones.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setShowMilestones((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
          >
            <Flag size={12} />
            {showMilestones ? 'Hide milestones' : 'Show milestones'}
          </button>
          {showMilestones && (
            <ul className="mt-2 space-y-1 border-l-2 border-line pl-3 dark:border-line-dark">
              {milestones.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <button
                    onClick={() => toggleMilestone(m)}
                    aria-label={`Toggle ${m.title}`}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all active:scale-90 ${
                      m.done
                        ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                        : 'border-ink/25 text-transparent hover:border-sage-500 dark:border-ink-dark/30'
                    }`}
                  >
                    <Check size={11} strokeWidth={3} />
                  </button>
                  <span
                    className={`min-w-0 flex-1 truncate text-xs ${
                      m.done ? 'text-ink/40 line-through dark:text-ink-dark/40' : 'text-ink/75 dark:text-ink-dark/75'
                    }`}
                  >
                    {m.title}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto pt-4">
        <ProgressBar value={prog} height={5} />
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-0.5">
            <button onClick={() => onEdit(goal)} className="btn-icon h-8 w-8" aria-label={`Edit ${goal.title}`}>
              <Pencil size={14} />
            </button>
            <button
              onClick={() => onDelete(goal)}
              className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
              aria-label={`Delete ${goal.title}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
          {!isDone ? (
            <button
              onClick={() => onRequestComplete(goal)}
              className="btn-ghost btn-sm text-sage-700 hover:bg-sage-500/10 hover:text-sage-700 dark:text-sage-300 dark:hover:bg-sage-400/10"
            >
              <Check size={14} />
              Mark completed
            </button>
          ) : (
            <button
              onClick={() => onRequestComplete(goal)}
              className="btn-ghost btn-sm"
            >
              Reopen goal
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
