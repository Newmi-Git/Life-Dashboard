import React, { useRef, useState } from 'react';
import {
  Moon, Sun, CalendarDays, Wallet, Download, Upload, LogOut, Info,
  Trash2, CheckCircle2
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { fmtZAR, todayStr } from '../utils/format';

const TABLES = ['bookmarks', 'notes', 'projects', 'projectTasks', 'reviews', 'goals', 'tasks', 'transactions', 'paydayItems', 'events', 'habits', 'habitLogs', 'savingsGoals', 'wishlist'];

export default function Settings() {
  const { settings, saveSettings, bookmarks, notes, projects, projectTasks, reviews, goals, tasks, transactions, paydayItems, events, habits, habitLogs, savingsGoals, wishlist } = useData();
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();

  const [paydayDay, setPaydayDay] = useState(settings.payday_day ?? 25);
  const [monthlyIncome, setMonthlyIncome] = useState(settings.monthly_income ?? 0);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [importFile, setImportFile] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [deleteAllFinalOpen, setDeleteAllFinalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deletingAll, setDeletingAll] = useState(false);

  const handles = { bookmarks, notes, projects, projectTasks, reviews, goals, tasks, transactions, paydayItems, events, habits, habitLogs, savingsGoals, wishlist };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    setSettingsSaved(false);
    try {
      await saveSettings({
        payday_day: Math.min(31, Math.max(1, Number(paydayDay) || 1)),
        monthly_income: Number(monthlyIncome) || 0,
      });
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    } catch (err) {
      alert('Failed to save settings: ' + err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleExport = () => {
    const payload = { exported_at: new Date().toISOString() };
    TABLES.forEach((key) => { payload[key] = handles[key].rows || []; });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-dashboard-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFile(file);
    setImportOpen(true);
    e.target.value = '';
  };

  const handleImport = async () => {
    if (!importFile || importing) return;
    setImporting(true);
    try {
      const text = await importFile.text();
      const data = JSON.parse(text);
      let total = 0;
      for (const key of TABLES) {
        const rows = data[key];
        if (!Array.isArray(rows) || rows.length === 0) continue;
        for (const row of rows) {
          const clean = { ...row };
          delete clean.id;
          delete clean.user_id;
          delete clean.created_at;
          delete clean.updated_at;
          await handles[key].add(clean);
          total += 1;
        }
      }
      alert(`Import complete: ${total} rows added.`);
      setImportOpen(false);
      setImportFile(null);
    } catch (err) {
      alert('Import failed: ' + err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (deletingAll) return;
    setDeletingAll(true);
    try {
      for (const key of TABLES) {
        const rows = handles[key].rows || [];
        for (const row of rows) await handles[key].remove(row.id);
      }
    } catch (err) {
      alert('Failed to delete all data: ' + err.message);
    } finally {
      setDeletingAll(false);
      setConfirmText('');
      setDeleteAllFinalOpen(false);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Preferences, data and account</p>
      </div>

      {/* 1. Preferences */}
      <div className="card p-4 space-y-4">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Preferences</h2>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />} Dark mode
          </span>
          <button
            onClick={toggle}
            className={`relative h-6 w-11 rounded-full transition-colors ${theme === 'dark' ? 'bg-primary-600' : 'bg-slate-300'}`}
            title="Toggle dark mode"
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${theme === 'dark' ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label flex items-center gap-1.5"><CalendarDays size={14} /> Payday day of month (1-31)</label>
            <input
              className="input"
              type="number"
              min={1}
              max={31}
              value={paydayDay}
              onChange={(e) => setPaydayDay(e.target.value)}
            />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Wallet size={14} /> Monthly income</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">R</span>
              <input
                className="input pl-8"
                type="number"
                min={0}
                step="0.01"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">Currently: {fmtZAR(monthlyIncome)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-700 dark:text-slate-200">Currency:</span>
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300">ZAR (fixed)</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-primary" onClick={handleSaveSettings} disabled={savingSettings}>
            {savingSettings ? 'Saving...' : 'Save Preferences'}
          </button>
          {settingsSaved && (
            <span className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 size={15} /> Saved
            </span>
          )}
        </div>
      </div>

      {/* 2. Data management */}
      <div className="card p-4 space-y-3">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Data Management</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Export a full JSON backup of all your data, or import a previous backup. Importing adds the rows on top of your existing data.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button className="btn btn-ghost" onClick={handleExport}>
            <Download size={16} /> Export Backup
          </button>
          <button className="btn btn-ghost" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFilePick}
          />
        </div>
        {importFile && (
          <p className="text-xs text-slate-400">Selected: {importFile.name} (not imported yet)</p>
        )}
      </div>

      {/* 3. Account */}
      <div className="card p-4 space-y-3">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Account</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Signed in as <span className="font-medium">{user?.email || 'unknown'}</span>
        </p>
        <button className="btn btn-danger" onClick={() => signOut()}>
          <LogOut size={16} /> Log out
        </button>
      </div>

      {/* 4. About */}
      <div className="card p-4 space-y-3">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <Info size={16} /> About
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Life Dashboard — your personal life management app. Version 1.0.0.</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          See the project README in the repository root for setup instructions, the tech stack and feature docs.
        </p>
        <button
          className="btn btn-danger"
          onClick={() => { setConfirmText(''); setDeleteAllOpen(true); }}
        >
          <Trash2 size={16} /> Delete all data
        </button>
      </div>

      {/* Import confirmation */}
      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Import backup?">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will <strong>add</strong> the rows from <span className="font-medium">{importFile?.name}</span> to your existing data.
          Existing records are not replaced or removed. This action cannot be undone automatically.
        </p>
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn btn-ghost" onClick={() => setImportOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleImport} disabled={importing}>
            {importing ? 'Importing...' : 'Yes, import data'}
          </button>
        </div>
      </Modal>

      {/* Delete all: step 1 */}
      <ConfirmDialog
        open={deleteAllOpen}
        onClose={() => setDeleteAllOpen(false)}
        title="Delete ALL data?"
        message="Every bookmark, note, project, review, task, transaction, habit and more will be permanently deleted. You will be asked to confirm again."
        onConfirm={() => setDeleteAllFinalOpen(true)}
      />

      {/* Delete all: step 2 with typed confirmation */}
      <Modal open={deleteAllFinalOpen} onClose={() => setDeleteAllFinalOpen(false)} title="Final confirmation">
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
          Type <strong>DELETE</strong> below to permanently erase all of your data across every table.
        </p>
        <input
          className="input"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="Type DELETE"
        />
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn btn-ghost" onClick={() => setDeleteAllFinalOpen(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteAll} disabled={confirmText !== 'DELETE' || deletingAll}>
            {deletingAll ? 'Deleting...' : 'Delete everything'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
