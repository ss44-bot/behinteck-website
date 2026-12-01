# PROJECT_CONTEXT — BEHINTECK

**Version:** 0.1 (Phase 0 — Discovery)
**Date:** 2026-12-01
**Status:** Draft for owner review. Implementation not started, not approved.

This document records **what is actually known** about the BEHINTECK project on
2026-12-01, where each fact came from, and what is still unknown. It is the shared
factual baseline for every other document in `docs/`.

---

## 1. Evidence legend

Every statement in this repository is tagged with one of the following. The tags are
used consistently across all documents.

| Tag | Meaning |
|---|---|
| **[V]** Verified | Taken directly from a file in the owner's Dropbox or the GitHub repository. The source file is named. |
| **[B]** Brief | Stated by the project owner in the project brief (the initialization request). Authoritative as intent, but not yet an engineering decision. |
| **[A]** Assumption | A working assumption made to allow planning to proceed. **Requires owner confirmation.** |
| **[R]** Recommendation | An engineering proposal by the architect. **Requires owner decision.** |
| **[?]** Unknown | Information that is missing and blocks or risks work. Listed in §7. |

> Nothing in this repository may be promoted from **[A]**/**[R]** to **[V]** without a
> named source or a written owner decision.

---

## 2. Connected services — access report

### 2.1 GitHub — accessible ✅

| Item | Value |
|---|---|
| Repository | `ss44-bot/behinteck-website` |
| Remote | `https://github.com/ss44-bot/behinteck-website.git` |
| Default branch | `main` |
| Base commit | `c334df2` — *"Initial commit"* (the only commit) |
| Branches before this session | `main` only |
| Tracked files before this session | `README.md` (19 bytes, content: `# behinteck-website`) |
| Pull requests | none (open or closed) |
| Working branch for this session | `arena/98a47ef7-behinteck-website` |

The repository was effectively empty. No WordPress installation, no theme, no plugin,
no CI configuration, no `.gitignore`, no license file, no issue templates.

### 2.2 Dropbox — accessible ✅ (with one significant finding)

| Item | Value |
|---|---|
| Account | Project owner's personal Dropbox account (identity intentionally not recorded here — see note below) |
| Plan | Basic (individual) · country `FR` · locale `en-GB` |
| Storage | ~116.6 MB used of 2.0 GB |
| Team / shared folders | none — personal namespace only |

> **Why the account holder is not named.** The account holder's name and email address are
> personal data and serve no engineering purpose in this repository.
> [`docs/TECHNICAL_DATA_POLICY.md`](docs/TECHNICAL_DATA_POLICY.md) §8 classifies personal
> data as internal-only, and Git history is permanent. The `country` value is retained
> because it is the fact that establishes GDPR applicability (§5.3). The account identity
> is known to the project owner and is recorded outside version control.

#### ⚠ Finding: `BEHINTECK_PROJECT` exists but is **empty**

The brief directed us to the Dropbox folder `BEHINTECK_PROJECT`. It exists and has a
well-designed 9-folder structure, but a **recursive listing returned zero files**.
Every one of the nine subfolders is empty:

```
/BEHINTECK_PROJECT/
├── 01_Project_Brief/              (empty)
├── 02_Brand_Identity/             (empty)
├── 03_Titanium_Technical_Data/    (empty)
├── 04_Standards/                  (empty)
├── 05_Product_Catalogues/         (empty)
├── 06_Technical_/                 (empty — note the truncated folder name)
├── 07_Company_Documents/          (empty)
├── 08_Images_and_Assets/          (empty)
└── 09_Research_and_References/    (empty)
```

**Consequence:** the folder named in the brief contributed **no source material**.
The project's real inputs were found in four *sibling* folders at the Dropbox root.
See §3. This is recorded as an open item in §7 (the owner may have intended to
populate `BEHINTECK_PROJECT` and should confirm which location is canonical).

No Dropbox file was modified, moved, renamed or deleted. Files were read only.

---

## 3. Source material actually found

Four folders at the Dropbox root contain real project material.

| # | Dropbox folder | Files | Nature | Value to this project |
|---|---|---|---|---|
| 1 | `/BEHINTECK Website` | 1 | HTML design prototype | **Highest** — defines the product |
| 2 | `/Titanium_Alloys_RD_Package_2026` | 7 | Market research, R&D proposal, company DB | High — strategy & commercial context |
| 3 | `/Titanium_Suppliers_Database_108` | 3 | 108-supplier database | High — future supplier module (internal) |
| 4 | `/Titanium` | ~90 | Brand/marketing asset production package | Medium — visual language & brand rules |
| — | `/Dropbox-test.txt` | 1 | 53-byte connectivity test file | None |

Full per-file detail, licence status and usability assessment:
[`docs/DATA_SOURCES_REGISTER.md`](docs/DATA_SOURCES_REGISTER.md).

---

## 4. What BEHINTECK is — verified product definition

The single most valuable artefact is the design prototype
`/BEHINTECK Website/01_BEHINTECK_preview.html` (26.8 KB, last modified
**2026-12-01**, i.e. the same day as this session). It is a self-contained,
bilingual, single-page HTML prototype. It is **not** production code — it is a
navigation and content-model prototype — but it is an explicit, dated statement of the
intended product, and it already encodes the project's data-integrity stance.

### 4.1 Identity **[V]**

| Field | Value |
|---|---|
| Brand | **BEHINTECK** |
| Descriptor | TITANIUM & TITANIUM ALLOYS |
| Tagline | **TITANIUM. SOURCED WITH PRECISION.** |
| Positioning strap | TECHNICAL SOURCING · TITANIUM & ALLOYS |
| Market strap | IRAN · SPECIFICATION-BASED PROCUREMENT |
| Hero headline | *Titanium & Titanium Alloys for Industrial Applications* |
| Legal entity (unconfirmed) | بهین تکنولوژی صدف قشم — prototype states *"Use of legal identity requires authorization"* |
| Contact details | prototype states *"Contact details pending owner approval"* |
| Copyright line | © 2026 BEHINTECK |

### 4.2 Positioning statement **[V]** *(verbatim from the prototype)*

> "BEHINTECK is a specialized B2B sourcing platform for titanium and titanium alloys.
> We focus on technical material information, specification-led procurement and clear
> communication — not unverified inventory or unsupported claims."

Three pillars, verbatim:

1. **Specification-Based Sourcing** — requirements organized by grade, form, dimension and standard.
2. **Technical Material Information** — structured records with explicit source and verification status.
3. **RFQ-First Communication** — multi-line inquiry workflow designed for industrial procurement.

> **Architectural significance:** pillar 2 is a *data-model requirement*, not marketing
> copy. "Explicit source and verification status" is exactly the traceability mandate of
> the brief, and it drives the schema in
> [`docs/DATABASE_PLAN.md`](docs/DATABASE_PLAN.md).

### 4.3 Information architecture **[V]**

Primary navigation: `Home` · `Products` · `Grades & Standards` · `Industries` ·
`Technical Resources` · `About Us` · `FA`/`EN` toggle · `REQUEST A QUOTE`.

Page sections, in order:

| # | Section | Content |
|---|---|---|
| 01 | Product Catalog | "Source by product form" — 9 product-form cards, each opening the RFQ |
| 02 | Grade Database | "Titanium grades, clearly defined" — searchable grade list by UNS |
| 03 | Reference Data | "Standards & scope" — standards table with review status |
| 04 | Industries | "Materials for demanding environments" — 8 industry cards |
| 05 | The BEHINTECK Approach | Positioning + 3 pillars |
| 06 | Technical Resources | 3 resource cards (grade comparison, standards reference, how to prepare an RFQ) |
| CTA | "Let's define your titanium requirement." | Share grade, dimensions, product form and quantity |
| Footer | Catalog / Company / Contact columns | Includes the legal and verification notices |

### 4.4 Catalog taxonomies **[V]**

**Product forms (9)** — exactly as enumerated in the prototype:

| # | Product form | Note in prototype |
|---|---|---|
| 01 | Titanium Bars & Rods | Round, square, flat and hexagonal forms |
| 02 | Titanium Sheets | Sheet and strip product forms |
| 03 | Titanium Plates | Standard and thick plate |
| 04 | Titanium Tubes & Pipes | Seamless and welded forms |
| 05 | Titanium Billets | Billet stock · availability by inquiry |
| 06 | Titanium Forgings | Blocks, rings, discs and forged parts |
| 07 | Titanium Wire | Planned / by inquiry |
| 08 | Titanium Fasteners | Planned / by inquiry |
| 09 | Specialty Forms | Future expansion ready |

**Grades (9)** — designation, UNS number and alloy type only. **No property values
are asserted in the prototype.**

| Grade | UNS | Type |
|---|---|---|
| Grade 1 | R50250 | Commercially Pure |
| Grade 2 | R50400 | Commercially Pure |
| Grade 3 | R50550 | Commercially Pure |
| Grade 4 | R50700 | Commercially Pure |
| Grade 5 | R56400 | Ti-6Al-4V |
| Grade 7 | R52400 | Ti-Palladium |
| Grade 9 | R56320 | Ti-3Al-2.5V |
| Grade 12 | R53400 | Ti-0.3Mo-0.8Ni |
| Grade 23 | R56407 | Ti-6Al-4V ELI |

**Standards index (8)** — designation and product scope only; every row carries a
`PENDING VERIFICATION` badge.

| Standard | Product scope | Related forms |
|---|---|---|
| ASTM B265 | Sheet, strip & plate | Sheet · strip · plate |
| ASTM B348 | Bars & billets | Bar · billet |
| ASTM B338 | Condenser & heat exchanger tubes | Tube |
| ASTM B861 | Seamless pipe | Pipe |
| ASTM B862 | Welded pipe | Pipe |
| ASTM B363 | Titanium fittings | Fittings |
| ASTM B381 | Forgings | Forging |
| ASTM B863 | Wire | Wire |

> Note: the brief also requires **AMS, ASME, EN, DIN, ISO and GB/T** coverage. The
> prototype indexes ASTM only, so the standards model must be multi-SDO from day one.

**Industries (8):** Oil & Gas · Petrochemical · Chemical Processing · Marine &
Offshore · Aerospace · Medical *(subject to applicable medical requirements)* ·
Power Generation · Industrial Manufacturing.

### 4.5 RFQ model **[V]**

The prototype's RFQ modal already defines the intended data capture.

**Header fields:** Company name · Contact person · Business email · Phone / WhatsApp ·
Country · Industry (Oil & Gas, Petrochemical, Chemical Processing, Marine & Offshore,
Aerospace, Medical, Other) · Delivery destination · Required delivery date ·
Documentation requirements · Additional notes.

**Repeatable line items** (`＋ ADD ANOTHER ITEM`), each with:
product form · grade · dimensions (mm) · quantity / unit.

The prototype states: *"Prototype form. Submitted information is not transmitted or
stored; backend integration is required for production."* — confirming the RFQ backend
is net-new work.

### 4.6 Design system **[V]**

| Token | Value |
|---|---|
| `--navy` | `#173454` |
| `--ink` | `#252c34` |
| `--muted` | `#697784` |
| `--silver` | `#aeb8c2` |
| `--paper` | `#f4f6f8` |
| `--white` | `#ffffff` |
| `--line` | `#e3e8ed` |
| `--accent` | `#b6d0df` |

Typography: **DM Sans / Manrope** (Latin) · **Vazirmatn** (Persian).
Bilingual mechanism in the prototype: an `.rtl` class toggled on `<body>`, paired with
`data-en` / `data-fa` attributes on translatable nodes and a `<html lang>` switch.
This is adequate for a prototype but **is not** a production i18n strategy — see
[`docs/SYSTEM_ARCHITECTURE.md`](docs/SYSTEM_ARCHITECTURE.md) §6.

### 4.7 Data-integrity language already in the product **[V]**

The prototype embeds these user-facing statements. They are consistent with the brief
and are adopted as product requirements:

- "Technical values are intentionally shown as **pending verification** until source and product condition are validated."
- "Edition-specific scope and grade coverage require technical verification; **standards are not automatically equivalent**."
- "**No blanket equivalency claims.**"
- "Content is a navigation prototype; **verify all data against the governing specification**."
- "Technical data subject to verification."
- Review status column renders a `PENDING VERIFICATION` pill for **every** standard.

---

## 5. Commercial & market context (research inputs)

From `/Titanium_Alloys_RD_Package_2026` and `/Titanium_Suppliers_Database_108`.
These are **research documents prepared for the owner**, dated November 2026. They are
useful for prioritisation and content planning. Figures quoted below are **as stated in
those documents** and are *not* independently verified by this engineering team; none of
them may be published on the site without re-verification against a citable primary
source.

### 5.1 Market picture **[V as "document states"]**

- Global titanium market 2026: **USD 29.84 bn**, forecast USD 37.79 bn by 2030 (6.1 % CAGR).
- Global titanium metal demand 2026: **238.8 kt** (166.44 kt alloy); China ≈ 63 % of sponge.
- There is **no single global exchange price** for titanium — pricing is regional and
  contractual (quoted range: ~USD 6.30/kg Chinese sponge → ~USD 66/kg Western aerospace
  AMS 4928 bar). *This is the core argument for a transparent technical reference site.*
- Europe reportedly paid ~2.2× US levels (USD 14.48/kg vs USD 6.49/kg), with a +36.5 %
  2025 jump in Europe vs +2 % in Asia.
- Iran: despite the Kahnooj ilmenite resource, **>90 %** of rolled product (sheet, bar,
  tube, medical grade) is reported as imported via China, Dubai and Istanbul. The
  physical market hub is described as Fath Highway, Tehran (Shadabad).
- Medical-grade margin (Gr.23 ELI / ASTM F136 / F67) is attributed primarily to
  **documentation, heat-lot traceability and certification** rather than raw material
  cost. *Directly validates a traceability-first platform.*

### 5.2 Competitor / reference sites reviewed in the research **[V]**

Kutup Metal (TR) · Harald Pihl (SE) · Hermith GmbH (DE) · OnlineMetals (US) ·
Titanium Industries (US/EU) · Metalloys (IR) · IranianTi (IR), plus a 2026 HonTitan
market report.

Recurring features the research recommends, mapped to our planned modules:

| Research recommendation | Where it lands |
|---|---|
| Environment-condition selector (chloride / acid / high-temp / strength-to-weight / sour gas / food-pharma) rather than industry-only navigation | Advanced technical search facet |
| Honest standards-equivalence table, explicitly flagging where no exact equivalent exists | Standards module — already matches our no-equivalency rule |
| Alloy × product-form availability matrix | `product ↔ grade` relationship table |
| Weight calculator feeding the RFQ cart | RFQ module, phase 3 |
| Multi-line RFQ with spreadsheet upload | RFQ module |
| Grade-level SEO landing pages (one page per grade) | Grade module routing + multilingual slugs |
| Datasheet / technical document library | Technical documents module |
| Multi-channel contact (phone, WhatsApp, and in Iran also Eitaa / Bale) | Contact module — **pending owner approval of contact details** |
| Processing-services menu (sawing, waterjet, grinding, chamfering…) | Out of scope for v1; candidate for later |
| "Latest shipments" live ticker; "completed projects" gallery | ⚠ **Rejected for v1** — would imply inventory/fulfilment we cannot substantiate. See §6 |

### 5.3 Supplier database **[V]**

`/Titanium_Suppliers_Database_108` holds **108 supplier records**, 10 fields each, with
100 % field completeness, in Persian/English bilingual column headers:

`ردیف` · Region · Country · City · Company Name · Supplier Type · Phone · Email ·
Website · Products & Grades.

Regional distribution: Europe 28 · China 23 · Iran 16 · Asia (ex-China) 16 ·
Americas/Canada/Australia 16 · UAE & Türkiye 9.

A second, richer dataset `/Titanium_Alloys_RD_Package_2026/04-1_*.xlsx` holds **53
entities across 7 sheets**: statistical summary, Iran market, Europe market,
Asia & Middle East market, key customers, competitors & site patterns, and a
consolidated database — with an extra "role in the chain" and "key notes" column.

> **⚠ Privacy / legal constraint.** Both datasets contain named company contact data
> including direct phone numbers and email addresses. The Dropbox account is registered
> in **France (FR)**, so **GDPR applies**. This data is classified **INTERNAL ONLY**:
> it may seed a private supplier/CRM module behind authentication, and it must **never**
> be published, exposed through a public REST endpoint, or indexed. A lawful basis and
> retention policy must be documented before import. See §7.

### 5.4 Brand & marketing asset package **[V]**

`/Titanium` is a disciplined, fully indexed production package (`00_INDEX_Titanium.md`)
containing 20 numbered outputs across 5 series (posters, 9:16 and 1:1 videos, LinkedIn
carousels), 46 catalogued inputs and 9 source scripts, with a strict naming convention
`NNN_Sxx-yy_Title_Variant.ext`.

**Two important facts:**

1. The package is branded **ROLLICO**, not BEHINTECK. The relationship between the two
   brands is **[?] unknown** — see §7.
2. Its brief `IN001_Brief_Verified-Spec-Data_EN-FA.md` contains the **only
   owner-supplied technical dataset in the entire Dropbox account** (§5.5), and it
   states rules that match this project's policy exactly:
   - *"Verified data only — no invented endorsements, OEM approvals, certifications, load/speed/service-life claims."*
   - *"Brand shown as typographic wordmark only (no invented logo)."*
   - *"All imagery = AI illustrative visualization; diagrams marked 'not to scale'."*

Its design system (graphite `#191E24`, steel blue `#1F4E79`, metallic grey `#58636E`,
page `#E3E7EB`; Barlow Condensed / Inter / IBM Plex Mono) is **a different system** from
the BEHINTECK website palette in §4.6. Do not mix them without a decision.

### 5.5 The only owner-supplied technical dataset **[V]**

From `IN001_Brief_Verified-Spec-Data_EN-FA.md`, described by the owner as *"verified
product data (as supplied)"* for **Titanium Round Bar — Grade 5 (Ti-6Al-4V), UNS R56400**:

| Field | Value as supplied |
|---|---|
| Condition | Annealed / STA / Hot-Rolled / Cold-Drawn |
| Standards | ASTM B348 · AMS 4928 / 4920 |
| Diameter | Ø 3 – 500+ mm |
| Length | 1000 – 6000 mm · up to 12000 mm custom |
| Tolerance | h9 / h11 / k11 · ±0.5 mm hot-rolled |
| Surface | Turned / Ground / Peeled / Bright / Pickled |
| Inspection | Ultrasonic AMS 2631 Class A · Tensile · Hardness · Microstructure |
| Certificate | EN 10204 3.1 |
| Grade 2 | R50400, CP Ti, 400 MPa min. |
| Grade 5 | R56400, Ti-6Al-4V, 895–1000 MPa |
| Grade 23 | R56407, ELI, 860–965 MPa |
| Applications | Aerospace/Defence · Medical · Chemical/Marine · Oil & Gas |

> **Handling instruction.** This is a *marketing brief*, not a materials certificate.
> The three tensile figures are the only numeric property values the project currently
> holds. They will be loaded into `bt_grade_properties` with
> `verification_status = 'pending_verification'`, `source_id` pointing at this brief,
> and **no product form, condition, section size or test temperature asserted** —
> because the brief does not state them. They must be re-verified against the governing
> ASTM/AMS edition before they are ever displayed as verified. See
> [`docs/TECHNICAL_DATA_POLICY.md`](docs/TECHNICAL_DATA_POLICY.md).

---

## 6. Deliberate scope exclusions for v1

Recorded here so they are not re-proposed later. Each is excluded because it would
require asserting something we cannot substantiate.

| Excluded from v1 | Reason |
|---|---|
| Live stock / inventory levels | We have no inventory data. The brief forbids fabricating inventory. |
| "Latest shipments" ticker | Would imply fulfilment volume we cannot evidence. |
| Completed-projects gallery | Would imply customer relationships we cannot evidence. |
| Published prices or price ranges | No citable, maintainable price source; titanium has no single market price (§5.1). |
| Supplier directory as a public page | GDPR + would imply endorsement/availability. Internal module only. |
| Reproduced standard tables (chemistry/mechanical limits copied from ASTM/EN/ISO) | Copyright. Reference designation + scope only. |
| Certification badges (EN 9100, ISO 9001, AS9120, …) | None verified for BEHINTECK. |
| E-commerce / checkout / payment | Not in the brief; RFQ-first model. |
| Company address, phone, registration number | Prototype marks contact details as *pending owner approval*. |

---

## 7. Open questions — owner decisions required

Ordered by how much they block work. **These are the questions that must be answered
before or alongside implementation approval.**

### Blocking — cannot build correctly without an answer

| # | Question | Why it blocks | Default if no answer |
|---|---|---|---|
| Q1 | `BEHINTECK_PROJECT` is empty. Is material coming, or are `/Titanium*` + `/BEHINTECK Website` the canonical sources? | Determines whether the content model is complete | Treat the four sibling folders as canonical |
| Q2 | What is the relationship between **ROLLICO** and **BEHINTECK**? Same company, sub-brand, client, or unrelated? | Decides whether the `/Titanium` asset package and its design system may be used | Treat as unrelated; do not reuse ROLLICO assets |
| Q3 | Which **design system** governs the website — the BEHINTECK navy palette (§4.6) or the ROLLICO light-silver system (§5.4)? | Blocks theme work | BEHINTECK navy palette from the prototype |
| Q4 | Is the legal entity **بهین تکنولوژی صدف قشم** authorized for use, and what are the confirmed public contact details? | Prototype blocks both pending approval; affects footer, About, RFQ replies, legal pages | Publish neither |
| Q5 | **Hosting target** — provider, region, and whether Iran-based or international hosting? | Determines latency, email deliverability, CDN, sanctions exposure, backup strategy | Cannot assume |
| Q6 | **Domain name** and whether `.com`/`.ir` or both, and URL strategy per language | Affects multilingual routing and SEO plan | Cannot assume |
| Q7 | **Who is the technical verifier** (named metallurgist / engineer) who signs off property values? | The whole verification workflow needs an accountable role | Everything stays `pending_verification` |
| Q8 | Do we have **licensed copies** of ASTM/AMS/EN/ISO/GB-T standards for internal verification, and any redistribution permission? | Determines whether grade properties can ever reach `verified` | Assume no licence, no redistribution |

### Important — shapes architecture, can be decided during Phase 1

| # | Question | Options | Recommendation |
|---|---|---|---|
| Q9 | Multilingual plugin | Polylang (Pro) · WPML · custom | **[R]** Polylang Pro — good REST support, no per-site licence lock-in |
| Q10 | Theme strategy | Custom block theme · classic custom theme · child of a commercial theme | **[R]** Custom lightweight theme; the prototype's markup is simple and worth preserving |
| Q11 | Default language & fallback | `fa-IR` first · `en` first | **[R]** `en` default (prototype is `lang="en"`), `fa-IR` fully equal, no auto-redirect |
| Q12 | Units policy | SI only · SI + imperial toggle | **[R]** Store SI canonical, display-time conversion only |
| Q13 | Is the **supplier/CRM module** in scope at all, and under what lawful basis (GDPR)? | yes/no + basis | **[R]** Defer to Phase 5; document lawful basis first |
| Q14 | RFQ attachments (drawings, spec sheets, Excel line uploads) — required for v1? | yes/no | **[R]** Yes, but virus-scanned, size-capped, private storage |
| Q15 | Who receives RFQ notifications, and via what mailbox/SMTP? | — | Needed before RFQ go-live |
| Q16 | Persian content: who writes/translates it? Machine translation is not acceptable for technical text. | — | **[R]** Named human technical translator |
| Q17 | Retention period for RFQ personal data | — | **[R]** 24 months, then anonymise |
| Q18 | Accessibility target | none · WCAG 2.2 AA | **[R]** WCAG 2.2 AA |
| Q19 | Analytics/consent tooling (GDPR-relevant given FR) | — | **[R]** Self-hosted, cookieless analytics |
| Q20 | Expansion metals after titanium, and expected timing | — | Schema is metal-agnostic regardless |

---

## 8. Working assumptions

Used to let planning proceed. Each is **[A]** and overridden by any owner answer.

1. Target launch scope is a **content + catalog + RFQ** site, not a transactional store.
2. Traffic is modest (hundreds–low thousands of sessions/day); correctness and SEO
   matter far more than scale.
3. The editorial team is small (1–3 people) and non-technical; admin UX must be simple.
4. Initial grade coverage is the **9 grades** in §4.4; initial standards coverage is the
   **8 ASTM standards** in §4.4, with AMS/EN/ISO/DIN/GB-T added as sources allow.
5. No existing WordPress installation, database or production environment exists.
6. No content exists in Persian yet; all Persian copy is net-new.
7. The project is at **day zero** — no prior code to migrate or be compatible with.

---

## 9. Change log

| Date | Version | Change |
|---|---|---|
| 2026-12-01 | 0.1 | Initial context from GitHub + Dropbox inspection. No implementation. |
