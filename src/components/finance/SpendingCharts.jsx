import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { monthKey, monthKeysBack, monthShort, todayISO } from '../../utils/dates';
import { formatZAR, formatZAR2, compactZAR } from '../../utils/format';
import { expensesByCategory, lastMonthsTotals, budgetStatuses } from '../../utils/selectors';
import { expenseCategoryById } from '../../data/categories';

const TICK = '#94918b';
const GRID_LIGHT = '#e8e7e3';
const GRID_DARK = '#33363b';

/** Recharts bundle: category donut + 6-month trend + budget bars. */
export default function SpendingCharts({ monthK }) {
  const { data, theme } = useApp();
  const isDark = theme === 'dark';

  const catData = useMemo(() => {
    const totals = expensesByCategory(data.expenses || [], monthK);
    return Object.entries(totals)
      .map(([id, value]) => ({ id, name: expenseCategoryById(id).label, color: expenseCategoryById(id).color, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value);
  }, [data.expenses, monthK]);

  const topCats = catData.slice(0, 6);
  const restTotal = catData.slice(6).reduce((a, c) => a + c.value, 0);
  const pieData = restTotal > 0 ? [...topCats, { id: 'other', name: 'Other', color: '#94918b', value: Math.round(restTotal * 100) / 100 }] : topCats;

  const trend = useMemo(() => {
    const keys = monthKeysBack(monthK, 6);
    return lastMonthsTotals(data.income || [], data.expenses || [], keys).map((r) => ({
      label: monthShort(r.key),
      Income: Math.round(r.income),
      Expenses: Math.round(r.expenses),
    }));
  }, [data.income, data.expenses, monthK]);

  const budgets = useMemo(
    () => budgetStatuses(data.budgets || [], data.expenses || [], monthK),
    [data.budgets, data.expenses, monthK]
  );

  const tooltipStyle = {
    background: isDark ? '#1f2124' : '#ffffff',
    border: `1px solid ${isDark ? '#2c2f33' : '#e8e7e3'}`,
    borderRadius: 12,
    fontSize: 12,
    padding: '8px 12px',
  };

  const totalSpend = catData.reduce((a, c) => a + c.value, 0);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* Donut: this month by category */}
      <div className="card p-4 sm:p-5">
        <h3 className="section-title mb-3">Spending by category · this month</h3>
        {pieData.length === 0 ? (
          <p className="py-10 text-center text-xs text-ink/40 dark:text-ink-dark/40">No expenses recorded this month.</p>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="68%"
                    outerRadius="96%"
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {pieData.map((d) => (
                      <Cell key={d.id} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v, n) => [formatZAR(v), n]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[10px] uppercase tracking-wider text-ink/40 dark:text-ink-dark/40">total</p>
                <p className="tabular text-sm font-bold text-ink dark:text-ink-dark">{formatZAR(totalSpend)}</p>
              </div>
            </div>
            <ul className="grid w-full grid-cols-1 gap-1">
              {pieData.map((d) => (
                <li key={d.id} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: d.color }} />
                  <span className="min-w-0 flex-1 break-words text-ink/60 dark:text-ink-dark/60">{d.name}</span>
                  <span className="tabular shrink-0 font-medium text-ink/80 dark:text-ink-dark/80">{formatZAR2(d.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Trend */}
      <div className="card p-4 sm:p-5">
        <h3 className="section-title mb-3">Last 6 months · income vs expenses</h3>
        <div className="h-48 w-full sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? GRID_DARK : GRID_LIGHT} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: TICK }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={compactZAR} tick={{ fontSize: 10, fill: TICK }} axisLine={false} tickLine={false} width={52} />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: isDark ? '#ffffff10' : '#00000008' }}
                formatter={(v, n) => [formatZAR(v), n]}
              />
              <Bar dataKey="Income" fill="#5d8a6c" radius={[4, 4, 0, 0]} maxBarSize={16} />
              <Bar dataKey="Expenses" fill="#b35257" radius={[4, 4, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex items-center justify-center gap-4 text-[11px] text-ink/55 dark:text-ink-dark/55">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-sage-500" /> Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rust-600" /> Expenses
          </span>
        </div>
      </div>

      {/* Budgets vs actual */}
      <div className="card p-4 sm:p-5 xl:col-span-2">
        <h3 className="section-title mb-3">Budget vs actual · this month</h3>
        {budgets.length === 0 ? (
          <p className="py-8 text-center text-xs text-ink/40 dark:text-ink-dark/40">
            No budgets yet — set category limits in the Budgets tab.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {budgets.map((b) => {
              const cat = expenseCategoryById(b.category);
              return (
                <li key={b.id}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-ink/75 dark:text-ink-dark/75">{cat.label}</span>
                    <span className="tabular text-ink/55 dark:text-ink-dark/55">
                      <span className={b.over ? 'font-semibold text-rust-600 dark:text-rust-300' : ''}>{formatZAR(b.spent)}</span>
                      <span className="mx-1 text-ink/30 dark:text-ink-dark/30">/</span>
                      {formatZAR(b.amount)}
                      <span className={`ml-2 font-semibold ${b.over ? 'text-rust-600 dark:text-rust-300' : 'text-sage-600 dark:text-sage-300'}`}>
                        {b.pct}%
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10 dark:bg-ink-dark/15">
                    <div
                      className={`h-full rounded-full transition-[width] duration-500 ${b.over ? 'bg-rust-500' : 'bg-sage-500'}`}
                      style={{ width: `${Math.min(100, b.pct)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
