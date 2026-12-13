import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, PiggyBank, Receipt, Wallet, TrendingUp, TrendingDown, SearchX, Banknote } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import TransactionForm from '../components/finance/TransactionForm';
import SpendingCharts from '../components/finance/SpendingCharts';
import SavingsGoalForm, { DepositForm } from '../components/finance/SavingsGoalForm';
import BudgetForm from '../components/finance/BudgetForm';
import { useApp } from '../context/AppContext';
import { monthKey, monthLabel, todayISO, formatDate, relativeDue, monthKeysBack } from '../utils/dates';
import { formatZAR, formatZAR2 } from '../utils/format';
import {
  monthIncomeTotal,
  monthExpenseTotal,
  lastMonthsTotals,
  budgetStatuses,
  savingsTotal,
} from '../utils/selectors';
import { expenseCategoryById, incomeCategoryById } from '../data/categories';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'budgets', label: 'Budgets' },
  { id: 'savings', label: 'Savings goals' },
];

export default function Finances() {
  const { data, addItem, updateItem, removeItem } = useApp();
  const today = todayISO();
  const [month, setMonth] = useState(monthKey(today));
  const [tab, setTab] = useState('overview');
  const [typeFilter, setTypeFilter] = useState('all');

  const [txForm, setTxForm] = useState(null); // { type, initial? }
  const [budgetForm, setBudgetForm] = useState(null); // { initial? }
  const [goalForm, setGoalForm] = useState(null); // { initial? }
  const [depositGoal, setDepositGoal] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const income = monthIncomeTotal(data.income, month);
  const expenses = monthExpenseTotal(data.expenses, month);
  const net = income - expenses;

  const trendRows = useMemo(() => {
    const rows = lastMonthsTotals(data.income || [], data.expenses || [], monthKeysBack(month, 6));
    return [...rows].reverse();
  }, [data.income, data.expenses, month]);

  const transactions = useMemo(() => {
    const inc = (data.income || []).filter((i) => monthKey(i.date || '') === month).map((i) => ({ ...i, kind: 'income' }));
    const exp = (data.expenses || []).filter((e) => monthKey(e.date || '') === month).map((e) => ({ ...e, kind: 'expense' }));
    let list = [...inc, ...exp].sort((a, b) => (a.date < b.date ? 1 : -1));
    if (typeFilter === 'income') list = list.filter((t) => t.kind === 'income');
    if (typeFilter === 'expense') list = list.filter((t) => t.kind === 'expense');
    return list;
  }, [data.income, data.expenses, month, typeFilter]);

  const budgets = useMemo(
    () => budgetStatuses(data.budgets || [], data.expenses || [], month),
    [data.budgets, data.expenses, month]
  );

  const shiftMonth = (n) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const saveTx = (payload) => {
    if (txForm?.initial) {
      updateItem(txForm.type === 'income' ? 'income' : 'expenses', txForm.initial.id, payload);
    } else {
      addItem(txForm.type === 'income' ? 'income' : 'expenses', payload);
    }
    setTxForm(null);
  };

  return (
    <>
      <PageHeader
        title="Finances"
        subtitle="Income, expenses, budgets and savings — all in South African Rand"
      >
        <button className="btn-secondary btn-sm" onClick={() => setTxForm({ type: 'income' })}>
          <Banknote size={14} />
          Income
        </button>
        <button className="btn-primary btn-sm" onClick={() => setTxForm({ type: 'expense' })}>
          <Plus size={14} />
          Expense
        </button>
      </PageHeader>

      {/* Month picker + summary */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[auto_1fr]">
        <div className="card flex items-center justify-between gap-2 px-3 py-2 sm:w-56">
          <button onClick={() => shiftMonth(-1)} className="btn-icon h-8 w-8" aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-ink dark:text-ink-dark">
            {monthLabel(month)}
          </span>
          <button onClick={() => shiftMonth(1)} className="btn-icon h-8 w-8" aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card px-3 py-2.5">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-sage-700/70 dark:text-sage-300/70">
              <Wallet size={11} /> Income
            </p>
            <p className="tabular mt-0.5 truncate text-base font-semibold text-sage-700 dark:text-sage-300">{formatZAR(income)}</p>
          </div>
          <div className="card px-3 py-2.5">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-rust-700/70 dark:text-rust-300/70">
              <Receipt size={11} /> Expenses
            </p>
            <p className="tabular mt-0.5 truncate text-base font-semibold text-rust-600 dark:text-rust-300">{formatZAR(expenses)}</p>
          </div>
          <div className="card px-3 py-2.5">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink/45 dark:text-ink-dark/45">
              {net >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />} Net
            </p>
            <p className={`tabular mt-0.5 truncate text-base font-semibold ${net >= 0 ? 'text-ink dark:text-ink-dark' : 'text-rust-600 dark:text-rust-300'}`}>
              {formatZAR(net)}
            </p>
          </div>
          <div className="card px-3 py-2.5">
            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-sage-700/70 dark:text-sage-300/70">
              <PiggyBank size={11} /> Saved
            </p>
            <p className="tabular mt-0.5 truncate text-base font-semibold text-ink dark:text-ink-dark">{formatZAR(savingsTotal(data.savingsGoals))}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} className={`chip shrink-0 ${tab === t.id ? 'chip-active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-4">
          <SpendingCharts monthK={month} />
          <div className="card p-4 sm:p-5">
            <h3 className="section-title mb-3">Monthly summaries · last 6 months</h3>
            <ul className="divide-y divide-line/60 dark:divide-line-dark/60">
              {trendRows.map((r) => (
                <li key={r.key} className="grid grid-cols-4 items-center gap-2 py-2 text-xs sm:text-sm">
                  <span className="col-span-1 truncate font-medium text-ink/70 dark:text-ink-dark/70">
                    {monthLabel(r.key).replace(/ \d{4}$/, '') || monthLabel(r.key)}
                  </span>
                  <span className="tabular col-span-1 text-right text-sage-700 dark:text-sage-300">{formatZAR(r.income)}</span>
                  <span className="tabular col-span-1 text-right text-rust-600 dark:text-rust-300">{formatZAR(r.expenses)}</span>
                  <span className="tabular col-span-1 text-right font-semibold text-ink/80 dark:text-ink-dark/80">
                    {formatZAR(r.income - r.expenses)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 hidden text-right text-[10px] uppercase tracking-wide text-ink/35 dark:text-ink-dark/35 sm:block">
              month · income · expenses · net
            </p>
          </div>
        </div>
      )}

      {/* TRANSACTIONS */}
      {tab === 'transactions' && (
        <div className="card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="section-title">{monthLabel(month)}</h3>
            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'income', label: 'Income' },
                { id: 'expense', label: 'Expenses' },
              ].map((f) => (
                <button
                  key={f.id}
                  className={`chip ${typeFilter === f.id ? 'chip-active' : ''}`}
                  onClick={() => setTypeFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {transactions.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions this month"
              description="Record income and expenses to see the full picture."
              action={
                <div className="flex gap-2">
                  <button className="btn-secondary btn-sm" onClick={() => setTxForm({ type: 'income' })}>
                    Add income
                  </button>
                  <button className="btn-primary btn-sm" onClick={() => setTxForm({ type: 'expense' })}>
                    Add expense
                  </button>
                </div>
              }
            />
          ) : (
            <ul className="divide-y divide-line/60 dark:divide-line-dark/60">
              {transactions.map((t) => {
                const cat = t.kind === 'income' ? incomeCategoryById(t.category) : expenseCategoryById(t.category);
                const CatIcon = cat.icon;
                return (
                  <li key={`${t.kind}-${t.id}`} className="table-row">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${cat.color}1c`, color: cat.color }}
                    >
                      <CatIcon size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">
                        {t.kind === 'income' ? t.source : t.description}
                      </p>
                      <p className="text-[11px] text-ink/45 dark:text-ink-dark/45">
                        {formatDate(t.date)} · {cat.label}
                      </p>
                    </div>
                    <p
                      className={`tabular shrink-0 text-sm font-semibold ${
                        t.kind === 'income' ? 'text-sage-700 dark:text-sage-300' : 'text-rust-600 dark:text-rust-300'
                      }`}
                    >
                      {t.kind === 'income' ? '+' : '−'}
                      {formatZAR2(t.amount).replace('-R ', 'R ')}
                    </p>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        onClick={() => setTxForm({ type: t.kind, initial: t })}
                        className="btn-icon h-8 w-8"
                        aria-label="Edit transaction"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() =>
                          setConfirm({
                            title: 'Delete transaction?',
                            message: 'This entry will be removed permanently.',
                            action: () => removeItem(t.kind === 'income' ? 'income' : 'expenses', t.id),
                          })
                        }
                        className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                        aria-label="Delete transaction"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* BUDGETS */}
      {tab === 'budgets' && (
        <div className="card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="section-title">Monthly limits · {monthLabel(month)}</h3>
            <button className="btn-primary btn-sm" onClick={() => setBudgetForm({ initial: null })}>
              <Plus size={14} />
              Add budget
            </button>
          </div>

          {budgets.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No budgets set"
              description="Give each spending category a monthly limit to stay on track."
              action={
                <button className="btn-primary btn-sm" onClick={() => setBudgetForm({ initial: null })}>
                  Create your first budget
                </button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {budgets.map((b) => {
                const cat = expenseCategoryById(b.category);
                const CatIcon = cat.icon;
                return (
                  <li key={b.id} className="rounded-xl border border-line p-3 dark:border-line-dark sm:p-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${cat.color}1c`, color: cat.color }}
                      >
                        <CatIcon size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">{cat.label}</p>
                        <p className="tabular text-[11px] text-ink/50 dark:text-ink-dark/50">
                          {formatZAR(b.spent)} of {formatZAR(b.amount)}
                          {b.over && <span className="ml-1 font-semibold text-rust-600 dark:text-rust-300">· over by {formatZAR(b.spent - b.amount)}</span>}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button onClick={() => setBudgetForm({ initial: b })} className="btn-icon h-8 w-8" aria-label="Edit budget">
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() =>
                            setConfirm({
                              title: 'Delete budget?',
                              message: `The ${cat.label} budget will be removed.`,
                              action: () => removeItem('budgets', b.id),
                            })
                          }
                          className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                          aria-label="Delete budget"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5">
                      <ProgressBar value={b.pct} tone={b.over ? 'rust' : 'sage'} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* SAVINGS */}
      {tab === 'savings' && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="section-title">
              {formatZAR(savingsTotal(data.savingsGoals))} saved across {(data.savingsGoals || []).length} goals
            </h3>
            <button className="btn-primary btn-sm" onClick={() => setGoalForm({ initial: null })}>
              <Plus size={14} />
              New savings goal
            </button>
          </div>

          {(data.savingsGoals || []).length === 0 ? (
            <div className="card">
              <EmptyState
                icon={PiggyBank}
                title="No savings goals yet"
                description="An emergency fund is the classic first goal — three months of expenses."
                action={
                  <button className="btn-primary btn-sm" onClick={() => setGoalForm({ initial: null })}>
                    Create a savings goal
                  </button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.savingsGoals.map((g) => {
                const pct = g.targetAmount > 0 ? Math.round((100 * g.currentAmount) / g.targetAmount) : 0;
                const due = relativeDue(g.deadline);
                const remaining = Math.max(0, g.targetAmount - g.currentAmount);
                return (
                  <article key={g.id} className="card p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-ink dark:text-ink-dark sm:text-[15px]">{g.name}</h3>
                        <p className="tabular mt-0.5 text-xs text-ink/50 dark:text-ink-dark/50">
                          {formatZAR(g.currentAmount)} / {formatZAR(g.targetAmount)}
                          {due && ` · ${due.label}`}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          onClick={() => setDepositGoal(g)}
                          className="btn-icon h-8 w-8 text-sage-600 hover:bg-sage-500/10 dark:text-sage-300 dark:hover:bg-sage-400/10"
                          aria-label={`Add funds to ${g.name}`}
                        >
                          <Plus size={15} />
                        </button>
                        <button onClick={() => setGoalForm({ initial: g })} className="btn-icon h-8 w-8" aria-label={`Edit ${g.name}`}>
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() =>
                            setConfirm({
                              title: 'Delete savings goal?',
                              message: `“${g.name}” will be removed permanently.`,
                              action: () => removeItem('savingsGoals', g.id),
                            })
                          }
                          className="btn-icon h-8 w-8 hover:text-rust-600 dark:hover:text-rust-300"
                          aria-label={`Delete ${g.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <ProgressBar value={pct} />
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink/50 dark:text-ink-dark/50">
                        <span className="tabular font-semibold text-sage-700 dark:text-sage-300">{pct}%</span>
                        <span className="tabular">{formatZAR(remaining)} to go</span>
                      </div>
                    </div>

                    {g.notes && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink/55 dark:text-ink-dark/55">{g.notes}</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <Modal
        open={!!txForm}
        onClose={() => setTxForm(null)}
        title={txForm?.initial ? 'Edit transaction' : txForm?.type === 'income' ? 'Add income' : 'Add expense'}
        size="sm"
      >
        {txForm && (
          <TransactionForm type={txForm.type} initial={txForm.initial} onSave={saveTx} onCancel={() => setTxForm(null)} />
        )}
      </Modal>

      <Modal open={!!budgetForm} onClose={() => setBudgetForm(null)} title={budgetForm?.initial ? 'Edit budget' : 'New budget'} size="sm">
        {budgetForm && (
          <BudgetForm
            initial={budgetForm.initial}
            existingCategories={(data.budgets || []).map((b) => b.category)}
            onSave={(values) => {
              if (budgetForm.initial) updateItem('budgets', budgetForm.initial.id, values);
              else addItem('budgets', values);
              setBudgetForm(null);
            }}
            onCancel={() => setBudgetForm(null)}
          />
        )}
      </Modal>

      <Modal open={!!goalForm} onClose={() => setGoalForm(null)} title={goalForm?.initial ? 'Edit savings goal' : 'New savings goal'} size="sm">
        {goalForm && (
          <SavingsGoalForm
            initial={goalForm.initial}
            onSave={(values) => {
              if (goalForm.initial) updateItem('savingsGoals', goalForm.initial.id, values);
              else addItem('savingsGoals', values);
              setGoalForm(null);
            }}
            onCancel={() => setGoalForm(null)}
          />
        )}
      </Modal>

      <Modal open={!!depositGoal} onClose={() => setDepositGoal(null)} title="Add funds" size="sm">
        {depositGoal && (
          <DepositForm
            goal={depositGoal}
            onSave={(amount) => {
              updateItem('savingsGoals', depositGoal.id, { currentAmount: depositGoal.currentAmount + amount });
              setDepositGoal(null);
            }}
            onCancel={() => setDepositGoal(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.title}
        message={confirm?.message}
        onConfirm={() => confirm?.action?.()}
      />
    </>
  );
}
