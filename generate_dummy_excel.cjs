const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

async function generate() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'PurpleBlue House';
  const sheet = workbook.addWorksheet('Scope of Work', { views: [{ showGridLines: false }] });

  // Column Widths
  sheet.getColumn(1).width = 4;
  sheet.getColumn(2).width = 8;
  sheet.getColumn(3).width = 35;
  sheet.getColumn(4).width = 50;

  const totalDeliverables = 14;
  const totalRoutes = 2;
  const generatedDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  // 1. Title Header
  const headerRow = sheet.addRow(["", "SCOPE OF WORK", "", ""]);
  headerRow.font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
  headerRow.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
  headerRow.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
  sheet.mergeCells('B1:D1');
  headerRow.height = 40;
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

  // Subtitle
  const subtitleRow = sheet.addRow(["", `PurpleBlue House - Brand Strategy Deliverables for Dummy Client Inc.`, "", ""]);
  subtitleRow.font = { name: 'Arial', size: 11, italic: true, color: { argb: 'FFA5B4FC' } };
  subtitleRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
  subtitleRow.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
  subtitleRow.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF121228' } };
  sheet.mergeCells(`B${subtitleRow.number}:D${subtitleRow.number}`);
  subtitleRow.height = 22;
  subtitleRow.alignment = { vertical: 'middle', horizontal: 'center' };

  sheet.addRow([]);

  // Summary Strip
  const summaryRow = sheet.addRow(["", `Generated: ${generatedDate}`, `${totalDeliverables} Deliverables Selected`, `Across ${totalRoutes} Routes`]);
  summaryRow.height = 24;
  [2, 3, 4].forEach(colIdx => {
    const cell = summaryRow.getCell(colIdx);
    cell.font = { size: 10, bold: true, color: { argb: 'FF4C1D95' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
  });

  sheet.addRow([]);

  const addField = (label, value) => {
    const row = sheet.addRow(["", label, "", value]);
    sheet.mergeCells(`B${row.number}:C${row.number}`);
    row.getCell(2).font = { bold: true, color: { argb: 'FF475569' } };
    row.getCell(4).font = { color: { argb: 'FF0F172A' } };
    row.getCell(2).border = { bottom: { style: 'thin', color: { argb: 'FFEEF2F6' } } };
    row.getCell(3).border = { bottom: { style: 'thin', color: { argb: 'FFEEF2F6' } } };
    row.getCell(4).border = { bottom: { style: 'thin', color: { argb: 'FFEEF2F6' } } };
  };

  const clientHeader = sheet.addRow(["", "CLIENT DETAILS", "", ""]);
  clientHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
  sheet.mergeCells(`B${clientHeader.number}:D${clientHeader.number}`);

  addField("Name", "John Doe");
  addField("Company", "Dummy Client Inc.");
  addField("Email", "john@dummy.com");
  addField("Phone", "+1 234 567 8900");

  sheet.addRow([]);

  const contextHeader = sheet.addRow(["", "CONTEXT & TIMELINE", "", ""]);
  contextHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
  sheet.mergeCells(`B${contextHeader.number}:D${contextHeader.number}`);

  addField("Engagement Depth", "6-month engagement");
  addField("Commencement Date", "August 2026");
  addField("Suggested Starting Point", "Brand Discovery Workshop");

  sheet.addRow([]);

  const quizHeader = sheet.addRow(["", "BRAND AUDIT RESPONSES", "", ""]);
  quizHeader.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
  sheet.mergeCells(`B${quizHeader.number}:D${quizHeader.number}`);

  const qaHeaderRow = sheet.addRow(["", "No.", "Question", "Client's Answer"]);
  qaHeaderRow.height = 22;
  [2, 3, 4].forEach(colIdx => {
    const cell = qaHeaderRow.getCell(colIdx);
    cell.font = { bold: true, size: 10, color: { argb: 'FF4C1D95' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
    cell.alignment = { vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
  });

  const dummyQA = [
    { q: 'Q1. What stage is your brand currently in?', a: 'We are scaling into new markets or audiences' },
    { q: 'Q2. What feels unclear or inconsistent right now?', a: 'Our messaging changes across platforms, Our brand story is not clear' },
    { q: 'Q6. What kind of engagement are you looking for?', a: '6-month engagement' },
  ];

  let qNo = 1;
  dummyQA.forEach(q => {
    const row = sheet.addRow(["", qNo, q.q, q.a]);
    row.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
    row.getCell(3).alignment = { wrapText: true, vertical: 'middle' };
    row.getCell(4).alignment = { wrapText: true, vertical: 'middle' };
    [2, 3, 4].forEach(colIdx => {
      const cell = row.getCell(colIdx);
      cell.font = { color: { argb: 'FF334155' } };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFEDE9FE' } },
        left: { style: 'thin', color: { argb: 'FFEDE9FE' } },
        right: { style: 'thin', color: { argb: 'FFEDE9FE' } }
      };
    });
    qNo++;
  });

  sheet.addRow([]);

  const tableTitleRow = sheet.addRow(["", "SELECTED DELIVERABLES", "", ""]);
  tableTitleRow.font = { size: 12, bold: true, color: { argb: 'FF6366F1' } };
  sheet.mergeCells(`B${tableTitleRow.number}:D${tableTitleRow.number}`);

  const routeRow = sheet.addRow(["", "BRAND BOULEVARD", "", ""]);
  routeRow.height = 24;
  sheet.mergeCells(`B${routeRow.number}:D${routeRow.number}`);
  routeRow.getCell(2).font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
  routeRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } };
  routeRow.getCell(2).alignment = { vertical: 'middle' };

  const subHeaderRow = sheet.addRow(["", "No.", "Line Item / Category", "Deliverable"]);
  subHeaderRow.height = 22;
  [2, 3, 4].forEach(colIdx => {
    const cell = subHeaderRow.getCell(colIdx);
    cell.font = { bold: true, size: 10, color: { argb: 'FF4C1D95' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDE9FE' } };
    cell.alignment = { vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFDDD6FE' } } };
  });

  // Example deliverables
  const routeItems = [
    { cat: 'Brand Workshop & Audit', d: 'Brand Discovery Workshop' },
    { cat: '', d: 'Brand Audit' },
    { cat: 'Design Systems', d: 'Layout Grid System (Phase 2)' },
  ];

  let serialNo = 1;
  routeItems.forEach((li, idx) => {
    const row = sheet.addRow(["", serialNo, li.cat, li.d]);
    [2, 3, 4].forEach(colIdx => {
      const cell = row.getCell(colIdx);
      cell.font = { color: { argb: 'FF334155' } };
      cell.alignment = { vertical: 'top', wrapText: true };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFEDE9FE' } },
        left: { style: 'thin', color: { argb: 'FFEDE9FE' } },
        right: { style: 'thin', color: { argb: 'FFEDE9FE' } }
      };
    });
    serialNo++;
  });

  const outPath = path.join(__dirname, 'dummy_scope_report.xlsx');
  await workbook.xlsx.writeFile(outPath);
  console.log('Excel saved to:', outPath);
}

generate().catch(console.error);
