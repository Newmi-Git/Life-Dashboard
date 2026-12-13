-- ============================================================
-- LIFE DASHBOARD - complete database schema
-- Paste into Supabase SQL Editor and click RUN
-- ============================================================

-- 0. updated_at auto-update trigger
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. GOALS (9 categories, progress, milestones, notes)
create table goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  notes text default '',
  category text not null default 'general',
  priority text not null default 'medium',      -- low | medium | high
  status text not null default 'active',        -- active | completed | archived
  progress integer not null default 0,          -- 0-100
  target_date date,
  completed_at timestamptz,
  planning_year integer,
  planning_month integer,   -- 1-12
  planning_week integer,    -- ISO week number
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_goals_updated before update on goals
  for each row execute function set_updated_at();

-- 2. GOAL MILESTONES
create table goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references goals(id) on delete cascade,
  title text not null,
  is_done boolean not null default false,
  due_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. TASKS
create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  notes text default '',
  scope text not null default 'daily',          -- daily | weekly | monthly
  category text not null default 'general',
  priority text not null default 'medium',
  due_date date,
  is_done boolean not null default false,
  completed_at timestamptz,
  recurrence text not null default 'none',      -- none | daily | weekly | monthly
  recurrence_next date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_tasks_updated before update on tasks
  for each row execute function set_updated_at();

-- 4. TASK COMPLETION HISTORY
create table task_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references tasks(id) on delete cascade,
  completed_on date not null default current_date
);

-- 5. HABITS + daily check-ins
create table habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text default '',
  color text default '#22c55e',
  frequency text not null default 'daily',
  target_days integer not null default 7,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_habits_updated before update on habits
  for each row execute function set_updated_at();

create table habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references habits(id) on delete cascade,
  logged_on date not null default current_date,
  unique(habit_id, logged_on)
);

-- 6. TRANSACTIONS (income + expenses, ZAR)
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'expense',         -- income | expense
  amount numeric(12,2) not null check (amount >= 0),
  category text not null default 'other',
  description text default '',
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- 7. SAVINGS GOALS + BUDGETS
create table savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(12,2) not null,
  saved_amount numeric(12,2) not null default 0,
  target_date date,
  created_at timestamptz not null default now()
);

create table budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  monthly_limit numeric(12,2) not null,
  month integer not null,
  year integer not null,
  unique(user_id, category, month, year)
);

-- 8. PAYDAY SHOPPING LIST + WISHLIST
create table payday_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  price numeric(12,2) not null default 0,
  category text default 'general',
  priority text not null default 'medium',
  is_bought boolean not null default false,
  bought_at timestamptz,
  url text default '',
  notes text default '',
  payday_month integer,
  payday_year integer,
  created_at timestamptz not null default now()
);

create table wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  estimated_price numeric(12,2),
  url text default '',
  notes text default '',
  created_at timestamptz not null default now()
);

-- 9. BOOKMARKS
create table bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  url text not null,
  description text default '',
  category text not null default 'general',
  tags text[] default '{}',
  personal_notes text default '',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_bookmarks_updated before update on bookmarks
  for each row execute function set_updated_at();

-- 10. NOTES / IDEAS
create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text default '',
  category text not null default 'idea',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_notes_updated before update on notes
  for each row execute function set_updated_at();

-- 11. PROJECTS + project tasks
create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text default '',
  status text not null default 'planning',
  priority text not null default 'medium',
  start_date date,
  due_date date,
  linked_note_ids uuid[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_projects_updated before update on projects
  for each row execute function set_updated_at();

create table project_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  is_done boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 12. CALENDAR EVENTS
create table events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  event_date date not null,
  event_time time,
  kind text not null default 'reminder',
  reminder_days integer default 0,
  linked_type text,
  linked_id uuid,
  created_at timestamptz not null default now()
);

-- 13. MONTHLY REVIEWS
create table reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month integer not null,
  year integer not null,
  achievements text default '',
  unfinished_goals text default '',
  lessons_learned text default '',
  to_improve text default '',
  next_month_priorities text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, month, year)
);
create trigger trg_reviews_updated before update on reviews
  for each row execute function set_updated_at();

-- 14. USER SETTINGS
create table user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'light',
  payday_day integer default 25,
  monthly_income numeric(12,2) default 0,
  currency text not null default 'ZAR',
  data jsonb default '{}',
  updated_at timestamptz not null default now()
);
create trigger trg_user_settings_updated before update on user_settings
  for each row execute function set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY: every table locked to your login only
-- ============================================================
alter table goals              enable row level security;
alter table goal_milestones    enable row level security;
alter table tasks              enable row level security;
alter table task_completions   enable row level security;
alter table habits             enable row level security;
alter table habit_logs         enable row level security;
alter table transactions       enable row level security;
alter table savings_goals      enable row level security;
alter table budgets            enable row level security;
alter table payday_items       enable row level security;
alter table wishlist           enable row level security;
alter table bookmarks          enable row level security;
alter table notes              enable row level security;
alter table projects           enable row level security;
alter table project_tasks      enable row level security;
alter table events             enable row level security;
alter table reviews            enable row level security;
alter table user_settings      enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'goals','goal_milestones','tasks','task_completions','habits','habit_logs',
    'transactions','savings_goals','budgets','payday_items','wishlist',
    'bookmarks','notes','projects','project_tasks','events','reviews','user_settings'
  ] loop
    execute format('create policy "own rows" on %I
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);', t);
  end loop;
end $$;
