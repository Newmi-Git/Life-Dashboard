import { useEffect, useState } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { AppProvider } from './AppContext';

const LAST_USER = 'lifeplanner-last-user';

/** Shows the sign-in screen until there is a user, then starts the app for that user. */
export default function AuthGate({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!isConfigured);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isConfigured) return undefined;
    const accept = (session) => {
      let next = session?.user ? { id: session.user.id, email: session.user.email } : null;
      try {
        if (next) window.localStorage.setItem(LAST_USER, JSON.stringify(next));
        // An expired session cannot be refreshed offline, so keep the last user signed in
        else if (!navigator.onLine) next = JSON.parse(window.localStorage.getItem(LAST_USER));
      } catch {
        /* storage unavailable */
      }
      setUser(next);
      setReady(true);
    };
    supabase.auth.getSession().then(({ data }) => accept(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => accept(session));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Match the app's saved theme on the sign-in screen
  useEffect(() => {
    let theme = null;
    try {
      theme = JSON.parse(window.localStorage.getItem('lifeplanner-theme-v1'));
    } catch {
      /* use the system setting */
    }
    const dark = theme ? theme === 'dark' : window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', Boolean(dark));
  }, []);

  const signOut = async () => {
    try {
      window.localStorage.removeItem(LAST_USER);
    } catch {
      /* storage unavailable */
    }
    await supabase.auth.signOut({ scope: 'local' });
    setUser(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error: failed } = await supabase.auth.signInWithPassword(form);
    if (failed) setError(failed.message);
    setBusy(false);
  };

  if (!ready) return null;

  if (user) {
    return (
      <AppProvider key={user.id} user={user} signOut={signOut}>
        {children}
      </AppProvider>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm p-6">
        <div className="mb-5 flex items-center justify-center gap-2">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <h1 className="text-xl font-bold">LifePlanner</h1>
        </div>
        {!isConfigured ? (
          <p className="text-sm">
            Supabase is not set up. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code>.env</code> file (or your host’s environment variables), then restart or redeploy.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" className="input" type="email" autoComplete="email" required
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" className="input" type="password" autoComplete="current-password" required
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            {error && <p className="field-error">{error}</p>}
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
