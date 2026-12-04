# Haq Saathi Scheme Data Guide

Every government scholarship and welfare scheme lives as a single JSON file inside `/data/schemes/<scheme-id>.json`.

## Core Principles
1. **Official sources only:** Verify amounts, income ceilings, disability thresholds, and dates directly from official government portals (`scholarships.gov.in`, `myscheme.gov.in`, `mahadbt.maharashtra.gov.in`, `mahadbt2.maharashtra.gov.in`, `disabilityaffairs.gov.in`, `aicte-india.org`, `pmkisan.gov.in`, `pmfby.gov.in`, `pmkusum.mnre.gov.in`, `agriwelfare.gov.in`, `india.gov.in`).
2. **Never fabricate values:** If a date, ceiling, or amount is not published or differs across states without a central figure, set it to `null` and let the UI display `"Check official portal"`.
3. **Freshness tracking:** Update `last_verified_date` (`YYYY-MM-DD`) whenever you verify or edit a scheme. Run `npm run audit:schemes` to flag any scheme older than 30 days.

## JSON Schema Reference
Each file in `/data/schemes/` follows this structure:
- `id`: unique kebab-case identifier (matches filename)
- `name`: `{ "en": "...", "mr": "...", "hi": "..." }`
- `level`: `"central"` | `"state"`
- `state`: `"all"` or exact state/UT name (e.g., `"Maharashtra"`)
- `applicable_districts`: `"all"` or array of district names
- `category`: `"student"` | `"farmer"`
- `sub_categories`: array of tags (`"merit"`, `"pwd"`, `"caste"`, `"general"`, `"income"`, `"minority"`, `"horticulture"`, `"irrigation"`, `"insurance"`, `"credit"`, `"pension"`, `"mechanization"`, `"solar"`, `"livestock"`)
- `benefit_type`: `"scholarship"` | `"grant"` | `"subsidy"` | `"loan"` | `"pension"` | `"insurance"` | `"advisory"`
- `ministry`: official ministry or state department name
- `description`: `{ "en": "...", "mr": "...", "hi": "..." }`
- `eligible_castes`: array (`"all"` or subset of `["General", "OBC", "SC", "ST", "EWS", "VJNT", "SBC", "EBC", "DNT"]`)
- `disability_requirement`: `{ "required": boolean, "min_percentage": number | null, "independent_of_caste": true }`
- `age_limit`: `{ "min": number | null, "max": number | null }`
- `max_annual_income`: number (INR) | `null`
- `eligibility`: rule tree supporting `{ "operator": "AND" | "OR" | "NOT", "rules": [...] }` and leaf conditions `{ "field": "...", "operator": "equals" | "in" | "less_than" | "less_than_or_equal" | "greater_than" | "greater_than_or_equal" | "between" | "boolean" | "not_equals" | "contains_any", "value": ..., "label": { "en": "...", "mr": "...", "hi": "..." } }`
- `exclusions`: array of exclusion conditions (same leaf format)
- `benefit`: `{ "amount": number | null, "min": number | null, "max": number | null, "frequency": "annual" | "monthly" | "one-time" | "seasonal" | "per_acre" | "subsidy_percent", "calculation_method": "...", "notes": { "en": "...", "mr": "...", "hi": "..." } }`
- `ranking_data`: `{ "annual_beneficiaries_approx": number | null, "uptake_tier": "very_high" | "high" | "medium" | "specialized", "dataset_source": "..." }`
- `documents_required`: array of `{ "en": "...", "mr": "...", "hi": "..." }`
- `how_to_apply`: `{ "en": "...", "mr": "...", "hi": "..." }`
- `official_url`: official portal application URL
- `guidelines_url`: official guidelines/circular URL
- `application_window`: `{ "open_date": "YYYY-MM-DD" | null, "close_date": "YYYY-MM-DD" | null, "status": "open" | "closed" | "ongoing" | "expected", "typical_window": "..." }`
- `is_active`: boolean
- `verification_status`: `"verified"` | `"partial"` | `"unverified"`
- `last_verified_date`: `"YYYY-MM-DD"`
- `source_urls`: non-empty array of official URLs

## Adding or Updating a Scheme
1. Create or edit `/data/schemes/<id>.json`.
2. Set `last_verified_date` to today's date (`YYYY-MM-DD`) and add official `source_urls`.
3. Run `npm run audit:schemes` and `npm test` to verify schema integrity and deterministic rule evaluation.
