import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import ResidentIconButton from './ResidentIconButton';
import './resident-dialog.css';

export default function ResidentDialog({ open, onClose, title, subtitle, busy = false, children, className = '', icon }) {
  const ref = useRef(null);
  const HeaderIcon = icon;
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);
  if (!open) return null;
  return createPortal(<dialog ref={ref} className={`resident-dialog ${className}`} aria-labelledby={titleId} onCancel={e => { e.preventDefault(); if (!busy) onClose(); }} onClick={e => { if (e.target === e.currentTarget && !busy) onClose(); }}>
    <div className="resident-dialog__panel">
      <header className="resident-dialog__header"><div className="resident-dialog__heading">{HeaderIcon && <span className="resident-dialog__icon"><HeaderIcon size={20} /></span>}<div><h3 id={titleId}>{title}</h3>{subtitle && <p>{subtitle}</p>}</div></div><ResidentIconButton icon={X} label="Cerrar" disabled={busy} onClick={onClose} /></header>
      <div className="resident-dialog__body">{children}</div>
    </div>
  </dialog>, document.body);
}
