import { ShoppingBag, ExternalLink, CheckCircle2 } from 'lucide-react';
import { SectionCard } from '../common/PageHeader';
import EmptyState from '../common/EmptyState';
import { useApp } from '../../context/AppContext';
import { wishlistByList, wishlistTotals } from '../../utils/selectors';
import { sortByPriority, formatZAR } from '../../utils/format';
import { wishlistCategoryById } from '../../data/categories';

/** Upcoming payday purchases: top pending items + estimated total. */
export default function PaydayCard() {
  const { data } = useApp();
  const items = sortByPriority(wishlistByList(data.wishlist, 'payday').filter((w) => !w.purchased));
  const totals = wishlistTotals(wishlistByList(data.wishlist, 'payday'));

  return (
    <SectionCard title="Payday list" to="/payday">
      {items.length === 0 ? (
        <EmptyState
          compact
          icon={ShoppingBag}
          title="Payday list is clear"
          description="Save things you want for next payday."
        />
      ) : (
        <>
          <ul className="space-y-1">
            {items.slice(0, 4).map((w) => {
              const cat = wishlistCategoryById(w.category);
              return (
                <li key={w.id} className="flex items-center gap-2.5 py-1">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">
                      {w.name}
                    </span>
                    <span className="text-[11px] text-ink/45 dark:text-ink-dark/45">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        {cat.label}
                      </span>
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-sm font-semibold text-ink/80 dark:text-ink-dark/80">
                    {formatZAR(w.price)}
                  </span>
                  {w.url && (
                    <a
                      href={w.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-icon h-8 w-8"
                      aria-label={`Open link for ${w.name}`}
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </li>
              );
            })}
            {items.length > 4 && (
              <li className="pt-1 text-xs text-ink/40 dark:text-ink-dark/40">
                +{items.length - 4} more on the payday list…
              </li>
            )}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-xs dark:border-line-dark">
            <span className="text-ink/50 dark:text-ink-dark/50">Estimated total</span>
            <span className="tabular font-semibold text-ink dark:text-ink-dark">
              {formatZAR(totals.pendingTotal)}
            </span>
          </div>
          {totals.purchasedCount > 0 && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-sage-600 dark:text-sage-300">
              <CheckCircle2 size={12} />
              {formatZAR(totals.purchasedTotal)} already purchased this cycle
            </p>
          )}
        </>
      )}
    </SectionCard>
  );
}
