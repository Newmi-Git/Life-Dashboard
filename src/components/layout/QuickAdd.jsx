import { useEffect, useState } from 'react';
import { ListTodo, StickyNote, Target, Bookmark, ShoppingBag, Receipt, CalendarDays } from 'lucide-react';
import Modal from '../common/Modal';
import Field from '../common/Field';
import Select from '../common/Select';
import { useApp } from '../../context/AppContext';
import { todayISO } from '../../utils/dates';
import { isValidURL, normalizeURL } from '../../utils/format';
import {
  TASK_CATEGORIES,
  GOAL_CATEGORIES,
  RESOURCE_CATEGORIES,
  WISHLIST_CATEGORIES,
  EXPENSE_CATEGORIES,
  NOTE_CATEGORIES,
} from '../../data/categories';

const TYPES = [
  { id: 'task', label: 'Task', icon: ListTodo },
  { id: 'note', label: 'Note', icon: StickyNote },
  { id: 'goal', label: 'Goal', icon: Target },
  { id: 'bookmark', label: 'Bookmark', icon: Bookmark },
  { id: 'wishlist', label: 'Wishlist', icon: ShoppingBag },
  { id: 'expense', label: 'Expense', icon: Receipt },
  { id: 'event', label: 'Event', icon: CalendarDays },
];

const opts = (arr) => arr.map((c) => ({ value: c.id, label: c.label }));
const PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const emptyForms = {
  task: { title: '', dueDate: todayISO(), priority: 'medium', category: 'personal' },
  note: { title: '', content: '', category: 'thought' },
  goal: { title: '', category: 'general', deadline: '', priority: 'medium' },
  bookmark: { name: '', url: '', category: 'programming' },
  wishlist: { name: '', price: '', priority: 'medium', list: 'payday', category: 'electronics' },
  expense: { description: '', amount: '', category: 'groceries', date: todayISO() },
  event: { title: '', date: todayISO(), type: 'event' },
};

