import { useState } from 'react';
import { X } from 'lucide-react';
import ProfilePhotoPicker from './ProfilePhotoPicker';
import { updatePerfil } from '../services/authServiceTemp';
import { syncOwnProfile } from '../Utils/profileSession';
import { showMessage } from '../Utils/systemMessages';

export default function AdminPhotoModal({ user, onClose }) {
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!file || saving) return;
    setSaving(true);
    try {
      const data = new FormData();
      data.append('foto_perfil', file);
      const response = await updatePerfil(data);
      syncOwnProfile(response.data.usuario);
      onClose();
      showMessage('Tu foto de perfil se actualizó correctamente.', { title: 'Foto guardada', variant: 'success' });
    } catch (error) {
      const data = error.response?.data;
      showMessage(Object.values(data?.errors ?? {}).flat().join('\n') || data?.message || 'No se pudo guardar tu foto. Vuelve a intentarlo.', { title: 'No se pudo guardar', variant: 'error' });
    } finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="admin-photo-title" className="relative w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl">
        <button aria-label="Cerrar" disabled={saving} onClick={onClose} className="absolute right-5 top-5 rounded-full p-2 text-gray-400 hover:bg-gray-100"><X size={20} /></button>
        <h2 id="admin-photo-title" className="mb-6 text-xl font-bold text-gray-800">Mi foto de perfil</h2>
        <ProfilePhotoPicker currentPhoto={user?.foto_perfil} file={file} onChange={setFile} />
        <button onClick={save} disabled={!file || saving} className="mt-6 w-full rounded-2xl bg-[#1632A6] py-3 font-bold text-white disabled:opacity-50">{saving ? 'Guardando...' : 'Guardar foto'}</button>
      </div>
    </div>
  );
}
