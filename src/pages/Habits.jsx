import React, { useMemo, useState } from 'react';
import {
  Plus, Check, Pencil, Trash2, Flame, Archive, ArchiveRestore,
  Activity, Target, Award, CalendarCheck
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { todayStr, computeStreak, fmtDate } from '../utils/format';

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#8b5cf6', '#ec4899', '#64748b', '#84cc16',
];

const EMPTY_FORM = {
  name: '', description: '', color: COLORS[3], frequency: 'daily', target_days: 7,
};

function dateRangeDays(endStr, numDays) {
  const dates = [];
  const end = new Date(endStr);
  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

function bestStreakOf(logDates) {
  if (!logDates.length) return 0;
  const sorted = [...new Set(logDates)].sort();
  let best = 1, cur = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = Math.round((curr - prev) / 86400000);
    if (diff === 1) { cur += 1; best = Math.max(best, cur); }
    else cur = 1;
  }
  return best;
}

function mondayOfWeek(dateStr) {
  const d = new Date(dateStr);
  const day = (d.getDay() + 6) % 7; // Mon = 0
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

function HabitForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    await onSubmit({
      name: form.name.trim(),
      description: form.description || null,
      color: form.color,
      frequency: form.frequency,
      target_days: Number(form.target_days) || 7,
    });
    setSaving(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Name *</label>
        <input className="input" required autoFocus value={form.name}
          onChange={set('name')} placeholder="e.g. Read 30 minutes" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={2} value={form.description}
          onChange={set('description')} placeholder="Why does this matter?" />
      </div>
      <div>
        <label className="label">Color</label>
        <div className="flex flex-wrap gap-2 mt-1">
          {COLORS.map((c) => (
            <button type="button" key={c} onClick={() => setForm((f) => ({ ...f, color: c }))}
              className={`w-8 h-8 rounded-full transition-transform ${form.color === c ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800 scale-110' : 'hover:scale-110'}`}
              style={{ backgroundColor: c }}
              aria-label={`Choose color ${c}`} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Frequency</label>
          <select className="input" value={form.frequency} onChange={set('frequency')}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>
        <div>
          <label className="label">Target days / week</label>
          <input type="number" min={1} max={7} className="input"
            value={form.target_days} onChange={set('target_days')} />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save habit'}
        </button>
      </div>
    </form>
  );
}

export default function Habits() {
  const { habits, habitLogs, add, update, remove } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  const logs = habitLogs.rows || [];
  const today = todayStr();
  const weekStart = mondayOfWeek(today);
  const last30 = dateRangeDays(today, 30);
  const last35 = dateRangeDays(today, 35);
  const monthPrefix = today.slice(0, 7);

  const habitsList = useMemo(
    () => (habits.rows || []).filter((h) => (showArchived ? true : h.is_active !== false)),
    [habits.rows, showArchived]
  );

  const logsByHabit = useMemo(() => {
    const map = new Map();
    logs.forEach((l) => {
      if (!map.has(l.habit_id)) map.set(l.habit_id, []);
      map.get(l.habit_id).push(l.logged_on);
    });
    return map;
  }, [logs]);

  const enriched = useMemo(() => habitsList.map((h) => {
    const dates = logsByHabit.get(h.id) || [];
    const dateSet = new Set(dates);
    const weekCount = last30.slice(-7).filter((d) => dateSet.has(d)).length;
    const monthCount = last30.filter((d) => dateSet.has(d)).length;
    return {
      ...h,
      dates,
      dateSet,
      loggedToday: dateSet.has(today),
      streak: computeStreak(dates),
      bestStreak: bestStreakOf(dates),
      weekCount,
      monthCount,
      rate30: Math.round((monthCount / 30) * 100),
    };
  }), [habitsList, logsByHabit, last30, today]);

  // Combined per-day count over last 30 days for the chart
  const chartData = useMemo(
    () => last30.map((d) => ({
      date: d.slice(5),
      checkins: logs.filter((l) => l.logged_on === d).length,
    })),
    [last30, logs]
  );

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (h) => {
    setEditing({
      id: h.id,
      name: h.name || '',
      description: h.description || '',
      color: h.color || COLORS[3],
      frequency: h.frequency || 'daily',
      target_days: h.target_days || 7,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    if (editing) await update(editing.id, values);
    else await add(values);
  };

  const toggleToday = async (h) => {
    const existing = logs.find((l) => l.habit_id === h.id && l.logged_on === today);
    if (existing) await remove(existing.id);
    else await add({ habit_id: h.id, logged_on: today });
  };

  const toggleArchive = (h) => update(h.id, { is_active: h.is_active === false });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const related = logs.filter((l) => l.habit_id === deleteTarget.id);
    // remove() only supports one row at a time; Promise.all them
    await remove(deleteTarget.id);
    await Promise.all(related.map((l) => remove(l.id)));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <CalendarCheck className="text-emerald-500" /> Habits
        </h1>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => setShowArchived((v) => !v)}>
            <Archive size={15} /> {showArchived ? 'Hide archived' : 'Show archived'}
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add habit
          </button>
        </div>
      </div>

      {habitsList.length === 0 ? (
        <EmptyState
          icon={Activity}
          title={showArchived ? 'No habits at all' : 'No active habits'}
          message="Build a routine by tracking small daily or weekly habits."
          action={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add habit</button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {enriched.map((h) => {
            const target = h.target_days || 7;
            const weekGoalMet = h.weekCount >= target;
            return (
              <div key={h.id}
                className={`card p-4 space-y-3 ${h.is_active === false ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: h.color || COLORS[3] }} />
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{h.name}</h3>
                      {h.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{h.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openEdit(h)} className="btn-ghost !p-1.5 rounded-md" aria-label="Edit habit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => toggleArchive(h)} className="btn-ghost !p-1.5 rounded-md" aria-label="Archive or reactivate habit">
                      {h.is_active === false ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                    </button>
                    <button onClick={() => setDeleteTarget(h)}
                      className="btn-ghost !p-1.5 rounded-md text-red-500 hover:text-red-600"
                      aria-label="Delete habit"><Trash2 size={15} /></button>
                  </div>
                </div>

                {h.is_active === false && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Archived</p>
                )}

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="flex items-center justify-center gap-0.5 text-sm font-bold">
                      <Flame size={14} className="text-orange-500" /> {h.streak}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">Streak</p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-0.5 text-sm font-bold">
                      <Award size={14} className="text-amber-500" /> {h.bestStreak}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">Best</p>
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${weekGoalMet ? 'text-emerald-500' : ''}`}>
                      {h.weekCount}/{target}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">This week</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold">{h.rate30}%</p>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400">30-day rate</p>
                  </div>
                </div>

                {h.is_active !== false && (
                  <button
                    onClick={() => toggleToday(h)}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                      h.loggedToday
                        ? 'text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                    style={h.loggedToday ? { backgroundColor: h.color || COLORS[3] } : undefined}
                  >
                    <Check size={17} /> {h.loggedToday ? 'Checked in today' : 'Check in today'}
                  </button>
                )}

                {/* Last ~5 weeks calendar grid (columns = weeks, rows = weekdays) */}
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 mb-1">Last 5 weeks</p>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }, (_, w) => {
                      const weekDates = last35.slice(w * 7, w * 7 + 7);
                      return (
                        <div key={w} className="flex flex-col gap-1">
                          {weekDates.map((d) => {
                            const filled = h.dateSet.has(d);
                            return (
                              <div key={d}
                                title={`${d}${filled ? ' — logged' : ''}`}
                                className="w-3.5 h-3.5 rounded-sm border border-slate-200 dark:border-slate-700"
                                style={filled ? { backgroundColor: h.color || COLORS[3], borderColor: 'transparent' } : undefined} />
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Target size={12} /> {h.monthCount} this month
                  </span>
                  <span>Last log: {h.dates.length ? fmtDate([...h.dates].sort().pop()) : 'never'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Combined stats chart */}
      {logs.length > 0 && (
        <div className="card p-4">
          <h3 className="font-semibold mb-3 text-sm">Check-ins — last 30 days (all habits)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ fontWeight: 600 }} />
                <Line type="monotone" dataKey="checkins" stroke="#22c55e" strokeWidth={2}
                  dot={false} activeDot={{ r: 4 }} name="Check-ins" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? 'Edit habit' : 'Add habit'}>
        <HabitForm
          initial={editing || EMPTY_FORM}
          onSubmit={handleSubmit}
          onClose={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete habit?"
        message={`"${deleteTarget?.name}" and all of its ${deleteTarget ? (logsByHabit.get(deleteTarget.id) || []).length : 0} log entries will be permanently deleted.`}
      />
    </div>
  );
}
