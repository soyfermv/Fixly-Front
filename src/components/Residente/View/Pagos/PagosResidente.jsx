import React, { useState, useEffect } from "react";
import { Search, ChevronRight, DollarSign, Calendar, CreditCard } from "lucide-react";
import RealizarPagoModal from "./RealizarPagoModal";
import api from "../../../../services/Api";
import { getPagos } from "../../../../services/authServiceTemp";

const PagosResidente = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [listaUnificada, setListaUnificada] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");

  useEffect(() => {
    fetchDatosFinancieros();
  }, []);

  const fetchDatosFinancieros = async () => {
    setLoading(true);
    try {
      const dataLoteStorage = JSON.parse(localStorage.getItem("lote"));
      if (!dataLoteStorage) return;
      const idsLotesResidente = Array.isArray(dataLoteStorage)
        ? dataLoteStorage.map((l) => l.id_lote)
        : [dataLoteStorage.id_lote];

      const [resPagos, resCargos] = await Promise.all([
        getPagos(),
        api.get("/cargos")
      ]);

      const pagosRealizados = resPagos.data || [];
      const todosLosCargos = resCargos.data || [];

      const cargosDelResidente = todosLosCargos.filter((c) =>
        idsLotesResidente.includes(c.id_lote)
      );

      const registrosUnificados = [];

      cargosDelResidente.forEach((cargo) => {
        const pagosAsociados = pagosRealizados.filter((pago) =>
          Number(pago.id_cargo) === Number(cargo.id) &&
          (pago.activo === true || pago.activo === 1)
        );

        if (pagosAsociados.length > 0) {
          pagosAsociados.forEach((pago) => {
            registrosUnificados.push({
              id: `pago-${pago.id}`,
              id_original: pago.id,
              tipo: "pago",
              concepto: cargo.concepto_pago?.nombre ?? "Comisión por reporte",
              monto: Number(pago.monto),
              fecha: pago.fecha_pago,
              estatus: "pagado"
            });
          });
        } else {
          registrosUnificados.push({
            id: `cargo-${cargo.id}`,
            id_original: cargo.id,
            tipo: "cargo",
            concepto: cargo.concepto_pago?.nombre ?? "Comisión por reporte",
            monto: Number(cargo.total_a_pagar),
            fecha: cargo.fecha_vencimiento,
            estatus: cargo.estatus?.toLowerCase() === "pagado" ? "pendiente" : (cargo.estatus || "pendiente")
          });
        }
      });

      setListaUnificada(registrosUnificados);
    } catch (error) {
      console.error("Error al sincronizar el estado de cuentas:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (estatus) => {
    switch (estatus?.toLowerCase()) {
      case "pagado":
      case "realizado":
        return { texto: "Realizado", estilos: "text-green-600 border-green-600 bg-green-50", badgeBg: "bg-green-100 text-green-600" };
      case "pendiente":
        return { texto: "Pendiente", estilos: "text-orange-500 border-orange-500 bg-orange-50", badgeBg: "bg-orange-100 text-orange-500" };
      case "vencido":
        return { texto: "Vencido", estilos: "text-red-600 border-red-600 bg-red-50", badgeBg: "bg-red-100 text-red-600" };
      default:
        return { texto: estatus || "Pendiente", estilos: "text-orange-500 border-orange-500 bg-orange-50", badgeBg: "bg-orange-100 text-orange-500" };
    }
  };

  const filteredItems = listaUnificada.filter((item) => {
    const matchesSearch = item.concepto.toLowerCase().includes(searchQuery.toLowerCase());
    const estatus = item.estatus?.toLowerCase();
    if (statusFilter === "realizados") return matchesSearch && (estatus === "pagado" || estatus === "realizado");
    if (statusFilter === "pendientes") return matchesSearch && (estatus === "pendiente" || estatus === "vencido");
    return matchesSearch;
  });

  const totalPagado = listaUnificada
    .filter((i) => ["pagado", "realizado"].includes(i.estatus?.toLowerCase()))
    .reduce((sum, i) => sum + i.monto, 0);
  const totalPorPagar = listaUnificada
    .filter((i) => ["pendiente", "vencido"].includes(i.estatus?.toLowerCase()))
    .reduce((sum, i) => sum + i.monto, 0);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-gray-400 font-medium">Sincronizando estado de cuenta...</p></div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div><p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Portal Residente</p><h2 className="text-2xl font-bold text-gray-800">Mis pagos</h2></div>
          <button onClick={() => setIsModalOpen(true)} className="bg-[#1e8449] text-white p-4 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all"><DollarSign size={24} /></button>
        </div>
        <div className="relative mb-4">
          <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar por concepto o servicio..." className="w-full pl-12 pr-4 py-3.5 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-[#1e8449] outline-none text-sm" />
        </div>
        <div className="flex gap-2 mb-8 bg-gray-50 p-1.5 rounded-2xl w-full sm:w-max">
          {["todos", "realizados", "pendientes"].map((tab) => (
            <button key={tab} onClick={() => setStatusFilter(tab)} className={`px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${statusFilter === tab ? "bg-white text-gray-800 shadow-sm" : "text-gray-400"}`}>{tab}</button>
          ))}
        </div>
        <div className="space-y-4">
          {filteredItems.map((item, index) => {
            const statusConfig = getStatusConfig(item.estatus);
            return (
              <div key={item.id} className="flex items-center justify-between gap-4 p-5 border border-gray-100 rounded-3xl hover:bg-gray-50 transition-all group">
                <div className="flex items-center gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-black text-gray-500" title="Número de registro">
                    {index + 1}
                  </span>
                  <div className={`p-3 rounded-2xl ${statusConfig.badgeBg}`}><CreditCard size={20} /></div>
                  <div className="flex flex-col">
                    <span className="font-bold text-gray-700 group-hover:text-[#1e3a6e]">{item.concepto}</span>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase"><Calendar size={12} /><span>{item.tipo === "pago" ? "Pagado: " : "Vence: "}{item.fecha ? new Date(item.fecha).toLocaleDateString('es-MX') : '---'}</span></div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right mr-2"><p className="text-sm font-black text-gray-800">${item.monto.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p><p className="text-[9px] text-gray-400 font-bold">MXN</p></div>
                  <span className={`hidden sm:block px-4 py-1.5 rounded-full border text-[9px] font-black uppercase ${statusConfig.estilos}`}>{statusConfig.texto}</span>
                  <ChevronRight size={18} className="text-gray-300" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border-b-4 border-green-500"><p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Pagado</p><p className="text-xl font-black text-gray-800">${totalPagado.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p></div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border-b-4 border-orange-500"><p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Por Pagar</p><p className="text-xl font-black text-gray-800">${totalPorPagar.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p></div>
      </div>
      <RealizarPagoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={async () => { await fetchDatosFinancieros(); setIsModalOpen(false); }} />
    </div>
  );
};

export default PagosResidente;