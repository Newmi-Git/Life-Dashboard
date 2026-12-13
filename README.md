# LifeDash — Personal Life Dashboard

A personal life planning & management PWA. React + Vite + Tailwind, syncing to **Supabase** so your phone and PC share the same data. All money is **ZAR**.

## Modules

Dashboard · Life Goals (9 categories + milestones + yearly/monthly/weekly planning) · Tasks (daily/weekly/monthly, recurring) · Habits (check-ins, streaks, calendar heatmap) · Finance (transactions, budgets, savings goals, Payday shopping list, Wishlist) · Calendar (month/week, events & deadlines) · Projects (card + list views, tasks, linked notes) · Bookmarks (categories, tags, favorites) · Notes/Ideas (6 categories, pinning) · Monthly Review · Settings (theme, payday day, export/import, account).

---

## Setup (one-time)

### 1. Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor** → paste the contents of `supabase-schema.sql` → **Run**. This creates all tables + row-level security that locks every row to your login.
3. **Authentication → Users → Add user** → your email + password, tick **Auto Confirm User**.
4. **Project Settings → API** → copy the **Project URL** and the **publishable key** (`sb_publishable_...`).

> Never put the `sb_secret_...` key in this app — only the publishable key is safe client-side.

### 2. Run locally (Windows PowerShell)

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
# close & reopen PowerShell
cd Documents
git clone <your-repo-url> life-dashboard
cd life-dashboard
npm install
Copy-Item .env.example .env
notepad .env    # paste your two keys
npm run dev
```

Open http://localhost:5173 → sign in.

### 3. Deploy to Vercel (so your phone can use it)

```powershell
git add -A
git commit -m "Life dashboard"
git push    # after adding your GitHub remote
```

Then at [vercel.com](https://vercel.com): sign in with GitHub → Import the repo → add **Environment Variables** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (same two keys) → **Deploy**. You get a permanent URL; every `git push` redeploys automatically.

### 4. Install as an app

- **Phone:** open the URL in Chrome/Safari → menu → **Add to Home Screen** → log in once. Icon on your home screen, fullscreen, works offline.
- **PC:** open the URL in Chrome/Edge → install icon in the address bar → standalone desktop app.

---

## Applying the patch file

If your repo already contains some files, apply the patch on top:

```powershell
git apply --3way life-dashboard.patch
npm install
```

`--3way` merges cleanly around your existing changes. If it reports conflicts, they are plain-text diffs — resolve like any merge conflict, or copy the file from the zip instead.

## Backup & sync

- Everything saves to Supabase instantly — phone and PC always match, data survives losing any device.
- **Settings → Export** downloads a full JSON snapshot anytime; **Import** restores it.
- Works offline (PWA caching); changes sync when you reconnect.
