import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { RESOURCE_CATEGORIES } from '../../data/categories';
import { isValidURL, normalizeURL } from '../../utils/format';

const catOpts = RESOURCE_CATEGORIES.map((c) => ({ value: c.id, label: c.label }));

/** Create / edit a saved resource. */
export default function BookmarkForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ name: '', url: '', description: '', category: 'programming', tags: '', notes: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      name: initial?.name || '',
      url: initial?.url || '',
      description: initial?.description || '',
      category: initial?.category || 'programming',
      tags: (initial?.tags || []).join(', '),
      notes: initial?.notes || '',
    });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name the resource.';
    if (!form.url.trim() || !isValidURL(form.url)) e.url = 'Enter a valid URL (https://…).';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      name: form.name.trim(),
      url: normalizeURL(form.url),
      description: form.description.trim(),
      category: form.category,
      tags: form.tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 8),
      notes: form.notes.trim(),
    });
  };

  return (
    <div>
      <Field label="Name" error={errors.name}>
        <input
          className="input"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. MDN Web Docs"
          autoFocus
        />
      </Field>

      <Field label="URL" error={errors.url}>
        <input
          className="input"
          value={form.url}
          onChange={(e) => set('url', e.target.value)}
          placeholder="https://…"
          inputMode="url"
        />
      </Field>

      <Field label="Description">
        <textarea
          className="textarea min-h-[64px]"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Why is it useful?"
        />
      </Field>

      <Field label="Category">
        <Select options={catOpts} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Resource category" />
      </Field>

      <Field label="Tags" hint="Comma separated, e.g. reference, css, docs">
        <input
          className="input"
          value={form.tags}
          onChange={(e) => set('tags', e.target.value)}
          placeholder="reference, css"
        />
      </Field>

      <Field label="My notes">
        <textarea
          className="textarea min-h-[64px]"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Private reminders about this resource…"
        />
      </Field>

      <div className="mt-1 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Save resource'}
        </button>
      </div>
    </div>
  );
}
