

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, Trash2, Loader2 } from 'lucide-react';
import Pagination from '../Paginacion';
import PermisoFormModal from './PermisosFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import { getPermisos, createPermiso, deletePermiso, getModulos } from '../../services/authServiceTemp';

/* ── Color por módulo (inline styles, sin Tailwind) ─────────────── */
const MODULO_PALETTE = {
  Usuarios:   { bg: '#EEEDFE', color: '#3C3489', dot: '#534AB7' },
  Residentes: { bg: '#E1F5EE', color: '#085041', dot: '#1D9E75' },
  Lotes:      { bg: '#FFF7ED', color: '#9A3412', dot: '#F97316' },
  Pagos:      { bg: '#ECFDF5', color: '#065F46', dot: '#10B981' },
  Reportes:   { bg: '#FEF2F2', color: '#991B1B', dot: '#EF4444' },
  Roles:      { bg: '#F5F3FF', color: '#4C1D95', dot: '#8B5CF6' },
  Avisos:     { bg: '#FEFCE8', color: '#854D0E', dot: '#EAB308' },
  Permisos:   { bg: '#E0F2FE', color: '#0C4A6E', dot: '#0EA5E9' },
  cargos:     { bg: '#ECFEFF', color: '#164E63', dot: '#06B6D4' },
};

const moduloStyle = (nombre) =>
  MODULO_PALETTE[nombre] ?? { bg: '#F3F4F6', color: '#374151', dot: '#9CA3AF' };

