import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { fechaFinanciera } from './fechasFinanzas';

const LOGO_URL = "https://res.cloudinary.com/vh896qkn/image/upload/v1782777654/logo_a2rpfu.png";

const cargarLogo = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d").drawImage(img, 0, 0);
      resolve({ base64: canvas.toDataURL("image/png"), ratio: img.width / img.height });
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });

const COLORES = {
  AZUL:      [22, 50, 166],
  AZUL_FILA: [232, 238, 255],
  GRIS:      [80, 80, 80],
  GRIS_MUT:  [150, 150, 150],
  LINEA:     [210, 215, 230],
  BLANCO:    [255, 255, 255],
  VERDE:     [22, 163, 74],
  ROJO:      [220, 38, 38],
  AMARILLO:  [202, 138, 4],
};

const dibujarEncabezado = async (doc, { titulo, subtitulo, infoIzq, infoDer }) => {
  const W = doc.internal.pageSize.getWidth();
  const { AZUL, GRIS_MUT, GRIS, LINEA } = COLORES;

  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...AZUL);
  doc.text(titulo, 14, 22);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRIS_MUT);
  doc.text(subtitulo, 14, 28);

  const logo = await cargarLogo(LOGO_URL);
  if (logo) {
    const logoH = 18;
    const logoW = logoH * logo.ratio;
    doc.addImage(logo.base64, "PNG", W - logoW - 14, 6, logoW, logoH);
  }

  doc.setDrawColor(...LINEA);
  doc.setLineWidth(0.5);
  doc.line(14, 34, W - 14, 34);

  let y = 42;
  infoIzq.forEach(({ label, value }) => {
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...AZUL);
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRIS);
    doc.text(value, 55, y);
    y += 7;
  });

  y = 42;
  infoDer.forEach(({ label, value }) => {
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...AZUL);
    doc.text(label, W / 2 + 10, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRIS);
    doc.text(value, W - 14, y, { align: "right" });
    y += 7;
  });

  const lineaY = 34 + (Math.max(infoIzq.length, infoDer.length) * 7) + 14;
  doc.setDrawColor(...LINEA);
  doc.line(14, lineaY, W - 14, lineaY);

  return lineaY;
};

const dibujarPie = (doc) => {
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const { LINEA, GRIS_MUT } = COLORES;
  const totalPages = doc.internal.getNumberOfPages();

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...LINEA);
    doc.setLineWidth(0.4);
    doc.line(14, H - 16, W - 14, H - 16);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRIS_MUT);
    doc.text("FIXLY · Sistema de Administración de Fraccionamientos", 14, H - 10);
    doc.text(`Página ${p} de ${totalPages}`, W - 14, H - 10, { align: "right" });
  }
};

const dibujarBandaTotal = (doc, finalY, { label, value }) => {
  const W = doc.internal.pageSize.getWidth();
  const { AZUL, BLANCO, LINEA } = COLORES;

  doc.setDrawColor(...LINEA);
  doc.line(14, finalY, W - 14, finalY);

  const bandaY = finalY + 8;
  doc.setFillColor(...AZUL);
  doc.roundedRect(W / 2, bandaY, W / 2 - 14, 10, 2, 2, "F");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLANCO);
  doc.text(label, W / 2 + 4, bandaY + 6.5);
  doc.text(value, W - 18, bandaY + 6.5, { align: "right" });
};

// ════════════════════════════════════════════════════════════════════════════
// PDF BITÁCORA
// ════════════════════════════════════════════════════════════════════════════
export const generarPDFBitacora = async (logs) => {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const { AZUL, AZUL_FILA, GRIS, LINEA, BLANCO } = COLORES;

  const lineaY = await dibujarEncabezado(doc, {
    titulo: "BITÁCORA",
    subtitulo: "Reporte de actividades del sistema",
    infoIzq: [
      { label: "Período",         value: "Todos" },
      { label: "Generado",        value: new Date().toLocaleString("es-MX") },
      { label: "Total registros", value: `${logs.length} entradas` },
    ],
    infoDer: [
      { label: "Sistema", value: "Administración de Fraccionamientos" },
      { label: "",        value: "FIXLY App" },
    ],
  });

  const startY = lineaY + 10;
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...AZUL);
  doc.text("Actividades", 14, startY);

  if (!logs || logs.length === 0) {
    doc.setFontSize(10);
    doc.setTextColor(...GRIS);
    doc.text("No hay datos disponibles.", 14, startY + 10);
    doc.save("reporte_bitacora.pdf");
    return;
  }

  const W = doc.internal.pageSize.getWidth();

  // ← Usa logs directamente, no currentLogs
  const tableData = logs.map((log, i) => [
    i + 1,
    log.nombre_usuario,
    log.descripcion,
    new Date(log.fecha).toLocaleString("es-MX", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    }),
  ]);

  autoTable(doc, {
    startY: startY + 4,
    head: [["#", "Nombre", "Descripción", "Fecha y Hora"]],
    body: tableData,
    theme: "plain",
    tableWidth: W - 28,
    margin: { left: 14, right: 14 },
    styles: {
      fontSize: 8.5,
      cellPadding: { top: 4, bottom: 4, left: 5, right: 5 },
      textColor: GRIS,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: AZUL,
      textColor: BLANCO,
      fontStyle: "bold",
      fontSize: 9,
      cellPadding: { top: 5, bottom: 5, left: 5, right: 5 },
    },
    alternateRowStyles: { fillColor: AZUL_FILA },
    columnStyles: {
      0: { halign: "center", cellWidth: 10 },
      1: { cellWidth: 45 },
      2: { cellWidth: "auto" },
      3: { halign: "center", cellWidth: 40 },
    },
    didDrawCell(data) {
      if (data.section === "body") {
        doc.setDrawColor(...LINEA);
        doc.setLineWidth(0.2);
        doc.line(
          data.cell.x,
          data.cell.y + data.cell.height,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height
        );
      }
    },
  });

  dibujarBandaTotal(doc, doc.lastAutoTable.finalY + 8, {
    label: "Total de registros:",
    value: `${logs.length}`,
  });

  dibujarPie(doc);
  doc.save("reporte_bitacora.pdf");
};

