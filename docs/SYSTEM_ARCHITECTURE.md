# SYSTEM ARCHITECTURE — BEHINTECK

**Version:** 0.1 · **Date:** 2026-12-01 · **Status:** Proposal for owner approval
**Baseline:** [`../PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md) ·
**Requirements:** [`PROJECT_REQUIREMENTS.md`](PROJECT_REQUIREMENTS.md)

Nothing described here is built. This is the proposed target architecture.

---

## 1. Architectural principles

| # | Principle | Consequence |
|---|---|---|
| P1 | **Domain logic lives in the plugin, never the theme** | The theme can be replaced or redesigned without touching data or business rules |
| P2 | **Relational data lives in custom InnoDB tables, not `postmeta`** | Faceted filtering and range queries on technical data stay fast and enforce integrity |
| P3 | **Editorial objects live in WordPress** | Permalinks, revisions, media, capabilities, SEO and multilingual plugins work out of the box |
| P4 | **A technical value is never a bare number** | Value, unit, context, source and status always travel together — in the DB, in the API, in the UI |
| P5 | **Metal-agnostic from day one** | `material_family` exists in v1 so adding nickel alloys later is data entry, not migration |
| P6 | **Language-neutral numbers, translated labels** | One value, many languages — no translation drift in measured data |
| P7 | **Read-optimised public surface, write-protected internals** | Supplier/CRM and RFQ data are never reachable from a public endpoint |
| P8 | **Everything reviewable** | Versioned migrations, audited verification transitions, CI-enforced standards |

---

## 2. System context

```
                         ┌───────────────────────────┐
   Procurement engineer  │                           │
   Materials engineer ──▶│   Public web (fa-IR/en)   │
   Purchasing officer    │   SSR WordPress templates │
                         └─────────────┬─────────────┘
                                       │  (progressive enhancement:
                                       │   facets, grade search, RFQ cart)
                                       ▼
                         ┌───────────────────────────┐
                         │   REST API behinteck/v1   │
                         │   read: catalog + search  │
                         │   write: RFQ submit only  │
                         └─────────────┬─────────────┘
                                       ▼
   ┌───────────────────────────────────────────────────────────────┐
   │                      behinteck-core (plugin)                  │
   │  Catalog · Grades · Standards · Properties · Industries ·     │
   │  Documents · RFQ · Search · i18n bridge · Admin · Suppliers*  │
   └───────┬───────────────────────────────────┬───────────────────┘
           │                                   │
           ▼                                   ▼
   ┌────────────────┐                 ┌────────────────────────────┐
   │ WordPress core │                 │  Custom InnoDB tables      │
   │ posts, terms,  │◀── post_id ────▶│  bt_* relational technical │
   │ users, media   │                 │  data + RFQ + sources      │
   └────────────────┘                 └────────────────────────────┘
           │                                   │
           └───────────────┬───────────────────┘
                           ▼
              MySQL 8.0 · InnoDB · utf8mb4
                           │
      ┌────────────────────┼────────────────────┐
      ▼                    ▼                    ▼
  Redis object cache   SMTP (RFQ mail)   Private file store
                                         (RFQ attachments,
                                          licensed standards)
```
`*` Suppliers/CRM is Phase 5 and is **internal only** — it has no public route.

---

## 3. Module 1 — WordPress integration

### 3.1 The hybrid decision

**Decision [R]:** editorial entities are **Custom Post Types**; their technical payload
and all many-to-many relationships live in **custom InnoDB tables** keyed by `post_id`.

Why not pure CPT + postmeta:
- Filtering "tensile ≥ 860 MPa, annealed, bar, ASTM B348" over `postmeta` requires
  multiple self-joins on an EAV table with no type safety. It does not scale and cannot
  express a composite unique constraint.
- `postmeta` cannot enforce "a value must have a source".

Why not pure custom tables with no CPT:
- We would re-implement permalinks, revisions, media attachment, editorial roles,
  sitemap/SEO integration and multilingual plugin support. That is months of avoidable
  work and would break Polylang/WPML compatibility.

The hybrid gets WordPress's editorial strengths **and** relational integrity.

### 3.2 Custom post types

| CPT | Slug (en) | Purpose | Public |
|---|---|---|---|
| `bt_product` | `/products/` | Product form (bar, sheet, plate…) | yes |
| `bt_grade` | `/grades/` | Grade record (Grade 5 / R56400) | yes |
| `bt_standard` | `/standards/` | Standard record (ASTM B348) | yes |
| `bt_industry` | `/industries/` | Industry / application page | yes |
| `bt_document` | `/resources/` | Technical document | yes (gated per record) |
| `bt_resource` | `/technical-resources/` | Editorial article / guide | yes |
| `bt_rfq` | — | RFQ submission | **no** (`public => false`) |
| `bt_supplier` | — | Supplier record (Phase 5) | **no** |

Slugs are translated per language via the multilingual layer (§6).

### 3.3 Taxonomies

| Taxonomy | Applies to | Notes |
|---|---|---|
| `bt_material_family` | product, grade, standard | **Titanium** in v1; the expansion seam (P5) |
| `bt_alloy_system` | grade | α / near-α / α-β / β — sourced |
| `bt_sdo` | standard | ASTM, AMS, ASME, EN, DIN, ISO, GB/T |
| `bt_service_environment` | grade, industry | chloride, acid, elevated-temp, sour service, food/pharma (FR-IND-04) |
| `bt_document_type` | document | datasheet, guide, comparison, form |

### 3.4 Capabilities

Custom capabilities rather than reusing `edit_posts`, so a Translator can never write a
measured value:

```
bt_manage_catalog        bt_edit_properties       bt_verify_properties
bt_manage_sources        bt_manage_standards      bt_view_rfq
bt_manage_rfq            bt_manage_suppliers      bt_import_data
bt_translate_content
```

`bt_verify_properties` is the critical one: it is the only capability that can move a
value to `verified`, and it is granted only to the named Technical Verifier (Q7 **[?]**).

---

## 4. Module 2 — `behinteck-core` plugin

### 4.1 Layout

```
plugins/behinteck-core/
├── behinteck-core.php              # bootstrap, guards, activation hooks
├── composer.json                   # PSR-4: Behinteck\Core\
├── src/
│   ├── Plugin.php                  # container + module registration
│   ├── Support/                    # Db, Migrator, Cache, Logger, Assert
│   ├── Domain/
│   │   ├── Catalog/                # Product, ProductForm, DimensionRange
│   │   ├── Grades/                 # Grade, GradeAlias, GradeRelation
│   │   ├── Standards/              # Standard, StandardEdition, StandardGrade
│   │   ├── Properties/             # Property, PropertyValue, Composition, Unit
│   │   ├── Sources/                # Source, VerificationStatus, AuditEntry
│   │   ├── Industries/
│   │   ├── Documents/
│   │   ├── Rfq/                    # Rfq, RfqItem, RfqStatus, RfqWorkflow
│   │   └── Suppliers/              # Phase 5, internal
│   ├── Repository/                 # one repository per aggregate, $wpdb->prepare only
│   ├── Rest/                       # controllers + schemas for behinteck/v1
│   ├── Admin/                      # screens, list tables, verification queue
│   ├── Import/                     # CSV/XLSX importers with mandatory source binding
│   ├── Search/                     # query builder, facets, normalisation
│   └── I18n/                       # locale bridge, bidi helpers, digit handling
├── migrations/                     # 0001_init.php, 0002_…  (versioned, idempotent)
├── templates/                      # overridable template parts
└── tests/
```

### 4.2 Module boundaries

Each domain module exposes a **service interface**; cross-module access goes through
the service, never through another module's tables. This is what makes the system
"modular" in practice rather than in folder names.

```
Catalog ──needs──▶ Grades.availabilityFor(productId)
Grades  ──needs──▶ Properties.forGrade(gradeId, context)
Properties ─needs─▶ Sources.resolve(sourceId)        ← every value, always
Rfq     ──needs──▶ Catalog.resolveLine(form, grade)
Search  ──needs──▶ read-only projections from all of the above
```

`Properties` depending on `Sources` is a hard dependency enforced at the DB level
(`source_id NOT NULL` + FK). There is no code path that creates a value without a source.

### 4.3 Lifecycle

- **Activation:** capability registration, run pending migrations, schedule cron, seed
  reference data (units, property dictionary, the 9 grades / 9 forms / 8 standards /
  8 industries from the prototype — designations only, **no property values**).
- **Deactivation:** unschedule cron. **No data deletion.**
- **Uninstall:** data is preserved by default; destructive uninstall requires an
  explicit opt-in constant.

---

## 5. Module 3 — Database & relationships

Full schema in [`DATABASE_PLAN.md`](DATABASE_PLAN.md). Summary of the relational core:

```
 bt_material_family
        │ 1:N
        ▼
   bt_grades ──────────────N:M──────────── bt_products
        │ 1:N                                   │ 1:N
        ├──▶ bt_grade_aliases                   └──▶ bt_product_dimensions
        ├──▶ bt_grade_relations (typed, sourced)
        ├──▶ bt_composition ──┐
        └──▶ bt_grade_properties ──┐
                                   ├──▶ bt_sources  (NOT NULL FK)
 bt_standards ──N:M──▶ bt_grades   │
        │      ──N:M──▶ bt_products│
        └──▶ bt_standard_editions ─┘
 bt_industries ──N:M──▶ bt_grades / bt_products
 bt_documents  ──N:M──▶ grades / products / standards
 bt_rfq 1:N bt_rfq_items ; bt_rfq 1:N bt_rfq_events
 bt_verification_log (append-only, polymorphic)
```

The three non-negotiable structural rules:

1. `bt_grade_properties.source_id` and `bt_composition.source_id` are `NOT NULL` with
   `ON DELETE RESTRICT` — **a source cannot be deleted while values cite it**.
2. `bt_grade_relations` has a `relation_type` enum and a `source_id`; there is no way
   to store an unsourced equivalence.
3. Every status transition writes an immutable row to `bt_verification_log`.

---

## 6. Module 4 — REST API

### 6.1 Surface

Namespace `behinteck/v1`. **Public read endpoints are anonymous and cacheable; there is
exactly one public write endpoint.**

| Method | Route | Auth | Notes |
|---|---|---|---|
| GET | `/products` | public | paginated, filterable |
| GET | `/products/{slug}` | public | includes related grades, standards, documents |
| GET | `/grades` | public | `?family=`, `?alloy_system=`, `?q=` |
| GET | `/grades/{slug}` | public | core record |
| GET | `/grades/{slug}/properties` | public | **always returns traceability blocks** |
| GET | `/grades/{slug}/composition` | public | per-element, nullable, sourced |
| GET | `/grades/{slug}/standards` | public | typed relations only |
| GET | `/standards` · `/standards/{slug}` | public | designation, scope, edition, status |
| GET | `/industries` · `/industries/{slug}` | public | |
| GET | `/documents` | public | metadata only; redistributable records only |
| GET | `/search` | public | unified + faceted |
| GET | `/facets` | public | facet vocabulary for the UI |
| POST | `/rfq` | public + nonce + rate limit | the only public write |
| GET | `/rfq/{ref}` | `bt_view_rfq` | internal |
| PATCH | `/properties/{id}/verify` | `bt_verify_properties` | audited |
| GET | `/admin/verification-queue` | `bt_edit_properties` | internal |

**Never exposed:** suppliers, RFQ listings, internal documents, source files, audit log,
user data.

### 6.2 Canonical property representation (P4)

Every property anywhere in the API uses this shape. There is no "simple" variant.

```jsonc
{
  "property": { "key": "tensile_strength_ultimate", "label": "Ultimate tensile strength", "symbol": "Rm" },
  "value":    { "type": "range", "min": 895, "max": 1000, "typical": null, "unit": "MPa" },
  "context":  {
    "product_form": null,             // null = not stated by the source
    "condition": null,
    "section_size_mm": null,
    "direction": null,
    "test_temperature_c": null
  },
  "governing_standard": null,          // { "designation": "...", "edition": "..." }
  "source":   { "id": 12, "ref": "IN001 Brief — Verified Spec Data (owner-supplied)", "locator": "Grades row" },
  "verification": { "status": "pending_verification", "verified_by": null, "verified_at": null, "revision_date": "2026-11-29" },
  "disclaimer": "Verify against the governing specification before use."
}
```

Note how the Grade 5 `895–1000 MPa` figure from the owner's brief renders: the number is
carried, but **every context field it does not state is `null`**, and the status is
`pending_verification`. This is the architecture enforcing the policy.

### 6.3 Conventions

- JSON only; ISO-8601 UTC timestamps; SI canonical units.
- `?lang=fa|en` and `Content-Language` on responses.
- Cursor pagination (`?after=`, `?limit=`), `X-Total-Count` where cheap.
- `ETag` + `Cache-Control: public, max-age=300, stale-while-revalidate=3600` on reads.
- Errors use `WP_Error` → RFC-7807-shaped payloads with stable `code` strings.
- `POST /rfq`: nonce, honeypot, timing check, per-IP and per-email rate limits,
  payload size cap, strict field validation.

---

## 7. Module 5 — Dynamic frontend

**Decision [R]:** server-rendered WordPress templates with progressive enhancement.
Not a headless SPA.

Rationale: the content is SEO-critical, text-heavy and must be readable without JS
(NFR-COMP-03); the audience includes corporate networks with restrictive JS policies;
and a decoupled frontend doubles the i18n and deployment surface for no user benefit at
this scale. The REST API still exists (CON-04) and powers interactive fragments plus
future integrations.

| Layer | Approach |
|---|---|
| Templates | Custom theme, PHP templates, template parts overridable from the plugin |
| Interactivity | Small vanilla-JS islands: grade search, facet filtering, RFQ cart/modal, comparison tray, unit toggle |
| Styling | CSS custom properties from the prototype palette (§4.6 of context); **logical properties** (`margin-inline-start`, not `margin-left`) so RTL needs no mirrored stylesheet |
| Fonts | Self-hosted Vazirmatn (fa) + DM Sans/Manrope (en), subset, `font-display: swap` |
| Images | Responsive AVIF/WebP; **every AI-generated image carries a visible "illustrative visualization" label** (brand rule, §5.4 of context) |
| Tables | Semantic `<table>` with `scope`, caption, and a scroll affordance on mobile |

The prototype's JS-driven `.rtl` body-class toggle is **not** carried into production; it
is replaced by real per-language URLs and server-set `lang`/`dir` (§8).

---

## 8. Module 6 — Multilingual (fa-IR RTL / en LTR)

### 8.1 Split by data nature

| Data | Storage | Translated? |
|---|---|---|
| Numeric property values, units, UNS numbers, designations | custom tables, once | **No** — language-neutral (P6) |
| Property labels, descriptions, notes, disclaimers | `*_i18n` tables keyed by `locale` | Yes |
| Editorial content (pages, resources, industry copy) | WordPress posts via the multilingual plugin | Yes |
| UI strings | `.po`/`.mo` in the plugin + theme text domains | Yes |
| Slugs | per-language, via the multilingual plugin | Yes |

This split is the reason a translator cannot corrupt a measurement: the translator never
touches the table that holds the number.

### 8.2 Plugin choice

**[R] Polylang Pro** (Q9 **[?]**) — solid REST API integration, translated slugs, no
per-install licence friction. WPML is the alternative if the owner already holds a
licence. The i18n bridge in `src/I18n/` abstracts the plugin so the choice is reversible.

### 8.3 RTL correctness

- Server sets `<html lang="fa-IR" dir="rtl">`; no client-side class flip.
- Logical CSS properties throughout; one stylesheet serves both directions.
- **Bidi isolation is mandatory**: Latin technical designations inside Persian text are
  wrapped in `<bdi>` so `Ti-6Al-4V` and `ASTM B348` never visually scramble.
- Latin digits are canonical in storage and API; Persian-Indic digits are a rendering
  option for prose only. **Designations and standard numbers are never digit-converted.**
- Search normalisation folds `ي→ی`, `ك→ک`, strips ZWNJ, and maps Persian/Arabic-Indic
  digits to Latin before matching (FR-SRCH-04).
- Dates: ISO-8601 in storage and API, optional Jalali rendering in the Persian UI.

---

## 9. Module 7 — RFQ workflow

### 9.1 State machine

```
draft ──submit──▶ submitted ──ack──▶ acknowledged ──pick up──▶ under_review
                                                        │
                                   ┌────────────────────┼─────────────────┐
                                   ▼                    ▼                 ▼
                       clarification_requested       quoted            closed
                                   │                    │
                                   └──────▶ under_review└──▶ won / lost
```

Transitions are validated in `Rfq\RfqWorkflow`; every transition appends to
`bt_rfq_events` with actor, timestamp, from-state and to-state.

### 9.2 Flow

1. **Cart** — "Add to RFQ" from product/grade/standard pages accumulates lines
   (cookie/session for anonymous users; no personal data stored at this stage).
2. **Submit** — `POST /rfq`: validation → spam checks → transactional insert of header +
   lines → reference number `RFQ-YYYY-NNNNNN` → status `submitted`.
3. **Notify** — acknowledgement email to requester, notification to the sales mailbox
   (Q15 **[?]**). Mail is queued, not sent inline, so SMTP latency never blocks the request.
4. **Handle** — Sales/RFQ Handler works the item in the admin inbox.
5. **Retain** — personal data retained per policy (Q17 **[?]**), then anonymised while
   keeping the line items for statistics.

### 9.3 Safeguards

- No price, no availability and no lead time is ever auto-generated. The system
  captures a requirement; a human answers it.
- Attachments (Q14 **[?]**): extension + MIME allowlist, size cap, randomised names,
  stored **outside the web root**, served only through an authenticated proxy.
- Honeypot + timing + nonce + per-IP/per-email rate limits; CAPTCHA held in reserve.
- Consent checkbox with privacy-policy link; consent text and timestamp stored with the
  submission as evidence.

---

## 10. Module 8 — Admin dashboard

A top-level **BEHINTECK** admin menu, separate from Posts, with:

| Screen | Function |
|---|---|
| **Overview** | Data-quality KPIs: % verified by grade/property, grades with zero sourced properties, standards with unconfirmed editions, RFQs awaiting action |
| **Verification queue** | Every `pending_verification` row, oldest first, with source preview and one-click verify/reject (requires `bt_verify_properties`) |
| **Sources register** | CRUD over `bt_sources`, including licence/permission status and review dates |
| **RFQ inbox** | Filterable list, detail view, status transitions, internal notes |
| **Import** | CSV/XLSX import with dry-run, validation report, and **mandatory source selection before the import can run** |
| **Audit log** | Read-only view of `bt_verification_log` and RFQ events |
| **Translation status** | Records missing `fa-IR` or `en` |
| **Suppliers** (Phase 5) | Internal-only supplier records |

The Overview screen is deliberately a *data-quality* dashboard rather than a traffic
dashboard — it is the operational expression of the traceability mandate.

---

## 11. Module 9 — Technical documents

| Concern | Design |
|---|---|
| Record | `bt_document` CPT + `bt_documents` table for structured metadata and relations |
| **Copyright gate** | `copyright_status` ∈ {`own_work`, `public_domain`, `licensed_internal`, `permission_granted`, `permission_pending`, `proprietary_no_redistribution`} and a boolean `redistribution_allowed` |
| Public serving | Only `own_work`, `public_domain` or `permission_granted` **and** `redistribution_allowed = 1` are publicly downloadable. Everything else is metadata-only or internal |
| Internal store | Licensed standards used for verification live outside the web root, access-controlled, `noindex`, never linked publicly |
| Gated downloads | Optional email gate with GDPR consent for own-work documents |
| Delivery | Downloads pass through a PHP handler that re-checks capability + copyright status on every request — never a direct `wp-content/uploads` URL |

This module is where copyright compliance is *mechanically* enforced rather than left to
editor discipline.

---

## 12. Module 10 — Future CRM & supplier management (Phase 5)

Designed now so the schema does not need rework; **built later**, pending Q13 **[?]**.

| Concern | Design |
|---|---|
| Tables | `bt_suppliers`, `bt_supplier_contacts`, `bt_supplier_capabilities` (family × form × grade), `bt_supplier_sources`, `bt_supplier_notes` |
| Seed data | The 108-record and 53-record Dropbox datasets, **after** a documented GDPR lawful basis exists |
| Visibility | **Internal only.** `public => false`, no REST route, `noindex`, capability-gated, excluded from search and sitemaps |
| Capability matrix | Supports internal sourcing decisions; **never rendered publicly**, because publishing it would imply availability we cannot substantiate |
| CRM linkage | RFQ → candidate suppliers → internal quote tracking, all private |
| Data hygiene | Every supplier record carries `source_id`, `last_verified_at` and a review interval; stale records are flagged, not silently trusted |

---

## 13. Cross-cutting concerns

### 13.1 Caching

| Layer | Strategy |
|---|---|
| Page | Full-page cache for anonymous traffic; bypass for RFQ routes and logged-in users |
| Object | Redis for repositories and facet vocabularies **[R]** |
| Fragment | Transients for expensive facet counts, invalidated on write |
| HTTP | `ETag` + `stale-while-revalidate` on REST reads |
| Invalidation | Repository writes emit domain events; cache keys namespaced per entity + locale so a Persian edit never flushes English pages |

### 13.2 Search implementation

Start with MySQL: a denormalised, nightly-plus-on-write `bt_search_index` table holding
normalised text (bidi/ZWNJ/digit-folded), entity type, locale and facet columns, with
composite indexes for the common filter combinations. Evaluate Elasticsearch/Meilisearch
only if p95 exceeds NFR-PERF-02 — likely unnecessary at this data volume.

### 13.3 Observability

Structured logging with correlation IDs; error tracking; a `/health` check covering DB,
cache and mail queue; weekly automated data-quality report emailed to the Technical
Verifier.

### 13.4 Security posture

Summarised from NFR-SEC: no secrets in Git, env-based configuration, `$wpdb->prepare()`
everywhere, capability + nonce on every write, escaped output, security headers, least
privilege DB user, 2FA for privileged roles, attachments outside the web root.

### 13.5 Environments & deployment

```
local  ──▶  staging  ──▶  production
  │            │              │
  └── migrations run identically in all three, forward-only, versioned
```
Git-based deployment; WordPress core/plugins managed by Composer where practical;
WP-CLI for migrations and seeds; database never edited by hand in production.

---

## 14. Architecture decision record (summary)

| # | Decision | Status | Alternatives rejected |
|---|---|---|---|
| AD-01 | Hybrid CPT + custom InnoDB tables | Proposed | Pure postmeta (unscalable, no integrity); pure custom tables (loses WP ecosystem) |
| AD-02 | Server-rendered theme + REST API, not headless | Proposed | Headless SPA — doubles i18n/deploy surface, hurts SEO, no benefit at this scale |
| AD-03 | `source_id NOT NULL` on all value tables | Proposed | Application-level validation only — too easy to bypass |
| AD-04 | Language-neutral numeric storage + `*_i18n` label tables | Proposed | Duplicating rows per language — guarantees data drift |
| AD-05 | Polylang Pro for editorial multilingual | Proposed | WPML (viable); fully custom (unjustified cost) |
| AD-06 | MySQL-based search index first | Proposed | Elasticsearch — premature for this volume |
| AD-07 | `material_family` dimension in v1 | Proposed | Titanium-only schema — would force migration on expansion |
| AD-08 | Suppliers/CRM internal-only, no public route | Proposed | Public supplier directory — GDPR risk + implies endorsement |
| AD-09 | DECIMAL for all measured values | Proposed | FLOAT/DOUBLE — representation drift in published technical data |
| AD-10 | Copyright status enforced at the delivery handler | Proposed | Editor discipline alone — not auditable |

---

## 15. Open architectural questions

Tracked in `PROJECT_CONTEXT.md` §7. The ones that most affect this document:
**Q5** hosting region · **Q9** multilingual plugin · **Q10** theme strategy ·
**Q12** units policy · **Q13** supplier module scope · **Q14** RFQ attachments.
