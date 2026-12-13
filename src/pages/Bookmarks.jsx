import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bookmark, Plus, SearchX } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import BookmarkCard from '../components/bookmarks/BookmarkCard';
import BookmarkForm from '../components/bookmarks/BookmarkForm';
import { useApp } from '../context/AppContext';
import { RESOURCE_CATEGORIES } from '../data/categories';
import { plural } from '../utils/format';

export default function Bookmarks() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const location = useLocation();
  const [query, setQuery] = useState(location.state?.searchTerm || '');
  const [category, setCategory] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const bookmarks = data.bookmarks || [];

  const counts = useMemo(() => {
    const byCat = {};
    bookmarks.forEach((b) => {
      byCat[b.category] = (byCat[b.category] || 0) + 1;
    });
    return byCat;
  }, [bookmarks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookmarks
      .filter((b) => {
        if (category !== 'all' && b.category !== category) return false;
        if (q) {
          const hay = `${b.name} ${b.description || ''} ${(b.tags || []).join(' ')} ${b.notes || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1);
  }, [bookmarks, query, category]);

  const save = (values) => {
    if (editing) updateItem('bookmarks', editing.id, values);
    else addItem('bookmarks', values);
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <>
      <PageHeader title="Bookmarks" subtitle={`${plural(bookmarks.length, 'saved resource')} across ${Object.keys(counts).length || 0} categories`}>
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          New bookmark
        </button>
      </PageHeader>

      <div className="mb-3 sm:max-w-xs">
        <SearchBar value={query} onChange={setQuery} placeholder="Search resources, tags, notes…" />
      </div>

      {/* Category chips (collections) */}
      <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto pb-1">
        <button className={`chip shrink-0 ${category === 'all' ? 'chip-active' : ''}`} onClick={() => setCategory('all')}>
          All · {bookmarks.length}
        </button>
        {RESOURCE_CATEGORIES.map((c) => {
          const n = counts[c.id] || 0;
          if (!n && category !== c.id) return null;
          return (
            <button
              key={c.id}
              className={`chip shrink-0 ${category === c.id ? 'chip-active' : ''}`}
              onClick={() => setCategory(category === c.id ? 'all' : c.id)}
            >
              <c.icon size={12} />
              {c.label}
              <span className="tabular text-[10px] text-ink/40 dark:text-ink-dark/40">{n}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Bookmark}
            title={bookmarks.length === 0 ? 'No saved resources yet' : 'Nothing matches this filter'}
            description={
              bookmarks.length === 0
                ? 'Keep useful websites, tools and courses one tap away — with your own notes attached.'
                : 'Try a different search or category.'
            }
            action={
              bookmarks.length === 0 ? (
                <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                  <Plus size={14} />
                  Save your first resource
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((b) => (
            <BookmarkCard
              key={b.id}
              bookmark={b}
              onEdit={(bm) => { setEditing(bm); setFormOpen(true); }}
              onDelete={(bm) =>
                setConfirm({
                  title: 'Delete bookmark?',
                  message: `“${bm.name}” will be removed permanently.`,
                  action: () => removeItem('bookmarks', bm.id),
                })
              }
            />
          ))}
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit bookmark' : 'New bookmark'} size="md">
        <BookmarkForm initial={editing} onSave={save} onCancel={() => { setFormOpen(false); setEditing(null); }} />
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
