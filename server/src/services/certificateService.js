const PDFDocument = require('pdfkit');

const LANGUAGE_LABELS = { python: 'Python', java: 'Java', cpp: 'C++', c: 'C' };

function streamCertificatePdf(res, { learnerName, languageId, score, certificateId, issuedAt }) {
  const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="certificate-${certificateId}.pdf"`);
  doc.pipe(res);

  const { width, height } = doc.page;

  doc.rect(20, 20, width - 40, height - 40).lineWidth(3).stroke('#10b981');
  doc.rect(30, 30, width - 60, height - 60).lineWidth(1).stroke('#94a3b8');

  doc.fontSize(14).fillColor('#64748b').font('Helvetica-Bold')
    .text('CODEPATH', 0, 70, { align: 'center' });

  doc.fontSize(30).fillColor('#0f172a').font('Helvetica-Bold')
    .text('Certificate of Completion', 0, 100, { align: 'center' });

  doc.fontSize(14).fillColor('#475569').font('Helvetica')
    .text('This certifies that', 0, 160, { align: 'center' });

  doc.fontSize(26).fillColor('#0f172a').font('Helvetica-Bold')
    .text(learnerName, 0, 190, { align: 'center' });

  const languageLabel = LANGUAGE_LABELS[languageId] || languageId;
  doc.fontSize(14).fillColor('#475569').font('Helvetica')
    .text(`has successfully completed the ${languageLabel} track on CodePath`, 0, 235, { align: 'center' });

  doc.fontSize(14).fillColor('#10b981').font('Helvetica-Bold')
    .text(`Score: ${score}%`, 0, 265, { align: 'center' });

  const dateStr = new Date(issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.fontSize(11).fillColor('#64748b').font('Helvetica')
    .text(`Issued on ${dateStr}`, 0, height - 100, { align: 'center' });

  doc.fontSize(9).fillColor('#94a3b8').font('Helvetica')
    .text(`Certificate ID: ${certificateId}`, 0, height - 80, { align: 'center' });
  doc.fontSize(9).fillColor('#94a3b8')
    .text(`Verify at /verify/${certificateId}`, 0, height - 65, { align: 'center' });

  doc.end();
}

module.exports = { streamCertificatePdf };
