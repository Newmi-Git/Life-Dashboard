import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="card flex flex-col items-center justify-center py-16 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-50 text-sage-600 dark:bg-sage-500/10 dark:text-sage-300">
        <Compass size={26} />
      </span>
      <h1 className="text-lg font-semibold text-ink dark:text-ink-dark">Page not found</h1>
      <p className="mt-1 max-w-xs text-sm text-ink/50 dark:text-ink-dark/50">
        That section doesn’t exist — it may have been renamed or removed.
      </p>
      <Link to="/" className="btn-primary btn-sm mt-5">
        Back to the dashboard
      </Link>
    </div>
  );
}
