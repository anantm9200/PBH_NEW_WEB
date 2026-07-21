import { createClient } from "@supabase/supabase-js";
import ExcelJS from "exceljs";

const ROUTES_INFO = {
  'BB': 'Brand Boulevard',
  'SAS': 'SciArt Saga',
  'STC': 'Storytelling Corner'
};

// Kept in sync with QUIZ_QUESTIONS in src/App.jsx — option labels in order,
// used only to show which numbered option a lead selected in the export.
const QUIZ_QUESTIONS_REF = {
  q1_stage: ['We are launching a new brand', 'We are refreshing an existing brand', 'We are scaling into new markets or audiences', 'We have multiple offerings and need more clarity', 'We have a brand, but it does not feel aligned anymore'],
  q2_unclear: ['Our messaging changes across platforms', 'Our internal teams interpret the brand differently', 'Our logo, colours, or visuals do not feel strong enough', 'Our brand story is not clear', 'Our decks, templates, and collaterals are inconsistent', 'Our audience does not fully understand what we do'],
  q3_build: ['A full brand identity', 'A stronger story for our product, innovation, or institution', 'A scalable design system', 'Website structure and content', 'Social media and content direction', 'Launch or go-to-market communication', 'Event, experience, or on-ground branding', 'Merchandise, kits, or brand collectibles'],
  q4_showup: ['Website', 'Social media', 'Investor or stakeholder decks', 'Internal teams', 'Events or conferences', 'Physical spaces', 'Product packaging', 'Creator or community activations', 'Policy, research, or knowledge platforms'],
  q5_support: ['Help us diagnose what is missing', 'Help us build the brand foundation', 'Help us explain a complex idea simply', 'Help us create a complete visual system', 'Help us prepare for launch or scale', 'Help us create content and communication systems', 'Help us create brand experiences or events'],
  q6_duration: ['6-month engagement', '1-year engagement', '3-month focused engagement'],
};

