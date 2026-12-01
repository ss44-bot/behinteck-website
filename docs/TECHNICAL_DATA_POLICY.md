# TECHNICAL DATA POLICY — BEHINTECK

**Version:** 1.0 · **Date:** 2026-12-01 · **Status:** Binding from adoption
**Applies to:** every contributor, editor, translator, contractor and automated process
touching BEHINTECK data or content.

> This is the project's most important document. Where this policy conflicts with a
> deadline, a design preference, a marketing objective or an SEO opportunity,
> **this policy wins.**

---

## 1. Purpose

BEHINTECK's stated product promise is *"structured records with explicit source and
verification status"* and *"not unverified inventory or unsupported claims"* — the
company's own words in the design prototype. This policy turns that promise into
enforceable rules.

The commercial logic is not abstract. The owner's own market research found that in
medical-grade titanium, price premiums derive primarily from **documentation, heat-lot
traceability and certification** rather than raw material. In this market, rigour *is*
the product. A single fabricated value destroys the only asset the platform has.

---

## 2. The five prohibitions

These are absolute. There is no exception, no "temporary placeholder", no "we'll fix it
before launch".

### 2.1 Never fabricate technical values

No invented, estimated, interpolated, extrapolated, remembered or AI-generated numbers.
This includes mechanical properties, chemical composition, physical constants,
dimensional ranges, tolerances and temperature limits.

**If a value is unknown, it is `NULL` and its status is `pending_verification`.**
An empty cell that says "Pending verification" is a *feature* of this product.

Specifically forbidden:
- Copying a number from an unattributed web page, forum, AI assistant or supplier
  marketing page and presenting it as data.
- Carrying a value from one product form or condition to another because it "should be
  about the same".
- Filling a gap with `0`, `—`, `N/A` or a plausible-looking figure to make a table look
  complete.

### 2.2 Never fabricate certifications or approvals

No ISO 9001, EN 9100, AS9120, NADCAP, CE, FDA, ASME stamp, medical-device registration,
vendor-list membership or quality approval may be displayed for BEHINTECK unless a
certificate has been produced and recorded in the source register with its number,
issuer, scope and expiry.

The same applies to documentation we offer to supply: we may state that EN 10204 3.1
certification *can be requested* with an order (it is a documented owner requirement),
but we may not imply that any specific certification is already held.

### 2.3 Never fabricate relationships

No manufacturer, mill, supplier, distributor, partner or customer may be named or
implied as having a relationship with BEHINTECK without written evidence recorded by the
owner.

This includes indirect implication: logo walls, "our mills", "authorized distributor",
"our network of 50+ factories", flag rows, and "trusted by" sections.

> The market research reviewed competitors using *"we work directly with stockists"* and
> *"network of 50+ factories in China/Türkiye/UAE"* framing. **These are not adoptable
> as copy.** They are claims about a real supply chain, and ours is not yet documented.

### 2.4 Never fabricate inventory or availability

No stock quantities, no "in stock", no "ready to ship", no warehouse tonnage, no lead
times, no shipment tickers, no "last dispatched" feeds, no countdowns.

The database deliberately has **no stock column**. `catalog_status` describes whether a
product form is *listed in the catalog* (`available` / `by_inquiry` / `planned` /
`future`) — language taken verbatim from the prototype — and must never be rendered as
a stock statement.

Two features praised in the market research are explicitly rejected on these grounds:
the **"latest shipments" live ticker** and the **"completed projects" gallery**.

### 2.5 Never fabricate company credentials

No founding year, headcount, warehouse size, melt capacity, tonnage handled, years of
experience, office locations, turnover or client count without owner-supplied evidence.

The prototype currently states *"Contact details pending owner approval"* and *"Use of
legal identity requires authorization"*. Until that authorization is given in writing,
**no company identity, address, phone number, registration number or credential is
published.**

---

## 3. Mandatory metadata for every technical property

Required by the project brief. Enforced structurally in `bt_grade_properties` — see
[`DATABASE_PLAN.md`](DATABASE_PLAN.md) §4.2.

| # | Field | Rule |
|---|---|---|
| 1 | **Value and unit** | SI canonical. `DECIMAL`, never float. Unit is a FK, never free text |
| 2 | **Min / max / typical designation** | Explicit `value_type`. An unqualified number is not publishable |
| 3 | **Product form** | Bar, sheet, plate, tube… `NULL` if the source does not state it |
| 4 | **Material condition** | Annealed, STA, hot-rolled, cold-drawn… `NULL` if not stated |
| 5 | **Test temperature** | Where applicable. `NULL` if not stated — *never assume room temperature* |
| 6 | **Applicable standard and edition** | Bound to a specific *edition*, not a bare designation |
| 7 | **Source reference** | `source_id NOT NULL` + locator (table/clause/page). **The database rejects a value without a source** |
| 8 | **Verification status** | `pending_verification` \| `verified` \| `rejected` \| `superseded` |
| 9 | **Revision date** | When the record was last reviewed against its source |

Plus two project-added fields, because titanium mill-product properties genuinely vary
with them: **section size range** and **test direction**.

