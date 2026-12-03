-- =============================================================================
-- BEHINTECK — Migration 001 — Initial schema
-- -----------------------------------------------------------------------------
-- Canonical, portable relational schema for the Titanium Intelligence Platform.
--
-- Portability contract
--   * Written in standard SQL. No MySQL ENUM, no MySQL-only functions.
--   * Enumerations are VARCHAR/TEXT + CHECK constraints (MySQL 8 enforces CHECK).
--   * Booleans are INTEGER 0/1 + CHECK (maps to MySQL TINYINT(1)).
--   * JSON payloads are TEXT with json_valid() CHECK (maps to MySQL JSON).
--   * NUMERIC columns map to MySQL DECIMAL with the documented precision.
--   * Timestamps are ISO-8601 UTC TEXT (maps to MySQL DATETIME in UTC).
--   * Identifiers use the bt_ prefix exactly as docs/DATABASE_PLAN.md.
--
-- Deviations from docs/DATABASE_PLAN.md (all additive, all documented in
-- db/README.md):
--   * bt_sources.source_key            — stable natural key for idempotent seeds.
--   * bt_grades.verification_status    — required by master prompt §5A.
--   * bt_grades.revision_date          — required by master prompt §5A.
--   * bt_standards.notes               — per-record uncertainty capture.
--   * bt_standard_products.standard_edition_id is NULLABLE — an identifier-level
--     form-scope association may be recorded before an edition is verified.
--   * bt_i18n_strings.review_status    — fa strings are draft pending Q16 review.
--   * bt_users / bt_audit_log          — standalone B1 auth (maps to WP users in
--     the future WordPress/PHP deployment).
--   * bt_rfq.status uses the master execution prompt §12 workflow (10 statuses),
--     superseding the draft enum in DATABASE_PLAN.md §7.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Identity & access (B1 standalone; maps to WordPress users in production)
-- -----------------------------------------------------------------------------
CREATE TABLE bt_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      VARCHAR(64)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,                 -- NULL = non-login service account
  display_name  VARCHAR(190) NULL,
  role          VARCHAR(32)  NOT NULL DEFAULT 'viewer'
                  CHECK (role IN ('system','admin','editor','viewer')),
  is_active     INTEGER      NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  last_login_at TEXT         NULL,
  created_at    TEXT         NOT NULL,
  updated_at    TEXT         NOT NULL
);

-- -----------------------------------------------------------------------------
-- Traceability core
-- -----------------------------------------------------------------------------
CREATE TABLE bt_sources (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  source_key       VARCHAR(64)  NOT NULL UNIQUE,   -- B1 extension, seed-stable key
  source_type      VARCHAR(32)  NOT NULL CHECK (source_type IN
                     ('standard','mill_certificate','mill_datasheet','supplier_datasheet',
                      'handbook','journal_paper','test_report','website','owner_supplied','other')),
  title            VARCHAR(500) NOT NULL,
  publisher        VARCHAR(255) NULL,
  designation      VARCHAR(100) NULL,
  edition_year     INTEGER      NULL,
  edition_label    VARCHAR(50)  NULL,
  identifier       VARCHAR(255) NULL,              -- DOI / ISBN / internal ref
  url              VARCHAR(1000) NULL,
  accessed_on      TEXT         NULL,
  copyright_status VARCHAR(32)  NOT NULL DEFAULT 'permission_pending' CHECK (copyright_status IN
                     ('own_work','public_domain','licensed_internal','permission_granted',
                      'permission_pending','proprietary_no_redistribution')),
  redistribution_allowed INTEGER NOT NULL DEFAULT 0 CHECK (redistribution_allowed IN (0,1)),
  licence_note     TEXT         NULL,
  reliability      VARCHAR(16)  NOT NULL DEFAULT 'unassessed'
                     CHECK (reliability IN ('primary','secondary','tertiary','unassessed')),
  review_interval_months INTEGER NULL,
  last_reviewed_on TEXT         NULL,
  notes            TEXT         NULL,
  created_at       TEXT         NOT NULL,
  updated_at       TEXT         NOT NULL
);
CREATE INDEX idx_sources_type        ON bt_sources (source_type);
CREATE INDEX idx_sources_designation ON bt_sources (designation, edition_year);
CREATE INDEX idx_sources_copyright   ON bt_sources (copyright_status, redistribution_allowed);

