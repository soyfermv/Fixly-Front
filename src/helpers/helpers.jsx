// Avatar con inicial del nombre-applayout
export const getInicialNombre = (nombre) => {
  return nombre?.charAt(0).toUpperCase() || "?";
};