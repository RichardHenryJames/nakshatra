import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../state/store';

/** Matches the dialog's closing animation in app.css. */
const CLOSE_MS = 220;

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Dialog({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { t } = useI18n();
  // The content stays on screen while the dialog slides away.
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    delete dialog.dataset.closing;
    if (open) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    const close = () => {
      delete dialog.dataset.closing;
      if (dialog.open) dialog.close();
      setShown(false);
    };
    if (!dialog.open || document.documentElement.dataset.motion === 'reduced') {
      close();
      return;
    }
    dialog.dataset.closing = '';
    const timer = setTimeout(close, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onClose}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === ref.current && onClose()}>
      {shown && (
        <div className="dialog-body">
          <div className="dialog-head">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}><X aria-hidden /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onClose }: {
  open: boolean; title: string; message: string; confirmLabel: string; onConfirm: () => void; onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p>{message}</p>
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>{t.common.cancel}</button>
        <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Dialog>
  );
}
