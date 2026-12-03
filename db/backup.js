#!/usr/bin/env node
/**
 * BEHINTECK — backup & recovery (B1)
 *
 *   node db/backup.js create [label]   consistent online backup + manifest
 *   node db/backup.js list             list available backups
 *   node db/backup.js restore <file>   restore (refuses without --yes-i-understand)
 *
 * Backups use SQLite's VACUUM INTO, which produces a single consistent file
 * even while the application is running (no torn pages, WAL-safe). Each backup
 * is written to db/backups/ (git-ignored) with a .manifest.json sidecar holding
 * the SHA-256, migration version, integrity_check result and row counts.
 *
 * Recovery procedure is documented in db/README.md §5.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = process.env.BEHINTECK_DB || path.join(__dirname, 'behinteck.sqlite');
const BACKUP_DIR = process.env.BEHINTECK_BACKUP_DIR || path.join(__dirname, 'backups');
const sha256File = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function create(label) {
  if (!fs.existsSync(DB_PATH)) { console.error(`No database at ${DB_PATH}`); return 2; }
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeLabel = (label || 'manual').replace(/[^a-z0-9_-]/gi, '_');
  const file = path.join(BACKUP_DIR, `behinteck-${stamp}-${safeLabel}.sqlite`);

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');
  // VACUUM INTO cannot run inside a transaction and produces a clean, compacted,
  // consistent snapshot including committed WAL content.
  db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const integrity = db.prepare('PRAGMA integrity_check').all().map((r) => r.integrity_check);
  const migrations = db.prepare('SELECT version, filename, checksum FROM bt_schema_migrations ORDER BY version').all();
  const tables = db.prepare(
    `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`).all();
  const counts = {};
  for (const { name } of tables) counts[name] = db.prepare(`SELECT COUNT(*) n FROM "${name}"`).get().n;
  db.close();

  const manifest = {
    created_at: new Date().toISOString(),
    source_database: DB_PATH,
    backup_file: path.basename(file),
    sha256: sha256File(file),
    bytes: fs.statSync(file).size,
    integrity_check: integrity,
    migrations,
    table_counts: counts,
    restore_command: `node db/backup.js restore ${path.basename(file)} --yes-i-understand`,
  };
  fs.writeFileSync(file + '.manifest.json', JSON.stringify(manifest, null, 2));
  console.log(`Backup created: ${file}`);
  console.log(`  sha256: ${manifest.sha256}`);
  console.log(`  bytes:  ${manifest.bytes}`);
  console.log(`  integrity: ${integrity.join(', ')}`);
  console.log(`  migrations: ${migrations.map((m) => m.version).join(', ') || '(none)'}`);
  return 0;
}

function list() {
  if (!fs.existsSync(BACKUP_DIR)) { console.log('No backups directory yet.'); return 0; }
  const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.endsWith('.sqlite')).sort();
  if (!files.length) { console.log('No backups found.'); return 0; }
  for (const f of files) {
    const mf = path.join(BACKUP_DIR, f + '.manifest.json');
    let extra = '';
    if (fs.existsSync(mf)) {
      const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
      const current = sha256File(path.join(BACKUP_DIR, f));
      extra = ` | ${m.bytes} bytes | integrity=${m.integrity_check.join(',')} | checksum ${current === m.sha256 ? 'OK' : 'MISMATCH!'}`;
    }
    console.log(`  ${f}${extra}`);
  }
  return 0;
}

function restore(file, confirmed) {
  const src = path.isAbsolute(file) ? file : path.join(BACKUP_DIR, file);
  if (!fs.existsSync(src)) { console.error(`Backup not found: ${src}`); return 2; }
  if (!confirmed) {
    console.error('REFUSED. Restore overwrites the live database and is irreversible.');
    console.error('Re-run with --yes-i-understand after taking a fresh backup of the current state.');
    return 3;
  }
  // Verify backup integrity before touching the live DB.
  const check = new DatabaseSync(src);
  const integrity = check.prepare('PRAGMA integrity_check').all().map((r) => r.integrity_check);
  check.close();
  if (integrity.length !== 1 || integrity[0] !== 'ok') {
    console.error(`Backup failed integrity_check (${integrity.join(', ')}). Restore aborted.`);
    return 4;
  }
  // Safety snapshot of whatever is live right now.
  const safety = create('pre-restore');
  if (safety !== 0) return safety;
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(DB_PATH + suffix)) fs.rmSync(DB_PATH + suffix);
  }
  fs.copyFileSync(src, DB_PATH);
  console.log(`Restored ${src} → ${DB_PATH}`);
  return 0;
}

const [cmd, arg, ...rest] = process.argv.slice(2);
const confirmed = rest.includes('--yes-i-understand');
let code;
if (cmd === 'create') code = create(arg);
else if (cmd === 'list') code = list();
else if (cmd === 'restore') code = restore(arg || '', confirmed);
else { console.error('Usage: node db/backup.js <create [label]|list|restore <file> [--yes-i-understand]>'); code = 64; }
process.exit(code);