export function validarPlano(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return 'Selecciona una imagen en formato JPG, PNG o WEBP.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return `La imagen pesa ${(file.size / (1024 * 1024)).toFixed(1)} MB. El máximo permitido es de 5 MB. Reduce su peso y vuelve a seleccionarla.`;
  }
  return '';
}

export function errorSubidaPlano(error) {
  if (error.response?.status === 413) {
    return 'El plano supera el límite de carga del servidor. Reduce el peso de la imagen y vuelve a intentarlo.';
  }
  const messages = error.response?.data?.errors?.plano;
  const detalle = Array.isArray(messages) ? messages[0] : messages;
  if (typeof detalle === 'string' && /failed to upload/i.test(detalle)) {
    return 'El servidor no pudo recibir el plano. La imagen puede superar su límite de carga. Reduce su peso y vuelve a intentarlo.';
  }
  if (detalle) return detalle;
  if (!error.response) return 'No se pudo conectar con el servidor. Revisa tu conexión y vuelve a intentar subir el plano.';
  return error.response.data?.message || 'No se pudo subir el plano. Vuelve a intentarlo.';
}
