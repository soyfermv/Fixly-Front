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
  { id: 1, nombre: "José Villareal", direccion: "Apodaca", celular: "9993878032" },
  { id: 2, nombre: "María Cárdenas", direccion: "Las Palmeras", celular: "9993878033" },
  { id: 3, nombre: "Carlos Mendoza", direccion: "Palmeras", celular: "9993878034" },
  { id: 4, nombre: "Ana López", direccion: "Villareal", celular: "9993878035" },
  { id: 5, nombre: "Roberto Gómez", direccion: "Metiorito", celular: "9993878036" },
  { id: 6, nombre: "Laura Pech", direccion: "Centro", celular: "9993878037" },
  { id: 7, nombre: "Juan Pérez", direccion: "Montecristo", celular: "9993878038" },
  { id: 8, nombre: "Fernanda Ruiz", direccion: "Altabrisa", celular: "9993878039" },
  { id: 9, nombre: "Miguel Herrera", direccion: "Cholul", celular: "9993878040" },
  { id: 10, nombre: "Daniela Torres", direccion: "Gran San Pedro", celular: "9993878041" },
  { id: 11, nombre: "Ricardo Sánchez", direccion: "Francisco de Montejo", celular: "9993878042" },
  { id: 12, nombre: "Paola Martínez", direccion: "Los Héroes", celular: "9993878043" },
  { id: 13, nombre: "Andrés Castillo", direccion: "Brisas", celular: "9993878044" },
  { id: 14, nombre: "Sofía Morales", direccion: "Itzimná", celular: "9993878045" },
  { id: 15, nombre: "Luis Ramírez", direccion: "San Ramón", celular: "9993878046" },
  { id: 16, nombre: "Valeria Núñez", direccion: "Campestre", celular: "9993878047" },
  { id: 17, nombre: "Héctor Medina", direccion: "Pensiones", celular: "9993878048" },
  { id: 18, nombre: "Karla Jiménez", direccion: "Las Américas", celular: "9993878049" },
  { id: 19, nombre: "Alejandro Cruz", direccion: "Dzityá", celular: "9993878050" },
  { id: 20, nombre: "Natalia Vargas", direccion: "Temozón", celular: "9993878051" },
];

