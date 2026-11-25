import api from "./Api";
import { unsubscribeFromPushNotifications } from "../Utils/pushNotification";

// ── Login - Registro ──
export const loginService = (form) => api.post("/auth/login", form);
export const registroService = (form) => api.post("/auth/registro", form);
export const logoutService = async () => {
  try { await unsubscribeFromPushNotifications(); }
  catch (error) { console.error('No se pudo desvincular la suscripción Push:', error); }
  return api.post('/auth/logout');
};

// ── Fraccionamiento ──
export const getFraccionamiento = () => api.get("/fraccionamiento");
export const updateFraccionamiento = (data) => api.put("/fraccionamiento", data);

// ── Código Postal ──
export const getCodigosPostales = (cp) => api.get(`/codigo-postal/${cp}`);

// ── Roles ──
export const getRoles = () => api.get("/roles");
export const createRol = (data) => api.post("/roles", data);
export const updateRol = (id, data) => api.put(`/roles/${id}`, data);
export const deleteRol = (id) => api.delete(`/roles/${id}`);

// ── Módulos ──
export const getModulos = () => api.get("/modulos");

// ── Permisos ──
export const getPermisos = () => api.get("/permisos");
export const createPermiso = (data) => api.post("/permisos", data);
export const updatePermiso = (id, data) => api.put(`/permisos/${id}`, data);
export const deletePermiso = (id) => api.delete(`/permisos/${id}`);

// ── Planes ──
export const getPlanes = () => api.get("/planes");

// ── Estatus de Lotes ──
export const getEstatusLote = () => api.get("/estatus-lote");
export const createEstatusLote = (data) => api.post("/estatus-lote", data);
export const updateEstatusLote = (id, data) => api.put(`/estatus-lote/${id}`, data);
export const deleteEstatusLote = (id) => api.delete(`/estatus-lote/${id}`);

// ── Acciones ──
export const getAcciones = () => api.get("/acciones");
export const createAccion = (data) => api.post("/acciones", data);
export const updateAccion = (id, data) => api.put(`/acciones/${id}`, data);
export const deleteAccion = (id) => api.delete(`/acciones/${id}`);

// ── Usuarios ──
export const getUsuarios = () => api.get("/usuarios");
export const getUsuario = (id) => api.get(`/usuarios/${id}`);
export const createUsuario = (data) => api.post("/usuarios", data);
export const updateUsuario = (id, data) => {
  if (data instanceof FormData) {
    data.set('_method', 'PUT');
    return api.post(`/usuarios/${id}`, data);
  }
  return api.put(`/usuarios/${id}`, data);
};
export const deleteUsuario = (id) => api.delete(`/usuarios/${id}`);

// ── Residentes ──
export const getResidentes   = () => api.get("/residentes");
export const getResidente    = (id) => api.get(`/residentes/${id}`);
export const createResidente = (data) => api.post("/residentes", data);
export const updateResidente = (id, data) => api.post(`/residentes/${id}`, data);
export const deleteResidente = (id) => api.delete(`/residentes/${id}`);
export const getTipoResidente = () => api.get("/tipo_residente");
// ── Perfil Residente editar──
export const getPerfil = () => api.get("/perfil");
export const updatePerfil = (data) => api.post("/perfil", data);

// ── Lotes ──
export const getLotes = () => api.get("/lotes");
export const getLote = (id) => api.get(`/lotes/${id}`);
export const createLote = (data) => api.post("/lotes", data);
export const updateLote = (id, data) => api.put(`/lotes/${id}`, data);
export const deleteLote = (id) => api.delete(`/lotes/${id}`);

// ── Avisos ──
export const getAvisos = () => api.get("/avisos");
export const createAviso = (data) => api.post("/avisos", data);
export const updateAviso = (id, data) => api.put(`/avisos/${id}`, data);
export const deleteAviso = (id) => api.delete(`/avisos/${id}`);

// ── Reportes ──
export const getReportes = () => api.get("/reportes");
export const getReporte = (id) => api.get(`/reportes/${id}`);
export const createReporte = (data) =>
    api.post("/reportes", data, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    }); 
export const updateReporte = (id, data) => api.put(`/reportes/${id}`, data);
export const deleteReporte = (id) => api.delete(`/reportes/${id}`);

