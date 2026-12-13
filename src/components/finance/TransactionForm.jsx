import { useEffect, useState } from 'react';
import Field from '../common/Field';
import Select from '../common/Select';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../data/categories';
import { todayISO } from '../../utils/dates';
import { formatZAR } from '../../utils/format';

/** Add income or expense transaction. */
export default function TransactionForm({ type, initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    description: '',
    amount: '',
    category: type === 'income' ? 'salary' : 'groceries',
    date: todayISO(),
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial) {
      setForm({
        description: initial.description || initial.source || '',
        amount: String(initial.amount ?? ''),
        category: initial.category || (type === 'income' ? 'salary' : 'groceries'),
        date: initial.date || todayISO(),
      });
    } else {
      setForm({ description: '', amount: '', category: type === 'income' ? 'salary' : 'groceries', date: todayISO() });
    }
    setErrors({});
  }, [initial, type]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const catOpts = cats.map((c) => ({ value: c.id, label: c.label }));

  const submit = () => {
    const e = {};
    if (!form.description.trim()) e.description = 'Describe it in a word or two.';
    const amount = Number(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0) e.amount = 'Enter an amount greater than zero.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const payload = {
      [type === 'income' ? 'source' : 'description']: form.description.trim(),
      amount,
      category: form.category,
      date: form.date || todayISO(),
    };
    onSave(payload);
  };

  return (
    <div>
      <Field
        label={type === 'income' ? 'Income source' : 'What was it for?'}
        error={errors.description}
      >
        <input
          className="input"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder={type === 'income' ? 'e.g. Net salary' : 'e.g. Weekly groceries'}
          autoFocus
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Amount (ZAR)" error={errors.amount}>
          <input
            className="input tabular"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            placeholder="1850.00"
          />
        </Field>
        <Field label="Date">
          <input type="date" className="input" value={form.date} onChange={(e) => set('date', e.target.value)} />
        </Field>
      </div>

      <Field label="Category">
        <Select options={catOpts} value={form.category} onChange={(v) => set('category', v)} ariaLabel="Category" />
      </Field>

      {form.amount && !errors.amount && (
        <p className="mb-3 text-xs text-ink/45 dark:text-ink-dark/45">
          This will record <span className="tabular font-semibold text-ink/80 dark:text-ink-dark/80">{formatZAR(Number(form.amount))}</span> as {type}.
        </p>
      )}

      <div className="mt-1 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          Save {type}
        </button>
      </div>
    </div>
  );
}
