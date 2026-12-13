import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { emptyState, merge, pendingChanges, pull, push } from '../services/sync';

export const cacheKey = (userId) => `lifeplanner-cloud-v1:${userId}`;

const readCache = (userId) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(cacheKey(userId)));
    if (saved?.data && saved?.base) return saved;
  } catch {
    /* unreadable cache: start empty and download again */
  }
  return emptyState();
};

/** Like useState for the whole app's data, mirrored to this device and to Supabase. */
export default function useSyncedData(userId) {
  const [state, setState] = useState(() => readCache(userId));
  const [status, setStatus] = useState({ error: null, online: navigator.onLine });
  const stateRef = useRef(state);
  stateRef.current = state;
  const busy = useRef(false);
  const again = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(cacheKey(userId), JSON.stringify(state));
    } catch {
      /* storage full or unavailable: keep in memory */
    }
  }, [userId, state]);

  // One sync at a time: upload first, then download
  const sync = useCallback(async () => {
    if (busy.current) {
      again.current = true;
      return;
    }
    if (!navigator.onLine) {
      setStatus({ error: null, online: false });
      return;
    }
    busy.current = true;
    try {
      const markSaved = await push(userId, stateRef.current);
      if (markSaved) setState(markSaved);
      const rows = await pull();
      setState((current) => merge(current, rows));
      setStatus({ error: null, online: true });
    } catch (err) {
      setStatus({ error: err.message || 'Sync failed', online: navigator.onLine });
    } finally {
      busy.current = false;
      if (again.current) {
        again.current = false;
        setTimeout(sync, 100);
      }
    }
  }, [userId]);

  // Upload shortly after a local change
  useEffect(() => {
    const { upserts, deletes } = pendingChanges(state);
    if (!upserts.length && !deletes.length) return undefined;
    const timer = setTimeout(sync, 400);
    return () => clearTimeout(timer);
  }, [state.data, sync]); // eslint-disable-line react-hooks/exhaustive-deps

  // Download on start, live changes, return to the app, reconnect, and every minute
  useEffect(() => {
    sync();
    const onVisible = () => document.visibilityState === 'visible' && sync();
    const onOffline = () => setStatus((s) => ({ ...s, online: false }));
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', sync);
    window.addEventListener('offline', onOffline);
    const interval = setInterval(sync, 60000);
    const channel = supabase
      .channel(`planner-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'planner_items' }, () => sync())
      .subscribe();
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', onOffline);
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [sync]);

  const setData = useCallback((update) => {
    setState((current) => ({
      ...current,
      data: typeof update === 'function' ? update(current.data) : update,
    }));
  }, []);

  const { upserts, deletes } = pendingChanges(state);
  return [state.data, setData, { ...status, pending: upserts.length + deletes.length }];
}
