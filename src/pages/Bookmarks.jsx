import React, { useMemo, useState } from 'react';
import {
  Plus, Search, Star, Pencil, Trash2, ExternalLink, Globe, Code2, Brain,
  GraduationCap, Palette, Wallet, Wrench, Tag, StickyNote, ChevronDown, ChevronUp
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';

const CATEGORIES = [
  { value: 'programming', label: 'Programming', icon: Code2 },
  { value: 'ai', label: 'AI', icon: Brain },
  { value: 'education_courses', label: 'Education & Courses', icon: GraduationCap },
  { value: 'design', label: 'Design', icon: Palette },
  { value: 'finance', label: 'Finance', icon: Wallet },
  { value: 'tools', label: 'Tools', icon: Wrench },
  { value: 'general', label: 'General', icon: Globe },
];

const EMPTY = {
  name: '', url: '', description: '', category: 'general',
  tags: '', personal_notes: '', is_favorite: false,
};

export default function Bookmarks() {
  const { bookmarks } = useData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [expanded, setExpanded] = useState({});

  const counts = useMemo(() => {
    const c = { all: 0 };
    CATEGORIES.forEach((cat) => { c[cat.value] = 0; });
    bookmarks.rows.forEach((b) => { if (c[b.category] !== undefined) c[b.category] += 1; c.all += 1; });
    return c;
  }, [bookmarks.rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookmarks.rows
      .filter((b) => (category === 'all' || b.category === category))
      .filter((b) => !favoritesOnly || b.is_favorite)
      .filter((b) => {
        if (!q) return true;
        const hay = [b.name, b.url, b.description, ...(b.tags || [])].filter(Boolean).join(' ').toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => Number(b.is_favorite) - Number(a.is_favorite) || a.name.localeCompare(b.name));
  }, [bookmarks.rows, search, category, favoritesOnly]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (b) => {
    setEditing(b);
    setForm({
      name: b.name || '', url: b.url || '', description: b.description || '',
      category: b.category || 'general', tags: (b.tags || []).join(', '),
      personal_notes: b.personal_notes || '', is_favorite: !!b.is_favorite,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.url.trim() || saving) return;
    setSaving(true);
    const values = {
      name: form.name.trim(),
      url: form.url.trim(),
      description: form.description.trim(),
      category: form.category,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      personal_notes: form.personal_notes.trim(),
      is_favorite: form.is_favorite,
    };
    try {
      if (editing) await bookmarks.update(editing.id, values);
      else await bookmarks.add(values);
      setModalOpen(false);
    } catch (err) {
      alert('Failed to save bookmark: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleFavorite = async (b) => {
    try { await bookmarks.update(b.id, { is_favorite: !b.is_favorite }); }
    catch (err) { alert('Failed to update: ' + err.message); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try { await bookmarks.remove(deleteTarget.id); } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Bookmarks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{bookmarks.rows.length} saved links</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={18} /> Add Bookmark
        </button>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search name, url, description, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            className={`btn ${favoritesOnly ? 'btn-primary' : 'btn-ghost'} shrink-0`}
            onClick={() => setFavoritesOnly((v) => !v)}
          >
            <Star size={16} className={favoritesOnly ? 'fill-current' : ''} /> Favorites
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {[{ value: 'all', label: 'All' }, ...CATEGORIES].map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                category === cat.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
              }`}
            >
              {cat.label} ({counts[cat.value] || 0})
            </button>
          ))}
        </div>
      </div>

      {bookmarks.loading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">Loading bookmarks...</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No bookmarks found"
          message={bookmarks.rows.length === 0
            ? 'Save your first link to build your personal collection of resources.'
            : 'No bookmarks match your current search or filters.'}
          action={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Bookmark</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((b) => {
            const CatIcon = (CATEGORIES.find((c) => c.value === b.category) || CATEGORIES[6]).icon;
            const isOpen = expanded[b.id];
            return (
              <div key={b.id} className="card p-4 flex flex-col gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300 flex items-center justify-center shrink-0">
                    <CatIcon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-slate-800 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 truncate flex items-center gap-1"
                    >
                      <span className="truncate">{b.name}</span>
                      <ExternalLink size={13} className="shrink-0 text-slate-400" />
                    </a>
                    <p className="text-xs text-slate-400 truncate">{b.url}</p>
                  </div>
                  <button
                    onClick={() => toggleFavorite(b)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 shrink-0"
                    title={b.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star
                      size={18}
                      className={b.is_favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}
                    />
                  </button>
                </div>

                {b.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{b.description}</p>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge color="low">{b.category}</Badge>
                  {(b.tags || []).map((t) => (
                    <span key={t} className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-xs text-slate-500 dark:text-slate-300">
                      <Tag size={10} /> {t}
                    </span>
                  ))}
                </div>

                {b.personal_notes && (
                  <div>
                    <button
                      className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1"
                      onClick={() => setExpanded((s) => ({ ...s, [b.id]: !s[b.id] }))}
                    >
                      <StickyNote size={12} /> Notes {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    {isOpen && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded p-2 whitespace-pre-wrap">
                        {b.personal_notes}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-1 mt-auto pt-1">
                  <button className="btn-ghost !p-2 rounded" onClick={() => openEdit(b)} title="Edit">
                    <Pencil size={15} />
                  </button>
                  <button className="btn-ghost !p-2 rounded text-red-500" onClick={() => setDeleteTarget(b)} title="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Bookmark' : 'Add Bookmark'} wide>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label">Name *</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="React docs" />
          </div>
          <div>
            <label className="label">URL *</label>
            <input className="input" required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://react.dev" />
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this link for?" />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Tags (comma-separated)</label>
            <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="frontend, react, docs" />
          </div>
          <div>
            <label className="label">Personal notes</label>
            <textarea className="input" rows={3} value={form.personal_notes} onChange={(e) => setForm({ ...form, personal_notes: e.target.value })} placeholder="Why you saved this, how you use it..." />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Bookmark'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete bookmark?"
        message={`"${deleteTarget?.name}" will be permanently deleted.`}
      />
    </div>
  );
}
