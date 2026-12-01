# DATA SOURCES REGISTER — BEHINTECK

**Version:** 0.1 · **Date:** 2026-12-01 · **Status:** Living document
**Policy:** [`TECHNICAL_DATA_POLICY.md`](TECHNICAL_DATA_POLICY.md) ·
**Schema:** `bt_sources` in [`DATABASE_PLAN.md`](DATABASE_PLAN.md) §3.1

This register is the authoritative inventory of **every source the project currently
holds**, with its licence status and what it may lawfully be used for. It is the paper
version of the `bt_sources` table; when the table exists, this document becomes its
human-readable mirror.

**Inventory date:** 2026-12-01 · **Account:** project owner's Dropbox (holder not named —
personal data, see `PROJECT_CONTEXT.md` §2.2) ·
**Method:** read-only inspection. No Dropbox file was modified, moved or deleted.

---

## 1. Source tier definitions

| Tier | Description | Can support a `verified` value? |
|---|---|---|
| **1** | Governing standard (licensed), mill certificate, own test report | Yes |
| **2** | Mill/producer datasheet, SDO scope listing, peer-reviewed literature | Yes, with verifier judgement |
| **3** | Owner-supplied commercial brief, reputable handbook | No — stays `pending_verification` |
| **4** | Distributor site, market report, blog, AI output | **Never** a source for a technical value |

## 2. Usage classes

| Class | Meaning |
|---|---|
| **TECH** | May support technical property values (subject to tier) |
| **STRUCT** | May define taxonomy, naming, catalog structure |
| **BRAND** | May define visual identity, tone, copy direction |
| **STRAT** | Internal planning and prioritisation only — not publishable |
| **PII** | Contains personal data — internal only, GDPR-controlled |
| **NONE** | No project use |

---

## 3. Register — Dropbox sources held today

### SRC-001 · BEHINTECK website design prototype ★ primary

| | |
|---|---|
| Path | `/BEHINTECK Website/01_BEHINTECK_preview.html` |
| Size / modified | 26.8 KB · **2026-12-01** (most recent artefact in the account) |
| Type | Self-contained bilingual HTML prototype |
| Author | Project side (owner-supplied) |
| Tier | **3** |
| Usage | **STRUCT**, **BRAND** |
| Copyright | Own work (project) |
| Redistribution | Internal; not published as-is |

**Contains:** brand identity and tagline; full information architecture (6 sections +
RFQ); 9 product forms; 9 grades with UNS and alloy type; 8 ASTM standards with product
scope; 8 industries; complete RFQ field model; design tokens (8 CSS variables);
typography; the bilingual toggle mechanism; and the project's public data-integrity
language.

**Usable for:** the entire catalog taxonomy and content model, the RFQ field set, the
design system, and the disclaimer wording.

**NOT usable for:** any technical property value — **it asserts none**, by design. Every
standards row carries a `PENDING VERIFICATION` badge.

> This is the single most valuable source in the account and the de-facto product
> specification. Its content is transcribed in `PROJECT_CONTEXT.md` §4.

---

### SRC-002 · Owner brief — "verified spec data" (ROLLICO) ★ only technical dataset

| | |
|---|---|
| Path | `/Titanium/01_Inputs/01_Brief-and-Spec-Data/IN001_Brief_Verified-Spec-Data_EN-FA.md` |
| Size / modified | 2.0 KB · 2026-11-29 |
| Type | Bilingual markdown brief |
| Subject | Titanium Round Bar — Grade 5 (Ti-6Al-4V), UNS R56400 |
| Brand | **ROLLICO** (relationship to BEHINTECK unknown — Q2) |
| Tier | **3** |
| Usage | **TECH** (constrained), **BRAND** |
| Copyright | Own work (owner-supplied) |

**Contains the only numeric technical values in the entire Dropbox account:**

| Grade | UNS | Stated value |
|---|---|---|
| Grade 2 | R50400 | CP Ti, 400 MPa min. |
| Grade 5 | R56400 | Ti-6Al-4V, 895–1000 MPa |
| Grade 23 | R56407 | ELI, 860–965 MPa |

Plus non-numeric specification context: conditions (annealed / STA / hot-rolled /
cold-drawn), standards cited (ASTM B348, AMS 4928/4920), diameter Ø3–500+ mm, length
1000–6000 mm (12000 custom), tolerances h9/h11/k11 (±0.5 mm hot-rolled), surface
finishes, inspection methods (ultrasonic AMS 2631 Class A, tensile, hardness,
microstructure), certificate type EN 10204 3.1.

**Handling ruling (binding):** this is a *marketing brief*, not a materials certificate.
The three figures are loaded with `source_id = SRC-002`, every context column `NULL`
(the brief binds no value to a form, condition, size or temperature), and
`verification_status = 'pending_verification'`. They may **not** be displayed as
verified until checked against the governing ASTM/AMS editions.

