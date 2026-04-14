import React, { useState, useEffect } from 'react';
import { UserCog, Pencil, Trash2, ShieldCheck, Search, Loader2 } from 'lucide-react';
import RoleFormModal from './RoleFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import RolePermisosModal from './RolePermisosModal';
import Pagination from '../Paginacion';
import { getRoles, createRol, updateRol, deleteRol } from '../../services/authServiceTemp';

/* ── Color por nombre de rol ─────────────────────────────────────── */
const ROL_PALETTE = [
  { bg: '#EEEDFE', text: '#3C3489', icon: '#534AB7' },
  { bg: '#E1F5EE', text: '#085041', icon: '#0F6E56' },
  { bg: '#EFF6FF', text: '#0C447C', icon: '#185FA5' },
  { bg: '#FFF7ED', text: '#9A3412', icon: '#C2410C' },
  { bg: '#FDF4FF', text: '#6B21A8', icon: '#7E22CE' },
];

const rolPalette = (nombre = '') => {
  const idx = (nombre.charCodeAt(0) || 0) % ROL_PALETTE.length;
  return ROL_PALETTE[idx];
};

/* ── Ícono SVG por índice ────────────────────────────────────────── */
const ROL_ICONS = [
  /* escudo */
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  /* casa */
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  /* persona */
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M6 20v-1a6 6 0 0 1 12 0v1"/></svg>,
  /* llave */
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="15" r="4"/><line x1="11" y1="12" x2="20" y2="3"/><line x1="17" y1="7" x2="20" y2="10"/></svg>,
  /* estrella */
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
];

const rolIcon = (nombre = '') => {
  const idx = (nombre.charCodeAt(0) || 0) % ROL_ICONS.length;
  return ROL_ICONS[idx];
};

