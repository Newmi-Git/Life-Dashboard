import { useEffect, useState } from 'react';
import { Plus, X, Flag } from 'lucide-react';
import Field from '../common/Field';
import Select from '../common/Select';
import { GOAL_CATEGORIES } from '../../data/categories';
import { uid } from '../../utils/format';

const catOpts = GOAL_CATEGORIES.map((c) => ({ value: c.id, label: c.label }));
const priorityOpts = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const blank = () => ({
  title: '',
  description: '',
  category: 'general',
  priority: 'medium',
  deadline: '',
  progress: 0,
  notes: '',
  milestones: [],
});

/** Create / edit goal form used inside a modal. */
export default function GoalForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(blank());
  const [errors, setErrors] = useState({});
  const [newMilestone, setNewMilestone] = useState('');

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title || '',
        description: initial.description || '',
        category: initial.category || 'general',
        priority: initial.priority || 'medium',
        deadline: initial.deadline || '',
        progress: initial.progress || 0,
        notes: initial.notes || '',
        milestones: (initial.milestones || []).map((m) => ({ ...m })),
      });
    } else {
      setForm(blank());
    }
    setErrors({});
    setNewMilestone('');
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const addMilestone = () => {
    const t = newMilestone.trim();
    if (!t) return;
    setForm((f) => ({ ...f, milestones: [...f.milestones, { id: uid(), title: t, done: false }] }));
    setNewMilestone('');
  };

  const removeMilestone = (id) =>
    setForm((f) => ({ ...f, milestones: f.milestones.filter((m) => m.id !== id) }));

  const toggleMilestone = (id) =>
    setForm((f) => ({
      ...f,
      milestones: f.milestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m)),
    }));

  const submit = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Give your goal a name.';
    if (form.progress < 0 || form.progress > 100) e.progress = 'Progress must be 0–100.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
      deadline: form.deadline || null,
      progress: Number(form.progress),
      notes: form.notes.trim(),
      milestones: form.milestones,
    });
  };

  return (
    <div>
      <Field label="Goal" error={errors.title}>
        <input
          className="input"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Pass the AWS Cloud Practitioner exam"
          autoFocus
        />
      </Field>

      <Field label="Description">
        <textarea
          className="textarea"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="What does done look like? Why does it matter?"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Life category">
          <Select options={catOpts} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Category" />
        </Field>
        <Field label="Priority">
          <Select options={priorityOpts} value={form.priority} onChange={(v) => set('priority', v)} ariaLabel="Priority" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Deadline">
          <input
            type="date"
            className="input"
            value={form.deadline}
            onChange={(e) => set('deadline', e.target.value)}
          />
        </Field>
        <Field label="Manual progress (%)"
          hint={form.milestones.length ? 'Milestones override this value.' : undefined}
          error={errors.progress}
        >
          <input
            type="number"
            min="0"
            max="100"
            step="5"
            className="input tabular"
            value={form.progress}
            onChange={(e) => set('progress', e.target.value)}
            disabled={form.milestones.length > 0}
          />
        </Field>
      </div>

      {/* Milestones editor */}
      <Field label="Milestones">
        <div className="rounded-xl border border-line bg-field p-2 dark:border-line-dark dark:bg-field-dark">
          {form.milestones.length === 0 && (
            <p className="px-1.5 pb-1.5 pt-0.5 text-xs text-ink/40 dark:text-ink-dark/40">
              Break the goal into checkpoints — progress is then calculated automatically.
            </p>
          )}
          <ul className="space-y-1">
            {form.milestones.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-hover dark:hover:bg-hover-dark"
              >
                <Flag size={12} className="shrink-0 text-sage-500" />
                <span className="min-w-0 flex-1 truncate text-xs text-ink/80 dark:text-ink-dark/80">
                  {m.title}
                </span>
                <button
                  type="button"
                  onClick={() => removeMilestone(m.id)}
                  className="btn-icon h-6 w-6 hover:text-rust-600 dark:hover:text-rust-300"
                  aria-label={`Remove ${m.title}`}
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex items-center gap-2">
            <input
              className="input py-2 text-xs"
              value={newMilestone}
              onChange={(e) => setNewMilestone(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addMilestone();
                }
              }}
              placeholder="Add a milestone…"
            />
            <button type="button" className="btn-secondary btn-sm shrink-0" onClick={addMilestone}>
              <Plus size={13} />
              Add
            </button>
          </div>
        </div>
      </Field>

      <Field label="Notes">
        <textarea
          className="textarea min-h-[64px]"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Reminders to yourself…"
        />
      </Field>

      <div className="mt-2 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Create goal'}
        </button>
      </div>
    </div>
  );
}
