import { Check, Repeat, Pencil, Trash2, Clock } from 'lucide-react';
import { PriorityBadge } from '../common/Badges';
import { useApp } from '../../context/AppContext';
import { relativeDue, formatDate } from '../../utils/dates';
import { taskCategoryById } from '../../data/categories';

/**
 * A single task row with a big touch-friendly checkbox.
 * Used on the dashboard (compact) and the Tasks page.
 */
export default function TaskItem({ task, onEdit, onDelete, compact = false }) {
  const { toggleTaskDone } = useApp();
  const cat = taskCategoryById(task.category);
  const due = relativeDue(task.dueDate);
  const overdue = task.dueDate && !task.completed && task.dueDate < new Date().toISOString().slice(0, 10);

  return (
    <div className="group flex items-center gap-3 py-2">
      <button
        onClick={() => toggleTaskDone(task)}
        aria-label={task.completed ? `Mark ${task.title} as not done` : `Complete ${task.title}`}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all active:scale-90 ${
          task.completed
            ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
            : 'border-ink/25 text-transparent hover:border-sage-500 dark:border-ink-dark/30'
        }`}
      >
        <Check size={14} strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm ${
            task.completed
              ? 'text-ink/40 line-through dark:text-ink-dark/40'
              : 'font-medium text-ink dark:text-ink-dark'
          }`}
        >
          {task.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink/45 dark:text-ink-dark/45">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
            {cat.label}
          </span>
          {due && !task.completed && (
            <span className={due.tone === 'danger' ? 'font-semibold text-rust-600 dark:text-rust-300' : ''}>
              {due.label}
            </span>
          )}
          {task.completed && task.completedAt && (
            <span className="inline-flex items-center gap-1">
              <Clock size={10} />
              Completed {formatDate(String(task.completedAt).slice(0, 10))}
            </span>
          )}
          {task.recurrence && task.recurrence !== 'none' && (
            <span className="inline-flex items-center gap-0.5">
              <Repeat size={10} />
              {task.recurrence}
            </span>
          )}
          {!compact && <PriorityBadge priority={task.priority} />}
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-0.5">
          {onEdit && (
            <button onClick={() => onEdit(task)} className="btn-icon h-8 w-8" aria-label={`Edit ${task.title}`}>
              <Pencil size={14} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(task)}
              className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}
      {overdue && !compact && <span className="h-2 w-2 shrink-0 rounded-full bg-rust-500" aria-hidden />}
    </div>
  );
}
