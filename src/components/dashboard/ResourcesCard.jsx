import { Bookmark, ExternalLink } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import { useApp } from '../../context/AppContext';
import { resourceCategoryById } from '../../data/categories';
import { timeAgo } from '../../utils/dates';

/** Recently saved bookmarks / resources. */
export default function ResourcesCard() {
  const { data } = useApp();
  const recent = [...(data.bookmarks || [])]
    .sort((a, b) => (b.updatedAt || '') > (a.updatedAt || '') ? 1 : -1)
    .slice(0, 3);

  return (
    <SectionCard title="Recently saved" to="/bookmarks" linkLabel="Bookmarks">
      {recent.length === 0 ? (
        <EmptyState
          compact
          icon={Bookmark}
          title="No saved resources yet"
          description="Keep useful sites, tools and courses one tap away."
        />
      ) : (
        <ul className="space-y-1">
          {recent.map((b) => {
            const cat = resourceCategoryById(b.category);
            return (
              <li key={b.id}>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-hover dark:hover:bg-hover-dark"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <cat.icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">
                      {b.name}
                    </span>
                    <span className="block truncate text-[11px] text-ink/45 dark:text-ink-dark/45">
                      {cat.label} · saved {timeAgo(b.createdAt)}
                    </span>
                  </span>
                  <ExternalLink size={14} className="shrink-0 text-ink/30 dark:text-ink-dark/30" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
