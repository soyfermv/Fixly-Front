import ResidentActionButton from './ResidentActionButton';

export default function ResidentIconButton({ icon, label, className = '', ...props }) {
  return <ResidentActionButton {...props} icon={icon} title={label} aria-label={label} className={`resident-icon-action ${className}`}>{label}</ResidentActionButton>;
}