/* ── Estilos ─────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

  .lp-wrap { font-family: 'DM Sans', sans-serif; background: #F5F6FA; min-height: 100vh; padding: 24px; }
  .lp-card { background: #fff; border-radius: 20px; border: 1px solid #E8EAF0; padding: 28px 32px; }

  .lp-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
  .lp-select {
    appearance: none; background: #F5F6FA; border: 1px solid #E8EAF0;
    border-radius: 10px; padding: 9px 36px 9px 14px; font-size: 13px;
    color: #374151; cursor: pointer; font-family: inherit; outline: none;
    background-image: url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L6 7L11 1' stroke='%239CA3AF' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
  }
  .lp-search-wrap { position: relative; flex: 1; min-width: 200px; }
  .lp-search-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #9CA3AF; }
  .lp-input {
    width: 100%; background: #F5F6FA; border: 1px solid #E8EAF0;
    border-radius: 10px; padding: 9px 14px 9px 38px; font-size: 13px;
    color: #374151; font-family: inherit; outline: none; box-sizing: border-box;
  }
  .lp-input::placeholder { color: #9CA3AF; }
  .lp-counter {
    display: flex; align-items: center; gap: 6px;
    background: #EEF0FF; color: #3730A3;
    padding: 8px 14px; border-radius: 10px;
    font-size: 12px; font-weight: 600; white-space: nowrap;
  }
  .lp-btn-add {
    display: flex; align-items: center; gap: 8px;
    background: #1632A6; color: #fff; border: none; border-radius: 10px;
    padding: 9px 20px; font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: inherit; white-space: nowrap; transition: background .15s;
  }
  .lp-btn-add:hover { background: #1e3fbf; }

  /* grupos por módulo */
  .lp-group { margin-bottom: 20px; }
  .lp-group-header {
    display: flex; align-items: center; gap: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid #F0F1F5;
    margin-bottom: 4px;
  }
  .lp-group-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .lp-group-name {
    font-size: 11px; font-weight: 600; text-transform: uppercase;
    letter-spacing: 0.07em; color: #9CA3AF;
  }
  .lp-group-count {
    margin-left: auto; font-size: 11px; color: #C0C4CE;
  }

  /* filas de permisos */
  .lp-row {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 8px 10px 20px;
    border-bottom: 0.5px solid #F5F6FA;
    transition: background .1s;
  }
  .lp-row:last-child { border-bottom: none; }
  .lp-row:hover { background: #FAFBFF; border-radius: 8px; }

  .lp-perm-name { flex: 1; font-size: 13px; font-weight: 500; color: #111827; }
  .lp-perm-key {
    font-family: 'DM Mono', 'Fira Mono', monospace;
    font-size: 11px; color: #6B7280;
    background: #F5F6FA; border: 1px solid #E8EAF0;
    border-radius: 6px; padding: 3px 10px;
    white-space: nowrap;
  }
  .lp-modulo-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 11px; font-weight: 600;
    padding: 3px 10px; border-radius: 20px;
    white-space: nowrap;
  }
  .lp-btn-del {
    width: 28px; height: 28px; border-radius: 7px; border: none;
    display: flex; align-items: center; justify-content: center;
    background: #FEF2F2; color: #EF4444; cursor: pointer;
    flex-shrink: 0; transition: all .15s;
  }
  .lp-btn-del:hover { background: #EF4444; color: #fff; }

  .lp-empty { text-align: center; padding: 48px 0; color: #9CA3AF; font-size: 14px; }
`;

/* ══════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════════════════ */
const ListadoPermisos = () => {
  const [permisos, setPermisos] = useState([]);
  const [modulos, setModulos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [moduloFiltro, setModuloFiltro] = useState('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPermiso, setSelectedPermiso] = useState(null);
  const [permisosPerPage, setPermisosPerPage] = useState(
    () => Number(localStorage.getItem('permisos_perPage')) || 10
  );

  const fetchDatosIniciales = async () => {
    try {
      setLoading(true);
      const [{ data: permisosData }, { data: modulosData }] = await Promise.all([
        getPermisos(),
        getModulos(),
      ]);
      setPermisos(permisosData);
      setModulos(modulosData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const refrescarDatos = async () => {
    try {
      const [{ data: permisosData }] = await Promise.all([
        getPermisos()
      ]);
      setPermisos(permisosData);
    } catch (error) {
      console.error('Error al refrescar:', error);
    }
  };

  useEffect(() => {
    fetchDatosIniciales();
  }, []);

  const getNombreModulo = (id_modulo) =>
    modulos.find(m => m.id === id_modulo)?.nombre ?? 'Sin módulo';

  const handlePageSizeChange = (newSize) => {
    setPermisosPerPage(newSize);
    setCurrentPage(1);
    localStorage.setItem('permisos_perPage', newSize);
  };

  const handleSave = async (formData) => {
    setIsSaving(true);
    try {
      await createPermiso(formData);
      await refrescarDatos();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error al crear permiso:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    try {
      await deletePermiso(selectedPermiso.id);
      await refrescarDatos();
      const newTotal = permisos.length - 1;
      const newTotalPages = Math.ceil(newTotal / permisosPerPage);
      if (currentPage > newTotalPages) setCurrentPage(Math.max(newTotalPages, 1));
      setIsDeleteOpen(false);
    } catch (error) {
      console.error('Error al eliminar permiso:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Filtrado ──────────────────────────────────────────────────── */
  const filtrados = permisos.filter(p => {
    const nombreModulo = getNombreModulo(p.id_modulo);
    const coincideBusqueda =
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.clave.toLowerCase().includes(search.toLowerCase());
    const coincideModulo = moduloFiltro === 'Todos' || nombreModulo === moduloFiltro;
    return coincideBusqueda && coincideModulo;
  });

  const indexOfLast = currentPage * permisosPerPage;
  const indexOfFirst = indexOfLast - permisosPerPage;
  const currentPermisos = filtrados.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filtrados.length / permisosPerPage);
  const opcionesModulosFiltro = ['Todos', ...modulos.map(m => m.nombre)];

  /* ── Agrupar los permisos de la página actual por módulo ─────── */
  const grupos = currentPermisos.reduce((acc, p) => {
    const mod = getNombreModulo(p.id_modulo);
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(p);
    return acc;
  }, {});

  return (
    <>
      <style>{STYLES}</style>

      <div className="lp-wrap">
        <div className="lp-card">
          {/* ── Toolbar ──────────────────────────────────────── */}
          <div className="lp-toolbar">
            <select
              className="lp-select"
              value={moduloFiltro}
              onChange={e => { setModuloFiltro(e.target.value); setCurrentPage(1); }}
            >
              {opcionesModulosFiltro.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <div className="lp-search-wrap">
              <Search size={15} />
              <input
                type="text"
                className="lp-input"
                placeholder="Buscar por nombre o clave…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              />
            </div>

            <div className="lp-counter">
              <ShieldCheck size={14} />
              {filtrados.length} permiso{filtrados.length !== 1 ? 's' : ''}
            </div>

            <button className="lp-btn-add" onClick={() => setIsFormOpen(true)}>
              <ShieldCheck size={14} />
              Agregar permiso
            </button>
          </div>

          {/* ── Contenido ────────────────────────────────────── */}
        <div style={{ position: 'relative' }}>
          
          {loading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(4px)',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '20px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <Loader2 size={28} className="animate-spin" style={{ color: '#1632A6' }} />
                <span style={{ fontSize: 13, color: '#6B7280', fontWeight: 500 }}>
                  Cargando...
                </span>
              </div>
            </div>
          )}

          {currentPermisos.length === 0 ? (
            <div className="lp-empty">No se encontraron permisos.</div>
          ) : (
            Object.entries(grupos).map(([modNombre, items]) => {
              const st = moduloStyle(modNombre);
              return (
                <div key={modNombre} className="lp-group">
                  {/* cabecera del grupo */}
                  <div className="lp-group-header">
                    <div className="lp-group-dot" style={{ background: st.dot }} />
                    <span className="lp-group-name">{modNombre}</span>
                    <span className="lp-group-count">{items.length} permiso{items.length !== 1 ? 's' : ''}</span>
                  </div>

                  {/* filas */}
                  {items.map(permiso => (
                    <div key={permiso.id} className="lp-row">
                      <span className="lp-perm-name">{permiso.nombre}</span>
                      <span className="lp-perm-key">{permiso.clave}</span>
                      <span
                        className="lp-modulo-badge"
                        style={{ background: st.bg, color: st.color }}
                      >
                        {modNombre}
                      </span>
                      <button
                        className="lp-btn-del"
                        onClick={() => { setSelectedPermiso(permiso); setIsDeleteOpen(true); }}
                        title="Eliminar"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              );
            })
          )}
        </div>

          {/* ── Paginación ───────────────────────────────────── */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalRecords={filtrados.length}
            pageSize={permisosPerPage}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      </div>

      {/* ── Modales ─────────────────────────────────────────── */}
      <PermisoFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        isLoading={isSaving}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        userName={selectedPermiso?.nombre}
        onConfirm={handleConfirmDelete}
        isLoading={isSaving}
      />
    </>
  );
};

export default ListadoPermisos;