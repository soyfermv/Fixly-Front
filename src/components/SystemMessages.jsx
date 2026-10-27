import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, CircleAlert, X } from 'lucide-react';
import { subscribeMessages, getMessage, dismissMessage } from '../Utils/systemMessages';

export default function SystemMessages() {
  const message = useSyncExternalStore(subscribeMessages, getMessage);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!message) return;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, [message]);

  if (!message) return null;
  const Icon = message.variant === 'success' ? CheckCircle2 : message.variant === 'error' ? CircleAlert : AlertTriangle;
  const color = message.variant === 'success' ? 'bg-emerald-50 text-emerald-600' : message.variant === 'error' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-[#1632A6]';

  return (
    <dialog ref={dialogRef} aria-labelledby="system-message-title" aria-describedby="system-message-body"
      onCancel={event => { event.preventDefault(); dismissMessage(false); }}
      className="fixed inset-0 m-auto w-[90%] max-w-md rounded-[2rem] border border-gray-100 bg-white p-8 text-center shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm">
      <button type="button" aria-label="Cerrar mensaje" onClick={() => dismissMessage(false)} className="absolute right-5 top-5 rounded-full p-2 text-gray-400 hover:bg-gray-100"><X size={20} /></button>
      <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${color}`}><Icon size={30} /></div>
      <h2 id="system-message-title" className="mb-3 text-xl font-bold text-gray-800">{message.title}</h2>
      <p id="system-message-body" className="mb-7 whitespace-pre-line break-words text-sm leading-relaxed text-gray-500">{message.message}</p>
      <div className="flex gap-3">
        {message.confirmation && <button type="button" autoFocus onClick={() => dismissMessage(false)} className="flex-1 rounded-2xl bg-gray-100 py-3 font-bold text-gray-600 hover:bg-gray-200">Cancelar</button>}
        <button type="button" autoFocus={!message.confirmation} onClick={() => dismissMessage(true)} className="flex-1 rounded-2xl bg-[#1632A6] py-3 font-bold text-white shadow-md hover:bg-[#1e40af]">{message.confirmation ? 'Confirmar' : 'Entendido'}</button>
      </div>
    </dialog>
  );
}
