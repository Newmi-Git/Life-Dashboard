import { useEffect, useState } from 'react';
import { CalendarDays, Bell, PartyPopper } from 'lucide-react';
import Field from '../common/Field';
import Select from '../common/Select';
import { EVENT_TYPES } from '../../data/categories';

const typeIcon = { event: CalendarDays, reminder: Bell, occasion: PartyPopper };

/** Create / edit custom calendar event. */
export default function EventForm({ initial, defaultDate, onSave, onCancel }) {
  const [form, setForm] = useState({ title: '', date: defaultDate, type: 'event' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      title: initial?.title || '',
      date: initial?.date || defaultDate,
      type: initial?.type || 'event',
    });
    setErrors({});
  }, [initial, defaultDate]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Name the event.';
    if (!form.date) e.date = 'Pick a date.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ title: form.title.trim(), date: form.date, type: form.type });
  };

  return (
    <div>
      <Field label="Event" error={errors.title}>
        <input
          className="input"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Mom’s birthday dinner"
          autoFocus
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Date" error={errors.date}>
          <input type="date" className="input" value={form.date} onChange={(e) => set('date', e.target.value)} />
        </Field>
        <Field label="Type">
          <Select
            options={EVENT_TYPES.map((t) => ({ value: t.id, label: t.label }))}
            value={form.type}
            onChange={(v) => set('type', v)}
            ariaLabel="Event type"
          />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {EVENT_TYPES.map((t) => {
          const Icon = typeIcon[t.id];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => set('type', t.id)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-medium transition-colors ${
                form.type === t.id
                  ? 'border-sage-500 bg-sage-500/10 text-sage-700 dark:border-sage-400/70 dark:bg-sage-400/10 dark:text-sage-300'
                  : 'border-line text-ink/60 hover:border-sage-300 dark:border-line-dark dark:text-ink-dark/60'
              }`}
            >
              <Icon size={16} style={{ color: t.color }} />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Add event'}
        </button>
      </div>
    </div>
  );
}
