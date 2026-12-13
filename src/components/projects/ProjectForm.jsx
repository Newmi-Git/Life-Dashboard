import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import Field from '../common/Field';
import Select from '../common/Select';
import { PROJECT_STATUSES } from '../../data/categories';
import { uid, isValidURL, normalizeURL } from '../../utils/format';

const statusOpts = PROJECT_STATUSES.map((s) => ({ value: s.id, label: s.label }));
const priorityOpts = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

/** Create / edit project basics; tasks, milestones & links managed on the card. */
export default function ProjectForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'active',
    priority: 'medium',
    startDate: '',
    deadline: '',
    notes: '',
    links: [],
  });
  const [newLink, setNewLink] = useState({ label: '', url: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      name: initial?.name || '',
      description: initial?.description || '',
      status: initial?.status || 'active',
      priority: initial?.priority || 'medium',
      startDate: initial?.startDate || '',
      deadline: initial?.deadline || '',
      notes: initial?.notes || '',
      links: (initial?.links || []).map((l) => ({ ...l })),
    });
    setErrors({});
    setNewLink({ label: '', url: '' });
  }, [initial]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const addLink = () => {
    const url = newLink.url.trim();
    if (!url || !isValidURL(url)) {
      setErrors((e) => ({ ...e, link: 'Enter a valid URL (https://…).' }));
      return;
    }
    setErrors((e) => ({ ...e, link: '' }));
    setForm((f) => ({ ...f, links: [...f.links, { id: uid(), label: newLink.label.trim() || url.replace(/^https?:\/\//, '').slice(0, 30), url: normalizeURL(url) }] }));
    setNewLink({ label: '', url: '' });
  };

  const removeLink = (id) => setForm((f) => ({ ...f, links: f.links.filter((l) => l.id !== id) }));

  const submit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name the project.';
    if (form.deadline && form.startDate && form.deadline < form.startDate) {
      e.deadline = 'Deadline cannot be before the start date.';
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      startDate: form.startDate || null,
      deadline: form.deadline || null,
      notes: form.notes.trim(),
      links: form.links,
    });
  };

  return (
    <div>
      <Field label="Project name" error={errors.name}>
        <input
          className="input"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="e.g. Personal website redesign"
          autoFocus
        />
      </Field>

      <Field label="Description">
        <textarea
          className="textarea min-h-[64px]"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="What is this project about?"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Status">
          <Select options={statusOpts} value={form.status} onChange={(v) => set('status', v)} ariaLabel="Project status" />
        </Field>
        <Field label="Priority">
          <Select options={priorityOpts} value={form.priority} onChange={(v) => set('priority', v)} ariaLabel="Priority" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Start date">
          <input type="date" className="input" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
        </Field>
        <Field label="Deadline" error={errors.deadline}>
          <input type="date" className="input" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
        </Field>
      </div>

      <Field label="Notes">
        <textarea
          className="textarea min-h-[64px]"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Approach, reminders, reviewers…"
        />
      </Field>

      <Field label="Links" error={errors.link}>
        <div className="rounded-xl border border-line bg-field p-2 dark:border-line-dark dark:bg-field-dark">
          {form.links.length === 0 && (
            <p className="px-1.5 pb-1 pt-0.5 text-xs text-ink/40 dark:text-ink-dark/40">
              Repos, mockups, briefs — anything related.
            </p>
          )}
          <ul className="space-y-1">
            {form.links.map((l) => (
              <li key={l.id} className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-hover dark:hover:bg-hover-dark">
                <span className="min-w-0 flex-1 truncate text-xs text-sage-700 dark:text-sage-300">{l.label}</span>
                <button
                  type="button"
                  onClick={() => removeLink(l.id)}
                  className="btn-icon h-6 w-6 hover:text-rust-600 dark:hover:text-rust-300"
                  aria-label={`Remove link ${l.label}`}
                >
                  <Trash2 size={11} />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1 grid grid-cols-[7rem_1fr_auto] items-center gap-2">
            <input
              className="input py-2 text-xs"
              value={newLink.label}
              onChange={(e) => setNewLink((s) => ({ ...s, label: e.target.value }))}
              placeholder="Label"
            />
            <input
              className="input py-2 text-xs"
              value={newLink.url}
              onChange={(e) => setNewLink((s) => ({ ...s, url: e.target.value }))}
              placeholder="https://…"
              inputMode="url"
            />
            <button type="button" className="btn-secondary btn-sm" onClick={addLink}>
              Add
            </button>
          </div>
        </div>
      </Field>

      <div className="mt-2 flex items-center justify-end gap-2">
        <button className="btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary btn-sm" onClick={submit}>
          {initial ? 'Save changes' : 'Create project'}
        </button>
      </div>
    </div>
  );
}
