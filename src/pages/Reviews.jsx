import { useMemo, useState } from 'react';
import { NotebookText, Plus, Pencil, Trash2, ChevronDown, ChevronUp, Save } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ReviewForm from '../components/reviews/ReviewForm';
import { useApp } from '../context/AppContext';
import { monthLabel, monthKey, todayISO, timeAgo } from '../utils/dates';
import { plural } from '../utils/format';

const FIELDS = [
  { key: 'accomplishments', label: 'Accomplishments' },
  { key: 'unfinished', label: 'Unfinished goals' },
  { key: 'lessons', label: 'Lessons learned' },
  { key: 'improvements', label: 'Areas to improve' },
  { key: 'priorities', label: 'Next month’s priorities' },
];

export default function Reviews() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const currentMonth = monthKey(todayISO());

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [formOpen, setFormOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const reviews = useMemo(
    () => [...(data.reviews || [])].sort((a, b) => (a.month > b.month ? -1 : 1)),
    [data.reviews]
  );

  const existing = reviews.find((r) => r.month === selectedMonth);

  const saveReview = (values) => {
    if (existing) updateItem('reviews', existing.id, values);
    else addItem('reviews', values);
    setFormOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Monthly review"
        subtitle={`${plural(reviews.length, 'saved review')} · reflect on ${monthLabel(currentMonth)}`}
      >
        <div className="flex items-center gap-1.5">
          <input
            type="month"
            className="input w-auto py-2 text-xs"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value || currentMonth)}
            aria-label="Review month"
          />
          <button className="btn-primary btn-sm" onClick={() => setFormOpen(true)}>
            {existing ? <Pencil size={14} /> : <Plus size={14} />}
            {existing ? 'Edit this month' : 'Start review'}
          </button>
        </div>
      </PageHeader>

      {/* Prompt card */}
      <div className="card mb-5 p-5">
        <p className="section-title mb-1">
          {existing ? `${monthLabel(selectedMonth)} · saved ${timeAgo(existing.updatedAt)}` : monthLabel(selectedMonth)}
        </p>
        <p className="text-sm leading-relaxed text-ink/65 dark:text-ink-dark/65">
          Five honest questions: what you accomplished, what slipped, what you learned, what needs
          attention, and what matters next month. Reviews are saved forever — scroll back to see how
          the year is actually going.
        </p>
        {existing ? (
          <div className="mt-3 flex items-center gap-2">
            <button className="btn-primary btn-sm" onClick={() => setFormOpen(true)}>
              <Save size={14} />
              Continue editing
            </button>
            {FIELDS.map(
              (f) =>
                existing[f.key] && (
                  <span
                    key={f.key}
                    className="badge hidden bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300 sm:inline-flex"
                  >
                    {f.label}
                  </span>
                )
            )}
          </div>
        ) : (
          <button className="btn-primary btn-sm mt-3" onClick={() => setFormOpen(true)}>
            <Plus size={14} />
            Start the {monthLabel(selectedMonth)} review
          </button>
        )}
      </div>

      {/* Saved reviews */}
      {reviews.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={NotebookText}
            title="No reviews yet"
            description="Your first monthly review takes about fifteen minutes — and future-you will be grateful."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => {
            const isOpen = expanded === r.id;
            const filled = FIELDS.filter((f) => r[f.key]).length;
            return (
              <article key={r.id} className="card p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-ink dark:text-ink-dark sm:text-[15px]">
                      {monthLabel(r.month)}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-ink/45 dark:text-ink-dark/45">
                      {filled}/5 sections · updated {timeAgo(r.updatedAt)}
                      {r.month === currentMonth && ' · current month'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      onClick={() => { setSelectedMonth(r.month); setFormOpen(true); }}
                      className="btn-icon h-8 w-8"
                      aria-label={`Edit ${monthLabel(r.month)} review`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() =>
                        setConfirm({
                          title: 'Delete review?',
                          message: `The ${monthLabel(r.month)} review will be removed permanently.`,
                          action: () => removeItem('reviews', r.id),
                        })
                      }
                      className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                      aria-label={`Delete ${monthLabel(r.month)} review`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setExpanded(isOpen ? null : r.id)}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sage-600 transition-colors hover:text-sage-700 dark:text-sage-300 dark:hover:text-sage-200"
                >
                  {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  {isOpen ? 'Hide review' : 'Read review'}
                </button>

                {isOpen && (
                  <div className="mt-3 space-y-3 border-t border-line pt-3 dark:border-line-dark">
                    {FIELDS.map((f) =>
                      r[f.key] ? (
                        <div key={f.key}>
                          <p className="section-title mb-1">{f.label}</p>
                          <p className="whitespace-pre-wrap rounded-xl bg-surface p-3 text-xs leading-relaxed text-ink/70 dark:bg-hover-dark dark:text-ink-dark/70">
                            {r[f.key]}
                          </p>
                        </div>
                      ) : null
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={`${monthLabel(selectedMonth)} review`}
        subtitle={existing ? 'Edit your saved reflection' : 'Be honest — that’s the whole point'}
        size="lg"
      >
        <ReviewForm month={selectedMonth} initial={existing} onSave={saveReview} onCancel={() => setFormOpen(false)} />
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
