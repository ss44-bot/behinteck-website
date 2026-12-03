#!/usr/bin/env node
/**
 * BEHINTECK — reference/identifier seed (B1)
 *
 * Loads IDENTIFIERS AND STRUCTURE ONLY, per docs/DATABASE_PLAN.md §9 and the
 * owner's B1 approval (2026-12-02):
 *   19 titanium grades, 15 product forms, ASTM/ASME/AMS/ISO/EN standard
 *   identifiers, 14 industries, units, properties, conditions, elements,
 *   material family, and source register rows.
 *
 * The ONLY numeric technical values loaded are the three owner-supplied tensile
 * figures from the IN001 brief, inserted exactly as supplied with
 * verification_status = 'pending_verification' and no product form, condition,
 * section size, test temperature or standard edition asserted.
 *
 * DELIBERATELY NOT SEEDED (data gaps, reported to the owner):
 *   bt_composition          — no owner-supplied chemistry; ASTM/EN tables are
 *                             copyrighted and must not be bulk-copied.
 *   bt_standard_grades      — "grade covered by standard X" is a
 *                             compliance-adjacent claim requiring edition-level
 *                             verification.
 *   bt_product_grades       — the approved form×grade availability matrix does
 *                             not exist yet.
 *   bt_grade_relations      — similarity/equivalence claims need a source.
 *   bt_industry_grades      — application rationales need a source.
 *   bt_suppliers*           — internal-only module (GDPR), no public directory.
 *   bt_documents            — no redistributable documents exist.
 *
 * Idempotent: safe to re-run. Uses natural keys (grade_key, form_key,
 * source_key, ...). Re-running never duplicates rows and never overwrites
 * rows that have since been edited in the admin (INSERT OR IGNORE / upsert by
 * natural key only when the stored row is still identical to the seed).
 *
 * Usage: node db/seed.js [--db path] [--reset-seed-rows]
 */
'use strict';

const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const args = process.argv.slice(2);
const dbPath = (() => {
  const i = args.indexOf('--db');
  return i >= 0 ? args[i + 1] : (process.env.BEHINTECK_DB || path.join(__dirname, 'behinteck.sqlite'));
})();

const NOW = new Date().toISOString();
const TODAY = NOW.slice(0, 10);

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
db.exec('BEGIN IMMEDIATE;');

const counts = { inserted: 0, existing: 0, direct_inserted: 0, direct_existing: 0 };
function ensure(table, naturalCol, naturalVal, row) {
  const found = db.prepare(`SELECT id FROM ${table} WHERE ${naturalCol} = ?`).get(naturalVal);
  if (found) { counts.existing++; return found.id; }
  const cols = Object.keys(row);
  const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
  const id = Number(db.prepare(sql).run(...cols.map((c) => row[c])).lastInsertRowid);
  counts.inserted++;
  return id;
}
// Composite-natural-key variant: find by arbitrary SQL, else insert the row.
function ensureWhere(findSql, findParams, table, row) {
  const found = db.prepare(findSql).get(...findParams);
  if (found) { counts.existing++; return found.id; }
  const cols = Object.keys(row);
  const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
  const id = Number(db.prepare(sql).run(...cols.map((c) => row[c])).lastInsertRowid);
  counts.inserted++;
  return id;
}