CREATE TABLE bt_verification_log (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type   VARCHAR(64) NOT NULL,              -- 'grade_property' | 'composition' | ...
  entity_id     INTEGER     NOT NULL,
  from_status   VARCHAR(32) NULL,
  to_status     VARCHAR(32) NOT NULL,
  old_value     TEXT        NULL CHECK (old_value IS NULL OR json_valid(old_value)),
  new_value     TEXT        NULL CHECK (new_value IS NULL OR json_valid(new_value)),
  actor_user_id INTEGER     NOT NULL REFERENCES bt_users(id) ON DELETE RESTRICT,
  actor_role    VARCHAR(64) NULL,
  reason        TEXT        NULL,
  created_at    TEXT        NOT NULL
);
CREATE INDEX idx_verlog_entity ON bt_verification_log (entity_type, entity_id, created_at);
CREATE INDEX idx_verlog_actor  ON bt_verification_log (actor_user_id, created_at);

-- Append-only enforcement (docs/DATABASE_PLAN.md §3.2)
CREATE TRIGGER trg_verlog_no_update BEFORE UPDATE ON bt_verification_log
BEGIN
  SELECT RAISE(ABORT, 'bt_verification_log is append-only: UPDATE forbidden');
END;
CREATE TRIGGER trg_verlog_no_delete BEFORE DELETE ON bt_verification_log
BEGIN
  SELECT RAISE(ABORT, 'bt_verification_log is append-only: DELETE forbidden');
END;

-- -----------------------------------------------------------------------------
-- Reference tables
-- -----------------------------------------------------------------------------
CREATE TABLE bt_material_families (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  family_key VARCHAR(64) NOT NULL UNIQUE,          -- 'titanium'
  parent_id  INTEGER     NULL REFERENCES bt_material_families(id) ON DELETE RESTRICT,
  sort_order INTEGER     NOT NULL DEFAULT 0
);

CREATE TABLE bt_units (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  code         VARCHAR(32)  NOT NULL UNIQUE,       -- 'MPa','GPa','%','g/cm3','W/m-K'
  label        VARCHAR(100) NOT NULL,
  quantity     VARCHAR(64)  NOT NULL,             -- 'stress','density','temperature',...
  si_base_code VARCHAR(32)  NOT NULL,             -- canonical unit for this quantity
  to_si_factor NUMERIC      NOT NULL DEFAULT 1,   -- MySQL: DECIMAL(24,12)
  to_si_offset NUMERIC      NOT NULL DEFAULT 0    -- for °C/°F
);

CREATE TABLE bt_properties (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  prop_key      VARCHAR(100) NOT NULL UNIQUE,     -- 'tensile_strength_ultimate'
  symbol        VARCHAR(32)  NULL,                -- 'Rm'
  category      VARCHAR(32)  NOT NULL CHECK (category IN
                  ('mechanical','physical','thermal','electrical','corrosion','fabrication','other')),
  default_unit_id INTEGER    NULL REFERENCES bt_units(id) ON DELETE SET NULL,
  is_temperature_dependent INTEGER NOT NULL DEFAULT 0 CHECK (is_temperature_dependent IN (0,1)),
  is_form_dependent        INTEGER NOT NULL DEFAULT 1 CHECK (is_form_dependent IN (0,1)),
  sort_order    INTEGER      NOT NULL DEFAULT 0
);

CREATE TABLE bt_product_forms (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  form_key VARCHAR(64) NOT NULL UNIQUE            -- 'bar','sheet','plate','tube',...
);

