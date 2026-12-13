import { useEffect, useState } from 'react';
import Field from '../common/Field';
import { formatZAR } from '../../utils/format';

/** Create / edit a savings goal (name, target, current, deadline, notes). */
export default function SavingsGoalForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ name: '', targetAmount: '', currentAmount: '', deadline: '', notes: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      name: initial?.name || '',
      targetAmount: initial ? String(initial.targetAmount ?? '') : '',
      currentAmount: initial ? String(initial.currentAmount ?? '') : '',
      deadline: initial?.deadline || '',
      notes: initial?.notes || '',
    });
    setErrors({});
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name the goal.';
    const target = Number(form.targetAmount);
    if (!form.targetAmount || Number.isNaN(target) || target <= 0) e.targetAmount = 'Target must be greater than zero.';
    const current = Number(form.currentAmount || 0);
    if (Number.isNaN(current) || current < 0) e.currentAmount = 'Current saved cannot be negative.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      name: form.name.trim(),
      targetAmount: target,
      currentAmount: current,
      deadline: form.deadline || null,
      notes: form.notes.trim(),
    });
  };

  return (
    <div>
      <Field label="Savings goal" error={errors.name}>
        <input
          className="input"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. Emergency fund"
          autoFocus
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Target (ZAR)" error={errors.targetAmount}>
          <input
            className="input tabular"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.targetAmount}
            onChange={(e) => set('targetAmount', e.target.value)}
            placeholder="45000"
          />
        </Field>
        <Field label="Already saved (ZAR)" error={errors.currentAmount}>
          <input
            className="input tabular"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.currentAmount}
            onChange={(e) => set('currentAmount', e.target.value)}
            placeholder="0"
          />
        </Field>
      </div>
      <Field label="Target date (optional)">
        <input type="date" className="input" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
      </Field>
      <Field label="Notes">
        <textarea
          className="textarea min-h-[64px]"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="How will you reach it?"
        />
      </Field>
      <div className="mt-1 flex items-center justify-end gap-2">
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

/** Small modal body: add funds to a savings goal. */
export function DepositForm({ goal, onSave, onCancel }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    const v = Number(amount);
    if (!amount || Number.isNaN(v) || v <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    onSave(v);
  };

  return (
    <div>
      <p className="mb-3 text-sm text-ink/60 dark:text-ink-dark/60">
        {goal.name} — saved so far: <span className="tabular font-semibold text-ink dark:text-ink-dark">{formatZAR(goal.currentAmount)}</span> of {formatZAR(goal.targetAmount)}
      </p>
      <Field label="Add to savings (ZAR)" error={error}>
        <input
          className="input tabular"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="2500"
          autoFocus
        />
      </Field>
      <div className="flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          Add funds
        </button>
      </div>
    </div>
  );
}
