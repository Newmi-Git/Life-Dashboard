import { useMemo, useState } from 'react';
import { FolderKanban, Plus, LayoutGrid, Rows3, Pencil, Trash2, ExternalLink } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ProgressBar from '../components/common/ProgressBar';
import { PriorityBadge, StatusBadge } from '../components/common/Badges';
import ProjectCard from '../components/projects/ProjectCard';
import ProjectForm from '../components/projects/ProjectForm';
import { useApp } from '../context/AppContext';
import { PROJECT_STATUSES, projectStatusById } from '../data/categories';
import { relativeDue, formatDate } from '../utils/dates';
import { plural } from '../utils/format';

export default function Projects() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const [view, setView] = useState('grid');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const projects = useMemo(() => {
    let list = [...(data.projects || [])];
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter);
    return list.sort((a, b) => {
      const order = { active: 0, planning: 1, 'on-hold': 2, completed: 3 };
      const s = (order[a.status] ?? 4) - (order[b.status] ?? 4);
      if (s !== 0) return s;
      return (b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1;
    });
  }, [data.projects, statusFilter]);

  const save = (values) => {
    if (editing) updateItem('projects', editing.id, { ...values, tasks: editing.tasks, milestones: editing.milestones });
    else addItem('projects', { ...values, tasks: [], milestones: [] });
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle={`${plural((data.projects || []).length, 'project')} · ${(data.projects || []).filter((p) => p.status === 'active').length} active`}
      >
        <div className="hidden overflow-hidden rounded-xl border border-line sm:flex dark:border-line-dark">
          <button
            onClick={() => setView('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
              view === 'grid' ? 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300' : 'text-ink/60 hover:bg-hover dark:text-ink-dark/60 dark:hover:bg-hover-dark'
            }`}
          >
            <LayoutGrid size={14} />
            Cards
          </button>
          <button
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
              view === 'list' ? 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300' : 'text-ink/60 hover:bg-hover dark:text-ink-dark/60 dark:hover:bg-hover-dark'
            }`}
          >
            <Rows3 size={14} />
            List
          </button>
        </div>
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          New project
        </button>
      </PageHeader>

      <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
        <button className={`chip shrink-0 ${statusFilter === 'all' ? 'chip-active' : ''}`} onClick={() => setStatusFilter('all')}>
          All statuses
        </button>
        {PROJECT_STATUSES.map((s) => (
          <button
            key={s.id}
            className={`chip shrink-0 ${statusFilter === s.id ? 'chip-active' : ''}`}
            onClick={() => setStatusFilter(statusFilter === s.id ? 'all' : s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {projects.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FolderKanban}
            title={statusFilter === 'all' ? 'No projects yet' : `No ${projectStatusById(statusFilter).label.toLowerCase()} projects`}
            description="Projects hold tasks, milestones, notes and links — with automatic progress."
            action={
              <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                <Plus size={14} />
                Start your first project
              </button>
            }
          />
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              onEdit={(proj) => { setEditing(proj); setFormOpen(true); }}
              onDelete={(proj) =>
                setConfirm({
                  title: 'Delete project?',
                  message: `“${proj.name}” with all its tasks and milestones will be removed permanently.`,
                  action: () => removeItem('projects', proj.id),
                })
              }
            />
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-line px-4 dark:divide-line-dark sm:px-5">
          {projects.map((p) => {
            const tasks = p.tasks || [];
            const done = tasks.filter((t) => t.done).length;
            const progress = tasks.length ? Math.round((100 * done) / tasks.length) : p.progress || 0;
            const due = relativeDue(p.deadline);
            const status = projectStatusById(p.status);
            return (
              <div key={p.id} className="py-3.5">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">{p.name}</p>
                      <StatusBadge status={p.status} label={status.label} />
                      <PriorityBadge priority={p.priority} />
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-ink/45 dark:text-ink-dark/45">
                      {p.startDate ? `from ${formatDate(p.startDate)}` : ''}
                      {p.deadline ? `${p.startDate ? ' · ' : ''}due ${formatDate(p.deadline)}` : ''}
                      {due ? ` · ${due.label}` : ''} · {done}/{tasks.length} tasks
                    </p>
                  </div>
                  {(p.links || []).length > 0 && (
                    <a href={p.links[0].url} target="_blank" rel="noreferrer" className="btn-icon" aria-label={`Open ${p.links[0].label}`}>
                      <ExternalLink size={15} />
                    </a>
                  )}
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button onClick={() => { setEditing(p); setFormOpen(true); }} className="btn-icon h-8 w-8" aria-label={`Edit ${p.name}`}>
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() =>
                        setConfirm({
                          title: 'Delete project?',
                          message: `“${p.name}” with all its tasks and milestones will be removed permanently.`,
                          action: () => removeItem('projects', p.id),
                        })
                      }
                      className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <ProgressBar value={progress} className="flex-1" />
                  <span className="tabular text-[11px] font-semibold text-sage-700 dark:text-sage-300">{progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit project' : 'New project'} size="md">
        <ProjectForm initial={editing} onSave={save} onCancel={() => { setFormOpen(false); setEditing(null); }} />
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
