import React, { useState, useEffect, useCallback } from 'react';
import { X, Users, Save, Search, Loader2, CheckSquare, Square, DollarSign } from 'lucide-react';
import { getLotes, getLotesAsignadosConcepto, asignarLotesConcepto } from '../../services/authServiceTemp';

const AsignarLotesModal = ({ isOpen, onClose, concepto, onSuccess }) => {
    const [lotes, setLotes] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [generarPrimerCargo, setGenerarPrimerCargo] = useState(false);
    const [error, setError] = useState('');
    const [resultado, setResultado] = useState('');
    const [datosCargados, setDatosCargados] = useState(false);

    const esCargoUnico = concepto?.periodicidad?.toLowerCase() === 'unico';

    const conceptoId = concepto?.id;
    const fetchData = useCallback(async () => {
        setLoading(true);
        setDatosCargados(false);
        setError(''); setResultado(''); setGenerarPrimerCargo(false);
        try {
            const [resLotes, resAsignados] = await Promise.all([
                getLotes(),
                getLotesAsignadosConcepto(conceptoId)
            ]);
            setLotes(resLotes.data);
            setSelectedIds(resAsignados.data);
            setDatosCargados(true);
        } catch (error) {
            setError('No se pudieron cargar los lotes. Cierra e intenta nuevamente.');
            console.error('Error cargando datos de asignación:', error);
        } finally {
            setLoading(false);
        }
    }, [conceptoId]);

    useEffect(() => {
        if (isOpen && conceptoId) fetchData();
    }, [isOpen, conceptoId, fetchData]);

    const handleToggleLote = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
    };

    const lotesFiltrados = lotes.filter(l => l.numero.toString().toLowerCase().includes(searchTerm.toLowerCase()));
    const handleSelectAll = () => setSelectedIds(selectedIds.length === lotes.length ? [] : lotes.map(l => l.id));

    const handleSave = async () => {
        if (saving || resultado) return;
        setSaving(true);
        setError('');
        try {
            const { data } = await asignarLotesConcepto(concepto.id, { lotes: selectedIds, generar_primer_cargo: !esCargoUnico && generarPrimerCargo });
            if (onSuccess) await onSuccess();
            setResultado(data.message);
        } catch (error) {
            setError(error.response?.data?.message || error.response?.data?.error || 'No se pudo guardar la asignación. Intenta nuevamente.');
            console.error('Error al guardar asignación:', error);
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
                <button aria-label="Cerrar asignación" disabled={saving} onClick={onClose} className="cursor-pointer disabled:cursor-not-allowed absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400"><X size={20} /></button>
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2 rounded-xl text-white ${esCargoUnico ? 'bg-emerald-600' : 'bg-[#1632A6]'}`}>{esCargoUnico ? <DollarSign size={20} /> : <Users size={20} />}</div>
                    <div><h3 className="text-xl font-bold text-gray-800 uppercase tracking-tight">{esCargoUnico ? 'Emitir Cargo Único' : 'Asignar Lotes'}</h3><p className="text-xs text-gray-400 font-bold uppercase">{concepto?.nombre}</p></div>
                </div>
                <div className="relative mb-4">
                    <input type="text" placeholder="Buscar por número de lote..." className="w-full bg-gray-50 border border-gray-200 py-3 pl-10 pr-4 rounded-2xl outline-none text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                </div>
                <div className="flex justify-between items-center px-2 mb-2">
                    <button type="button" disabled={saving || loading || !!resultado} onClick={handleSelectAll} className={`cursor-pointer disabled:cursor-not-allowed flex items-center gap-2 text-xs font-bold uppercase ${esCargoUnico ? 'text-emerald-600' : 'text-[#1632A6]'}`}>{selectedIds.length === lotes.length ? <CheckSquare size={16} /> : <Square size={16} />}{selectedIds.length === lotes.length ? 'Desmarcar todos' : 'Seleccionar todos'}</button>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">{selectedIds.length} seleccionados</span>
                </div>
                <div className="flex-grow overflow-y-auto pr-2 space-y-2 mb-6 custom-scrollbar">
                    {loading ? <div className="flex flex-col items-center py-10 text-gray-400"><Loader2 className="animate-spin mb-2" /><span className="text-xs font-bold uppercase">Cargando lotes...</span></div> : lotesFiltrados.map(lote => (
                        <button type="button" disabled={saving || !!resultado} key={lote.id} onClick={() => handleToggleLote(lote.id)} aria-pressed={selectedIds.includes(lote.id)} className={`w-full flex items-center justify-between p-4 rounded-2xl border cursor-pointer disabled:cursor-not-allowed transition-all ${selectedIds.includes(lote.id) ? esCargoUnico ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-100'}`}>
                            <span className="font-bold text-gray-700">Lote {lote.numero}</span>
                            <div className={selectedIds.includes(lote.id) ? esCargoUnico ? 'text-emerald-600' : 'text-[#1632A6]' : 'text-gray-300'}>{selectedIds.includes(lote.id) ? <CheckSquare size={20} /> : <Square size={20} />}</div>
                        </button>
                    ))}
                </div>
                {!esCargoUnico && !resultado && <label className="mb-4 flex cursor-pointer items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700"><input type="checkbox" className="mt-1 cursor-pointer accent-blue-700" checked={generarPrimerCargo} disabled={saving || loading} onChange={e => setGenerarPrimerCargo(e.target.checked)} /><span><strong className="block">Generar primer cargo ahora</strong><span className="mt-1 block text-xs leading-relaxed text-slate-500">Aparecerá en los pagos del propietario. Los siguientes se generan según el calendario del concepto. No se duplicará un cargo ya emitido para ese período.</span></span></label>}
                {!esCargoUnico && !resultado && !generarPrimerCargo && <p className="mb-4 text-xs leading-relaxed text-slate-500">Solo se guardará la asignación. Cobro {concepto?.periodicidad}, día {concepto?.dia_cobro || 1}; no se emitirá un cargo ahora.</p>}
                {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                {resultado ? <><p role="status" className="mb-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{resultado}</p><button onClick={onClose} className="cursor-pointer w-full rounded-2xl bg-[#1632A6] py-4 font-bold text-white hover:bg-blue-800">Listo</button></> : <button onClick={handleSave} disabled={saving || loading || !datosCargados} aria-busy={saving} className={`cursor-pointer disabled:cursor-not-allowed w-full text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 disabled:bg-gray-300 ${esCargoUnico ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#1632A6] hover:bg-[#1e40af]'}`}>{saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}{saving ? 'Procesando...' : esCargoUnico ? 'Cobrar' : generarPrimerCargo ? 'Guardar y generar cargo' : 'Guardar Asignación'}</button>}
            </div>
        </div>
    );
};

export default AsignarLotesModal;
