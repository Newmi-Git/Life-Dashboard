import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { StickyNote, Plus, SearchX } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import NoteCard from '../components/notes/NoteCard';
import NoteForm from '../components/notes/NoteForm';
import { useApp } from '../context/AppContext';
import { NOTE_CATEGORIES } from '../data/categories';
import { plural } from '../utils/format';

export default function Notes() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const location = useLocation();
  const [query, setQuery] = useState(location.state?.searchTerm || '');
  const [category, setCategory] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const notes = data.notes || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (category !== 'all' && n.category !== category) return false;
        if (q && !`${n.title || ''} ${n.content || ''}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (!!b.pinned - !!a.pinned !== 0) return b.pinned ? 1 : -1;
        return (b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1;
      });
  }, [notes, query, category]);

  const save = (values) => {
    if (editing) updateItem('notes', editing.id, values);
    else addItem('notes', values);
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Notes & ideas"
        subtitle={`${plural(notes.length, 'note')} · thoughts, research, plans and reflections`}
      >
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          New note
        </button>
      </PageHeader>

      <div className="mb-3 sm:max-w-xs">
        <SearchBar value={query} onChange={setQuery} placeholder="Search notes…" />
      </div>

      <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto pb-1">
        <button className={`chip shrink-0 ${category === 'all' ? 'chip-active' : ''}`} onClick={() => setCategory('all')}>
          All kinds
        </button>
        {NOTE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`chip shrink-0 ${category === c.id ? 'chip-active' : ''}`}
            onClick={() => setCategory(category === c.id ? 'all' : c.id)}
          >
            <c.icon size={12} />
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={StickyNote}
            title={notes.length === 0 ? 'No notes yet' : 'Nothing matches'}
            description={
              notes.length === 0
                ? 'Capture random thoughts, ideas and things to research before they evaporate.'
                : 'Try a different search or category.'
            }
            action={
              notes.length === 0 ? (
                <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                  <Plus size={14} />
                  Write your first note
                </button>
              ) : (
                <button className="btn-secondary btn-sm" onClick={() => { setQuery(''); setCategory('all'); }}>
                  <SearchX size={14} />
                  Clear filters
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
          {filtered.map((n) => (
            <NoteCard
              key={n.id}
              note={n}
              onEdit={(note) => { setEditing(note); setFormOpen(true); }}
              onDelete={(note) =>
                setConfirm({
                  title: 'Delete note?',
                  message: `“${note.title || 'Untitled'}” will be removed permanently.`,
                  action: () => removeItem('notes', note.id),
                })
              }
            />
          ))}
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit note' : 'New note'} size="md">
        <NoteForm initial={editing} onSave={save} onCancel={() => { setFormOpen(false); setEditing(null); }} />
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
