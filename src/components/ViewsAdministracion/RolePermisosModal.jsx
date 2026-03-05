import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, Check } from 'lucide-react';
import { PERMISOS_DATA, ROLES_PERMISOS_DATA } from '../../data/mockData';

const RolePermisosModal = ({ isOpen, onClose, rol }) => {
  const [seleccionados, setSeleccionados] = useState(new Set());

  // Cargar permisos actuales del rol al abrir
  useEffect(() => {
    if (!rol) return;
    const rolPermisos = ROLES_PERMISOS_DATA.find(r => r.rolId === rol.id);
    setSeleccionados(new Set(rolPermisos?.permisosIds ?? []));
  }, [rol]);

  if (!isOpen || !rol) return null;

  const togglePermiso = (id) => {
    setSeleccionados(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleModulo = (permisos) => {
    const ids = permisos.map(p => p.id);
    const todosActivos = ids.every(id => seleccionados.has(id));
    setSeleccionados(prev => {
      const next = new Set(prev);
      ids.forEach(id => todosActivos ? next.delete(id) : next.add(id));
      return next;
    });
  };

  const handleGuardar = () => {
    // 👇 Conecta aquí tu API Laravel:
    // await fetch(`/api/roles/${rol.id}/permisos`, {
    //   method: 'POST',
    //   body: JSON.stringify({ permisos: [...seleccionados] })
    // });
    console.log(`Permisos del rol "${rol.nombre}":`, [...seleccionados]);
    onClose();
  };

  const totalSeleccionados = seleccionados.size;
  const totalPermisos = PERMISOS_DATA.reduce((acc, m) => acc + m.permisos.length, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <ShieldCheck size={20} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Permisos del rol</h3>
              <p className="text-sm text-gray-400">{rol.nombre} · {totalSeleccionados}/{totalPermisos} permisos activos</p>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 transition-all border-0 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="overflow-y-auto flex-1 px-8 py-5 flex flex-col gap-5">
          {PERMISOS_DATA.map((grupo) => {
            const ids = grupo.permisos.map(p => p.id);
            const activos = ids.filter(id => seleccionados.has(id)).length;
            const todosActivos = activos === ids.length;
            const algunoActivo = activos > 0 && !todosActivos;

            return (
              <div key={grupo.modulo} className="bg-gray-50 rounded-2xl p-4">
                {/* Módulo header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">{grupo.modulo}</span>
                    <span className="text-xs text-gray-400 font-medium">{activos}/{ids.length}</span>
                  </div>
                  {/* Toggle todo el módulo */}
                  <button
                    onClick={() => toggleModulo(grupo.permisos)}
                    className={`text-xs font-bold px-3 py-1 rounded-full border cursor-pointer transition-all
                      ${todosActivos
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-blue-300 hover:text-blue-500'
                      }`}
                  >
                    {todosActivos ? 'Quitar todos' : 'Seleccionar todos'}
                  </button>
                </div>

                {/* Permisos del módulo */}
                <div className="grid grid-cols-2 gap-2">
                  {grupo.permisos.map((permiso) => {
                    const activo = seleccionados.has(permiso.id);
                    return (
                      <button
                        key={permiso.id}
                        onClick={() => togglePermiso(permiso.id)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left cursor-pointer transition-all
                          ${activo
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                          }`}
                      >
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all
                          ${activo ? 'bg-blue-500' : 'bg-gray-100 border border-gray-300'}`}>
                          {activo && <Check size={11} className="text-white" strokeWidth={3} />}
                        </div>
                        <span className="text-xs font-semibold">{permiso.nombre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-5 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            {totalSeleccionados === 0
              ? 'Sin permisos asignados'
              : `${totalSeleccionados} permiso${totalSeleccionados > 1 ? 's' : ''} seleccionado${totalSeleccionados > 1 ? 's' : ''}`}
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 border-0 cursor-pointer transition-all">
              Cancelar
            </button>
            <button onClick={handleGuardar} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#1632A6] hover:bg-[#1e40af] text-white border-0 cursor-pointer transition-all shadow-md">
              <ShieldCheck size={15} /> Guardar permisos
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RolePermisosModal;