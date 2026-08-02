const PDFDocument = require('pdfkit');

const LANGUAGE_LABELS = { python: 'Python', java: 'Java', cpp: 'C++', c: 'C' };
const ACCENT = '#10b981';
const INK = '#1e293b';
const MUTED = '#64748b';

function drawSeal(doc, cx, cy) {
  doc.save();
  doc.circle(cx, cy, 22).lineWidth(2).stroke(ACCENT);
  doc.circle(cx, cy, 17).lineWidth(0.75).stroke('#94a3b8');
  doc.save();
  doc.lineWidth(2.4).strokeColor(ACCENT).lineCap('round').lineJoin('round');
  doc.moveTo(cx - 8, cy).lineTo(cx - 2, cy + 7).lineTo(cx + 9, cy - 8).stroke();
  doc.restore();
  doc.restore();
}

function streamCertificatePdf(res, { learnerName, languageId, score, certificateId, issuedAt }) {
  const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="certificate-${certificateId}.pdf"`);
  doc.pipe(res);

  const { width, height } = doc.page;
  const centerX = width / 2;

  // Decorative double border
  doc.rect(24, 24, width - 48, height - 48).lineWidth(1.5).stroke(ACCENT);
  doc.rect(32, 32, width - 64, height - 64).lineWidth(0.75).stroke('#cbd5e1');

  drawSeal(doc, centerX, 78);

  doc.fontSize(11).fillColor(MUTED).font('Helvetica-Bold')
    .text('C O D E P A T H', 0, 112, { align: 'center', characterSpacing: 1 });

  doc.fontSize(32).fillColor(INK).font('Times-Bold')
    .text('Certificate of Completion', 0, 150, { align: 'center' });

  // Short decorative divider
  doc.moveTo(centerX - 60, 196).lineTo(centerX + 60, 196).lineWidth(1).stroke('#cbd5e1');
  doc.circle(centerX, 196, 2).fill(ACCENT);

  doc.fontSize(13).fillColor(MUTED).font('Helvetica')
    .text('This certifies that', 0, 216, { align: 'center' });

  doc.fontSize(30).fillColor(INK).font('Times-Bold')
    .text(learnerName, 0, 242, { align: 'center' });
  const nameWidth = doc.widthOfString(learnerName);
  doc.moveTo(centerX - nameWidth / 2 - 10, 282).lineTo(centerX + nameWidth / 2 + 10, 282)
    .lineWidth(0.75).stroke('#cbd5e1');

  const languageLabel = LANGUAGE_LABELS[languageId] || languageId;
  doc.fontSize(13).fillColor(MUTED).font('Helvetica')
    .text(`has successfully completed the ${languageLabel} programming track`, 0, 296, { align: 'center' });

  // Signature-style footer: date on the left, score on the right
  const dateStr = new Date(issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const footerY = height - 100;
  const blockWidth = 190;
  const leftX = centerX - 220;
  const rightX = centerX + 220 - blockWidth;

  doc.moveTo(leftX, footerY).lineTo(leftX + blockWidth, footerY).lineWidth(0.75).stroke('#cbd5e1');
  doc.fontSize(12).fillColor(INK).font('Helvetica-Bold')
    .text(dateStr, leftX, footerY + 8, { width: blockWidth, align: 'center' });
  doc.fontSize(9).fillColor(MUTED).font('Helvetica')
    .text('DATE ISSUED', leftX, footerY + 26, { width: blockWidth, align: 'center', characterSpacing: 0.5 });

  doc.moveTo(rightX, footerY).lineTo(rightX + blockWidth, footerY).lineWidth(0.75).stroke('#cbd5e1');
  doc.fontSize(12).fillColor(ACCENT).font('Helvetica-Bold')
    .text(`${score}%`, rightX, footerY + 8, { width: blockWidth, align: 'center' });
  doc.fontSize(9).fillColor(MUTED).font('Helvetica')
    .text('FINAL SCORE', rightX, footerY + 26, { width: blockWidth, align: 'center', characterSpacing: 0.5 });

  doc.end();
}

module.exports = { streamCertificatePdf };
