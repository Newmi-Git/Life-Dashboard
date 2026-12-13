import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Pencil, Trash2, LayoutGrid, List as ListIcon, CheckSquare, Square,
  FileText, ChevronDown, ChevronUp, X, FolderKanban
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import ProgressBar from '../components/common/ProgressBar';
import { fmtDate, daysUntil } from '../utils/format';

const STATUSES = ['planning', 'active', 'on_hold', 'completed', 'archived'];
const PRIORITIES = ['high', 'medium', 'low'];

const EMPTY = { name: '', description: '', status: 'planning', priority: 'medium', start_date: '', due_date: '', linked_note_ids: [] };

const priorityColor = { high: 'high', medium: 'medium', low: 'low' };

function DateBadge({ label, date }) {
  if (!date) return null;
  const days = daysUntil(date);
  const overdue = days !== null && days < 0;
  return (
    <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-slate-500 dark:text-slate-400'}`}>
      {label}: {fmtDate(date)}{overdue ? ' (overdue)' : ''}
    </span>
  );
}

export default function Projects() {
  const { projects, projectTasks, notes } = useData();
  const [view, setView] = useState('cards');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [newTask, setNewTask] = useState({});
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);

  const tasksByProject = useMemo(() => {
    const map = {};
    projectTasks.rows.forEach((t) => {
      if (!map[t.project_id]) map[t.project_id] = [];
      map[t.project_id].push(t);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
    return map;
  }, [projectTasks.rows]);

  const progressOf = (projectId) => {
    const list = tasksByProject[projectId] || [];
    if (list.length === 0) return null;
    const done = list.filter((t) => t.is_done).length;
    return { pct: (done / list.length) * 100, done, total: list.length };
  };

  const sorted = useMemo(
    () => [...projects.rows].sort((a, b) => {
      const order = { active: 0, planning: 1, on_hold: 2, completed: 3, archived: 4 };
      return (order[a.status] ?? 9) - (order[b.status] ?? 9) || a.name.localeCompare(b.name);
    }),
    [projects.rows]
  );

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '', description: p.description || '', status: p.status || 'planning',
      priority: p.priority || 'medium', start_date: p.start_date || '', due_date: p.due_date || '',
      linked_note_ids: p.linked_note_ids || [],
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || saving) return;
    setSaving(true);
    const values = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      start_date: form.start_date || null,
      due_date: form.due_date || null,
      linked_note_ids: form.linked_note_ids,
    };
    try {
      if (editing) await projects.update(editing.id, values);
      else await projects.add(values);
      setModalOpen(false);
    } catch (err) {
      alert('Failed to save project: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!deleteTarget) return;
    try {
      const tasks = tasksByProject[deleteTarget.id] || [];
      for (const t of tasks) await projectTasks.remove(t.id);
      await projects.remove(deleteTarget.id);
    } catch (err) {
      alert('Failed to delete project: ' + err.message);
    }
  };

  const addTask = async (projectId) => {
    const title = (newTask[projectId] || '').trim();
    if (!title) return;
    const list = tasksByProject[projectId] || [];
    try {
      await projectTasks.add({
        project_id: projectId,
        title,
        is_done: false,
        sort_order: list.length,
      });
      setNewTask((s) => ({ ...s, [projectId]: '' }));
    } catch (err) {
      alert('Failed to add task: ' + err.message);
    }
  };

  const toggleTask = async (t) => {
    try { await projectTasks.update(t.id, { is_done: !t.is_done }); }
    catch (err) { alert('Failed to update task: ' + err.message); }
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    try { await projectTasks.remove(deleteTaskTarget.id); } catch (err) {
      alert('Failed to delete task: ' + err.message);
    }
  };

  const toggleNoteLink = (noteId) => {
    setForm((f) => ({
      ...f,
      linked_note_ids: f.linked_note_ids.includes(noteId)
        ? f.linked_note_ids.filter((id) => id !== noteId)
        : [...f.linked_note_ids, noteId],
    }));
  };

  const noteTitle = (id) => notes.rows.find((n) => n.id === id)?.title || 'Untitled note';

  const renderProject = (p) => {
    const tasks = tasksByProject[p.id] || [];
    const progress = progressOf(p.id);
    const linked = p.linked_note_ids || [];
    const isOpen = expanded[p.id];
    return (
      <div key={p.id} className="card p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">{p.name}</h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge color={p.status}>{p.status}</Badge>
              <Badge color={priorityColor[p.priority] || 'low'}>{p.priority} priority</Badge>
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <button className="btn-ghost !p-2 rounded" onClick={() => openEdit(p)} title="Edit"><Pencil size={15} /></button>
            <button className="btn-ghost !p-2 rounded text-red-500" onClick={() => setDeleteTarget(p)} title="Delete"><Trash2 size={15} /></button>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <DateBadge label="Start" date={p.start_date} />
          <DateBadge label="Due" date={p.due_date} />
        </div>

        {progress ? (
          <div>
            <ProgressBar value={progress.pct} />
            <p className="text-xs text-slate-400 mt-1">{progress.done}/{progress.total} tasks done</p>
          </div>
        ) : (
          <p className="text-xs text-slate-400">No tasks yet</p>
        )}

        <button
          className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1 w-fit"
          onClick={() => setExpanded((s) => ({ ...s, [p.id]: !s[p.id] }))}
        >
          {isOpen ? 'Hide details' : 'Details'} {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {isOpen && (
          <div className="space-y-3 border-t border-slate-100 dark:border-slate-700 pt-3">
            {p.description && (
              <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{p.description}</p>
            )}

            {linked.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><FileText size={12} /> Linked notes</p>
                <div className="flex flex-wrap gap-1.5">
                  {linked.map((id) => (
                    <Link
                      key={id}
                      to="/notes"
                      className="px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs hover:bg-primary-100 dark:hover:bg-primary-900/50"
                    >
                      {noteTitle(id)}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tasks / milestones</p>
              <ul className="space-y-1">
                {tasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 group">
                    <button onClick={() => toggleTask(t)} className="shrink-0 text-slate-400 hover:text-primary-500">
                      {t.is_done ? <CheckSquare size={16} className="text-primary-500" /> : <Square size={16} />}
                    </button>
                    <span className={`text-sm flex-1 ${t.is_done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'}`}>
                      {t.title}
                    </span>
                    <button
                      onClick={() => setDeleteTaskTarget(t)}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600"
                      title="Delete task"
                    >
                      <X size={14} />
                    </button>
                  </li>
                ))}
                {tasks.length === 0 && <li className="text-xs text-slate-400">No tasks yet — add one below.</li>}
              </ul>
              <div className="flex gap-2 mt-2">
                <input
                  className="input !py-1.5 text-sm"
                  placeholder="Add a task..."
                  value={newTask[p.id] || ''}
                  onChange={(e) => setNewTask((s) => ({ ...s, [p.id]: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTask(p.id); } }}
                />
                <button className="btn btn-ghost shrink-0 !px-2.5" onClick={() => addTask(p.id)} title="Add task">
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{projects.rows.length} projects</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            <button
              className={`p-2 ${view === 'cards' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              onClick={() => setView('cards')}
              title="Cards view"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              className={`p-2 ${view === 'list' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              onClick={() => setView('list')}
              title="List view"
            >
              <ListIcon size={18} />
            </button>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> New Project
          </button>
        </div>
      </div>

      {projects.loading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">Loading projects...</p>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          message="Track your side projects and personal goals with tasks, progress and linked notes."
          action={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> New Project</button>}
        />
      ) : view === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
          {sorted.map(renderProject)}
        </div>
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-700">
          {sorted.map((p) => {
            const progress = progressOf(p.id);
            return (
              <div key={p.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">{p.name}</h3>
                    <Badge color={p.status}>{p.status}</Badge>
                    <Badge color={priorityColor[p.priority] || 'low'}>{p.priority}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-3 mt-1">
                    <DateBadge label="Start" date={p.start_date} />
                    <DateBadge label="Due" date={p.due_date} />
                    {progress && <span className="text-xs text-slate-500 dark:text-slate-400">{progress.done}/{progress.total} tasks</span>}
                  </div>
                </div>
                {progress && <div className="w-full sm:w-48"><ProgressBar value={progress.pct} /></div>}
                <div className="flex gap-1 shrink-0">
                  <button className="btn-ghost !p-2 rounded" onClick={() => { setExpanded((s) => ({ ...s, [p.id]: true })); setView('cards'); }} title="Expand in cards view">
                    <ChevronDown size={16} />
                  </button>
                  <button className="btn-ghost !p-2 rounded" onClick={() => openEdit(p)} title="Edit"><Pencil size={15} /></button>
                  <button className="btn-ghost !p-2 rounded text-red-500" onClick={() => setDeleteTarget(p)} title="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Project' : 'New Project'} wide>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label">Name *</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Project name" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this project about?" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Start date</label>
              <input className="input" type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Due date</label>
              <input className="input" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Linked notes</label>
            <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg divide-y divide-slate-100 dark:divide-slate-700">
              {notes.rows.length === 0 && (
                <p className="text-xs text-slate-400 p-3">No notes yet — create notes first to link them.</p>
              )}
              {notes.rows.map((n) => (
                <label key={n.id} className="flex items-center gap-2 p-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded accent-primary-600"
                    checked={form.linked_note_ids.includes(n.id)}
                    onChange={() => toggleNoteLink(n.id)}
                  />
                  <span className="text-slate-700 dark:text-slate-200 truncate">{n.title}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteProject}
        title="Delete project?"
        message={`"${deleteTarget?.name}" and all of its tasks will be permanently deleted.`}
      />
      <ConfirmDialog
        open={!!deleteTaskTarget}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleDeleteTask}
        title="Delete task?"
        message={`"${deleteTaskTarget?.title}" will be permanently deleted.`}
      />
    </div>
  );
}
