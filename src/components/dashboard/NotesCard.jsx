import { useState } from 'react';
import { StickyNote, CornerDownLeft } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import { useApp } from '../../context/AppContext';
import { noteCategoryById } from '../../data/categories';
import { timeAgo } from '../../utils/dates';

/** Quick capture box + the latest notes. */
export default function NotesCard() {
  const { data, addItem } = useApp();
  const [draft, setDraft] = useState('');
  const notes = [...(data.notes || [])]
    .sort((a, b) => (b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1)
    .slice(0, 3);

  const capture = () => {
    const text = draft.trim();
    if (!text) return;
    addItem('notes', {
      title: text.split('\n')[0].slice(0, 40),
      content: text,
      category: 'thought',
      pinned: false,
    });
    setDraft('');
  };

  return (
    <SectionCard title="Quick capture" to="/notes" linkLabel="Notes" className="md:col-span-2">
      <div className="mb-3 flex items-center gap-2">
        <input
          className="input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              capture();
            }
          }}
          placeholder="A thought, idea or thing to remember…"
          aria-label="Quick note"
        />
        <button className="btn-primary btn-sm shrink-0" onClick={capture} disabled={!draft.trim()}>
          <CornerDownLeft size={14} />
          Save
        </button>
      </div>

      {notes.length === 0 ? (
        <EmptyState
          compact
          icon={StickyNote}
          title="No notes yet"
          description="Type above — the first line becomes the title."
        />
      ) : (
        <ul className="divide-y divide-line/60 dark:divide-line-dark/60">
          {notes.map((n) => {
            const cat = noteCategoryById(n.category);
            return (
              <li key={n.id} className="flex items-start gap-2.5 py-2">
                <cat.icon size={15} className="mt-0.5 shrink-0" style={{ color: cat.color }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">
                    {n.title || 'Untitled'}
                  </span>
                  <span className="block truncate text-[11px] text-ink/45 dark:text-ink-dark/45">
                    {String(n.content || '').split('\n')[0].slice(0, 60)}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] text-ink/35 dark:text-ink-dark/35">
                  {timeAgo(n.updatedAt)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
