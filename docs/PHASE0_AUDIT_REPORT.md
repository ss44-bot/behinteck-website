# PHASE 0 — FACTUAL AUDIT REPORT

**Project:** BEHINTECK — Titanium Intelligence Platform
**Audit date:** 2026-12-02 (UTC)
**Auditor:** Lead Software Architect (agent session)
**Branch:** `arena/4ce8aced-behinteck-website`
**Base commit:** `a340da1d754e8db7bca8ae9d167c3bf96595a2d2` (`main`)
**Working tree:** clean — no uncommitted changes

> Every statement below is tagged **[V]** verified directly in this environment,
> **[D]** taken from repository documentation, or **[?]** unknown/unverified.
> This report deliberately contradicts several assumptions in the master execution
> prompt where the environment does not support them.

---

## 1. Repository state — [V]

| Fact | Evidence |
|---|---|
| Tracked files | 9 — `README.md`, `PROJECT_CONTEXT.md`, `.gitignore`, 6 files under `docs/` |
| Application code | **None.** No `.php`, `.js`, `.sql`, `.db`, `package.json`, `composer.json`, `wp-content/`, theme or plugin exists anywhere in the tree. |
| Commits | 2 total: `c334df2` (initial) and `a340da1` (merge of PR #1, the docs branch) |
| Branches | `main`, `arena/4ce8aced-behinteck-website` (current), `origin/main` |
| Open PRs | PR #1 was the docs delivery; no application PR exists |
| Unfinished work in tree | None in code. Unfinished work exists only as **plans** (see §8) |

The repository is a **documentation-only Phase 0 deliverable**. `README.md` states this
explicitly: *"No application code, no theme, no plugin and no database tables exist yet."*

## 2. Runtime & tooling — [V]

| Capability | Status | Detail |
|---|---|---|
| PHP 8.2 / pdo_sqlite | ❌ **NOT PRESENT** | `php`, `php8.2` binaries absent; `/usr/lib/php`, `/etc/php` empty |
| MySQL / MariaDB server | ❌ **NOT PRESENT** | no `mysql`, `mysqld`, `maria*` binaries |
| SQLite CLI | ❌ absent | but SQLite **library 3.40.1** is available to Python |
| Node.js | ✅ v22.22.3 | includes built-in **`node:sqlite`** (experimental) — verified working |
| npm | ✅ 10.9.8 | registry reachable |
| Python 3.11 | ✅ | `sqlite3` module 3.40.1 working |
| apt / sudo | ⚠ present but **network-blocked** | `sudo -n apt-get update` fails: `deb.debian.org` unreachable. Package installation is not possible in this sandbox. |
| Outbound network | ⚠ restricted | Only GitHub, npm, PyPI, pythonhosted reachable. Direct `curl` to `rwinfu.github.io` fails (TLS); the Arena `fetch_page` tool **does** reach it. |
| Browser / preview | ✅ Arena `start_process` + live preview proxy |
| Dropbox connector | ✅ enabled this session | root listing matches PROJECT_CONTEXT §3 exactly |
| GitHub CLI `gh` | ✅ installed, pre-authenticated |

**Consequence:** the master prompt's assumption of "PHP 8.2, PHP-WASM, SQLite/pdo_sqlite
and a 17-table relational schema" describes a **different/previous environment**. None of
it exists here. The planned WordPress + MySQL stack in `README.md` is a *target*, not a
current capability, and cannot be provisioned via apt in this sandbox.

## 3. Database — [V]

**There is no database.** No `.sqlite`/`.db` file, no server, no `bt_*` tables, no
record counts. `docs/DATABASE_PLAN.md` is a 866-line **design document** containing
`CREATE TABLE` statements for ~30 tables — it has never been executed.

Documented target schema (design only) [D]:

| Group | Tables |
|---|---|
| Reference | `bt_material_families`, `bt_units`, `bt_properties`, `bt_product_forms`, `bt_conditions`, `bt_elements` |
| Traceability | `bt_sources`, `bt_verification_log` |
| Catalog | `bt_products`, `bt_product_dimensions`, `bt_product_grades` |
| Grades | `bt_grades`, `bt_grade_aliases`, `bt_grade_relations` |
| Standards | `bt_standards`, `bt_standard_editions`, `bt_standard_grades`, `bt_standard_products` |
| Technical data | `bt_grade_properties`, `bt_composition` |
| Industries | `bt_industries`, `bt_industry_grades`, `bt_industry_products` |
| Documents | `bt_documents`, `bt_document_relations` |
| RFQ | `bt_rfq`, `bt_rfq_items`, `bt_rfq_events`, `bt_rfq_attachments` |
| i18n / search | `bt_i18n_strings`, `bt_search_index` |
| Suppliers (Phase 5) | `bt_suppliers`, `bt_supplier_contacts`, `bt_supplier_capabilities` |

Seed plan: identifiers only (9 grades, 9 product forms, 8 ASTM standards, 8 industries);
the **only** numeric values permitted at seed time are the three owner-supplied tensile
figures (Gr.2 ≥400 MPa, Gr.5 895–1000 MPa, Gr.23 860–965 MPa) at
`verification_status = pending_verification`.

## 4. Existing frontend/backend functionality — [V]

**None.** There is no running application, no preview URL, no backend endpoint, no
authentication, no admin panel. The only existing "frontend" is the third-party
Freewheel reference site and a Dropbox HTML prototype (not in this repo).

### Preview / runtime URLs

- None currently served. Arena preview will be available once a server is started via
  `start_process` (binds `0.0.0.0`, proxied at `https://{port}-{sandboxId}.e2b.app`).

## 5. Design reference study — Freewheel [V via fetch_page]

Fetched `https://rwinfu.github.io/freewheel.ir/` (Next.js static export, Persian RTL,
industrial freewheel/clutch catalogue). Observed transferable **principles** (no assets,
code, or copy reused):

1. **Narrative scrollytelling** — a numbered 01→05 sequence walks the visitor through a
   drive station; an "exploded view" toggle reveals where the component sits.
   → *BEHINTECK adaptation:* a titanium mill-product journey (sponge → ingot → billet →
   bar/plate/tube) as an interactive SVG section diagram, explicitly "illustrative,
   not to scale".
2. **Product-family taxonomy pages** — `/ringspann/` index → per-series pages (`/fb/`),
   each with type, structure, and application variants. → validates our
   `product_forms → products → grades` three-level routing.
3. **Application-first discovery** — "Where does it sit in your line?" cards map
   applications to products. → validates the `industry ↔ grade ↔ product_form`
   relationship tables already designed.
4. **Cutaway/macro imagery with captions** as the visual backbone; every image is
   content-bearing, not decorative.
5. **Sticky numbered progress rail** and restrained typography with generous spacing —
   consistent with our premium-industrial direction.

## 6. Available execution & database tools — [V]

- `bash`, `read_file`, `write_file`, `edit_file` (workspace-rooted)
- `start_process` / `get_process_output` / `stop_process` (long-running servers)
- `web_search`, `fetch_page`, `image_search`, `generate_image` (visual assets)
- `list_connector_tools` / `call_connector_tool` — **Dropbox enabled**
- `git`, `gh` (authenticated)
- Runtimes: **Node 22 (node:sqlite)**, **Python 3.11 (sqlite3)**, npm

## 7. Existing unfinished work & conflicts — [V/D]

| # | Item | Status |
|---|---|---|
| 1 | 3,297 lines of planning docs (requirements, architecture, DB plan, data policy, sources register, roadmap) | Complete as **plans**; no implementation |
| 2 | Decision Gate 1 (`DEVELOPMENT_ROADMAP.md` §Phase 1) lists owner decisions Q1–Q8 as **blocking** | Unanswered in repo |
| 3 | **Stack conflict:** docs mandate WordPress + PHP 8.2 + MySQL; sandbox has neither PHP nor MySQL and cannot install them | ⚠ Must be resolved — see plan §B |
| 4 | Supplier datasets (108 records) in Dropbox | Classified **INTERNAL ONLY / GDPR** — must not be published or exposed via public API |
| 5 | `BEHINTECK_PROJECT` Dropbox folder empty; canonical sources are 4 sibling folders | Open question Q1 |
| 6 | Legal entity, contact details, technical verifier, standards licences | Unapproved — all technical data must remain `pending_verification` |

## 8. Compliance with the master prompt's non-negotiables

- Rule 2 (no main/merge/push/branch changes): **respected** — working only on the
  authorized branch; nothing committed or pushed.
- Rule 3 (approval before migration / dependency install / deployment): **this report is
  the approval gate.** No database has been created and no dependency installed.
- Rule 7 (no hardcoded-array replacement for real DB): the implementation plan uses a
  **real SQLite database file** with prepared statements and a repository layer.
- Rule 8/9 (no fabrication; every claim sourced + verification status + revision): the
  planned schema carries `source_id`, `verification_status`, `revision_date` on every
  technical row, exactly as `docs/DATABASE_PLAN.md` specifies.
- Rule 10 (MySQL portability): schema authored as portable SQL (no SQLite-only types in
  the canonical DDL; MySQL 8 target documented).

---

# IMPLEMENTATION PLAN (proposal — requires approval)

## A. What can proceed without protected operations

Documentation reconciliation, design-token extraction, information-architecture
route map, wireframes, and source-register preparation. Low risk, no DB, no deps.

## B. ⚠ Blocking decision — runtime stack

The documented WordPress/PHP/MySQL stack **cannot run in this environment**. Two honest
options; I recommend **B1**:

- **B1 (recommended): Portable PHP-shaped application on the available runtime.**
  Node.js 22 server (zero external dependencies, `node:sqlite` built in) serving a
  server-rendered bilingual site, with the **canonical schema kept as portable SQL**
  and a MySQL 8 migration path documented. Real relational DB file, prepared
  statements, admin CRUD, RFQ persistence — all testable in the live preview today.
  PHP source can be generated in parallel for the production WordPress target if the
  owner prefers, but it cannot be executed/verified here (violates rule 6).
- **B2: Build WordPress plugin + theme as untestable source only.** Matches the docs
  literally, but nothing can be run or verified in this sandbox — conflicts with the
  master prompt's "do not claim untested implementation".

## C. Phased delivery (small, testable increments)

| Phase | Increment | Verification |
|---|---|---|
| 1 | Canonical schema SQL (portable) + SQLite build + seed identifiers & sources | row counts, FK integrity, schema explorer |
| 2 | Technical dataset: 19 grades, 15 product forms, ASTM/ASME/AMS/ISO/EN standards, composition & properties **with source + verification status per row** | source coverage report, "unavailable" states |
| 3 | Server-rendered bilingual frontend: independent routes for all 21 sections, grade/product/standard/industry detail templates, breadcrumbs, related links | route crawl, RTL/LTR screenshots |
| 4 | Search, combined filters, 2–4 grade comparison, charts from DB, selection assistant, weight calculator | functional tests incl. calculator math |
| 5 | Admin (session auth, roles, CSRF, CRUD, audit log, schema explorer) + RFQ multi-line persistence + upload validation | CRUD/persistence/security tests |
| 6 | Full QA matrix (section 15 of the brief), test report, screenshots, MySQL portability assessment | evidence pack |

## D. Approvals requested before I create anything

1. **Stack choice** B1 or B2 (recommend B1).
2. **Create the SQLite database file** and apply the initial schema migration
   (non-destructive; new file only, e.g. `db/behinteck.sqlite`).
3. **Seed the identifier dataset** (grades/forms/standards/industries/units) plus the
   three owner-supplied tensile values at `pending_verification`.
4. **No dependency installation** is planned under B1 (Node built-ins only) — please
   confirm that constraint is acceptable.
5. Confirm **no public supplier directory** and **no legal identity/contact details**
   (per existing project exclusions) remain in force.

Once approved, I will implement in the increments above and verify each in the live
preview before moving on.