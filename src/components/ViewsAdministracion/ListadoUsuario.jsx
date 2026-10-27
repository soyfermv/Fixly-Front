import ListLoading from "../ListLoading";
import React, { useState, useEffect } from 'react';
import { getUsuarios, createUsuario, updateUsuario, deleteUsuario } from '../../services/authServiceTemp';
import { UserPlus, Search, Pencil, Trash2, Mail } from 'lucide-react';
import UsuarioFormModal from './UsuarioFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import Pagination from '../Paginacion';
import { showMessage } from '../../Utils/systemMessages';
import { syncOwnProfile } from '../../Utils/profileSession';

/* ── Paleta de avatares por inicial ── */
const AVATAR_COLORS = [
  { bg: '#EEF0FF', text: '#3730A3' },
  { bg: '#ECFDF5', text: '#065F46' },
  { bg: '#FFF7ED', text: '#9A3412' },
  { bg: '#FDF4FF', text: '#7E22CE' },
  { bg: '#EFF6FF', text: '#1E40AF' },
];

const avatarColor = (name = '') => {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

const initials = (nombre = '', apellido = '') =>
  `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();

/* ── Badge de rol ── */
const ROL_STYLES = {
  Administrador: { bg: '#EEF0FF', color: '#3730A3' },
  Residente:     { bg: '#ECFDF5', color: '#065F46' },
  Vigilante:     { bg: '#EFF6FF', color: '#1E40AF' },
};

const RolBadge = ({ nombre }) => {
  const style = ROL_STYLES[nombre] ?? { bg: '#F3F4F6', color: '#374151' };
  return (
    <span style={{
      display: 'inline-block',
      background: style.bg,
      color: style.color,
      fontSize: '12px',
      fontWeight: 600,
      padding: '3px 12px',
      borderRadius: '20px',
    }}>
      {nombre}
    </span>
  );
};

const ListadoUsuario = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loadingTable, setLoadingTable] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(() => Number(localStorage.getItem('usuarios_perPage')) || 5);

  useEffect(() => { fetchUsuarios(); }, []);

  const fetchUsuarios = async () => {
    try {
      setLoadingTable(true);
      const res = await getUsuarios();
      setUsuarios(res.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setLoadingTable(false);
    }
  };

  const indexOfLast  = currentPage * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;
  const currentUsers = usuarios.slice(indexOfFirst, indexOfLast);
  const totalPages   = Math.ceil(usuarios.length / usersPerPage);

  const handlePageSizeChange = (newSize) => {
    setUsersPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('usuarios_perPage', newSize);
  };

  const handleSave = async (formData) => {
    try {
      if (modalMode === 'add') {
        await createUsuario(formData);
      } else {
        const response = await updateUsuario(selectedUser.id, formData);
        syncOwnProfile(response.data.usuario);
      }
      await fetchUsuarios();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar usuario:', error.response?.data || error.message);
      const response = error.response?.data;
      showMessage(Object.values(response?.errors ?? {}).flat().join('\n') || response?.message || 'No se pudo guardar al usuario.', { title: 'Error al guardar', variant: 'error' });
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true); setDeleteError('');
    try {
      await deleteUsuario(selectedUser.id);
      await fetchUsuarios();
      setIsDeleteOpen(false);
    } catch (error) {
      setDeleteError(error.response?.data?.message || 'No se pudo eliminar. Vuelve a intentarlo.');
    } finally { setDeleting(false); }
  };
  const handleOpenAdd    = ()     => { setModalMode('add');  setSelectedUser(null); setIsFormOpen(true); };
  const handleOpenEdit   = (user) => { setModalMode('edit'); setSelectedUser(user); setIsFormOpen(true); };
  const handleOpenDelete = (user) => { setSelectedUser(user); setDeleteError(''); setIsDeleteOpen(true); };

  return (
    <div className="w-full p-4 md:p-6 bg-gray-100 min-h-screen font-sans">
      <div aria-busy={loadingTable} className="bg-white rounded-[2rem] p-6 md:p-10 shadow-xl border border-gray-100 relative min-h-[260px]">
        {loadingTable && <ListLoading overlay />}

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-10">
          <select className="bg-gray-100 text-gray-600 py-2 md:py-3 px-4 md:px-6 rounded-2xl outline-none w-full md:w-40 font-medium cursor-pointer text-sm md:text-base">
            <option>Todos</option>
          </select>

          <div className="relative flex-grow w-full md:w-auto">
            <input type="text" className="w-full bg-gray-100 py-2 md:py-3 pl-10 pr-4 md:pr-6 rounded-2xl outline-none text-gray-600 placeholder-gray-400 text-sm md:text-base" placeholder="Buscar por nombre o correo..." />
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          <button className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-colors text-sm md:text-base w-full md:w-auto">Filtrar</button>
          <button onClick={handleOpenAdd} className="flex items-center justify-center gap-2 bg-[#1632A6] hover:bg-[#1e40af] text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-semibold transition-all shadow-lg text-sm md:text-base w-full md:w-auto">
            <span className="whitespace-nowrap">Agregar usuario</span><UserPlus size={18} />
          </button>
        </div>

        {/* 🔥 TABLA CON OVERLAY */}
        <div className="relative overflow-x-auto scrollbar-hide">
          

          <table className="w-full table-auto border-separate border-spacing-y-3">
            <thead>
              <tr className="text-gray-600 text-xs md:text-sm font-bold uppercase tracking-wider">
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-left">Nombre</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center">Correo Electrónico</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center">Rol</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center">Número celular</th>
                <th className="py-3 px-6 bg-gray-50 rounded-xl text-center">Opciones</th>
              </tr>
            </thead>

            <tbody>
              {currentUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                currentUsers.map((user) => {
                  const av  = avatarColor(user.nombre);
                  const ini = initials(user.nombre, user.apellido_paterno);
                  const rolNombre = user.rol?.nombre ?? user.id_rol;

                  return (
                    <tr key={user.id} className="bg-gray-50 group">
                      <td className="py-3 px-6 rounded-l-2xl whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div style={{
                            width: 36, height: 36, borderRadius: 10,
                            background: av.bg, color: av.text,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 12, fontWeight: 700, flexShrink: 0,
                          }}>
                            {user.foto_perfil ? <img src={user.foto_perfil} alt={`Foto de ${user.nombre}`} className="h-full w-full rounded-[10px] object-cover" /> : ini}
                          </div>
                          <span className="font-semibold text-gray-700 text-sm">
                            {user.nombre} {user.apellido_paterno}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-6 font-medium text-gray-600 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <Mail size={14} className="text-gray-400" />
                          {user.email}
                        </div>
                      </td>

                      <td className="py-3 px-6 text-center whitespace-nowrap">
                        <RolBadge nombre={rolNombre} />
                      </td>

                      <td className="py-3 px-6 text-center whitespace-nowrap">
                        <a href={`tel:${user.telefono}`} className="inline-flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-500 px-3 py-1.5 rounded-xl transition-all">
                          <span className="text-sm font-medium tabular-nums">{user.telefono}</span>
                        </a>
                      </td>

                      <td className="rounded-r-2xl">
                        <div className="flex justify-center gap-3">
                          <button onClick={() => handleOpenEdit(user)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-100 hover:bg-emerald-500 hover:text-white text-emerald-600 transition-all shadow-sm">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => handleOpenDelete(user)} className="w-12 h-12 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 transition-all shadow-sm">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} totalRecords={usuarios.length} pageSize={usersPerPage} onPageChange={setCurrentPage} onPageSizeChange={handlePageSizeChange} />
      </div>

      <UsuarioFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} mode={modalMode} initialData={selectedUser} onSave={handleSave} />
      <ConfirmDeleteModal error={deleteError} loading={deleting} isOpen={isDeleteOpen} onClose={() => { if (!deleting) setIsDeleteOpen(false); }} userName={selectedUser?.nombre} onConfirm={handleConfirmDelete} />
    </div>
  );
};

export default ListadoUsuario;