> **Rule of thumb for editors:** if you cannot name the source, the form, the condition
> and the edition, you do not have a publishable value — you have a rumour.

---

## 4. Verification workflow

```
   (entry)              (review by Technical Verifier)
pending_verification ──────────────┬──────────▶ verified
                                   ├──────────▶ rejected
                                   └──────────▶ (source superseded) ──▶ superseded
```

| Status | Meaning | May be displayed publicly? |
|---|---|---|
| `pending_verification` | Recorded with a source, not yet checked against the governing document | Yes — **always with a visible "Pending verification" badge** |
| `verified` | Checked against the governing source by the named Technical Verifier | Yes, with source attribution |
| `rejected` | Found to be wrong or unsupportable | **No** — retained only for audit |
| `superseded` | Source edition replaced | **No** — retained for history, replaced by a new row |

Rules:

1. Only a user holding `bt_verify_properties` may set `verified`. This is the named
   Technical Verifier (owner decision **Q7**, currently unanswered — so **nothing can be
   verified yet**).
2. The verifier's user ID and timestamp are written to the row and to
   `bt_verification_log`. Verification is attributable to a person, not to "the system".
3. **Self-verification is prohibited**: the user who entered a value may not verify it.
4. Changing a value resets its status to `pending_verification`.
5. When a source edition is superseded, all values citing it move to `superseded` and
   re-enter the queue.
6. The audit log is append-only. Corrections are new rows, never edits.

### Default state today

Until Q7 and Q8 are answered, **every technical record in the system is
`pending_verification`**, and the UI says so. This is honest and acceptable. Publishing
a `verified` badge without a real verifier would be a fabrication under §2.2.

---

## 5. Copyright and standards

### 5.1 The constraint

ASTM, SAE/AMS, ASME, CEN/EN, DIN, ISO and GB/T documents are **copyrighted works sold
under licence**. Purchasing a copy grants the right to *use* it, not to republish it.
Composition limits, mechanical-property tables, test procedures and clause text are
protected expression. Reproducing them — including retyping them into a database that
is then published — is infringement.

This is the single largest legal risk in the project. Treat it as such.

### 5.2 What we MAY publish

| Permitted | Example |
|---|---|
| Standard designation | `ASTM B348` |
| Official title, short and attributed | *"Standard Specification for Titanium and Titanium Alloy Bars and Billets"* |
| Product scope **in our own words** | "Covers titanium bar and billet product forms." |
| Edition and status | `-19`, active / superseded / withdrawn |
| Which grades a standard covers | Grade 5 is covered by ASTM B348 |
| A link to the SDO's official page to purchase | astm.org product page |
| Our **own** measured data | Our test report on material we handled |
| Owner-supplied mill data | With the mill/document named as source |
| Values from genuinely open sources | Government databases, open-access papers, correctly cited |

### 5.3 What we MUST NOT publish

| Prohibited | Why |
|---|---|
| Composition limit tables copied from a standard | Protected expression |
| Mechanical property tables copied from a standard | Protected expression |
| Clause text, test methods, acceptance criteria | Protected expression |
| Scanned or uploaded standard PDFs, even "members only" | Distribution of a licensed work |
| A database that is, in substance, a reconstruction of a standard's tables | Substantive reproduction |
| Supplier datasheets or catalogues reproduced without written permission | Third-party copyright |

### 5.4 Equivalency

**No standard is automatically equivalent to another.** The prototype already commits to
this publicly: *"standards are not automatically equivalent"*, *"no blanket equivalency
claims"*.

Implementation: `bt_grade_relations.relation_type` has **no `equivalent_to` value**. The
available types are `nominally_similar`, `same_uns`, `superseded_by`, `supersedes`,
`lower_interstitial_variant` and `no_known_equivalent`. Every relation requires a
`source_id`, and `nominally_similar` requires a visible caveat.

Where no exact cross-system equivalent exists, we say so explicitly using
`no_known_equivalent`. The market research identified this honesty as a competitive
differentiator, not a weakness.

### 5.5 Internal use of licensed standards

Licensed copies used for verification are stored **outside the web root**, access
controlled, `noindex`, and recorded in `bt_sources` with
`copyright_status = 'licensed_internal'` and `redistribution_allowed = 0`. The document
delivery handler fails closed: anything not explicitly marked redistributable is never
served.

---

## 6. Attribution and sourcing standards

### 6.1 Source hierarchy

| Tier | Type | Use |
|---|---|---|
| 1 | Governing standard (licensed copy), mill certificate, our own test report | Can reach `verified` |
| 2 | Mill/producer datasheet, SDO scope listing, peer-reviewed literature | Can reach `verified` with verifier judgement |
| 3 | Owner-supplied commercial brief, reputable handbook | Normally stays `pending_verification` |
| 4 | Distributor website, market report, blog, AI output | **Never** a source for a technical value. May inform navigation or content planning only |

### 6.2 Specific ruling on the material currently held

The only owner-supplied technical dataset is
`IN001_Brief_Verified-Spec-Data_EN-FA.md` (the ROLLICO brief). It is labelled
"verified" by its author, but it is a **marketing brief, Tier 3** — it states three
tensile figures with no product form, condition, section size, test temperature or
standard edition attached to them.

