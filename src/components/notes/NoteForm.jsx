import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { NOTE_CATEGORIES } from '../../data/categories';

const catOpts = NOTE_CATEGORIES.map((c) => ({ value: c.id, label: c.label }));

/** Create / edit a note. */
export default function NoteForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ title: '', content: '', category: 'thought', pinned: false });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      title: initial?.title || '',
      content: initial?.content || '',
      category: initial?.category || 'thought',
      pinned: !!initial?.pinned,
    });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.content.trim()) e.content = 'The note needs some content.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      title: form.title.trim() || form.content.trim().split('\n')[0].slice(0, 40),
      content: form.content.trim(),
      category: form.category,
      pinned: form.pinned,
    });
  };

  return (
    <div>
      <Field label="Title" hint="Optional — the first line is used if left empty">
        <input
          className="input"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. App idea"
          autoFocus
        />
      </Field>

      <Field label="Note" error={errors.content}>
        <textarea
          className="textarea min-h-[140px]"
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
          placeholder="Thoughts, ideas, plans, reflections…"
        />
      </Field>

      <div className="grid grid-cols-2 items-end gap-3">
        <Field label="Category">
          <Select options={catOpts} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Note category" />
        </Field>
        <label className="mb-4 flex cursor-pointer select-none items-center gap-2.5 rounded-xl border border-line px-3.5 py-3 dark:border-line-dark">
          <input
            type="checkbox"
            checked={form.pinned}
            onChange={(e) => set('pinned', e.target.checked)}
            className="h-4 w-4 accent-sage-600"
          />
          <span className="text-sm text-ink/70 dark:text-ink-dark/70">Pin to top</span>
        </label>
      </div>

      <div className="mt-1 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Save note'}
        </button>
      </div>
    </div>
  );
}
