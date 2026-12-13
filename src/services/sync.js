/**
 * Keeps the app's data object and the Supabase `planner_items` table in step.
 *
 * State is { data, base }: `data` is what the app shows, `base` is what the
 * server was last known to hold ("collection/id" -> JSON). The difference
 * between the two is what still has to be uploaded, so edits made offline
 * survive a reload and are sent later.
 */
import { supabase } from '../lib/supabase';
import { COLLECTIONS, emptyStore } from './localStore';

const TABLE = 'planner_items';

// JSON with sorted keys, because Postgres does not preserve key order
const stable = (value) =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]]))
      : v
  );

const keyOf = (collection, id) => `${collection}/${id}`;

export const emptyState = () => ({ data: emptyStore(), base: {} });

export const pendingChanges = ({ data, base }) => {
  const upserts = [];
  const present = new Set();
  COLLECTIONS.forEach((collection) => {
    (data[collection] || []).forEach((item) => {
      const key = keyOf(collection, item.id);
      present.add(key);
      const json = stable(item);
      if (base[key] !== json) upserts.push({ key, collection, item, json });
    });
  });
  const deletes = Object.keys(base).filter((key) => !present.has(key));
  return { upserts, deletes };
};

const check = ({ data, error }) => {
  if (error) throw error;
  return data;
};

/** Upload local changes. Returns a function that marks them as saved. */
export const push = async (userId, state) => {
  const { upserts, deletes } = pendingChanges(state);

  for (let i = 0; i < upserts.length; i += 500) {
    check(
      await supabase.from(TABLE).upsert(
        upserts.slice(i, i + 500).map(({ collection, item }) => ({
          user_id: userId,
          collection,
          id: item.id,
          data: item,
        })),
        { onConflict: 'user_id,collection,id' }
      )
    );
  }

  for (const collection of COLLECTIONS) {
    const ids = deletes
      .filter((key) => key.startsWith(`${collection}/`))
      .map((key) => key.slice(collection.length + 1));
    for (let i = 0; i < ids.length; i += 100) {
      check(await supabase.from(TABLE).delete().eq('collection', collection).in('id', ids.slice(i, i + 100)));
    }
  }

  if (!upserts.length && !deletes.length) return null;
  return (current) => {
    const base = { ...current.base };
    upserts.forEach(({ key, json }) => { base[key] = json; });
    deletes.forEach((key) => { delete base[key]; });
    return { ...current, base };
  };
};

export const pull = async () => {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const page = check(
      await supabase.from(TABLE).select('collection,id,data').order('collection').order('id').range(from, from + 999)
    );
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
};

/** Apply server rows, keeping any local change that has not been uploaded yet. */
export const merge = ({ data, base }, rows) => {
  const server = new Map(rows.map((r) => [keyOf(r.collection, r.id), r]));
  const nextBase = {};
  server.forEach((r, key) => { nextBase[key] = stable(r.data); });

  const nextData = {};
  let changed = false;
  COLLECTIONS.forEach((collection) => {
    const local = data[collection] || [];
    const seen = new Set();
    const list = [];
    local.forEach((item) => {
      const key = keyOf(collection, item.id);
      seen.add(key);
      const json = stable(item);
      if (base[key] !== json) list.push(item); // waiting to upload
      else if (server.has(key)) list.push(nextBase[key] === json ? item : server.get(key).data);
      // otherwise it was deleted on another device
    });
    let added = false;
    server.forEach((row, key) => {
      // a key in `base` but not in `local` was deleted here and is waiting to upload
      if (row.collection === collection && !seen.has(key) && !(key in base)) {
        list.push(row.data);
        added = true;
      }
    });
    if (added) list.sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    if (list.length !== local.length || list.some((item, i) => item !== local[i])) changed = true;
    nextData[collection] = list;
  });

  return { data: changed ? nextData : data, base: nextBase };
};
