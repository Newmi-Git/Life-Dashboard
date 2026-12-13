import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  Wallet, ArrowUpRight, ArrowDownRight, Plus, Pencil, Trash2, Search,
  ChevronLeft, ChevronRight, PiggyBank, ShoppingBasket, Star, Link as LinkIcon,
  TrendingUp, Calendar as CalendarIcon, ArrowRightCircle
} from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useData } from '../context/DataContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import ProgressBar from '../components/common/ProgressBar';
import { fmtZAR, fmtDate, monthName, todayStr, daysUntil } from '../utils/format';

const EXPENSE_CATEGORIES = ['housing', 'groceries', 'transport', 'utilities', 'entertainment', 'health', 'education', 'other'];
const INCOME_CATEGORIES = ['salary', 'freelance', 'other'];
const PRIORITIES = ['essential', 'high', 'medium', 'low'];
const PIE_COLORS = ['#0ea5e9', '#f97316', '#8b5cf6', '#10b981', '#ef4444', '#eab308', '#06b6d4', '#64748b'];

const TABS = ['Overview', 'Transactions', 'Budgets', 'Savings', 'Payday', 'Wishlist'];

/* ---------------------------------- helpers ---------------------------------- */

const inMonth = (dateStr, year, month) => {
  if (!dateStr) return false;
  const [y, m] = dateStr.split('-').map(Number);
  return y === year && m === month;
};

const StatCard = ({ icon: Icon, label, value, tone = 'text-slate-700 dark:text-slate-100' }) => (
  <div className="card p-4 flex items-center gap-3">
    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
      <Icon size={20} className="text-primary-600 dark:text-primary-400" />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`text-lg font-semibold truncate ${tone}`}>{value}</p>
    </div>
  </div>
);

/* ------------------------------- Transactions ------------------------------- */

