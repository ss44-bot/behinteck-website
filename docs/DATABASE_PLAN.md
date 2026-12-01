# DATABASE PLAN — BEHINTECK

**Version:** 0.1 · **Date:** 2026-12-01 · **Status:** Proposal for owner approval
**Architecture:** [`SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md) ·
**Policy:** [`TECHNICAL_DATA_POLICY.md`](TECHNICAL_DATA_POLICY.md)

> ⚠ **No tables are created.** This is a design document. DDL below is illustrative and
> will be converted into reviewable, versioned migrations **only after implementation
> approval**.

---

## 1. Conventions

| Item | Convention |
|---|---|
| Prefix | `{$wpdb->prefix}bt_` — shown here as `bt_` |
| Engine | **InnoDB** on every table (required: FKs + transactions) |
| Charset | `utf8mb4` / `utf8mb4_unicode_520_ci` (Persian, ZWNJ, technical symbols) |
| Primary keys | `BIGINT UNSIGNED AUTO_INCREMENT` |
| Measured numbers | **`DECIMAL`, never `FLOAT`/`DOUBLE`** (NFR-DATA-05) |
| Timestamps | `DATETIME` UTC; `created_at`, `updated_at` on mutable tables |
| Soft delete | `deleted_at NULL` on content tables; **never** on audit tables |
| WP link | `post_id BIGINT UNSIGNED NULL` + `UNIQUE` where an entity has a CPT |
| Naming | singular column names, plural table names, `_id` suffix on FKs |
| Nullability | **Unknown is `NULL`.** Never `0`, never `''`, never `'N/A'` |

---

## 2. Table inventory

| Group | Tables |
|---|---|
| Reference | `bt_material_families`, `bt_units`, `bt_properties`, `bt_product_forms`, `bt_conditions`, `bt_elements` |
| Traceability | **`bt_sources`**, `bt_verification_log` |
| Catalog | `bt_products`, `bt_product_dimensions`, `bt_product_grades` |
| Grades | `bt_grades`, `bt_grade_aliases`, `bt_grade_relations` |
| Standards | `bt_standards`, `bt_standard_editions`, `bt_standard_grades`, `bt_standard_products` |
| **Technical data** | **`bt_grade_properties`**, **`bt_composition`** |
| Industries | `bt_industries`, `bt_industry_grades`, `bt_industry_products` |
| Documents | `bt_documents`, `bt_document_relations` |
| RFQ | `bt_rfq`, `bt_rfq_items`, `bt_rfq_events`, `bt_rfq_attachments` |
| i18n | `bt_i18n_strings` (generic label/description translations) |
| Search | `bt_search_index` |
| Suppliers (Phase 5) | `bt_suppliers`, `bt_supplier_contacts`, `bt_supplier_capabilities` |

---

## 3. Traceability core

Everything else hangs off these two tables. They are described first because they are
the reason the schema exists in this shape.

### 3.1 `bt_sources` — the source register

Every technical assertion in the system points here. A source cannot be deleted while
any value cites it.

```sql
CREATE TABLE bt_sources (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  source_type       ENUM('standard','mill_certificate','mill_datasheet','supplier_datasheet',
                         'handbook','journal_paper','test_report','website',
                         'owner_supplied','other')                 NOT NULL,
  title             VARCHAR(500)     NOT NULL,
  publisher         VARCHAR(255)     NULL,      -- SDO or publishing body
  designation       VARCHAR(100)     NULL,      -- e.g. 'B348'
  edition_year      SMALLINT UNSIGNED NULL,
  edition_label     VARCHAR(50)      NULL,      -- e.g. '-19', ':2016'
  identifier        VARCHAR(255)     NULL,      -- DOI / ISBN / internal ref
  url               VARCHAR(1000)    NULL,
  accessed_on       DATE             NULL,

  -- copyright control (drives the document delivery gate)
  copyright_status  ENUM('own_work','public_domain','licensed_internal','permission_granted',
                         'permission_pending','proprietary_no_redistribution')
                                      NOT NULL DEFAULT 'permission_pending',
  redistribution_allowed TINYINT(1)   NOT NULL DEFAULT 0,
  licence_note      TEXT             NULL,

  reliability       ENUM('primary','secondary','tertiary','unassessed')
                                      NOT NULL DEFAULT 'unassessed',
  review_interval_months SMALLINT UNSIGNED NULL,
  last_reviewed_on  DATE             NULL,
  notes             TEXT             NULL,
  created_at        DATETIME         NOT NULL,
  updated_at        DATETIME         NOT NULL,
  PRIMARY KEY (id),
  KEY idx_type (source_type),
  KEY idx_designation (designation, edition_year),
  KEY idx_copyright (copyright_status, redistribution_allowed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 3.2 `bt_verification_log` — append-only audit

```sql
CREATE TABLE bt_verification_log (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  entity_type   VARCHAR(64)  NOT NULL,   -- 'grade_property' | 'composition' | 'standard' | ...
  entity_id     BIGINT UNSIGNED NOT NULL,
  from_status   VARCHAR(32)  NULL,
  to_status     VARCHAR(32)  NOT NULL,
  old_value     JSON         NULL,
  new_value     JSON         NULL,
  actor_user_id BIGINT UNSIGNED NOT NULL,
  actor_role    VARCHAR(64)  NULL,
  reason        TEXT         NULL,
  created_at    DATETIME     NOT NULL,
  PRIMARY KEY (id),
  KEY idx_entity (entity_type, entity_id, created_at),
  KEY idx_actor (actor_user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

No `UPDATE`, no `DELETE`. Corrections are new rows. This is enforced at three levels —
repository interface, database privileges and `BEFORE UPDATE`/`BEFORE DELETE` triggers —
with the limitations stated in §10.2.1.

---

## 4. Technical property model

### 4.1 Reference tables

```sql
CREATE TABLE bt_units (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code         VARCHAR(32)  NOT NULL,         -- 'MPa', 'GPa', '%', 'g/cm3', 'W/m-K'
  label        VARCHAR(100) NOT NULL,
  quantity     VARCHAR(64)  NOT NULL,         -- 'stress','density','temperature',...
  si_base_code VARCHAR(32)  NOT NULL,         -- canonical unit for this quantity
  to_si_factor DECIMAL(24,12) NOT NULL DEFAULT 1,
  to_si_offset DECIMAL(24,12) NOT NULL DEFAULT 0,   -- for °C/°F
  PRIMARY KEY (id), UNIQUE KEY uq_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_properties (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  prop_key      VARCHAR(100) NOT NULL,        -- 'tensile_strength_ultimate'
  symbol        VARCHAR(32)  NULL,            -- 'Rm'
  category      ENUM('mechanical','physical','thermal','electrical',
                     'corrosion','fabrication','other') NOT NULL,
  default_unit_id BIGINT UNSIGNED NULL,
  is_temperature_dependent TINYINT(1) NOT NULL DEFAULT 0,
  is_form_dependent        TINYINT(1) NOT NULL DEFAULT 1,
  sort_order    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id), UNIQUE KEY uq_key (prop_key),
  CONSTRAINT fk_prop_unit FOREIGN KEY (default_unit_id) REFERENCES bt_units(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_product_forms (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_key VARCHAR(64) NOT NULL,   -- 'bar','sheet','plate','tube','pipe','billet','forging','wire','fastener'
  PRIMARY KEY (id), UNIQUE KEY uq_form (form_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_conditions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  condition_key VARCHAR(64) NOT NULL,  -- 'annealed','sta','hot_rolled','cold_drawn','as_welded','stress_relieved'
  PRIMARY KEY (id), UNIQUE KEY uq_cond (condition_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Labels for all reference tables live in `bt_i18n_strings` (§8), never as columns —
that keeps them translatable without schema churn.

### 4.2 `bt_grade_properties` — the central table

This table implements **Task 4 of the brief** literally. Each required field is marked.

```sql
CREATE TABLE bt_grade_properties (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  grade_id          BIGINT UNSIGNED NOT NULL,
  property_id       BIGINT UNSIGNED NOT NULL,

  -- ① VALUE AND UNIT ------------------------------------------------------
  value_num         DECIMAL(20,8)   NULL,   -- single value, NULL when a range
  value_min         DECIMAL(20,8)   NULL,
  value_max         DECIMAL(20,8)   NULL,
  value_text        VARCHAR(255)    NULL,   -- non-numeric, e.g. 'balance'
  unit_id           BIGINT UNSIGNED NULL,

  -- ② MINIMUM / MAXIMUM / TYPICAL DESIGNATION -----------------------------
  value_type        ENUM('min','max','typical','nominal','range','single','balance')
                                     NOT NULL,

  -- ③ PRODUCT FORM --------------------------------------------------------
  product_form_id   BIGINT UNSIGNED NULL,   -- NULL = not stated by the source

  -- ④ MATERIAL CONDITION --------------------------------------------------
  condition_id      BIGINT UNSIGNED NULL,

  -- ⑤ TEST TEMPERATURE (where applicable) ---------------------------------
  test_temperature_c DECIMAL(10,3)  NULL,   -- canonical °C; NULL = not stated

  -- additional engineering context (properties legitimately vary by these)
  section_min_mm    DECIMAL(10,3)   NULL,
  section_max_mm    DECIMAL(10,3)   NULL,
  direction         ENUM('longitudinal','transverse','short_transverse','not_stated')
                                     NOT NULL DEFAULT 'not_stated',

  -- ⑥ APPLICABLE STANDARD AND EDITION -------------------------------------
  standard_edition_id BIGINT UNSIGNED NULL, -- FK to a specific edition, not a designation

  -- ⑦ SOURCE REFERENCE ----------------------------------------------------
  source_id         BIGINT UNSIGNED NOT NULL,          -- ← NOT NULL: no value without a source
  source_locator    VARCHAR(255)    NULL,              -- 'Table 2', 'cl. 7.1', 'p. 14'

  -- ⑧ VERIFICATION STATUS -------------------------------------------------
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                                     NOT NULL DEFAULT 'pending_verification',
  verified_by_user_id BIGINT UNSIGNED NULL,
  verified_at       DATETIME        NULL,

  -- ⑨ REVISION DATE -------------------------------------------------------
  revision_date     DATE            NULL,

  notes             TEXT            NULL,
  created_at        DATETIME        NOT NULL,
  updated_at        DATETIME        NOT NULL,
  deleted_at        DATETIME        NULL,

  PRIMARY KEY (id),

  -- one value per fully-qualified context
  UNIQUE KEY uq_value_context (
    grade_id, property_id, product_form_id, condition_id,
    test_temperature_c, section_min_mm, section_max_mm,
    direction, value_type, standard_edition_id
  ),
  KEY idx_grade_prop (grade_id, property_id, verification_status),
  KEY idx_status (verification_status, revision_date),
  KEY idx_source (source_id),
  KEY idx_range (property_id, value_min, value_max),

  CONSTRAINT fk_gp_grade    FOREIGN KEY (grade_id)   REFERENCES bt_grades(id)      ON DELETE CASCADE,
  CONSTRAINT fk_gp_prop     FOREIGN KEY (property_id) REFERENCES bt_properties(id) ON DELETE RESTRICT,
  CONSTRAINT fk_gp_unit     FOREIGN KEY (unit_id)    REFERENCES bt_units(id)       ON DELETE RESTRICT,
  CONSTRAINT fk_gp_form     FOREIGN KEY (product_form_id) REFERENCES bt_product_forms(id) ON DELETE SET NULL,
  CONSTRAINT fk_gp_cond     FOREIGN KEY (condition_id)    REFERENCES bt_conditions(id)    ON DELETE SET NULL,
  CONSTRAINT fk_gp_edition  FOREIGN KEY (standard_edition_id) REFERENCES bt_standard_editions(id) ON DELETE SET NULL,
  CONSTRAINT fk_gp_source   FOREIGN KEY (source_id)  REFERENCES bt_sources(id)     ON DELETE RESTRICT,

  CONSTRAINT ck_gp_has_value CHECK (
    value_num IS NOT NULL OR value_min IS NOT NULL
    OR value_max IS NOT NULL OR value_text IS NOT NULL
  ),
  CONSTRAINT ck_gp_range CHECK (
    value_min IS NULL OR value_max IS NULL OR value_min <= value_max
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**How the brief's Task 4 list maps to columns:**

| Brief requirement | Column(s) |
|---|---|
| Value and unit | `value_num` / `value_min` / `value_max` / `value_text` + `unit_id` |
| Minimum, maximum or typical designation | `value_type` |
| Product form | `product_form_id` |
| Material condition | `condition_id` |
| Test temperature, where applicable | `test_temperature_c` |
| Applicable standard and edition | `standard_edition_id` → `bt_standard_editions` |
| Source reference | `source_id` (**NOT NULL**) + `source_locator` |
| Verification status | `verification_status` (+ `verified_by_user_id`, `verified_at`) |
| Revision date | `revision_date` |
| Unknown ⇒ NULL or Pending Verification | every context column nullable; status defaults to `pending_verification` |

Two extra columns — `section_min_mm`/`section_max_mm` and `direction` — are added
because mechanical properties of titanium mill products genuinely vary with section size
and test direction. Omitting them would force us to publish a number whose context we
cannot express, which the policy forbids.

### 4.3 `bt_composition` — chemistry per element

```sql
CREATE TABLE bt_composition (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  grade_id       BIGINT UNSIGNED NOT NULL,
  element_symbol VARCHAR(8)      NOT NULL,   -- 'Ti','Al','V','Fe','O','C','N','H','Pd','Mo','Ni'
  min_pct        DECIMAL(10,5)   NULL,
  max_pct        DECIMAL(10,5)   NULL,
  typical_pct    DECIMAL(10,5)   NULL,
  is_balance     TINYINT(1)      NOT NULL DEFAULT 0,
  is_residual    TINYINT(1)      NOT NULL DEFAULT 0,
  residual_scope ENUM('each','total','n/a') NOT NULL DEFAULT 'n/a',
  basis          ENUM('weight_percent','ppm') NOT NULL DEFAULT 'weight_percent',

  standard_edition_id BIGINT UNSIGNED NULL,
  source_id      BIGINT UNSIGNED NOT NULL,
  source_locator VARCHAR(255)    NULL,
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                                 NOT NULL DEFAULT 'pending_verification',
  verified_by_user_id BIGINT UNSIGNED NULL,
  verified_at    DATETIME        NULL,
  revision_date  DATE            NULL,
  notes          TEXT            NULL,
  created_at     DATETIME        NOT NULL,
  updated_at     DATETIME        NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_comp (grade_id, element_symbol, standard_edition_id, residual_scope),
  KEY idx_comp_status (verification_status),
  CONSTRAINT fk_comp_grade  FOREIGN KEY (grade_id)  REFERENCES bt_grades(id)  ON DELETE CASCADE,
  CONSTRAINT fk_comp_source FOREIGN KEY (source_id) REFERENCES bt_sources(id) ON DELETE RESTRICT,
  CONSTRAINT fk_comp_edition FOREIGN KEY (standard_edition_id) REFERENCES bt_standard_editions(id) ON DELETE SET NULL,
  CONSTRAINT ck_comp_range CHECK (min_pct IS NULL OR max_pct IS NULL OR min_pct <= max_pct)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> ⚠ **Copyright note.** Chemistry limits published *in* a standard are protected
> expression. This table exists for values we may lawfully hold (owner-supplied mill
> data, our own test reports, permission-granted sources) and for **internal**
> verification work. Bulk-copying composition tables out of ASTM/EN/ISO documents into
> public pages is prohibited — see [`TECHNICAL_DATA_POLICY.md`](TECHNICAL_DATA_POLICY.md) §5.

---

## 5. Catalog, grades and standards

### 5.1 Grades

```sql
CREATE TABLE bt_grades (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id            BIGINT UNSIGNED NULL,
  material_family_id BIGINT UNSIGNED NOT NULL,
  grade_key          VARCHAR(64)  NOT NULL,     -- 'ti-grade-5'
  designation        VARCHAR(100) NOT NULL,     -- 'Grade 5'
  uns_number         VARCHAR(16)  NULL,         -- 'R56400'
  alloy_designation  VARCHAR(100) NULL,         -- 'Ti-6Al-4V'
  alloy_type         VARCHAR(100) NULL,         -- 'Commercially Pure' | 'Alpha-Beta'
  alloy_system       ENUM('alpha','near_alpha','alpha_beta','beta','cp','unassigned')
                                   NOT NULL DEFAULT 'unassigned',
  status             ENUM('active','superseded','draft') NOT NULL DEFAULT 'draft',
  source_id          BIGINT UNSIGNED NULL,      -- source for the designation/UNS itself
  created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, deleted_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_grade_key (grade_key),
  UNIQUE KEY uq_post (post_id),
  KEY idx_uns (uns_number),
  KEY idx_family (material_family_id, status),
  CONSTRAINT fk_grade_family FOREIGN KEY (material_family_id) REFERENCES bt_material_families(id) ON DELETE RESTRICT,
  CONSTRAINT fk_grade_source FOREIGN KEY (source_id) REFERENCES bt_sources(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

```sql
CREATE TABLE bt_grade_aliases (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  grade_id        BIGINT UNSIGNED NOT NULL,
  system          ENUM('UNS','ASTM','AMS','ASME','EN','DIN','ISO','GB_T','JIS','trade','other') NOT NULL,
  designation     VARCHAR(100) NOT NULL,
  source_id       BIGINT UNSIGNED NOT NULL,
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                      NOT NULL DEFAULT 'pending_verification',
  notes           TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_alias (grade_id, system, designation),
  KEY idx_lookup (designation),
  CONSTRAINT fk_alias_grade  FOREIGN KEY (grade_id)  REFERENCES bt_grades(id)  ON DELETE CASCADE,
  CONSTRAINT fk_alias_source FOREIGN KEY (source_id) REFERENCES bt_sources(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

```sql
CREATE TABLE bt_grade_relations (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  grade_id       BIGINT UNSIGNED NOT NULL,
  related_grade_id BIGINT UNSIGNED NOT NULL,
  relation_type  ENUM('nominally_similar','same_uns','superseded_by','supersedes',
                      'lower_interstitial_variant','no_known_equivalent') NOT NULL,
  source_id      BIGINT UNSIGNED NOT NULL,
  caveat         TEXT NULL,
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                      NOT NULL DEFAULT 'pending_verification',
  PRIMARY KEY (id),
  UNIQUE KEY uq_rel (grade_id, related_grade_id, relation_type),
  CONSTRAINT fk_rel_a FOREIGN KEY (grade_id)         REFERENCES bt_grades(id) ON DELETE CASCADE,
  CONSTRAINT fk_rel_b FOREIGN KEY (related_grade_id) REFERENCES bt_grades(id) ON DELETE CASCADE,
  CONSTRAINT fk_rel_source FOREIGN KEY (source_id)   REFERENCES bt_sources(id) ON DELETE RESTRICT,
  CONSTRAINT ck_rel_self CHECK (grade_id <> related_grade_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> There is deliberately **no `equivalent_to` enum value**. The closest available is
> `nominally_similar`, which the UI renders with its mandatory `caveat`. This encodes
> the "standards are not automatically equivalent" rule structurally.

### 5.2 Standards and editions

```sql
CREATE TABLE bt_standards (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id      BIGINT UNSIGNED NULL,
  sdo          ENUM('ASTM','AMS','ASME','EN','DIN','ISO','GB_T','JIS','other') NOT NULL,
  designation  VARCHAR(100) NOT NULL,       -- 'B348'
  full_code    VARCHAR(150) NOT NULL,       -- 'ASTM B348'
  title        VARCHAR(500) NULL,           -- official title (short quotation, attributed)
  scope_summary TEXT        NULL,           -- OUR OWN WORDS, never copied text
  official_url VARCHAR(1000) NULL,
  status       ENUM('active','superseded','withdrawn','unknown') NOT NULL DEFAULT 'unknown',
  review_status ENUM('pending_verification','verified','rejected') NOT NULL DEFAULT 'pending_verification',
  source_id    BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_std (sdo, designation),
  UNIQUE KEY uq_std_post (post_id),
  KEY idx_review (review_status),
  CONSTRAINT fk_std_source FOREIGN KEY (source_id) REFERENCES bt_sources(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_standard_editions (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  standard_id  BIGINT UNSIGNED NOT NULL,
  edition_label VARCHAR(50)  NOT NULL,      -- '-19', ':2016', '2021'
  edition_year SMALLINT UNSIGNED NULL,
  is_current   TINYINT(1)   NOT NULL DEFAULT 0,
  superseded_by_edition_id BIGINT UNSIGNED NULL,
  source_id    BIGINT UNSIGNED NULL,
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                      NOT NULL DEFAULT 'pending_verification',
  PRIMARY KEY (id),
  UNIQUE KEY uq_edition (standard_id, edition_label),
  CONSTRAINT fk_ed_std    FOREIGN KEY (standard_id) REFERENCES bt_standards(id) ON DELETE CASCADE,
  CONSTRAINT fk_ed_source FOREIGN KEY (source_id)   REFERENCES bt_sources(id)   ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Separating edition from standard is what makes `bt_grade_properties.standard_edition_id`
meaningful: a property is bound to *ASTM B348-19*, never to *"ASTM B348"* in the abstract.

```sql
CREATE TABLE bt_standard_grades (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  standard_edition_id BIGINT UNSIGNED NOT NULL,
  grade_id            BIGINT UNSIGNED NOT NULL,
  designation_in_standard VARCHAR(100) NULL,   -- how THIS standard names the grade
  source_id  BIGINT UNSIGNED NOT NULL,
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                      NOT NULL DEFAULT 'pending_verification',
  PRIMARY KEY (id),
  UNIQUE KEY uq_sg (standard_edition_id, grade_id),
  CONSTRAINT fk_sg_ed    FOREIGN KEY (standard_edition_id) REFERENCES bt_standard_editions(id) ON DELETE CASCADE,
  CONSTRAINT fk_sg_grade FOREIGN KEY (grade_id)  REFERENCES bt_grades(id)  ON DELETE CASCADE,
  CONSTRAINT fk_sg_src   FOREIGN KEY (source_id) REFERENCES bt_sources(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

`bt_standard_products` follows the same shape, linking an edition to product forms.

### 5.3 Products

```sql
CREATE TABLE bt_products (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id            BIGINT UNSIGNED NULL,
  material_family_id BIGINT UNSIGNED NOT NULL,
  product_form_id    BIGINT UNSIGNED NOT NULL,
  product_key        VARCHAR(64)  NOT NULL,     -- 'titanium-bars-rods'
  catalog_number     VARCHAR(8)   NULL,         -- '01'..'09' from the prototype
  -- catalog scope, NOT stock on hand
  catalog_status     ENUM('available','by_inquiry','planned','future')
                                  NOT NULL DEFAULT 'by_inquiry',
  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, deleted_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_product_key (product_key),
  UNIQUE KEY uq_product_post (post_id),
  CONSTRAINT fk_pr_family FOREIGN KEY (material_family_id) REFERENCES bt_material_families(id) ON DELETE RESTRICT,
  CONSTRAINT fk_pr_form   FOREIGN KEY (product_form_id)    REFERENCES bt_product_forms(id)     ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> `catalog_status` is **not** an inventory field. It mirrors the prototype's own wording
> ("availability by inquiry", "Planned / by inquiry", "Future expansion ready") and
> describes whether we *list* the form. A column named `stock_qty` must never be added
> without verified inventory data.

```sql
CREATE TABLE bt_product_dimensions (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id  BIGINT UNSIGNED NOT NULL,
  dimension   ENUM('diameter','thickness','width','length','wall_thickness','outside_diameter','across_flats') NOT NULL,
  min_mm      DECIMAL(12,3) NULL,
  max_mm      DECIMAL(12,3) NULL,
  is_open_ended TINYINT(1)  NOT NULL DEFAULT 0,    -- e.g. '500+ mm'
  tolerance_note VARCHAR(255) NULL,                -- 'h9 / h11 / k11'
  source_id   BIGINT UNSIGNED NOT NULL,
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                      NOT NULL DEFAULT 'pending_verification',
  PRIMARY KEY (id),
  KEY idx_pd (product_id, dimension),
  CONSTRAINT fk_pd_product FOREIGN KEY (product_id) REFERENCES bt_products(id) ON DELETE CASCADE,
  CONSTRAINT fk_pd_source  FOREIGN KEY (source_id)  REFERENCES bt_sources(id)  ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_product_grades (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id BIGINT UNSIGNED NOT NULL,
  grade_id   BIGINT UNSIGNED NOT NULL,
  offer_status ENUM('listed','by_inquiry','not_listed') NOT NULL DEFAULT 'by_inquiry',
  source_id  BIGINT UNSIGNED NULL,
  notes TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pg (product_id, grade_id),
  CONSTRAINT fk_pg_product FOREIGN KEY (product_id) REFERENCES bt_products(id) ON DELETE CASCADE,
  CONSTRAINT fk_pg_grade   FOREIGN KEY (grade_id)   REFERENCES bt_grades(id)   ON DELETE CASCADE,
  CONSTRAINT fk_pg_source  FOREIGN KEY (source_id)  REFERENCES bt_sources(id)  ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 6. Industries and documents

```sql
CREATE TABLE bt_industries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id BIGINT UNSIGNED NULL,
  industry_key VARCHAR(64) NOT NULL,
  catalog_number VARCHAR(8) NULL,
  requires_regulatory_notice TINYINT(1) NOT NULL DEFAULT 0,  -- medical = 1
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id), UNIQUE KEY uq_ind (industry_key), UNIQUE KEY uq_ind_post (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_industry_grades (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  industry_id BIGINT UNSIGNED NOT NULL,
  grade_id    BIGINT UNSIGNED NOT NULL,
  rationale   TEXT NULL,                      -- a stated rationale IS a technical claim
  source_id   BIGINT UNSIGNED NULL,           -- NULL only permitted when rationale IS NULL
  verification_status ENUM('pending_verification','verified','rejected','superseded')
                      NOT NULL DEFAULT 'pending_verification',
  PRIMARY KEY (id), UNIQUE KEY uq_ig (industry_id, grade_id),
  CONSTRAINT fk_ig_ind    FOREIGN KEY (industry_id) REFERENCES bt_industries(id) ON DELETE CASCADE,
  CONSTRAINT fk_ig_grade  FOREIGN KEY (grade_id)    REFERENCES bt_grades(id)     ON DELETE CASCADE,
  CONSTRAINT fk_ig_source FOREIGN KEY (source_id)   REFERENCES bt_sources(id)    ON DELETE RESTRICT,
  -- DB-2: the old comment said "required when the rationale is a technical claim" but
  -- nothing enforced it. A rationale without a source is now rejected by the database.
  CONSTRAINT ck_ig_rationale_sourced CHECK (rationale IS NULL OR source_id IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id       BIGINT UNSIGNED NULL,
  doc_type      ENUM('datasheet','guide','comparison','form','certificate_template','other') NOT NULL,
  locale        VARCHAR(10)  NOT NULL,
  version       VARCHAR(32)  NULL,
  published_on  DATE         NULL,
  file_path     VARCHAR(500) NULL,            -- private path, NOT a public URL
  file_size     BIGINT UNSIGNED NULL,
  -- copyright gate, mirrors bt_sources
  copyright_status ENUM('own_work','public_domain','licensed_internal','permission_granted',
                        'permission_pending','proprietary_no_redistribution') NOT NULL DEFAULT 'permission_pending',
  redistribution_allowed TINYINT(1) NOT NULL DEFAULT 0,
  access_level  ENUM('public','email_gated','internal') NOT NULL DEFAULT 'internal',
  source_id     BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_gate (access_level, redistribution_allowed, copyright_status),
  CONSTRAINT fk_doc_source FOREIGN KEY (source_id) REFERENCES bt_sources(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

The delivery handler re-evaluates `access_level`, `redistribution_allowed` and
`copyright_status` on **every** request. Defaults are the restrictive values, so a
mis-configured record fails closed.

---

## 7. RFQ

```sql
CREATE TABLE bt_rfq (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference      VARCHAR(32)  NOT NULL,          -- 'RFQ-2026-000134'
  status         ENUM('draft','submitted','acknowledged','under_review',
                      'clarification_requested','quoted','won','lost','closed')
                               NOT NULL DEFAULT 'submitted',
  company_name   VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255) NOT NULL,
  email          VARCHAR(320) NOT NULL,
  phone          VARCHAR(64)  NULL,
  country        VARCHAR(100) NULL,
  industry_id    BIGINT UNSIGNED NULL,
  delivery_destination VARCHAR(255) NULL,
  required_date  DATE         NULL,
  documentation_requirements TEXT NULL,          -- e.g. 'EN 10204 3.1'
  notes          TEXT         NULL,
  locale         VARCHAR(10)  NOT NULL DEFAULT 'en',
  -- GDPR evidence
  consent_given  TINYINT(1)   NOT NULL DEFAULT 0,
  consent_text_hash CHAR(64)  NULL,
  consent_at     DATETIME     NULL,
  source_ip_hash CHAR(64)     NULL,              -- hashed, not raw
  user_agent     VARCHAR(500) NULL,
  anonymised_at  DATETIME     NULL,              -- retention enforcement
  assigned_user_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ref (reference),
  KEY idx_status (status, created_at),
  KEY idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_rfq_items (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rfq_id        BIGINT UNSIGNED NOT NULL,
  line_no       SMALLINT UNSIGNED NOT NULL,
  product_id    BIGINT UNSIGNED NULL,
  grade_id      BIGINT UNSIGNED NULL,
  -- free text preserved verbatim alongside the resolved IDs
  product_text  VARCHAR(255) NULL,
  grade_text    VARCHAR(255) NULL,
  dimensions_text VARCHAR(255) NULL,
  quantity_value DECIMAL(16,4) NULL,
  quantity_unit  VARCHAR(32)   NULL,
  condition_id  BIGINT UNSIGNED NULL,
  standard_edition_id BIGINT UNSIGNED NULL,
  estimated_mass_kg DECIMAL(16,4) NULL,          -- from the weight calculator
  mass_basis_note VARCHAR(255) NULL,             -- density source + caveat
  item_notes    TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_line (rfq_id, line_no),
  CONSTRAINT fk_item_rfq FOREIGN KEY (rfq_id) REFERENCES bt_rfq(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bt_rfq_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rfq_id BIGINT UNSIGNED NOT NULL,
  event_type ENUM('created','status_changed','note_added','email_sent','assigned','anonymised') NOT NULL,
  from_status VARCHAR(32) NULL,
  to_status   VARCHAR(32) NULL,
  actor_user_id BIGINT UNSIGNED NULL,
  payload JSON NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id), KEY idx_rfq_ev (rfq_id, created_at),
  CONSTRAINT fk_ev_rfq FOREIGN KEY (rfq_id) REFERENCES bt_rfq(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Both the resolved IDs *and* the raw text the user typed are stored: the resolved IDs
drive analytics, the raw text preserves exactly what the customer asked for, which
matters in a procurement dispute.

---

## 8. Translations, search, suppliers

```sql
CREATE TABLE bt_i18n_strings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  entity_type VARCHAR(64) NOT NULL,     -- 'grade','product','property','unit','industry',...
  entity_id   BIGINT UNSIGNED NOT NULL,
  field       VARCHAR(64) NOT NULL,     -- 'label','description','scope_summary','notes'
  locale      VARCHAR(10) NOT NULL,     -- 'en','fa-IR'
  value       TEXT NOT NULL,
  updated_by_user_id BIGINT UNSIGNED NULL,
  updated_at  DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_i18n (entity_type, entity_id, field, locale),
  KEY idx_locale (locale, entity_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Only labels and prose live here. **No numeric column is ever translated** — that is the
structural guarantee behind principle P6.

```sql
CREATE TABLE bt_search_index (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  entity_type VARCHAR(32) NOT NULL,
  entity_id   BIGINT UNSIGNED NOT NULL,
  locale      VARCHAR(10) NOT NULL,
  title       VARCHAR(500) NOT NULL,
  body        MEDIUMTEXT NULL,
  normalised  MEDIUMTEXT NULL,          -- ي→ی, ك→ک, ZWNJ stripped, digits folded to Latin
  designations TEXT NULL,               -- all aliases concatenated for tolerant matching
  family_id   BIGINT UNSIGNED NULL,
  form_id     BIGINT UNSIGNED NULL,
  has_verified_data TINYINT(1) NOT NULL DEFAULT 0,
  updated_at  DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_idx (entity_type, entity_id, locale),
  FULLTEXT KEY ft_search (title, normalised, designations)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Suppliers (Phase 5, internal only).** `bt_suppliers`, `bt_supplier_contacts`,
`bt_supplier_capabilities` (family × form × grade), each with `source_id`,
`last_verified_at` and `review_interval_months`. No public REST route, excluded from
`bt_search_index`, `noindex`. Not created until Q13 is answered and a GDPR lawful basis
is documented.

---

## 9. Seed data (designations only)

On activation, seed **identifiers and structure, never property values**:

| Seeded | Count | Source |
|---|---|---|
| Material family: Titanium | 1 | Project scope |
| Product forms + products | 9 | Prototype **[V]** |
| Grades (designation, UNS, alloy type) | 9 | Prototype **[V]** |
| Standards (ASTM, designation + scope) | 8 | Prototype **[V]**, `review_status = pending_verification` |
| Industries | 8 | Prototype **[V]** |
| Units | ~25 | SI reference |
| Property dictionary | ~30 | Engineering reference |
| Conditions | ~6 | Owner brief **[V]** (annealed, STA, hot-rolled, cold-drawn) |
| `bt_sources` rows for every seed origin | ~4 | This repository |

**The only numeric property values loaded at seed time** are the three tensile figures
from the owner's `IN001` brief (Grade 2 ≥ 400 MPa, Grade 5 895–1000 MPa, Grade 23
860–965 MPa), inserted as:

```
value_type = 'min' | 'range'
product_form_id    = NULL      -- brief does not state it
condition_id       = NULL      -- brief lists four conditions without binding the values
test_temperature_c = NULL
standard_edition_id= NULL
source_id          = <IN001 brief>
source_locator     = 'Grades row'
verification_status= 'pending_verification'
revision_date      = '2026-11-29'
```

This is the schema doing exactly what the policy demands: carry what we were given,
assert nothing we were not.

---

## 10. Migrations, integrity and operations

### 10.1 Migration strategy

- Versioned, numbered, **forward-only** migrations in `plugins/behinteck-core/migrations/`.
  This is the single canonical location, referenced identically by `README.md` and by the
  `.gitignore` exception that keeps `*.sql` migration files tracked. There is no top-level
  `db/migrations/` directory.
- A migration is a PHP class; it may execute an accompanying `NNNN_name.sql` file held in
  the same directory for long DDL. Both are reviewable source code and are committed.
- Each is idempotent and records itself in `bt_migrations (version, applied_at, checksum)`.
- Run via WP-CLI (`wp behinteck migrate`) in local → staging → production order.
- `dbDelta()` is used only where it is safe; **foreign keys and CHECK constraints are
  applied with explicit `ALTER TABLE`**, because `dbDelta()` does not handle them.
- No destructive migration without a verified backup and owner sign-off.

### 10.2 Integrity rules enforced in the database

1. **Mandatory sourcing.** Six tables declare `source_id BIGINT UNSIGNED NOT NULL`:
   `bt_grade_properties`, `bt_composition`, `bt_grade_aliases`, `bt_grade_relations`,
   `bt_standard_grades`, `bt_product_dimensions`. These are the tables that carry a
   technical assertion, so a row cannot physically exist without provenance.
2. **Optional but constrained sourcing.** Six further tables declare `source_id … NULL`
   because the row may be a structural/editorial fact rather than a technical claim:
   `bt_grades`, `bt_standards`, `bt_standard_editions`, `bt_product_grades`,
   `bt_industry_grades`, `bt_documents`. **All twelve now carry a foreign key to
   `bt_sources`**, so a non-NULL value can never dangle.
3. `bt_industry_grades` additionally enforces
   `CHECK (rationale IS NULL OR source_id IS NOT NULL)` — a stated rationale is a
   technical claim and must be sourced.
4. Composite `UNIQUE` on the full property context prevents silent duplicates.
5. `CHECK` constraints: at least one value present; `min ≤ max`; no self-relation.
6. `ON DELETE RESTRICT` on sources, units, properties — reference data cannot vanish
   under live values. (`bt_grades.source_id` uses `SET NULL`: losing the provenance of a
   *designation* must not delete the grade record itself.)
7. Audit tables are insert-only, enforced at three levels — see §10.2.1.

#### 10.2.1 Append-only enforcement for audit tables

`bt_verification_log` and `bt_rfq_events` are the project's evidence trail. "Append-only
by convention" is not good enough, so enforcement is layered. **Defence 1 alone was the
state of the previous revision; defences 2 and 3 are added here.**

| # | Layer | Mechanism |
|---|---|---|
| 1 | **Application** | Repositories expose `append()` only. No `update()`/`delete()` method exists on `VerificationLogRepository` or `RfqEventRepository`. Enforced by an interface and an architecture test |
| 2 | **Privilege** | The runtime DB user is granted `SELECT, INSERT` on these two tables and nothing else. A separate migration role holds DDL rights and is not used by the web application |
| 3 | **Database** | `BEFORE UPDATE` and `BEFORE DELETE` triggers raise `SQLSTATE '45000'`, so even a privileged session cannot silently rewrite history |

```sql
-- Defence 2: least privilege for the application user (run by the DBA, not a migration)
REVOKE UPDATE, DELETE ON behinteck.bt_verification_log FROM 'bt_app'@'%';
REVOKE UPDATE, DELETE ON behinteck.bt_rfq_events       FROM 'bt_app'@'%';
GRANT  SELECT, INSERT  ON behinteck.bt_verification_log TO   'bt_app'@'%';
GRANT  SELECT, INSERT  ON behinteck.bt_rfq_events       TO   'bt_app'@'%';

-- Defence 3: triggers (one BEFORE UPDATE + one BEFORE DELETE per audit table)
CREATE TRIGGER trg_vlog_no_update BEFORE UPDATE ON bt_verification_log
FOR EACH ROW SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'bt_verification_log is append-only: UPDATE is forbidden';

CREATE TRIGGER trg_vlog_no_delete BEFORE DELETE ON bt_verification_log
FOR EACH ROW SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'bt_verification_log is append-only: DELETE is forbidden';

CREATE TRIGGER trg_rfqev_no_update BEFORE UPDATE ON bt_rfq_events
FOR EACH ROW SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'bt_rfq_events is append-only: UPDATE is forbidden';

CREATE TRIGGER trg_rfqev_no_delete BEFORE DELETE ON bt_rfq_events
FOR EACH ROW SIGNAL SQLSTATE '45000'
  SET MESSAGE_TEXT = 'bt_rfq_events is append-only: DELETE is forbidden';
```

**Acknowledged limitations — do not overstate this control.**

- A user with `SUPER`/`TRIGGER` privileges can drop the triggers. This raises the cost of
  tampering and makes it visible; it does not make tampering impossible.
- Triggers do not survive a `DROP TABLE`, a logical restore from dump, or a replica
  rebuild. Migration `0002` must re-create them, and a startup health check must assert
  all four exist and report loudly if any is missing.
- Binary-log retention is the real forensic backstop; triggers are a guardrail.
- GDPR erasure of RFQ personal data is handled by **anonymising `bt_rfq`** (nulling
  identity columns, setting `anonymised_at`), **never** by deleting `bt_rfq_events`.
  Erasure and append-only audit are therefore not in conflict.

**Required tests (Phase 2):** `UPDATE` on each audit table raises `45000`; `DELETE` on
each raises `45000`; the application DB user lacks `UPDATE`/`DELETE` grants; all four
triggers exist after a fresh migration run.

### 10.3 Indexing summary

Range queries (`idx_range` on `property_id, value_min, value_max`), status sweeps for
the verification queue (`idx_status`), designation lookup (`idx_lookup` on aliases),
and the `FULLTEXT` index for search. Index choices are revisited against real query
plans after Phase 2.

### 10.4 Backup & retention

Nightly full logical backup plus binlog point-in-time recovery; encrypted at rest;
restore tested quarterly. RFQ personal data anonymised after the retention period
(Q17 **[?]**) by nulling identity columns and setting `anonymised_at`, while keeping
line items for statistics.

### 10.5 Estimated scale

| Table | Rows at launch | Rows at 3 years |
|---|---|---|
| `bt_grades` | 9 | ~200 (multi-metal) |
| `bt_grade_properties` | ~30 | 20k–60k |
| `bt_composition` | ~100 | 3k–8k |
| `bt_standards` / editions | 8 / ~10 | ~300 / ~600 |
| `bt_rfq` + items | 0 | low thousands |
| `bt_search_index` | ~60 | ~5k |

Comfortably within MySQL's capability — correctness, not volume, is the engineering
challenge here.

---

## 11. Open database questions

| # | Question | Tracked as |
|---|---|---|
| D1 | Store imperial alongside SI, or convert at display time? | Q12 |
| D2 | Collation: `utf8mb4_unicode_520_ci` vs `utf8mb4_0900_ai_ci` — confirm MySQL version | Q5 |
| D3 | Are RFQ attachments in scope for v1 (drives `bt_rfq_attachments`)? | Q14 |
| D4 | Is the supplier dataset importable under GDPR, and on what basis? | Q13 |
| D5 | Retention period for RFQ personal data | Q17 |
| D6 | Do we hold licensed standards, enabling `verified` composition rows at all? | Q8 |
