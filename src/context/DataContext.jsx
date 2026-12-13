import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

/**
 * Generic per-table CRUD bound to the logged-in user, with realtime updates.
 */
function useTable(table, order = 'created_at', ascending = false) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRows = useCallback(async () => {
    if (!user) { setRows([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order(order, { ascending });
    if (!error) setRows(data || []);
    setLoading(false);
  }, [table, order, ascending, user]);

  useEffect(() => { fetchRows(); }, [fetchRows]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`table-${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: table }, () => fetchRows())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [table, user, fetchRows]);

  const add = async (values) => {
    const { data, error } = await supabase.from(table).insert({ ...values, user_id: user.id }).select();
    if (error) throw error;
    return data?.[0];
  };
  const update = async (id, values) => {
    const { error } = await supabase.from(table).update(values).eq('id', id);
    if (error) throw error;
  };
  const remove = async (id) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
  };

  return { rows, loading, add, update, remove, refetch: fetchRows };
}

export function DataProvider({ children }) {
  const { user } = useAuth();

  // Registry: only mount hooks when user is logged in (hooks must be stable).
  // We create one fixed set of hooks per module table.
  const goals = useTable('goals');
  const tasks = useTable('tasks');
  const habits = useTable('habits');
  const habitLogs = useTable('habit_logs', 'logged_on', false);
  const transactions = useTable('transactions', 'occurred_on', false);
  const savingsGoals = useTable('savings_goals');
  const budgets = useTable('budgets');
  const paydayItems = useTable('payday_items');
  const wishlist = useTable('wishlist');
  const bookmarks = useTable('bookmarks');
  const notes = useTable('notes');
  const projects = useTable('projects');
  const projectTasks = useTable('project_tasks');
  const events = useTable('events', 'event_date', true);
  const reviews = useTable('reviews');
  const milestones = useTable('goal_milestones');

  const [settings, setSettings] = useState({ theme: 'light', payday_day: 25, monthly_income: 0 });

  useEffect(() => {
    if (!user) return;
    supabase.from('user_settings').select('*').eq('user_id', user.id).single()
      .then(({ data }) => { if (data) setSettings(data); });
  }, [user]);

  const saveSettings = useCallback(async (values) => {
    const next = { ...settings, ...values, user_id: user.id, updated_at: new Date().toISOString() };
    setSettings(next);
    await supabase.from('user_settings').upsert(next);
  }, [settings, user]);

  const value = {
    goals, tasks, habits, habitLogs, transactions, savingsGoals, budgets,
    paydayItems, wishlist, bookmarks, notes, projects, projectTasks, events,
    reviews, milestones, settings, saveSettings,
    goalMilestones: milestones
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
export { useTable };