**Also contains** the project's own integrity rules, which this policy adopts:
*"Verified data only — no invented endorsements, OEM approvals, certifications,
load/speed/service-life claims"*, *"no invented logo"*, *"All imagery = AI illustrative
visualization"*.

---

### SRC-003 · Comprehensive market report & R&D proposal

| | |
|---|---|
| Path | `/Titanium_Alloys_RD_Package_2026/02-3_گزارش_جامع_رسمی_قابل_پرینت.docx` |
| Size / modified | 432.6 KB · 434 paragraphs · 2026-11-26 |
| Language | Persian |
| Tier | **4** |
| Usage | **STRAT** only |
| Copyright | Own work (prepared for the owner); cites third-party figures |

**Contains:** 2026 market analysis (Iran / Europe / Asia); grade-by-grade commercial
overview with indicative China FOB price ranges; an 18-month, 6-axis R&D proposal
(medical/dental discs, 3D-printing powder, MMO anodes, scrap recycling, welded
exchangers, B2B platform); market-gap analysis; a "winning website formula"; and a
53-company database narrative.

**Usable for:** prioritisation, roadmap sequencing, understanding which modules carry
commercial weight, and content planning.

**NOT usable for:** any published figure. Its prices, market sizes and margin
percentages are Tier 4 and must never appear as BEHINTECK statements of fact.

> One finding is architecturally significant and is quoted in `PROJECT_CONTEXT.md` §5.1:
> medical-grade premiums derive primarily from documentation and lot traceability. It is
> the commercial justification for the traceability-first design.

---

### SRC-004 · Field analysis of 7 websites + 1 market report

| | |
|---|---|
| Path | `/Titanium_Alloys_RD_Package_2026/06-5_تحلیل_میدانی_سایتها_...md` |
| Size / modified | 19.0 KB · 2026-11-26 |
| Language | Persian |
| Tier | **4** |
| Usage | **STRAT** |

**Reviewed:** Kutup Metal (TR) · Harald Pihl (SE) · Hermith GmbH (DE) · OnlineMetals
(US) · Titanium Industries (US/EU) · Metalloys (IR) · IranianTi (IR) · HonTitan 2026
market report.

**Usable for:** feature prioritisation and UX patterns. Several recommendations are
adopted (service-environment selector, honest equivalence table, availability matrix,
weight calculator, grade-level SEO pages, multi-channel contact including Eitaa/Bale
for the Iranian market).