CREATE TABLE bt_conditions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  condition_key VARCHAR(64) NOT NULL UNIQUE       -- 'annealed','sta','hot_rolled',...
);

CREATE TABLE bt_elements (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  symbol        VARCHAR(8)  NOT NULL UNIQUE,      -- 'Ti','Al','V','Fe','O','Pd','Ru'...
  name          VARCHAR(64) NOT NULL,
  atomic_number INTEGER     NULL,
  category      VARCHAR(16) NOT NULL DEFAULT 'other'
                  CHECK (category IN ('base','alloying','interstitial','residual','other'))
);

-- -----------------------------------------------------------------------------
-- Grades
-- -----------------------------------------------------------------------------
CREATE TABLE bt_grades (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id            INTEGER      NULL UNIQUE,    -- future WordPress post mapping
  material_family_id INTEGER      NOT NULL REFERENCES bt_material_families(id) ON DELETE RESTRICT,
  grade_key          VARCHAR(64)  NOT NULL UNIQUE,   -- 'ti-grade-5'
  designation        VARCHAR(100) NOT NULL,          -- 'Grade 5'
  uns_number         VARCHAR(16)  NULL,              -- 'R56400'
  alloy_designation  VARCHAR(100) NULL,              -- 'Ti-6Al-4V'
  alloy_type         VARCHAR(100) NULL,              -- 'Commercially Pure' | 'Alpha-Beta'
  alloy_system       VARCHAR(16)  NOT NULL DEFAULT 'unassigned' CHECK (alloy_system IN
                       ('alpha','near_alpha','alpha_beta','beta','cp','unassigned')),
  status             VARCHAR(16)  NOT NULL DEFAULT 'draft'
                       CHECK (status IN ('active','superseded','draft')),
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                       ('pending_verification','verified','manufacturer_published',
                        'secondary_reference','conflicting_sources','not_available','rejected','superseded')),
  revision_date      TEXT         NULL,
  source_id          INTEGER      NULL REFERENCES bt_sources(id) ON DELETE SET NULL,
  notes              TEXT         NULL,
  created_at         TEXT         NOT NULL,
  updated_at         TEXT         NOT NULL,
  deleted_at         TEXT         NULL
);
CREATE INDEX idx_grades_uns    ON bt_grades (uns_number);
CREATE INDEX idx_grades_family ON bt_grades (material_family_id, status);

CREATE TABLE bt_grade_aliases (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_id        INTEGER      NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  system          VARCHAR(16)  NOT NULL CHECK (system IN
                    ('UNS','ASTM','AMS','ASME','EN','DIN','ISO','GB_T','JIS','trade','other')),
  designation     VARCHAR(100) NOT NULL,
  source_id       INTEGER      NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                    ('pending_verification','verified','rejected','superseded')),
  notes           TEXT         NULL,
  UNIQUE (grade_id, system, designation)
);
CREATE INDEX idx_alias_lookup ON bt_grade_aliases (designation);

CREATE TABLE bt_grade_relations (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_id         INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  related_grade_id INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  relation_type    VARCHAR(32) NOT NULL CHECK (relation_type IN
                     ('nominally_similar','same_uns','superseded_by','supersedes',
                      'lower_interstitial_variant','no_known_equivalent')),
  source_id        INTEGER NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  caveat           TEXT    NULL,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                     ('pending_verification','verified','rejected','superseded')),
  UNIQUE (grade_id, related_grade_id, relation_type),
  CHECK (grade_id <> related_grade_id)
);