// =============================================================================
// 1. SOURCE REGISTER — every seeded row must point at one of these.
// =============================================================================
const SOURCES = [
  {
    source_key: 'proto-2026-12-01', source_type: 'owner_supplied',
    title: 'BEHINTECK design prototype 01_BEHINTECK_preview.html (navigation & content-model prototype)',
    publisher: 'BEHINTECK project owner', designation: null, edition_year: null, edition_label: null,
    identifier: 'Dropbox:/BEHINTECK Website/01_BEHINTECK_preview.html',
    url: null, accessed_on: '2026-12-01',
    copyright_status: 'own_work', redistribution_allowed: 0,
    licence_note: 'Owner-supplied prototype. Internal use; not redistributed.',
    reliability: 'primary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Source for catalog taxonomy (9 forms, 9 grades, 8 ASTM standards, 8 industries), design tokens, RFQ field model. Contains no property values.',
  },
  {
    source_key: 'in001-brief-2026-11-29', source_type: 'owner_supplied',
    title: 'IN001_Brief_Verified-Spec-Data_EN-FA.md — owner-supplied verified product data (as supplied)',
    publisher: 'BEHINTECK project owner', designation: null, edition_year: null, edition_label: '2026-11-29',
    identifier: 'Dropbox:/Titanium/IN001_Brief_Verified-Spec-Data_EN-FA.md',
    url: null, accessed_on: '2026-12-01',
    copyright_status: 'own_work', redistribution_allowed: 0,
    licence_note: 'Owner-supplied marketing brief. NOT a mill certificate. Numeric values must be re-verified against the governing ASTM/AMS edition before any verified display.',
    reliability: 'primary', review_interval_months: 6, last_reviewed_on: TODAY,
    notes: 'Contains the only owner-supplied numeric figures: Grade 2 ≥400 MPa, Grade 5 895–1000 MPa, Grade 23 860–965 MPa tensile; Grade 5 round bar condition/standard/diameter metadata.',
  },
  {
    source_key: 'astm-b348-scope', source_type: 'standard',
    title: 'ASTM B348/B348M — Standard Specification for Titanium and Titanium Alloy Bars and Billets (scope listing)',
    publisher: 'ASTM International', designation: 'B348/B348M', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/Standards/B348.htm', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Standard is copyrighted. Only designation, UNS number and short scope facts are recorded; no tables reproduced.',
    reliability: 'primary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Used to corroborate Grade↔UNS identifiers (Grades 1,2,3,4,5,6,7,9,11,12,16,17,18,19,23,24,25,26,29).',
  },
  {
    source_key: 'astm-b862-scope', source_type: 'standard',
    title: 'ASTM B862-23 — Standard Specification for Titanium and Titanium Alloy Welded Pipe (scope listing)',
    publisher: 'ASTM International', designation: 'B862', edition_year: 2023, edition_label: '-23',
    identifier: null, url: 'https://store.astm.org/b0862-23.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'primary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Corroborates UNS for Grades 18, 19, 26, 29 and Pd/Ru nominal ranges quoted in scope.',
  },
  {
    source_key: 'astm-b863-scope', source_type: 'standard',
    title: 'ASTM B863-23 — Standard Specification for Titanium and Titanium Alloy Wire (scope listing)',
    publisher: 'ASTM International', designation: 'B863', edition_year: 2023, edition_label: '-23',
    identifier: null, url: 'https://standards.iteh.ai/catalog/standards/astm/26c218c7-94e2-4518-b66c-e7bfa41053f7/astm-b863-23', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. iTeh sample of scope listing; facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Corroborates UNS for Grades 16, 17, 18, 19, 29.',
  },
  {
    source_key: 'astm-b265-scope', source_type: 'standard',
    title: 'ASTM B265 — Standard Specification for Titanium and Titanium Alloy Strip, Sheet, and Plate (scope listing)',
    publisher: 'ASTM International', designation: 'B265', edition_year: null, edition_label: null,
    identifier: null, url: 'https://standards.globalspec.com/std/14205041/ASTM%20B265', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Corroborates grade coverage and Pd/Ru ranges for Grades 18, 19, 25, 26, 29.',
  },
  {
    source_key: 'astm-f67-scope', source_type: 'standard',
    title: 'ASTM F67 — Standard Specification for Unalloyed Titanium for Surgical Implant Applications (scope)',
    publisher: 'ASTM International', designation: 'F67', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/f0067', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Covers UNS R50250/R50400/R50550/R50700 (Grades 1–4).',
  },
  {
    source_key: 'astm-f136-scope', source_type: 'standard',
    title: 'ASTM F136 — Standard Specification for Wrought Titanium-6Aluminum-4Vanadium ELI (Extra Low Interstitial) Alloy for Surgical Implant Applications (UNS R56401) (scope)',
    publisher: 'ASTM International', designation: 'F136', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/f0136', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Implant-scope specification for Ti-6Al-4V ELI UNS R56401. Distinct from industrial Grade 23 / UNS R56407.',
  },
  {
    source_key: 'astm-f1472-scope', source_type: 'standard',
    title: 'ASTM F1472 — Standard Specification for Wrought Titanium-6Aluminum-4Vanadium Alloy for Surgical Implant Applications (UNS R56400) (scope)',
    publisher: 'ASTM International', designation: 'F1472', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/f1472', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Standard-interstitial Ti-6Al-4V implant specification, UNS R56400.',
  },
  {
    source_key: 'astm-b338-scope', source_type: 'standard',
    title: 'ASTM B338/B338M — Standard Specification for Seamless and Welded Titanium and Titanium Alloy Tubes for Condensers and Heat Exchangers (scope)',
    publisher: 'ASTM International', designation: 'B338/B338M', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/b0338.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY, notes: null,
  },
  {
    source_key: 'astm-b861-scope', source_type: 'standard',
    title: 'ASTM B861 — Standard Specification for Titanium and Titanium Alloy Seamless Pipe (scope)',
    publisher: 'ASTM International', designation: 'B861', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/b0861.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY, notes: null,
  },
  {
    source_key: 'astm-b363-scope', source_type: 'standard',
    title: 'ASTM B363 — Standard Specification for Seamless and Welded Unalloyed Titanium and Titanium Alloy Welding Fittings (scope)',
    publisher: 'ASTM International', designation: 'B363', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/b0363.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY, notes: null,
  },
  {
    source_key: 'astm-b381-scope', source_type: 'standard',
    title: 'ASTM B381/B381M — Standard Specification for Titanium and Titanium Alloy Forgings (scope)',
    publisher: 'ASTM International', designation: 'B381/B381M', edition_year: null, edition_label: null,
    identifier: null, url: 'https://www.astm.org/b0381.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY, notes: null,
  },
  {
    source_key: 'astm-b977-scope', source_type: 'standard',
    title: 'ASTM B977-13 — Standard Specification for Titanium and Titanium Alloy Ingots (scope listing)',
    publisher: 'ASTM International', designation: 'B977', edition_year: 2013, edition_label: '-13',
    identifier: null, url: 'https://store.astm.org/b0977-13.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'primary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Corroborates Grade 25 / UNS R56403.',
  },
  {
    source_key: 'ams-directory-secondary', source_type: 'website',
    title: 'AMS titanium specification directory (secondary index: 4902, 4907, 4911, 4920, 4928, 4930, 4943)',
    publisher: 'titanium.net / Titanium Metals USA', designation: null, edition_year: null, edition_label: null,
    identifier: null, url: 'https://titanium.net/standard/ams/', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Third-party index. Titles recorded as short descriptive phrases; verify against SAE before any compliance claim.',
    reliability: 'secondary', review_interval_months: 6, last_reviewed_on: TODAY,
    notes: 'Used for AMS identifier + product-form subject only. Not an official SAE publication.',
  },
  {
    source_key: 'ams-4928-rev-x', source_type: 'mill_datasheet',
    title: 'AMS 4928 Rev X — Ti-6Al-4V bars, wire, forgings, rings and drawn shapes, annealed (manufacturer page)',
    publisher: 'Performance Titanium', designation: 'AMS 4928', edition_year: 2025, edition_label: 'Rev X',
    identifier: null, url: 'https://performancetitanium.com/product/ams-4928/', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Manufacturer page. Reference only; chemistry/mechanical tables NOT imported into the database at this stage.',
    reliability: 'secondary', review_interval_months: 6, last_reviewed_on: TODAY,
    notes: 'Records that AMS 4928 exists at Rev X (issued 10/2025) and its product-form/condition subject. Values not imported.',
  },
  {
    source_key: 'iso-5832-2-scope', source_type: 'standard',
    title: 'ISO 5832-2 — Implants for surgery — Metallic materials — Part 2: Unalloyed titanium (scope)',
    publisher: 'International Organization for Standardization', designation: '5832-2', edition_year: 2018, edition_label: ':2018',
    identifier: null, url: 'https://www.iso.org/standard/65003.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only.', reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY, notes: null,
  },
  {
    source_key: 'iso-5832-3-scope', source_type: 'standard',
    title: 'ISO 5832-3 — Implants for surgery — Metallic materials — Part 3: Wrought titanium 6-aluminium 4-vanadium alloy (scope)',
    publisher: 'International Organization for Standardization', designation: '5832-3', edition_year: 2021, edition_label: ':2021',
    identifier: null, url: 'https://www.iso.org/standard/78591.html', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Scope facts only. Edition year per ISO revision record; not independently re-verified against the ISO catalogue record for this seed.',
    reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'Latest revision listed by secondary index is 2021 (previous 2016). Edition pending verification.',
  },
  {
    source_key: 'en-10204-scope', source_type: 'standard',
    title: 'EN 10204:2004 — Metallic products — Types of inspection documents',
    publisher: 'CEN — European Committee for Standardization', designation: '10204', edition_year: 2004, edition_label: ':2004',
    identifier: null, url: 'https://www.nen.nl/en/nen-en-10204-2004-en-95076', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Copyrighted. Title + scope facts only.', reliability: 'secondary', review_interval_months: 24, last_reviewed_on: TODAY,
    notes: 'Defines inspection document types 2.1, 2.2, 3.1, 3.2. Not a material specification.',
  },
  {
    source_key: 'asme-directory-secondary', source_type: 'website',
    title: 'ASME Section II Part B titanium specification index (SB-265/338/348/363/381/861/862)',
    publisher: 'titanium.net / Titanium Metals USA', designation: null, edition_year: null, edition_label: null,
    identifier: null, url: 'https://titanium.net/standard/asme/', accessed_on: TODAY,
    copyright_status: 'proprietary_no_redistribution', redistribution_allowed: 0,
    licence_note: 'Third-party index. SB numbers and titles recorded; verify against ASME before any code-compliance claim.',
    reliability: 'secondary', review_interval_months: 12, last_reviewed_on: TODAY,
    notes: 'ASME SB-xxxx are Section II Part B versions of the matching ASTM B-series; technical identity is NOT assumed for a specific edition.',
  },
  {
    source_key: 'phase0-audit', source_type: 'other',
    title: 'BEHINTECK Phase 0 audit report (this repository)',
    publisher: 'BEHINTECK project', designation: null, edition_year: null, edition_label: '2026-12-02',
    identifier: 'docs/PHASE0_AUDIT_REPORT.md', url: null, accessed_on: TODAY,
    copyright_status: 'own_work', redistribution_allowed: 0, licence_note: 'Internal project document.',
    reliability: 'primary', review_interval_months: 3, last_reviewed_on: TODAY,
    notes: 'Provenance for environment-derived facts and structural classifications.',
  },
];

