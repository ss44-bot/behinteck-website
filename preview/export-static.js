#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const BASE = 'http://127.0.0.1:3000';
const OUT = path.join(__dirname, '..', 'static-preview');

const ROUTES = [
  '/en',
  '/fa',
  '/en/products',
  '/fa/products',
  '/en/products/titanium-bar',
  '/en/products/titanium-sheet',
  '/en/products/titanium-tube',
  '/en/products/titanium-pipe',
  '/en/products/titanium-wire',
  '/en/products/titanium-forging',
  '/en/products/titanium-tubesheet',
  '/fa/products/titanium-bar',
  '/fa/products/titanium-sheet',
  '/fa/products/titanium-tube',
  '/fa/products/titanium-pipe',
  '/fa/products/titanium-wire',
  '/fa/products/titanium-forging',
  '/fa/products/titanium-tubesheet',
  '/en/grades/grade-2',
  '/en/grades/grade-5',
  '/en/grades/grade-23',
  '/fa/grades/grade-5',
  '/en/standards/astm-b348',
  '/fa/standards/astm-b348',
  '/en/industries/aerospace',
  '/fa/industries/aerospace',
  '/en/resources',
  '/fa/resources',
];

function get(urlPath) {
  return new Promise((resolve, reject) => {
    http.get(BASE + urlPath, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks) }));
    }).on('error', reject);
  });
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'assets', 'renders'), { recursive: true });

  // Copy CSS, JS, and PNGs
  fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(OUT, 'styles.css'));
  fs.copyFileSync(path.join(__dirname, 'app.js'), path.join(OUT, 'app.js'));
  for (const f of fs.readdirSync(path.join(__dirname, 'assets', 'renders'))) {
    if (f.endsWith('.png')) {
      fs.copyFileSync(path.join(__dirname, 'assets', 'renders', f), path.join(OUT, 'assets', 'renders', f));
    }
  }

  // Root redirect to ./en/
  fs.writeFileSync(path.join(OUT, 'index.html'),
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./en/"></head><body><a href="./en/">BEHINTECK</a></body></html>');

  for (const r of ROUTES) {
    const res = await get(r);
    if (res.status !== 200) throw new Error(`Route ${r} returned ${res.status}`);
    const depth = r.split('/').filter(Boolean).length;
    const prefix = '../'.repeat(depth);
    let html = res.body.toString('utf8');
    // Rewrite root-relative paths to relative paths for static hosting
    html = html
      .replaceAll('href="/styles.css?v=3b2"', `href="${prefix}styles.css?v=3b2"`)
      .replaceAll('src="/app.js?v=3b2"', `src="${prefix}app.js?v=3b2"`)
      .replaceAll('src="/assets/', `src="${prefix}assets/`)
      .replace(/href="\/(en|fa)([^"]*)"/g, (_, lang, rest) => `href="${prefix}${lang}${rest}/"`);

    const dir = path.join(OUT, ...r.split('/').filter(Boolean));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  }
  console.log(`Exported ${ROUTES.length} static routes to static-preview/`);
})();
