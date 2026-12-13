import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, CalendarDays, Bell, PartyPopper, X } from 'lucide-react';
import { formatDateFull, formatWeekday, todayISO } from '../../utils/dates';
import { EVENT_KIND_META } from '../../utils/selectors';
import { eventTypeById } from '../../data/categories';

const TYPE_ICON = { task: CalendarDays, goal: CalendarDays, project: CalendarDays, event: CalendarDays, reminder: Bell, occasion: PartyPopper };

/** Details for one day: deadlines, tasks, events; custom events can be deleted. */
export default function DayPanel({ date, feed, onAddEvent, onDeleteEvent, onClose }) {
  const navigate = useNavigate();
  if (!date) return null;

  const items = feed.filter((f) => f.date === date);
  const custom = items.filter((f) => f.kind === 'event' || f.kind === 'reminder' || f.kind === 'occasion');
  const derived = items.filter((f) => custom.indexOf(f) === -1);
  const isToday = date === todayISO();

  const Row = ({ f }) => {
    const meta = EVENT_KIND_META[f.kind];
    const Icon = TYPE_ICON[f.kind] || CalendarDays;
    return (
      <button
        onClick={() => navigate(f.to)}
        className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-hover dark:hover:bg-hover-dark"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}>
          <Icon size={15} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink dark:text-ink-dark">{f.title}</span>
          <span className="block text-[11px] text-ink/45 dark:text-ink-dark/45">{meta.label}</span>
        </span>
        {onDeleteEvent && (f.kind === 'event' || f.kind === 'reminder' || f.kind === 'occasion') && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onDeleteEvent(f.id);
            }}
            className="btn-icon h-8 w-8 shrink-0 hover:text-rust-600 dark:hover:text-rust-300"
            aria-label={`Delete ${f.title}`}
          >
            <Trash2 size={14} />
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-start justify-between gap-2 border-b border-line pb-3 dark:border-line-dark">
        <div>
          <p className="section-title">{formatWeekday(date)}{isToday ? ' · today' : ''}</p>
          <p className="mt-0.5 text-sm font-semibold text-ink dark:text-ink-dark">{formatDateFull(date)}</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="btn-icon" aria-label="Close day panel">
            <X size={16} />
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {items.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-ink/40 dark:text-ink-dark/40">
            Nothing planned for this day.
          </p>
        )}
        {derived.map((f, i) => (
          <Row key={`d-${f.kind}-${f.id}-${i}`} f={f} />
        ))}
        {custom.length > 0 && derived.length > 0 && <p className="section-title px-2 pb-1 pt-3">Events & reminders</p>}
        {custom.map((f, i) => (
          <Row key={`c-${f.id}-${i}`} f={f} />
        ))}
      </div>

      <button className="btn-secondary btn-sm mt-3 w-full" onClick={() => onAddEvent(date)}>
        <Plus size={14} />
        Add event on this day
      </button>
    </div>
  );
}
