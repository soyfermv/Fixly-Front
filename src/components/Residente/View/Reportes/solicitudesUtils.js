export const categoriaSolicitud = categoria => categoria === 'domicilio' ? 'Ayuda a domicilio' : categoria === 'fraccionamiento' ? 'Mantenimiento del fraccionamiento' : 'Reporte anterior';
export const estadoSolicitud = reporte => {
  return ({ abierto: 'Recibido', en_proceso: 'En atención', resuelto: 'Resuelto', cerrado: 'Cerrado', cancelado: 'Cancelado' })[reporte?.estatus] || reporte?.estatus || 'Recibido';
};
