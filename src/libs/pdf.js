// src/libs/pdf.js
const fs = require('fs');
const PDFDocument = require('pdfkit');

function formatCRC(amount) {
  const value = Number(amount || 0);
  return `CRC ${value.toFixed(2)}`;
}

function addPageNumbers(doc) {
  const range = doc.bufferedPageRange(); 

  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);

    const pageNumber = i - range.start + 1;
    const totalPages = range.count;

    const x = doc.page.margins.left;
    const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;

    const y = doc.page.height - doc.page.margins.bottom - 15;

    doc
      .fontSize(9)
      .fillColor('gray')
      .text(`${pageNumber}/${totalPages}`, x, y, { align: 'right', width })
      .fillColor('black');
  }
}

/**
 * Genera un PDF de reporte de ventas
 * @param {string} filePath - Ruta donde se guardará el archivo
 * @param {object} options
 * @param {string} options.businessName
 * @param {string} options.periodLabel
 * @param {object} options.summary
 * @param {array} options.breakdown
 */
function generateSalesReportPDF(filePath, { businessName, periodLabel, summary, breakdown }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        bufferPages: true, 
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // =========================
      // HEADER
      // =========================
      doc.fontSize(18).text(`Reporte de Ventas`, { align: 'center' }).moveDown(0.5);

      doc.fontSize(14).text(businessName, { align: 'center' }).moveDown(0.5);

      doc.fontSize(12).text(`Periodo: ${periodLabel}`, { align: 'center' }).moveDown(2);

      // =========================
      // RESUMEN GENERAL
      // =========================
      doc.fontSize(14).text('Resumen General', { underline: true }).moveDown(0.5);

      doc.fontSize(12);
      doc.text(`Total vendido: ${formatCRC(summary.total_sales)}`); // CRC (ISO 4217)
      doc.text(`Cantidad de facturas: ${summary.total_tickets || 0}`);
      doc.moveDown(2);

      // =========================
      // DESGLOSE
      // =========================
      doc.fontSize(14).text('Desglose por tipo', { underline: true }).moveDown(0.5);

      if (breakdown && breakdown.length > 0) {
        breakdown.forEach((item) => {
          const label =
            item.item_type === 'PRODUCT'
              ? 'Productos'
              : item.item_type === 'SERVICE'
              ? 'Servicios'
              : item.item_type;

          doc
            .fontSize(12)
            .text(
              `${label}: ${formatCRC(item.total_amount)} (${item.total_quantity || 0} unidades)` // ✅ CRC (ISO 4217)
            )
            .moveDown(0.5);
        });
      } else {
        doc.fontSize(12).text('No hay registros para este periodo.');
      }

      // =========================
      // FOOTER (texto final)
      // =========================
      doc.moveDown(3);
      doc
        .fontSize(10)
        .text(
          `Generado automáticamente por RoViLi SaaS - ${new Date().toLocaleString()}`,
          { align: 'center' }
        );

      addPageNumbers(doc);

      doc.end();

      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  generateSalesReportPDF,
};