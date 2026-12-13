import { SectionCard } from '../common/PageHeader';
import { useApp } from '../../context/AppContext';
import { monthKey, todayISO } from '../../utils/dates';
import { formatZAR } from '../../utils/format';
import {
  monthIncomeTotal,
  monthExpenseTotal,
  expensesByCategory,
  savingsTotal,
  budgetStatuses,
} from '../../utils/selectors';
import { expenseCategoryById } from '../../data/categories';

/** Monthly money snapshot with category bars (top 5). */
export default function FinanceCard() {
  const { data } = useApp();
  const mk = monthKey(todayISO());
  const income = monthIncomeTotal(data.income, mk);
  const expenses = monthExpenseTotal(data.expenses, mk);
  const net = income - expenses;
  const byCat = expensesByCategory(data.expenses, mk);
  const top = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const max = top.length ? top[0][1] : 1;
  const budgets = budgetStatuses(data.budgets || [], data.expenses || [], mk);
  const overspent = budgets.filter((b) => b.over).length;

  return (
    <SectionCard title="This month" to="/finances" linkLabel="Finances">
      <div className="mb-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-sage-50 px-2 py-2 dark:bg-sage-500/10">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-sage-700/70 dark:text-sage-300/70">
            Income
          </p>
          <p className="tabular mt-0.5 truncate text-sm font-semibold text-sage-700 dark:text-sage-300">
            {formatZAR(income)}
          </p>
        </div>
        <div className="rounded-xl bg-rust-50 px-2 py-2 dark:bg-rust-600/10">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-rust-700/70 dark:text-rust-300/70">
            Spent
          </p>
          <p className="tabular mt-0.5 truncate text-sm font-semibold text-rust-600 dark:text-rust-300">
            {formatZAR(expenses)}
          </p>
        </div>
        <div className="rounded-xl bg-surface px-2 py-2 dark:bg-hover-dark">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/40 dark:text-ink-dark/40">Net</p>
          <p
            className={`tabular mt-0.5 truncate text-sm font-semibold ${
              net >= 0 ? 'text-ink dark:text-ink-dark' : 'text-rust-600 dark:text-rust-300'
            }`}
          >
            {formatZAR(net)}
          </p>
        </div>
      </div>

      {top.length > 0 ? (
        <ul className="space-y-1.5">
          {top.map(([catId, amount]) => {
            const cat = expenseCategoryById(catId);
            return (
              <li key={catId} className="flex items-center gap-2 text-xs">
                <span className="w-24 truncate text-ink/60 dark:text-ink-dark/60 sm:w-28">{cat.label}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-ink-dark/15">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${Math.max(4, Math.round((100 * amount) / max))}%`, backgroundColor: cat.color }}
                  />
                </span>
                <span className="tabular w-16 text-right font-medium text-ink/70 dark:text-ink-dark/70">
                  {formatZAR(amount)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-ink/40 dark:text-ink-dark/40">No spending recorded this month yet.</p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5 text-[11px] dark:border-line-dark">
        <span className="text-ink/45 dark:text-ink-dark/45">
          Savings goals: <span className="font-semibold text-ink/80 dark:text-ink-dark/80">{formatZAR(savingsTotal(data.savingsGoals))}</span>
        </span>
        {overspent > 0 && (
          <span className="font-semibold text-rust-600 dark:text-rust-300">
            {overspent} budget{overspent > 1 ? 's' : ''} over
          </span>
        )}
      </div>
    </SectionCard>
  );
}
