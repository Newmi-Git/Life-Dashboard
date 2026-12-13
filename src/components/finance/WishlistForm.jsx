import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { WISHLIST_CATEGORIES } from '../../data/categories';
import { isValidURL, normalizeURL } from '../../utils/format';

const catOpts = WISHLIST_CATEGORIES.map((c) => ({ value: c.id, label: c.label }));
const priorityOpts = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];
const listOpts = [
  { value: 'payday', label: 'Payday list (next salary)' },
  { value: 'longterm', label: 'Long-term wishlist' },
];

/** Create / edit a wishlist (payday or long-term) item. */
export default function WishlistForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    price: '',
    category: 'electronics',
    priority: 'medium',
    list: 'payday',
    url: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      name: initial?.name || '',
      price: initial ? String(initial.price ?? '') : '',
      category: initial?.category || 'electronics',
      priority: initial?.priority || 'medium',
      list: initial?.list || 'payday',
      url: initial?.url || '',
      notes: initial?.notes || '',
    });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name the item.';
    const price = Number(form.price);
    if (!form.price || Number.isNaN(price) || price <= 0) e.price = 'Enter a price greater than zero.';
    if (form.url.trim() && !isValidURL(form.url)) e.url = 'That does not look like a valid URL.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      name: form.name.trim(),
      price,
      category: form.category,
      priority: form.priority,
      list: form.list,
      url: form.url.trim() ? normalizeURL(form.url) : '',
      notes: form.notes.trim(),
    });
  };

  return (
    <div>
      <Field label="Item" error={errors.name}>
        <input
          className="input"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. Sony WH-1000XM5 headphones"
          autoFocus
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Price (ZAR)" error={errors.price}>
          <input
            className="input tabular"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            placeholder="4499"
          />
        </Field>
        <Field label="Priority">
          <Select options={priorityOpts} value={form.priority} onChange={(v) => set('priority', v)} ariaLabel="Priority" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="List">
          <Select options={listOpts} value={form.list} onChange={(v) => set('list', v)} ariaLabel="List" />
        </Field>
        <Field label="Category">
          <Select options={catOpts} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Category" />
        </Field>
      </div>

      <Field label="Link (optional)" error={errors.url}>
        <input
          className="input"
          value={form.url}
          onChange={(e) => set('url', e.target.value)}
          placeholder="https://www.takealot.com/…"
          inputMode="url"
        />
      </Field>

      <Field label="Notes (optional)">
        <textarea
          className="textarea min-h-[64px]"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Wait for a sale? Colour? Size?"
        />
      </Field>

      <div className="mt-1 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Add to list'}
        </button>
      </div>
    </div>
  );
}
