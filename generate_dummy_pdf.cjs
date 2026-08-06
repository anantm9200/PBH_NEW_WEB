const { jsPDF } = require('jspdf');
const fs = require('fs');
const path = require('path');

async function generate() {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 50;
  const usableW = pageW - margin * 2;
  let y = 60;

  // Load logo
  let logoDataUrl = null;
  try {
    const logoPath = path.join(__dirname, 'public', 'pbh-logo.png');
    const logoBuffer = fs.readFileSync(logoPath);
    logoDataUrl = 'data:image/png;base64,' + logoBuffer.toString('base64');
  } catch (e) {
    console.warn('Could not load logo:', e.message);
  }

  const checkPage = (heightNeeded) => {
    if (y + heightNeeded > pageH - 60) {
      doc.addPage();
      y = 60;
    }
  };

  const addText = (text, size, color, bold = false, indent = 0) => {
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(String(text || ''), usableW - indent);
    checkPage(lines.length * size * 1.5);
    doc.text(lines, margin + indent, y);
    y += lines.length * size * 1.5;
  };

  const addSectionHeader = (title) => {
    checkPage(60);
    y += 16;
    // Gradient-like accent bar
    doc.setFillColor(99, 102, 241); // Indigo
    doc.rect(margin, y, 40, 3, 'F');
    doc.setFillColor(168, 85, 247); // Purple
    doc.rect(margin + 40, y, 30, 3, 'F');
    y += 18;
    doc.setFontSize(11);
    doc.setTextColor(99, 102, 241);
    doc.setFont('helvetica', 'bold');
    doc.text(title.toUpperCase(), margin, y);
    y += 22;
  };

  // ── Premium PDF Header ──────────────────────────────────────
  doc.setFillColor(5, 5, 26);
  doc.rect(0, 0, pageW, 140, 'F');
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 138, pageW, 2, 'F');

  // Logo
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', margin, 20, 60, 60);
    } catch (e) {
      console.warn('Failed to embed logo:', e.message);
    }
  }

  const nameX = logoDataUrl ? margin + 75 : margin;
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('PurpleBlue House', nameX, 47);

  doc.setFontSize(9);
  doc.setTextColor(165, 180, 252);
  doc.setFont('helvetica', 'normal');
  doc.text('Brand Communication Studio', nameX, 62);
  
  // URL
  doc.setTextColor(165, 180, 252);
  doc.text('purplebluehouse.com', nameX, 74);

  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('Brand Scope Report', margin, 105);

  doc.setFontSize(9);
  doc.setTextColor(150, 160, 210);
  doc.setFont('helvetica', 'normal');
  doc.text('CONFIDENTIAL', margin, 122);
  doc.text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), pageW - margin, 122, { align: 'right' });

  y = 165;

  // ── Client Details Card ─────────────────────────────────────
  const clientCardH = 85;
  doc.setFillColor(248, 248, 255);
  doc.setDrawColor(230, 230, 245);
  doc.roundedRect(margin, y, usableW, clientCardH, 8, 8, 'FD');

  const col1X = margin + 20;
  const col2X = margin + usableW / 2 + 10;

  doc.setFontSize(8); doc.setTextColor(140, 140, 160); doc.setFont('helvetica', 'normal');
  doc.text('CLIENT', col1X, y + 20);
  doc.text('COMPANY', col2X, y + 20);
  doc.setFontSize(12); doc.setTextColor(30, 30, 50); doc.setFont('helvetica', 'bold');
  doc.text('Prerita Mathur', col1X, y + 35);
  doc.text('Arise Ventures Pvt. Ltd.', col2X, y + 35);

  doc.setFontSize(8); doc.setTextColor(140, 140, 160); doc.setFont('helvetica', 'normal');
  doc.text('EMAIL', col1X, y + 55);
  doc.text('PHONE', col2X, y + 55);
  doc.setFontSize(10); doc.setTextColor(60, 60, 80); doc.setFont('helvetica', 'normal');
  doc.text('prerita@ariseventures.com', col1X, y + 68);
  doc.text('9876543210', col2X, y + 68);

  y += clientCardH + 20;

  // ── Brand Audit Responses ───────────────────────────────────
  addSectionHeader('Brand Audit Responses');

  const dummyQA = [
    { q: 'Q1. What stage is your brand currently in?', a: 'We are scaling into new markets or audiences' },
    { q: 'Q2. What feels unclear or inconsistent right now?', a: 'Our messaging changes across platforms, Our brand story is not clear' },
    { q: 'Q3. What are you trying to build or improve?', a: 'A full brand identity, Website structure and content' },
    { q: 'Q4. Where will this brand need to show up?', a: 'Website, Social media, Investor or stakeholder decks' },
    { q: 'Q5. What kind of support are you expecting from PBH?', a: 'Help us build the brand foundation, Help us create content and communication systems' },
    { q: 'Q6. What kind of engagement are you looking for?', a: '6-month engagement', note: 'Best for a focused but complete brand-building process across strategy, identity, and communication systems.' },
  ];

  dummyQA.forEach((item, i) => {
    const titleLines = doc.splitTextToSize(item.q, usableW - 20);
    const ansLines = doc.splitTextToSize(item.a, usableW - 40);
    let notesLines = [];
    let blockHeight = 15 + (titleLines.length * 14) + (ansLines.length * 12) + 15;
    if (item.note) {
      notesLines = doc.splitTextToSize(`Notes: ${item.note}`, usableW - 40);
      blockHeight += (notesLines.length * 12) + 5;
    }

    checkPage(blockHeight + 15);

    doc.setFillColor(252, 252, 254);
    doc.setDrawColor(225, 225, 235);
    doc.roundedRect(margin, y, usableW, blockHeight, 6, 6, 'FD');

    let currentY = y + 20;

    doc.setFontSize(11);
    doc.setTextColor(20, 20, 40);
    doc.setFont('helvetica', 'bold');
    doc.text(titleLines, margin + 15, currentY);
    currentY += titleLines.length * 14 + 5;

    doc.setFontSize(10);
    doc.setTextColor(80, 80, 100);
    doc.setFont('helvetica', 'bold');
    doc.text(ansLines, margin + 35, currentY);

    doc.setTextColor(99, 102, 241);
    doc.setFontSize(14);
    doc.text('•', margin + 18, currentY);

    currentY += ansLines.length * 12 + 2;

    if (item.note) {
      currentY += 5;
      doc.setFontSize(9);
      doc.setTextColor(130, 130, 140);
      doc.setFont('helvetica', 'normal');
      doc.text(notesLines, margin + 35, currentY);
    }

    y += blockHeight + 12;
  });

  // ── Strategy Blueprint ──────────────────────────────────────
  addSectionHeader('Strategy Blueprint');

  const blueprintItems = [
    { label: 'Engagement Duration', val: '6-month engagement' },
    { label: 'Commencement', val: 'August 2026' },
    { label: 'Suggested Starting Point', val: 'Brand Discovery Workshop' },
  ];

  const bpCardH = 22 * blueprintItems.length + 20;
  checkPage(bpCardH + 10);
  doc.setFillColor(248, 248, 255);
  doc.setDrawColor(230, 230, 245);
  doc.roundedRect(margin, y, usableW, bpCardH, 6, 6, 'FD');
  let bpY = y + 18;
  blueprintItems.forEach(item => {
    doc.setFontSize(9); doc.setTextColor(120, 120, 150); doc.setFont('helvetica', 'bold');
    doc.text(String(item.label).toUpperCase(), margin + 15, bpY);
    doc.setFontSize(11); doc.setTextColor(30, 30, 50); doc.setFont('helvetica', 'normal');
    doc.text(String(item.val), margin + 180, bpY);
    bpY += 22;
  });
  y += bpCardH + 15;

  // ── Selected Deliverables ───────────────────────────────────
  addSectionHeader('Selected Deliverables');

  const colWidth = (usableW - 15) / 2;

  const routes = [
    {
      title: 'BRAND BOULEVARD',
      lineItems: [
        { name: 'Brand Workshop & Audit', items: ['Brand Discovery Workshop', 'Brand Audit', 'Stakeholder Interviews Summary', 'Competitor Landscape Mapping', 'Audience Understanding Snapshot', 'Brand Gap Analysis', 'Positioning Territories', 'Workshop Summary Deck'] },
        { name: 'Brand Identity System', items: ['Logo (Primary), Variants and Usage', 'Brand Values, Tone & Voice', 'Brand Personality Mapping', 'Typography System', 'Color Palette', 'Visual Language', 'Iconography Style', 'Imagery & Photography', 'Brand Guidelines', 'Mission & Vision'] },
        { name: 'Design Systems', items: ['Layout Grid System', 'Typography Hierarchy', 'Color Application Rules', 'Visual Consistency Rules'] },
      ]
    },
    {
      title: 'STORYTELLING CORNER',
      lineItems: [
        { name: 'Creative Direction', items: ['Campaign Concepts & Strategy', 'Visual Direction Boards', 'Content Themes'] },
        { name: 'Website Framework', items: ['Information Architecture', 'Website Audit and Page Flow', 'User Journey Mapping', 'Website Copywriting'] },
      ]
    }
  ];

  routes.forEach(route => {
    checkPage(40);
    y += 10;
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 60);
    doc.setFont('helvetica', 'bold');
    doc.text(route.title, margin, y);
    y += 20;

    route.lineItems.forEach(li => {
      checkPage(35);
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 140);
      doc.setFont('helvetica', 'bold');
      doc.text(li.name, margin + 5, y);
      y += 15;

      let fillColor, strokeColor;
      if (route.title === 'BRAND BOULEVARD') {
        fillColor = [240, 235, 255];
        strokeColor = [210, 200, 240];
      } else {
        fillColor = [248, 245, 255];
        strokeColor = [220, 215, 240];
      }

      for (let i = 0; i < li.items.length; i += 2) {
        checkPage(45);

        doc.setFillColor(...fillColor);
        doc.setDrawColor(...strokeColor);
        doc.roundedRect(margin, y, colWidth, 34, 4, 4, 'FD');
        doc.setTextColor(99, 102, 241);
        doc.setFontSize(14);
        doc.text('•', margin + 12, y + 22);
        doc.setTextColor(40, 40, 50);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        const lines1 = doc.splitTextToSize(li.items[i], colWidth - 35);
        doc.text(lines1[0] + (lines1.length > 1 ? '...' : ''), margin + 28, y + 21);

        if (i + 1 < li.items.length) {
          const rightX = margin + colWidth + 15;
          doc.setFillColor(...fillColor);
          doc.setDrawColor(...strokeColor);
          doc.roundedRect(rightX, y, colWidth, 34, 4, 4, 'FD');
          doc.setTextColor(99, 102, 241);
          doc.setFontSize(14);
          doc.text('•', rightX + 12, y + 22);
          doc.setTextColor(40, 40, 50);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          const lines2 = doc.splitTextToSize(li.items[i + 1], colWidth - 35);
          doc.text(lines2[0] + (lines2.length > 1 ? '...' : ''), rightX + 28, y + 21);
        }
        y += 44;
      }
      y += 10;
    });
    y += 10;
  });

  // ── Footer ──────────────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(0.5);
    doc.line(margin, pageH - 40, pageW - margin, pageH - 40);
    doc.setFontSize(7);
    doc.setTextColor(140, 140, 160);
    doc.setFont('helvetica', 'normal');
    doc.text('PurpleBlue House', margin, pageH - 28);
    doc.text('purplebluehouse.com', margin + 100, pageH - 28);
    doc.text('Confidential', margin, pageH - 18);
    doc.setTextColor(99, 102, 241);
    doc.text(`${i} / ${pageCount}`, pageW - margin, pageH - 28, { align: 'right' });
  }

  // Save
  const outPath = path.join(__dirname, 'dummy_scope_report.pdf');
  const buffer = doc.output('arraybuffer');
  fs.writeFileSync(outPath, Buffer.from(buffer));
  console.log('PDF saved to:', outPath);
}

generate().catch(console.error);