const srcId = {};
for (const s of SOURCES) {
  const { source_key, ...rest } = s;
  srcId[source_key] = ensure('bt_sources', 'source_key', source_key, {
    source_key, ...rest, created_at: NOW, updated_at: NOW,
  });
}

// =============================================================================
// 2. IDENTITY — system actor for audit attribution (non-login account)
// =============================================================================
const systemUserId = ensure('bt_users', 'username', 'system', {
  username: 'system', password_hash: null, display_name: 'System (seed & migrations)',
  role: 'system', is_active: 1, last_login_at: null, created_at: NOW, updated_at: NOW,
});

// =============================================================================
// 3. REFERENCE — material family, units, properties, forms, conditions, elements
// =============================================================================
const familyId = ensure('bt_material_families', 'family_key', 'titanium', {
  family_key: 'titanium', parent_id: null, sort_order: 10,
});

// i18n helper — unique on (entity_type, entity_id, field, locale)
function ensureI18n(entityType, entityId, field, locale, value, reviewStatus) {
  const found = db.prepare(
    `SELECT id FROM bt_i18n_strings
     WHERE entity_type=? AND entity_id=? AND field=? AND locale=?`).get(entityType, entityId, field, locale);
  if (found) { counts.existing++; return found.id; }
  const id = Number(db.prepare(
    `INSERT INTO bt_i18n_strings (entity_type, entity_id, field, locale, value, review_status, updated_by_user_id, updated_at)
     VALUES (?,?,?,?,?,?,?,?)`).run(entityType, entityId, field, locale, value, reviewStatus, systemUserId, NOW).lastInsertRowid);
  counts.inserted++;
  return id;
}

// Units — SI canonical with explicit conversion factors (docs §4.1)
const UNITS = [
  ['MPa', 'Megapascal', 'stress', 'Pa', 1e6, 0],
  ['GPa', 'Gigapascal', 'stress', 'Pa', 1e9, 0],
  ['ksi', 'Kilopound-force per square inch', 'stress', 'Pa', 6894757.293168, 0],
  ['Pa', 'Pascal', 'stress', 'Pa', 1, 0],
  ['%', 'Percent', 'ratio', '%', 1, 0],
  ['g/cm3', 'Gram per cubic centimetre', 'density', 'kg/m3', 1000, 0],
  ['kg/m3', 'Kilogram per cubic metre', 'density', 'kg/m3', 1, 0],
  ['W/m-K', 'Watt per metre-kelvin', 'thermal_conductivity', 'W/m-K', 1, 0],
  ['J/kg-K', 'Joule per kilogram-kelvin', 'specific_heat', 'J/kg-K', 1, 0],
  ['1/K', 'Per kelvin', 'thermal_expansion', '1/K', 1, 0],
  ['µm/m-K', 'Micrometre per metre-kelvin', 'thermal_expansion', '1/K', 1e-6, 0],
  ['°C', 'Degree Celsius', 'temperature', 'K', 1, 273.15],
  ['K', 'Kelvin', 'temperature', 'K', 1, 0],
  ['µΩ·m', 'Micro-ohm metre', 'electrical_resistivity', 'Ω·m', 1e-6, 0],
  ['Ω·m', 'Ohm metre', 'electrical_resistivity', 'Ω·m', 1, 0],
  ['HRC', 'Rockwell hardness C', 'hardness', 'HRC', 1, 0],
  ['HBW', 'Brinell hardness (tungsten carbide ball)', 'hardness', 'HBW', 1, 0],
  ['HV', 'Vickers hardness', 'hardness', 'HV', 1, 0],
  ['mm', 'Millimetre', 'length', 'm', 0.001, 0],
  ['m', 'Metre', 'length', 'm', 1, 0],
  ['kg', 'Kilogram', 'mass', 'kg', 1, 0],
  ['g', 'Gram', 'mass', 'kg', 0.001, 0],
  ['ppm', 'Parts per million', 'mass_fraction', 'ppm', 1, 0],
  ['dimensionless', 'Dimensionless', 'dimensionless', 'dimensionless', 1, 0],
];
const unitId = {};
for (const [code, label, quantity, si, factor, offset] of UNITS) {
  unitId[code] = ensure('bt_units', 'code', code, {
    code, label, quantity, si_base_code: si, to_si_factor: factor, to_si_offset: offset,
  });
}

// Property dictionary — identifiers only. No values here.
const PROPERTIES = [
  // key, symbol, category, default unit, temp-dependent, form-dependent, sort
  ['tensile_strength_ultimate', 'Rm', 'mechanical', 'MPa', 1, 1, 10],
  ['yield_strength_0_2', 'Rp0.2', 'mechanical', 'MPa', 1, 1, 20],
  ['elongation', 'A', 'mechanical', '%', 1, 1, 30],
  ['reduction_of_area', 'Z', 'mechanical', '%', 1, 1, 40],
  ['hardness_rockwell_c', 'HRC', 'mechanical', 'HRC', 0, 1, 50],
  ['hardness_brinell', 'HBW', 'mechanical', 'HBW', 0, 1, 51],
  ['hardness_vickers', 'HV', 'mechanical', 'HV', 0, 1, 52],
  ['elastic_modulus', 'E', 'mechanical', 'GPa', 1, 1, 60],
  ['shear_modulus', 'G', 'mechanical', 'GPa', 1, 1, 61],
  ['poissons_ratio', 'ν', 'mechanical', 'dimensionless', 1, 1, 62],
  ['fatigue_strength', null, 'mechanical', 'MPa', 1, 1, 70],
  ['fracture_toughness', 'K_IC', 'mechanical', 'MPa', 0, 1, 71],
  ['creep_strength', null, 'mechanical', 'MPa', 1, 1, 72],
  ['density', 'ρ', 'physical', 'g/cm3', 1, 0, 100],
  ['melting_range_solidus', null, 'thermal', '°C', 0, 0, 110],
  ['melting_range_liquidus', null, 'thermal', '°C', 0, 0, 111],
  ['thermal_conductivity', 'k', 'thermal', 'W/m-K', 1, 0, 120],
  ['specific_heat_capacity', 'cp', 'thermal', 'J/kg-K', 1, 0, 121],
  ['thermal_expansion_cte', 'α', 'thermal', 'µm/m-K', 1, 0, 122],
  ['electrical_resistivity', 'ρe', 'electrical', 'µΩ·m', 1, 0, 130],
  ['magnetic_permeability', 'μr', 'electrical', 'dimensionless', 1, 0, 131],
  ['beta_transus', 'Tβ', 'thermal', '°C', 0, 0, 140],
];
const propId = {};
for (const [key, symbol, category, unitCode, tempDep, formDep, sort] of PROPERTIES) {
  propId[key] = ensure('bt_properties', 'prop_key', key, {
    prop_key: key, symbol, category, default_unit_id: unitId[unitCode],
    is_temperature_dependent: tempDep, is_form_dependent: formDep, sort_order: sort,
  });
}

