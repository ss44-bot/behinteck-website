# MySQL 8 Portability Report (Static Assessment)

**Assessment status:** **STATIC ASSESSMENT ONLY — NOT RUNTIME-TESTED.**
No MySQL 8 / MariaDB server binary (`mysqld`, `mysql`, `mariadbd`) is installed in this sandbox. Nothing in this report claims direct, zero-edit execution against MySQL 8.

**Source reviewed:** `db/migrations/001_initial_schema.sql` (33 `CREATE TABLE` statements + 1 `bt_schema_migrations` created by `db/migrate.js` = 34 tables; 3 `CREATE UNIQUE INDEX`, 22 `CREATE INDEX`, 2 `CREATE TRIGGER`, 60 `REFERENCES` foreign keys, 63 `CHECK (` constraints).

---

## 1. Summary of Portability

| Category | Count / Scope | Portable as-is? | Required MySQL 8 translation |
|---|---|---|---|
| Table structure & relational model | 34 tables, 60 FKs | **Yes (conceptually)** | InnoDB engine, `utf8mb4_unicode_ci` charset/collation |
| Primary keys (`INTEGER PRIMARY KEY AUTOINCREMENT`) | 33 occurrences (+1 in `bt_schema_migrations`) | **No** | `BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY` |
| `TEXT` columns | 69 occurrences | **Partial** | MySQL `TEXT` cannot be indexed without prefix length or `UNIQUE` key; convert short codes/keys/slugs/statuses to `VARCHAR(n)` |
| `NUMERIC` columns | 16 occurrences | **Partial** | MySQL `NUMERIC` defaults to `DECIMAL(10,0)` (integer!). Must specify explicit precision, e.g. `DECIMAL(18,6)` |
| `CHECK (json_valid(...))` | 6 occurrences | **No** | Use native `JSON` column type or `CHECK (JSON_VALID(col))` |
| `IFNULL(...)` in unique expression indexes | 5 occurrences | **No** | MySQL 8 supports functional indexes `((IFNULL(col, 0)))` with double parentheses, or generated columns; syntax differs from SQLite |
| Append-only triggers (`RAISE(ABORT, ...)`) | 2 triggers on `bt_verification_log` | **No** | `SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '...'` inside `BEFORE UPDATE` / `BEFORE DELETE FOR EACH ROW` |
| Migration runner (`db/migrate.js`) | `BEGIN IMMEDIATE`, `PRAGMA` | **No** | MySQL `START TRANSACTION` (DDL auto-commits in MySQL!), `mysql2`/PDO driver, `INFORMATION_SCHEMA` checks |
| Seed / Backup (`db/seed.js`, `db/backup.js`) | `INSERT OR IGNORE`, `VACUUM INTO` | **No** | `INSERT IGNORE INTO`, `mysqldump --single-transaction` |

---

## 2. Table-by-Table & Object-by-Object Assessment

All 34 tables use standard relational design (surrogate integer PKs, explicit FKs, `NOT NULL`, `CHECK` enums). None rely on SQLite `ROWID` tricks, `WITHOUT ROWID`, virtual tables, or FTS5.

### 2.1 Tables Requiring Type / Index Translation
- **Every `bt_*` table (34/34):** Replace `INTEGER PRIMARY KEY AUTOINCREMENT` with `BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY`.
- **Tables with `TEXT` in `UNIQUE` or `INDEX` keys** (`bt_sources`, `bt_material_families`, `bt_units`, `bt_properties`, `bt_product_forms`, `bt_conditions`, `bt_elements`, `bt_grades`, `bt_grade_aliases`, `bt_products`, `bt_standards`, `bt_industries`, `bt_i18n_strings`, `bt_users`, `bt_rfq`, `bt_documents`, `bt_schema_migrations`): MySQL 8 rejects `UNIQUE(text_col)` without a prefix length. In MySQL 8 DDL, all identifier/slug/key/email/status columns must be `VARCHAR(64)`–`VARCHAR(255)` (or `VARCHAR(512)` for URLs).
- **Tables with `NUMERIC` (`bt_units`, `bt_grade_properties`, `bt_composition`, `bt_product_dimensions`, `bt_rfq_items`):** In SQLite `NUMERIC` is dynamic affinity; in MySQL 8 `NUMERIC` is `DECIMAL(10,0)` which truncates decimals. Must be `DECIMAL(18,6)` (or appropriate precision).
- **Tables with `json_valid(...)` (`bt_standards`, `bt_documents`, `bt_rfq_items`, `bt_audit_log`, `bt_verification_log`):** 6 `CHECK` constraints use `json_valid(col)`. In MySQL 8, use `JSON` type (enforces validity natively) or `CHECK (JSON_VALID(col))`.

### 2.2 Indexes (25 total: 3 `UNIQUE INDEX`, 22 `INDEX`)
- **20 standard indexes:** Portable once indexed `TEXT` columns are `VARCHAR(n)`.
- **5 expression / `IFNULL` unique indexes** (e.g. `IFNULL(product_form_id, 0)` on `bt_grade_properties`, `IFNULL(edition_id, 0)`): SQLite allows `CREATE UNIQUE INDEX ... ON tbl(a, IFNULL(b, 0))`. MySQL 8 requires either `((IFNULL(b, 0)))` functional index syntax or a `STORED`/`VIRTUAL` generated column indexed normally.

### 2.3 Triggers (2 total)
- `trg_bt_verification_log_no_update` and `trg_bt_verification_log_no_delete`: Both use SQLite-only `SELECT RAISE(ABORT, '...')`.
- **MySQL 8 equivalent:** `BEFORE UPDATE` / `BEFORE DELETE` `FOR EACH ROW BEGIN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '...'; END;`

### 2.4 Foreign Keys & Constraints (60 FKs, 63 `CHECK`s)
- All 60 `REFERENCES ... ON DELETE ...` clauses are standard SQL and portable to InnoDB.
- MySQL 8.0.16+ enforces `CHECK` constraints (earlier MySQL 5.7 parsed and ignored them).

### 2.5 Migrations & Operational Scripts
- `db/migrate.js`: Uses `BEGIN IMMEDIATE` (SQLite) and `node:sqlite`. Note that in MySQL 8, **DDL statements (`CREATE TABLE`, `ALTER TABLE`) cause an implicit commit**, so multi-statement migrations cannot be rolled back atomically in a single transaction as they are in SQLite.
- `db/backup.js`: Uses `VACUUM INTO` (SQLite-only). MySQL 8 equivalent is `mysqldump --single-transaction --routines --triggers`.
