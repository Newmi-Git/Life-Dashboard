import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <Icon size={40} className="text-slate-300 dark:text-slate-600 mb-3" />
      <h3 className="font-medium text-slate-700 dark:text-slate-200">{title}</h3>
      {message && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
