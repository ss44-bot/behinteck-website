# PROJECT REQUIREMENTS — BEHINTECK

**Version:** 0.1 · **Date:** 2026-12-01 · **Status:** Draft for owner review
**Baseline:** [`../PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md)

Evidence tags **[V]** verified · **[B]** brief · **[A]** assumption · **[R]** recommendation · **[?]** unknown
are defined in `PROJECT_CONTEXT.md` §1.

Requirement IDs are stable. Priority uses MoSCoW: **M**ust / **S**hould / **C**ould / **W**on't (this release).

---

## 1. Goals and success criteria

### 1.1 Product goal

Build a bilingual (fa-IR / en) B2B platform where a procurement engineer can move from
*"I need a titanium part to a specification"* to *"I have submitted a precise,
multi-line RFQ"*, supported by technical material information whose provenance is
always visible.

### 1.2 What makes this project different

The differentiator is **traceability, not catalog size**. Competitors publish property
tables with no source. BEHINTECK publishes fewer numbers, each with a named source,
product form, condition and verification state — and openly shows what is still
unverified. The prototype already commits to this publicly **[V]**.

### 1.3 Success criteria

| ID | Criterion | Measure |
|---|---|---|
| SC-1 | Every published technical value is traceable | 100 % of displayed property rows resolve to a source record |
| SC-2 | No fabricated data reaches production | Zero values without `source_id`; CI check enforces |
| SC-3 | Bilingual parity | Every published page exists in both `en` and `fa-IR`, or is explicitly marked single-language |
| SC-4 | RFQ works end-to-end | Submission → stored → acknowledged → notified, with audit trail |
| SC-5 | Technical search is useful | A user can filter by grade + form + standard + application and reach a relevant record in ≤ 3 interactions |
| SC-6 | Performance | LCP < 2.5 s, CLS < 0.1, INP < 200 ms on 4G mobile for catalog pages |
| SC-7 | Accessibility | WCAG 2.2 AA on all templates, verified in both LTR and RTL **[R]** |
| SC-8 | Expandable | Adding a second metal family requires configuration and content, not schema migration |

---

## 2. Users and roles

### 2.1 External personas

| Persona | Need | Primary journey |
|---|---|---|
| **Procurement engineer** (petrochemical, refinery, power) | Match a spec line to a suppliable form/grade | Grade → standard → form → RFQ |
| **Design / materials engineer** | Compare grades on properties with correct context | Grade comparison → property table with source → datasheet |
| **Purchasing officer** (non-technical) | Get a quote fast from a drawing or BOM | Industry → form → multi-line RFQ + attachment |
| **Medical / dental device buyer** | ELI grade with documentation and lot traceability | Grade 23 → standards → documentation requirements in RFQ |
| **Researcher / student** | Reference data and standards orientation | Technical resources → grade database |

### 2.2 Internal roles (WordPress capabilities)

| Role | Capabilities |
|---|---|
| **Administrator** | Everything, including role and integration management |
| **Technical Editor** | Create/edit grades, products, standards, documents; **cannot** set `verified` |
| **Technical Verifier** | Everything a Technical Editor can do, **plus** transition a value to `verified`; identity recorded on every verification. Maps to Q7 **[?]** |
| **Content Editor** | Editorial pages, resources, translations; no technical property write access |
| **Sales / RFQ Handler** | Read/respond to RFQs, change RFQ status; no catalog write access |
| **Translator** | Translate strings and content; cannot change numeric values |

> Numeric technical values and their translations are deliberately separated: a
> translator must never be able to alter a measured value. **[R]**

---

## 3. Functional requirements

### 3.1 Product catalog — `FR-CAT`

| ID | Pri | Requirement |
|---|---|---|
| FR-CAT-01 | M | Catalog of product forms, seeded with the 9 forms in `PROJECT_CONTEXT.md` §4.4 **[V]** |
| FR-CAT-02 | M | Each product form has a bilingual page: description, typical dimensional ranges, related grades, related standards, related industries, related documents |
| FR-CAT-03 | M | Products expose an availability state of `available`, `by_inquiry`, `planned` or `future` — matching the prototype's own wording ("availability by inquiry", "Planned / by inquiry", "Future expansion ready") **[V]**. This describes *catalog scope*, never stock on hand |
| FR-CAT-04 | M | A product page can start an RFQ pre-filled with that product form **[V]** |
| FR-CAT-05 | S | Dimensional range attributes (diameter, thickness, width, length, wall) are structured and filterable, not free text |
| FR-CAT-06 | S | Product ↔ grade availability matrix view (alloy × form) |
| FR-CAT-07 | C | Sub-forms (round / square / flat / hex bar; sheet vs strip; seamless vs welded) as a second level |
| FR-CAT-08 | W | Public prices, stock quantities, lead times |

### 3.2 Grade & UNS database — `FR-GRD`

| ID | Pri | Requirement |
|---|---|---|
| FR-GRD-01 | M | Grade records seeded with the 9 grades in §4.4 **[V]**, each with designation, UNS number, alloy type |
| FR-GRD-02 | M | Grade search/filter by designation, UNS, alloy system and common name **[V]** |
| FR-GRD-03 | M | Alias model: a grade carries multiple designations across systems (UNS, ASTM grade no., EN/Werkstoff, DIN, ISO, GB/T, JIS, common trade name), each with its own source |
| FR-GRD-04 | M | Grade page shows chemical composition and mechanical/physical properties **only where a source exists**; otherwise an explicit "Pending verification" state **[V]** |
| FR-GRD-05 | M | Every property row displays: value + unit, min/max/typical designation, product form, condition, test temperature (if applicable), governing standard + edition, source, verification status, revision date **[B]** |
| FR-GRD-06 | S | Grade comparison view (2–4 grades side by side) that **refuses to compare across incompatible contexts** without a visible warning (different form/condition/temperature) |
| FR-GRD-07 | S | Cross-reference / "similar grade" relationships, each explicitly typed (`nominally_similar`, `same_uns`, `superseded_by`) and **never** labelled "equivalent" without a source **[V]** |
| FR-GRD-08 | C | Alloy-system grouping (α, near-α, α-β, β) with sources |
| FR-GRD-09 | W | Calculated/derived properties (e.g. inferred strength from composition) |

### 3.3 Standards reference — `FR-STD`

| ID | Pri | Requirement |
|---|---|---|
| FR-STD-01 | M | Multi-SDO standards register: ASTM, AMS, ASME, EN, DIN, ISO, GB/T **[B]**, seeded with the 8 ASTM entries in §4.4 **[V]** |
| FR-STD-02 | M | Each standard record: SDO, designation, edition/year, title, product scope, status (`active`/`superseded`/`withdrawn`), official source URL |
| FR-STD-03 | M | **Edition is a first-class field.** A property is bound to a standard *edition*, never to a bare designation **[B]** |
| FR-STD-04 | M | Standard ↔ grade and standard ↔ product-form relationships, including the designation the standard itself uses for that grade |
| FR-STD-05 | M | Every standard row shows a review/verification status; default `PENDING VERIFICATION` **[V]** |
| FR-STD-06 | M | **No automatic equivalency.** Cross-standard relations are typed and sourced; UI must never render an unsourced "equivalent to" claim **[V][B]** |
| FR-STD-07 | M | Standard *content* (chemistry limits, mechanical limits, clauses) is **not reproduced**. Only designation, title, scope summary in our own words, and a link to the SDO **[B]** |
| FR-STD-08 | S | "Where no exact equivalent exists, say so" — an explicit `no_known_equivalent` state, as praised in the market research **[V]** |
| FR-STD-09 | C | Superseded-edition history chain |

### 3.4 Technical properties & material data — `FR-PROP`

| ID | Pri | Requirement |
|---|---|---|
| FR-PROP-01 | M | Property dictionary (name, symbol, SI unit, category: mechanical / physical / thermal / electrical / corrosion / fabrication) |
| FR-PROP-02 | M | Property values stored with the **full traceability column set** of `DATABASE_PLAN.md` §4.3 **[B]** |
| FR-PROP-03 | M | Unknown values are `NULL` with status `pending_verification` — never zero, never a guess, never an em-dash standing in for data **[B]** |
| FR-PROP-04 | M | Chemical composition per element with min / max / typical, each nullable and individually sourced |
| FR-PROP-05 | M | Values may be qualified by **section size / thickness range** (properties legitimately differ by product size) and **test direction** (longitudinal / transverse) |
| FR-PROP-06 | M | Verification workflow: `pending_verification` → `verified` (by a Technical Verifier) or `rejected`; `superseded` on revision. All transitions audited **[B]** |
| FR-PROP-07 | S | Bulk import from CSV with mandatory source assignment; import is rejected if `source_id` is missing |
| FR-PROP-08 | S | Data-completeness dashboard: % verified per grade, per property, per source |
| FR-PROP-09 | C | Unit conversion at display time (MPa ↔ ksi, °C ↔ °F, mm ↔ in), canonical storage in SI **[R]** |
| FR-PROP-10 | W | User-submitted property data |

### 3.5 Industry / application pages — `FR-IND`

| ID | Pri | Requirement |
|---|---|---|
| FR-IND-01 | M | Industry pages seeded with the 8 industries in §4.4 **[V]** |
| FR-IND-02 | M | Industry ↔ grade and industry ↔ product-form relationships, each with a rationale field and a source where a technical claim is made |
| FR-IND-03 | M | Medical industry content carries the prototype's own qualifier: *"Subject to applicable medical requirements"* **[V]** |
| FR-IND-04 | S | **Service-environment selector** — filter by operating condition (seawater/chloride, acids, elevated temperature, strength-to-weight, sour service, food/pharma) rather than by industry name. Strongly recommended by the market research **[V]**. Each mapping must be sourced; this is technical guidance, not marketing |
| FR-IND-05 | C | Application case notes (generic, non-customer-identifying) |
| FR-IND-06 | W | Named customer references or project galleries (cannot be substantiated) |

### 3.6 Technical documents library — `FR-DOC`

| ID | Pri | Requirement |
|---|---|---|
| FR-DOC-01 | M | Document records with: title, type (datasheet / guide / comparison / form), language, version, publication date, owner, linked grades/products/standards |
| FR-DOC-02 | M | **Copyright gate.** Every document carries a `copyright_status` and `redistribution_allowed` flag. Documents marked not-redistributable are never served publicly **[B]** |
| FR-DOC-03 | M | Only BEHINTECK-authored documents, or documents with recorded written permission, are publicly downloadable |
| FR-DOC-04 | S | Optional lead-gated download (email) for selected documents, GDPR-compliant |
| FR-DOC-05 | S | Private/internal document area for licensed standards used in verification — access-controlled, never public, never indexed **[B]** |
| FR-DOC-06 | C | Document versioning with supersession |
| FR-DOC-07 | W | Hosting or redistributing purchased standards (ASTM/EN/ISO PDFs) in any public form |

### 3.7 Multi-item RFQ — `FR-RFQ`

| ID | Pri | Requirement |
|---|---|---|
| FR-RFQ-01 | M | Multi-line RFQ with the exact fields in `PROJECT_CONTEXT.md` §4.5 **[V]** |
| FR-RFQ-02 | M | Add/remove line items dynamically; each line = product form + grade + dimensions + quantity/unit **[V]** |
| FR-RFQ-03 | M | "Add to RFQ" from a product, grade or standard page, accumulating lines across the session (RFQ cart) |
| FR-RFQ-04 | M | Persist submissions to the database; send acknowledgement to the requester and notification to the sales mailbox (Q15 **[?]**) |
| FR-RFQ-05 | M | Status workflow: `draft` → `submitted` → `acknowledged` → `under_review` → `clarification_requested` → `quoted` → `won` / `lost` / `closed`, with full audit trail |
| FR-RFQ-06 | M | Spam protection: nonce, honeypot, rate limiting, timing check; CAPTCHA only if abuse appears |
| FR-RFQ-07 | M | Human-readable reference number (e.g. `RFQ-2026-000134`) shown on submit and in all correspondence |
| FR-RFQ-08 | S | File attachments (drawings, spec sheets) — type allowlist, size cap, private non-web-accessible storage, scanned (Q14 **[?]**) |
| FR-RFQ-09 | S | Bulk line import from CSV/XLSX, as recommended by the research **[V]** |
| FR-RFQ-10 | S | Weight calculator (form + grade density + dimensions) that writes an estimated mass onto an RFQ line. Density must itself be a sourced property; if density is unverified, the calculator must say so **[V]** |
| FR-RFQ-11 | M | GDPR: explicit consent text, privacy-policy link, defined retention (Q17 **[?]**), export/erasure support |
| FR-RFQ-12 | C | Requester account area to view past RFQs |
| FR-RFQ-13 | W | Automated pricing or instant quotes |

### 3.8 Administrative dashboard — `FR-ADM`

| ID | Pri | Requirement |
|---|---|---|
| FR-ADM-01 | M | RFQ inbox: list, filter, search, open, change status, record internal notes |
| FR-ADM-02 | M | **Verification queue**: all `pending_verification` records, oldest first, with one-click open-to-verify |
| FR-ADM-03 | M | Source register management (CRUD) with licence/permission status |
| FR-ADM-04 | M | Data-quality dashboard: counts by verification status, grades with no sourced properties, sources nearing review, standards with unconfirmed editions |
| FR-ADM-05 | S | Import/export tooling with dry-run and validation report |
| FR-ADM-06 | S | Audit log viewer (who changed which value, when, from what to what) |
| FR-ADM-07 | S | Translation-completeness view (which records lack `fa-IR` or `en`) |
| FR-ADM-08 | C | Scheduled "standards edition review" reminders |

### 3.9 Advanced technical search — `FR-SRCH`

| ID | Pri | Requirement |
|---|---|---|
| FR-SRCH-01 | M | Unified search across grades, products, standards, industries and documents |
| FR-SRCH-02 | M | Faceted filtering: grade, UNS, alloy type, product form, standard, SDO, industry, service environment, verification status |
| FR-SRCH-03 | M | Designation-tolerant matching: `Gr5`, `Grade 5`, `Ti-6Al-4V`, `Ti6Al4V`, `R56400`, `گرید ۵` all resolve to Grade 5 |
| FR-SRCH-04 | M | Persian search must handle Arabic/Persian character variants (`ي`/`ی`, `ك`/`ک`), ZWNJ, and Persian/Arabic-Indic digits |
| FR-SRCH-05 | S | Numeric range queries where sourced data exists (e.g. tensile ≥ 860 MPa) — results must state the context constraints |
| FR-SRCH-06 | S | Search-result ordering prefers verified records over pending ones |
| FR-SRCH-07 | C | Saved searches / alerts |

### 3.10 Multilingual — `FR-I18N`

| ID | Pri | Requirement |
|---|---|---|
| FR-I18N-01 | M | Full Persian (`fa-IR`, RTL) and English (`en`, LTR) support, including admin-authored content **[B]** |
| FR-I18N-02 | M | True RTL layout (mirrored navigation, logical CSS properties), not a transform hack |
| FR-I18N-03 | M | Vazirmatn for Persian, DM Sans/Manrope for Latin, self-hosted **[V]** |
| FR-I18N-04 | M | **Numeric technical data is stored once, language-neutral.** Only labels, descriptions and notes are translated |
| FR-I18N-05 | M | Per-language URLs, `hreflang` pairs, correct `lang`/`dir` attributes, translated slugs |
| FR-I18N-06 | M | Latin digits stored canonically; Persian-Indic digit rendering is a display option only. Technical designations (`Ti-6Al-4V`, `R56400`, `ASTM B348`) are **never** transliterated or digit-converted |
| FR-I18N-07 | S | Mixed-direction safety: Latin designations inside Persian sentences use proper bidi isolation (`<bdi>`) |
| FR-I18N-08 | S | Jalali date display option for Persian UI; ISO-8601 in storage and API |
| FR-I18N-09 | C | Language-aware sitemaps and per-language search indexes |
| FR-I18N-10 | W | Machine translation of technical content **[B]** |

### 3.11 Public REST API — `FR-API`

| ID | Pri | Requirement |
|---|---|---|
| FR-API-01 | M | Namespace `behinteck/v1` on the WordPress REST API **[B]** |
| FR-API-02 | M | Read endpoints for products, grades, standards, industries, documents, search |
| FR-API-03 | M | Every property object in a response includes its traceability block (source, status, context). **No endpoint may return a bare number** |
| FR-API-04 | M | Write endpoint for RFQ submission, rate-limited and nonce-protected |
| FR-API-05 | M | No endpoint exposes supplier records, RFQ contents, internal documents or personal data |
| FR-API-06 | S | `?lang=` parameter and `Content-Language` response header |
| FR-API-07 | S | ETag / `Cache-Control` for cacheable reads; cursor pagination |
| FR-API-08 | C | OpenAPI description published for integrators |

### 3.12 Future expansion — `FR-EXP`

| ID | Pri | Requirement |
|---|---|---|
| FR-EXP-01 | M | Schema is **metal-agnostic**: a `material_family` dimension exists from v1 so adding nickel alloys, stainless, zirconium etc. is data entry, not migration **[B]** |
| FR-EXP-02 | S | Supplier & CRM data model designed now, implemented later, **internal only** (Q13 **[?]**) |
| FR-EXP-03 | C | Supplier capability matrix (family × form × grade) to support internal sourcing decisions |
| FR-EXP-04 | W | Any public display of supplier identity, availability or capability |

---

## 4. Non-functional requirements

### 4.1 Performance — `NFR-PERF`

| ID | Requirement |
|---|---|
| NFR-PERF-01 | Catalog and grade pages: LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on throttled 4G |
| NFR-PERF-02 | Faceted search responds < 500 ms p95 for a 10k-row property table |
| NFR-PERF-03 | Full-page caching for anonymous traffic; object cache (Redis) for query results **[R]** |
| NFR-PERF-04 | No N+1 queries on property-heavy templates; property sets fetched in bounded queries |
| NFR-PERF-05 | Self-hosted fonts, subset per script; images responsive `AVIF`/`WebP` |

### 4.2 Security — `NFR-SEC`

| ID | Requirement |
|---|---|
| NFR-SEC-01 | **No credentials, keys, passwords or DB secrets in Git**, ever **[B]** |
| NFR-SEC-02 | Secrets via environment variables / git-ignored local config; WordPress salts rotated per environment |
| NFR-SEC-03 | All DB access via `$wpdb->prepare()` or an equivalent parameterised layer; zero string-concatenated SQL |
| NFR-SEC-04 | Output escaping on every template boundary; capability + nonce checks on every write |
| NFR-SEC-05 | HTTPS enforced; HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` |
| NFR-SEC-06 | RFQ attachments stored outside the web root with non-guessable names and a type allowlist |
| NFR-SEC-07 | Admin area: strong password policy, 2FA for privileged roles, login rate limiting, no default `admin` user |
| NFR-SEC-08 | Dependency and WordPress core/plugin updates tracked; automated vulnerability scanning in CI |
| NFR-SEC-09 | Principle of least privilege for the DB user; separate read-only user for reporting |

### 4.3 Privacy & compliance — `NFR-PRIV`

| ID | Requirement |
|---|---|
| NFR-PRIV-01 | **GDPR applies** (owner account registered in France). Documented lawful basis for RFQ data and for any supplier data import |
| NFR-PRIV-02 | Privacy policy, cookie/consent handling, data-subject export and erasure |
| NFR-PRIV-03 | Defined retention for RFQ personal data (Q17 **[?]**); anonymise rather than hard-delete where audit integrity is needed |
| NFR-PRIV-04 | Supplier contact dataset (108 + 53 records) is **internal only**, access-controlled, never public, never indexed |
| NFR-PRIV-05 | Analytics must be privacy-preserving and consent-aware **[R]** |

### 4.4 Data integrity — `NFR-DATA`

| ID | Requirement |
|---|---|
| NFR-DATA-01 | **InnoDB with enforced foreign keys** on all custom tables **[B]** |
| NFR-DATA-02 | `utf8mb4` character set throughout (required for Persian + technical symbols) |
| NFR-DATA-03 | A property value row **cannot be inserted without `source_id`** — enforced by `NOT NULL` + FK, not by application code alone |
| NFR-DATA-04 | Verification status transitions are append-only audited with actor and timestamp |
| NFR-DATA-05 | Numeric values stored as `DECIMAL`, never `FLOAT`, to avoid representation drift |
| NFR-DATA-06 | Automated nightly backups with tested restore; backups encrypted at rest |

### 4.5 Maintainability — `NFR-MAINT`

| ID | Requirement |
|---|---|
| NFR-MAINT-01 | All domain logic lives in `behinteck-core`; the theme contains presentation only. Deactivating the theme must not lose data |
| NFR-MAINT-02 | PSR-4 autoloading, namespaced classes, WordPress Coding Standards enforced by PHPCS in CI |
| NFR-MAINT-03 | PHPStan level ≥ 6 on the plugin |
| NFR-MAINT-04 | Versioned, idempotent, reviewable SQL migrations — never ad-hoc schema edits |
| NFR-MAINT-05 | Unit tests for domain logic; integration tests for REST endpoints and the RFQ flow |
| NFR-MAINT-06 | No business logic in `functions.php` |

### 4.6 SEO & content — `NFR-SEO`

| ID | Requirement |
|---|---|
| NFR-SEO-01 | Per-grade and per-standard landing pages with clean, translated slugs (the grade-level SEO pattern identified in the research **[V]**) |
| NFR-SEO-02 | Structured data where honestly applicable (`Organization`, `BreadcrumbList`, `FAQPage`, `TechArticle`). **No `Product`/`Offer` markup** — we publish no prices or availability |
| NFR-SEO-03 | Correct `hreflang` pairs; no duplicate content across languages |
| NFR-SEO-04 | XML sitemaps per language; canonical URLs |
| NFR-SEO-05 | Technical disclaimers must be crawlable text, not injected by JavaScript |

### 4.7 Accessibility — `NFR-A11Y`

| ID | Requirement |
|---|---|
| NFR-A11Y-01 | WCAG 2.2 AA, validated in both LTR and RTL **[R]** |
| NFR-A11Y-02 | Keyboard-operable RFQ modal with focus trap and restore; `Esc` to close |
| NFR-A11Y-03 | Data tables use proper `<th>`, `scope`, captions and are horizontally scrollable with visible affordance on mobile |
| NFR-A11Y-04 | Contrast verified against the §4.6 palette — `--silver #aeb8c2` and `--accent #b6d0df` **fail AA on white for body text** and must be restricted to large text, borders or decoration |
| NFR-A11Y-05 | Verification-status badges convey state through text, not colour alone |

### 4.8 Browser & device support — `NFR-COMP`

| ID | Requirement |
|---|---|
| NFR-COMP-01 | Last 2 versions of Chrome, Edge, Firefox, Safari; iOS Safari and Android Chrome |
| NFR-COMP-02 | Mobile-first; catalog and RFQ fully usable at 360 px width |
| NFR-COMP-03 | Core content readable without JavaScript; RFQ may require JS but must degrade to a documented contact route |

---

## 5. Constraints

| ID | Constraint | Origin |
|---|---|---|
| CON-01 | WordPress, PHP 8.2+, MySQL 8.0+, InnoDB | **[B]** |
| CON-02 | Custom plugin named `behinteck-core` | **[B]** |
| CON-03 | Custom theme or child theme | **[B]** |
| CON-04 | WordPress REST API as the data interface | **[B]** |
| CON-05 | Persian RTL and English LTR both first-class | **[B]** |
| CON-06 | No direct commits to `main`; no merge without owner approval | **[B]** |
| CON-07 | Copyrighted standards must not be reproduced | **[B]** + law |
| CON-08 | No fabricated values, certifications, relationships, inventory or credentials | **[B]** |
| CON-09 | Company identity and contact details unusable until authorized | **[V]** prototype notice |
| CON-10 | GDPR applies | Owner account jurisdiction (FR) |
| CON-11 | Hosting region, domain and email infrastructure undecided | **[?]** Q5, Q6 |

---

## 6. Requirements traceability

| Brief requirement | Covered by |
|---|---|
| Dynamic product catalog | FR-CAT-01…08 |
| Titanium grades and UNS database | FR-GRD-01…09 |
| ASTM/AMS/ASME/EN/DIN/ISO/GB-T standards reference | FR-STD-01…09 |
| Technical properties and material data | FR-PROP-01…10 |
| Product and grade relationships | FR-CAT-06, FR-GRD-03/07, FR-STD-04 |
| Industry/application pages | FR-IND-01…06 |
| Technical documents library | FR-DOC-01…07 |
| Multi-item RFQ system | FR-RFQ-01…13 |
| Administrative dashboard | FR-ADM-01…08 |
| Advanced technical search | FR-SRCH-01…07 |
| Future expansion to other specialty metals | FR-EXP-01…04 |
| Persian RTL / English LTR | FR-I18N-01…10 |
| WordPress REST API | FR-API-01…08 |
| Traceable technical data (Task 4) | FR-PROP-02/03/06, NFR-DATA-03/04, `TECHNICAL_DATA_POLICY.md` |
| No fabrication / no copyright breach | CON-07/08, FR-STD-07, FR-DOC-02/03, policy doc |
| Git workflow & no secrets | CON-06, NFR-SEC-01/02, `.gitignore` |

---

## 7. Out of scope for v1

See `PROJECT_CONTEXT.md` §6 for the reasoned exclusion list: live inventory, shipment
tickers, project galleries, public pricing, public supplier directory, reproduced
standard tables, unverified certification badges, e-commerce/payments, and unapproved
company contact details.
