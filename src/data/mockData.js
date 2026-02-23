export const AVISOS_DATA = [
  { id: 1, titulo: "Junta vecinal", fecha: "12 oct", detalle: "Se realizara una junta vecinal esta semana", color: "bg-blue-50" },
  { id: 2, titulo: "Pago Mantenimiento", fecha: "Hoy", detalle: "Se les enviara un enlace para el pago correspondiente.", color: "bg-green-50" },
  { id: 3, titulo: "Pago vecinal", fecha: "15 oct", detalle: "Se les enviara un enlace para el pago correspondiente", color: "bg-sky-50" },
  { id: 4, titulo: "Actualizacion del sistema", fecha: "Ayer", detalle: "Mantenimiento preventivo", color: "bg-orange-50" },
];

export const BITACORA_DATA = [
  { id: 1, nombre: "Pago Mantenimiento", accion: "Pago", fecha: "01/01/2026" },
  { id: 2, nombre: "Actualizacion", accion: "Actualizacion", fecha: "01/01/2026" },
  { id: 3, nombre: "Pago Mantenimiento", accion: "Pago", fecha: "01/01/2026" },
];

export const USUARIOS_DATA = [
  { id: 1, nombre: "Villareal", direccion: "Apodaca", celular: "9993878032" },
  { id: 2, nombre: "Palmeras", direccion: "Las Palmeras", celular: "9993878032" },
];

export const ROLES_DATA = [
  { id: 1, nombre: "Administrador" },
  { id: 2, nombre: "Dueño" },
  { id: 3, nombre: "Residente" },
];

export const PAGOS_DATA = [
  {
    id: 1,
    nombre: "Pago Mantenimiento",
    monto: 1500,
    fecha: "01/01/2026"
  },
  {
    id: 2,
    nombre: "Pago Mantenimiento",
    monto: 1500,
    fecha: "01/01/2026"
  },
  {
    id: 3,
    nombre: "Pago Mantenimiento",
    monto: 1500,
    fecha: "01/01/2026"
  }
];
 export const REPORTES_DATA = [
  {
    id: 1,
    concepto: "Falla de iluminación",
    fraccionamiento: "Palmeras",
    estatus: "En proceso",
  },
  {
    id: 2,
    concepto: "Fuga de tubería",
    fraccionamiento: "Villareal",
    estatus: "Realizado",
  },
  {
    id: 3,
    concepto: "Mantenimiento general",
    fraccionamiento: "Metiorito",
    estatus: "Pendiente",
  },
];
export const SEGUIMIENTO_REPORTE = {
  id: 1,
  concepto: "Falla de iluminación",
  fraccionamiento: "Palmeras",
  descripcion: "Lámpara del parque central no enciende",
  estatus: "En proceso",
  fechaCreacion: "15 Feb 2026",
  historial: [
    {
      id: 1,
      usuario: "Administrador",
      accion: "Reporte creado",
      fecha: "15 Feb 2026 - 09:30 AM",
    },
    {
      id: 2,
      usuario: "Mantenimiento",
      accion: "Asignado a técnico",
      fecha: "15 Feb 2026 - 11:00 AM",
    },
    {
      id: 3,
      usuario: "Técnico Juan",
      accion: "Trabajo en proceso",
      fecha: "16 Feb 2026 - 08:45 AM",
    },
  ],
};