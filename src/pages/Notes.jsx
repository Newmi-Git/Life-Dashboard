import React, { useMemo, useState } from 'react';
import {
  Plus, Search, Pencil, Trash2, Pin, Lightbulb, MessageCircle, FlaskConical,
  Rocket, KeyRound, Heart, StickyNote
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import { fmtDate } from '../utils/format';

const CATEGORIES = [
  { value: 'random_thought', label: 'Random Thought', icon: MessageCircle },
  { value: 'idea', label: 'Idea', icon: Lightbulb },
  { value: 'to_research', label: 'To Research', icon: FlaskConical },
  { value: 'future_plan', label: 'Future Plan', icon: Rocket },
  { value: 'important_info', label: 'Important Info', icon: KeyRound },
  { value: 'personal_reflection', label: 'Personal Reflection', icon: Heart },
];

const EMPTY = { title: '', content: '', category: 'random_thought', is_pinned: false };

export default function Notes() {
  const { notes } = useData();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.rows
      .filter((n) => activeCategory === 'all' || n.category === activeCategory)
      .filter((n) => {
        if (!q) return true;
        return `${n.title || ''} ${n.content || ''}`.toLowerCase().includes(q);
      })
      .sort((a, b) =>
        Number(b.is_pinned) - Number(a.is_pinned) ||
        new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at)
      );
  }, [notes.rows, activeCategory, search]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (n) => {
    setEditing(n);
    setForm({
      title: n.title || '', content: n.content || '',
      category: n.category || 'random_thought', is_pinned: !!n.is_pinned,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || saving) return;
    setSaving(true);
    const values = {
      title: form.title.trim(),
      content: form.content.trim(),
      category: form.category,
      is_pinned: form.is_pinned,
    };
    try {
      if (editing) await notes.update(editing.id, values);
      else await notes.add(values);
      setModalOpen(false);
    } catch (err) {
      alert('Failed to save note: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (n) => {
    try { await notes.update(n.id, { is_pinned: !n.is_pinned }); }
    catch (err) { alert('Failed to update: ' + err.message); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try { await notes.remove(deleteTarget.id); } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Notes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{notes.rows.length} notes captured</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={18} /> New Note
        </button>
      </div>

      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search title and content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[{ value: 'all', label: 'All', icon: StickyNote }, ...CATEGORIES].map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  activeCategory === cat.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                <Icon size={13} /> {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {notes.loading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">Loading notes...</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title="No notes found"
          message={notes.rows.length === 0
            ? 'Capture random thoughts, ideas and plans here so they never get lost.'
            : 'No notes match your current search or category filter.'}
          action={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> New Note</button>}
        />
      ) : (
        <div className="columns-1 md:columns-2 xl:columns-3 gap-4 [column-fill:_balance]">
          {filtered.map((n) => {
            const cat = CATEGORIES.find((c) => c.value === n.category) || CATEGORIES[0];
            const CatIcon = cat.icon;
            return (
              <div
                key={n.id}
                className="card p-4 mb-4 break-inside-avoid flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CatIcon size={16} className="text-primary-500 shrink-0" />
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">{n.title}</h3>
                  </div>
                  <button
                    onClick={() => togglePin(n)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 shrink-0"
                    title={n.is_pinned ? 'Unpin' : 'Pin to top'}
                  >
                    <Pin size={16} className={n.is_pinned ? 'fill-primary-500 text-primary-500' : 'text-slate-300 dark:text-slate-600'} />
                  </button>
                </div>

                {n.content && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{n.content}</p>
                )}

                <div className="flex items-center justify-between mt-auto pt-1">
                  <div className="flex items-center gap-2">
                    <Badge color="low">{cat.label}</Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-400 mr-1" title={`Updated ${fmtDate(n.updated_at || n.created_at)}`}>
                      {fmtDate(n.updated_at || n.created_at)}
                    </span>
                    <button className="btn-ghost !p-1.5 rounded" onClick={() => openEdit(n)} title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button className="btn-ghost !p-1.5 rounded text-red-500" onClick={() => setDeleteTarget(n)} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Note' : 'New Note'} wide>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label">Title *</label>
            <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Give your note a title" />
          </div>
          <div>
            <label className="label">Content</label>
            <textarea className="input" rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write anything..." />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={form.is_pinned}
              onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })}
              className="h-4 w-4 rounded accent-primary-600"
            />
            Pin this note to the top
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Note'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete note?"
        message={`"${deleteTarget?.title}" will be permanently deleted.`}
      />
    </div>
  );
}