-- -----------------------------------------------------------------------------
-- Standards & editions
-- -----------------------------------------------------------------------------
CREATE TABLE bt_standards (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id      INTEGER      NULL UNIQUE,
  sdo          VARCHAR(16)  NOT NULL CHECK (sdo IN
                 ('ASTM','AMS','ASME','EN','DIN','ISO','GB_T','JIS','other')),
  designation  VARCHAR(100) NOT NULL,              -- 'B348'
  full_code    VARCHAR(150) NOT NULL,              -- 'ASTM B348'
  title        VARCHAR(500) NULL,                  -- official title (short quotation, attributed)
  scope_summary TEXT        NULL,                  -- OUR OWN WORDS, never copied text
  official_url VARCHAR(1000) NULL,
  status       VARCHAR(16)  NOT NULL DEFAULT 'unknown'
                 CHECK (status IN ('active','superseded','withdrawn','unknown')),
  review_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (review_status IN
                 ('pending_verification','verified','rejected')),
  source_id    INTEGER      NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  notes        TEXT         NULL,
  created_at   TEXT         NOT NULL,
  updated_at   TEXT         NOT NULL,
  UNIQUE (sdo, designation)
);
CREATE INDEX idx_standards_review ON bt_standards (review_status);

CREATE TABLE bt_standard_editions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  standard_id   INTEGER     NOT NULL REFERENCES bt_standards(id) ON DELETE CASCADE,
  edition_label VARCHAR(50) NOT NULL,              -- '-19', ':2016', 'W'
  edition_year  INTEGER     NULL,
  is_current    INTEGER     NOT NULL DEFAULT 0 CHECK (is_current IN (0,1)),
  superseded_by_edition_id INTEGER NULL REFERENCES bt_standard_editions(id) ON DELETE SET NULL,
  source_id     INTEGER     NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                    ('pending_verification','verified','rejected','superseded')),
  notes         TEXT        NULL,
  UNIQUE (standard_id, edition_label)
);

-- Grade coverage inside a specific edition. Deliberately EMPTY at seed time:
-- recording that a grade is "covered by" a standard is a compliance-adjacent
-- claim that requires edition-specific technical verification.
CREATE TABLE bt_standard_grades (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  standard_edition_id INTEGER NOT NULL REFERENCES bt_standard_editions(id) ON DELETE CASCADE,
  grade_id            INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  designation_in_standard VARCHAR(100) NULL,
  source_id           INTEGER NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                        ('pending_verification','verified','rejected','superseded')),
  UNIQUE (standard_edition_id, grade_id)
);

-- Product-form scope. edition NULL = identifier-level scope association only.
CREATE TABLE bt_standard_products (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  standard_id         INTEGER NOT NULL REFERENCES bt_standards(id) ON DELETE CASCADE,
  standard_edition_id INTEGER NULL REFERENCES bt_standard_editions(id) ON DELETE CASCADE,
  product_form_id     INTEGER NOT NULL REFERENCES bt_product_forms(id) ON DELETE RESTRICT,
  source_id           INTEGER NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                        ('pending_verification','verified','rejected','superseded')),
  notes               TEXT NULL
);
CREATE UNIQUE INDEX ux_std_prod ON bt_standard_products
  (standard_id, IFNULL(standard_edition_id, 0), product_form_id);

-- -----------------------------------------------------------------------------
-- Catalog products
-- -----------------------------------------------------------------------------
CREATE TABLE bt_products (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id            INTEGER      NULL UNIQUE,
  material_family_id INTEGER      NOT NULL REFERENCES bt_material_families(id) ON DELETE RESTRICT,
  product_form_id    INTEGER      NOT NULL REFERENCES bt_product_forms(id) ON DELETE RESTRICT,
  product_key        VARCHAR(64)  NOT NULL UNIQUE,   -- 'titanium-bars-rods'
  catalog_number     VARCHAR(8)   NULL,
  catalog_status     VARCHAR(16)  NOT NULL DEFAULT 'by_inquiry'
                       CHECK (catalog_status IN ('available','by_inquiry','planned','future')),
  sort_order         INTEGER      NOT NULL DEFAULT 0,
  created_at         TEXT         NOT NULL,
  updated_at         TEXT         NOT NULL,
  deleted_at         TEXT         NULL
);

