import { useState } from 'react';
import { ExternalLink, Pencil, Trash2, Tag, StickyNote } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { resourceCategoryById } from '../../data/categories';
import { timeAgo } from '../../utils/dates';

/** Bookmark card: clickable name, tags, expandable personal notes. */
export default function BookmarkCard({ bookmark, onEdit, onDelete }) {
  const [showNotes, setShowNotes] = useState(false);
  const cat = resourceCategoryById(bookmark.category);
  const CatIcon = cat.icon;
  const tags = bookmark.tags || [];

  return (
    <article className="card flex flex-col p-4 transition-shadow hover:shadow-card-hover">
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ backgroundColor: cat.color }}
        >
          <CatIcon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold leading-snug text-ink transition-colors hover:text-sage-700 dark:text-ink-dark dark:hover:text-sage-300"
          >
            <span className="break-words">{bookmark.name}</span>
            <ExternalLink size={12} className="shrink-0 text-ink/30 transition-colors group-hover:text-sage-600 dark:text-ink-dark/30" />
          </a>
          <p className="mt-0.5 text-[11px] text-ink/45 dark:text-ink-dark/45">{cat.label}</p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button onClick={() => onEdit(bookmark)} className="btn-icon h-8 w-8" aria-label={`Edit ${bookmark.name}`}>
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(bookmark)}
            className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
            aria-label={`Delete ${bookmark.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {bookmark.description && (
        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink/60 dark:text-ink-dark/60">
          {bookmark.description}
        </p>
      )}

      {tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-0.5 rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-ink/55 dark:bg-hover-dark dark:text-ink-dark/55"
            >
              <Tag size={9} />
              {t}
            </span>
          ))}
        </div>
      )}

      {bookmark.notes ? (
        <button
          onClick={() => setShowNotes((s) => !s)}
          className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
        >
          <StickyNote size={11} />
          {showNotes ? 'Hide my notes' : 'My notes'}
        </button>
      ) : null}

      {showNotes && bookmark.notes && (
        <p className="mt-1.5 rounded-xl bg-sage-50 p-2.5 text-[11px] leading-relaxed text-ink/70 dark:bg-sage-500/10 dark:text-ink-dark/70">
          {bookmark.notes}
        </p>
      )}

      <p className="mt-auto pt-3 text-[10px] text-ink/35 dark:text-ink-dark/35">saved {timeAgo(bookmark.createdAt)}</p>
    </article>
  );
}
