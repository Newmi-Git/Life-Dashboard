import React from 'react';

export default function ProgressBar({ value = 0, color = 'bg-primary-500', showLabel = true }) {
  const v = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${v}%` }} />
      </div>
      {showLabel && <span className="text-xs text-slate-500 dark:text-slate-400 w-9 text-right">{v}%</span>}
    </div>
  );
}