CREATE TABLE bt_product_dimensions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id  INTEGER NOT NULL REFERENCES bt_products(id) ON DELETE CASCADE,
  dimension   VARCHAR(24) NOT NULL CHECK (dimension IN
                ('diameter','thickness','width','length','wall_thickness','outside_diameter','across_flats')),
  min_mm      NUMERIC NULL,
  max_mm      NUMERIC NULL,
  is_open_ended INTEGER NOT NULL DEFAULT 0 CHECK (is_open_ended IN (0,1)),
  tolerance_note VARCHAR(255) NULL,
  source_id   INTEGER NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                ('pending_verification','verified','rejected','superseded'))
);
CREATE INDEX idx_pd ON bt_product_dimensions (product_id, dimension);

CREATE TABLE bt_product_grades (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id   INTEGER NOT NULL REFERENCES bt_products(id) ON DELETE CASCADE,
  grade_id     INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  offer_status VARCHAR(16) NOT NULL DEFAULT 'by_inquiry'
                 CHECK (offer_status IN ('listed','by_inquiry','not_listed')),
  source_id    INTEGER NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  notes        TEXT NULL,
  UNIQUE (product_id, grade_id)
);

-- -----------------------------------------------------------------------------
-- Technical data — the traceability-critical core
-- -----------------------------------------------------------------------------
CREATE TABLE bt_grade_properties (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_id          INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  property_id       INTEGER NOT NULL REFERENCES bt_properties(id) ON DELETE RESTRICT,

  -- ① VALUE AND UNIT
  value_num         NUMERIC NULL,                  -- MySQL: DECIMAL(20,8)
  value_min         NUMERIC NULL,
  value_max         NUMERIC NULL,
  value_text        VARCHAR(255) NULL,
  unit_id           INTEGER NULL REFERENCES bt_units(id) ON DELETE RESTRICT,

  -- ② MINIMUM / MAXIMUM / TYPICAL DESIGNATION
  value_type        VARCHAR(16) NOT NULL CHECK (value_type IN
                      ('min','max','typical','nominal','range','single','balance')),

  -- ③ PRODUCT FORM / ④ CONDITION / ⑤ TEST TEMPERATURE
  product_form_id   INTEGER NULL REFERENCES bt_product_forms(id) ON DELETE SET NULL,
  condition_id      INTEGER NULL REFERENCES bt_conditions(id) ON DELETE SET NULL,
  test_temperature_c NUMERIC NULL,

  section_min_mm    NUMERIC NULL,
  section_max_mm    NUMERIC NULL,
  direction         VARCHAR(16) NOT NULL DEFAULT 'not_stated' CHECK (direction IN
                      ('longitudinal','transverse','short_transverse','not_stated')),

  -- ⑥ APPLICABLE STANDARD AND EDITION
  standard_edition_id INTEGER NULL REFERENCES bt_standard_editions(id) ON DELETE SET NULL,

  -- ⑦ SOURCE REFERENCE (NOT NULL: no value without a source)
  source_id         INTEGER NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  source_locator    VARCHAR(255) NULL,

  -- ⑧ VERIFICATION STATUS / ⑨ REVISION DATE
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                        ('pending_verification','verified','rejected','superseded')),
  verified_by_user_id INTEGER NULL REFERENCES bt_users(id) ON DELETE SET NULL,
  verified_at       TEXT NULL,
  revision_date     TEXT NULL,

  notes             TEXT NULL,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  deleted_at        TEXT NULL,

  CHECK (value_num IS NOT NULL OR value_min IS NOT NULL
         OR value_max IS NOT NULL OR value_text IS NOT NULL),
  CHECK (value_min IS NULL OR value_max IS NULL OR value_min <= value_max)
);
CREATE UNIQUE INDEX ux_gp_context ON bt_grade_properties (
  grade_id, property_id, IFNULL(product_form_id,0), IFNULL(condition_id,0),
  IFNULL(test_temperature_c,-99999), IFNULL(section_min_mm,-1), IFNULL(section_max_mm,-1),
  direction, value_type, IFNULL(standard_edition_id,0));
