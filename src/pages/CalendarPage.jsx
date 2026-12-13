import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CalendarDays, LayoutGrid, Rows3, Trash2, Clock3 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import CalendarGrid from '../components/calendar/CalendarGrid';
import WeekView from '../components/calendar/WeekView';
import DayPanel from '../components/calendar/DayPanel';
import EventForm from '../components/calendar/EventForm';
import { useApp } from '../context/AppContext';
import { buildEventFeed, upcomingEvents, EVENT_KIND_META } from '../utils/selectors';
import {
  todayISO,
  monthKey,
  monthLabel,
  weekRangeLabel,
  startOfWeek,
  addDays,
  addMonths,
  formatDate,
} from '../utils/dates';
import useMediaQuery from '../hooks/useMediaQuery';

export default function CalendarPage() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const today = todayISO();

  const [view, setView] = useState('month');
  const [month, setMonth] = useState(monthKey(today)); // 'YYYY-MM'
  const [weekStart, setWeekStart] = useState(startOfWeek(today));
  const [selected, setSelected] = useState(null);
  const [eventForm, setEventForm] = useState(null); // { initial?, defaultDate }
  const [confirm, setConfirm] = useState(null);

  const feed = useMemo(
    () => buildEventFeed({ tasks: data.tasks, goals: data.goals, projects: data.projects, events: data.events }),
    [data.tasks, data.goals, data.projects, data.events]
  );

  const [y, m] = month.split('-').map(Number);
  const upcoming = useMemo(() => upcomingEvents(feed, 14, today), [feed, today]);

  const shiftMonth = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const shiftWeek = (n) => setWeekStart((w) => addDays(w, n * 7));

  const saveEvent = (values) => {
    if (eventForm?.initial) updateItem('events', eventForm.initial.id, values);
    else addItem('events', values);
    setEventForm(null);
  };

  return (
    <>
      <PageHeader
        title="Calendar"
        subtitle="Deadlines, tasks and events — everything scheduled in one place"
      >
        <div className="flex items-center gap-1.5">
          <button className="btn-secondary btn-sm" onClick={() => { setSelected(today); setMonth(monthKey(today)); setWeekStart(startOfWeek(today)); }}>
            <Clock3 size={14} />
            Today
          </button>
          <div className="flex overflow-hidden rounded-xl border border-line dark:border-line-dark">
            <button
              onClick={() => setView('month')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                view === 'month'
                  ? 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300'
                  : 'text-ink/60 hover:bg-hover dark:text-ink-dark/60 dark:hover:bg-hover-dark'
              }`}
            >
              <LayoutGrid size={14} />
              Month
            </button>
            <button
              onClick={() => setView('week')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                view === 'week'
                  ? 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300'
                  : 'text-ink/60 hover:bg-hover dark:text-ink-dark/60 dark:hover:bg-hover-dark'
              }`}
            >
              <Rows3 size={14} />
              Week
            </button>
          </div>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_20rem]">
        {/* Main calendar */}
        <div className="card p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink dark:text-ink-dark">
              {view === 'month' ? monthLabel(month) : `Week of ${weekRangeLabel(weekStart)}`}
            </h2>
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => (view === 'month' ? shiftMonth(-1) : shiftWeek(-1))}
                className="btn-icon"
                aria-label="Previous"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                onClick={() => (view === 'month' ? shiftMonth(1) : shiftWeek(1))}
                className="btn-icon"
                aria-label="Next"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          {view === 'month' ? (
            <CalendarGrid year={y} month={m - 1} feed={feed} selected={selected} onSelectDay={setSelected} />
          ) : (
            <WeekView weekStart={weekStart} feed={feed} onNavigate={navigate} />
          )}
        </div>

        {/* Upcoming — desktop side column */}
        <div className="card hidden p-4 lg:block">
          <h3 className="section-title mb-3">Next 14 days</h3>
          {upcoming.length === 0 ? (
            <p className="px-1 py-4 text-xs text-ink/40 dark:text-ink-dark/40">Nothing scheduled ahead.</p>
          ) : (
            <ul className="max-h-[60vh] space-y-0.5 overflow-y-auto">
              {upcoming.map((f, i) => (
                <li key={`${f.kind}-${f.id}-${i}`}>
                  <button
                    onClick={() => navigate(f.to)}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-hover dark:hover:bg-hover-dark"
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: EVENT_KIND_META[f.kind].color }} />
                    <span className="w-12 shrink-0 text-[10px] font-semibold text-ink/50 dark:text-ink-dark/50">
                      {formatDate(f.date)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs text-ink/80 dark:text-ink-dark/80">{f.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Mobile: upcoming list below calendar */}
      <div className="card mt-4 p-4 lg:hidden">
        <h3 className="section-title mb-2">Next 14 days</h3>
        {upcoming.length === 0 ? (
          <p className="py-3 text-xs text-ink/40 dark:text-ink-dark/40">Nothing scheduled ahead.</p>
        ) : (
          <ul className="divide-y divide-line/60 dark:divide-line-dark/60">
            {upcoming.map((f, i) => (
              <li key={`m-${f.kind}-${f.id}-${i}`}>
                <button
                  onClick={() => navigate(f.to)}
                  className="flex w-full items-center gap-2 py-2 text-left"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: EVENT_KIND_META[f.kind].color }} />
                  <span className="w-12 shrink-0 text-[10px] font-semibold text-ink/50 dark:text-ink-dark/50">
                    {formatDate(f.date)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink/80 dark:text-ink-dark/80">{f.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Day panel: side panel on desktop, sheet on mobile */}
      {selected && isDesktop && (
        <div className="fixed right-5 top-20 bottom-5 z-40 w-80 animate-scale-in">
          <div className="card flex h-full flex-col p-4">
            <DayPanel
              date={selected}
              feed={feed}
              onAddEvent={(d) => setEventForm({ defaultDate: d })}
              onDeleteEvent={(id) =>
                setConfirm({
                  title: 'Delete event?',
                  message: 'This event will be removed from your calendar.',
                  action: () => removeItem('events', id),
                })
              }
              onClose={() => setSelected(null)}
            />
          </div>
        </div>
      )}

      <Modal
        open={!!selected && !isDesktop}
        onClose={() => setSelected(null)}
        title="Day"
        size="sm"
      >
        <DayPanel
          date={selected}
          feed={feed}
          onAddEvent={(d) => setEventForm({ defaultDate: d })}
          onDeleteEvent={(id) =>
            setConfirm({
              title: 'Delete event?',
              message: 'This event will be removed from your calendar.',
              action: () => removeItem('events', id),
            })
          }
          onClose={() => setSelected(null)}
        />
      </Modal>

      <Modal
        open={!!eventForm}
        onClose={() => setEventForm(null)}
        title={eventForm?.initial ? 'Edit event' : 'New event'}
        size="sm"
      >
        <EventForm
          initial={eventForm?.initial}
          defaultDate={eventForm?.defaultDate || selected || today}
          onSave={saveEvent}
          onCancel={() => setEventForm(null)}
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
