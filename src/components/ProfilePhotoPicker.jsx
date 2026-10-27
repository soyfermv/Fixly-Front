import { useEffect, useRef } from 'react';
import { Camera } from 'lucide-react';
import { showMessage } from '../Utils/systemMessages';

export default function ProfilePhotoPicker({ currentPhoto, file, onChange }) {
  const previewRef = useRef(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    previewRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-blue-50 bg-gray-50 text-[#1632A6]">
        {file || currentPhoto ? <img ref={previewRef} src={file ? undefined : currentPhoto} alt="Foto de perfil" className="h-full w-full object-cover" /> : <Camera size={30} />}
      </div>
      <label className="cursor-pointer rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-[#1632A6] hover:bg-blue-100">
        {currentPhoto || file ? 'Cambiar foto' : 'Agregar foto'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => {
          const selected = event.target.files[0];
          event.target.value = '';
          if (!selected) return;
          if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 2 * 1024 * 1024) {
            showMessage('Selecciona una imagen JPG, PNG o WEBP de máximo 2 MB.');
            return;
          }
          onChange(selected);
        }} />
      </label>
      <p className="text-xs text-gray-400">JPG, PNG o WEBP · Máximo 2 MB</p>
    </div>
  );
}
