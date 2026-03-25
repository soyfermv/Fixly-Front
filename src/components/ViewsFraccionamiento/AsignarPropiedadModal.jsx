import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Trash2 } from 'lucide-react';
import { getResidentes, createLoteUsuario, deleteLoteUsuario } from '../../services/authServiceTemp';

const AsignarPropietarioModal = ({ isOpen, onClose, lote, onSave }) => {
  const [residentes, setResidentes]       = useState([]);
  const [tiposResidente, setTiposResidente] = useState([]);
  const [propietarioActual, setPropietarioActual] = useState(null);
  const [form, setForm] = useState({ id_usuario: '', id_tipo_residente: '', activo: true });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen || !lote) return;

    // Cargar residentes disponibles
    getResidentes()
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data.data ?? [];
        setResidentes(data);
      })
      .catch(console.error);

    // Cargar tipos de residente directo del back
    // Si no tienes el servicio aún, usamos los valores hardcodeados por ahora
    setTiposResidente([
      { id: 1, nombre: 'Propietario'     },
      { id: 2, nombre: 'inquilino' },
      { id: 3, nombre: 'familiar' },
    ]);

    // Propietario actual del lote
    const activo = lote.usuario_activo ?? lote.usuarioActivo ?? null;
    setPropietarioActual(activo);
    setForm({ id_usuario: '', id_tipo_residente: '', activo: true });
    setErrors({});
  }, [isOpen, lote]);

  if (!isOpen || !lote) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.id_usuario)        newErrors.id_usuario        = 'Selecciona un residente';
    if (!form.id_tipo_residente) newErrors.id_tipo_residente = 'Selecciona el tipo';
    return newErrors;
  };

  const handleSave = async () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setLoading(true);
    try {
      await createLoteUsuario({
        id_lote:            lote.id,
        id_usuario:         Number(form.id_usuario),
        id_tipo_residente:  Number(form.id_tipo_residente),
        activo:             true,
      });
      onSave();
    } catch (err) {
      console.error('Error al asignar propietario:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDesasignar = async () => {
    if (!propietarioActual) return;
    setLoading(true);
    try {
      await deleteLoteUsuario(propietarioActual.id);
      onSave();
    } catch (err) {
      console.error('Error al desasignar:', err);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full bg-gray-50 border py-3 px-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-gray-600 font-medium mt-1 transition-all appearance-none
    ${errors[field] ? 'border-rose-300 focus:ring-rose-100' : 'border-gray-200'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100">

        <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400 border-0 cursor-pointer">
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="bg-[#1632A6] text-white p-2 rounded-xl">
              <UserPlus size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 uppercase">Asignar propietario</h3>
              <p className="text-xs text-gray-400 mt-0.5">Mza {lote.manzana} — Lote {lote.numero}</p>
            </div>
          </div>

          {/* Propietario actual */}
          {propietarioActual && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-blue-400 uppercase">Propietario actual</p>
                <p className="text-sm font-semibold text-blue-700 mt-0.5">
                  {propietarioActual.usuario?.nombre} {propietarioActual.usuario?.apellido_paterno}
                </p>
                <p className="text-xs text-blue-400">{propietarioActual.tipo_residente?.nombre}</p>
              </div>
              <button
                onClick={handleDesasignar}
                disabled={loading}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-500 transition-all border-0 cursor-pointer"
                title="Desasignar propietario"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}

          {/* Formulario */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Residente</label>
              <select name="id_usuario" value={form.id_usuario} onChange={handleChange} className={inputClass('id_usuario')}>
                <option value="" disabled>Selecciona un residente...</option>
                {residentes.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.nombre} {r.apellido_paterno} — {r.email}
                  </option>
                ))}
              </select>
              {errors.id_usuario && <p className="text-xs text-rose-500 mt-1 ml-2">{errors.id_usuario}</p>}
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-2">Tipo de residente</label>
              <select name="id_tipo_residente" value={form.id_tipo_residente} onChange={handleChange} className={inputClass('id_tipo_residente')}>
                <option value="" disabled>Selecciona el tipo...</option>
                {tiposResidente.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
              {errors.id_tipo_residente && <p className="text-xs text-rose-500 mt-1 ml-2">{errors.id_tipo_residente}</p>}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 border-0 cursor-pointer disabled:opacity-70"
          >
            {loading ? 'Guardando...' : <><Save size={18} /> Asignar propietario</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AsignarPropietarioModal;