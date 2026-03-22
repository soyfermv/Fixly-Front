import { useState, useEffect } from "react";
import { Building2 } from "lucide-react";
import GraficasDashboard from "./GraficasDashboard";
import MapeoCard from "./MapeoDashboard";
import Fraccionamiento from "../../components/ViewsFraccionamiento/FormularioFraccionamiento";
import { getFraccionamiento } from "../../services/authServiceTemp";

export default function Home() {
    const [showModal, setShowModal] = useState(false);
    const [fraccionamientoCompleto, setFraccionamientoCompleto] = useState(true);

    useEffect(() => {
        getFraccionamiento()
            .then(res => {
                const f = res.data;
                const completo = f.estado && f.municipio && f.colonia && f.calle;
                setFraccionamientoCompleto(!!completo);
            })
            .catch(() => setFraccionamientoCompleto(false));
    }, []);

    const handleGuardar = () => {
        setFraccionamientoCompleto(true);
        setShowModal(false);
    };

    return (
        <div className="bg-white rounded-xl shadow-md p-6">

            {!fraccionamientoCompleto && (
                <div className="flex items-center gap-3 bg-amber-50 border-l-4 border-amber-400 px-4 py-3 rounded-r-xl mb-6">
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-amber-900">Tu fraccionamiento tiene datos incompletos</p>
                        <p className="text-xs text-amber-700">Completa la información para que todos los módulos funcionen correctamente.</p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-[#1632A6] hover:bg-[#1e40af] text-white text-xs px-4 py-2 rounded-full transition whitespace-nowrap"
                    >
                        Completar ahora →
                    </button>
                </div>
            )}

            <GraficasDashboard />
            <MapeoCard />

            {showModal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="flex items-center justify-between px-8 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                            <div className="flex items-center gap-3">
                                <div className="bg-[#1632A6] text-white p-2.5 rounded-xl">
                                    <Building2 size={18} />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-gray-700">Datos del Fraccionamiento</h2>
                                    <p className="text-xs text-gray-400">Completa la información del fraccionamiento</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                            >
                                ✕
                            </button>
                        </div>
                        <Fraccionamiento onGuardar={handleGuardar} isModal={true} />
                    </div>
                </div>
            )}

        </div>
    );
}