CREATE INDEX idx_gp_grade_prop ON bt_grade_properties (grade_id, property_id, verification_status);
CREATE INDEX idx_gp_status     ON bt_grade_properties (verification_status, revision_date);
CREATE INDEX idx_gp_source     ON bt_grade_properties (source_id);
CREATE INDEX idx_gp_range      ON bt_grade_properties (property_id, value_min, value_max);

CREATE TABLE bt_composition (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  grade_id       INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  element_symbol VARCHAR(8) NOT NULL,
  min_pct        NUMERIC NULL,
  max_pct        NUMERIC NULL,
  typical_pct    NUMERIC NULL,
  is_balance     INTEGER NOT NULL DEFAULT 0 CHECK (is_balance IN (0,1)),
  is_residual    INTEGER NOT NULL DEFAULT 0 CHECK (is_residual IN (0,1)),
  residual_scope VARCHAR(8) NOT NULL DEFAULT 'n/a' CHECK (residual_scope IN ('each','total','n/a')),
  basis          VARCHAR(16) NOT NULL DEFAULT 'weight_percent'
                   CHECK (basis IN ('weight_percent','ppm')),
  standard_edition_id INTEGER NULL REFERENCES bt_standard_editions(id) ON DELETE SET NULL,
  source_id      INTEGER NOT NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  source_locator VARCHAR(255) NULL,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                     ('pending_verification','verified','rejected','superseded')),
  verified_by_user_id INTEGER NULL REFERENCES bt_users(id) ON DELETE SET NULL,
  verified_at    TEXT NULL,
  revision_date  TEXT NULL,
  notes          TEXT NULL,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  CHECK (min_pct IS NULL OR max_pct IS NULL OR min_pct <= max_pct)
);
CREATE UNIQUE INDEX ux_comp ON bt_composition
  (grade_id, element_symbol, IFNULL(standard_edition_id,0), residual_scope);
CREATE INDEX idx_comp_status ON bt_composition (verification_status);

-- -----------------------------------------------------------------------------
-- Industries & documents
-- -----------------------------------------------------------------------------
CREATE TABLE bt_industries (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id       INTEGER NULL UNIQUE,
  industry_key  VARCHAR(64) NOT NULL UNIQUE,
  catalog_number VARCHAR(8) NULL,
  requires_regulatory_notice INTEGER NOT NULL DEFAULT 0 CHECK (requires_regulatory_notice IN (0,1)),
  sort_order    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE bt_industry_grades (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  industry_id  INTEGER NOT NULL REFERENCES bt_industries(id) ON DELETE CASCADE,
  grade_id     INTEGER NOT NULL REFERENCES bt_grades(id) ON DELETE CASCADE,
  rationale    TEXT NULL,
  source_id    INTEGER NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                     ('pending_verification','verified','rejected','superseded')),
  UNIQUE (industry_id, grade_id),
  CHECK (rationale IS NULL OR source_id IS NOT NULL)
);

CREATE TABLE bt_industry_products (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  industry_id  INTEGER NOT NULL REFERENCES bt_industries(id) ON DELETE CASCADE,
  product_id   INTEGER NOT NULL REFERENCES bt_products(id) ON DELETE CASCADE,
  rationale    TEXT NULL,
  source_id    INTEGER NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  verification_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (verification_status IN
                     ('pending_verification','verified','rejected','superseded')),
  UNIQUE (industry_id, product_id),
  CHECK (rationale IS NULL OR source_id IS NOT NULL)
);