**Explicitly rejected recommendations** (would breach §2.4 of the policy): the "latest
shipments" live ticker and the "completed projects" gallery. Also noted: the competitor
copy quoted in this document (e.g. "we work directly with stockists", "50+ factory
network") describes *their* supply chains and must not be adapted as BEHINTECK copy.

> This document also records that, as of 2026-11-26, the Dropbox account contained only
> `Dropbox-test.txt` — corroborating that `BEHINTECK_PROJECT` was never populated.

---

### SRC-005 · Supplier database, 108 records 🔒 PII

| | |
|---|---|
| Paths | `/Titanium_Suppliers_Database_108/04-6_...CSV.csv` (42.0 KB) · `04-5_...xlsx` (62.4 KB) · `00_...BNazanin.html` (563.7 KB) |
| Modified | 2026-11-26 |
| Records | **108**, 10 fields, **100 % field completeness** |
| Tier | **4** (for technical claims) |
| Usage | **PII**, **STRAT** |
| Copyright | Compiled dataset; contains third-party contact data |

**Fields:** ردیف · Region · Country · City · Company Name · Supplier Type · Phone ·
Email · Website · Products & Grades.

**Regional distribution:** Europe 28 · China 23 · Iran 16 · Asia ex-China 16 ·
Americas/Canada/Australia 16 · UAE & Türkiye 9.

> ⚠ **Contains named companies with direct phone numbers and email addresses.** The
> owner's account is registered in France, so **GDPR applies**. Classification:
> **INTERNAL ONLY**. This data may seed a private supplier/CRM module behind
> authentication (Phase 5, pending Q13) **after** a lawful basis and retention policy
> are documented. It must never be published, exposed via REST, or indexed — both for
> privacy reasons and because publishing it would imply endorsement and availability we
> cannot substantiate.

---

### SRC-006 · Verified company database, 53 entities, 7 sheets 🔒 PII

| | |
|---|---|
| Path | `/Titanium_Alloys_RD_Package_2026/04-1_دیتابیس_جامع_شرکتهای_تیتانیوم_و_آلیاژ.xlsx` |
| Size / modified | 50.1 KB · 2026-11-26 |
| Tier | **4** · Usage **PII**, **STRAT** |

**Sheets:** `01_خلاصه_آماری` (statistical dashboard) · `02_بازار_ایران` (Iran) ·
`03_بازار_اروپا` (Europe) · `04_بازار_آسیا_و_خاورمیانه` (Asia & Middle East) ·
`05_مشتریان_کلیدی` (key customers) · `06_رقبا_و_الگوهای_سایت` (competitors & site
patterns) · `07_دیتابیس_کامل` (consolidated, 53 entities).

Richer than SRC-005: adds "role in the chain" and "key notes" columns, and segments
suppliers from **key customers** and **competitors**.

Same GDPR classification as SRC-005. The `05_مشتریان_کلیدی` sheet is especially
sensitive — it names prospective customers. **Nothing from this sheet may appear on the
website in any form**, including as an anonymised "industries we serve" claim.

---

### SRC-007 · Remaining R&D package artefacts

| Path | Size | Nature | Tier | Usage |
|---|---|---|---|---|
| `00_گزارش_کامل_یکپارچه_تیتانیوم_و_آلیاژها.html` | 839.2 KB | Single-file HTML report | 4 | STRAT |
| `00_داشبورد_بصری_و_مایند_مپ_تیتانیوم_BNazanin.html` | 4.6 MB | Visual dashboard + mind map | 4 | STRAT |
| `08-1_ارائه_جامع_تیتانیوم_و_پروپوزال_RD_2026.pptx` | 3.1 MB | 14-slide presentation | 4 | STRAT |
| `07-5_ماینـد_مپ_جامع_اکوسیستم_تیتانیوم_MindMap.png` | 658.3 KB | Ecosystem mind map | 4 | STRAT |
| `Titanium_Alloys_RD_Package_2026.zip` | 11.0 MB | Archive of the package | — | NONE (duplicate) |

Alternative renderings of SRC-003/SRC-004 content. No independent technical authority.

---

### SRC-008 · ROLLICO brand & marketing asset package

| | |
|---|---|
| Path | `/Titanium` (≈ 90 files, ~85 MB) |
| Modified | 2026-11-29 |
| Index | `00_INDEX_Titanium.md` — a genuinely exemplary asset index |
| Tier | **3** · Usage **BRAND** (conditional on Q2) |

**Structure:** `01_Inputs` (brief + 46 catalogued raw/processed assets) ·
`02_Images` (S01, S04, S05 poster series) · `03_Videos` (S02, S03 — 9:16, 1:1, GIF) ·
`04_Outputs` (LinkedIn carousels, overview sheets) · `05_Project-Source` (9 source
artefacts: 7 Python scripts + 2 runnable Remotion project ZIPs) · `06_Archive`
(1 rejected asset, honestly retained).

**20 numbered outputs across 5 series**, naming convention
`NNN_Sxx-yy_Title_Variant.ext`, next free numbers tracked in the index.

**Design system (ROLLICO):** page `#E3E7EB` · graphite `#191E24` · steel blue `#1F4E79`
· metallic grey `#58636E`; Barlow Condensed / Inter / IBM Plex Mono.

> ⚠ **This is a *different* design system from the BEHINTECK website palette** (navy
> `#173454`, paper `#f4f6f8`, accent `#b6d0df`; DM Sans / Vazirmatn). The two must not
> be mixed until Q2 and Q3 are answered.

**All imagery is AI-generated** and must be labelled "illustrative visualization";
diagrams are "not to scale". Usable as website imagery **only if** Q2 confirms the
brands are related.

**Process value, independent of branding:** the naming convention, the input/output/
archive discipline and the master-index pattern are worth adopting for BEHINTECK's own
media library regardless.

---

### SRC-009 · `BEHINTECK_PROJECT` folder ⚠ EMPTY

| | |
|---|---|
| Path | `/BEHINTECK_PROJECT` |
| Structure | 9 subfolders, well designed |
| Files | **Zero** (recursive listing confirmed) |
| Usage | **NONE** |

```
01_Project_Brief · 02_Brand_Identity · 03_Titanium_Technical_Data · 04_Standards
05_Product_Catalogues · 06_Technical_ (name appears truncated) · 07_Company_Documents
08_Images_and_Assets · 09_Research_and_References
```

The folder named in the project brief as the source of project material contains none.
Tracked as **Q1**. The nine folder names are nonetheless a good statement of intent and
are used as the target taxonomy for the gap analysis in §5.

---

### SRC-010 · `Dropbox-test.txt`

53-byte connectivity test file, 2026-11-25. Usage **NONE**.

---

## 4. Summary

| Metric | Value |
|---|---|
| Dropbox folders inspected | 5 top-level (+ all subfolders) |
| Files inventoried | ~105 |
| Sources usable for **technical property values** | **1** (SRC-002, Tier 3) |
| Distinct numeric property values available | **3** (all `pending_verification`) |
| Sources usable for **structure / taxonomy** | 1 (SRC-001) |
| Sources usable for **brand** | 2 (SRC-001, SRC-008 conditional) |
| Sources that are **strategy only** | 4 (SRC-003, 004, 007, parts of 005/006) |
| Sources containing **personal data** | 2 (SRC-005, SRC-006) |
| Licensed standards held | **0** |
| Company legal/registration documents held | **0** |

### The headline finding

> The project has **excellent structural, strategic and brand material**, and **almost
> no technical material**. Exactly three numeric property values exist, all from a
> marketing brief, none with a stated product form, condition or standard edition.

This is not a blocker for Phase 1 — the schema, plugin, API and theme can all be built
and populated with designations and structure. It **is** a blocker for publishing a
credible grade database, and it determines the Phase 2 critical path: **acquiring
licensed standards and a named Technical Verifier** (Q7, Q8).

---

## 5. Gap analysis against the intended folder taxonomy

Using `BEHINTECK_PROJECT`'s own nine folders as the checklist.

| Intended folder | Held today | Gap | Priority |
|---|---|---|---|
| `01_Project_Brief` | Prototype (SRC-001) | No written brief: objectives, budget, timeline, stakeholders, launch date | **High** |
| `02_Brand_Identity` | Palette + fonts from SRC-001; ROLLICO system (SRC-008) | **No BEHINTECK logo**, no logo files, no brand guidelines, no favicon, no social templates. Q2/Q3 unresolved | **High** |
| `03_Titanium_Technical_Data` | 3 values from SRC-002 | **Critical gap.** No composition data, no physical/thermal properties, no form-specific mechanical data, no corrosion data | **Critical** |
| `04_Standards` | 8 ASTM designations (SRC-001) | No licensed copies; no AMS/ASME/EN/DIN/ISO/GB-T entries; no edition numbers confirmed | **Critical** |
| `05_Product_Catalogues` | 9 form names (SRC-001); Gr5 bar spec (SRC-002) | No per-form dimensional ranges, tolerances or finishes for 8 of 9 forms | **High** |
| `06_Technical_` *(truncated)* | — | Folder intent unknown. Likely "Technical Documents" | Clarify |
| `07_Company_Documents` | — | **No registration, licences, certifications, letterhead, or contact details.** Blocks About/Contact/legal pages | **High** |
| `08_Images_and_Assets` | ROLLICO package (SRC-008) | No BEHINTECK-branded photography or product imagery | Medium |
| `09_Research_and_References` | SRC-003/004/005/006/007 | Well covered — strongest area | — |

---

## 6. Sources required but not held

Ordered by impact on the critical path.

| # | Needed | Blocks | Owner action |
|---|---|---|---|
| N-1 | Licensed copies of ASTM B265, B348, B338, B861, B862, B363, B381, B863 (current editions) | Any `verified` grade/standard data | Purchase or confirm access (Q8) |
| N-2 | A named Technical Verifier | The entire verification workflow | Appoint (Q7) |
| N-3 | Mill datasheets / certificates from actual supply sources | Form-specific property data | Collect from suppliers |
| N-4 | Company registration & authorization to use بهین تکنولوژی صدف قشم | About, Contact, footer, legal pages | Provide (Q4) |
| N-5 | Confirmed public contact details | Contact page, RFQ replies | Provide (Q4) |
| N-6 | BEHINTECK logo and brand guidelines | Theme, favicon, OG images | Commission (Q3) |
| N-7 | Any held certifications (ISO/EN) with numbers and scope | Credibility content — **omitted entirely if none** | Provide or confirm none |
| N-8 | Persian technical copy by a human translator | Bilingual parity | Appoint (Q16) |
| N-9 | AMS 4928 / 4920, EN, ISO, GB/T references | Multi-SDO coverage | Purchase as needed |
| N-10 | Privacy policy & terms, reviewed for GDPR | Legal pages, RFQ consent | Draft + legal review |

---

## 7. Maintenance of this register

1. **Every** new source is added here *and* to `bt_sources` before any value citing it
   is entered.
2. Each source carries a `review_interval_months`; overdue sources appear in the admin
   data-quality dashboard.
3. When a standard edition is superseded, the source is marked and all values citing it
   move to `superseded` and re-enter the verification queue.
4. Sources are never deleted while values cite them (`ON DELETE RESTRICT`).
5. This document is updated in the same pull request as any change to the source set.

---

## 8. Change log

| Date | Version | Change |
|---|---|---|
| 2026-12-01 | 0.1 | Initial register from full read-only Dropbox inspection (~105 files, 5 top-level folders) |
