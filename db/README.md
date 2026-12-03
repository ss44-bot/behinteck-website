# BEHINTECK Database — B1 Development Runtime

**Status:** created 2026-12-02 under the owner's B1 approval.
**Engine (development):** SQLite 3.40 via Node.js 22 `node:sqlite` (zero external dependencies).
**Production target (unchanged):** MySQL 8.0+ / InnoDB / utf8mb4, future WordPress/PHP integration.

This directory is the **executable** counterpart of `docs/DATABASE_PLAN.md`. The
plan is the design; this is the running database.

---

## 1. Contents

| Path | Tracked? | Purpose |
|---|---|---|
| `migrations/001_initial_schema.sql` | ✅ git | Canonical portable DDL (34 tables, 25 indexes, 2 triggers) |
| `migrate.js` | ✅ git | Forward-only, checksum-verified migration runner |
| `seed.js` | ✅ git | Idempotent identifier/reference seed |
| `verify.js` | ✅ git | Integrity, FK, record-count and data-quality evidence pack |
| `backup.js` | ✅ git | `VACUUM INTO` backup, manifest, guarded restore |
| `rebuild.js` | ✅ git | Deterministic fresh-session rebuild (`migrate` + `seed` + `verify` + `backup`) |
| `behinteck.sqlite` | ❌ git-ignored | The live development database |
| `backups/` | ❌ git-ignored | Timestamped snapshots + `.manifest.json` sidecars |

`.gitignore` was extended with explicit rules so `*.sql` migrations stay tracked
while `*.sqlite`, `*.sqlite-wal`, `*.sqlite-shm` and `db/backups/` never enter Git.

## 2. Quick start

```bash
node db/migrate.js status      # applied / pending / drift
node db/migrate.js up          # apply pending migrations (transactional)
node db/migrate.js verify      # fail if an applied file was edited on disk
node db/seed.js                # idempotent; safe to re-run
node db/verify.js              # full evidence pack; exit 0 = PASS
node db/backup.js create pre-change
node db/backup.js list
```

Override the database path with `BEHINTECK_DB=/path/to/file.sqlite`.

## 3. Migration policy

1. **Forward-only.** There is no `down`. To undo, restore a backup and roll forward.
2. **One file per version**, named `NNN_short_name.sql`, applied in lexical order.
3. **Transactional.** Each file runs inside `BEGIN IMMEDIATE … COMMIT`; any error
   rolls the whole file back — a half-applied schema cannot exist.
4. **Checksum-pinned.** `bt_schema_migrations` stores SHA-256 of each applied file.
   `node db/migrate.js verify` fails if an applied file is edited. Never edit an
   applied migration; add a new one.
5. **Additive by default.** New columns/tables only. Destructive changes
   (DROP, type narrowing, data rewrites) require separate owner approval.
6. **Portable by construction.** Rules in §4.

## 4. MySQL 8 portability contract

The canonical DDL is deliberately written in the intersection of SQLite and MySQL 8:

| Concern | B1 (SQLite) | MySQL 8 target | Migration note |
|---|---|---|---|
| Enumerations | `VARCHAR` + `CHECK (col IN (…))` | same (MySQL 8.0.16+ enforces CHECK) | Direct port; or convert to `ENUM` after review |
| Booleans | `INTEGER` + `CHECK IN (0,1)` | `TINYINT(1)` | Mechanical substitution |
| Decimals | `NUMERIC` | `DECIMAL(p,s)` with precision documented in comments | `(20,8)` for property values, `(10,5)` for chemistry, `(16,4)` for quantities |
| JSON | `TEXT` + `CHECK (json_valid(col))` | `JSON` | Column type change only |
| Timestamps | ISO-8601 UTC `TEXT` | `DATETIME` (UTC) | `STR_TO_DATE` / app-side parse; always UTC |
| Auto-increment PK | `INTEGER PRIMARY KEY AUTOINCREMENT` | `BIGINT UNSIGNED AUTO_INCREMENT` | Direct |
| Unique with NULLs | expression index `IFNULL(col,0)` | generated column + unique index | One documented rewrite per such index |
| Append-only audit | `BEFORE UPDATE/DELETE` triggers using `RAISE(ABORT,…)` | equivalent triggers using `SIGNAL SQLSTATE '45000'` | Trigger body only |
| Identifiers/prefix | `bt_` | `bt_` (or `{$wpdb->prefix}bt_`) | Unchanged |