// ── Seguimiento de Reportes ──
export const getSeguimientos = (id_reporte) => api.get(`/seguimiento-reporte?id_reporte=${id_reporte}`);
export const createSeguimiento = (data) => api.post("/seguimiento-reporte", data);

// ── Lotes-Usuarios ──
export const getLotesUsuarios  = () => api.get('/lotes-usuarios');
export const createLoteUsuario = (data) => api.post('/lotes-usuarios', data);
export const updateLoteUsuario = (id, data) => api.put(`/lotes-usuarios/${id}`, data);
export const deleteLoteUsuario = (id) => api.delete(`/lotes-usuarios/${id}`);
export const getTiposResidente = () => api.get('/tipos-residente');

// ── Pagos ──
export const getPagos = () => api.get("/pagos");
export const getPago = (id) => api.get(`/pagos/${id}`);
export const createPago = (data) => api.post("/pagos", data);
export const updatePago = (id, data) => api.put(`/pagos/${id}`, data);
export const deletePago = (id) => api.delete(`/pagos/${id}`);

// ── Cargos ──
export const getCargos = () => api.get("/cargos");
export const getCargo = (id) => api.get(`/cargos/${id}`);
export const createCargo = (data) => api.post("/cargos", data);
export const updateCargo = (id, data) => api.put(`/cargos/${id}`, data);
export const deleteCargo = (id) => api.delete(`/cargos/${id}`);

// ── Conceptos de Pago ──
export const getConceptosPago = () => api.get("/conceptos-pago");
export const createConceptoPago = (data) => api.post("/conceptos-pago", data);
export const updateConceptoPago = (id, data) => api.put(`/conceptos-pago/${id}`, data);
export const deleteConceptoPago = (id) => api.delete(`/conceptos-pago/${id}`);

// ── Dashboard y Bitácora ──
export const getDashboard = (anio) => api.get(`/dashboard/${anio}`);
export const getDashboardRankings = (params) => api.get("/dashboard/rankings", { params });
export const getDashboardMetricasAvanzadas = (anio) => api.get("/dashboard/metricas-avanzadas", { params: { anio } });
export const getBitacoras = () => api.get("/bitacoras");

/**
 * Necesario para gestionar comisiones y recargos por resolución de reportes.
 */
export const getTiposReporte = () => api.get("/tipo-reporte");
export const createTipoReporte = (data) => api.post("/tipo-reporte", data);
export const updateTipoReporte = (id, data) => api.put(`/tipo-reporte/${id}`, data);
export const deleteTipoReporte = (id) => api.delete(`/tipo-reporte/${id}`);

export const getLotesAsignadosConcepto = (id) => api.get(`/conceptos-pago/${id}/lotes-asignados`);
export const asignarLotesConcepto = (id, data) => api.post(`/conceptos-pago/${id}/asignar-lotes`, data);

// ── Plano del fraccionamiento ──
export const subirPlano = (formData) => api.post("/fraccionamiento/plano", formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
export const updateLoteCoordenadas = (id, coordenadas) => api.put(`/lotes/${id}`, { coordenadas });


//Subir imagen del fraccionamiento para que visualice el residente 
export const subirImagenFraccionamiento = (formData) => api.post("/fraccionamiento/imagen", formData, {
    headers: { "Content-Type": "multipart/form-data" }
});

//Eliminar imagen del fraccionamiento
export const eliminarImagenFraccionamiento = () => api.delete("/fraccionamiento/imagen");
// mapeo mapbox (ya no se usará, pero lo dejamos por si acaso)
export const getClientConfig = () => api.get("/config/client");

// Notificaciones 
export const getNotificaciones = () => api.get("/notificaciones");
export const marcarNotificacionLeida = (id) => api.patch(`/notificaciones/${id}/leer`);
export const marcarTodasLeidas = () => api.patch("/notificaciones/leer-todas");
export const limpiarHistorialNotificaciones = (hastaId) => api.delete('/notificaciones', { data: { hasta_id: hastaId } });

//Boton de panico 
export const enviarAlertaPanico = () => api.post("/alertas-panico");
export const getAlertasPanico = () => api.get("/alertas-panico");
export const atenderAlertaPanico = (id) => api.patch(`/alertas-panico/${id}/atender`);
