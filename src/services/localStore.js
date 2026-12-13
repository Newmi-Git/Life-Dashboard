/**
 * Persistence service — the only module that knows storage keys and file formats.
 * State shape: one object with a fixed set of collections, saved as a single
 * JSON blob in localStorage. Exports/imports use the same shape.
 */

export const STORAGE_KEY = 'lifeplanner-data-v1';
export const THEME_KEY = 'lifeplanner-theme-v1';

export const COLLECTIONS = [
  'goals',
  'tasks',
  'habits',
  'income',
  'expenses',
  'budgets',
  'savingsGoals',
  'wishlist',
  'bookmarks',
  'notes',
  'projects',
  'reviews',
  'events',
];

export const emptyStore = () =>
  COLLECTIONS.reduce((acc, key) => ({ ...acc, [key]: [] }), {});

/** Ensure an imported / foreign object is safe to load as state. */
export const sanitizeStore = (input) => {
  const out = emptyStore();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { store: out, ok: false };
  let ok = false;
  COLLECTIONS.forEach((key) => {
    if (Array.isArray(input[key])) {
      out[key] = input[key];
      if (input[key].length) ok = true;
    }
  });
  return { store: out, ok };
};

/** Trigger a browser download of the whole store as JSON. */
export const downloadStoreJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Read and parse a chosen JSON file. Rejects on invalid JSON. */
export const readJSONFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch {
        reject(new Error('That file is not valid JSON.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsText(file);
  });

export const estimateStorageKB = (data) => {
  try {
    return (new Blob([JSON.stringify(data)]).size / 1024).toFixed(1);
  } catch {
    return '—';
  }
};
