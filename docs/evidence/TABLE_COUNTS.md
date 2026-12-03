# Table-Count Report

**Generated:** 2026-12-02T09:11:45.413Z from `/home/user/behinteck-website/db/behinteck.sqlite` by `db/audit_reports.js` (queried, not hand-entered).

## 1. Exact count for all 34 tables

| # | Table | Rows | Class | Meaning |
|---|---|---|---|---|
| 1 | `bt_audit_log` | 1 | System / audit | One row per seed/rebuild execution |
| 2 | `bt_composition` | 0 | Empty / reserved | Deliberately unpopulated |
| 3 | `bt_conditions` | 10 | Reference | 10 material conditions |
| 4 | `bt_document_relations` | 0 | Empty / reserved | Deliberately unpopulated |
| 5 | `bt_documents` | 0 | Empty / reserved | Deliberately unpopulated |
| 6 | `bt_elements` | 19 | Reference | 19 chemical elements |
| 7 | `bt_grade_aliases` | 19 | Identifier | 19 UNS aliases |
| 8 | `bt_grade_properties` | 3 | Technical value | 3 owner-supplied tensile figures |
| 9 | `bt_grade_relations` | 0 | Empty / reserved | Deliberately unpopulated |
| 10 | `bt_grades` | 19 | Identifier | 19 titanium grades |
| 11 | `bt_i18n_strings` | 250 | Metadata / i18n | Labels & translations |
| 12 | `bt_industries` | 14 | Identifier | 14 industries |
| 13 | `bt_industry_grades` | 0 | Empty / reserved | Deliberately unpopulated |
| 14 | `bt_industry_products` | 0 | Empty / reserved | Deliberately unpopulated |
| 15 | `bt_material_families` | 1 | Reference | Titanium |
| 16 | `bt_product_dimensions` | 0 | Empty / reserved | Deliberately unpopulated |
| 17 | `bt_product_forms` | 15 | Reference | 15 product forms |
| 18 | `bt_product_grades` | 0 | Empty / reserved | Deliberately unpopulated |
| 19 | `bt_products` | 15 | Identifier | 15 catalog products |
| 20 | `bt_properties` | 22 | Reference | Property dictionary |
| 21 | `bt_rfq` | 0 | Empty / reserved | Deliberately unpopulated |
| 22 | `bt_rfq_attachments` | 0 | Empty / reserved | Deliberately unpopulated |
| 23 | `bt_rfq_events` | 0 | Empty / reserved | Deliberately unpopulated |
| 24 | `bt_rfq_items` | 0 | Empty / reserved | Deliberately unpopulated |
| 25 | `bt_schema_migrations` | 1 | System / migration | Migration ledger — system metadata |
| 26 | `bt_search_index` | 0 | Empty / reserved | Deliberately unpopulated |
| 27 | `bt_sources` | 21 | Metadata | Source register |
| 28 | `bt_standard_editions` | 0 | Empty / reserved | Deliberately unpopulated |
| 29 | `bt_standard_grades` | 0 | Empty / reserved | Deliberately unpopulated |
| 30 | `bt_standard_products` | 47 | Relationship (unverified) | 47 form-scope associations |
| 31 | `bt_standards` | 29 | Identifier | 29 standard identifiers |
| 32 | `bt_units` | 24 | Reference | SI canonical units |
| 33 | `bt_users` | 1 | System / identity | Non-login `system` actor only — no human credentials |
| 34 | `bt_verification_log` | 0 | System / audit | Append-only verification workflow (empty) |
| | **TOTAL** | **511** | | |

## 2. Grouped subtotals

| Group | Tables | Rows |
|---|---|---|
| Identifier | 5 | 96 |
| Reference | 6 | 91 |
| Relationship (unverified) | 1 | 47 |
| Technical value | 1 | 3 |
| Metadata | 1 | 21 |
| Metadata / i18n | 1 | 250 |
| System / migration | 1 | 1 |
| System / audit | 2 | 1 |
| System / identity | 1 | 1 |
| Empty / reserved | 15 | 0 |
| **TOTAL** | **34** | **511** |

## 3. Reconciliation of the 511 total rows

| Component | Rows | Explanation |
|---|---|---|
| Natural-key seed operations (counter) | 490 | Every `ensure()` / `ensureWhere()` / `ensureI18n()` call: sources, family, units, properties, forms, conditions, elements, grades, standards, form-scope links, products, industries, owner values, i18n labels, system user |
| Direct-insert seed rows (outside the counter) | 20 | 19 UNS alias rows (`INSERT OR IGNORE`) + 1 audit row recording the seed execution |
| **Seed subtotal (physical rows)** | **510** | Everything `db/seed.js` writes |
| Migration ledger | 1 | Written by `db/migrate.js`, not by seed |
| **TOTAL** | **511** | |

### The "490 inserted / 490 already present" figure

The number 490 is **an internal operation counter, not a table count**. `db/seed.js` increments its counter once per natural-key helper call. Two write paths bypass that counter: the 19 UNS alias inserts (`INSERT OR IGNORE`) and the single `bt_audit_log` row that records the seed execution. Hence 490 counted + 20 uncounted = 510 seed rows; plus the 1 migration-ledger row = 511 physical rows.

| Quantity | Value |
|---|---|
| Natural-key operations (counter) | 490 |
| Direct-insert rows outside the counter | 19 UNS aliases + 1 audit = 20 |
| Physical rows written by seed | 510 |
| Migration-ledger rows | 1 |
| Physical table total | 511 |

**What the idempotency test actually proved.** On the second run the same 490 natural-key operations each found their existing row, so the report read "inserted: 0 / already present: 490" and the reference tables were unchanged (grades 19, i18n 250, form-scope 47, property values 3). Two qualifications matter:

1. The 19 UNS alias inserts are `INSERT OR IGNORE`, so they are naturally idempotent (no duplicate, no error).
2. The audit insert is **append-only**, not idempotent: every execution adds one `bt_audit_log` row. A re-run therefore leaves reference data identical but increases the physical total by 1. The seed is **idempotent for reference/identifier data and intentionally append-only for audit history**. Earlier wording that implied whole-database idempotency was imprecise and is corrected here.

## 4. System, migration, audit and metadata records called out separately

| Category | Records | Notes |
|---|---|---|
| Migration metadata | `bt_schema_migrations` = 1 | version 001, filename, SHA-256 checksum, applied_at, duration_ms |
| Audit metadata | `bt_audit_log` = 1 | one `seed` row per execution (append-only; grows on re-run) |
| Verification workflow | `bt_verification_log` = 0 | empty — no verification decisions taken yet |
| Identity | `bt_users` = 1 | `system` service account, `password_hash` NULL (cannot log in) |
| Source metadata | `bt_sources` = 21 | the traceability register |
| Translation metadata | `bt_i18n_strings` = 250 | labels only; no numeric value is ever translated |
| Search metadata | `bt_search_index` = 0 | intentionally unpopulated until the search phase |

## 5. Deliberately empty tables (16)

- `bt_composition`
- `bt_document_relations`
- `bt_documents`
- `bt_grade_relations`
- `bt_industry_grades`
- `bt_industry_products`
- `bt_product_dimensions`
- `bt_product_grades`
- `bt_rfq`
- `bt_rfq_attachments`
- `bt_rfq_events`
- `bt_rfq_items`
- `bt_search_index`
- `bt_standard_editions`
- `bt_standard_grades`
- `bt_verification_log`

Each is a documented data gap, not missing work — see `db/README.md` §7.
