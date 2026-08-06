const { jsPDF } = require('jspdf');
const fs = require('fs');

const doc = new jsPDF({
  orientation: 'portrait',
  unit: 'mm',
  format: 'a4'
});

const margin = 20;

doc.setFillColor(18, 18, 40); 
doc.rect(0, 0, 210, 297, 'F');
doc.setFillColor(76, 29, 149); 
doc.rect(0, 0, 210, 120, 'F');

const nameX = margin;
doc.setFontSize(22);
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.text('PurpleBlue House', nameX, 47);

doc.setFontSize(9);
doc.setTextColor(165, 180, 252);
doc.setFont('helvetica', 'normal');
doc.text('Brand Communication Studio', nameX, 62);

doc.setTextColor(165, 180, 252);
doc.text('pbh.invadecode.ai', nameX, 74);

doc.setFontSize(18);
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.text('Brand Scope Report', margin, 105);

fs.writeFileSync('preview.pdf', doc.output(), 'binary');
