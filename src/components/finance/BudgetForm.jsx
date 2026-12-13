import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { EXPENSE_CATEGORIES } from '../../data/categories';

/** Create / edit a monthly category budget. */
export default function BudgetForm({ initial, existingCategories, onSave, onCancel }) {
  const [form, setForm] = useState({ category: '', amount: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ category: initial?.category || '', amount: initial ? String(initial.amount ?? '') : '' });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const options = [
    ...EXPENSE_CATEGORIES.filter((c) => !existingCategories.includes(c.id) || c.id === initial?.category).map(
      (c) => ({ value: c.id, label: c.label })
    ),
  ];

  const submit = () => {
    const e = {};
    if (!form.category) e.category = 'Pick a category.';
    const amount = Number(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0) e.amount = 'Enter a limit greater than zero.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ category: form.category, amount });
  };

  return (
    <div>
      <Field label="Category" error={errors.category}>
        <Select options={options} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Budget category" />
      </Field>
      <Field label="Monthly limit (ZAR)" error={errors.amount}>
        <input
          className="input tabular"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={form.amount}
          onChange={(e) => set('amount', e.target.value)}
          placeholder="3000"
          autoFocus
        />
      </Field>
      <div className="mt-1 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save budget' : 'Add budget'}
        </button>
      </div>
    </div>
  );
}
