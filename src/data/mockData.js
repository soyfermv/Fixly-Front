export const AVISOS_DATA = [
  { id: 1, titulo: "Junta vecinal", fecha: "12 oct", fraccionamiento: "Palmeras", detalle: "Se realizara una junta vecinal esta semana", color: "bg-blue-50" },
  { id: 2, titulo: "Pago Mantenimiento", fecha: "Hoy", fraccionamiento: "Villareal",  detalle: "Se les enviara un enlace para el pago correspondiente.", color: "bg-green-50" },
  { id: 3, titulo: "Pago vecinal", fecha: "15 oct", fraccionamiento: "Palmeras",  detalle: "Se les enviara un enlace para el pago correspondiente", color: "bg-sky-50" },
  { id: 4, titulo: "Actualizacion del sistema", fraccionamiento: "Villareal",  fecha: "Ayer", detalle: "Mantenimiento preventivo", color: "bg-orange-50" },
];

export const BITACORA_DATA = [
  { id: 1, nombre: "Pago Mantenimiento", accion: "Pago", fecha: "01/01/2026" },
  { id: 2, nombre: "Actualizacion", accion: "Actualizacion", fecha: "01/01/2026" },
  { id: 3, nombre: "Pago Mantenimiento", accion: "Pago", fecha: "01/01/2026" },
];

export const USUARIOS_DATA = [
  { id: 1, nombre: "Roberto Gómez", email: "roberto.g@fixly.mx", celular: "9993878036", rol: "Administrador" },
  { id: 2, nombre: "Laura Pech", email: "laura.p@fixly.mx", celular: "9993878037", rol: "Super-Administrador" },
  { id: 3, nombre: "Juan Pérez", email: "juan.p@fixly.mx", celular: "9993878038", rol: "Super-Administrador" },
  { id: 4, nombre: "Daniela Torres", email: "daniela.t@fixly.mx", celular: "9993878041", rol: "Administrador" },
  { id: 5, nombre: "Ricardo Sánchez", email: "ricardo.s@fixly.mx", celular: "9993878042", rol: "Administrador" },
  { id: 6, nombre: "Paola Martínez", email: "paola.m@fixly.mx", celular: "9993878043", rol: "Administrador" },
  { id: 7, nombre: "Andrés Magaña", email: "andres.m@fixly.mx", celular: "9993878044", rol: "Super-Administrador" },
  { id: 8, nombre: "Valeria Núñez", email: "valeria.n@fixly.mx", celular: "9993878047", rol: "Administrador" },
  { id: 9, nombre: "Fernando Vadillo", email: "fernando.v@fixly.mx", celular: "9993878048", rol: "Super-Administrador" },
  { id: 10, nombre: "Karla Jiménez", email: "karla.j@fixly.mx", celular: "9993878049", rol: "Administrador" },
];


export const FRACCIONAMIENTOS_DATA =  [ {
  id_fraccionamiento: 1,
  nombre: "Residencial Montecristo",
  direccion: "Calle 10 #245",
  ciudad: "Mérida",
  estado: "Yucatán",
  telefono_contacto: "9991234567",
  email_contacto: "admin@montecristo.com",
  activo: true,
  codigo_postal: "97133",
  municipio: "Mérida",
  colonia: "Montecristo",
  id_plan: 1
},
  
];

