#!/usr/bin/env node
/**
 * BEHINTECK — migration runner (B1, zero external dependencies)
 *
 * Usage:
 *   node db/migrate.js status           show applied / pending migrations
 *   node db/migrate.js up               apply all pending migrations (transactional)
 *   node db/migrate.js up --to 001      apply up to and including version 001
 *   node db/migrate.js verify           re-checksum applied files, detect drift
 *
 * Target database: process.env.BEHINTECK_DB or ./db/behinteck.sqlite
 *
 * Safety properties:
 *   - Each migration runs inside a single BEGIN IMMEDIATE transaction; a failure
 *     rolls the whole file back. No half-applied schema.
 *   - Applied files are recorded with SHA-256. `verify` fails loudly if an
 *     already-applied file is edited (forward-only discipline).
 *   - Never destructive: there is no `down`. Rollback = restore from backup
 *     (see db/backup.js) and roll forward.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const DB_PATH = process.env.BEHINTECK_DB || path.join(__dirname, 'behinteck.sqlite');

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const now = () => new Date().toISOString();

function listMigrations() {
  return fs.readdirSync(MIGRATIONS_DIR)
    .filter((f) => /^\d{3}_[a-z0-9_]+\.sql$/.test(f))
    .sort()
    .map((file) => {
      const body = fs.readFileSync(path.join(MIGRATIONS_DIR, file));
      return { version: file.slice(0, 3), file, checksum: sha256(body), body: body.toString('utf8') };
    });
}

function openDb() { 
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  db.exec(`CREATE TABLE IF NOT EXISTS bt_schema_migrations (
             version     VARCHAR(8)  PRIMARY KEY,
             filename    VARCHAR(255) NOT NULL,
             checksum    CHAR(64)    NOT NULL,
             applied_at  TEXT        NOT NULL,
             duration_ms INTEGER     NOT NULL)`);
  return db;
}

function applied(db) {
  const rows = db.prepare('SELECT version, filename, checksum, applied_at FROM bt_schema_migrations ORDER BY version').all();
  return new Map(rows.map((r) => [r.version, r]));
}

function cmdStatus(db) {
  const done = applied(db);
  const all = listMigrations();
  console.log(`Database: ${DB_PATH}`);
  console.log(`Migrations directory: ${MIGRATIONS_DIR}\n`);
  if (all.length === 0) console.log('  (no migration files found)');
  for (const m of all) {
    const a = done.get(m.version);
    const state = !a ? 'PENDING' : a.checksum === m.checksum ? 'applied' : 'DRIFT!';
    console.log(`  [${state.padEnd(7)}] ${m.file}${a ? `  (${a.applied_at})` : ''}`);
  }
  const orphans = [...done.values()].filter((a) => !all.find((m) => m.version === a.version));
  for (const o of orphans) console.log(`  [ORPHAN ] ${o.filename} — applied but file missing`);
  const pending = all.filter((m) => !done.has(m.version)).length;
  console.log(`\n${done.size} applied, ${pending} pending, ${orphans.length} orphaned.`);
  return pending === 0 && orphans.length === 0 ? 0 : 1;
}

function cmdUp(db, target) {
  const done = applied(db);
  const pending = listMigrations().filter((m) => !done.has(m.version) && (!target || m.version <= target));
  if (pending.length === 0) { console.log('Nothing to apply — schema is up to date.'); return 0; }

  for (const m of pending) {
    const t0 = Date.now();
    process.stdout.write(`Applying ${m.file} ... `);
    db.exec('BEGIN IMMEDIATE;');
    try {
      db.exec(m.body);
      const ms = Date.now() - t0;
      db.prepare(`INSERT INTO bt_schema_migrations (version, filename, checksum, applied_at, duration_ms)
                  VALUES (?,?,?,?,?)`).run(m.version, m.file, m.checksum, now(), ms);
      db.exec('COMMIT;');
      console.log(`ok (${ms} ms)`);
    } catch (err) {
      db.exec('ROLLBACK;');
      console.error(`FAILED\n  ${err.message}\n  Migration rolled back. Database unchanged.`);
      return 2;
    }
  }
  console.log(`\n${pending.length} migration(s) applied.`);
  return 0;
}

function cmdVerify(db) {
  const done = applied(db);
  const all = listMigrations();
  let bad = 0;
  for (const m of all) {
    const a = done.get(m.version);
    if (a && a.checksum !== m.checksum) {
      console.error(`DRIFT: ${m.file} changed after it was applied (recorded ${a.checksum.slice(0, 12)}…, now ${m.checksum.slice(0, 12)}…)`);
      bad++;
    }
  }
  if (bad === 0) console.log(`OK — ${done.size} applied migration(s) match their files on disk.`);
  return bad === 0 ? 0 : 3;
}

const [cmd, ...rest] = process.argv.slice(2);
const toIdx = rest.indexOf('--to');
const target = toIdx >= 0 ? rest[toIdx + 1] : null;

if (!['status', 'up', 'verify'].includes(cmd)) {
  console.error('Usage: node db/migrate.js <status|up|verify> [--to NNN]');
  process.exit(64);
}

const db = openDb();
let code;
if (cmd === 'status') code = cmdStatus(db);
else if (cmd === 'up') code = cmdUp(db, target);
else code = cmdVerify(db);
db.close();
process.exit(code);