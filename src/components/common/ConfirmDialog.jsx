import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

/**
 * Confirmation for destructive actions.
 * danger=true renders the confirm button in rust red.
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  danger = true,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button className="btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button
            className={danger ? 'btn-danger btn-sm' : 'btn-primary btn-sm'}
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rust-50 text-rust-600 dark:bg-rust-600/15 dark:text-rust-300">
          <AlertTriangle size={20} />
        </span>
        <p className="text-sm leading-relaxed text-ink/70 dark:text-ink-dark/70">{message}</p>
      </div>
    </Modal>
  );
}
