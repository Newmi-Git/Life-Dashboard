export const fmtZAR = (n) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(Number(n) || 0);

export const fmtDate = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const todayStr = () => new Date().toISOString().slice(0, 10);

export const monthName = (m) =>
  ['January','February','March','April','May','June','July','August','September','October','November','December'][m - 1] || '';

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now());

export const daysUntil = (d) => {
  if (!d) return null;
  return Math.ceil((new Date(d) - new Date(todayStr())) / 86400000);
};

// streak of consecutive days ending today (or yesterday if today not logged)
export const computeStreak = (loggedDates) => {
  const set = new Set(loggedDates);
  let streak = 0;
  let d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
};