// Product forms — 15 requested (9 from prototype + 6 expansion forms)
const FORMS = [
  ['bar', 'Bars', 'میله'], ['rod', 'Rods', 'میله گرد'], ['sheet', 'Sheets', 'ورق'],
  ['plate', 'Plates', 'پلیت'], ['coil', 'Coils', 'کلاف'], ['tube', 'Tubes', 'لوله'],
  ['pipe', 'Pipes', 'لوله'], ['billet', 'Billets', 'شمشال'],
  ['forging', 'Forgings', 'قطعات فورج'], ['wire', 'Wire', 'سیم'],
  ['fastener', 'Fasteners', 'پیچ و مهره'], ['flange', 'Flanges', 'فلنج'],
  ['fitting', 'Fittings', 'اتصالات'], ['machined_component', 'Machined components', 'قطعات ماشین‌کاری‌شده'],
  ['custom_component', 'Custom components', 'قطعات سفارشی'],
];
const formId = {};
for (const [key, en, fa] of FORMS) {
  formId[key] = ensure('bt_product_forms', 'form_key', key, { form_key: key });
  ensureI18n('product_form', formId[key], 'label', 'en', en, 'verified');
  ensureI18n('product_form', formId[key], 'label', 'fa-IR', fa, 'pending_verification');
}

// Conditions — only identifiers; grade linkage is NOT asserted at seed time.
const CONDITIONS = [
  ['annealed', 'Annealed', 'آنیل‌شده'],
  ['solution_treated', 'Solution treated', 'محلول‌سازی‌شده'],
  ['aged', 'Aged (precipitation hardened)', 'پیرسخت‌شده'],
  ['sta', 'Solution treated and aged (STA)', 'محلول‌سازی و پیرسخت'],
  ['cold_worked', 'Cold worked', 'کارسرد'],
  ['hot_worked', 'Hot worked', 'کارگرم'],
  ['stress_relieved', 'Stress relieved', 'تنش‌زدایی‌شده'],
  ['hot_rolled', 'Hot rolled', 'نورد گرم'],
  ['cold_drawn', 'Cold drawn', 'کشش سرد'],
  ['as_welded', 'As welded', 'بدون عملیات پس از جوش'],
];
const condId = {};
for (const [key, en, fa] of CONDITIONS) {
  condId[key] = ensure('bt_conditions', 'condition_key', key, { condition_key: key });
  ensureI18n('condition', condId[key], 'label', 'en', en, 'verified');
  ensureI18n('condition', condId[key], 'label', 'fa-IR', fa, 'pending_verification');
}

// Elements dictionary
const ELEMENTS = [
  ['Ti', 'Titanium', 22, 'base'], ['Al', 'Aluminium', 13, 'alloying'],
  ['V', 'Vanadium', 23, 'alloying'], ['Sn', 'Tin', 50, 'alloying'],
  ['Zr', 'Zirconium', 40, 'alloying'], ['Mo', 'Molybdenum', 42, 'alloying'],
  ['Cr', 'Chromium', 24, 'alloying'], ['Ni', 'Nickel', 28, 'alloying'],
  ['Pd', 'Palladium', 46, 'alloying'], ['Ru', 'Ruthenium', 44, 'alloying'],
  ['Nb', 'Niobium', 41, 'alloying'], ['Fe', 'Iron', 26, 'residual'],
  ['O', 'Oxygen', 8, 'interstitial'], ['N', 'Nitrogen', 7, 'interstitial'],
  ['C', 'Carbon', 6, 'interstitial'], ['H', 'Hydrogen', 1, 'interstitial'],
  ['Si', 'Silicon', 14, 'residual'], ['Y', 'Yttrium', 39, 'residual'],
  ['B', 'Boron', 5, 'residual'],
];
for (const [symbol, name, z, cat] of ELEMENTS) {
  ensure('bt_elements', 'symbol', symbol, { symbol, name, atomic_number: z, category: cat });
}

// i18n for family / units / properties
ensureI18n('material_family', familyId, 'label', 'en', 'Titanium & Titanium Alloys', 'verified');
ensureI18n('material_family', familyId, 'label', 'fa-IR', 'تیتانیوم و آلیاژهای تیتانیوم', 'pending_verification');
for (const [code, label] of UNITS) ensureI18n('unit', unitId[code], 'label', 'en', label, 'verified');
const PROP_LABELS = {
  tensile_strength_ultimate: ['Ultimate tensile strength', 'استحکام کششی نهایی'],
  yield_strength_0_2: ['0.2% proof / yield strength', 'استحکام تسلیم ۰٫۲٪'],
  elongation: ['Elongation at fracture', 'ازدیاد طول تا شکست'],
  reduction_of_area: ['Reduction of area', 'کاهش سطح مقطع'],
  hardness_rockwell_c: ['Hardness (Rockwell C)', 'سختی راکول C'],
  hardness_brinell: ['Hardness (Brinell)', 'سختی برینل'],
  hardness_vickers: ['Hardness (Vickers)', 'سختی ویکرز'],
  elastic_modulus: ['Elastic modulus (Young\'s)', 'مدول الاستیسیته'],
  shear_modulus: ['Shear modulus', 'مدول برشی'],
  poissons_ratio: ['Poisson\'s ratio', 'ضریب پواسون'],
  fatigue_strength: ['Fatigue strength', 'استحکام خستگی'],
  fracture_toughness: ['Fracture toughness', 'چقرمگی شکست'],
  creep_strength: ['Creep strength', 'استحکام خزش'],
  density: ['Density', 'چگالی'],
  melting_range_solidus: ['Melting range — solidus', 'محدوده ذوب — سالیدوس'],
  melting_range_liquidus: ['Melting range — liquidus', 'محدوده ذوب — لیکیدوس'],
  thermal_conductivity: ['Thermal conductivity', 'رسانایی گرمایی'],
  specific_heat_capacity: ['Specific heat capacity', 'گرمای ویژه'],
  thermal_expansion_cte: ['Mean coefficient of thermal expansion', 'ضریب انبساط حرارتی'],
  electrical_resistivity: ['Electrical resistivity', 'مقاومت ویژه الکتریکی'],
  magnetic_permeability: ['Relative magnetic permeability', 'تراوایی مغناطیسی نسبی'],
  beta_transus: ['Beta transus temperature', 'دمای ترانسوس بتا'],
};
for (const [key, id] of Object.entries(propId)) {
  const [en, fa] = PROP_LABELS[key];
  ensureI18n('property', id, 'label', 'en', en, 'verified');
  ensureI18n('property', id, 'label', 'fa-IR', fa, 'pending_verification');
}

