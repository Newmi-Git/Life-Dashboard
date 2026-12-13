import { useEffect, useState } from 'react';

/**
 * useState synchronised to a localStorage key.
 * Accepts a lazy initial value used only when nothing is stored yet.
 */
export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch {
      /* corrupted or unavailable storage — fall through to initial */
    }
    return typeof initial === 'function' ? initial() : initial;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable — keep in-memory state */
    }
  }, [key, value]);

  return [value, setValue];
}