**MySQL-specific features we intentionally did NOT use in B1:** `ENUM`,
`UNSIGNED`, `ON UPDATE CURRENT_TIMESTAMP`, `FULLTEXT` (search will use a
portable token table until production), engine/charset clauses.

`bt_search_index.normalised` carries the same role in both engines; in MySQL it
additionally gets a FULLTEXT index as `docs/DATABASE_PLAN.md` §8 specifies.

## 5. Backup & recovery procedure

**What is protected:** the live `db/behinteck.sqlite` and everything in it.
**What is NOT backed up by Git:** the database itself — it is git-ignored.
Backups are therefore the only recovery path for data.

### Create a backup
```bash
node db/backup.js create <label>          # e.g. pre-migration, post-seed-clean
```
- Uses `VACUUM INTO` → single consistent file, safe while the app is running.
- Writes `db/backups/behinteck-<ISO>-<label>.sqlite` plus a `.manifest.json`
  containing SHA-256, byte size, `integrity_check`, applied migrations and
  table counts.

### Verify backups
```bash
node db/backup.js list      # re-hashes each file and compares to its manifest
```
A `checksum MISMATCH!` means the backup file was altered — do not restore it.

### Restore (destructive — approval required)
```bash
node db/backup.js restore <file> --yes-i-understand
```
Guard rails, in order:
1. Refuses without `--yes-i-understand` (exit 3).
2. Runs `PRAGMA integrity_check` on the backup; aborts if not `ok` (exit 4).
3. Takes a fresh `pre-restore` safety snapshot of the current live DB.
4. Removes stale `-wal`/`-shm`, copies the snapshot into place.

Restore was **drilled on a temporary copy** on 2026-12-02: integrity `ok`,
19 grades present after restore, refusal path confirmed (exit 3).

### Recommended cadence
| Trigger | Action |
|---|---|
| Before any migration | `node db/backup.js create pre-<NNN>` |
| After a successful seed / data-entry session | `node db/backup.js create post-<label>` |
| Before any restore | automatic (`pre-restore`) |
| Retention | keep ≥ the last 10 labelled snapshots; copy off-sandbox for durability |

## 6. Data-integrity rules enforced by the schema

- `bt_grade_properties.source_id` and `bt_composition.source_id` are **NOT NULL** —
  no technical value can exist without a source.
- Every technical row carries `verification_status` (default `pending_verification`)
  and `revision_date`.
- `bt_verification_log` is **append-only**, enforced by triggers
  (UPDATE and DELETE both raise and abort — tested).
- `bt_grade_relations` has **no `equivalent_to`** value; the closest is
  `nominally_similar`, which requires a `caveat`. Blanket equivalency is
  structurally impossible.
- `bt_industry_grades` rejects a rationale without a source
  (`CHECK (rationale IS NULL OR source_id IS NOT NULL)`).
- `bt_documents` defaults to `access_level='internal'`,
  `redistribution_allowed=0`, `copyright_status='permission_pending'` — it fails closed.
- `bt_grades` / `bt_products` use soft deletes (`deleted_at`).
- `bt_standard_products` records **product-form scope only**. It asserts nothing
  about certification, compliance or grade coverage.

## 7. What is deliberately absent (data gaps)