/** Quick-add modal opened from the top bar (desktop) or the FAB (mobile). */
export default function QuickAdd() {
  const { addItem } = useApp();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('task');
  const [form, setForm] = useState(emptyForms.task);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handler = () => {
      setType('task');
      setForm(emptyForms.task);
      setErrors({});
      setOpen(true);
    };
    window.addEventListener('lifeplanner:quickadd', handler);
    return () => window.removeEventListener('lifeplanner:quickadd', handler);
  }, []);

  const switchType = (id) => {
    setType(id);
    setForm(emptyForms[id]);
    setErrors({});
  };

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (type === 'task' || type === 'goal' || type === 'event') {
      if (!form.title.trim()) e.title = 'Give it a short name.';
    }
    if (type === 'note') {
      if (!form.content.trim()) e.content = 'Write the note first.';
    }
    if (type === 'bookmark') {
      if (!form.name.trim()) e.name = 'Name the resource.';
      if (!form.url.trim() || !isValidURL(form.url)) e.url = 'Enter a valid URL.';
    }
    if (type === 'wishlist') {
      if (!form.name.trim()) e.name = 'Name the item.';
      if (!form.price || Number(form.price) <= 0 || Number.isNaN(Number(form.price)))
        e.price = 'Enter a price greater than zero.';
    }
    if (type === 'expense') {
      if (!form.description.trim()) e.description = 'What was it?';
      if (!form.amount || Number(form.amount) <= 0 || Number.isNaN(Number(form.amount)))
        e.amount = 'Enter an amount greater than zero.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const clean = (s) => String(s || '').trim();

    if (type === 'task') {
      addItem('tasks', {
        title: clean(form.title),
        notes: '',
        dueDate: form.dueDate || todayISO(),
        priority: form.priority,
        category: form.category,
        recurrence: 'none',
        completed: false,
        completedAt: null,
      });
    } else if (type === 'note') {
      addItem('notes', {
        title: clean(form.title) || clean(form.content).slice(0, 40),
        content: clean(form.content),
        category: form.category,
        pinned: false,
      });
    } else if (type === 'goal') {
      addItem('goals', {
        title: clean(form.title),
        description: '',
        category: form.category,
        priority: form.priority,
        deadline: form.deadline || null,
        progress: 0,
        status: 'active',
        notes: '',
        milestones: [],
      });
    } else if (type === 'bookmark') {
      addItem('bookmarks', {
        name: clean(form.name),
        url: normalizeURL(form.url),
        description: '',
        category: form.category,
        tags: [],
        notes: '',
      });
    } else if (type === 'wishlist') {
      addItem('wishlist', {
        name: clean(form.name),
        price: Number(form.price),
        category: form.category,
        priority: form.priority,
        list: form.list,
        purchased: false,
        purchasedAt: null,
        url: '',
        notes: '',
      });
    } else if (type === 'expense') {
      addItem('expenses', {
        description: clean(form.description),
        amount: Number(form.amount),
        category: form.category,
        date: form.date || todayISO(),
      });
    } else if (type === 'event') {
      addItem('events', {
        title: clean(form.title),
        date: form.date || todayISO(),
        type: form.type,
      });
    }
    setOpen(false);
  };

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Quick add"
      subtitle="Capture it now, organise it later"
      footer={
        <>
          <button className="btn-secondary btn-sm" onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button className="btn-primary btn-sm" onClick={submit}>
            Add {type}
          </button>
        </>
      }
    >
      <div className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => switchType(t.id)}
            className={`chip shrink-0 ${type === t.id ? 'chip-active' : ''}`}
          >
            <t.icon size={13} />
            {t.label}
          </button>
        ))}
      </div>

      {type === 'task' && (
        <>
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
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => set('dueDate', e.target.value)}
              />
            </Field>
            <Field label="Priority">
              <Select
                options={PRIORITIES}
                value={form.priority}
                onChange={(v) => set('priority', v)}
                ariaLabel="Priority"
              />
            </Field>
          </div>
          <Field label="Category">
            <Select
              options={opts(TASK_CATEGORIES)}
              value={form.category}
              onChange={(v) => set('category', v)}
              ariaLabel="Category"
            />
          </Field>
        </>
      )}

      {type === 'note' && (
        <>
          <Field label="Title (optional)">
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
              className="textarea"
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              placeholder="Thoughts, ideas, things to research…"
            />
          </Field>
          <Field label="Category">
            <Select
              options={opts(NOTE_CATEGORIES)}
              value={form.category}
              onChange={(v) => set('category', v)}
              ariaLabel="Note category"
            />
          </Field>
        </>
      )}

      {type === 'goal' && (
        <>
          <Field label="Goal" error={errors.title}>
            <input
              className="input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="e.g. Run a sub-55 10km"
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Deadline (optional)">
              <input
                type="date"
                className="input"
                value={form.deadline}
                onChange={(e) => set('deadline', e.target.value)}
              />
            </Field>
            <Field label="Priority">
              <Select
                options={PRIORITIES}
                value={form.priority}
                onChange={(v) => set('priority', v)}
                ariaLabel="Priority"
              />
            </Field>
          </div>
          <Field label="Life category">
            <Select
              options={opts(GOAL_CATEGORIES)}
              value={form.category}
              onChange={(v) => set('category', v)}
              ariaLabel="Goal category"
            />
          </Field>
        </>
      )}

      {type === 'bookmark' && (
        <>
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
          <Field label="Category">
            <Select
              options={opts(RESOURCE_CATEGORIES)}
              value={form.category}
              onChange={(v) => set('category', v)}
              ariaLabel="Resource category"
            />
          </Field>
        </>
      )}

      {type === 'wishlist' && (
        <>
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
              <Select
                options={PRIORITIES}
                value={form.priority}
                onChange={(v) => set('priority', v)}
                ariaLabel="Priority"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="List">
              <Select
                options={[
                  { value: 'payday', label: 'Payday list' },
                  { value: 'longterm', label: 'Long-term wishlist' },
                ]}
                value={form.list}
                onChange={(v) => set('list', v)}
                ariaLabel="Wishlist"
              />
            </Field>
            <Field label="Category">
              <Select
                options={opts(WISHLIST_CATEGORIES)}
                value={form.category}
                onChange={(v) => set('category', v)}
                ariaLabel="Item category"
              />
            </Field>
          </div>
        </>
      )}

      {type === 'expense' && (
        <>
          <Field label="What was it for?" error={errors.description}>
            <input
              className="input"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="e.g. Weekly groceries"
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
                placeholder="184.50"
              />
            </Field>
            <Field label="Date">
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
              />
            </Field>
          </div>
          <Field label="Category">
            <Select
              options={opts(EXPENSE_CATEGORIES)}
              value={form.category}
              onChange={(v) => set('category', v)}
              ariaLabel="Expense category"
            />
          </Field>
        </>
      )}

      {type === 'event' && (
        <>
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
            <Field label="Date">
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
              />
            </Field>
            <Field label="Type">
              <Select
                options={[
                  { value: 'event', label: 'Event' },
                  { value: 'reminder', label: 'Reminder' },
                  { value: 'occasion', label: 'Occasion' },
                ]}
                value={form.type}
                onChange={(v) => set('type', v)}
                ariaLabel="Event type"
              />
            </Field>
          </div>
        </>
      )}
    </Modal>
  );
}
