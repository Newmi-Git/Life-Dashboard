import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** Consistent page header: title + subtitle on the left, actions on the right. */
export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-[1.35rem]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-ink/50 dark:text-ink-dark/50">{subtitle}</p>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Dashboard card with a section label and a "View all" link. */
export function SectionCard({ title, to, linkLabel = 'View all', children, className = '', actions }) {
  return (
    <section className={`card p-4 sm:p-5 ${className}`}>
      <header className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="section-title">{title}</h2>
        <div className="flex items-center gap-1">
          {actions}
          {to && (
            <Link
              to={to}
              className="inline-flex items-center gap-1 text-xs font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
            >
              {linkLabel}
              <ArrowRight size={12} />
            </Link>
          )}
        </div>
      </header>
      {children}
    </section>
  );
}