| Gap | Reason | Unblocks when |
|---|---|---|
| `bt_composition` = 0 | No owner-supplied chemistry; ASTM/EN tables are copyrighted and must not be bulk-copied | Lawful source (mill certs, licensed data) + technical reviewer |
| `bt_standard_grades` = 0 | "Grade covered by standard X" is compliance-adjacent and edition-specific | Edition-level verification against licensed standards |
| `bt_standard_editions` = 0 | Only AMS 4928 Rev X / W are corroborated; others unverified | Standards register completion |
| `bt_product_grades` = 0 | No approved grade×form availability matrix | Owner commercial/technical decision |
| `bt_grade_relations` = 0 | Similarity/equivalence needs a named source | Technical review |
| `bt_industry_grades` = 0 | Application rationales are technical claims needing sources | Technical content phase with citations |
| `bt_product_dimensions` = 0 | Only the IN001 Grade 5 bar dimensions are owner-supplied; no verified per-form ranges | Verification + owner approval to publish |
| `bt_documents` = 0 | No redistributable technical documents exist | Owner-supplied or permission-granted files |
| Supplier tables | GDPR / internal-only; no public directory | Q13 decision + documented lawful basis |
| Persian technical prose | Machine translation not acceptable (Q16) | Named human technical translator |
| `bt_users` login credentials | No approved admin account yet | Application/auth phase |

## 8. Deviations from `docs/DATABASE_PLAN.md` (all additive)

1. `bt_sources.source_key` — stable natural key so seeds are idempotent.
2. `bt_grades.verification_status`, `bt_grades.revision_date` — master prompt §5A
   requires both on material grades; the original DDL had only `source_id`.
3. `bt_standards.notes` — per-record uncertainty capture.
4. `bt_standard_products.standard_edition_id` is **nullable**, and a surrogate
   `standard_id` FK was added: identifier-level form scope can be recorded before
   an edition is verified.
5. `bt_i18n_strings.review_status` — Persian strings are draft pending Q16.
6. `bt_users` / `bt_audit_log` — standalone B1 authentication and audit;
   maps to WordPress users/capabilities in the PHP deployment.
7. `bt_rfq.status` uses the master execution prompt §12 workflow (10 statuses),
   superseding the draft enum in `DATABASE_PLAN.md` §7.
8. `bt_elements`, `bt_rfq_attachments`, `bt_industry_products` added as
   first-class tables (the plan referenced them as "same shape").

## 9. Evidence produced on 2026-12-02

- Fresh build from zero: `migrate up` (3 ms) → `seed` (490 inserts) → `verify` PASS.
- `PRAGMA integrity_check` = `ok`; `PRAGMA foreign_key_check` = no violations.
- Seed idempotency: 2nd run inserted 0 rows, 490 already present.
- Migration drift detection: editing an applied file is caught (exit 3);
  restoring the file returns to `OK`.
- Append-only triggers: UPDATE and DELETE on `bt_verification_log` both abort.
- Backup: 483,328 bytes, integrity `ok`, checksum verified; restore drill PASS.
- Full table counts: `node db/verify.js` (or `--json` for machine-readable).
---

## 8. Seed Idempotency & Runtime Persistence

### 8.1 Reference-Data Idempotency vs. Full Database-State Idempotency
- **Reference/identifier data is idempotent:** Re-running `node db/seed.js` uses natural-key lookups and `INSERT OR IGNORE` (`bt_grade_aliases`), inserting `0` duplicate reference rows.
- **Audit log is intentionally append-only:** Each execution of `node db/seed.js` appends `1` `seed` row to `bt_audit_log` with the current timestamp. Therefore, `db/seed.js` is idempotent for **reference data**, not for **full database state** (total rows increase by `1` per re-run due to `bt_audit_log`).

### 8.2 Runtime Persistence & Fresh-Session Reconstruction
- **Ephemeral git-ignored artifacts:** In this environment, `db/*.sqlite` (`-wal`, `-shm`) and `db/backups/` are git-ignored and do **not** persist across session boundaries.
- **Tracked rebuild inputs:** All essential rebuild inputs (`db/migrations/001_initial_schema.sql`, `db/migrate.js`, `db/seed.js`, `db/verify.js`, `db/backup.js`, `db/rebuild.js`) are tracked in Git.
- **Automated reconstruction:** A fresh session can reconstruct and verify the database without manual intervention by running:
  ```bash
  node db/rebuild.js
  ```
- **Prototype data boundary:** Do **not** store real customer, supplier, or RFQ information in this prototype database.
