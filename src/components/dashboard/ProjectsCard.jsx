import { FolderKanban } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import ProgressBar from '../common/ProgressBar';
import { StatusBadge } from '../common/Badges';
import { useApp } from '../../context/AppContext';
import { projectStatusById } from '../../data/categories';
import { relativeDue } from '../../utils/dates';

/** Active projects with progress. */
export default function ProjectsCard() {
  const { data } = useApp();
  const projects = (data.projects || []).filter((p) => p.status === 'active' || p.status === 'planning');

  return (
    <SectionCard title="Active projects" to="/projects">
      {projects.length === 0 ? (
        <EmptyState
          compact
          icon={FolderKanban}
          title="No active projects"
          description="Track anything with tasks and a deadline as a project."
        />
      ) : (
        <ul className="space-y-1">
          {projects.slice(0, 3).map((p) => {
            const done = (p.tasks || []).filter((t) => t.done).length;
            const total = (p.tasks || []).length;
            const prog = total ? Math.round((100 * done) / total) : 0;
            const due = relativeDue(p.deadline);
            const status = projectStatusById(p.status);
            return (
              <li key={p.id}>
                <Link
                  to="/projects"
                  className="block rounded-xl px-2 py-2 transition-colors hover:bg-hover dark:hover:bg-hover-dark"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink dark:text-ink-dark">{p.name}</span>
                    <StatusBadge status={p.status} label={status.label} />
                  </span>
                  <span className="mt-1.5 block">
                    <ProgressBar value={prog} height={5} />
                  </span>
                  <span className="mt-1 block text-[11px] text-ink/45 dark:text-ink-dark/45">
                    {done}/{total} tasks{due && ` · ${due.label}`}
                  </span>
                </Link>
              </li>
            );
          })}
          {projects.length > 3 && (
            <li className="pt-1 text-xs text-ink/40 dark:text-ink-dark/40">
              +{projects.length - 3} more projects…
            </li>
          )}
        </ul>
      )}
    </SectionCard>
  );
}
