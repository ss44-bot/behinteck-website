# DEVELOPMENT ROADMAP — BEHINTECK

**Version:** 0.1 · **Date:** 2026-12-01 · **Status:** Proposal — awaiting owner approval
**Requirements:** [`PROJECT_REQUIREMENTS.md`](PROJECT_REQUIREMENTS.md) ·
**Architecture:** [`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md)

> **No implementation has started and none is authorised.** Phase 1 begins only on the
> owner's explicit written approval.

Durations are **working-week estimates for one experienced full-stack WordPress
engineer**, excluding content production and translation. They are estimates, not
commitments, and assume the decision gates are cleared on time.

---

## 0. Critical path

Two items, both owner-side, gate the project's credibility more than any engineering task:

| Gate | Item | Without it |
|---|---|---|
| **A** | Licensed standards (Q8) | Nothing can ever leave `pending_verification` |
| **B** | A named Technical Verifier (Q7) | No one is authorised to verify anything |

Engineering can proceed through Phase 3 without them. **Public launch cannot.** Start
procuring both now, in parallel with Phase 1.

```
Phase 0  Discovery ........................ ✅ COMPLETE (this session)
             │  ◀── DECISION GATE 1: approval + Q1–Q8
Phase 1  Foundation ....................... 2 wks
Phase 2  Data core ........................ 3 wks
Phase 3  Public frontend .................. 4 wks   ──▶ internal preview
Phase 4  RFQ + admin ...................... 3 wks
             │  ◀── DECISION GATE 2: gates A & B cleared, content ready
Phase 5  Hardening + launch ............... 3 wks   ──▶ LAUNCH
Phase 6  Supplier/CRM (internal) .......... 3 wks   (conditional on Q13)
Phase 7  Expansion ........................ ongoing
```
**Phases 1–5: ~15 working weeks of engineering**, plus content and translation effort
that runs in parallel from Phase 2 onward.

---

## Phase 0 — Discovery & documentation ✅ COMPLETE

**This session.** Delivered:

- GitHub repository inspected; working branch created; `.gitignore` added.
- Dropbox fully inventoried read-only (~105 files, 5 top-level folders).
- `BEHINTECK_PROJECT` found **empty**; real sources located in 4 sibling folders.
- Eight documentation files written.
- 20 open questions raised; 10 missing source categories identified.

**Exit criteria:** owner reviews the documentation and answers Q1–Q8. ✅ *pending owner*

---

## 🚦 DECISION GATE 1 — required before Phase 1

| Need | Question |
|---|---|
| Written approval to begin implementation | — |
| Canonical source location | Q1 |
| ROLLICO ↔ BEHINTECK relationship | Q2 |
| Design system choice | Q3 |
| Legal entity authorization + contact details | Q4 |
| Hosting target and region | Q5 |
| Domain and URL strategy | Q6 |
| Named Technical Verifier | Q7 |
| Standards licensing position | Q8 |

Q1–Q3 and Q5–Q6 are needed **at** the gate. Q4, Q7 and Q8 can be in progress, but must
land before Phase 5.

---

## Phase 1 — Foundation · 2 weeks

Establish an environment and a plugin skeleton that enforce the project's rules from the
first commit.

### 1.1 Environment
- Local WordPress (PHP 8.2, MySQL 8.0, InnoDB, `utf8mb4`) via Docker.
- Staging environment matching production.
- **Secrets by environment variable only.** `wp-config.php` reads from the environment;
  a git-ignored `wp-config-local.php` is used locally.
- WP-CLI, Composer, Node LTS for asset build.

### 1.2 `behinteck-core` skeleton
- PSR-4 (`Behinteck\Core\`), namespaced, autoloaded.
- Plugin bootstrap with PHP/WP version guards.
- Migration runner + `bt_migrations` table.
- Capability registration and the six project roles.
- Logger, cache abstraction, DB wrapper enforcing `$wpdb->prepare()`.

### 1.3 Theme skeleton
- Custom theme per Q10; CSS custom properties seeded with the prototype's 8 design
  tokens; **logical CSS properties from line one** so RTL is free.
- Self-hosted Vazirmatn + DM Sans/Manrope, subset.

### 1.4 CI
- GitHub Actions: PHPCS (WordPress Coding Standards), PHPStan ≥ 6, PHPUnit, secret
  scanning, and the **policy guard** checks from
  [`TECHNICAL_DATA_POLICY.md`](TECHNICAL_DATA_POLICY.md) §10.2.
- Branch protection on `main`; PR template referencing the policy.

**Deliverable:** an installable plugin that creates no tables yet, with green CI.
**Exit:** CI passes; staging reachable; no secret in Git history.

---

## Phase 2 — Data core · 3 weeks

The heart of the project. Build the traceability model before anything that displays it.

### 2.1 Migrations
All tables from [`DATABASE_PLAN.md`](DATABASE_PLAN.md), in dependency order:
reference → `bt_sources` → grades/standards/products → **`bt_grade_properties`** →
relations → i18n → search index.

Foreign keys, `CHECK` constraints and composite uniques applied by explicit
`ALTER TABLE` (not `dbDelta`).

### 2.2 Domain + repositories
One repository per aggregate. The `PropertyValue` repository **has no method that can
persist a value without a `source_id`** — the restriction exists in code as well as in
the schema.

### 2.3 Verification workflow
Status machine, `bt_verification_log` append-only writer, self-verification block,
capability enforcement.

### 2.4 Seeding
Designations and structure only (`DATABASE_PLAN.md` §9): 9 products, 9 grades,
8 standards, 8 industries, ~25 units, ~30 properties, ~6 conditions, plus `bt_sources`
rows for SRC-001 and SRC-002.

The three tensile figures from SRC-002 are loaded with every context column `NULL` and
status `pending_verification` — the first real test that the model behaves honestly.

### 2.5 Admin: sources + verification queue
The two screens that make the data model operable, built before any public page.

**Deliverable:** a working, auditable data core.
**Exit:** it is *impossible* to insert a property value without a source — proven by a
failing-insert test; seed data loads; audit log records every transition.

---

## Phase 3 — Public frontend · 4 weeks

### 3.1 CPTs, taxonomies, routing (incl. translated slugs)
### 3.2 Templates
Home, product index + detail, grade index + detail, standards index + detail, industry
index + detail, technical resources, about. Faithful to the prototype's structure and
palette.
### 3.3 Property rendering component
The single reusable component that renders a property with value, unit, `value_type`,
context, source, status badge and disclaimer. **No template is allowed to render a bare
number.**
### 3.4 Multilingual
Polylang Pro (Q9) wiring, `*_i18n` bridge, `hreflang`, per-language sitemaps, `<bdi>`
isolation, digit and ZWNJ handling.
### 3.5 Search
`bt_search_index` population, normalisation (`ي→ی`, `ك→ک`, ZWNJ, digit folding),
facets, designation-tolerant matching (`Gr5` = `Grade 5` = `Ti-6Al-4V` = `R56400`).
### 3.6 REST API
Read endpoints with the canonical property representation
([`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md) §6.2), caching, pagination.
### 3.7 Accessibility pass
WCAG 2.2 AA in both directions. **Includes fixing the palette contrast issue**:
`--silver #aeb8c2` and `--accent #b6d0df` fail AA for body text on white and must be
restricted to large text, borders or decoration (NFR-A11Y-04).

