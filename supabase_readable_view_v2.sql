-- =============================================================
-- READABLE LEADS VIEW — V2 (COMPLETE)
-- Run this in Supabase SQL Editor → replaces the v1 view
-- Fixes: brand_stage fallback, adds quiz Q&A, priorities, industry
-- Also adds fallbacks for engagement_depth and timeline
-- =============================================================

-- Add industry column to leads table (safe — does nothing if already exists)
ALTER TABLE leads ADD COLUMN IF NOT EXISTS industry TEXT DEFAULT '';

-- Drop the old view first so we can safely change the column order
DROP VIEW IF EXISTS readable_leads;

-- Replace the view with the complete version
CREATE OR REPLACE VIEW readable_leads AS
SELECT
  l.id,
  to_char(l.created_at AT TIME ZONE 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM') AS submitted_on,
  l.name,
  l.email,
  l.phone,
  l.company,
  COALESCE(NULLIF(l.industry, ''), 'N/A') AS industry,

  -- brand_stage: fall back to Q1 from answers_raw if dedicated column is empty
  COALESCE(
    NULLIF(l.brand_stage, ''),
    CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
      (SELECT array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
       FROM jsonb_array_elements(l.answers_raw) AS elem
       WHERE elem->>'question_id' = 'q1_stage'
       LIMIT 1)
    ELSE NULL END,
    'N/A'
  ) AS brand_stage,

  -- engagement_depth: fall back to Q6 from answers_raw if dedicated column is empty
  COALESCE(
    NULLIF(l.depth, ''),
    CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
      (SELECT array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
       FROM jsonb_array_elements(l.answers_raw) AS elem
       WHERE elem->>'question_id' = 'q6_duration'
       LIMIT 1)
    ELSE NULL END,
    'N/A'
  ) AS engagement_depth,

  COALESCE(NULLIF(l.timeline, ''), 'N/A') AS timeline,
  COALESCE(NULLIF(l.starting_point, ''), 'N/A') AS starting_point,

  -- Identified gaps (already readable, flatten array)
  COALESCE(array_to_string(l.identified_gaps, ', '), 'None') AS identified_gaps,

  -- Recommended routes (translate codes)
  COALESCE(
    (SELECT string_agg(COALESCE(rl.name, r_code), ', ' ORDER BY ordinality)
     FROM unnest(l.recommended_routes) WITH ORDINALITY AS t(r_code, ordinality)
     LEFT JOIN routes_lookup rl ON rl.code = r_code),
    'N/A'
  ) AS recommended_routes,

  -- Selected routes (translate codes)
  COALESCE(
    (SELECT string_agg(COALESCE(rl.name, r_code), ', ' ORDER BY ordinality)
     FROM unnest(l.selected_routes) WITH ORDINALITY AS t(r_code, ordinality)
     LEFT JOIN routes_lookup rl ON rl.code = r_code),
    'N/A'
  ) AS selected_routes,

  -- Selected deliverables with priorities
  COALESCE(
    (SELECT string_agg(
      COALESCE(dl.name, d_id) ||
      CASE
        WHEN l.priorities->>d_id IS NOT NULL
             AND l.priorities->>d_id != ''
             AND l.priorities->>d_id != 'Standard'
        THEN ' (' || (l.priorities->>d_id) || ' Priority)'
        ELSE ''
      END,
      ', ' ORDER BY ordinality
    )
    FROM unnest(l.selected_deliverables) WITH ORDINALITY AS t(d_id, ordinality)
    LEFT JOIN deliverables_lookup dl ON dl.id = d_id),
    'None'
  ) AS selected_deliverables,

  COALESCE(array_length(l.selected_deliverables, 1), 0) AS total_deliverables,

  -- Q1: Brand Stage
  CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
    (SELECT
      array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
      || CASE WHEN NULLIF(elem->>'user_comments', '') IS NOT NULL
              THEN ' (Note: ' || (elem->>'user_comments') || ')'
              ELSE '' END
     FROM jsonb_array_elements(l.answers_raw) AS elem
     WHERE elem->>'question_id' = 'q1_stage' LIMIT 1)
  ELSE NULL END AS "Q1: Brand Stage",

  -- Q2: What feels unclear
  CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
    (SELECT
      array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
      || CASE WHEN NULLIF(elem->>'user_comments', '') IS NOT NULL
              THEN ' (Note: ' || (elem->>'user_comments') || ')'
              ELSE '' END
     FROM jsonb_array_elements(l.answers_raw) AS elem
     WHERE elem->>'question_id' = 'q2_unclear' LIMIT 1)
  ELSE NULL END AS "Q2: What Feels Unclear",

  -- Q3: What to build
  CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
    (SELECT
      array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
      || CASE WHEN NULLIF(elem->>'user_comments', '') IS NOT NULL
              THEN ' (Note: ' || (elem->>'user_comments') || ')'
              ELSE '' END
     FROM jsonb_array_elements(l.answers_raw) AS elem
     WHERE elem->>'question_id' = 'q3_build' LIMIT 1)
  ELSE NULL END AS "Q3: What To Build",

  -- Q4: Where brand shows up
  CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
    (SELECT
      array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
      || CASE WHEN NULLIF(elem->>'user_comments', '') IS NOT NULL
              THEN ' (Note: ' || (elem->>'user_comments') || ')'
              ELSE '' END
     FROM jsonb_array_elements(l.answers_raw) AS elem
     WHERE elem->>'question_id' = 'q4_showup' LIMIT 1)
  ELSE NULL END AS "Q4: Where Brand Shows Up",

  -- Q5: Support expected
  CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
    (SELECT
      array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
      || CASE WHEN NULLIF(elem->>'user_comments', '') IS NOT NULL
              THEN ' (Note: ' || (elem->>'user_comments') || ')'
              ELSE '' END
     FROM jsonb_array_elements(l.answers_raw) AS elem
     WHERE elem->>'question_id' = 'q5_support' LIMIT 1)
  ELSE NULL END AS "Q5: Support Expected",

  -- Q6: Engagement duration
  CASE WHEN jsonb_typeof(l.answers_raw) = 'array' THEN
    (SELECT array_to_string(ARRAY(SELECT jsonb_array_elements_text(elem->'selected_answers')), ', ')
     FROM jsonb_array_elements(l.answers_raw) AS elem
     WHERE elem->>'question_id' = 'q6_duration' LIMIT 1)
  ELSE NULL END AS "Q6: Engagement Duration"

FROM leads l
ORDER BY l.created_at DESC;
