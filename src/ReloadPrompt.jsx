import AsyncButton from "./components/AsyncButton";
import { useRegisterSW } from 'virtual:pwa-register/react';

export default function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW registrado correctamente:', r);
    },
    onRegisterError(error) {
      console.error('Error al registrar el SW:', error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] p-4 bg-slate-900 text-white rounded-2xl shadow-xl flex items-center gap-3">
      <span className="text-xs font-medium">Hay una nueva versión disponible.</span>
      <AsyncButton loadingLabel="Actualizando..."
        onClick={() => updateServiceWorker(true)}
        className="px-3 py-1 bg-[#1632A6] text-white text-xs font-bold rounded-lg border-0 cursor-pointer"
      >
        Actualizar
      </AsyncButton>
      <button
        onClick={() => setNeedRefresh(false)}
        className="px-2 py-1 bg-transparent text-slate-400 text-xs border-0 cursor-pointer"
      >
        Cerrar
      </button>
    </div>
  );
}