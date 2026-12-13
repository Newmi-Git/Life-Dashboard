# LifePlanner — Personal Life Planner & Management Dashboard

A private personal life planner built with **React + Vite + Tailwind CSS**.
Goals, tasks, habits, calendar, finances (ZAR), a payday shopping planner, bookmarks, notes,
projects and monthly reviews — data syncs through **Supabase** and keeps working offline.

## Phone and PC setup

1. In Supabase, open the **SQL Editor**, paste `supabase-setup.sql` and run it.
2. Under **Authentication → Users**, add your user (tick **Auto Confirm User**). Turn off new sign-ups under **Authentication → Sign In / Providers**.
3. Copy `.env.example` to `.env` and fill in the project URL and publishable key.
4. Deploy (for example on Vercel) with the same two environment variables.
5. Install: on a phone, open the site and choose **Add to Home Screen**; on a PC, use the install icon in Chrome or Edge.

If two devices edit the same item while offline, the last one to upload wins.

## Features

- **Dashboard** — greeting, overall life-goal progress ring, today's tasks (with overdue),
  habit check-ins, monthly money snapshot, payday list, active goals/projects, quick capture,
  recently saved resources and recent activity. Every card links to its section.
- **Goals** — 9 life categories, priorities, deadlines, milestones (auto-progress), planning
  horizons (this week / month / year), completion and history.
- **Tasks** — due dates, priorities, categories, daily/weekly/monthly recurrence
  (completing a recurring task spawns the next occurrence), tabs, search, filters, full history.
- **Habits** — daily check-ins, streaks, best streak, weekly/monthly stats, visual month calendar.
- **Calendar** — month and week views, upcoming deadlines from tasks/goals/projects, custom
  events, reminders and occasions, day detail panel, next-14-days list.
- **Finances** — income & expense tracking in South African Rand (ZAR), monthly budgets with
  budget-vs-actual bars, savings goals with deposits, category donut, 6-month trend chart,
  monthly summaries.
- **Payday planner** — payday shopping list and a separate long-term wishlist; price, category,
  priority, link, notes, purchase status and totals.
- **Bookmarks** — resource library with categories/collections, tags, personal notes, search.
- **Notes & ideas** — masonry notes with categories, pinning, search and filtering.
- **Projects** — status, priority, dates, tasks and milestones with auto-progress, notes, links,
  card and list views.
- **Monthly reviews** — accomplishments, unfinished goals, lessons, improvements and next-month
  priorities, saved forever.
- **Global** — global search across everything, quick-add (task / note / goal / bookmark /
  wishlist / expense / event), light + dark themes, JSON export & import, confirmation before
  destructive actions, useful empty states, sample data you can remove in Settings.
- **Responsive** — desktop sidebar, mobile bottom navigation + "More" sheet, full-screen mobile
  search, safe-area support. Verified at 360 / 390 / 430 / 768 / 1280 px.

## Tech stack

React 18 (JavaScript, functional components + hooks) · Vite 5 · Tailwind CSS 3.4 ·
React Router 6 · Lucide React · Recharts · localStorage.

---

## Running it on Windows (PowerShell + VS Code)

### Option A — run this project (recommended)

The `package.json` pins every dependency, so installation is deterministic.

1. **Install Node.js LTS** (v18 or newer — v20/v22 recommended):
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
   (Or download the LTS installer from <https://nodejs.org> and accept the defaults.)
   Close and reopen PowerShell, then verify:
   ```powershell
   node -v
   npm -v
   ```

2. **Extract this folder** anywhere, e.g. `C:\projects\lifeplanner`, then open it in VS Code:
   ```powershell
   cd C:\projects\lifeplanner
   code .
   ```
   > In PowerShell, `cd` is an alias for `Set-Location`, so both work.

3. **Install dependencies** (Node modules — only needed once):
   ```powershell
   npm install
   ```

4. **Start the development server**:
   ```powershell
   npm run dev
   ```
   Vite prints a local URL (by default `http://localhost:5173/`). Ctrl+Click it, or open it
   in your browser. Edit any file under `src/` and the page hot-reloads.

5. **Build for production** (optional):
   ```powershell
   npm run build      # outputs static files to dist\
   npm run preview    # serves the production build locally
   ```

### Option B — create the project from scratch

If you would rather scaffold it yourself before copying the source files in:

```powershell
# 1. Node.js LTS (skip if installed)
winget install OpenJS.NodeJS.LTS

# 2. Create the Vite React project
cd C:\projects
npm create vite@latest lifeplanner -- --template react
Set-Location .\lifeplanner

# 3. Install runtime dependencies
npm install react-router-dom lucide-react recharts

# 4. Install Tailwind CSS v3 with PostCSS + Autrefixer (versions matter!)
npm install -D tailwindcss@3 postcss autoprefixer

# 5. Generate the Tailwind + PostCSS configs
npx tailwindcss init -p

# 6. Copy the provided files from this project over the scaffold
#    (keep package.json's versions, or replace it with the one included here)
```

Then continue with steps 3–5 from Option A (`npm install`, `npm run dev`).

> **Tailwind version note:** this app targets **Tailwind CSS v3** (`^3.4.17`), which uses
> `tailwind.config.js` + `postcss.config.js` and the `@tailwind base/components/utilities`
> directives in `src/index.css`. The included `package.json` pins it, so a plain
> `npm install` can never pull the incompatible v4 syntax.

## Project structure

```
lifeplanner/
  index.html                  # App shell HTML, fonts, viewport (safe-area aware)
  package.json                # Pinned dependencies & scripts
  vite.config.js              # Vite + React plugin, vendor chunking
  tailwind.config.js          # Design tokens: sage/rust/honey palette, light+dark surfaces
  postcss.config.js           # Tailwind + Autrefixer pipeline
  public/favicon.svg
  src/
    main.jsx                  # React root: Router + AppProvider
    App.jsx                   # All routes
    index.css                 # Tailwind layers + .btn/.card/.input component classes
    context/AppContext.jsx    # Global store, theme, CRUD actions, persistence
    hooks/                    # useLocalStorage, useMediaQuery, useClickOutside
    services/localStore.js    # Storage keys, export/import, validation
    utils/                    # dates, format (ZAR/uid), habits, selectors
    data/                     # categories (icons+colors), realistic seed data
    components/
      common/                 # Modal, ConfirmDialog, EmptyState, Badges, Field, Select…
      layout/                 # Sidebar, TopBar, MobileNav, GlobalSearch, QuickAdd, Layout
      dashboard/               # One widget per dashboard card
      goals/ tasks/ habits/ calendar/ finance/ bookmarks/ notes/ projects/ reviews/
    pages/                    # 12 route pages + NotFound
```

## Data management

- Everything is stored in `localStorage` under `lifeplanner-data-v1` — nothing leaves your
  machine. Refreshing keeps your data; clearing browser data removes it.
- **Settings → Export** downloads a human-readable JSON backup;
  **Import** restores it (with a confirmation).
- The app ships with realistic **sample data** — remove it any time via
  **Settings → Clear all data** (or **Reset to sample data** to get it back).

## Notes

- All amounts are in South African Rand (ZAR) and formatted accordingly (e.g. `R 18 500`).
- Recurring tasks: completing a daily/weekly/monthly task automatically schedules the next
  occurrence and keeps the completed one in history.
- Keyboard: `Enter` saves the quick-capture note; `Esc` closes dialogs; arrow keys move
  through global search results.
