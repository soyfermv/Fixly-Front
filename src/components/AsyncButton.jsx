import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { showMessage } from '../Utils/systemMessages';
import { createAsyncAction } from '../Utils/asyncAction';

// Sigue la promesa de la acción para cubrir toda la operación, incluida su recarga.
export default function AsyncButton({ onClick, children, disabled, loadingLabel = 'Procesando...', className = '', style, type = 'button', ...props }) {
  const [pending, setPending] = useState(false);
  const [runAction] = useState(() => createAsyncAction(setPending));
  const handleClick = async event => {
    if (disabled) return;
    try {
      await runAction(() => onClick?.(event));
    } catch (error) {
      showMessage(error.response?.data?.message || error.message || 'No se pudo completar la operación.', { title: 'No se pudo completar', variant: 'error' });
    }
  };
  return (
    <button {...props} type={type} onClick={handleClick} disabled={disabled || pending} aria-busy={pending || props['aria-busy']}
      aria-label={pending ? loadingLabel : props['aria-label']}
      className={`${className} disabled:cursor-wait disabled:opacity-60`} style={{ ...style, position: 'relative' }}>
      <span className={pending ? 'invisible inline-flex items-center justify-center gap-2' : 'contents'}>{children}</span>
      {pending && <span className="absolute inset-0 flex items-center justify-center gap-2 px-1"><Loader2 size={18} className="shrink-0 animate-spin" aria-hidden="true" /><span className={props.title ? 'sr-only' : 'truncate text-xs'}>{loadingLabel}</span></span>}
    </button>
  );
}