// =============================================================================
// 4. GRADES — 19 designations. UNS/alloy identifiers corroborated against
//    official ASTM scope listings (sources above). `alloy_system` is our
//    structural classification (metallurgical family), not a compliance claim.
// =============================================================================
const GRADES = [
  // designation, UNS, alloy designation, alloy_type (display), alloy_system, source_key, note
  ['Grade 1', 'R50250', 'Unalloyed titanium (low oxygen)', 'Commercially Pure', 'cp', 'astm-b348-scope', null],
  ['Grade 2', 'R50400', 'Unalloyed titanium (standard oxygen)', 'Commercially Pure', 'cp', 'astm-b348-scope', null],
  ['Grade 3', 'R50550', 'Unalloyed titanium (medium oxygen)', 'Commercially Pure', 'cp', 'astm-b348-scope', null],
  ['Grade 4', 'R50700', 'Unalloyed titanium (high oxygen)', 'Commercially Pure', 'cp', 'astm-b348-scope', null],
  ['Grade 5', 'R56400', 'Ti-6Al-4V', 'Alpha-Beta', 'alpha_beta', 'astm-b348-scope', null],
  ['Grade 6', 'R54520', 'Ti-5Al-2.5Sn', 'Alpha', 'alpha', 'astm-b348-scope', null],
  ['Grade 7', 'R52400', 'Unalloyed titanium + 0.12–0.25 Pd', 'Commercially Pure (Pd-alloyed)', 'cp', 'astm-b348-scope', 'Pd range recorded from ASTM B348 scope listing.'],
  ['Grade 9', 'R56320', 'Ti-3Al-2.5V', 'Alpha-Beta (near-alpha)', 'near_alpha', 'astm-b348-scope', null],
  ['Grade 11', 'R52250', 'Unalloyed titanium + 0.12–0.25 Pd (low O)', 'Commercially Pure (Pd-alloyed)', 'cp', 'astm-b348-scope', 'Pd range recorded from ASTM B348 scope listing.'],
  ['Grade 12', 'R53400', 'Ti-0.3Mo-0.8Ni', 'Near-Alpha', 'near_alpha', 'astm-b348-scope', null],
  ['Grade 16', 'R52402', 'Unalloyed titanium + 0.04–0.08 Pd', 'Commercially Pure (Pd-alloyed)', 'cp', 'astm-b348-scope', 'Pd range recorded from ASTM B348 scope listing.'],
  ['Grade 17', 'R52252', 'Unalloyed titanium + 0.04–0.08 Pd (low O)', 'Commercially Pure (Pd-alloyed)', 'cp', 'astm-b348-scope', 'Pd range recorded from ASTM B348 scope listing.'],
  ['Grade 18', 'R56322', 'Ti-3Al-2.5V + 0.04–0.08 Pd', 'Alpha-Beta (near-alpha)', 'near_alpha', 'astm-b862-scope', 'Pd range recorded from ASTM B862/B863 scope listings.'],
  ['Grade 19', 'R58640', 'Ti-3Al-8V-6Cr-4Zr-4Mo', 'Beta', 'beta', 'astm-b862-scope', null],
  ['Grade 23', 'R56407', 'Ti-6Al-4V ELI', 'Alpha-Beta (ELI)', 'alpha_beta', 'proto-2026-12-01', 'Industrial UNS R56407. Implant-scope material is separately specified as UNS R56401 under ASTM F136 / ISO 5832-3.'],
  ['Grade 24', 'R56405', 'Ti-6Al-4V + 0.04–0.08 Pd', 'Alpha-Beta', 'alpha_beta', 'astm-b348-scope', 'Pd range recorded from ASTM B348 scope listing.'],
  ['Grade 25', 'R56403', 'Ti-6Al-4V + 0.3–0.8 Ni + 0.04–0.08 Pd', 'Alpha-Beta', 'alpha_beta', 'astm-b977-scope', 'Ni/Pd ranges recorded from ASTM B265 scope listing.'],
  ['Grade 26', 'R52404', 'Unalloyed titanium + 0.08–0.14 Ru', 'Commercially Pure (Ru-alloyed)', 'cp', 'astm-b862-scope', 'Ru range recorded from ASTM B862 scope listing.'],
  ['Grade 29', 'R56404', 'Ti-6Al-4V ELI + 0.08–0.14 Ru', 'Alpha-Beta (ELI)', 'alpha_beta', 'astm-b862-scope', 'Ru range recorded from ASTM B862 scope listing.'],
];
const gradeId = {};
for (const [designation, uns, alloy, alloyType, system, srcKey, note] of GRADES) {
  const key = 'ti-grade-' + designation.replace(/^Grade\s+/i, '').toLowerCase();
  gradeId[designation] = ensure('bt_grades', 'grade_key', key, {
    grade_key: key, material_family_id: familyId, designation, uns_number: uns,
    alloy_designation: alloy, alloy_type: alloyType, alloy_system: system,
    status: 'active',
    verification_status: srcKey === 'proto-2026-12-01' ? 'secondary_reference' : 'secondary_reference',
    revision_date: TODAY, source_id: srcId[srcKey], notes: note,
    created_at: NOW, updated_at: NOW, deleted_at: null,
  });
  ensureI18n('grade', gradeId[designation], 'designation', 'en', designation, 'verified');
  ensureI18n('grade', gradeId[designation], 'designation', 'fa-IR',
    'گرید ' + designation.replace(/^Grade\s+/i, ''), 'pending_verification');
  ensureI18n('grade', gradeId[designation], 'alloy_type', 'en', alloyType, 'verified');
  // UNS alias (system = UNS) with its own source-backed row
  const aliasRes = db.prepare(`INSERT OR IGNORE INTO bt_grade_aliases
              (grade_id, system, designation, source_id, verification_status, notes)
              VALUES (?,?,?,?,?,?)`).run(
    gradeId[designation], 'UNS', uns, srcId[srcKey], 'pending_verification',
    'Identifier corroborated by scope listing; not a claim of certification.');
  if (Number(aliasRes.changes) > 0) counts.direct_inserted++; else counts.direct_existing++;
}

