import React, { useState, useEffect } from 'react';
import { X, Users, Save, Search, Loader2, CheckSquare, Square } from 'lucide-react';
import { getLotes, getLotesAsignadosConcepto, asignarLotesConcepto } from '../../services/authServiceTemp';

const AsignarLotesModal = ({ isOpen, onClose, concepto }) => {
    const [lotes, setLotes] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen && concepto) {
            fetchData();
        }
    }, [isOpen, concepto]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Cargamos todos los lotes y los que ya están asignados en paralelo
            const [resLotes, resAsignados] = await Promise.all([
                getLotes(),
                getLotesAsignadosConcepto(concepto.id)
            ]);
            setLotes(resLotes.data);
            setSelectedIds(resAsignados.data); // IDs de lotes que ya tienen el concepto
        } catch (error) {
            console.error('Error cargando datos de asignación:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleLote = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const lotesFiltrados = lotes.filter(l => 
        l.numero.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelectAll = () => {
        if (selectedIds.length === lotes.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(lotes.map(l => l.id));
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await asignarLotesConcepto(concepto.id, { lotes: selectedIds });
            onClose();
        } catch (error) {
            console.error('Error al guardar asignación:', error);
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-[2rem] p-8 relative w-[95%] max-w-md shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
                
                <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition text-gray-400">
                    <X size={20} />
                </button>

                <div className="flex items-center gap-3 mb-6">
                    <div className="bg-[#1632A6] text-white p-2 rounded-xl">
                        <Users size={20} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 uppercase tracking-tight">Asignar Lotes</h3>
                        <p className="text-xs text-gray-400 font-bold uppercase">{concepto?.nombre}</p>
                    </div>
                </div>

                {/* Buscador */}
                <div className="relative mb-4">
                    <input 
                        type="text"
                        placeholder="Buscar por número de lote..."
                        className="w-full bg-gray-50 border border-gray-200 py-3 pl-10 pr-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                </div>

                {/* Header de selección masiva */}
                <div className="flex justify-between items-center px-2 mb-2">
                    <button 
                        onClick={handleSelectAll}
                        className="flex items-center gap-2 text-xs font-bold text-[#1632A6] uppercase hover:opacity-70 transition"
                    >
                        {selectedIds.length === lotes.length ? <CheckSquare size={16}/> : <Square size={16}/>}
                        {selectedIds.length === lotes.length ? 'Desmarcar todos' : 'Seleccionar todos'}
                    </button>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">
                        {selectedIds.length} seleccionados
                    </span>
                </div>

                {/* Lista de lotes */}
                <div className="flex-grow overflow-y-auto pr-2 space-y-2 mb-6 custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col items-center py-10 text-gray-400">
                            <Loader2 className="animate-spin mb-2" />
                            <span className="text-xs font-bold uppercase">Cargando lotes...</span>
                        </div>
                    ) : (
                        lotesFiltrados.map(lote => (
                            <div 
                                key={lote.id}
                                onClick={() => handleToggleLote(lote.id)}
                                className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                                    selectedIds.includes(lote.id) 
                                    ? 'bg-blue-50 border-blue-200' 
                                    : 'bg-gray-50 border-gray-100 hover:border-gray-300'
                                }`}
                            >
                                <span className="font-bold text-gray-700">Lote {lote.numero}</span>
                                <div className={selectedIds.includes(lote.id) ? 'text-[#1632A6]' : 'text-gray-300'}>
                                    {selectedIds.includes(lote.id) ? <CheckSquare size={20} /> : <Square size={20} />}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full bg-[#1632A6] hover:bg-[#1e40af] text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 disabled:bg-gray-300"
                >
                    {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    {saving ? 'Guardando...' : 'Guardar Asignación'}
                </button>
            </div>
        </div>
    );
};

export default AsignarLotesModal;