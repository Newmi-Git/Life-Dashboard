import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Target,
  ListTodo,
  Flame,
  Wallet,
  Receipt,
  PiggyBank,
  ShoppingBag,
  Bookmark,
  StickyNote,
  FolderKanban,
  NotebookText,
  CalendarDays,
  FileText,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getRecentlyUpdated } from '../../utils/selectors';
import useClickOutside from '../../hooks/useClickOutside';
import { timeAgo } from '../../utils/dates';

const KIND_ICON = {
  goal: Target,
  task: ListTodo,
  habit: Flame,
  income: Wallet,
  budget: Wallet,
  savings: PiggyBank,
  wishlist: ShoppingBag,
  bookmark: Bookmark,
  note: StickyNote,
  project: FolderKanban,
  review: NotebookText,
  event: CalendarDays,
  expense: Receipt,
};

function ResultIcon({ kind }) {
  const Icon = KIND_ICON[kind] || FileText;
  return <Icon size={15} />;
}

/**
 * Global search across every collection. Results are grouped rows with
 * type icons. `variant="overlay"` is the mobile full-screen version.
 */
export default function GlobalSearch({ variant = 'inline', onClose }) {
  const { data } = useApp();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const blurTimer = useRef(null);

  useEffect(() => {
    if (variant === 'overlay') inputRef.current?.focus();
  }, [variant]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const rows = [];
    const push = (kind, id, title, subtitle, to) => {
      const hay = `${title || ''} ${subtitle || ''}`.toLowerCase();
      if (hay.includes(q)) rows.push({ kind, id, title: title || subtitle, subtitle, to });
    };
    (data.goals || []).forEach((g) => push('goal', g.id, g.title, g.description, '/goals'));
    (data.tasks || []).forEach((t) => push('task', t.id, t.title, t.notes, '/tasks'));
    (data.notes || []).forEach((n) => push('note', n.id, n.title, n.content, '/notes'));
    (data.bookmarks || []).forEach((b) =>
      push('bookmark', b.id, b.name, `${b.description || ''} ${(b.tags || []).join(' ')}`, '/bookmarks')
    );
    (data.projects || []).forEach((p) => push('project', p.id, p.name, p.description, '/projects'));
    (data.wishlist || []).forEach((w) => push('wishlist', w.id, w.name, w.notes, '/payday'));
    (data.habits || []).forEach((h) => push('habit', h.id, h.name, '', '/habits'));
    (data.events || []).forEach((e) => push('event', e.id, e.title, '', '/calendar'));
    (data.income || []).forEach((i) => push('income', i.id, i.source, '', '/finances'));
    (data.expenses || []).forEach((x) => push('expense', x.id, x.description, '', '/finances'));
    return rows.slice(0, 24);
  }, [query, data]);

  const recent = useMemo(() => getRecentlyUpdated(data, 5), [data]);

  useClickOutside(boxRef, variant === 'inline' ? () => setQuery('') : () => {});

  const go = (row) => {
    const q = query.trim();
    setQuery('');
    setActiveIndex(0);
    navigate(row.to, { state: { searchTerm: q } });
    onClose?.();
  };

  const onBlurInput = () => {
    // slight delay so a click on a result row still registers
    blurTimer.current = setTimeout(() => setFocused(false), 180);
  };

  const onFocusInput = () => {
    clearTimeout(blurTimer.current);
    setFocused(true);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setQuery('');
      onClose?.();
    }
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[activeIndex]);
    }
  };

  const shell =
    variant === 'overlay'
      ? 'fixed inset-0 z-50 flex flex-col animate-fade-in bg-surface dark:bg-surface-dark'
      : 'relative w-full max-w-md';

  return (
    <div className={shell} ref={boxRef}>
      <div
        className={
          variant === 'overlay' ? 'border-b border-line px-4 py-3 dark:border-line-dark' : ''
        }
      >
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40 dark:text-ink-dark/40"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onFocus={onFocusInput}
            onBlur={onBlurInput}
            onKeyDown={onKeyDown}
            placeholder="Search tasks, goals, notes, bookmarks…"
            className="input pl-10"
            aria-label="Global search"
          />
          {variant === 'overlay' && (
            <button
              onClick={() => {
                setQuery('');
                onClose?.();
              }}
              className="btn-icon absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2"
              aria-label="Close search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {(focused || variant === 'overlay') &&
        (results.length > 0 || (query.trim().length === 0 && recent.length > 0)) && (
        <div
          className={
            variant === 'overlay'
              ? 'mx-auto w-full max-w-xl flex-1 overflow-y-auto px-4 py-3'
              : 'absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-line bg-card shadow-card dark:border-line-dark dark:bg-card-dark'
          }
        >
          {query.trim().length >= 2 ? (
            <ul className="divide-y divide-line/70 dark:divide-line-dark/70">
              {results.map((r, i) => (
                <li key={`${r.kind}-${r.id}-${i}`}>
                  <button
                    onClick={() => go(r)}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-hover dark:hover:bg-hover-dark ${
                      i === activeIndex ? 'bg-hover dark:bg-hover-dark' : ''
                    }`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-50 text-sage-600 dark:bg-sage-500/10 dark:text-sage-300">
                      <ResultIcon kind={r.kind} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">
                        {r.title}
                      </span>
                      {r.subtitle && (
                        <span className="block truncate text-xs text-ink/45 dark:text-ink-dark/45">
                          {r.subtitle}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-[10px] uppercase tracking-wide text-ink/35 dark:text-ink-dark/35">
                      {r.kind}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div>
              <p className="section-title px-3 pb-2 pt-1">Recently updated</p>
              <ul className="divide-y divide-line/70 dark:divide-line-dark/70">
                {recent.map((r) => (
                  <li key={`${r.kind}-${r.id}`}>
                    <button
                      onClick={() => go(r)}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-hover dark:hover:bg-hover-dark"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-50 text-sage-600 dark:bg-sage-500/10 dark:text-sage-300">
                        <ResultIcon kind={r.kind} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">
                          {r.title}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-ink/40 dark:text-ink-dark/40">
                        {timeAgo(r.updatedAt)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {variant === 'inline' && query.trim().length >= 2 && results.length === 0 && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-2xl border border-line bg-card px-4 py-6 text-center shadow-card dark:border-line-dark dark:bg-card-dark">
          <p className="text-sm text-ink/50 dark:text-ink-dark/50">
            Nothing matches “{query.trim()}”.
          </p>
        </div>
      )}
    </div>
  );
}