// Kept in sync with DELIVERABLES_MASTER in src/App.jsx — names only, used to
// resolve stored deliverable IDs into readable labels for the export.
const DELIVERABLES_MASTER = [
  { id: 'D001', name: 'Brand Discovery Workshop' }, { id: 'D002', name: 'Brand Audit' }, { id: 'D003', name: 'Stakeholder Interviews Summary' },
  { id: 'D004', name: 'Competitor Landscape Mapping' }, { id: 'D005', name: 'Audience Understanding Snapshot' }, { id: 'D006', name: 'Brand Gap Analysis' },
  { id: 'D007', name: 'Positioning Territories' }, { id: 'D008', name: 'Workshop Summary Deck' }, { id: 'D009', name: 'Logo (Primary), Variants and Usage' },
  { id: 'D010', name: 'Brand Values, Tone & Voice' }, { id: 'D011', name: 'Brand Personality Mapping' }, { id: 'D012', name: 'Typography System' },
  { id: 'D013', name: 'Color Palette' }, { id: 'D014', name: 'Visual Language' }, { id: 'D015', name: 'Iconography Style' },
  { id: 'D016', name: 'Imagery & Photography' }, { id: 'D017', name: 'Brand Guidelines' }, { id: 'D018', name: 'Mission & Vision' },
  { id: 'D019', name: 'Layout Grid System' }, { id: 'D020', name: 'Typography Hierarchy' }, { id: 'D021', name: 'Color Application Rules' },
  { id: 'D022', name: 'Visual Consistency Rules' }, { id: 'D023', name: 'Social Templates' }, { id: 'D024', name: 'Presentation Templates' },
  { id: 'D025', name: 'Document Templates' }, { id: 'D026', name: 'UI Components' }, { id: 'D027', name: 'Design System Manual' },
  { id: 'D028', name: 'Visiting Cards' }, { id: 'D029', name: 'Letterheads' }, { id: 'D030', name: 'Email Signatures' },
  { id: 'D031', name: 'Merchandise' }, { id: 'D032', name: 'Brochures / Flyers' }, { id: 'D033', name: 'Lanyards / Badges' },
  { id: 'D034', name: 'Event Collaterals' }, { id: 'D035', name: 'Packaging Design' }, { id: 'D036', name: 'Packaging System' },
  { id: 'D095', name: 'Main Entrance Signage' }, { id: 'D096', name: 'Reception or Welcome Wall' }, { id: 'D097', name: 'Office / Studio Wall Graphics' },
  { id: 'D098', name: 'Direction Signs Inside the Space' }, { id: 'D099', name: 'Room or Zone Names' }, { id: 'D100', name: 'Brand Message Walls' },
  { id: 'D101', name: 'Glass Stickers or Partition Graphics' }, { id: 'D102', name: 'Posters or Framed Visuals' }, { id: 'D103', name: 'Pantry / Common Area Branding' },
  { id: 'D104', name: 'Workshop or Event Corner Branding' }, { id: 'D105', name: 'Print-Ready Files for Vendors' }, { id: 'D106', name: 'Installation Guidance' },
  { id: 'D037', name: 'Innovation Framework' }, { id: 'D038', name: 'Policy/Whitepaper Templates' }, { id: 'D039', name: 'Publication Templates' },
  { id: 'D040', name: 'Brand Nomenclature' }, { id: 'D041', name: 'Innovative Leave-Behinds' }, { id: 'D042', name: 'SciArt Brand Architecture' },
  { id: 'D043', name: 'Innovation Storytelling Deck' }, { id: 'D044', name: 'Brand IP Concepts' }, { id: 'D045', name: 'Experience Concepts' },
  { id: 'D046', name: 'Interactive Installations' }, { id: 'D047', name: 'Experience Booths' }, { id: 'D048', name: 'Kiosk Design' },
  { id: 'D049', name: 'Curated Community Building' }, { id: 'D050', name: 'Micro-Events Strategy' }, { id: 'D051', name: 'Product Narrative' },
  { id: 'D054', name: 'Product Positioning' }, { id: 'D055', name: 'Product Nomenclature' }, { id: 'D056', name: 'Packaging Story' },
  { id: 'D057', name: 'Product Story Deck' }, { id: 'D058', name: 'Go-To Market Strategy' }, { id: 'D062', name: 'Product Launch Strategy' },
  { id: 'D064', name: 'Launch & PR Kit' }, { id: 'D065', name: 'GTM Playbook' }, { id: 'D066', name: 'Campaign Concepts & Strategy' },
  { id: 'D067', name: 'Visual Direction Boards' }, { id: 'D068', name: 'Content Themes' }, { id: 'D069', name: 'Art Direction' },
  { id: 'D070', name: 'Shoot Direction' }, { id: 'D072', name: 'Content Strategy' }, { id: 'D073', name: 'Content Buckets' },
  { id: 'D074', name: 'Monthly Plan' }, { id: 'D075', name: 'Influencer Strategy' }, { id: 'D077', name: 'Post/Reel Directions' },
  { id: 'D078', name: 'Engagement Hooks' }, { id: 'D079', name: 'Social Playbook' }, { id: 'D080', name: 'Information Architecture' },
  { id: 'D081', name: 'Website Audit and Page Flow' }, { id: 'D082', name: 'User Journey Mapping' }, { id: 'D083', name: 'Website Copywriting' },
  { id: 'D084', name: 'Website UI/UX' }, { id: 'D087', name: 'Event Theme' }, { id: 'D088', name: 'Event Identity' },
  { id: 'D089', name: 'Stage Design' }, { id: 'D090', name: 'Collateral System' }, { id: 'D091', name: 'Delegate Kits' },
  { id: 'D092', name: 'Signage System' }, { id: 'D094', name: 'Event Toolkit' },
  // Retired deliverables — kept here only so any older lead records that still
  // reference these IDs resolve to a readable name instead of a raw code.
  { id: 'D052', name: 'Feature-Benefit Mapping' }, { id: 'D053', name: 'Use-case Storytelling' }, { id: 'D059', name: 'Messaging Framework' },
  { id: 'D060', name: 'Audience Segmentation' }, { id: 'D061', name: 'Campaign Hooks' }, { id: 'D063', name: 'Content Direction' },
  { id: 'D071', name: 'Creative Deck' }, { id: 'D076', name: 'Campaign Ideas' }, { id: 'D085', name: 'CTA Strategy' },
  { id: 'D086', name: 'Developer Brief' }, { id: 'D093', name: 'Hybrid Integration' }
];