export const ROLES_DATA = [
  { id: 1, nombre: "Administrador" },
  { id: 2, nombre: "Dueño" },
  { id: 3, nombre: "Residente" },
];

 export const PAGOS_DATA = [
  {
    id: 1,
    usuarioId: 1,
    fraccionamiento: "Palmeras",
    monto: 1500,
    fecha: "01/01/2026",
    metodo: "Transferencia",
    statusId: 1
  },
  {
    id: 2,
    usuarioId: 2,
    fraccionamiento: "Villareal",
    monto: 1200,
    fecha: "02/01/2026",
    metodo: "Efectivo",
    statusId: 2
  },
  {
    id: 3,
    usuarioId: 3,
    fraccionamiento: "Metiorito",
    monto: 1800,
    fecha: "03/01/2026",
    metodo: "Tarjeta",
    statusId: 3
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
export const STATUS_DATA = [
  {
    id: 1,
    nombre: "Laura Pech",
    celular: "999-123-4567",
    tipo_pago: "Mantenimiento",
    estatus: "En proceso",
    pago: "Pagado", // Pagado | Por pagar | Siguiente pago
  },
  {
    id: 2,
    nombre: "Juan Pérez",
    celular: "999-987-6543",
    tipo_pago: "Mantenimiento",
    estatus: "Pendiente",
    pago: "Por pagar",
  },
  {
    id: 3,
    nombre: "Ana López",
    celular: "999-456-7890",
    tipo_pago: "Mantenimiento",
    estatus: "Finalizado",
    pago: "Siguiente pago",
  },
];
export const ACCIONES_PAGOS_DATA = [
  {
    id: 1,
    nombre: "Mantenimiento General",
  },
  {
    id: 2,
    nombre: "Mantenimiento Jardines",
  },
  {
    id: 3,
    nombre: "Mantenimiento Alumbrado",
  },
];
export const RESIDENTES_DATA = [
  { id: 1, nombre: "Carlos Mendoza", fraccionamiento: "Palmeras", vivienda: "Mza 4 Lote 12", celular: "999 123 4567" },
  { id: 2, nombre: "Ana Patricia Ruiz", fraccionamiento: "Villareal", vivienda: "Calle 15 #402", celular: "999 987 6543" },
  { id: 3, nombre: "Roberto Gómez", fraccionamiento: "Palmeras", vivienda: "Mza 2 Lote 5", celular: "999 456 7890" },
];
export const LOTES_DATA = [
  { id: 1, manzana: "4", lote: "12", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Carlos Mendoza" },
  { id: 2, manzana: "15", lote: "402", fraccionamiento: "Villareal", estatus: "Disponible", propietario: "N/A" },
  { id: 3, manzana: "2", lote: "05", fraccionamiento: "Palmeras", estatus: "En mantenimiento", propietario: "Roberto Gómez" },
];

export const LOGIN_DATA = [
  { id: 1, nombre: "Juan Perez", correo: "Juan@gmail.com"}
];

// ─── Agrega esto a tu mockData.js ───────────────────────────

export const PERMISOS_DATA = [
  {
    modulo: "Usuarios",
    permisos: [
      { id: 1, nombre: "Ver usuarios",     clave: "usuarios.ver"     },
      { id: 2, nombre: "Crear usuarios",   clave: "usuarios.crear"   },
      { id: 3, nombre: "Editar usuarios",  clave: "usuarios.editar"  },
      { id: 4, nombre: "Eliminar usuarios",clave: "usuarios.eliminar" },
    ],
  },
  {
    modulo: "Residentes",
    permisos: [
      { id: 5, nombre: "Ver residentes",      clave: "residentes.ver"     },
      { id: 6, nombre: "Crear residentes",    clave: "residentes.crear"   },
      { id: 7, nombre: "Editar residentes",   clave: "residentes.editar"  },
      { id: 8, nombre: "Eliminar residentes", clave: "residentes.eliminar"},
    ],
  },
  {
    modulo: "Lotes",
    permisos: [
      { id: 9,  nombre: "Ver lotes",     clave: "lotes.ver"     },
      { id: 10, nombre: "Crear lotes",   clave: "lotes.crear"   },
      { id: 11, nombre: "Editar lotes",  clave: "lotes.editar"  },
      { id: 12, nombre: "Eliminar lotes",clave: "lotes.eliminar"},
    ],
  },
  {
    modulo: "Pagos",
    permisos: [
      { id: 13, nombre: "Ver pagos",     clave: "pagos.ver"     },
      { id: 14, nombre: "Crear pagos",   clave: "pagos.crear"   },
      { id: 15, nombre: "Editar pagos",  clave: "pagos.editar"  },
      { id: 16, nombre: "Eliminar pagos",clave: "pagos.eliminar"},
    ],
  },
  {
    modulo: "Reportes",
    permisos: [
      { id: 17, nombre: "Ver reportes",     clave: "reportes.ver"     },
      { id: 18, nombre: "Crear reportes",   clave: "reportes.crear"   },
      { id: 19, nombre: "Editar reportes",  clave: "reportes.editar"  },
      { id: 20, nombre: "Eliminar reportes",clave: "reportes.eliminar"},
    ],
  },
  {
    modulo: "Roles",
    permisos: [
      { id: 21, nombre: "Ver roles",     clave: "roles.ver"     },
      { id: 22, nombre: "Crear roles",   clave: "roles.crear"   },
      { id: 23, nombre: "Editar roles",  clave: "roles.editar"  },
      { id: 24, nombre: "Eliminar roles",clave: "roles.eliminar"},
    ],
  },
  {
    modulo: "Avisos",
    permisos: [
      { id: 25, nombre: "Ver avisos",     clave: "avisos.ver"     },
      { id: 26, nombre: "Crear avisos",   clave: "avisos.crear"   },
      { id: 27, nombre: "Editar avisos",  clave: "avisos.editar"  },
      { id: 28, nombre: "Eliminar avisos",clave: "avisos.eliminar"},
    ],
  },
];

// Permisos asignados por rol (IDs de PERMISOS_DATA)
export const ROLES_PERMISOS_DATA = [
  {
    rolId: 1, // Administrador — acceso total
    permisosIds: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28],
  },
  {
    rolId: 2, // Dueño — solo lectura + pagos
    permisosIds: [1,5,9,13,14,17,25],
  },
  {
    rolId: 3, // Residente — solo ver su info y crear reportes
    permisosIds: [5,13,17,18,25],
  },
];