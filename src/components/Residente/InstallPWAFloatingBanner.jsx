import AsyncButton from "../AsyncButton";
import React, { useState, useEffect } from "react";
import { pendingInstallPrompt, clearInstallPrompt } from "../../Utils/pwaInstall";
import { Download, X } from "lucide-react";

export default function InstallPWAFloatingBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setDeferredPrompt(pendingInstallPrompt());
      const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      setShowBanner(!installed && Boolean(pendingInstallPrompt()));
    };
    refresh();
    window.addEventListener('fixly-install-ready', refresh);
    return () => window.removeEventListener('fixly-install-ready', refresh);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Lanza la ventana emergente nativa del sistema operativo/navegador
    await deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowBanner(false);
    }
    clearInstallPrompt();
    setDeferredPrompt(null);
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] w-[90%] max-w-md animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-slate-900 text-white p-4 pr-12 rounded-2xl shadow-2xl border border-slate-700/80 flex items-center justify-between gap-3 relative backdrop-blur-md">
        
        {/* Botón para cerrar */}
        <button
          onClick={() => setShowBanner(false)}
          className="absolute top-3 right-3 text-white/50 hover:text-white p-1 rounded-lg transition-colors"
          aria-label="Cerrar"
        >
          <X size={16} />
        </button>

        {/* Texto e Icono */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl">
            <Download size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-300">
              Todo desde un solo lugar.
            </p>
            <p className="text-sm font-bold text-white">
              ¡Instala Fixly ahora!
            </p>
          </div>
        </div>

        {/* Botón de Acción */}
        <AsyncButton loadingLabel="Instalando..."
          onClick={handleInstallClick}
          className="bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all whitespace-nowrap"
        >
          Instalar
        </AsyncButton>

      </div>
    </div>
  );
}
