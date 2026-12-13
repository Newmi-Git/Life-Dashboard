import { useState } from 'react';
import { Flame, Plus } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import HabitCard from '../components/habits/HabitCard';
import HabitForm from '../components/habits/HabitForm';
import { useApp } from '../context/AppContext';
import { todayISO } from '../utils/dates';
import { habitStreak } from '../utils/habits';
import { plural } from '../utils/format';

export default function Habits() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const today = todayISO();

  const habits = data.habits || [];
  const streaks = habits.map((h) => habitStreak(h, today));
  const avgStreak = streaks.length ? Math.round(streaks.reduce((a, b) => a + b, 0) / streaks.length) : 0;
  const doneToday = habits.filter((h) => (h.checkins || {})[today]).length;

  const saveHabit = (values) => {
    if (editing) updateItem('habits', editing.id, { ...values, checkins: editing.checkins });
    else addItem('habits', { ...values, checkins: {} });
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Habits"
        subtitle={`${plural(habits.length, 'habit')} · ${doneToday} checked in today · ${avgStreak} day average streak`}
      >
        <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={15} />
          New habit
        </button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">{doneToday}/{habits.length}</p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">done today</p>
        </div>
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-honey-600 dark:text-honey-300">{avgStreak}</p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">avg streak (days)</p>
        </div>
        <div className="card px-3 py-2.5">
          <p className="tabular text-lg font-semibold text-ink dark:text-ink-dark">
            {Math.max(0, habits.length - doneToday)}
          </p>
          <p className="text-[11px] text-ink/50 dark:text-ink-dark/50">still open today</p>
        </div>
      </div>

      {habits.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Flame}
            title="No habits yet"
            description="Daily check-ins build streaks — start with one small habit."
            action={
              <button className="btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
                <Plus size={14} />
                Create your first habit
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {habits.map((h) => (
            <HabitCard
              key={h.id}
              habit={h}
              onEdit={(habit) => { setEditing(habit); setFormOpen(true); }}
              onDelete={(habit) =>
                setConfirm({
                  title: 'Delete habit?',
                  message: `“${habit.name}” and its check-in history will be removed permanently.`,
                  action: () => removeItem('habits', habit.id),
                })
              }
            />
          ))}
        </div>
      )}

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? 'Edit habit' : 'New habit'} size="sm">
        <HabitForm initial={editing} onSave={saveHabit} onCancel={() => { setFormOpen(false); setEditing(null); }} />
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
