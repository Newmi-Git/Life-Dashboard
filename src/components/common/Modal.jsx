import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZES = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' };

/**
 * Responsive modal: centered dialog on desktop, bottom sheet on mobile.
 * Rendered through a portal so it escapes any scroll containers.
 */
export default function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 animate-overlay-in bg-black/45" onClick={onClose} />
      <div
        className={`relative flex max-h-[92dvh] w-full flex-col animate-sheet-in rounded-t-2xl border border-line bg-card shadow-sheet sm:max-h-[86dvh] sm:animate-scale-in sm:rounded-2xl sm:border-line-dark/60 dark:border-line-dark dark:bg-card-dark ${SIZES[size]}`}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 pb-3 pt-4 dark:border-line-dark sm:px-6 sm:pt-5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-ink dark:text-ink-dark">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-ink/50 dark:text-ink-dark/50">{subtitle}</p>
            )}
          </div>
          <button onClick={onClose} className="btn-icon" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-2 rounded-b-2xl border-t border-line bg-surface/60 px-5 py-3 dark:border-line-dark dark:bg-surface-dark/40 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
