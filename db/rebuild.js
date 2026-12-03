#!/usr/bin/env node
/**
 * BEHINTECK — deterministic rebuild from tracked source (B1)
 *
 *   node db/rebuild.js [--force]
 *
 * Reconstructs the complete development database from the two tracked inputs:
 *   1. db/migrations/*.sql   (schema)
 *   2. db/seed.js            (identifier/reference data)
 * then verifies integrity and takes a labelled baseline backup.
 *
 * WHY THIS EXISTS: the execution environment persists only Git-tracked files
 * between sessions. The live SQLite file and db/backups/ are git-ignored, so
 * they do NOT survive a session boundary. The database is therefore treated as
 * a BUILD ARTIFACT, reproducible on demand from tracked source. This is also
 * the documented recovery path after any loss of the runtime file.
 *
 * Safety: refuses to overwrite a database that already contains tables unless
 * --force is given, because a populated DB may hold admin edits or RFQ
 * submissions that are not reproducible from seed.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = process.env.BEHINTECK_DB || path.join(__dirname, 'behinteck.sqlite');
const force = process.argv.includes('--force');
const run = (script, args = []) => execFileSync(process.execPath, [path.join(__dirname, script), ...args], {
  stdio: 'inherit', env: process.env,
});

if (fs.existsSync(DB_PATH) && fs.statSync(DB_PATH).size > 0 && !force) {
  const db = new DatabaseSync(DB_PATH);
  const tables = db.prepare(
    `SELECT COUNT(*) n FROM sqlite_master WHERE type='table' AND name LIKE 'bt_%'`).get().n;
  db.close();
  if (tables > 0) {
    console.error(`REFUSED: ${DB_PATH} already contains ${tables} bt_* table(s).`);
    console.error('A populated database may hold admin edits or RFQ submissions not present in seed.');
    console.error('Back it up first (node db/backup.js create pre-rebuild), then re-run with --force.');
    process.exit(3);
  }
}

if (fs.existsSync(DB_PATH)) {
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(DB_PATH + suffix)) fs.rmSync(DB_PATH + suffix);
  }
}

console.log('=== 1/4  schema migration ===');
run('migrate.js', ['up']);
console.log('\n=== 2/4  reference seed ===');
run('seed.js');
console.log('\n=== 3/4  integrity verification ===');
run('verify.js');
console.log('\n=== 4/4  baseline backup ===');
run('backup.js', ['create', 'rebuild-baseline']);
console.log('\nRebuild complete. Database is reproducible from tracked source at any time.');