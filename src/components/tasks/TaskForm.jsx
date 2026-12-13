import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { TASK_CATEGORIES } from '../../data/categories';

const catOpts = [{ value: 'none', label: 'No category' }, ...TASK_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))];
const priorityOpts = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];
const recurrenceOpts = [
  { value: 'none', label: 'One-off' },
  { value: 'daily', label: 'Repeats daily' },
  { value: 'weekly', label: 'Repeats weekly' },
  { value: 'monthly', label: 'Repeats monthly' },
];

/** Create / edit task form used inside a modal. */
export default function TaskForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: '',
    notes: '',
    dueDate: '',
    priority: 'medium',
    category: 'none',
    recurrence: 'none',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title || '',
        notes: initial.notes || '',
        dueDate: initial.dueDate || '',
        priority: initial.priority || 'medium',
        category: initial.category || 'none',
        recurrence: initial.recurrence || 'none',
      });
    } else {
      setForm({ title: '', notes: '', dueDate: '', priority: 'medium', category: 'none', recurrence: 'none' });
    }
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'What needs doing?';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      title: form.title.trim(),
      notes: form.notes.trim(),
      dueDate: form.dueDate || null,
      priority: form.priority,
      category: form.category === 'none' ? 'personal' : form.category,
      recurrence: form.recurrence,
    });
  };

  return (
    <div>
      <Field label="Task" error={errors.title}>
        <input
          className="input"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Book dentist appointment"
          autoFocus
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Due date">
          <input type="date" className="input" value={form.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
        </Field>
        <Field label="Priority">
          <Select options={priorityOpts} value={form.priority} onChange={(v) => set('priority', v)} ariaLabel="Priority" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <Select options={catOpts} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Category" />
        </Field>
        <Field label="Repeats">
          <Select options={recurrenceOpts} value={form.recurrence} onChange={(v) => set('recurrence', v)} ariaLabel="Recurrence" />
        </Field>
      </div>

      <Field label="Notes">
        <textarea
          className="textarea min-h-[64px]"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Optional details…"
        />
      </Field>

      <div className="mt-2 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </div>
  );
}
