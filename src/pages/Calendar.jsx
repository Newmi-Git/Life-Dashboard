import React, { useMemo, useState, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Plus, Pencil, Trash2, CalendarDays, Clock
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import { fmtDate, todayStr, monthName, daysUntil } from '../utils/format';

const KINDS = ['deadline', 'task', 'important_date', 'milestone', 'reminder'];

const KIND_STYLES = {
  deadline: {
    dot: 'bg-red-500',
    chip: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    bar: 'bg-red-500',
  },
  task: {
    dot: 'bg-blue-500',
    chip: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    bar: 'bg-blue-500',
  },
  important_date: {
    dot: 'bg-purple-500',
    chip: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    bar: 'bg-purple-500',
  },
  milestone: {
    dot: 'bg-amber-500',
    chip: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    bar: 'bg-amber-500',
  },
  reminder: {
    dot: 'bg-slate-400',
    chip: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
    bar: 'bg-slate-400',
  },
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* --------------------------- items for a given day --------------------------- */

function useDayItems(rows) {
  return useMemo(() => {
    const byDate = {};
    const push = (date, item) => {
      if (!date) return;
      (byDate[date] = byDate[date] || []).push(item);
    };

    (rows.events || []).forEach((e) => {
      push(e.event_date, {
        id: `event-${e.id}`, kind: 'event', type: e.kind || 'reminder',
        title: e.title, time: e.event_time, raw: e,
      });
    });
    (rows.tasks || []).forEach((t) => {
      push(t.due_date, {
        id: `task-${t.id}`, kind: 'task_due', type: 'task',
        title: t.title, done: !!t.is_done, raw: t,
      });
    });
    (rows.goals || []).forEach((g) => {
      push(g.target_date, {
        id: `goal-${g.id}`, kind: 'goal', type: 'milestone',
        title: g.title, done: g.status === 'completed', raw: g,
      });
    });
    (rows.projects || []).forEach((p) => {
      push(p.due_date, {
        id: `project-${p.id}`, kind: 'project', type: 'deadline',
        title: p.name, done: p.status === 'completed' || p.status === 'archived', raw: p,
      });
    });

    return byDate;
  }, [rows.events, rows.tasks, rows.goals, rows.projects]);
}

/* --------------------------------- Event modal ------------------------------- */

function EventModal({ open, onClose, initial, defaultDate, onSubmit }) {
  const [form, setForm] = useState({ title: '', description: '', event_date: todayStr(), event_time: '', kind: 'reminder', reminder_days: '' });

  useEffect(() => {
    if (open) {
      setForm(initial
        ? {
            title: initial.title, description: initial.description || '',
            event_date: initial.event_date, event_time: initial.event_time || '',
            kind: initial.kind || 'reminder', reminder_days: initial.reminder_days ?? '',
          }
        : { title: '', description: '', event_date: defaultDate || todayStr(), event_time: '', kind: 'reminder', reminder_days: '' });
    }
  }, [open, initial, defaultDate]);

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.event_date) return;
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || null,
      event_date: form.event_date,
      event_time: form.event_time || null,
      kind: form.kind,
      reminder_days: form.reminder_days === '' ? null : Number(form.reminder_days),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit event' : 'Add event'}>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="label">Title *</label>
          <input className="input" required value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Project deadline" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input" rows={2} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Date *</label>
            <input className="input" type="date" required value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
          </div>
          <div>
            <label className="label">Time</label>
            <input className="input" type="time" value={form.event_time}
              onChange={(e) => setForm({ ...form, event_time: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Kind</label>
            <select className="input capitalize" value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              {KINDS.map((k) => <option key={k} value={k} className="capitalize">{k.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Reminder (days before)</label>
            <input className="input" type="number" min="0" value={form.reminder_days}
              onChange={(e) => setForm({ ...form, reminder_days: e.target.value })} placeholder="0" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary">{initial ? 'Save changes' : 'Add event'}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------- Day detail modal ---------------------------- */

function DayDetail({ date, items, onClose, onAddEvent, onEditEvent, onDeleteEvent, onToggleTask }) {
  if (!date) return null;
  return (
    <Modal open={!!date} onClose={onClose} title={fmtDate(date)} wide>
      <div className="space-y-4">
        <button className="btn-primary w-full" onClick={() => onAddEvent(date)}>
          <Plus size={16} /> Add event on this day
        </button>

        {(!items || items.length === 0) ? (
          <EmptyState icon={CalendarDays} title="Nothing scheduled" message="No events, tasks, goal milestones or project deadlines on this day." />
        ) : (
          <ul className="space-y-2">
            {items.map((item) => {
              const style = KIND_STYLES[item.type] || KIND_STYLES.reminder;
              const isEvent = item.kind === 'event';
              return (
                <li key={item.id} className={`rounded-lg border-l-4 bg-slate-50 dark:bg-slate-700/50 p-3 ${style.bar}`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    {item.kind === 'task_due' && (
                      <input type="checkbox" checked={!!item.done} onChange={() => onToggleTask(item.raw)}
                        className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                    )}
                    <span className={`text-sm font-medium ${item.done ? 'line-through text-slate-400' : ''}`}>{item.title}</span>
                    <Badge color={item.type}>{item.type.replace('_', ' ')}</Badge>
                    {item.time && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <Clock size={12} /> {item.time}
                      </span>
                    )}
                    {isEvent && (
                      <span className="ml-auto flex items-center gap-1">
                        <button className="btn-ghost !p-1.5 rounded-full" onClick={() => onEditEvent(item.raw)} aria-label="Edit"><Pencil size={14} /></button>
                        <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => onDeleteEvent(item.raw)} aria-label="Delete"><Trash2 size={14} /></button>
                      </span>
                    )}
                  </div>
                  {item.raw?.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.raw.description}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}

/* ------------------------------- Upcoming panel ------------------------------ */

function UpcomingPanel({ dayItems, onDayClick }) {
  const upcoming = useMemo(() => {
    const today = todayStr();
    const flat = [];
    Object.entries(dayItems).forEach(([date, items]) => {
      if (date >= today && date <= new Date(new Date(today).getTime() + 14 * 86400000).toISOString().slice(0, 10)) {
        items.forEach((item) => flat.push({ ...item, date }));
      }
    });
    return flat.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  }, [dayItems]);

  return (
    <div className="card p-4">
      <h2 className="font-semibold text-sm mb-3">Next 14 days</h2>
      {upcoming.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">Nothing coming up in the next two weeks.</p>
      ) : (
        <ul className="space-y-2 max-h-96 overflow-y-auto">
          {upcoming.map((item) => {
            const style = KIND_STYLES[item.type] || KIND_STYLES.reminder;
            const days = daysUntil(item.date);
            return (
              <li key={item.id}>
                <button onClick={() => onDayClick(item.date)}
                  className="w-full text-left flex items-center gap-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 px-2 py-1.5 transition">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${style.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm truncate ${item.done ? 'line-through text-slate-400' : ''}`}>{item.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{fmtDate(item.date)}{item.time ? ` · ${item.time}` : ''}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${style.chip}`}>
                    {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------------------------------- Calendar page --------------------------- */

export default function CalendarPage() {
  const { rows, update, add, remove } = useData();
  const dayItems = useDayItems(rows);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [view, setView] = useState('month'); // 'month' | 'week'
  const [selectedDay, setSelectedDay] = useState(null);
  const [eventModal, setEventModal] = useState({ open: false, initial: null, defaultDate: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const shiftMonth = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setMonth(m);
    setYear(y);
  };

  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth() + 1);
  };

  /* month grid: weeks starting Monday */
  const monthCells = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const cells = [];
    const start = new Date(year, month - 1, 1 - startOffset);
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      cells.push(d.toISOString().slice(0, 10));
    }
    return cells;
  }, [year, month]);

  /* week view: 7 days around today, or week of the navigated month */
  const weekCells = useMemo(() => {
    const base = new Date(year, month - 1, 1);
    const offset = (base.getDay() + 6) % 7;
    const start = new Date(year, month - 1, 1 - offset);
    const cells = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      cells.push(d.toISOString().slice(0, 10));
    }
    return cells;
  }, [year, month]);

  const handleToggleTask = (task) => {
    update(task.id, { is_done: !task.is_done });
  };

  const submitEvent = (values) => {
    if (eventModal.initial) update(eventModal.initial.id, values);
    else add('events', values);
  };

  const headerLabel = `${monthName(month)} ${year}`;

  const DayCellDots = ({ date }) => {
    const items = dayItems[date] || [];
    const types = [...new Set(items.map((i) => i.type))];
    return (
      <div className="flex items-center justify-center gap-1 mt-1">
        {types.slice(0, 4).map((t) => (
          <span key={t} className={`h-1.5 w-1.5 rounded-full ${(KIND_STYLES[t] || KIND_STYLES.reminder).dot}`} />
        ))}
        {items.length > 4 && <span className="text-[9px] text-slate-400">+{items.length - 4}</span>}
      </div>
    );
  };

  const DayEntries = ({ date }) => {
    const items = dayItems[date] || [];
    return (
      <div className="mt-1 space-y-0.5">
        {items.slice(0, 4).map((item) => {
          const style = KIND_STYLES[item.type] || KIND_STYLES.reminder;
          return (
            <div key={item.id} className={`text-[10px] leading-tight truncate rounded px-1 py-0.5 ${style.chip}`}>
              {item.done ? <s>{item.title}</s> : item.title}
            </div>
          );
        })}
        {items.length > 4 && <div className="text-[10px] text-slate-400 px-1">+{items.length - 4} more</div>}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold">Calendar</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden">
            {['month', 'week'].map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 text-sm font-medium capitalize ${view === v ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                {v}
              </button>
            ))}
          </div>
          <button className="btn-ghost !p-2 rounded-full" onClick={() => (view === 'month' ? shiftMonth(-1) : setMonth(month - 1))} aria-label="Previous">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium min-w-[9rem] text-center">{headerLabel}</span>
          <button className="btn-ghost !p-2 rounded-full" onClick={() => (view === 'month' ? shiftMonth(1) : setMonth(month + 1))} aria-label="Next">
            <ChevronRight size={18} />
          </button>
          <button className="btn-ghost text-xs" onClick={goToday}>Today</button>
          <button className="btn-primary" onClick={() => setEventModal({ open: true, initial: null, defaultDate: todayStr() })}>
            <Plus size={16} /> Event
          </button>
        </div>
      </div>

      {/* legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        {KINDS.map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5 capitalize text-slate-500 dark:text-slate-400">
            <span className={`h-2 w-2 rounded-full ${KIND_STYLES[k].dot}`} />{k.replace('_', ' ')}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_20rem] gap-4">
        <div className="card p-2 sm:p-4">
          {view === 'month' ? (
            <>
              <div className="grid grid-cols-7 mb-1">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="text-center text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 py-1">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                {monthCells.map((date) => {
                  const items = dayItems[date] || [];
                  const isToday = date === todayStr();
                  const inMonth = Number(date.slice(5, 7)) === month;
                  return (
                    <button key={date} onClick={() => setSelectedDay(date)}
                      className={`min-h-[3rem] sm:min-h-[5.5rem] rounded-md sm:rounded-lg p-1 text-left border transition
                        ${inMonth ? 'bg-slate-50 dark:bg-slate-700/40 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700' : 'bg-transparent border-transparent opacity-40 hover:opacity-70'}
                        ${isToday ? 'ring-2 ring-primary-500 border-primary-500' : ''}`}>
                      <span className={`text-[10px] sm:text-xs font-medium ${isToday ? 'text-primary-600 dark:text-primary-400' : ''}`}>{Number(date.slice(8, 10))}</span>
                      {/* mobile: dots only */}
                      <span className="sm:hidden"><DayCellDots date={date} /></span>
                      {/* desktop: small entries */}
                      <span className="hidden sm:block"><DayEntries date={date} /></span>
                      {items.length > 0 && <span className="sr-only">{items.length} items</span>}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-7 gap-1 mb-1">
                {weekCells.map((date) => (
                  <div key={date} className={`text-center text-[10px] sm:text-xs font-medium py-1 ${date === todayStr() ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {WEEKDAYS[(new Date(date).getDay() + 6) % 7]} {Number(date.slice(8, 10))}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-7 gap-1">
                {weekCells.map((date) => {
                  const items = dayItems[date] || [];
                  const isToday = date === todayStr();
                  return (
                    <div key={date} className={`rounded-lg p-2 min-h-[6rem] ${isToday ? 'bg-primary-50 dark:bg-primary-900/20 ring-1 ring-primary-500' : 'bg-slate-50 dark:bg-slate-700/40'}`}>
                      <button onClick={() => setSelectedDay(date)} className="text-xs font-medium hover:underline">
                        {fmtDate(date).replace(/,.*/, '')}
                      </button>
                      <div className="mt-1 space-y-1">
                        {items.length === 0 ? (
                          <p className="text-[10px] text-slate-400">—</p>
                        ) : (
                          items.map((item) => {
                            const style = KIND_STYLES[item.type] || KIND_STYLES.reminder;
                            return (
                              <div key={item.id} className={`text-[10px] leading-tight truncate rounded px-1 py-0.5 ${style.chip}`}>
                                {item.done ? <s>{item.title}</s> : item.title}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <UpcomingPanel dayItems={dayItems} onDayClick={(d) => setSelectedDay(d)} />
        </div>
      </div>

      {/* day detail modal */}
      {selectedDay && (
        <DayDetail date={selectedDay} items={dayItems[selectedDay] || []}
          onClose={() => setSelectedDay(null)}
          onAddEvent={(d) => { setEventModal({ open: true, initial: null, defaultDate: d }); }}
          onEditEvent={(e) => setEventModal({ open: true, initial: e, defaultDate: e.event_date })}
          onDeleteEvent={(e) => setDeleteTarget(e)}
          onToggleTask={handleToggleTask}
        />
      )}

      <EventModal open={eventModal.open} onClose={() => setEventModal({ open: false, initial: null, defaultDate: null })}
        initial={eventModal.initial} defaultDate={eventModal.defaultDate}
        onSubmit={submitEvent} />

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        message={`Delete the event "${deleteTarget?.title}"?`}
        onConfirm={() => remove(deleteTarget.id)} />
    </div>
  );
}