function TransactionModal({ open, onClose, initial, onSubmit }) {
  const isIncome = initial?.type === 'income';
  const [form, setForm] = useState({ type: 'expense', amount: '', category: 'groceries', description: '', occurred_on: todayStr() });

  useEffect(() => {
    if (open) {
      setForm(initial
        ? { type: initial.type, amount: initial.amount, category: initial.category, description: initial.description || '', occurred_on: initial.occurred_on }
        : { type: 'expense', amount: '', category: 'groceries', description: '', occurred_on: todayStr() });
    }
  }, [open, initial]);

  const cats = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const submit = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;
    onSubmit({
      type: form.type,
      amount: Number(form.amount),
      category: form.category,
      description: form.description.trim(),
      occurred_on: form.occurred_on || todayStr(),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit transaction' : 'Add transaction'}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {['expense', 'income'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((f) => ({ ...f, type: t, category: t === 'income' ? 'salary' : 'groceries' }))}
              className={`btn capitalize ${form.type === t ? (t === 'income' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-red-600 text-white hover:bg-red-700') : 'btn-ghost'}`}
            >
              {t === 'income' ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
              {t}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Amount *</label>
            <input className="input" type="number" step="0.01" min="0" required
              value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {cats.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Date</label>
          <input className="input" type="date" value={form.occurred_on}
            onChange={(e) => setForm({ ...form, occurred_on: e.target.value })} required />
        </div>
        <div>
          <label className="label">Description</label>
          <input className="input" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional note" />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary">{initial ? 'Save changes' : 'Add transaction'}</button>
        </div>
      </form>
    </Modal>
  );
}

function TransactionsTab({ year, month }) {
  const { rows, add, update, remove } = useData();
  const transactions = rows.transactions || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const monthTx = useMemo(
    () => transactions.filter((t) => inMonth(t.occurred_on, year, month)),
    [transactions, year, month]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthTx
      .filter((t) => (catFilter === 'all' ? true : t.category === catFilter))
      .filter((t) => (!q || (t.description || '').toLowerCase().includes(q) || t.category.toLowerCase().includes(q)))
      .sort((a, b) => (b.occurred_on || '').localeCompare(a.occurred_on || ''));
  }, [monthTx, search, catFilter]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      (map[t.occurred_on] = map[t.occurred_on] || []).push(t);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-44" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="all">All categories</option>
          {[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => (
            <option key={c} value={c} className="capitalize">{c}</option>
          ))}
        </select>
        <button className="btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus size={16} /> Add
        </button>
      </div>

      {grouped.length === 0 ? (
        <EmptyState icon={Wallet} title="No transactions" message={`Nothing logged for ${monthName(month)} ${year} yet. Add your first transaction.`}
          action={<button className="btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={16} /> Add transaction</button>} />
      ) : (
        grouped.map(([date, items]) => {
          const dayNet = items.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
          return (
            <div key={date} className="card">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{fmtDate(date)}</span>
                <span className={`text-xs font-medium ${dayNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {dayNet >= 0 ? '+' : ''}{fmtZAR(dayNet)}
                </span>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                {items.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
                    <div className={`p-1.5 rounded-full ${t.type === 'income' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'}`}>
                      {t.type === 'income' ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.description || <span className="capitalize">{t.category}</span>}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{t.category}</p>
                    </div>
                    <span className={`text-sm font-semibold whitespace-nowrap ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                      {t.type === 'income' ? '+' : '-'}{fmtZAR(t.amount)}
                    </span>
                    <button className="btn-ghost !p-1.5 rounded-full" onClick={() => { setEditing(t); setModalOpen(true); }} aria-label="Edit">
                      <Pencil size={14} />
                    </button>
                    <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => setDeleteTarget(t)} aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)}
        initial={editing}
        onSubmit={(values) => (editing ? update(editing.id, values) : add('transactions', values))} />
      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        message={`Delete ${deleteTarget?.description || deleteTarget?.category || 'this transaction'} (${fmtZAR(deleteTarget?.amount)})?`}
        onConfirm={() => remove(deleteTarget.id)} />
    </div>
  );
}

/* --------------------------------- Budgets ---------------------------------- */

function BudgetsTab({ year, month }) {
  const { rows, add, update, remove } = useData();
  const budgets = rows.budgets || [];
  const transactions = rows.transactions || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ category: 'groceries', monthly_limit: '' });

  const monthBudgets = budgets.filter((b) => b.year === year && b.month === month);
  const spentByCat = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.type === 'expense' && inMonth(t.occurred_on, year, month)) {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      }
    });
    return map;
  }, [transactions, year, month]);

  const openAdd = () => {
    setEditing(null);
    setForm({ category: 'groceries', monthly_limit: '' });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({ category: b.category, monthly_limit: b.monthly_limit });
    setModalOpen(true);
  };

  const submit = (e) => {
    e.preventDefault();
    const limit = Number(form.monthly_limit);
    if (!limit || limit <= 0) return;
    const existing = budgets.find(
      (b) => b.category === form.category && b.month === month && b.year === year
    );
    if (existing) {
      update(existing.id, { category: form.category, monthly_limit: limit, month, year });
    } else {
      add('budgets', { category: form.category, monthly_limit: limit, month, year });
    }
    setModalOpen(false);
  };

  const totalLimit = monthBudgets.reduce((s, b) => s + Number(b.monthly_limit), 0);
  const totalSpent = monthBudgets.reduce((s, b) => s + (spentByCat[b.category] || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Budgets for <span className="font-medium">{monthName(month)} {year}</span>
        </p>
        <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Set budget</button>
      </div>

      {monthBudgets.length > 0 && (
        <div className="card p-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-500 dark:text-slate-400">Total budgeted</span>
            <span className="font-semibold">{fmtZAR(totalSpent)} / {fmtZAR(totalLimit)}</span>
          </div>
          <ProgressBar value={totalLimit ? (totalSpent / totalLimit) * 100 : 0}
            color={totalSpent > totalLimit ? 'bg-red-500' : 'bg-primary-500'} />
        </div>
      )}

      {monthBudgets.length === 0 ? (
        <EmptyState icon={TrendingUp} title="No budgets set"
          message={`Set monthly spending limits per category for ${monthName(month)} ${year}.`}
          action={<button className="btn-primary" onClick={openAdd}><Plus size={16} /> Set budget</button>} />
      ) : (
        <div className="space-y-3">
          {monthBudgets
            .slice()
            .sort((a, b) => a.category.localeCompare(b.category))
            .map((b) => {
              const spent = spentByCat[b.category] || 0;
              const pct = Number(b.monthly_limit) ? (spent / Number(b.monthly_limit)) * 100 : 0;
              const over = spent > Number(b.monthly_limit);
              return (
                <div key={b.id} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium capitalize">{b.category}</span>
                    <div className="flex items-center gap-1">
                      <button className="btn-ghost !p-1.5 rounded-full" onClick={() => openEdit(b)} aria-label="Edit"><Pencil size={14} /></button>
                      <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => setDeleteTarget(b)} aria-label="Delete"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={over ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-500 dark:text-slate-400'}>
                      {fmtZAR(spent)} spent {over && '(over budget)'}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">Limit {fmtZAR(b.monthly_limit)}</span>
                  </div>
                  <ProgressBar value={pct} showLabel={false} color={over ? 'bg-red-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'} />
                </div>
              );
            })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit budget' : 'Set budget'}>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">Category</label>
            <select className="input capitalize" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Monthly limit (ZAR) *</label>
            <input className="input" type="number" step="0.01" min="0" required
              value={form.monthly_limit} onChange={(e) => setForm({ ...form, monthly_limit: e.target.value })} placeholder="0.00" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Applies to {monthName(month)} {year}. If a budget already exists for this category and month, it will be updated.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Save changes' : 'Set budget'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        message={`Remove the ${deleteTarget?.category || ''} budget for ${monthName(month)} ${year}?`}
        onConfirm={() => remove(deleteTarget.id)} />
    </div>
  );
}

/* --------------------------------- Savings ---------------------------------- */

function SavingsTab() {
  const { rows, add, update, remove } = useData();
  const goals = rows.savingsGoals || [];
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [amounts, setAmounts] = useState({});
  const [form, setForm] = useState({ name: '', target_amount: '', saved_amount: '', target_date: '' });

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', target_amount: '', saved_amount: '', target_date: '' });
    setModalOpen(true);
  };
  const openEdit = (g) => {
    setEditing(g);
    setForm({ name: g.name, target_amount: g.target_amount, saved_amount: g.saved_amount, target_date: g.target_date || '' });
    setModalOpen(true);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !Number(form.target_amount)) return;
    const values = {
      name: form.name.trim(),
      target_amount: Number(form.target_amount),
      saved_amount: Number(form.saved_amount) || 0,
      target_date: form.target_date || null,
    };
    editing ? update(editing.id, values) : add('savingsGoals', values);
    setModalOpen(false);
  };

  const adjust = (g, sign) => {
    const delta = Number(amounts[g.id]) || 0;
    if (delta <= 0) return;
    update(g.id, { saved_amount: Math.max(0, Number(g.saved_amount) + sign * delta) });
    setAmounts((a) => ({ ...a, [g.id]: '' }));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-primary" onClick={openAdd}><Plus size={16} /> New goal</button>
      </div>

      {goals.length === 0 ? (
        <EmptyState icon={PiggyBank} title="No savings goals" message="Create a goal to start tracking your savings progress."
          action={<button className="btn-primary" onClick={openAdd}><Plus size={16} /> New goal</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map((g) => {
            const target = Number(g.target_amount) || 0;
            const saved = Number(g.saved_amount) || 0;
            const pct = target ? (saved / target) * 100 : 0;
            const days = daysUntil(g.target_date);
            return (
              <div key={g.id} className="card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{g.name}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button className="btn-ghost !p-1.5 rounded-full" onClick={() => openEdit(g)} aria-label="Edit"><Pencil size={14} /></button>
                    <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => setDeleteTarget(g)} aria-label="Delete"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-primary-600 dark:text-primary-400">{fmtZAR(saved)}</span>
                  <span className="text-slate-500 dark:text-slate-400">of {fmtZAR(target)}</span>
                </div>
                <ProgressBar value={pct} color={pct >= 100 ? 'bg-emerald-500' : 'bg-primary-500'} />
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{pct >= 100 ? 'Goal reached!' : `${Math.round(pct)}% saved`}</span>
                  {g.target_date && (
                    <span className={days !== null && days < 0 ? 'text-red-500' : ''}>
                      {days !== null && days < 0 ? `Target date passed (${fmtDate(g.target_date)})` : `${days} day${days === 1 ? '' : 's'} left (${fmtDate(g.target_date)})`}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input className="input !py-1.5" type="number" step="0.01" min="0" placeholder="Amount"
                    value={amounts[g.id] || ''} onChange={(e) => setAmounts((a) => ({ ...a, [g.id]: e.target.value }))} />
                  <button className="btn bg-emerald-600 text-white hover:bg-emerald-700 shrink-0 !px-3"
                    onClick={() => adjust(g, 1)} title="Add to savings"><Plus size={14} /></button>
                  <button className="btn bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 shrink-0 !px-3"
                    onClick={() => adjust(g, -1)} title="Withdraw">−</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit goal' : 'New savings goal'}>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">Name *</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Emergency fund" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Target amount (ZAR) *</label>
              <input className="input" type="number" step="0.01" min="0" required
                value={form.target_amount} onChange={(e) => setForm({ ...form, target_amount: e.target.value })} />
            </div>
            <div>
              <label className="label">Already saved</label>
              <input className="input" type="number" step="0.01" min="0"
                value={form.saved_amount} onChange={(e) => setForm({ ...form, saved_amount: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Target date</label>
            <input className="input" type="date" value={form.target_date} onChange={(e) => setForm({ ...form, target_date: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Save changes' : 'Create goal'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        message={`Delete the "${deleteTarget?.name}" savings goal?`}
        onConfirm={() => remove(deleteTarget.id)} />
    </div>
  );
}

/* ---------------------------------- Payday ---------------------------------- */

function PaydayTab({ year, month, monthlyIncome }) {
  const { rows, add, update, remove } = useData();
  const items = rows.paydayItems || [];
  const wishlist = rows.wishlist || [];
  const [tab, setTab] = useState('list'); // 'list' | 'wishlist'
  const [modalOpen, setModalOpen] = useState(false);
  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editingWish, setEditingWish] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteWish, setDeleteWish] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: 'other', priority: 'medium', url: '', notes: '', payday_month: month, payday_year: year });
  const [wishForm, setWishForm] = useState({ name: '', estimated_price: '', url: '', notes: '' });

  const monthItems = items.filter((i) => i.payday_month === month && i.payday_year === year);
  const unbought = monthItems.filter((i) => !i.is_bought);
  const unboughtTotal = unbought.reduce((s, i) => s + Number(i.price), 0);
  const boughtTotal = monthItems.filter((i) => i.is_bought).reduce((s, i) => s + Number(i.price), 0);
  const income = Number(monthlyIncome) || 0;
  const affordable = income > 0 ? unboughtTotal <= income : null;

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', price: '', category: 'other', priority: 'medium', url: '', notes: '', payday_month: month, payday_year: year });
    setModalOpen(true);
  };
  const openEdit = (i) => {
    setEditing(i);
    setForm({ name: i.name, price: i.price, category: i.category || 'other', priority: i.priority || 'medium', url: i.url || '', notes: i.notes || '', payday_month: i.payday_month, payday_year: i.payday_year });
    setModalOpen(true);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const values = {
      name: form.name.trim(),
      price: Number(form.price) || 0,
      category: form.category,
      priority: form.priority,
      url: form.url.trim() || null,
      notes: form.notes.trim() || null,
      payday_month: Number(form.payday_month),
      payday_year: Number(form.payday_year),
    };
    editing ? update(editing.id, values) : add('paydayItems', values);
    setModalOpen(false);
  };

  const toggleBought = (i) => update(i.id, { is_bought: !i.is_bought, bought_at: !i.is_bought ? todayStr() : null });

  const moveBoughtNextMonth = () => {
    const nm = month === 12 ? 1 : month + 1;
    const ny = month === 12 ? year + 1 : year;
    monthItems.filter((i) => i.is_bought).forEach((i) => update(i.id, { payday_month: nm, payday_year: ny }));
  };

  const submitWish = (e) => {
    e.preventDefault();
    if (!wishForm.name.trim()) return;
    const values = {
      name: wishForm.name.trim(),
      estimated_price: Number(wishForm.estimated_price) || 0,
      url: wishForm.url.trim() || null,
      notes: wishForm.notes.trim() || null,
    };
    editingWish ? update(editingWish.id, values) : add('wishlist', values);
    setWishModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* sub-tab switch */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
        {[['list', 'Shopping list'], ['wishlist', 'Wishlist']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition ${tab === key ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'list' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="card p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Un-bought total ({monthName(month)})</p>
              <p className={`text-lg font-semibold ${affordable === false ? 'text-red-600 dark:text-red-400' : ''}`}>{fmtZAR(unboughtTotal)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                vs income {fmtZAR(income)} {affordable !== null && (affordable ? '· fits budget' : '· over budget')}
              </p>
              {income > 0 && (
                <div className="mt-2">
                  <ProgressBar value={income ? (unboughtTotal / income) * 100 : 0} showLabel={false}
                    color={affordable === false ? 'bg-red-500' : 'bg-emerald-500'} />
                </div>
              )}
            </div>
            <div className="card p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Bought total</p>
              <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">{fmtZAR(boughtTotal)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{monthItems.length - unbought.length} of {monthItems.length} items bought</p>
            </div>
            <div className="card p-4 flex flex-col justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">Remaining after unbought</p>
              <p className={`text-lg font-semibold ${income - unboughtTotal < 0 ? 'text-red-600 dark:text-red-400' : ''}`}>{fmtZAR(income - unboughtTotal)}</p>
              {monthItems.some((i) => i.is_bought) && (
                <button className="btn-ghost !px-2 !py-1 text-xs mt-2 self-start" onClick={moveBoughtNextMonth}>
                  <ArrowRightCircle size={14} /> Move bought to next month
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add item</button>
          </div>

          {monthItems.length === 0 ? (
            <EmptyState icon={ShoppingBasket} title="Empty shopping list"
              message={`No payday items for ${monthName(month)} ${year}. Add things you plan to buy this payday.`}
              action={<button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add item</button>} />
          ) : (
            <div className="space-y-2">
              {monthItems
                .slice()
                .sort((a, b) => (a.is_bought - b.is_bought) || PRIORITIES.indexOf(a.priority || 'medium') - PRIORITIES.indexOf(b.priority || 'medium'))
                .map((i) => (
                  <div key={i.id} className={`card p-3 flex items-center gap-3 ${i.is_bought ? 'opacity-60' : ''}`}>
                    <input type="checkbox" checked={!!i.is_bought} onChange={() => toggleBought(i)}
                      className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm font-medium ${i.is_bought ? 'line-through' : ''}`}>{i.name}</span>
                        <Badge color={i.priority || 'low'}>{i.priority || 'low'}</Badge>
                        {i.category && <span className="text-xs text-slate-400 capitalize">{i.category}</span>}
                      </div>
                      {i.notes && <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{i.notes}</p>}
                    </div>
                    <span className="text-sm font-semibold whitespace-nowrap">{fmtZAR(i.price)}</span>
                    {i.url && (
                      <a href={i.url} target="_blank" rel="noreferrer" className="btn-ghost !p-1.5 rounded-full" title="Open link">
                        <LinkIcon size={14} />
                      </a>
                    )}
                    <button className="btn-ghost !p-1.5 rounded-full" onClick={() => openEdit(i)} aria-label="Edit"><Pencil size={14} /></button>
                    <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => setDeleteTarget(i)} aria-label="Delete"><Trash2 size={14} /></button>
                  </div>
                ))}
            </div>
          )}

          <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit item' : 'Add payday item'} wide>
            <form onSubmit={submit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label">Name *</label>
                  <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Price (ZAR)</label>
                  <input className="input" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select className="input capitalize" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select className="input capitalize" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    {PRIORITIES.map((p) => <option key={p} value={p} className="capitalize">{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Payday month</label>
                  <div className="flex gap-2">
                    <select className="input" value={form.payday_month} onChange={(e) => setForm({ ...form, payday_month: Number(e.target.value) })}>
                      {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                        <option key={m} value={m}>{monthName(m)}</option>
                      ))}
                    </select>
                    <select className="input" value={form.payday_year} onChange={(e) => setForm({ ...form, payday_year: Number(e.target.value) })}>
                      {[year - 1, year, year + 1].map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">URL</label>
                  <input className="input" type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
                </div>
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Save changes' : 'Add item'}</button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
            message={`Delete "${deleteTarget?.name}" from the shopping list?`}
            onConfirm={() => remove(deleteTarget.id)} />
        </>
      ) : (
        <>
          <div className="flex justify-end">
            <button className="btn-primary" onClick={() => { setEditingWish(null); setWishForm({ name: '', estimated_price: '', url: '', notes: '' }); setWishModalOpen(true); }}>
              <Plus size={16} /> Add wish
            </button>
          </div>

          {wishlist.length === 0 ? (
            <EmptyState icon={Star} title="Wishlist is empty" message="Save items you'd love to have for later."
              action={<button className="btn-primary" onClick={() => setWishModalOpen(true)}><Plus size={16} /> Add wish</button>} />
          ) : (
            <div className="space-y-2">
              {wishlist.map((w) => (
                <div key={w.id} className="card p-3 flex items-center gap-3">
                  <Star size={16} className="text-amber-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{w.name}</p>
                    {w.notes && <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{w.notes}</p>}
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap">{fmtZAR(w.estimated_price)}</span>
                  {w.url && (
                    <a href={w.url} target="_blank" rel="noreferrer" className="btn-ghost !p-1.5 rounded-full" title="Open link"><LinkIcon size={14} /></a>
                  )}
                  <button className="btn-ghost !p-1.5 rounded-full"
                    onClick={() => { setEditingWish(w); setWishForm({ name: w.name, estimated_price: w.estimated_price, url: w.url || '', notes: w.notes || '' }); setWishModalOpen(true); }}
                    aria-label="Edit"><Pencil size={14} /></button>
                  <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => setDeleteWish(w)} aria-label="Delete"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          )}

          <Modal open={wishModalOpen} onClose={() => setWishModalOpen(false)} title={editingWish ? 'Edit wish' : 'Add to wishlist'}>
            <form onSubmit={submitWish} className="space-y-3">
              <div>
                <label className="label">Name *</label>
                <input className="input" required value={wishForm.name} onChange={(e) => setWishForm({ ...wishForm, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Estimated price (ZAR)</label>
                <input className="input" type="number" step="0.01" min="0" value={wishForm.estimated_price}
                  onChange={(e) => setWishForm({ ...wishForm, estimated_price: e.target.value })} />
              </div>
              <div>
                <label className="label">URL</label>
                <input className="input" type="url" value={wishForm.url} onChange={(e) => setWishForm({ ...wishForm, url: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea className="input" rows={2} value={wishForm.notes} onChange={(e) => setWishForm({ ...wishForm, notes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-ghost" onClick={() => setWishModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editingWish ? 'Save changes' : 'Add wish'}</button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog open={!!deleteWish} onClose={() => setDeleteWish(null)}
            message={`Remove "${deleteWish?.name}" from your wishlist?`}
            onConfirm={() => remove(deleteWish.id)} />
        </>
      )}
    </div>
  );
}

/* --------------------------------- Overview --------------------------------- */

function OverviewTab({ year, month, monthlyIncome }) {
  const { rows } = useData();
  const transactions = rows.transactions || [];
  const budgets = (rows.budgets || []).filter((b) => b.year === year && b.month === month);

  const monthTx = transactions.filter((t) => inMonth(t.occurred_on, year, month));
  const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expenses = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const net = income - expenses;

  const byCategory = useMemo(() => {
    const map = {};
    monthTx.filter((t) => t.type === 'expense').forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthTx]);

  const barData = [
    { name: 'Income', amount: income },
    { name: 'Expenses', amount: expenses },
  ];

  const spentByCat = useMemo(() => {
    const map = {};
    monthTx.filter((t) => t.type === 'expense').forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return map;
  }, [monthTx]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard icon={ArrowDownRight} label={`Income · ${monthName(month)}`} value={fmtZAR(income)} tone="text-emerald-600 dark:text-emerald-400" />
        <StatCard icon={ArrowUpRight} label={`Expenses · ${monthName(month)}`} value={fmtZAR(expenses)} tone="text-red-600 dark:text-red-400" />
        <StatCard icon={Wallet} label="Net" value={fmtZAR(net)}
          tone={net >= 0 ? 'text-slate-700 dark:text-slate-100' : 'text-red-600 dark:text-red-400'} />
      </div>

      {monthlyIncome ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">Configured monthly income: {fmtZAR(monthlyIncome)}</p>
      ) : null}

      {byCategory.length === 0 && monthTx.length === 0 ? (
        <EmptyState icon={Wallet} title="No data for this month"
          message={`Log income and expenses to see an overview of ${monthName(month)} ${year}.`} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-4">
            <h3 className="font-semibold mb-3 text-sm">Expenses by category</h3>
            {byCategory.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">No expenses recorded this month.</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                      {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmtZAR(v)} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12, textTransform: 'capitalize' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="card p-4">
            <h3 className="font-semibold mb-3 text-sm">Income vs expenses</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `R${Number(v).toLocaleString()}`} width={70} />
                  <Tooltip formatter={(v) => fmtZAR(v)} />
                  <Bar dataKey="amount" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {budgets.length > 0 && (
        <div className="card p-4">
          <h3 className="font-semibold mb-3 text-sm">Budget progress · {monthName(month)}</h3>
          <div className="space-y-3">
            {budgets
              .slice()
              .sort((a, b) => a.category.localeCompare(b.category))
              .map((b) => {
                const spent = spentByCat[b.category] || 0;
                const pct = Number(b.monthly_limit) ? (spent / Number(b.monthly_limit)) * 100 : 0;
                const over = spent > Number(b.monthly_limit);
                return (
                  <div key={b.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="capitalize font-medium">{b.category}</span>
                      <span className={over ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-500 dark:text-slate-400'}>
                        {fmtZAR(spent)} / {fmtZAR(b.monthly_limit)}
                      </span>
                    </div>
                    <ProgressBar value={pct} showLabel={false} color={over ? 'bg-red-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'} />
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Wishlist (tab) ------------------------------ */

function WishlistTab() {
  const { rows, add, update, remove } = useData();
  const wishlist = rows.wishlist || [];
  const [modalOpen, setWishModalOpen] = useState(false);
  const [editingWish, setEditingWish] = useState(null);
  const [deleteWish, setDeleteWish] = useState(null);
  const [wishForm, setWishForm] = useState({ name: '', estimated_price: '', url: '', notes: '' });

  const openAdd = () => {
    setEditingWish(null);
    setWishForm({ name: '', estimated_price: '', url: '', notes: '' });
    setWishModalOpen(true);
  };
  const openEdit = (w) => {
    setEditingWish(w);
    setWishForm({ name: w.name, estimated_price: w.estimated_price, url: w.url || '', notes: w.notes || '' });
    setWishModalOpen(true);
  };

  const submitWish = (e) => {
    e.preventDefault();
    if (!wishForm.name.trim()) return;
    const values = {
      name: wishForm.name.trim(),
      estimated_price: Number(wishForm.estimated_price) || 0,
      url: wishForm.url.trim() || null,
      notes: wishForm.notes.trim() || null,
    };
    editingWish ? update(editingWish.id, values) : add('wishlist', values);
    setWishModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add wish</button>
      </div>

      {wishlist.length === 0 ? (
        <EmptyState icon={Star} title="Wishlist is empty" message="Save items you'd love to have for later."
          action={<button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add wish</button>} />
      ) : (
        <div className="space-y-2">
          {wishlist.map((w) => (
            <div key={w.id} className="card p-3 flex items-center gap-3">
              <Star size={16} className="text-amber-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{w.name}</p>
                {w.notes && <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{w.notes}</p>}
              </div>
              <span className="text-sm font-semibold whitespace-nowrap">{fmtZAR(w.estimated_price)}</span>
              {w.url && (
                <a href={w.url} target="_blank" rel="noreferrer" className="btn-ghost !p-1.5 rounded-full" title="Open link"><LinkIcon size={14} /></a>
              )}
              <button className="btn-ghost !p-1.5 rounded-full" onClick={() => openEdit(w)} aria-label="Edit"><Pencil size={14} /></button>
              <button className="btn-ghost !p-1.5 rounded-full text-red-500" onClick={() => setDeleteWish(w)} aria-label="Delete"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setWishModalOpen(false)} title={editingWish ? 'Edit wish' : 'Add to wishlist'}>
        <form onSubmit={submitWish} className="space-y-3">
          <div>
            <label className="label">Name *</label>
            <input className="input" required value={wishForm.name} onChange={(e) => setWishForm({ ...wishForm, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Estimated price (ZAR)</label>
            <input className="input" type="number" step="0.01" min="0" value={wishForm.estimated_price}
              onChange={(e) => setWishForm({ ...wishForm, estimated_price: e.target.value })} />
          </div>
          <div>
            <label className="label">URL</label>
            <input className="input" type="url" value={wishForm.url} onChange={(e) => setWishForm({ ...wishForm, url: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={wishForm.notes} onChange={(e) => setWishForm({ ...wishForm, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setWishModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">{editingWish ? 'Save changes' : 'Add wish'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteWish} onClose={() => setDeleteWish(null)}
        message={`Remove "${deleteWish?.name}" from your wishlist?`}
        onConfirm={() => remove(deleteWish.id)} />
    </div>
  );
}

/* ------------------------------- Main page ---------------------------------- */

export default function Finance() {
  const { rows, settings } = useData();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [tab, setTab] = useState('Overview');

  const shiftMonth = useCallback((delta) => {
    setMonth((m) => {
      let nm = m + delta;
      let ny = year;
      if (nm < 1) { nm = 12; ny -= 1; }
      if (nm > 12) { nm = 1; ny += 1; }
      setYear(ny);
      return nm;
    });
  }, [year]);

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold">Finance</h1>
        <div className="flex items-center gap-2">
          <button className="btn-ghost !p-2 rounded-full" onClick={() => shiftMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
          <span className="text-sm font-medium min-w-[9rem] text-center">{monthName(month)} {year}</span>
          <button className="btn-ghost !p-2 rounded-full" onClick={() => shiftMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
          {!isCurrentMonth && (
            <button className="btn-ghost text-xs" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth() + 1); }}>
              <CalendarIcon size={14} /> Today
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-700">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition ${tab === t ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && <OverviewTab year={year} month={month} monthlyIncome={settings?.monthly_income} />}
      {tab === 'Transactions' && <TransactionsTab year={year} month={month} />}
      {tab === 'Budgets' && <BudgetsTab year={year} month={month} />}
      {tab === 'Savings' && <SavingsTab />}
      {tab === 'Payday' && <PaydayTab year={year} month={month} monthlyIncome={settings?.monthly_income} />}
      {tab === 'Wishlist' && <WishlistTab />}
    </div>
  );
}
