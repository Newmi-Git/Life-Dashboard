import { useState } from 'react';
import { Star, Pencil, Trash2, MoreHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { noteCategoryById } from '../../data/categories';
import { timeAgo } from '../../utils/dates';

const MAX_PREVIEW = 220;

/** Masonry note card with pin, expandable content, edit and delete. */
export default function NoteCard({ note, onEdit, onDelete }) {
  const { updateItem } = useApp();
  const [expanded, setExpanded] = useState(false);
  const cat = noteCategoryById(note.category);
  const CatIcon = cat.icon;
  const long = String(note.content || '').length > MAX_PREVIEW;

  return (
    <article className={`card mb-4 break-inside-avoid p-4 ${note.pinned ? 'border-sage-300 dark:border-sage-700/70' : ''}`}>
      <div className="flex items-start gap-2.5">
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${cat.color}1c`, color: cat.color }}
        >
          <CatIcon size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold leading-snug text-ink dark:text-ink-dark">
            {note.title || 'Untitled'}
          </h3>
          <p className="mt-0.5 text-[11px] text-ink/45 dark:text-ink-dark/45">
            {cat.label} · {timeAgo(note.updatedAt)}
          </p>
        </div>
        <button
          onClick={() => updateItem('notes', note.id, { pinned: !note.pinned })}
          className={`btn-icon h-8 w-8 shrink-0 ${note.pinned ? 'text-honey-600 dark:text-honey-300' : ''}`}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
        >
          <Star size={15} fill={note.pinned ? 'currentColor' : 'none'} />
        </button>
      </div>

      <p className="mt-2.5 whitespace-pre-wrap text-xs leading-relaxed text-ink/65 dark:text-ink-dark/65">
        {expanded || !long ? note.content : `${String(note.content).slice(0, MAX_PREVIEW)}…`}
      </p>

      {long && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
        >
          <MoreHorizontal size={11} />
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 dark:border-line-dark">
        <span className="text-[10px] text-ink/35 dark:text-ink-dark/35">{cat.label}</span>
        <div className="flex items-center gap-0.5">
          <button onClick={() => onEdit(note)} className="btn-icon h-7 w-7" aria-label={`Edit ${note.title || 'note'}`}>
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDelete(note)}
            className="btn-icon h-7 w-7 hover:text-rust-600 dark:hover:text-rust-300"
            aria-label={`Delete ${note.title || 'note'}`}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}
