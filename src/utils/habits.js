import { addDays, daysInMonth, todayISO, monthKey } from './dates';

/**
 * Habits store check-ins as an object map: { 'YYYY-MM-DD': true }.
 */

/** Consecutive-day streak ending today (or yesterday, so today still counts when not yet done). */
export const habitStreak = (habit, today = todayISO()) => {
  const checkins = habit.checkins || {};
  let cursor = today;
  if (!checkins[cursor]) cursor = addDays(today, -1);
  let streak = 0;
  while (checkins[cursor]) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

/** Longest run of consecutive check-ins ever recorded. */
export const bestStreak = (habit) => {
  const days = Object.keys(habit.checkins || {}).sort();
  if (!days.length) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] === addDays(days[i - 1], 1)) run += 1;
    else run = 1;
    best = Math.max(best, run);
  }
  return best;
};

/** Completion count between two ISO dates inclusive. */
export const checkinsInRange = (habit, startIso, endIso) => {
  const checkins = habit.checkins || {};
  let count = 0;
  let cur = startIso;
  while (cur <= endIso) {
    if (checkins[cur]) count += 1;
    cur = addDays(cur, 1);
  }
  return count;
};

/** Days elapsed within a month (stops at today for the current month). */
export const elapsedDaysOfMonth = (mk, today = todayISO()) => {
  const [y, m] = mk.split('-').map(Number);
  const total = daysInMonth(y, m - 1);
  if (monthKey(today) > mk) return total;
  if (monthKey(today) < mk) return 0;
  return Number(today.slice(8, 10));
};

export const monthStats = (habit, mk, today = todayISO()) => {
  const [y, m] = mk.split('-').map(Number);
  const start = `${mk}-01`;
  const done = checkinsInRange(habit, start, today < start ? start : today);
  const elapsed = elapsedDaysOfMonth(mk, today);
  return { done, elapsed: Math.max(elapsed, 1) };
};