/* ── Estilos ─────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

  .rl-wrap { font-family: 'DM Sans', sans-serif; background: #F5F6FA; min-height: 100vh; padding: 24px; }
  .rl-card { background: #fff; border-radius: 20px; border: 1px solid #E8EAF0; padding: 28px 32px; }

  .rl-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 28px; flex-wrap: wrap; }
  .rl-select {
    appearance: none; background: #F5F6FA; border: 1px solid #E8EAF0;
    border-radius: 10px; padding: 9px 36px 9px 14px; font-size: 13px;
    color: #374151; cursor: pointer; font-family: inherit; outline: none;
    background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L6 7L11 1' stroke='%239CA3AF' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
  }
  .rl-search-wrap { position: relative; flex: 1; min-width: 200px; }
  .rl-search-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #9CA3AF; }
  .rl-input {
    width: 100%; background: #F5F6FA; border: 1px solid #E8EAF0;
    border-radius: 10px; padding: 9px 14px 9px 38px; font-size: 13px;
    color: #374151; font-family: inherit; outline: none; box-sizing: border-box;
  }
  .rl-input::placeholder { color: #9CA3AF; }
  .rl-btn-filter {
    background: #F5F6FA; border: 1px solid #E8EAF0; border-radius: 10px;
    padding: 9px 20px; font-size: 13px; font-weight: 600; color: #374151;
    cursor: pointer; font-family: inherit; transition: background .15s;
  }
  .rl-btn-filter:hover { background: #E8EAF0; }
  .rl-btn-add {
    display: flex; align-items: center; gap: 8px;
    background: #1632A6; color: #fff; border: none; border-radius: 10px;
    padding: 9px 20px; font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: inherit; white-space: nowrap; transition: background .15s;
  }
  .rl-btn-add:hover { background: #1e3fbf; }

  /* grid de tarjetas */
  .rl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 14px;
    margin-bottom: 24px;
  }

  .rl-role-card {
    background: #F9FAFB;
    border: 1px solid #E8EAF0;
    border-radius: 14px;
    padding: 18px 18px 14px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    transition: box-shadow .15s;
  }
  .rl-role-card:hover { box-shadow: 0 2px 12px rgba(0,0,0,0.06); }

  .rl-card-top { display: flex; align-items: center; gap: 12px; }
  .rl-icon-box {
    width: 40px; height: 40px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .rl-role-name { font-size: 14px; font-weight: 600; color: #111827; }
  .rl-role-sub  { font-size: 11px; color: #9CA3AF; margin-top: 1px; }

  .rl-actions { display: flex; align-items: center; gap: 6px; }
  .rl-ic-btn {
    flex: 1; height: 32px; border-radius: 8px; border: none;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all .15s; font-size: 13px;
  }
  .rl-ic-perm  { background: #EFF6FF; color: #185FA5; }
  .rl-ic-perm:hover  { background: #185FA5; color: #fff; }
  .rl-ic-edit  { background: #ECFDF5; color: #059669; }
  .rl-ic-edit:hover  { background: #059669; color: #fff; }
  .rl-ic-del   { background: #FEF2F2; color: #EF4444; }
  .rl-ic-del:hover   { background: #EF4444; color: #fff; }

  .rl-empty { text-align: center; padding: 48px 0; color: #9CA3AF; font-size: 14px; }
  .rl-loading { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #F5F6FA; }
  .rl-loading p { color: #9CA3AF; font-size: 15px; font-family: 'DM Sans', sans-serif; }
`;

/* ══════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════════════════ */
const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [loadingTable, setLoadingTable] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isPermisosOpen, setIsPermisosOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [rolesPerPage, setRolesPerPage] = useState(
    () => Number(localStorage.getItem('roles_perPage')) || 5
  );

  const indexOfLast  = currentPage * rolesPerPage;
  const indexOfFirst = indexOfLast - rolesPerPage;
  const currentRoles = roles.slice(indexOfFirst, indexOfLast);
  const totalPages   = Math.ceil(roles.length / rolesPerPage);

  const fetchRoles = async () => {
    try {
      setLoadingTable(true);
      const { data } = await getRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error al cargar roles:', error);
    } finally {
      setLoadingTable(false);
    }
  };

  useEffect(() => { fetchRoles(); }, []);

  const handlePageSizeChange = (newSize) => {
    setRolesPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('roles_perPage', newSize);
  };

  const handleSave = async (formData) => {
    setIsSaving(true);
    try {
      if (modalMode === 'add') await createRol(formData);
      else await updateRol(selectedRole.id, formData);
      await fetchRoles();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al guardar rol:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    try {
      await deleteRol(selectedRole.id);
      await refrescarRoles();
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar rol:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAdd      = ()    => { setModalMode('add');  setSelectedRole(null); setIsFormOpen(true); };
  const handleOpenEdit     = (rol) => { setModalMode('edit'); setSelectedRole(rol);  setIsFormOpen(true); };
  const handleOpenDelete   = (rol) => { setSelectedRole(rol); setIsDeleteOpen(true); };
  const handleOpenPermisos = (rol) => { setSelectedRole(rol); setIsPermisosOpen(true); };


  return (
    <>
      <style>{STYLES}</style>

      <div className="rl-wrap">
        <div className="rl-card">

          {/* ── Toolbar ──────────────────────────────────────── */}
          <div className="rl-toolbar">
            <select className="rl-select">
              <option>Todos</option>
            </select>

            <div className="rl-search-wrap">
              <Search size={15} />
              <input
                type="text"
                className="rl-input"
                placeholder="Buscar rol…"
              />
            </div>

            <button className="rl-btn-filter">Filtrar</button>

            <button className="rl-btn-add" onClick={handleOpenAdd}>
              <UserCog size={15} />
              Agregar rol
            </button>
          </div>

          {/* ── Grid de tarjetas ─────────────────────────────── */}
          <div className="relative">
            {loadingTable && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#1632A6]" />
                  <span className="text-sm font-medium text-gray-500">Cargando...</span>
                </div>
              </div>
            )}
            </div>
          {currentRoles.length === 0 && loadingTable === false ? (
            
            <div className="rl-empty">No hay roles registrados.</div>
          ) : (
            <div className="rl-grid">
              {currentRoles.map((rol) => {
                const p = rolPalette(rol.nombre);
                const ic = rolIcon(rol.nombre);

                return (
                  <div key={rol.id} className="rl-role-card">
                    {/* cabecera */}
                    <div className="rl-card-top">
                      <div
                        className="rl-icon-box"
                        style={{ background: p.bg, color: p.icon }}
                      >
                        {ic}
                      </div>
                      <div>
                        <div className="rl-role-name">{rol.nombre}</div>
                        <div className="rl-role-sub">Rol del sistema</div>
                      </div>
                    </div>

                    {/* acciones */}
                    <div className="rl-actions">
                      <button
                        className="rl-ic-btn rl-ic-perm"
                        onClick={() => handleOpenPermisos(rol)}
                        title="Asignar permisos"
                      >
                        <ShieldCheck size={14} />
                      </button>
                      <button
                        className="rl-ic-btn rl-ic-edit"
                        onClick={() => handleOpenEdit(rol)}
                        title="Editar"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="rl-ic-btn rl-ic-del"
                        onClick={() => handleOpenDelete(rol)}
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Paginación ───────────────────────────────────── */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalRecords={roles.length}
            pageSize={rolesPerPage}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      </div>

      {/* ── Modales (sin cambios) ─────────────────────────── */}
      <RoleFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={modalMode}
        initialData={selectedRole}
        onSave={handleSave}
        isLoading={isSaving}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedRole?.nombre}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
      />
      <RolePermisosModal
        isOpen={isPermisosOpen}
        onClose={() => setIsPermisosOpen(false)}
        rol={selectedRole}
      />
    </>
  );
};

export default Roles;