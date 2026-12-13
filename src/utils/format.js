/** IDs, currency and misc formatting. All money is South African Rand (ZAR). */

export const uid = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** R 1 250  /  R 1 250,75 */
export const formatZAR = (n) => {
  const v = Number(n) || 0;
  const sign = v < 0 ? '-R ' : 'R ';
  return (
    sign +
    Math.abs(v).toLocaleString('en-ZA', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
};

/** Always two decimals — used for transaction amounts. */
export const formatZAR2 = (n) => {
  const v = Number(n) || 0;
  const sign = v < 0 ? '-R ' : 'R ';
  return (
    sign +
    Math.abs(v).toLocaleString('en-ZA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
};

/** Compact axis labels: R 4,5k (SA decimal comma) */
export const compactZAR = (n) => {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1000) return `R ${(v / 1000).toFixed(1).replace(/\.0$/, '').replace('.', ',')}k`;
  return `R ${v}`;
};

export const normalizeURL = (s) => {
  const t = String(s || '').trim();
  if (!t) return '';
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
};

export const isValidURL = (s) => {
  const t = normalizeURL(s);
  if (!t) return false;
  try {
    const u = new URL(t);
    return !!u.hostname && u.hostname.includes('.');
  } catch {
    return false;
  }
};

export const plural = (n, word, pluralWord) => {
  const w = pluralWord || `${word}s`;
  return `${n} ${n === 1 ? word : w}`;
};

export const sum = (arr, fn) => arr.reduce((acc, x) => acc + (Number(fn(x)) || 0), 0);

export const sortByPriority = (arr, getPriority = (x) => x.priority) => {
  const order = { high: 0, medium: 1, low: 2 };
  return [...arr].sort(
    (a, b) => (order[getPriority(a)] ?? 3) - (order[getPriority(b)] ?? 3)
  );
};

export const PRIORITY_WEIGHT = { high: 0, medium: 1, low: 2 };