**Deliverable:** browsable bilingual site on staging, password-protected.
**Exit:** both languages navigable; Lighthouse ≥ 90 performance/a11y/SEO; no page
displays a number without its traceability block.

---

## Phase 4 — RFQ & administration · 3 weeks

### 4.1 RFQ frontend
Cart accumulating lines across pages; modal matching the prototype's field set;
dynamic add/remove lines; client + server validation; bilingual.

### 4.2 RFQ backend
`POST /rfq`, transactional insert, reference generation (`RFQ-YYYY-NNNNNN`), state
machine, `bt_rfq_events` audit, queued email (acknowledgement + sales notification),
GDPR consent capture with text hash.

### 4.3 Spam & abuse
Nonce, honeypot, timing check, per-IP and per-email rate limits, payload caps.

### 4.4 Attachments (Q14)
Allowlist, size cap, randomised names, storage outside the web root, authenticated
proxy delivery.

### 4.5 Admin completion
RFQ inbox, data-quality dashboard, import tooling with dry-run and **mandatory source
selection**, audit log viewer, translation-status screen.

### 4.6 Weight calculator (FR-RFQ-10)
Only operates on grades with a sourced density value; where density is unverified, the
result is labelled as such. A calculator that silently uses a guessed density would be a
policy breach.

**Deliverable:** end-to-end RFQ.
**Exit:** submission → stored → referenced → emailed → status-transitioned, with full
audit trail and a passing integration test.

