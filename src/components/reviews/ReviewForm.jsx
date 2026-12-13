import { useEffect, useState } from 'react';
import Field from '../common/Field';

const SECTIONS = [
  {
    key: 'accomplishments',
    label: 'Accomplishments',
    hint: 'What went well? What are you proud of?',
    placeholder: 'Passed the First Aid course…\nRan 103km for the month…',
  },
  {
    key: 'unfinished',
    label: 'Unfinished goals',
    hint: 'What didn’t get done — and why?',
    placeholder: 'Spanish conversation practice never happened…',
  },
  {
    key: 'lessons',
    label: 'Lessons learned',
    hint: 'What did this month teach you?',
    placeholder: 'Morning workouts stick better than evening ones…',
  },
  {
    key: 'improvements',
    label: 'Areas to improve',
    hint: 'Where did you slip? What needs attention?',
    placeholder: 'Screen time after 21:30…\nGroceries budget blown twice…',
  },
  {
    key: 'priorities',
    label: 'Next month’s priorities',
    hint: 'The few things that matter most next month',
    placeholder: 'Pass AWS practice exam 1…\nEmergency fund to R20,000…',
  },
];

/** Monthly review form — five reflection sections. */
export default function ReviewForm({ month, initial, onSave, onCancel }) {
  const [form, setForm] = useState({ accomplishments: '', unfinished: '', lessons: '', improvements: '', priorities: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      accomplishments: initial?.accomplishments || '',
      unfinished: initial?.unfinished || '',
      lessons: initial?.lessons || '',
      improvements: initial?.improvements || '',
      priorities: initial?.priorities || '',
    });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    const anyContent = SECTIONS.some((s) => form[s.key].trim());
    if (!anyContent) e.accomplishments = 'Write something in at least one section.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      month,
      accomplishments: form.accomplishments.trim(),
      unfinished: form.unfinished.trim(),
      lessons: form.lessons.trim(),
      improvements: form.improvements.trim(),
      priorities: form.priorities.trim(),
    });
  };

  return (
    <div>
      {SECTIONS.map((s) => (
        <Field key={s.key} label={s.label} hint={s.hint} error={s.key === 'accomplishments' ? errors.accomplishments : ''}>
          <textarea
            className="textarea"
            value={form[s.key]}
            onChange={(e) => set(s.key, e.target.value)}
            placeholder={s.placeholder}
          />
        </Field>
      ))}
      <div className="mt-1 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Update review' : 'Save review'}
        </button>
      </div>
    </div>
  );
}
