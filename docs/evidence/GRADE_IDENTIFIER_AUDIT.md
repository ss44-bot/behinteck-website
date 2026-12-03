# Titanium Grade Identifier Audit — 19 Rows

**Generated:** 2026-12-02T09:11:45.413Z from the live database (queried).

**Scope of this audit:** identifiers only (grade designation, UNS number, alloy designation, metallurgical family) and their provenance. **No claim of technical equivalence, certification, standard compliance, availability, chemistry or mechanical performance is made or implied.**

Every identifier was corroborated against an official ASTM scope listing or the owner prototype before insertion. UNS numbers are recorded as identifiers; they are not a mill certificate.

## Matrix

| # | Grade | UNS | Alloy designation | Family (classification) | Source key | Source type / reliability | Verification status | Unresolved issue |
|---|---|---|---|---|---|---|---|---|
| 1 | Grade 1 | R50250 | Unalloyed titanium (low oxygen) | Commercially Pure (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 2 | Grade 2 | R50400 | Unalloyed titanium (standard oxygen) | Commercially Pure (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 3 | Grade 3 | R50550 | Unalloyed titanium (medium oxygen) | Commercially Pure (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 4 | Grade 4 | R50700 | Unalloyed titanium (high oxygen) | Commercially Pure (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 5 | Grade 5 | R56400 | Ti-6Al-4V | Alpha-Beta (`alpha_beta`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 6 | Grade 6 | R54520 | Ti-5Al-2.5Sn | Alpha (`alpha`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 7 | Grade 7 | R52400 | Unalloyed titanium + 0.12–0.25 Pd | Commercially Pure (Pd-alloyed) (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | Pd range recorded from ASTM B348 scope listing. |
| 8 | Grade 9 | R56320 | Ti-3Al-2.5V | Alpha-Beta (near-alpha) (`near_alpha`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 9 | Grade 11 | R52250 | Unalloyed titanium + 0.12–0.25 Pd (low O) | Commercially Pure (Pd-alloyed) (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | Pd range recorded from ASTM B348 scope listing. |
| 10 | Grade 12 | R53400 | Ti-0.3Mo-0.8Ni | Near-Alpha (`near_alpha`) | `astm-b348-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 11 | Grade 16 | R52402 | Unalloyed titanium + 0.04–0.08 Pd | Commercially Pure (Pd-alloyed) (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | Pd range recorded from ASTM B348 scope listing. |
| 12 | Grade 17 | R52252 | Unalloyed titanium + 0.04–0.08 Pd (low O) | Commercially Pure (Pd-alloyed) (`cp`) | `astm-b348-scope` | standard / primary | secondary_reference | Pd range recorded from ASTM B348 scope listing. |
| 13 | Grade 18 | R56322 | Ti-3Al-2.5V + 0.04–0.08 Pd | Alpha-Beta (near-alpha) (`near_alpha`) | `astm-b862-scope` | standard / primary | secondary_reference | Pd range recorded from ASTM B862/B863 scope listings. |
| 14 | Grade 19 | R58640 | Ti-3Al-8V-6Cr-4Zr-4Mo | Beta (`beta`) | `astm-b862-scope` | standard / primary | secondary_reference | None recorded beyond the global gaps below. |
| 15 | Grade 23 | R56407 | Ti-6Al-4V ELI | Alpha-Beta (ELI) (`alpha_beta`) | `proto-2026-12-01` | owner_supplied / primary | secondary_reference | Industrial UNS R56407. Implant-scope material is separately specified as UNS R56401 under ASTM F136 / ISO 5832-3. |
| 16 | Grade 24 | R56405 | Ti-6Al-4V + 0.04–0.08 Pd | Alpha-Beta (`alpha_beta`) | `astm-b348-scope` | standard / primary | secondary_reference | Pd range recorded from ASTM B348 scope listing. |
| 17 | Grade 25 | R56403 | Ti-6Al-4V + 0.3–0.8 Ni + 0.04–0.08 Pd | Alpha-Beta (`alpha_beta`) | `astm-b977-scope` | standard / primary | secondary_reference | Ni/Pd ranges recorded from ASTM B265 scope listing. |
| 18 | Grade 26 | R52404 | Unalloyed titanium + 0.08–0.14 Ru | Commercially Pure (Ru-alloyed) (`cp`) | `astm-b862-scope` | standard / primary | secondary_reference | Ru range recorded from ASTM B862 scope listing. |
| 19 | Grade 29 | R56404 | Ti-6Al-4V ELI + 0.08–0.14 Ru | Alpha-Beta (ELI) (`alpha_beta`) | `astm-b862-scope` | standard / primary | secondary_reference | Ru range recorded from ASTM B862 scope listing. |

## Column meanings

- **Family (classification)** is our structural metallurgical grouping (`cp`, `alpha`, `near_alpha`, `alpha_beta`, `beta`) used for filtering and navigation. It is a general materials-science classification, not a property claim.
- **Verification status** is recorded on the grade row. All 19 are `secondary_reference`: the UNS/designation pairing is corroborated by a named scope listing, but no edition-level or mill-certificate verification has been performed, and no licensed technical reviewer has signed off.
- **Source key** resolves to `bt_sources`; full register in `SOURCE_TRACEABILITY_AUDIT.md`.

## Unresolved identifier and classification issues (applies to all 19)

1. **Grade 23 has two distinct UNS numbers in different supply chains.** Industrial ASTM B-series records use **R56407**; surgical-implant specifications use **R56401** (ASTM F136, ISO 5832-3). The database stores R56407 on the industrial grade row and F136/F1472/ISO 5832-3 as separate standard identifiers. **No equivalence is asserted between an industrial B348 Grade 23 certificate and an F136 implant certificate.**
2. **Grade 17 / UNS R52252** appears in the ASTM scope as "unalloyed titanium plus 0.04–0.08 % palladium" alongside Grade 16 (R52402, same Pd range). The distinction between Grades 16 and 17 (interstitial limits) is **not** captured because composition data is not loaded. We record only what the scope states and flag that the two designations must not be treated as interchangeable.
3. **Grade 12 / UNS R53400** is classified `near_alpha` with alloy designation Ti-0.3Mo-0.8Ni. This is a general classification; some references group Grade 12 with CP-derived corrosion grades. No equivalence is asserted.
4. **Grade 9 and Grade 18** are classified `near_alpha` while their display `alloy_type` says "Alpha-Beta (near-alpha)". Ti-3Al-2.5V is commonly described as near-alpha; the display wording is retained from common industry usage and is a labelling choice, not two different claims.
5. **Grade 19 / UNS R58640** is classified `beta` (metastable beta). The scope listing corroborates the UNS and Ti-3Al-8V-6Cr-4Zr-4Mo designation. No product-form availability or heat-treatment response is asserted.
6. **"H" variants** (2H, 7H, 16H, 26H) appear in the ASTM scopes but are **not** separate rows. They share the base grade UNS and differ only by a higher guaranteed minimum UTS. They are absent rather than guessed.
7. **Grade 16/17/18/24/25 Pd/Ni/Ru ranges** shown inside `alloy_designation` are quoted from scope listings, **not** loaded as composition rows. Chemistry remains empty pending a lawful, verified source (see `db/README.md` §7).
8. **Edition binding is missing for every identifier.** `bt_standard_grades` and `bt_standard_editions` are empty, so no row says "Grade N is covered by ASTM B348-YY" or "product P complies with standard S". This is the principal unresolved relationship.

## Verification status distribution

| Status | Rows |
|---|---|
| secondary_reference | 19 |

## Cross-check: UNS alias consistency

Rows where `bt_grade_aliases` UNS differs from `bt_grades.uns_number`: **0** (must be 0).
Duplicate UNS numbers across the 19 grades: **0** (must be 0).

## Statement of non-equivalence

The presence of an ASTM/ASME/AMS/ISO/EN designation in this database records that the document exists and has the stated subject. It does not state that BEHINTECK, any supplier, or any product is certified, approved, compliant, or equivalent. Standards are not automatically equivalent to one another, and `bt_grade_relations` deliberately contains no `equivalent_to` relation type.