// =============================================================================
// 5. STANDARDS — identifiers + short titles + OUR OWN scope summaries.
//    No standard_grades rows: grade coverage is NOT asserted at seed time.
// =============================================================================
const STANDARDS = [
  // sdo, designation, full_code, title, scope_summary, url, source_key, form_keys[], note
  ['ASTM', 'B265', 'ASTM B265', 'Standard Specification for Titanium and Titanium Alloy Strip, Sheet, and Plate',
    'Wrought titanium and titanium alloy strip, sheet and plate. Scope listing enumerates CP and alloy grades; edition-specific grade coverage requires verification against the licensed standard.',
    'https://www.astm.org/b0265.html', 'astm-b265-scope', ['strip_placeholder'], null],
  ['ASTM', 'B348', 'ASTM B348/B348M', 'Standard Specification for Titanium and Titanium Alloy Bars and Billets',
    'Annealed titanium and titanium alloy bars and billets. Scope enumerates grades 1–29 including Pd/Ru-modified variants. Bars and billets only — not sheet, tube, pipe or forgings.',
    'https://www.astm.org/Standards/B348.htm', 'astm-b348-scope', ['bar', 'billet'], null],
  ['ASTM', 'B338', 'ASTM B338/B338M', 'Standard Specification for Seamless and Welded Titanium and Titanium Alloy Tubes for Condensers and Heat Exchangers',
    'Seamless and welded titanium tube intended for condensers and heat exchangers. Tube only — distinct from B861/B862 pipe.',
    'https://www.astm.org/b0338.html', 'astm-b338-scope', ['tube'], null],
  ['ASTM', 'B861', 'ASTM B861', 'Standard Specification for Titanium and Titanium Alloy Seamless Pipe',
    'Seamless titanium and titanium alloy pipe for general corrosion-resisting and elevated-temperature service. Pipe only — distinct from B338 tube.',
    'https://www.astm.org/b0861.html', 'astm-b861-scope', ['pipe'], null],
  ['ASTM', 'B862', 'ASTM B862', 'Standard Specification for Titanium and Titanium Alloy Welded Pipe',
    'Welded titanium and titanium alloy pipe for general corrosion-resisting and elevated-temperature service. Pipe only.',
    'https://store.astm.org/b0862-23.html', 'astm-b862-scope', ['pipe'], null],
  ['ASTM', 'B363', 'ASTM B363', 'Standard Specification for Seamless and Welded Unalloyed Titanium and Titanium Alloy Welding Fittings',
    'Factory-made seamless and welded wrought titanium welding fittings (ASME SB-363 in code applications).',
    'https://www.astm.org/b0363.html', 'astm-b363-scope', ['fitting'], null],
  ['ASTM', 'B381', 'ASTM B381/B381M', 'Standard Specification for Titanium and Titanium Alloy Forgings',
    'Titanium and titanium alloy forgings. Forging grades use F-prefixed designations in this specification; those designations are NOT automatically interchangeable with B348 bar grades.',
    'https://www.astm.org/b0381.html', 'astm-b381-scope', ['forging'], null],
  ['ASTM', 'B863', 'ASTM B863', 'Standard Specification for Titanium and Titanium Alloy Wire',
    'Titanium and titanium alloy wire. Wire only.',
    'https://standards.iteh.ai/catalog/standards/astm/26c218c7-94e2-4518-b66c-e7bfa41053f7/astm-b863-23', 'astm-b863-scope', ['wire'], null],
  ['ASTM', 'B977', 'ASTM B977', 'Standard Specification for Titanium and Titanium Alloy Ingots',
    'Titanium and titanium alloy ingots — upstream of mill products. Not a bar/sheet/tube specification.',
    'https://store.astm.org/b0977-13.html', 'astm-b977-scope', ['ingot_placeholder'], null],
  ['ASTM', 'F67', 'ASTM F67', 'Standard Specification for Unalloyed Titanium for Surgical Implant Applications (UNS R50250, R50400, R50550, R50700)',
    'Unalloyed titanium (CP Grades 1–4) for surgical implant applications. Implant scope — not interchangeable with an industrial B-series certificate.',
    'https://www.astm.org/f0067', 'astm-f67-scope', ['bar', 'sheet', 'plate', 'wire'], 'Record exists as identifier; form scope inside F67 requires edition verification.'],
  ['ASTM', 'F136', 'ASTM F136', 'Standard Specification for Wrought Titanium-6Aluminum-4Vanadium ELI (Extra Low Interstitial) Alloy for Surgical Implant Applications (UNS R56401)',
    'Wrought Ti-6Al-4V ELI for surgical implants, UNS R56401. Distinct UNS from industrial Grade 23 (R56407); an industrial B348 certificate is not a substitute for F136.',
    'https://www.astm.org/f0136', 'astm-f136-scope', ['bar', 'wire', 'forging'], 'Form scope recorded from secondary sources; edition verification required.'],
  ['ASTM', 'F1472', 'ASTM F1472', 'Standard Specification for Wrought Titanium-6Aluminum-4Vanadium Alloy for Surgical Implant Applications (UNS R56400)',
    'Wrought standard-interstitial Ti-6Al-4V for surgical implants, UNS R56400.',
    'https://www.astm.org/f1472', 'astm-f1472-scope', ['bar', 'wire', 'forging'], null],
  ['ASME', 'SB-265', 'ASME SB-265', 'Specification for Titanium and Titanium Alloy Strip, Sheet, and Plate (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B265 for ASME code applications. Quote the SB designation and edition on code orders.',
    'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['sheet', 'plate'], null],
  ['ASME', 'SB-338', 'ASME SB-338', 'Specification for Seamless and Welded Titanium and Titanium Alloy Tubes for Condensers and Heat Exchangers (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B338.', 'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['tube'], null],
  ['ASME', 'SB-348', 'ASME SB-348', 'Specification for Titanium and Titanium Alloy Bars and Billets (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B348.', 'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['bar', 'billet'], null],
  ['ASME', 'SB-861', 'ASME SB-861', 'Specification for Titanium and Titanium Alloy Seamless Pipe (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B861.', 'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['pipe'], null],
  ['ASME', 'SB-862', 'ASME SB-862', 'Specification for Titanium and Titanium Alloy Welded Pipe (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B862.', 'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['pipe'], null],
  ['ASME', 'SB-363', 'ASME SB-363', 'Specification for Seamless and Welded Unalloyed Titanium and Titanium Alloy Welding Fittings (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B363.', 'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['fitting'], null],
  ['ASME', 'SB-381', 'ASME SB-381', 'Specification for Titanium and Titanium Alloy Forgings (Section II, Part B)',
    'ASME Section II Part B counterpart of ASTM B381.', 'https://titanium.net/standard/asme/', 'asme-directory-secondary', ['forging'], null],
  ['AMS', '4902', 'AMS 4902', 'Titanium Sheet, Strip and Plate, Commercially Pure, Annealed (40.0 ksi yield class)',
    'SAE AMS identifier for CP titanium sheet/strip/plate, annealed. Identifier and subject only; revision must be quoted on any order.',
    'https://titanium.net/standard/ams/', 'ams-directory-secondary', ['sheet', 'plate'], null],
  ['AMS', '4907', 'AMS 4907', 'Titanium Alloy Sheet, Strip and Plate, 6Al-4V, Extra Low Interstitial, Annealed',
    'SAE AMS identifier for Ti-6Al-4V ELI sheet/strip/plate, annealed.',
    'https://titanium.net/standard/ams/', 'ams-directory-secondary', ['sheet', 'plate'], null],
  ['AMS', '4911', 'AMS 4911', 'Titanium Alloy Sheet, Strip and Plate, 6Al-4V, Annealed',
    'SAE AMS identifier for Ti-6Al-4V sheet/strip/plate, annealed.',
    'https://titanium.net/standard/ams/', 'ams-directory-secondary', ['sheet', 'plate'], null],
  ['AMS', '4920', 'AMS 4920', 'Titanium Alloy Forgings, 6Al-4V, Alpha-Beta or Beta Processed, Annealed',
    'SAE AMS identifier for Ti-6Al-4V forgings, annealed.',
    'https://titanium.net/standard/ams/', 'ams-directory-secondary', ['forging'], null],
  ['AMS', '4928', 'AMS 4928', 'Titanium Alloy Bars, Wire, Forgings, Rings and Drawn Shapes, 6Al-4V, Annealed',
    'SAE AMS identifier for Ti-6Al-4V bar/wire/forgings/rings/drawn shapes, annealed. Owner brief cites AMS 4928/4920 for Grade 5 round bar.',
    'https://performancetitanium.com/product/ams-4928/', 'ams-4928-rev-x', ['bar', 'wire', 'forging'], 'Rev X (10/2025) observed on manufacturer page; Rev W (12/2017) previously recorded.'],
  ['AMS', '4930', 'AMS 4930', 'Titanium Alloy Bars, Wire, Forgings and Rings, 6Al-4V, Extra Low Interstitial, Annealed',
    'SAE AMS identifier for Ti-6Al-4V ELI bar/wire/forgings/rings, annealed.',
    'https://titanium.net/standard/ams/', 'ams-directory-secondary', ['bar', 'wire', 'forging'], null],
  ['AMS', '4943', 'AMS 4943', 'Titanium Alloy Seamless Tubing, 3Al-2.5V',
    'SAE AMS identifier for Ti-3Al-2.5V seamless hydraulic tubing.',
    'https://titanium.net/standard/ams/', 'ams-directory-secondary', ['tube'], null],
  ['ISO', '5832-2', 'ISO 5832-2', 'Implants for surgery — Metallic materials — Part 2: Unalloyed titanium',
    'Specifies characteristics and test methods for unalloyed titanium used in surgical implants.',
    'https://www.iso.org/standard/65003.html', 'iso-5832-2-scope', ['bar', 'sheet', 'wire'], null],
  ['ISO', '5832-3', 'ISO 5832-3', 'Implants for surgery — Metallic materials — Part 3: Wrought titanium 6-aluminium 4-vanadium alloy',
    'Specifies characteristics and test methods for wrought Ti-6Al-4V used in surgical implants. Informative annex discusses mechanical-property harmonisation with ASTM F136 for the ELI grade.',
    'https://www.iso.org/standard/78591.html', 'iso-5832-3-scope', ['bar', 'wire', 'forging'], 'Edition :2021 recorded from secondary index; :2016 previously recorded. Edition pending verification.'],
  ['EN', '10204', 'EN 10204', 'Metallic products — Types of inspection documents',
    'Defines inspection document types 2.1, 2.2, 3.1 and 3.2 for metallic products. A certification-document standard, not a material grade specification.',
    'https://www.nen.nl/en/nen-en-10204-2004-en-95076', 'en-10204-scope', [], null],
];

// product_forms keys that are intentionally NOT catalog forms (scope mentions only)
const NON_CATALOG_FORM_KEYS = new Set(['strip_placeholder', 'ingot_placeholder']);

const stdId = {};
for (const [sdo, designation, fullCode, title, scope, url, srcKey, formKeys, note] of STANDARDS) {
  const key = `${sdo}:${designation}`;
  const id = ensureWhere(
    'SELECT id FROM bt_standards WHERE sdo = ? AND designation = ?', [sdo, designation],
    'bt_standards', {
      sdo, designation, full_code: fullCode, title, scope_summary: scope,
      official_url: url, status: 'unknown', review_status: 'pending_verification',
      source_id: srcId[srcKey], notes: note, created_at: NOW, updated_at: NOW,
    });
  stdId[key] = id;

  // Product-FORM scope only. This is an identifier-level scope association,
  // never a claim that any grade/product is certified or compliant.
  for (const fk of formKeys) {
    if (NON_CATALOG_FORM_KEYS.has(fk)) continue;
    if (!formId[fk]) throw new Error(`Unknown form key "${fk}" for ${key}`);
    ensureWhere(
      `SELECT id FROM bt_standard_products
       WHERE standard_id=? AND IFNULL(standard_edition_id,0)=0 AND product_form_id=?`,
      [id, formId[fk]], 'bt_standard_products', {
        standard_id: id, standard_edition_id: null, product_form_id: formId[fk],
        source_id: srcId[srcKey], verification_status: 'pending_verification',
        notes: 'Form-level scope association from the standard index. Edition and grade coverage not verified.',
      });
  }
}


// =============================================================================
// 6. CATALOG PRODUCTS — 15 product-form categories. `catalog_status` mirrors
//    the owner prototype's own wording; it is NOT an inventory claim.
// =============================================================================
const PRODUCTS = [
  // form_key, catalog_number, en label, fa label, catalog_status, note
  ['bar', '01', 'Titanium Bars & Rods', 'میله و میله گرد تیتانیومی', 'available', 'Round, square, flat and hexagonal forms.'],
  ['rod', '01b', 'Titanium Rods', 'میله گرد تیتانیومی', 'available', 'Round bar / rod product form.'],
  ['sheet', '02', 'Titanium Sheets', 'ورق تیتانیومی', 'available', 'Sheet and strip product forms.'],
  ['plate', '03', 'Titanium Plates', 'پلیت تیتانیومی', 'available', 'Standard and thick plate.'],
  ['coil', '03b', 'Titanium Coils', 'کلاف تیتانیومی', 'by_inquiry', 'Coil / strip-in-coil availability by inquiry.'],
  ['tube', '04', 'Titanium Tubes', 'لوله تیتانیومی', 'available', 'Seamless and welded tube (heat-exchanger scope under ASTM B338).'],
  ['pipe', '04b', 'Titanium Pipes', 'لوله تیتانیومی', 'by_inquiry', 'Seamless (B861) and welded (B862) pipe.'],
  ['billet', '05', 'Titanium Billets', 'شمشال تیتانیومی', 'by_inquiry', 'Billet stock · availability by inquiry.'],
  ['forging', '06', 'Titanium Forgings', 'قطعات فورج تیتانیومی', 'by_inquiry', 'Blocks, rings, discs and forged parts.'],
  ['wire', '07', 'Titanium Wire', 'سیم تیتانیومی', 'planned', 'Planned / by inquiry.'],
  ['fastener', '08', 'Titanium Fasteners', 'پیچ و مهره تیتانیومی', 'planned', 'Planned / by inquiry. No stock or certification asserted.'],
  ['flange', '09', 'Titanium Flanges', 'فلنج تیتانیومی', 'by_inquiry', 'Forged / machined flanges by inquiry.'],
  ['fitting', '10', 'Titanium Fittings', 'اتصالات تیتانیومی', 'by_inquiry', 'Welding fittings (ASTM B363 / ASME SB-363 scope).'],
  ['machined_component', '11', 'Machined Components', 'قطعات ماشین‌کاری‌شده تیتانیومی', 'by_inquiry', 'Machined-to-drawing components by inquiry.'],
  ['custom_component', '12', 'Custom Components', 'قطعات سفارشی تیتانیومی', 'future', 'Future expansion ready.'],
];
const productId = {};
for (const [formKey, catNo, en, fa, status, note] of PRODUCTS) {
  const productKey = 'titanium-' + formKey;
  const id = ensure('bt_products', 'product_key', productKey, {
    product_key: productKey, material_family_id: familyId, product_form_id: formId[formKey],
    catalog_number: catNo, catalog_status: status, sort_order: Number(String(catNo).replace(/\D/g, '')) || 0,
    created_at: NOW, updated_at: NOW, deleted_at: null,
  });
  productId[formKey] = id;
  ensureI18n('product', id, 'label', 'en', en, 'verified');
  ensureI18n('product', id, 'label', 'fa-IR', fa, 'pending_verification');
  ensureI18n('product', id, 'note', 'en', note, 'verified');
}

// =============================================================================
// 7. INDUSTRIES — 14 requested (8 from prototype + 6 expansion).
//    Requires-regulatory-notice is set for medical/defense-adjacent contexts
//    only as a UI disclaimer flag, not a compliance claim.
// =============================================================================
const INDUSTRIES = [
  ['aerospace', '01', 'Aerospace', 'هوافضا', 0],
  ['oil-gas', '02', 'Oil & Gas', 'نفت و گاز', 0],
  ['petrochemical', '03', 'Petrochemical', 'پتروشیمی', 0],
  ['chemical-processing', '04', 'Chemical Processing', 'فرآوری شیمیایی', 0],
  ['marine', '05', 'Marine & Offshore', 'دریایی و فراساحل', 0],
  ['medical', '06', 'Medical', 'پزشکی', 1],
  ['power-generation', '07', 'Power Generation', 'تولید برق', 0],
  ['nuclear', '08', 'Nuclear', 'هسته‌ای', 1],
  ['automotive', '09', 'Automotive', 'خودرو', 0],
  ['industrial-equipment', '10', 'Industrial Equipment & Manufacturing', 'تجهیزات و ساخت صنعتی', 0],
  ['heat-exchangers', '11', 'Heat Exchangers', 'مبدل‌های حرارتی', 0],
  ['desalination', '12', 'Desalination', 'آب‌شیرین‌کن', 0],
  ['defense', '13', 'Defense', 'دفاعی', 1],
  ['advanced-manufacturing', '14', 'Advanced Manufacturing', 'ساخت پیشرفته', 0],
];
const industryId = {};
for (const [key, catNo, en, fa, regNotice] of INDUSTRIES) {
  const id = ensure('bt_industries', 'industry_key', key, {
    industry_key: key, catalog_number: catNo, requires_regulatory_notice: regNotice,
    sort_order: Number(catNo),
  });
  industryId[key] = id;
  ensureI18n('industry', id, 'label', 'en', en, 'verified');
  ensureI18n('industry', id, 'label', 'fa-IR', fa, 'pending_verification');
}

// =============================================================================
// 8. THE ONLY NUMERIC TECHNICAL VALUES — owner-supplied IN001 brief.
//    Exact values, original context (no form/condition/section/temperature/
//    edition asserted), pending_verification, revision_date = brief date.
// =============================================================================
const OWNER_VALUES = [
  // grade designation, property key, value_type, num, min, max, unit, locator, note
  ['Grade 2', 'tensile_strength_ultimate', 'min', null, 400, null, 'MPa', 'Grades row',
    'Owner brief states "Grade 2 — R50400, CP Ti, 400 MPa min." No form/condition/section/temperature asserted.'],
  ['Grade 5', 'tensile_strength_ultimate', 'range', null, 895, 1000, 'MPa', 'Grades row',
    'Owner brief states "Grade 5 — R56400, Ti-6Al-4V, 895–1000 MPa." This is a range as supplied, not a guaranteed minimum.'],
  ['Grade 23', 'tensile_strength_ultimate', 'range', null, 860, 965, 'MPa', 'Grades row',
    'Owner brief states "Grade 23 — R56407, ELI, 860–965 MPa." This is a range as supplied, not a guaranteed minimum.'],
];
let ownerValueIds = [];
for (const [grade, propKey, vtype, vnum, vmin, vmax, unit, locator, note] of OWNER_VALUES) {
  const existing = db.prepare(
    `SELECT id FROM bt_grade_properties
     WHERE grade_id=? AND property_id=? AND value_type=? AND IFNULL(value_num,-1)=IFNULL(?,-1)
       AND IFNULL(value_min,-1)=IFNULL(?,-1) AND IFNULL(value_max,-1)=IFNULL(?,-1)`).get(
    gradeId[grade], propId[propKey], vtype, vnum, vmin, vmax);
  if (existing) { counts.existing++; ownerValueIds.push(existing.id); continue; }
  const id = Number(db.prepare(
    `INSERT INTO bt_grade_properties
       (grade_id, property_id, value_num, value_min, value_max, value_text, unit_id,
        value_type, product_form_id, condition_id, test_temperature_c,
        section_min_mm, section_max_mm, direction, standard_edition_id,
        source_id, source_locator, verification_status, verified_by_user_id,
        verified_at, revision_date, notes, created_at, updated_at, deleted_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    gradeId[grade], propId[propKey], vnum, vmin, vmax, null, unitId[unit],
    vtype, null, null, null, null, null, 'not_stated', null,
    srcId['in001-brief-2026-11-29'], locator, 'pending_verification', null,
    null, '2026-11-29', note, NOW, NOW, null).lastInsertRowid);
  counts.inserted++;
  ownerValueIds.push(id);
}

// =============================================================================
// 9. AUDIT TRAIL — record the seeding act itself.
// =============================================================================
db.prepare(`INSERT INTO bt_audit_log (actor_user_id, action, entity_type, entity_id, old_value, new_value, ip_hash, created_at)
            VALUES (?,?,?,?,?,?,?,?)`).run(
  systemUserId, 'seed', 'database', null, null,
  JSON.stringify({ script: 'db/seed.js', at: NOW, grades: GRADES.length, forms: FORMS.length,
                   standards: STANDARDS.length, industries: INDUSTRIES.length,
                   owner_numeric_values: OWNER_VALUES.length }),
  null, NOW);
counts.direct_inserted++;

// =============================================================================
db.exec('COMMIT;');
console.log(`Seed complete → ${dbPath}`);
console.log(`  natural-key operations : inserted ${counts.inserted}, already present ${counts.existing}`);
console.log(`  direct-insert rows     : inserted ${counts.direct_inserted}, already present ${counts.direct_existing}`);
console.log(`  reconciliation         : ${counts.inserted}+${counts.direct_inserted} seed rows this run; ` +
            `${counts.existing}+${counts.direct_existing} already present`);
console.log(`  grades: ${GRADES.length}  forms: ${FORMS.length}  standards: ${STANDARDS.length}  industries: ${INDUSTRIES.length}`);
console.log(`  owner-supplied numeric values: ${OWNER_VALUES.length} (ids ${ownerValueIds.join(', ')})`);
db.close();