CREATE TABLE bt_documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id       INTEGER NULL UNIQUE,
  doc_type      VARCHAR(24) NOT NULL CHECK (doc_type IN
                  ('datasheet','guide','comparison','form','certificate_template','other')),
  locale        VARCHAR(10) NOT NULL,
  version       VARCHAR(32) NULL,
  published_on  TEXT NULL,
  file_path     VARCHAR(500) NULL,                 -- private path, NOT a public URL
  file_size     INTEGER NULL,
  copyright_status VARCHAR(32) NOT NULL DEFAULT 'permission_pending' CHECK (copyright_status IN
                    ('own_work','public_domain','licensed_internal','permission_granted',
                     'permission_pending','proprietary_no_redistribution')),
  redistribution_allowed INTEGER NOT NULL DEFAULT 0 CHECK (redistribution_allowed IN (0,1)),
  access_level  VARCHAR(16) NOT NULL DEFAULT 'internal'
                  CHECK (access_level IN ('public','email_gated','internal')),
  source_id     INTEGER NULL REFERENCES bt_sources(id) ON DELETE RESTRICT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX idx_doc_gate ON bt_documents (access_level, redistribution_allowed, copyright_status);

CREATE TABLE bt_document_relations (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  document_id INTEGER NOT NULL REFERENCES bt_documents(id) ON DELETE CASCADE,
  entity_type VARCHAR(32) NOT NULL,
  entity_id   INTEGER NOT NULL,
  UNIQUE (document_id, entity_type, entity_id)
);

-- -----------------------------------------------------------------------------
-- RFQ workflow (master execution prompt §12 statuses)
-- -----------------------------------------------------------------------------
CREATE TABLE bt_rfq (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  reference      VARCHAR(32) NOT NULL UNIQUE,      -- 'RFQ-2026-000134'
  status         VARCHAR(32) NOT NULL DEFAULT 'new_inquiry' CHECK (status IN
                   ('new_inquiry','under_review','technical_clarification','supplier_inquiry',
                    'quotation_in_progress','quotation_sent','negotiation','won','lost','closed')),
  company_name   VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255) NOT NULL,
  email          VARCHAR(320) NOT NULL,
  phone          VARCHAR(64)  NULL,
  country        VARCHAR(100) NULL,
  industry_id    INTEGER      NULL REFERENCES bt_industries(id) ON DELETE SET NULL,
  delivery_destination VARCHAR(255) NULL,
  required_date  TEXT         NULL,
  documentation_requirements TEXT NULL,
  notes          TEXT         NULL,
  locale         VARCHAR(10)  NOT NULL DEFAULT 'en',
  consent_given  INTEGER      NOT NULL DEFAULT 0 CHECK (consent_given IN (0,1)),
  consent_text_hash CHAR(64)  NULL,
  consent_at     TEXT         NULL,
  source_ip_hash CHAR(64)     NULL,
  user_agent     VARCHAR(500) NULL,
  anonymised_at  TEXT         NULL,
  assigned_user_id INTEGER    NULL REFERENCES bt_users(id) ON DELETE SET NULL,
  created_at     TEXT         NOT NULL,
  updated_at     TEXT         NOT NULL
);
CREATE INDEX idx_rfq_status ON bt_rfq (status, created_at);
CREATE INDEX idx_rfq_email  ON bt_rfq (email);

CREATE TABLE bt_rfq_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  rfq_id        INTEGER NOT NULL REFERENCES bt_rfq(id) ON DELETE CASCADE,
  line_no       INTEGER NOT NULL,
  product_id    INTEGER NULL REFERENCES bt_products(id) ON DELETE SET NULL,
  grade_id      INTEGER NULL REFERENCES bt_grades(id) ON DELETE SET NULL,
  product_text  VARCHAR(255) NULL,
  grade_text    VARCHAR(255) NULL,
  dimensions_text VARCHAR(255) NULL,
  quantity_value NUMERIC NULL,
  quantity_unit  VARCHAR(32) NULL,
  condition_id  INTEGER NULL REFERENCES bt_conditions(id) ON DELETE SET NULL,
  standard_edition_id INTEGER NULL REFERENCES bt_standard_editions(id) ON DELETE SET NULL,
  estimated_mass_kg NUMERIC NULL,
  mass_basis_note VARCHAR(255) NULL,
  item_notes    TEXT NULL,
  UNIQUE (rfq_id, line_no)
);