Ruling: load them, cite the brief as source, leave every context field `NULL`, keep
status `pending_verification`, and **do not display them as verified** until checked
against ASTM B348 / AMS 4928 by the Technical Verifier.

Similarly, the market-research documents in `/Titanium_Alloys_RD_Package_2026` are
**Tier 4** for technical purposes. Their price ranges, market sizes and margin figures
must not appear on the website as BEHINTECK statements of fact.

### 6.3 Citation format

Every public technical value renders, at minimum:

> `Rm 895–1000 MPa` · source: *[source title]* · status: **Pending verification** ·
> reviewed 2026-11-29

With a tooltip or detail row giving form, condition, temperature, standard edition and
locator — including the explicit "not stated" for any field the source omits.

---

## 7. Mandatory disclaimers

Carried from the prototype's existing language **[V]** and made system-wide:

| Location | Text |
|---|---|
| Every property table | "Technical data subject to verification. Verify against the governing specification before use." |
| Standards pages | "Edition-specific scope and grade coverage require technical verification; standards are not automatically equivalent." |
| Grade comparison | "Values may apply to different product forms, conditions or test temperatures. Compare context, not only numbers." |
| Medical industry page | "Subject to applicable medical requirements." |
| Technical resources | "Content is a navigation prototype; verify all data against the governing specification." |
| AI-generated imagery | "Illustrative visualization." Diagrams: "not to scale." |
| Site-wide footer | "Technical data subject to verification." |

Disclaimers must be **server-rendered crawlable text**, never injected by JavaScript,
and never hidden behind a collapsed accordion by default.

---

## 8. Personal data

| Dataset | Classification | Rule |
|---|---|---|
| Supplier databases (108 + 53 records, named companies with direct phone/email) | **Internal only** | Never published, never in a public REST response, never indexed. Requires a documented GDPR lawful basis before import (Q13) |
| RFQ submissions | Personal data | Consent captured with text hash and timestamp; retention policy (Q17); export/erasure supported |
| Document download leads | Personal data | Explicit consent; no pre-ticked boxes |

The owner's Dropbox account is registered in **France**, so GDPR applies. IP addresses
are stored hashed, never raw.

---

## 9. AI-generated content

1. All imagery produced to date is AI-generated and **must be labelled** "illustrative
   visualization" — already a rule in the owner's own brief.
2. AI-generated imagery must never depict a specific real product, mill, facility,
   certificate or test result as though photographed.
3. AI tools (including the assistant that produced this repository) are **never a source
   for a technical value**. They may draft prose, structure and code.
4. AI-drafted technical prose must be reviewed by a human with domain knowledge before
   publication.
5. Diagrams must carry "not to scale" unless dimensionally verified.

---

## 10. Enforcement

### 10.1 Structural (cannot be bypassed)

- `source_id NOT NULL` + `ON DELETE RESTRICT` on all value tables.
- No `equivalent_to` relation type exists in the schema.
- No stock/inventory column exists in the schema.
- `copyright_status` and `redistribution_allowed` default to the restrictive values;
  the download handler fails closed.
- `bt_verification_log` is append-only.
- Only `bt_verify_properties` can set `verified`; self-verification blocked in code.

### 10.2 Automated (CI)

| Check | Fails the build when |
|---|---|
| Orphan-value check | Any property or composition row has no resolvable source |
| Forbidden-term scan | Templates or content contain `in stock`, `ready to ship`, `equivalent to`, `ISO 9001 certified`, `our mills`, `authorized distributor`, etc. without an approved exception |
| Disclaimer presence | A property-table template renders without its disclaimer partial |
| Secret scan | Any credential-shaped string is committed |
| Schema guard | A migration introduces an inventory/price column or an equivalency enum value |

### 10.3 Human

- Pull requests that add or change technical data require review by the Technical
  Verifier, not only a code reviewer.
- Quarterly source review: every source past its `review_interval_months` is re-checked.
- Any published value found to be unsourced is **removed immediately**, not scheduled
  for correction.

---

## 11. Incident response

If fabricated, unsourced or infringing data is discovered in production:

1. **Unpublish within the hour** — set the record to `rejected` or remove the page.
2. Record the incident in the audit log with cause.
3. Identify every other record from the same origin and quarantine the batch.
4. Notify the owner.
5. Correct the process that allowed it, not merely the record.

For a copyright complaint: remove the material immediately, respond to the rights
holder, and record the outcome in the source register.

---

## 12. Acknowledgement

Every contributor confirms before their first data contribution:

> I have read the BEHINTECK Technical Data Policy. I will not create, copy or publish
> technical values, certifications, relationships, inventory or credentials that are not
> traceable to a recorded source. I will mark unknown values as `NULL` /
> *Pending Verification*. I will not reproduce copyrighted standards.

---

## 13. Change log

| Date | Version | Change |
|---|---|---|
| 2026-12-01 | 1.0 | Initial policy, derived from the project brief and the prototype's own public commitments |
