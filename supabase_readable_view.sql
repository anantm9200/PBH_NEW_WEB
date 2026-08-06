-- =============================================================
-- READABLE LEADS VIEW FOR PBH TEAM
-- Run this ONCE in Supabase SQL Editor (supabase.com → SQL Editor → New Query → Paste → Run)
-- This creates 2 small lookup tables + 1 readable view
-- Does NOT touch the existing 'leads' table at all
-- =============================================================

-- STEP 1: Routes lookup (3 rows)
CREATE TABLE IF NOT EXISTS routes_lookup (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

INSERT INTO routes_lookup (code, name) VALUES
  ('BB', 'Brand Boulevard'),
  ('SAS', 'SciArt Saga'),
  ('STC', 'Storytelling Corner')
ON CONFLICT (code) DO NOTHING;

-- STEP 2: Deliverables lookup (~90 rows)
CREATE TABLE IF NOT EXISTS deliverables_lookup (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

INSERT INTO deliverables_lookup (id, name) VALUES
  ('D001', 'Brand Discovery Workshop'),
  ('D002', 'Brand Audit'),
  ('D003', 'Stakeholder Interviews Summary'),
  ('D004', 'Competitor Landscape Mapping'),
  ('D005', 'Audience Understanding Snapshot'),
  ('D006', 'Brand Gap Analysis'),
  ('D007', 'Positioning Territories'),
  ('D008', 'Workshop Summary Deck'),
  ('D009', 'Logo (Primary), Variants and Usage'),
  ('D010', 'Brand Values, Tone & Voice'),
  ('D011', 'Brand Personality Mapping'),
  ('D012', 'Typography System'),
  ('D013', 'Color Palette'),
  ('D014', 'Visual Language'),
  ('D015', 'Iconography Style'),
  ('D016', 'Imagery & Photography'),
  ('D017', 'Brand Guidelines'),
  ('D018', 'Mission & Vision'),
  ('D019', 'Layout Grid System'),
  ('D020', 'Typography Hierarchy'),
  ('D021', 'Color Application Rules'),
  ('D022', 'Visual Consistency Rules'),
  ('D023', 'Social Templates'),
  ('D024', 'Presentation Templates'),
  ('D025', 'Document Templates'),
  ('D026', 'UI Components'),
  ('D027', 'Design System Manual'),
  ('D028', 'Visiting Cards'),
  ('D029', 'Letterheads'),
  ('D030', 'Email Signatures'),
  ('D031', 'Merchandise'),
  ('D032', 'Brochures / Flyers'),
  ('D033', 'Lanyards / Badges'),
  ('D034', 'Event Collaterals'),
  ('D035', 'Packaging Design'),
  ('D036', 'Packaging System'),
  ('D037', 'Innovation Framework'),
  ('D038', 'Policy/Whitepaper Templates'),
  ('D039', 'Publication Templates'),
  ('D040', 'Brand Nomenclature'),
  ('D041', 'Innovative Leave-Behinds'),
  ('D042', 'SciArt Brand Architecture'),
  ('D043', 'Innovation Storytelling Deck'),
  ('D044', 'Brand IP Concepts'),
  ('D045', 'Experience Concepts'),
  ('D046', 'Interactive Installations'),
  ('D047', 'Experience Booths'),
  ('D048', 'Kiosk Design'),
  ('D049', 'Curated Community Building'),
  ('D050', 'Micro-Events Strategy'),
  ('D051', 'Product Narrative'),
  ('D054', 'Product Positioning'),
  ('D055', 'Product Nomenclature'),
  ('D056', 'Packaging Story'),
  ('D057', 'Product Story Deck'),
  ('D058', 'Go-To Market Strategy'),
  ('D062', 'Product Launch Strategy'),
  ('D064', 'Launch & PR Kit'),
  ('D065', 'GTM Playbook'),
  ('D066', 'Campaign Concepts & Strategy'),
  ('D067', 'Visual Direction Boards'),
  ('D068', 'Content Themes'),
  ('D069', 'Art Direction'),
  ('D070', 'Shoot Direction'),
  ('D072', 'Content Strategy'),
  ('D073', 'Content Buckets'),
  ('D074', 'Monthly Plan'),
  ('D075', 'Influencer Strategy'),
  ('D077', 'Post/Reel Directions'),
  ('D078', 'Engagement Hooks'),
  ('D079', 'Social Playbook'),
  ('D080', 'Information Architecture'),
  ('D081', 'Website Audit and Page Flow'),
  ('D082', 'User Journey Mapping'),
  ('D083', 'Website Copywriting'),
  ('D084', 'Website UI/UX'),
  ('D087', 'Event Theme'),
  ('D088', 'Event Identity'),
  ('D089', 'Stage Design'),
  ('D090', 'Collateral System'),
  ('D091', 'Delegate Kits'),
  ('D092', 'Signage System'),
  ('D094', 'Event Toolkit'),
  ('D095', 'Main Entrance Signage'),
  ('D096', 'Reception or Welcome Wall'),
  ('D097', 'Office / Studio Wall Graphics'),
  ('D098', 'Direction Signs Inside the Space'),
  ('D099', 'Room or Zone Names'),
  ('D100', 'Brand Message Walls'),
  ('D101', 'Glass Stickers or Partition Graphics'),
  ('D102', 'Posters or Framed Visuals'),
  ('D103', 'Pantry / Common Area Branding'),
  ('D104', 'Workshop or Event Corner Branding'),
  ('D105', 'Print-Ready Files for Vendors'),
  ('D106', 'Installation Guidance'),
  -- Retired deliverables (kept so older leads still resolve correctly)
  ('D052', 'Feature-Benefit Mapping'),
  ('D053', 'Use-case Storytelling'),
  ('D059', 'Messaging Framework'),
  ('D060', 'Audience Segmentation'),
  ('D061', 'Campaign Hooks'),
  ('D063', 'Content Direction'),
  ('D071', 'Creative Deck'),
  ('D076', 'Campaign Ideas'),
  ('D085', 'CTA Strategy'),
  ('D086', 'Developer Brief'),
  ('D093', 'Hybrid Integration')
ON CONFLICT (id) DO NOTHING;

-- STEP 3: Create the readable view
-- This is what the PBH team will see and export from
CREATE OR REPLACE VIEW readable_leads AS
SELECT
  l.id,
  to_char(l.created_at AT TIME ZONE 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM') AS submitted_on,
  l.name,
  l.email,
  l.phone,
  l.company,
  l.brand_stage,
  l.depth AS engagement_depth,
  l.timeline,
  l.starting_point,
  -- Identified gaps: already readable, just convert array to comma-separated text
  array_to_string(l.identified_gaps, ', ') AS identified_gaps,
  -- Recommended routes: translate codes to full names
  (SELECT string_agg(COALESCE(rl.name, r_code), ', ' ORDER BY ordinality)
   FROM unnest(l.recommended_routes) WITH ORDINALITY AS t(r_code, ordinality)
   LEFT JOIN routes_lookup rl ON rl.code = r_code) AS recommended_routes,
  -- Selected routes: translate codes to full names
  (SELECT string_agg(COALESCE(rl.name, r_code), ', ' ORDER BY ordinality)
   FROM unnest(l.selected_routes) WITH ORDINALITY AS t(r_code, ordinality)
   LEFT JOIN routes_lookup rl ON rl.code = r_code) AS selected_routes,
  -- Selected deliverables: translate IDs to readable names
  (SELECT string_agg(COALESCE(dl.name, d_id), ', ' ORDER BY ordinality)
   FROM unnest(l.selected_deliverables) WITH ORDINALITY AS t(d_id, ordinality)
   LEFT JOIN deliverables_lookup dl ON dl.id = d_id) AS selected_deliverables,
  -- Count of deliverables for quick reference
  coalesce(array_length(l.selected_deliverables, 1), 0) AS total_deliverables
FROM leads l
ORDER BY l.created_at DESC;
