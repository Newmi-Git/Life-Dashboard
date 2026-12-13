import React, { useState } from 'react';
import { Zap, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await signIn(email, password);
    if (error) setError(error.message);
    setBusy(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 p-4">
      <div className="card w-full max-w-sm p-6">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Zap className="text-primary-500" size={28} />
          <h1 className="text-2xl font-bold">LifeDash</h1>
        </div>

        {!isConfigured && (
          <div className="mb-4 flex gap-2 items-start bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 rounded-lg p-3 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>Supabase is not configured. Copy <code>.env.example</code> to <code>.env</code> and add your keys, then restart the dev server.</span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