---

## 🚦 DECISION GATE 2 — required before launch

| Need | Reference |
|---|---|
| Gate A cleared — licensed standards available | Q8 |
| Gate B cleared — Technical Verifier appointed and active | Q7 |
| Legal entity authorized; contact details confirmed | Q4 |
| Privacy policy & terms drafted and legally reviewed | N-10 |
| Persian technical content written by a human translator | Q16 |
| Sales mailbox and SMTP configured and tested | Q15 |
| Owner sign-off that **every published value** is correctly sourced and statused | Policy §10.3 |

---

## Phase 5 — Hardening & launch · 3 weeks

- **Security:** headers (CSP, HSTS, etc.), 2FA for privileged roles, login rate
  limiting, least-privilege DB user, dependency audit, penetration smoke test.
- **Performance:** full-page cache, Redis object cache, image pipeline, font subsetting,
  query-plan review against real data, Core Web Vitals validation on 4G.
- **Reliability:** nightly encrypted backups, **restore rehearsal**, uptime monitoring,
  error tracking, `/health` endpoint.
- **SEO:** canonicals, `hreflang` validation, per-language sitemaps, honest structured
  data (`Organization`, `BreadcrumbList`, `TechArticle` — **no `Product`/`Offer`**),
  robots rules excluding internal areas.
- **Compliance:** cookie/consent, data-subject export and erasure, retention job
  implemented, supplier data confirmed absent from all public surfaces.
- **Final policy audit:** every published value re-checked for source and status; the
  forbidden-term scan run against production content.
- **Launch:** DNS/TLS, go-live checklist, 48-hour watch, rollback plan.

**Exit:** public launch.

---

## Phase 6 — Supplier & CRM (internal) · 3 weeks · conditional on Q13

Only after a documented GDPR lawful basis exists.

- `bt_suppliers`, `bt_supplier_contacts`, `bt_supplier_capabilities`.
- Import SRC-005 (108 records) and SRC-006 (53 records) with per-record source and
  `last_verified_at`.
- Internal-only admin UI; capability-gated; `noindex`; **no REST route**; excluded from
  the search index and sitemaps.
- RFQ → candidate supplier matching, internal quote tracking.
- Automated check asserting zero supplier fields appear in any public response.

---

## Phase 7 — Expansion · ongoing

| Track | Content |
|---|---|
| **Data depth** | Grow verified coverage grade by grade; add AMS/ASME/EN/DIN/ISO/GB-T editions; publish a public verification-coverage statistic |
| **Features** | Grade comparison, service-environment selector, document library growth, saved searches, Excel RFQ import |
| **Second metal family** | Nickel alloys or stainless — **data entry and content, no schema migration** (the `material_family` dimension exists from v1) |
| **Content/SEO** | Per-grade landing pages, technical guides, Persian-first articles |
| **Integrations** | OpenAPI publication, ERP/CRM connectors if required |

---

## Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | **Standards copyright infringement** | Medium | **Severe** (legal + reputational) | Policy §5; designation/scope only; CI schema guard; licensed copies internal-only; fail-closed download handler |
| R-02 | **No technical data to publish** — only 3 values held, all Tier 3 | **High** | **Severe** | Gates A & B on the critical path; honest "pending verification" UI; launch with depth in *structure* rather than fake depth in numbers |
| R-03 | No Technical Verifier appointed (Q7) | Medium | High | Nothing can be verified; escalate at Gate 1, hard-block at Gate 2 |
| R-04 | GDPR breach via supplier data (PII, FR jurisdiction) | Medium | High | Internal-only classification; no public route; lawful basis before import; automated public-surface test |
| R-05 | Legal identity never authorized (Q4) | Medium | High | Launch without company identity blocks About/Contact — treat as a launch blocker, not a cosmetic gap |
| R-06 | Hosting/sanctions/email deliverability for the Iranian market (Q5) | Medium | High | Decide region early; use a reputable transactional-email provider; test deliverability to Iranian corporate domains; avoid blocked CDNs |
| R-07 | Persian technical translation quality | Medium | Medium | Human technical translator (Q16); machine translation explicitly forbidden |
| R-08 | RTL/bidi defects corrupting technical designations | Medium | Medium | `<bdi>` isolation mandatory; logical CSS; RTL in the a11y test matrix |
| R-09 | Scope creep toward e-commerce / pricing / stock | Medium | High | Documented exclusions (`PROJECT_CONTEXT.md` §6); schema has no stock or price column |
| R-10 | Prototype treated as production code | Low | Medium | Documented as a prototype; its JS language toggle is explicitly replaced |
| R-11 | Brand ambiguity ROLLICO vs BEHINTECK (Q2/Q3) | Medium | Medium | Blocked at Gate 1; do not mix design systems |
| R-12 | Data entry bypassing sourcing discipline | Medium | High | Enforced at DB level (`NOT NULL` FK), in repositories, and in CI |
| R-13 | Multilingual plugin lock-in | Low | Medium | `src/I18n/` abstraction keeps Polylang/WPML swappable |
| R-14 | Over-engineering the schema for a small dataset | Low | Medium | Accepted: correctness is the product; the schema is the differentiator |
| R-15 | Single-engineer bus factor | Medium | Medium | Documentation-first approach; versioned migrations; no undocumented decisions |

---

## Infrastructure requirements

### Production (minimum)

| Component | Requirement |
|---|---|
| PHP | **8.2+** · extensions: `mysqli`/`pdo_mysql`, `mbstring`, `intl`, `json`, `curl`, `gd` or `imagick`, `zip`, `opcache` |
| PHP limits | `memory_limit` ≥ 256M, `max_execution_time` ≥ 120s (admin/import), `upload_max_filesize` ≥ 32M |
| MySQL | **8.0+** · InnoDB · `utf8mb4` · FK and `CHECK` support · ≥ 2 GB buffer pool |
| Web server | Nginx or Apache with HTTP/2, gzip/brotli |
| TLS | Valid certificate, auto-renewal, HSTS |
| Object cache | **Redis** (strongly recommended) |
| Mail | Transactional SMTP with SPF, DKIM, DMARC — **deliverability to Iranian corporate domains must be tested** |
| Storage | ≥ 20 GB; private area **outside the web root** for RFQ attachments and licensed standards |
| Backups | Nightly encrypted logical backup + binlog PITR; **quarterly restore rehearsal** |
| Monitoring | Uptime, error tracking, `/health` endpoint, weekly data-quality report |
| WAF / rate limiting | At the edge, with special attention to the RFQ endpoint |

### Environments

Three: **local** (Docker) → **staging** (production parity, password-protected,
`noindex`) → **production**. Migrations run forward-only in that order; the production
database is never edited by hand.

### Open infrastructure decisions

Q5 hosting region (materially affects latency to Iranian users, sanctions exposure,
CDN availability and email deliverability) · Q6 domain strategy · Q15 sales mailbox and
SMTP provider.

---

## Definition of done

**Per task:** code reviewed · WPCS + PHPStan clean · tests written · no secrets · docs
updated · **policy compliance confirmed**.

**Per phase:** exit criteria met · demonstrated on staging · owner informed · risk
register reviewed.

**For launch:** both decision gates cleared · every published value sourced and
correctly statused · bilingual parity · WCAG 2.2 AA · Core Web Vitals green · backups
rehearsed · GDPR controls live · **owner's written approval to go live**.
