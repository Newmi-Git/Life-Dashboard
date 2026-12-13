import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { buildSeedData } from '../data/seed';
import { uid } from '../utils/format';
import { todayISO, addDays, addMonths, nowISO } from '../utils/dates';
import { emptyStore, sanitizeStore, STORAGE_KEY, THEME_KEY } from '../services/localStore';

const AppContext = createContext(null);

const getInitialTheme = () => {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    /* ignore */
  }
  return 'light';
};

export function AppProvider({ children }) {
  const [data, setData] = useLocalStorage(STORAGE_KEY, buildSeedData);
  const [theme, setTheme] = useLocalStorage(THEME_KEY, getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  /* ---------- generic CRUD over collections ---------- */

  const addItem = useCallback(
    (collection, values) => {
      const id = uid();
      const ts = nowISO();
      setData((d) => ({
        ...d,
        [collection]: [...(d[collection] || []), { ...values, id, createdAt: ts, updatedAt: ts }],
      }));
      return id;
    },
    [setData]
  );

  const updateItem = useCallback(
    (collection, id, patch) => {
      setData((d) => ({
        ...d,
        [collection]: (d[collection] || []).map((it) =>
          it.id === id ? { ...it, ...patch, updatedAt: nowISO() } : it
        ),
      }));
    },
    [setData]
  );

  const removeItem = useCallback(
    (collection, id) => {
      setData((d) => ({
        ...d,
        [collection]: (d[collection] || []).filter((it) => it.id !== id),
      }));
    },
    [setData]
  );

  /* ---------- higher-level actions ---------- */

  /**
   * Toggle a task. Completing a recurring task spawns its next occurrence
   * so the cycle continues without losing history.
   */
  const toggleTaskDone = useCallback(
    (task) => {
      if (!task.completed && task.recurrence && task.recurrence !== 'none') {
        updateItem('tasks', task.id, { completed: true, completedAt: nowISO() });
        const base = task.dueDate && task.dueDate >= todayISO() ? task.dueDate : todayISO();
        const nextDue =
          task.recurrence === 'daily'
            ? addDays(base, 1)
            : task.recurrence === 'weekly'
            ? addDays(base, 7)
            : addMonths(base, 1);
        addItem('tasks', {
          title: task.title,
          notes: task.notes || '',
          dueDate: nextDue,
          priority: task.priority,
          category: task.category,
          recurrence: task.recurrence,
          completed: false,
          completedAt: null,
        });
      } else {
        updateItem('tasks', task.id, {
          completed: !task.completed,
          completedAt: !task.completed ? nowISO() : null,
        });
      }
    },
    [addItem, updateItem]
  );

  const toggleHabitDay = useCallback(
    (habit, day) => {
      const checkins = { ...(habit.checkins || {}) };
      if (checkins[day]) delete checkins[day];
      else checkins[day] = true;
      updateItem('habits', habit.id, { checkins });
    },
    [updateItem]
  );

  /* ---------- data lifecycle ---------- */

  const replaceAll = useCallback(
    (next) => {
      const { store, ok } = sanitizeStore(next);
      setData(ok ? store : emptyStore());
      return ok;
    },
    [setData]
  );

  const resetToSample = useCallback(() => setData(buildSeedData()), [setData]);

  const clearAll = useCallback(() => setData(emptyStore()), [setData]);

  const value = useMemo(
    () => ({
      data,
      theme,
      setTheme,
      toggleTheme,
      addItem,
      updateItem,
      removeItem,
      toggleTaskDone,
      toggleHabitDay,
      replaceAll,
      resetToSample,
      clearAll,
    }),
    [
      data,
      theme,
      setTheme,
      toggleTheme,
      addItem,
      updateItem,
      removeItem,
      toggleTaskDone,
      toggleHabitDay,
      replaceAll,
      resetToSample,
      clearAll,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
};