const getRouteName = (id) => ROUTES_INFO[id] || id;
const getDeliverableName = (id) => {
  const match = DELIVERABLES_MASTER.find(d => d.id === id);
  return match ? match.name : id;
};

// Formats selected quiz answers as "Option N: label" so it's clear which
// numbered choice(s) the lead picked, not just the raw label text.
const formatAnswerWithOptionNumbers = (questionId, selectedAnswers) => {
  const options = QUIZ_QUESTIONS_REF[questionId];
  const labels = Array.isArray(selectedAnswers) ? selectedAnswers : [selectedAnswers];
  return labels.map((label) => {
    const idx = options ? options.indexOf(label) : -1;
    return idx === -1 ? label : `Option ${idx + 1}: ${label}`;
  }).join("\n");
};

// --- Shared styling helper ---
const styleWorksheet = (worksheet) => {
  // Bold white-on-dark header row
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1A1A2E' }
  };
  worksheet.getRow(1).alignment = { vertical: 'middle', wrapText: true };

  // Style data rows
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell) => {
      cell.alignment = { vertical: 'top', wrapText: true };
      if (rowNumber > 1) {
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };
      }
    });
  });
};

export default async function handler(req, res) {
  // Simple security check so only you can download this
  const { key } = req.query;
  if (key !== "pbhadmin2024") {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: "Missing Supabase configuration." });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // Fetch from BOTH tables in parallel
    const [leadsResult, inquiriesResult] = await Promise.all([
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
      supabase.from("contact_inquiries").select("*").order("created_at", { ascending: false })
    ]);

    if (leadsResult.error) throw leadsResult.error;
    if (inquiriesResult.error) throw inquiriesResult.error;

    const leads = leadsResult.data || [];
    const inquiries = inquiriesResult.data || [];

    if (leads.length === 0 && inquiries.length === 0) {
      return res.status(404).json({ message: "No data found in either table." });
    }

    // Create the Excel Workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'PurpleBlue House';
    workbook.created = new Date();

    // ==========================================
    // SHEET 1: Brand Scope Leads (from 'leads' table — untouched)
    // ==========================================
    const scopeSheet = workbook.addWorksheet("Brand Scope Leads", {
      properties: { tabColor: { argb: 'FF6865FA' } }
    });

    // Hidden helper sheet: one column per lead, listing every one of their
    // deliverables as "D001 - Name (Priority)". The visible "Selected
    // Deliverables" cell gets a native Excel dropdown (Data Validation list)
    // pointing at that lead's column — click the cell, then the dropdown
    // arrow, to scroll a list showing both the code and the name together.
    const lookupSheet = workbook.addWorksheet("_DeliverablesLookup");
    lookupSheet.state = 'veryHidden';

    const colLetter = (index) => {
      let n = index, s = '';
      while (n >= 0) { s = String.fromCharCode((n % 26) + 65) + s; n = Math.floor(n / 26) - 1; }
      return s;
    };

    if (leads.length > 0) {
      const scopeFormatted = leads.map((lead, leadIndex) => {
        // "Brand Stage" was stored under a column that a legacy code path
        // no longer populates. The same information is reliably present in
        // the Q1 quiz answer, so fall back to that instead of showing N/A.
        const answersList = (lead.answers_raw && typeof lead.answers_raw === "object")
          ? Object.values(lead.answers_raw)
          : [];
        const q1Answer = answersList.find(a => a.question_id === 'q1_stage');
        const brandStage = lead.brand_stage || (q1Answer?.selected_answers
          ? (Array.isArray(q1Answer.selected_answers) ? q1Answer.selected_answers.join(", ") : q1Answer.selected_answers)
          : "N/A");

        const deliverableIds = Array.isArray(lead.selected_deliverables) ? lead.selected_deliverables : [];
        const priorities = lead.priorities || {};

        // Write this lead's full deliverable list into their own column on
        // the hidden lookup sheet.
        const col = colLetter(leadIndex);
        deliverableIds.forEach((id, i) => {
          lookupSheet.getCell(`${col}${i + 1}`).value = `${id} - ${getDeliverableName(id)} (${priorities[id] || "Standard"})`;
        });

        const row = {
          "Date Submitted": new Date(lead.created_at).toLocaleString(),
          Name: lead.name,
          Email: lead.email,
          Company: lead.company,
          "Brand Stage": brandStage,
          "Starting Point": lead.starting_point || "N/A",
          "Identified Gaps": Array.isArray(lead.identified_gaps) ? lead.identified_gaps.map(g => `• ${g}`).join("\n") : "",
          "Recommended Routes": Array.isArray(lead.recommended_routes) ? lead.recommended_routes.map(r => `• ${getRouteName(r)}`).join("\n") : "",
          "Selected Routes": Array.isArray(lead.selected_routes) ? lead.selected_routes.map(r => `• ${getRouteName(r)}`).join("\n") : "",
          "Selected Deliverables": deliverableIds.length > 0
            ? `▼ ${deliverableIds.length} deliverables — click, then click the arrow, to browse`
            : "None",
        };

        // Extract quiz answers into readable columns, showing which numbered
        // option(s) were selected alongside the label.
        answersList.forEach((ans) => {
          if (ans.question_text && ans.selected_answers) {
            const answerText = formatAnswerWithOptionNumbers(ans.question_id, ans.selected_answers);
            row[`Q: ${ans.question_text}`] = answerText + (ans.user_comments ? ` (Note: ${ans.user_comments})` : "");
          }
        });

        // Excel's Data Validation "list" type doesn't reliably accept a raw
        // cross-sheet range in the formula — it needs a Named Range instead.
        const rangeName = `DeliverablesLead${leadIndex}`;
        if (deliverableIds.length > 0) {
          workbook.definedNames.add(`_DeliverablesLookup!$${col}$1:$${col}$${deliverableIds.length}`, rangeName);
        }

        return { row, deliverableCount: deliverableIds.length, rangeName };
      });

      // Build columns from all unique keys
      const scopeHeaders = new Set();
      scopeFormatted.forEach(({ row }) => Object.keys(row).forEach(key => scopeHeaders.add(key)));

      const scopeColumns = Array.from(scopeHeaders).map(header => ({
        header,
        key: header,
        width: header === "Selected Deliverables" ? 55 : 35
      }));
      scopeSheet.columns = scopeColumns;
      const deliverablesColIndex = scopeColumns.findIndex(c => c.key === "Selected Deliverables") + 1;

      scopeFormatted.forEach(({ row, deliverableCount, rangeName }) => {
        const excelRow = scopeSheet.addRow(row);
        if (deliverableCount > 0) {
          excelRow.getCell(deliverablesColIndex).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [`=${rangeName}`],
          };
        }
      });
    } else {
      scopeSheet.columns = [{ header: "Info", key: "info", width: 50 }];
      scopeSheet.addRow({ info: "No Brand Scope leads captured yet." });
    }

    styleWorksheet(scopeSheet);

    // ==========================================
    // SHEET 2: Direct Inquiries (from 'inquiries' table)
    // ==========================================
    const inquiriesSheet = workbook.addWorksheet("Contact Us Inquiries", {
      properties: { tabColor: { argb: 'FF10B981' } }
    });

    if (inquiries.length > 0) {
      inquiriesSheet.columns = [
        { header: "Date Received", key: "date", width: 25 },
        { header: "Name", key: "name", width: 25 },
        { header: "Email", key: "email", width: 35 },
        { header: "Message", key: "message", width: 80 },
      ];

      inquiries.forEach(inq => {
        inquiriesSheet.addRow({
          date: new Date(inq.created_at).toLocaleString(),
          name: inq.name,
          email: inq.email,
          message: inq.message || "",
        });
      });
    } else {
      inquiriesSheet.columns = [{ header: "Info", key: "info", width: 50 }];
      inquiriesSheet.addRow({ info: "No contact inquiries received yet." });
    }

    styleWorksheet(inquiriesSheet);

    // Generate buffer and send as download
    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="PBH_Master_Lead_Report.xlsx"'
    );
    return res.status(200).send(Buffer.from(buffer));

  } catch (err) {
    console.error("Export error:", err);
    return res.status(500).json({ error: "Failed to export leads." });
  }
}
