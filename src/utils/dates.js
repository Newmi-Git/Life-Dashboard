/**
 * Date helpers. All calendar dates travel as local 'YYYY-MM-DD' strings;
 * timestamps (createdAt / updatedAt) are full ISO strings.
 */

const pad = (n) => String(n).padStart(2, '0');

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISO = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const todayISO = () => toISO(new Date());

export const nowISO = () => new Date().toISOString();

export const addDays = (iso, n) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();

export const addMonths = (iso, n) => {
  const d = parseISO(iso);
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const day = Math.min(d.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
  target.setDate(day);
  return toISO(target);
};

/** Day difference b - a in whole days (local dates). */
export const diffDays = (a, b) => {
  const ms = parseISO(b).getTime() - parseISO(a).getTime();
  return Math.round(ms / 86400000);
};

export const monthKey = (iso) => String(iso).slice(0, 7); // 'YYYY-MM'

export const monthKeyOf = (y, m) => `${y}-${pad(m + 1)}`;

export const monthLabel = (mk) => {
  const [y, m] = mk.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
};

export const monthShort = (mk) => {
  const [y, m] = mk.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short' });
};

export const formatDate = (iso) => {
  if (!iso) return '';
  return parseISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const formatDateFull = (iso) => {
  if (!iso) return '';
  return parseISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const formatWeekday = (iso) => parseISO(iso).toLocaleDateString('en-GB', { weekday: 'short' });

export const todayFull = () =>
  new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/** Relative due label with a tone for colouring. */
export const relativeDue = (iso, today = todayISO()) => {
  if (!iso) return null;
  const d = diffDays(today, iso);
  if (d < 0) return { label: `Overdue ${-d}d`, tone: 'danger' };
  if (d === 0) return { label: 'Due today', tone: 'accent' };
  if (d === 1) return { label: 'Tomorrow', tone: 'neutral' };
  if (d <= 14) return { label: `In ${d} days`, tone: 'neutral' };
  return { label: `Due ${formatDate(iso)}`, tone: 'neutral' };
};

/** Friendly elapsed time for ISO timestamps. */
export const timeAgo = (isoTs) => {
  if (!isoTs) return '';
  const secs = Math.max(0, (Date.now() - new Date(isoTs).getTime()) / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(String(isoTs).slice(0, 10));
};

/** 6x7 grid of ISO days covering the month (weeks start Monday). */
export const monthMatrix = (year, monthIndex) => {
  const first = new Date(year, monthIndex, 1);
  const startOffset = (first.getDay() + 6) % 7; // Mon=0
  const start = new Date(year, monthIndex, 1 - startOffset);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({ iso: toISO(d), inMonth: d.getMonth() === monthIndex, day: d.getDate() });
  }
  return cells;
};

export const startOfWeek = (iso) => {
  const d = parseISO(iso);
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return toISO(d);
};

export const weekDays = (startIso) => Array.from({ length: 7 }, (_, i) => addDays(startIso, i));

export const weekRangeLabel = (startIso) => {
  const end = addDays(startIso, 6);
  const a = parseISO(startIso);
  const b = parseISO(end);
  const sameMonth = a.getMonth() === b.getMonth();
  const left = a.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const right = b.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: sameMonth ? undefined : 'short',
  });
  return `${left} – ${right}`;
};

export const monthKeysBack = (mk, count) => {
  const [y, m] = mk.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(y, m - 1 - (count - 1 - i), 1);
    return monthKeyOf(d.getFullYear(), d.getMonth());
  });
};

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};