// ════════════════════════════════════════════════════════════════════════════
// PDF PAGOS
// ════════════════════════════════════════════════════════════════════════════
export const generarPDFPagos = async (pagos, getConcepto) => {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const { AZUL, AZUL_FILA, GRIS, GRIS_MUT, LINEA, BLANCO, VERDE, ROJO, AMARILLO } = COLORES;

  const totalMonto      = pagos.reduce((sum, p) => sum + Number(p.monto || 0), 0);
  const totalPagados    = pagos.filter(p => p.estatus?.toLowerCase() === 'pagado').length;
  const totalPendientes = pagos.filter(p => p.estatus?.toLowerCase() === 'pendiente').length;

  const lineaY = await dibujarEncabezado(doc, {
    titulo: "PAGOS",
    subtitulo: "Reporte de pagos del sistema",
    infoIzq: [
      { label: "Generado",        value: new Date().toLocaleString("es-MX") },
      { label: "Total registros", value: `${pagos.length} pagos` },
    ],
    infoDer: [
      { label: "Sistema",      value: "Administración de Fraccionamientos" },
      { label: "Monto total",  value: `$${totalMonto.toFixed(2)}` },
    ],
  });

  const startY = lineaY + 10;
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...AZUL);
  doc.text("Detalle de pagos", 14, startY);

  if (!pagos || pagos.length === 0) {
    doc.setFontSize(10);
    doc.setTextColor(...GRIS);
    doc.text("No hay datos disponibles.", 14, startY + 10);
    doc.save("reporte_pagos.pdf");
    return;
  }

  const W = doc.internal.pageSize.getWidth();

  // ← Usa pagos directamente, no currentPagos
  const tableData = pagos.map((pago, i) => [
    i + 1,
    `${pago.usuario?.nombre ?? ''} ${pago.usuario?.apellido_paterno ?? ''}`.trim(),
    pago.usuario?.email ?? '---',
    pago.cargo?.lote?.numero ?? '---',
    getConcepto(pago),
    `$${Number(pago.monto).toFixed(2)}`,
    fechaFinanciera(pago.fecha_pago),
    pago.metodo_pago ?? '---',
    pago.estatus ?? '---',
  ]);

  autoTable(doc, {
    startY: startY + 4,
    head: [["#", "Usuario", "Correo", "Lote", "Concepto", "Monto", "Fecha", "Método", "Status"]],
    body: tableData,
    theme: "plain",
    tableWidth: W - 28,
    margin: { left: 14, right: 14 },
    styles: {
      fontSize: 7.5,
      cellPadding: { top: 3, bottom: 3, left: 3, right: 3 },
      textColor: GRIS,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: AZUL,
      textColor: BLANCO,
      fontStyle: "bold",
      fontSize: 8,
      cellPadding: { top: 4, bottom: 4, left: 3, right: 3 },
    },
    alternateRowStyles: { fillColor: AZUL_FILA },
    columnStyles: {
      0: { halign: "center", cellWidth: 8 },
      1: { cellWidth: 28 },
      2: { cellWidth: 38 },
      3: { halign: "center", cellWidth: 12 },
      4: { cellWidth: 30 },
      5: { halign: "right", cellWidth: 18 },
      6: { halign: "center", cellWidth: 18 },
      7: { halign: "center", cellWidth: 18 },
      8: { halign: "center", cellWidth: 14 },
    },
    didParseCell(data) {
      if (data.section === "body" && data.column.index === 8) {
        const val = data.cell.raw?.toLowerCase();
        if (val === "pagado")    data.cell.styles.textColor = VERDE;
        else if (val === "pendiente") data.cell.styles.textColor = ROJO;
        else if (val === "vencido")   data.cell.styles.textColor = AMARILLO;
        data.cell.styles.fontStyle = "bold";
      }
    },
    didDrawCell(data) {
      if (data.section === "body") {
        doc.setDrawColor(...LINEA);
        doc.setLineWidth(0.2);
        doc.line(
          data.cell.x,
          data.cell.y + data.cell.height,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height
        );
      }
    },
  });

  const finalY = doc.lastAutoTable.finalY + 8;
  doc.setDrawColor(...LINEA);
  doc.line(14, finalY, W - 14, finalY);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GRIS_MUT);
  doc.text(`Pagados: ${totalPagados}`, 14, finalY + 7);
  doc.setTextColor(...ROJO);
  doc.text(`Pendientes: ${totalPendientes}`, 14, finalY + 13);

  dibujarBandaTotal(doc, finalY, {
    label: "Monto total:",
    value: `$${totalMonto.toFixed(2)}`,
  });

  dibujarPie(doc);
  doc.save("reporte_pagos.pdf");
};
