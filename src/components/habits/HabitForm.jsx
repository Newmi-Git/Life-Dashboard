import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { HABIT_ICONS } from '../../data/categories';

/** Create / edit habit form. */
export default function HabitForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ name: '', icon: 'book', target: '7' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      name: initial?.name || '',
      icon: initial?.icon || 'book',
      target: String(initial?.target ?? 7),
    });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name the habit.';
    const target = Number(form.target);
    if (!Number.isInteger(target) || target < 1 || target > 7) e.target = 'Weekly target must be 1–7 days.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ name: form.name.trim(), icon: form.icon, target });
  };

  return (
    <div>
      <Field label="Habit" error={errors.name}>
        <input
          className="input"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. Read 30 minutes"
          autoFocus
        />
      </Field>

      <Field label="Icon">
        <div className="grid grid-cols-5 gap-1.5">
          {HABIT_ICONS.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => set('icon', h.id)}
              title={h.label}
              aria-label={h.label}
              className={`flex h-11 items-center justify-center rounded-xl border transition-colors ${
                form.icon === h.id
                  ? 'border-sage-500 bg-sage-500/10 text-sage-700 dark:border-sage-400/70 dark:bg-sage-400/10 dark:text-sage-300'
                  : 'border-line text-ink/50 hover:border-sage-300 dark:border-line-dark dark:text-ink-dark/50'
              }`}
            >
              <h.icon size={18} />
            </button>
          ))}
        </div>
      </Field>

      <Field label="Weekly target (days)" error={errors.target} hint="What counts as a good week?">
        <Select
          options={[1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: `${n} day${n > 1 ? 's' : ''} a week` }))}
          value={form.target}
          onChange={(v) => set('target', v)}
          ariaLabel="Weekly target"
        />
      </Field>

      <div className="mt-2 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Add habit'}
        </button>
      </div>
    </div>
  );
}
