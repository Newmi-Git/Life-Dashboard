import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, ExternalLink, ShoppingBag, CheckCircle2, Undo2, ChevronDown, ChevronUp } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import { PriorityBadge } from '../components/common/Badges';
import WishlistForm from '../components/finance/WishlistForm';
import { useApp } from '../context/AppContext';
import { wishlistByList, wishlistTotals } from '../utils/selectors';
import { sortByPriority, formatZAR } from '../utils/format';
import { wishlistCategoryById } from '../data/categories';
import { todayISO } from '../utils/dates';

const LISTS = [
  { id: 'payday', label: 'Payday list', hint: 'Things to buy with the next salary' },
  { id: 'longterm', label: 'Long-term wishlist', hint: 'Bigger wants — saved for over months' },
];

export default function PaydayPage() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const [list, setList] = useState('payday');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const items = useMemo(() => {
    const pending = sortByPriority(wishlistByList(data.wishlist, list).filter((w) => !w.purchased));
    const purchased = wishlistByList(data.wishlist, list).filter((w) => w.purchased);
    return [...pending, ...purchased];
  }, [data.wishlist, list]);

  const totals = wishlistTotals(wishlistByList(data.wishlist, list));
  const planProgress = totals.total > 0 ? Math.round((100 * totals.purchasedTotal) / totals.total) : 0;

  const togglePurchased = (item) => {
    updateItem('wishlist', item.id, {
      purchased: !item.purchased,
      purchasedAt: !item.purchased ? todayISO() : null,
    });
  };

  return (
    <>
      <PageHeader
        title="Payday planner"
        subtitle="Park purchases you want — decide with a clear head when payday comes"
      >
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          Add item
        </button>
      </PageHeader>

      {/* List tabs */}
      <div className="mb-4 flex flex-col gap-1 sm:flex-row">
        {LISTS.map((l) => {
          const t = wishlistTotals(wishlistByList(data.wishlist, l.id));
          return (
            <button
              key={l.id}
              onClick={() => setList(l.id)}
              className={`rounded-xl border px-4 py-2.5 text-left transition-colors ${
                list === l.id
                  ? 'border-sage-500 bg-sage-500/10 dark:border-sage-400/70 dark:bg-sage-400/10'
                  : 'border-line bg-card hover:border-sage-300 dark:border-line-dark dark:bg-card-dark dark:hover:border-sage-700'
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className={`text-sm font-semibold ${list === l.id ? 'text-sage-700 dark:text-sage-300' : 'text-ink/70 dark:text-ink-dark/70'}`}>
                  {l.label}
                </span>
                <span className="tabular text-xs text-ink/45 dark:text-ink-dark/45">{formatZAR(t.pendingTotal)}</span>
              </span>
              <span className="mt-0.5 block text-[11px] text-ink/40 dark:text-ink-dark/40">{l.hint}</span>
            </button>
          );
        })}
      </div>

      {/* Summary */}
      <div className="card mb-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/45 dark:text-ink-dark/45">Estimated pending</p>
            <p className="tabular mt-0.5 text-base font-semibold text-ink dark:text-ink-dark">{formatZAR(totals.pendingTotal)}</p>
            <p className="text-[11px] text-ink/40 dark:text-ink-dark/40">{totals.pendingCount} items</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/45 dark:text-ink-dark/45">Purchased</p>
            <p className="tabular mt-0.5 text-base font-semibold text-sage-700 dark:text-sage-300">{formatZAR(totals.purchasedTotal)}</p>
            <p className="text-[11px] text-ink/40 dark:text-ink-dark/40">{totals.purchasedCount} items</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/45 dark:text-ink-dark/45">Planned total</p>
            <p className="tabular mt-0.5 text-base font-semibold text-ink dark:text-ink-dark">{formatZAR(totals.total)}</p>
            <p className="text-[11px] text-ink/40 dark:text-ink-dark/40">{items.length} items</p>
          </div>
          <div className="sm:col-span-1">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink/45 dark:text-ink-dark/45">Progress</p>
            <ProgressBar value={planProgress} height={8} />
            <p className="tabular mt-1 text-[11px] text-ink/40 dark:text-ink-dark/40">{planProgress}% bought</p>
          </div>
        </div>
      </div>

      {/* Items */}
      {items.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ShoppingBag}
            title={list === 'payday' ? 'Payday list is empty' : 'Long-term wishlist is empty'}
            description={
              list === 'payday'
                ? 'Instead of impulse buying on the 25th, park wishes here during the month.'
                : 'Save the big wants here and watch them move closer as you save.'
            }
            action={
              <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                <Plus size={14} />
                Add your first item
              </button>
            }
          />
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((w) => {
            const cat = wishlistCategoryById(w.category);
            const isOpen = expanded === w.id;
            return (
              <li key={w.id} className={`card p-3.5 transition-colors sm:p-4 ${w.purchased ? 'opacity-70' : ''}`}>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => togglePurchased(w)}
                    aria-label={w.purchased ? `Undo purchase of ${w.name}` : `Mark ${w.name} as purchased`}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all active:scale-90 ${
                      w.purchased
                        ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-500 dark:bg-sage-500'
                        : 'border-ink/25 text-transparent hover:border-sage-500 dark:border-ink-dark/30'
                    }`}
                  >
                    <CheckCircle2 size={15} />
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-medium ${w.purchased ? 'text-ink/45 line-through dark:text-ink-dark/45' : 'text-ink dark:text-ink-dark'}`}>
                      {w.name}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink/45 dark:text-ink-dark/45">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        {cat.label}
                      </span>
                      <PriorityBadge priority={w.priority} />
                      {w.url && (
                        <a
                          href={w.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-sage-600 hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink size={11} />
                          link
                        </a>
                      )}
                      {(w.notes || w.purchased) && (
                        <button
                          onClick={() => setExpanded(isOpen ? null : w.id)}
                          className="inline-flex items-center gap-0.5 text-ink/40 transition-colors hover:text-ink/70 dark:text-ink-dark/40 dark:hover:text-ink-dark/70"
                          aria-label={isOpen ? 'Hide details' : 'Show details'}
                        >
                          {isOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                          {w.purchased ? 'details' : w.notes ? 'notes' : ''}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="tabular shrink-0 text-sm font-semibold text-ink/85 dark:text-ink-dark/85">{formatZAR(w.price)}</p>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button onClick={() => { setEditing(w); setFormOpen(true); }} className="btn-icon h-8 w-8" aria-label={`Edit ${w.name}`}>
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() =>
                        setConfirm({
                          title: 'Delete item?',
                          message: `“${w.name}” will be removed from your ${w.list === 'payday' ? 'payday list' : 'wishlist'}.`,
                          action: () => removeItem('wishlist', w.id),
                        })
                      }
                      className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                      aria-label={`Delete ${w.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {isOpen && (w.notes || w.purchased) && (
                  <div className="mt-2 border-t border-line pt-2 text-xs leading-relaxed text-ink/55 dark:border-line-dark dark:text-ink-dark/55">
                    {w.notes && <p>{w.notes}</p>}
                    {w.purchased && w.purchasedAt && (
                      <p className="mt-1 inline-flex items-center gap-1 text-sage-600 dark:text-sage-300">
                        <Undo2 size={11} />
                        Purchased on {w.purchasedAt}
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit item' : 'Add wishlist item'} size="md">
        <WishlistForm
          initial={editing}
          onSave={(values) => {
            if (editing) {
              updateItem('wishlist', editing.id, { ...values, purchased: editing.purchased, purchasedAt: editing.purchasedAt });
            } else {
              addItem('wishlist', { ...values, purchased: false, purchasedAt: null });
            }
            setFormOpen(false);
            setEditing(null);
          }}
          onCancel={() => { setFormOpen(false); setEditing(null); }}
        />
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
