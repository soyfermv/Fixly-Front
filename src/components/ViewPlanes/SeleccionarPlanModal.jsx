import { X } from 'lucide-react';
import CatalogoPlanes from './CatalogoPlanes';

export default function SeleccionarPlanModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div role="dialog" aria-modal="true" aria-label="Planes de Fixly" className="relative w-full max-w-6xl rounded-3xl bg-[#142130] p-8 max-h-[90vh] overflow-y-auto">
        <button type="button" aria-label="Cerrar planes" onClick={onClose} className="absolute right-3 top-3 text-white p-2"><X size={20} /></button>
        <CatalogoPlanes onClose={onClose} />
      </div>
    </div>
  );
}
