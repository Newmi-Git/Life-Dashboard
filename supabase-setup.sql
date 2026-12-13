-- Run once in the Supabase SQL Editor. Safe to run again.
-- One row per goal, task, expense and so on. Does not touch any other table.
create table if not exists public.planner_items (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  collection text not null,
  id text not null,
  data jsonb not null,
  primary key (user_id, collection, id)
);

-- Only you can read or change your rows
alter table public.planner_items enable row level security;
drop policy if exists "own rows" on public.planner_items;
create policy "own rows" on public.planner_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Live updates between your phone and PC
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'planner_items'
  ) then
    alter publication supabase_realtime add table public.planner_items;
  end if;
end $$;