export const ROLES_DATA = [
  { id: 1, nombre: "Super-Administrador" },
  { id: 2, nombre: "Administrador" },
  { id: 3, nombre: "Dueño" },
  { id: 4, nombre: "Residente" },
];

 export const PAGOS_DATA = [
  {
    id: 1,
    usuarioId: 1,
    email: "roberto.g@hotmail.com",
    fraccionamiento: "Palmeras",
    lote: "Lote 7-A",
    concepto: "Mantenimiento Anual",
    monto: 2500,
    fecha: "01/01/2026",
    metodo: "Transferencia",
    statusId: 1
  },
  {
    id: 2,
    usuarioId: 2,
    email: "laura.p@gmail.com",
    fraccionamiento: "Villareal",
    lote: "Lote 19-B",
    concepto: "Mantenimiento Jardines",
    monto: 800,
    fecha: "02/01/2026",
    metodo: "Efectivo",
    statusId: 2
  },
  {
    id: 3,
    usuarioId: 3,
    email: "juan.p@outlook.com",
    fraccionamiento: "Palmeras",
    lote: "Lote 11-D",
    concepto: "Seguridad y Vigilancia",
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
    lote: "Lote 9-A",
    estatus: "En proceso",
  },
  {
    id: 2,
    concepto: "Fuga de tubería",
    fraccionamiento: "Villareal",
    lote: "Lote 15-C",
    estatus: "Realizado",
  },
  {
    id: 3,
    concepto: "Mantenimiento general",
    fraccionamiento: "Palmeras",
    lote: "Lote 11-B",
    estatus: "Pendiente",
  },
];
export const SEGUIMIENTO_REPORTE = {
  id: 1,
  concepto: "Falla de iluminación",
  fraccionamiento: "Palmeras",
  lote: "Lote 9-A",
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
  {
    id: 4,
    nombre: "Mantenimiento Anual",
  },{
    id: 5,
    nombre: "Seguridad y Vigilancia",
  },
];
export const RESIDENTES_DATA = [
  { id: 1, nombre: "Sergio Mendoza", email: "sergio.m@outlook.com", fraccionamiento: "Palmeras", vivienda: "Lote 7-A", tipousuario: "Residente", celular: "999 123 4567" },
  { id: 2, nombre: "Ana Patricia Ruiz", email: "anap.r@gmail.com", fraccionamiento: "Villareal", vivienda: "Lote 9-A", tipousuario: "Dueño", celular: "999 987 6543" },
  { id: 3, nombre: "Roberto Jiménez",email: "roberto.j@hotmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 10-A", tipousuario: "Dueño", celular: "999 456 7890" },
  { id: 4, nombre: "Josué Pech", email: "josue.p@outlook.com", fraccionamiento: "Villareal", vivienda: "Lote 12-B", tipousuario: "Residente", celular: "999 111 2233" },
  { id: 5, nombre: "Ricardo Sánchez", email: "ricardo.s@gmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 15-C", tipousuario: "Residente", celular: "999 222 3344" },
  { id: 6, nombre: "Paola Armendáriz", email: "paola.a@hotmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 22-A", tipousuario: "Residente", celular: "999 333 4455" },
  { id: 7, nombre: "Andrés Castillo", email: "andres.c@outlook.com", fraccionamiento: "Villareal", vivienda: "Lote 5-D", tipousuario: "Dueño", celular: "999 444 5566" },
  { id: 8, nombre: "Sofía Morales", email: "sofia.m@gmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 3-B", tipousuario: "Residente", celular: "999 555 6677" },
  { id: 9, nombre: "Luis Ramírez", email: "luis.r@gmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 18-E", tipousuario: "Dueño", celular: "999 666 7788" },
  { id: 10, nombre: "Valentina Nava", email: "valentina.n@gmail.com", fraccionamiento: "Villareal", vivienda: "Lote 31-A", tipousuario: "Dueño", celular: "999 777 8899" },
  { id: 11, nombre: "Héctor Medina", email: "hector.m@outlook.com", fraccionamiento: "Palmeras", vivienda: "Lote 9-F", tipousuario: "Dueño", celular: "999 888 9900" },
  { id: 12, nombre: "Gala Jiménez", email: "gala.j@outlook.com", fraccionamiento: "Palmeras", vivienda: "Lote 14-B", tipousuario: "Residente", celular: "999 999 0011" },
  { id: 13, nombre: "José Cruz", email: "jose.c@gmail.com", fraccionamiento: "Villareal", vivienda: "Lote 25-C", tipousuario: "Dueño", celular: "999 121 2323" },
  { id: 14, nombre: "Natalie Vargas", email: "natalie.v@hotmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 11-A", tipousuario: "Dueño", celular: "999 343 4545" },
  { id: 15, nombre: "Miguel Herrera", email: "miguel.h@gmail.com", fraccionamiento: "Palmeras", vivienda: "Lote 40-D", tipousuario: "Dueño", celular: "999 565 6767" },
  { id: 16, nombre: "Daniela Marrufo", email: "daniela.m@outlook.com", fraccionamiento: "Villareal", vivienda: "Lote 7-B", tipousuario: "Residente", celular: "999 787 8989" },
];
export const LOTES_DATA = [
  { id: 1,lote: "7-A", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Sergio Mendoza" },
  { id: 2,lote: "9-A", fraccionamiento: "Villareal", estatus: "Habitada", propietario: "Ana Patricia Ruiz" },
  { id: 3, lote: "10-A", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Roberto Jiménez" },
  { id: 4, lote: "12-B", fraccionamiento: "Villareal", estatus: "Habitada", propietario: "Josué Pech" },
  { id: 5, lote: "15-C", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Ricardo Sánchez" },
  { id: 6, lote: "12-C", fraccionamiento: "Villareal", estatus: "Disponible", propietario: "N/A" },
  { id: 7, lote: "22-A", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Paola Armendáriz" },
  { id: 8, lote: "5-D", fraccionamiento: "Villareal", estatus: "Habitada", propietario: "Andrés Castillo" },
  { id: 9, lote: "18-E", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Luis Ramírez" },
  { id: 10, lote: "31-A", fraccionamiento: "Villareal", estatus: "Habitada", propietario: "Valentina Nava" },
  { id: 11, lote: "9-F", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Héctor Medina" },
  { id: 12, lote: "14-B", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Gala Jiménez" },
  { id: 13, lote: "25-C", fraccionamiento: "Villareal", estatus: "Habitada", propietario: "José Cruz" },
  { id: 14, lote: "11-A", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Natalie Vargas" },
  { id: 15, lote: "40-D", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Miguel Herrera" },
  { id: 16, lote: "7-B", fraccionamiento: "Villareal", estatus: "Habitada", propietario: "Daniela Marrufo" },
  { id: 18, lote: "5-E", fraccionamiento: "Palmeras", estatus: "En mantenimiento", propietario: "N/A" },
  { id: 19, lote: "3-B", fraccionamiento: "Palmeras", estatus: "Habitada", propietario: "Sofía Morales" },
];
export const LOGIN_DATA = [
  { id: 1, nombre: "Juan Perez", correo: "Juan@gmail.com"}
];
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
  {
    modulo: "Status-pagos",
    permisos: [
      { id: 29, nombre: "Ver status",     clave: "status.ver"     },
      { id: 30, nombre: "Crear status",   clave: "status.crear"   },
      { id: 31, nombre: "Editar status",  clave: "status.editar"  },
      { id: 32, nombre: "Eliminar status",clave: "status.eliminar"},
    ],
  },
];

// Permisos asignados por rol (IDs de PERMISOS_DATA)
export const ROLES_PERMISOS_DATA = [
  {
    rolId: 1, // Administrador — acceso total
    permisosIds: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32],
  },
  {
    rolId: 2, // Administrador — acceso limitado
    permisosIds: [1,2,3,5,6,7,8,9,10,11,13,14,15,17,18,19,20,21,25,26,27,28,29],
  },
  {
    rolId: 3, // Dueño — lectura + pagos
    permisosIds: [5,6,7,8,9,13,14,17,18,25],
  },
  {
    rolId: 4, // Residente — solo ver su info y crear reportes
    permisosIds: [5,13,17,18,25],
  },
];

export const CONCEPTOS_DATA = [
  {
    id: 1,
    nombre: 'Mantenimiento Anual',
    descripcion: 'Cubre limpieza de áreas comunes, iluminación y jardinería durante los 12 meses.',
    monto_base: 2500.00,
    periodicidad: 'mensual',
    dia_cobro: 1,
    recargo: 150.00,
    dias_gracia: 5,
    id_fraccionamiento: 1,
  },
  {
    id: 2,
    nombre: 'Mantenimiento Jardines',
    descripcion: 'Poda mensual de áreas verdes y mantenimiento de plantas ornamentales.',
    monto_base: 800.00,
    periodicidad: 'mensual',
    dia_cobro: 5,
    recargo: 50.00,
    dias_gracia: 3,
    id_fraccionamiento: 2,
  },
  {
    id: 3,
    nombre: 'Seguridad y Vigilancia',
    descripcion: 'Servicio de vigilancia 24hrs con 2 guardias por turno y cámaras.',
    monto_base: 1800.00,
    periodicidad: 'mensual',
    dia_cobro: 10,
    recargo: 100.00,
    dias_gracia: 7,
    id_fraccionamiento: 1,
  },
  {
    id: 4,
    nombre: 'Cuota de Agua',
    descripcion: 'Consumo mensual de agua potable para áreas comunes y riego.',
    monto_base: 350.00,
    periodicidad: 'mensual',
    dia_cobro: 15,
    recargo: 30.00,
    dias_gracia: 10,
    id_fraccionamiento: 2,
  },
];

export const CARGOS_DATA = [
  {
    id_cargo: 1,
    id_conceptoPago: 1,
    id_lote: 5,
    id_usuario: 2,
    monto: 500.00,
    monto_recargo: 0,
    fecha_emision: "2026-03-13 10:00:00",
    fecha_vencimiento: "2026-03-30",
    id_status: 1,
    id_fraccionamiento: 1
  },
  {
    id_cargo: 2,
    id_conceptoPago: 2,
    id_lote: 3,
    id_usuario: 3,
    monto: 350.00,
    monto_recargo: 20.00,
    fecha_emision: "2026-03-10 09:30:00",
    fecha_vencimiento: "2026-03-25",
    id_status: 2,
    id_fraccionamiento: 1
  }
];