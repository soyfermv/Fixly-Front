import { Loader2 } from 'lucide-react';

export default function ListLoading({ overlay = false }) {
  return (
    <div role="status" aria-live="polite" aria-label="Cargando listado"
      className={overlay
        ? 'absolute inset-0 z-20 flex min-h-[260px] items-center justify-center rounded-[inherit] bg-white/90 backdrop-blur-sm'
        : 'flex min-h-[260px] w-full items-center justify-center rounded-2xl bg-white'}>
      <div className="flex flex-col items-center gap-3 py-10 text-[#1632A6]">
        <Loader2 size={32} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span className="text-sm font-medium text-gray-500">Cargando datos...</span>
      </div>
    </div>
  );
}
