import { LoaderCircle } from 'lucide-react';
import './resident-actions.css';

export default function ResidentActionButton({ children, icon: Icon, loading = false, disabled = false, tone = 'secondary', className = '', type = 'button', ...props }) {
  return <button {...props} type={type} disabled={disabled || loading} aria-busy={loading} className={`resident-action resident-action--${tone} ${className}`}>
    {loading ? <LoaderCircle size={17} className="resident-action__spinner" aria-hidden="true" /> : Icon ? <Icon size={17} aria-hidden="true" /> : null}
    <span>{children}</span>
  </button>;
}
