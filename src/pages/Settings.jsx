import { useRef, useState } from 'react';
import { Sun, Moon, Download, Upload, RotateCcw, Trash2, Banknote, Database, Info, FileJson, LogOut } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { downloadStoreJSON, readJSONFile, estimateStorageKB, STORAGE_KEY } from '../services/localStore';
import { todayISO } from '../utils/dates';
import { plural } from '../utils/format';

export default function Settings() {
  const { data, theme, setTheme, replaceAll, resetToSample, clearAll, user, syncStatus, logOut } = useApp();
  const [confirm, setConfirm] = useState(null);
  const [importMsg, setImportMsg] = useState(null);
  const fileRef = useRef(null);

  // Data saved by the earlier, browser-only version of the app
  const oldData = window.localStorage.getItem(STORAGE_KEY);
  const importOldData = () =>
    setConfirm({
      title: 'Copy this browser’s old data?',
      message: 'The data saved here before cloud sync will replace everything in your account, on every device.',
      confirmLabel: 'Replace data',
      action: () => {
        let ok = false;
        try {
          ok = replaceAll(JSON.parse(oldData));
        } catch {
          /* unreadable */
        }
        setImportMsg(
          ok
            ? { type: 'ok', text: 'Old data copied to your account.' }
            : { type: 'error', text: 'No usable old data was found. Nothing changed.' }
        );
      },
    });

  const counts = [
    ['goals', data.goals],
    ['tasks', data.tasks],
    ['habits', data.habits],
    ['income entries', data.income],
    ['expenses', data.expenses],
    ['budgets', data.budgets],
    ['savings goals', data.savingsGoals],
    ['wishlist items', data.wishlist],
    ['bookmarks', data.bookmarks],
    ['notes', data.notes],
    ['projects', data.projects],
    ['reviews', data.reviews],
    ['events', data.events],
  ];

  const handleImport = async (file) => {
    setImportMsg(null);
    try {
      const parsed = await readJSONFile(file);
      setConfirm({
        title: 'Import this backup?',
        message: `“${file.name}” (${estimateStorageKB(parsed)} KB) will replace everything currently in the app. Export first if you want to keep what is here now.`,
        confirmLabel: 'Replace data',
        danger: true,
        action: () => {
          const ok = replaceAll(parsed);
          setImportMsg(
            ok
              ? { type: 'ok', text: 'Backup imported successfully.' }
              : { type: 'error', text: 'That file did not contain recognisable LifePlanner data. Nothing changed.' }
          );
        },
      });
    } catch (err) {
      setImportMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Appearance, data management and about" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Appearance */}
        <section className="card p-5">
          <h2 className="section-title mb-3">Appearance</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTheme('light')}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors ${
                theme === 'light'
                  ? 'border-sage-500 bg-sage-500/5 dark:border-sage-400/70'
                  : 'border-line hover:border-sage-300 dark:border-line-dark dark:hover:border-sage-700'
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-ink shadow-inner">
                <Sun size={19} />
              </span>
              <span className="text-sm font-medium text-ink dark:text-ink-dark">Light</span>
              <span className="h-1.5 w-8 rounded-full bg-line dark:bg-line-dark" />
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors ${
                theme === 'dark'
                  ? 'border-sage-500 bg-sage-500/5 dark:border-sage-400/70'
                  : 'border-line hover:border-sage-300 dark:border-line-dark dark:hover:border-sage-700'
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-dark text-ink-dark shadow-inner">
                <Moon size={19} />
              </span>
              <span className="text-sm font-medium text-ink dark:text-ink-dark">Dark</span>
              <span className="h-1.5 w-8 rounded-full bg-sage-500" />
            </button>
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-ink/45 dark:text-ink-dark/45">
            <Banknote size={13} />
            Currency is fixed to South African Rand (ZAR).
          </p>
        </section>

        {/* Data */}
        <section className="card p-5">
          <h2 className="section-title mb-3">Data</h2>
          <p className="mb-4 text-xs leading-relaxed text-ink/50 dark:text-ink-dark/50">
            Synced to your Supabase account, with a copy on this device — {estimateStorageKB(data)} KB.{' '}
            {syncStatus.pending ? `${syncStatus.pending} change(s) waiting to upload.` : 'Everything is uploaded.'}
          </p>
          <div className="space-y-2">
            <button
              className="btn-secondary btn-sm w-full justify-start"
              onClick={() => downloadStoreJSON(data, `lifeplanner-backup-${todayISO()}.json`)}
            >
              <Download size={14} />
              Export all data (JSON)
            </button>
            <button className="btn-secondary btn-sm w-full justify-start" onClick={() => fileRef.current?.click()}>
              <Upload size={14} />
              Import backup…
            </button>
            {oldData && (
              <button className="btn-secondary btn-sm w-full justify-start" onClick={importOldData}>
                <Database size={14} />
                Copy data saved in this browser
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImport(f);
                e.target.value = '';
              }}
            />
            <button
              className="btn-secondary btn-sm w-full justify-start"
              onClick={() =>
                setConfirm({
                  title: 'Reset to sample data?',
                  message: 'Your current data will be replaced by the original sample data. Export first if you want to keep it.',
                  confirmLabel: 'Reset',
                  action: resetToSample,
                })
              }
            >
              <RotateCcw size={14} />
              Reset to sample data
            </button>
            <button
              className="btn-danger btn-sm w-full justify-start"
              onClick={() =>
                setConfirm({
                  title: 'Clear all data?',
                  message: 'Every goal, task, habit, transaction, note, bookmark, project and review will be deleted permanently. This cannot be undone.',
                  confirmLabel: 'Delete everything',
                  action: clearAll,
                })
              }
            >
              <Trash2 size={14} />
              Clear all data
            </button>
          </div>
          {importMsg && (
            <p
              className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
                importMsg.type === 'ok'
                  ? 'bg-sage-500/10 text-sage-700 dark:bg-sage-400/10 dark:text-sage-300'
                  : 'bg-rust-50 text-rust-700 dark:bg-rust-600/15 dark:text-rust-300'
              }`}
            >
              {importMsg.text}
            </p>
          )}
        </section>

        {/* Account */}
        <section className="card p-5 lg:col-span-2">
          <h2 className="section-title mb-3">Account</h2>
          <p className="mb-3 text-xs text-ink/55 dark:text-ink-dark/55">Signed in as {user.email}</p>
          <button className="btn-secondary btn-sm" onClick={logOut}>
            <LogOut size={14} />
            Sign out
          </button>
        </section>

        {/* Storage stats */}
        <section className="card p-5 lg:col-span-2">
          <h2 className="section-title mb-3 flex items-center gap-1.5">
            <Database size={12} />
            What’s stored
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4 lg:grid-cols-7">
            {counts.map(([label, arr]) => (
              <p key={label} className="text-xs text-ink/55 dark:text-ink-dark/55">
                <span className="tabular font-semibold text-ink/85 dark:text-ink-dark/85">{(arr || []).length}</span>{' '}
                {label}
              </p>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="card p-5 lg:col-span-2">
          <h2 className="section-title mb-2 flex items-center gap-1.5">
            <Info size={12} />
            About
          </h2>
          <p className="text-xs leading-relaxed text-ink/55 dark:text-ink-dark/55">
            LifePlanner · Personal edition · v1.0.0 — a private life planner that works offline, covering
            goals, tasks, habits, calendar, finances, payday planning, resources, notes, projects and
            monthly reviews. Built with React, Vite, Tailwind CSS, React Router, Lucide and Recharts;
            data syncs to your Supabase account ({plural(Object.keys(data).length, 'collection')}).
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink/35 dark:text-ink-dark/35">
            <FileJson size={11} />
            Backups export as human-readable JSON.
          </p>
        </section>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.confirmLabel}
        danger={confirm?.danger !== false}
        onConfirm={() => confirm?.action?.()}
      />
    </>
  );
}
