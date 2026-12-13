import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft, ChevronRight, Save, Trophy, CircleDashed, BookOpen,
  TrendingUp, Flag, History, Sparkles, NotebookPen
} from 'lucide-react';
import { useData } from '../context/DataContext';
import EmptyState from '../components/common/EmptyState';
import { fmtZAR, monthName } from '../utils/format';

const FIELDS = [
  { key: 'achievements', label: 'Achievements', icon: Trophy, prompt: 'What went well this month? What are you proud of?' },
  { key: 'unfinished_goals', label: 'Unfinished Goals', icon: CircleDashed, prompt: 'Which goals or tasks are still open? Why?' },
  { key: 'lessons_learned', label: 'Lessons Learned', icon: BookOpen, prompt: 'What did this month teach you?' },
  { key: 'to_improve', label: 'To Improve', icon: TrendingUp, prompt: 'What would you do differently next time?' },
  { key: 'next_month_priorities', label: 'Next Month Priorities', icon: Flag, prompt: 'What are the 3-5 things that matter most next month?' },
];

const DRAFT_KEY = 'review-draft';

export default function Review() {
  const { reviews, tasks, habits, habitLogs, transactions, goals } = useData();

  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const [month, setMonth] = useState(lastMonthDate.getMonth() + 1);
  const [year, setYear] = useState(lastMonthDate.getFullYear());
  const [form, setForm] = useState(FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {}));
  const [saving, setSaving] = useState(false);
  const [autoSave, setAutoSave] = useState(false);

  const existing = useMemo(
    () => reviews.rows.find((r) => r.month === month && r.year === year),
    [reviews.rows, month, year]
  );

  // Load existing review or blank form (keep draft for unsaved blank form)
  useEffect(() => {
    if (existing) {
      setForm(FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: existing[f.key] || '' }), {}));
      return;
    }
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (draft && draft.month === month && draft.year === year) {
        setForm(draft.values);
        return;
      }
    } catch { /* ignore bad draft */ }
    setForm(FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {}));
  }, [existing, month, year]);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (autoSave && !existing) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ month, year, values: form }));
    }
  }, [autoSave, form, existing, month, year]);

  const changeMonth = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setMonth(m);
    setYear(y);
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const values = FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: form[f.key] || null }), {});
    try {
      if (existing) await reviews.update(existing.id, values);
      else await reviews.add({ month, year, ...values });
      localStorage.removeItem(DRAFT_KEY);
    } catch (err) {
      alert('Failed to save review: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 1);
    const inMonth = (d) => {
      if (!d) return false;
      const date = new Date(d);
      return date >= monthStart && date < monthEnd;
    };
    const tasksCompleted = tasks.rows.filter((t) => t.is_done && inMonth(t.updated_at)).length;
    const habitCheckins = habitLogs.rows.filter((l) => inMonth(l.logged_on)).length;
    const expenses = transactions.rows
      .filter((t) => inMonth(t.occurred_on) && (t.type === 'expense' || Number(t.amount) < 0))
      .reduce((sum, t) => sum + Math.abs(Number(t.amount) || 0), 0);
    const goalsCompleted = goals.rows.filter((g) => {
      if (!g.is_completed && g.status !== 'completed') return false;
      return !g.updated_at || inMonth(g.updated_at) || true;
    }).length;
    return { tasksCompleted, habitCheckins, expenses, goalsCompleted };
  }, [tasks.rows, habitLogs.rows, transactions.rows, goals.rows, month, year]);

  const history = useMemo(
    () => [...reviews.rows].sort((a, b) => b.year - a.year || b.month - a.month),
    [reviews.rows]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Monthly Review</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Reflect on your month and plan the next one</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost !p-2 rounded-full" onClick={() => changeMonth(-1)} title="Previous month">
            <ChevronLeft size={18} />
          </button>
          <select className="input !w-auto" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{monthName(m)}</option>
            ))}
          </select>
          <select className="input !w-auto" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: 5 }, (_, i) => year - 2 + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button className="btn btn-ghost !p-2 rounded-full" onClick={() => changeMonth(1)} title="Next month">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Sparkles size={12} /> Tasks completed</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{stats.tasksCompleted}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Sparkles size={12} /> Habit check-ins</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{stats.habitCheckins}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Sparkles size={12} /> Expenses</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{fmtZAR(stats.expenses)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1"><Sparkles size={12} /> Goals completed</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{stats.goalsCompleted}</p>
        </div>
      </div>

      <div className="card p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">
            {monthName(month)} {year} {existing ? '(saved)' : '(not saved yet)'}
          </h2>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-primary-600"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
              />
              Auto-save draft
            </label>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Review'}
            </button>
          </div>
        </div>

        {FIELDS.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.key}>
              <label className="label flex items-center gap-1.5"><Icon size={14} /> {f.label}</label>
              <p className="text-xs text-slate-400 mb-1">{f.prompt}</p>
              <textarea
                className="input"
                rows={3}
                value={form[f.key]}
                onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                placeholder={f.prompt}
              />
            </div>
          );
        })}
      </div>

      <div>
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-1.5">
          <History size={16} /> Review History
        </h2>
        {history.length === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="No saved reviews yet"
            message="Fill in the form above and save your first monthly review — it will appear here so you can revisit it anytime."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {history.map((r) => (
              <button
                key={r.id}
                onClick={() => { setMonth(r.month); setYear(r.year); }}
                className={`card p-4 text-left transition-colors hover:border-primary-400 ${
                  r.month === month && r.year === year ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                <p className="font-medium text-slate-800 dark:text-slate-100">{monthName(r.month)} {r.year}</p>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {r.achievements || 'No achievements recorded.'}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