CREATE TABLE bt_rfq_events (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  rfq_id        INTEGER NOT NULL REFERENCES bt_rfq(id) ON DELETE CASCADE,
  event_type    VARCHAR(24) NOT NULL CHECK (event_type IN
                  ('created','status_changed','note_added','email_sent','assigned',
                   'anonymised','attachment_added')),
  from_status   VARCHAR(32) NULL,
  to_status     VARCHAR(32) NULL,
  actor_user_id INTEGER NULL REFERENCES bt_users(id) ON DELETE SET NULL,
  payload       TEXT NULL CHECK (payload IS NULL OR json_valid(payload)),
  created_at    TEXT NOT NULL
);
CREATE INDEX idx_rfq_ev ON bt_rfq_events (rfq_id, created_at);

CREATE TABLE bt_rfq_attachments (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  rfq_id        INTEGER NOT NULL REFERENCES bt_rfq(id) ON DELETE CASCADE,
  original_name VARCHAR(255) NOT NULL,
  stored_name   VARCHAR(255) NOT NULL,
  mime_type     VARCHAR(127) NOT NULL,
  size_bytes    INTEGER NOT NULL,
  sha256        CHAR(64) NOT NULL,
  storage_path  VARCHAR(500) NOT NULL,             -- private, never web-served directly
  scan_status   VARCHAR(16) NOT NULL DEFAULT 'pending'
                  CHECK (scan_status IN ('pending','clean','rejected')),
  uploaded_at   TEXT NOT NULL
);

-- -----------------------------------------------------------------------------
-- i18n & search
-- -----------------------------------------------------------------------------
CREATE TABLE bt_i18n_strings (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type VARCHAR(64) NOT NULL,
  entity_id   INTEGER NOT NULL,
  field       VARCHAR(64) NOT NULL,
  locale      VARCHAR(10) NOT NULL,
  value       TEXT NOT NULL,
  review_status VARCHAR(24) NOT NULL DEFAULT 'pending_verification' CHECK (review_status IN
                ('pending_verification','verified','rejected')),
  updated_by_user_id INTEGER NULL REFERENCES bt_users(id) ON DELETE SET NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE (entity_type, entity_id, field, locale)
);
CREATE INDEX idx_i18n_locale ON bt_i18n_strings (locale, entity_type);

CREATE TABLE bt_search_index (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type   VARCHAR(32) NOT NULL,
  entity_id     INTEGER NOT NULL,
  locale        VARCHAR(10) NOT NULL,
  title         VARCHAR(500) NOT NULL,
  body          TEXT NULL,
  normalised    TEXT NULL,
  designations  TEXT NULL,
  family_id     INTEGER NULL,
  form_id       INTEGER NULL,
  has_verified_data INTEGER NOT NULL DEFAULT 0 CHECK (has_verified_data IN (0,1)),
  updated_at    TEXT NOT NULL,
  UNIQUE (entity_type, entity_id, locale)
);

-- -----------------------------------------------------------------------------
-- Admin audit trail
-- -----------------------------------------------------------------------------
CREATE TABLE bt_audit_log (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id INTEGER NULL REFERENCES bt_users(id) ON DELETE SET NULL,
  action        VARCHAR(64) NOT NULL,               -- 'create','update','delete','login',...
  entity_type   VARCHAR(64) NOT NULL,
  entity_id     INTEGER NULL,
  old_value     TEXT NULL CHECK (old_value IS NULL OR json_valid(old_value)),
  new_value     TEXT NULL CHECK (new_value IS NULL OR json_valid(new_value)),
  ip_hash       CHAR(64) NULL,
  created_at    TEXT NOT NULL
);
CREATE INDEX idx_audit_entity ON bt_audit_log (entity_type, entity_id, created_at);
CREATE INDEX idx_audit_actor  ON bt_audit_log (actor_user_id, created_at);