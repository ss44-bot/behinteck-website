#!/usr/bin/env node
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { ICONS } = require('./icons');
const { GRAPHICS } = require('./graphics');
const { CATEGORY_DETAILS } = require('./categories');

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = path.join(__dirname, '..', 'db', 'behinteck.sqlite');
const db = new DatabaseSync(DB_PATH, { readOnly: true });

const CATEGORIES = [
  {
    slug: 'titanium-bar', num: '01', en: 'Titanium Bar', fa: 'میلگرد تیتانیوم', form: 'bar', independent: false,
    img: '/assets/renders/titanium-bar.png',
    descEn: 'Round, square, and hexagonal solid bar stock. Representative studio render; dimensions pending source verification.',
    descFa: 'میلگرد توپر گرد، چهارگوش و شش‌گوش. رندر استودیویی نمایشی؛ ابعاد در انتظار تایید منبع.',
    dims: 'D (OD) × L — Pending source image',
  },
  {
    slug: 'titanium-sheet', num: '02', en: 'Titanium Sheet', fa: 'ورق تیتانیوم', form: 'sheet', independent: false,
    img: '/assets/renders/titanium-sheet.png',
    descEn: 'Precision-rolled flat sheet and plate surfaces with crisp metallic edges.',
    descFa: 'ورق تخت نورد دقیق با لبه‌های تمیز و سطح ساتن تیتانیوم.',
    dims: 'T × W × L — Pending source image',
  },
  {
    slug: 'titanium-tube', num: '03', en: 'Titanium Tube', fa: 'تیوب تیتانیوم', form: 'tube', independent: false,
    img: '/assets/renders/titanium-tube.png',
    descEn: 'Seamless & welded heat-exchanger and instrumentation tubing with smooth internal bores.',
    descFa: 'تیوب بدون درز و درزدار مبدل حرارتی و ابزار دقیق با سطح داخلی صیقلی.',
    dims: 'OD × WT × L — Pending source image',
  },
  {
    slug: 'titanium-pipe', num: '04', en: 'Titanium Pipe', fa: 'لوله تیتانیوم', form: 'pipe', independent: false,
    img: '/assets/renders/titanium-pipe.png',
    descEn: 'Heavy-wall industrial process piping with beveled weld ends.',
    descFa: 'لوله فرآیندی صنعتی با ضخامت دیواره بالا و سرپخ جوشکاری.',
    dims: 'NPS / OD × WT × L — Pending source image',
  },
  {
    slug: 'titanium-wire', num: '05', en: 'Titanium Wire', fa: 'سیم تیتانیوم', form: 'wire', independent: false,
    img: '/assets/renders/titanium-wire.png',
    descEn: 'Precision-drawn wire on industrial spools and straight lengths.',
    descFa: 'سیم کشش دقیق روی قرقره صنعتی و شاخه‌های صاف.',
    dims: 'd (Wire Dia.) — Pending source image',
  },
  {
    slug: 'titanium-forging', num: '06', en: 'Titanium Forging – Ring / Disc', fa: 'فورجینگ تیتانیوم – رینگ / دیسک', form: 'forging', independent: false,
    img: '/assets/renders/titanium-forging.png',
    descEn: 'CNC-machined forged seamless rings and solid forged discs.',
    descFa: 'رینگ بدون درز فورج‌شده و دیسک توپر ماشین‌کاری‌شده.',
    dims: 'OD × ID × H — Pending source image',
  },
  {
    slug: 'titanium-tubesheet', num: '07', en: 'Titanium Tubesheet', fa: 'تیوب‌شیت تیتانیوم', form: 'Independent Category (Base: plate/forging · Mfg: machined_component)', independent: true,
    img: '/assets/renders/titanium-tubesheet.png',
    descEn: 'Independent product category: CNC-drilled titanium tubesheet for shell-and-tube heat exchangers.',
    descFa: 'دسته‌بندی مستقل: تیوب‌شیت سوراخ‌کاری‌شده برای مبدل‌های حرارتی پوسته و لوله.',
    dims: 'D × T × Hole Pitch — Pending source image',
  },
];

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function layout({ lang, title, active, body }) {
  const isFa = lang === 'fa';
  const dir = isFa ? 'rtl' : 'ltr';
  const other = isFa ? 'en' : 'fa';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | BEHINTECK</title>
  <link rel="stylesheet" href="/styles.css?v=3b2">
</head>
<body data-page="${active}">
  <div style="position:fixed;top:12px;right:12px;z-index:99999;background:#8B1E2B;color:#FFFFFF;font-weight:700;font-family:monospace;font-size:12px;padding:8px 14px;border:2px solid #FFFFFF;box-shadow:0 4px 16px rgba(0,0,0,0.35);pointer-events:none;">BEHINTECK — PHASE 3B LIVE PREVIEW</div>
  <div class="provenance-strip">
    <strong>ISOLATED VISUAL PROTOTYPE</strong> · ${isFa ? 'رندرهای نمایشی محصول (موجودی واقعی انبار نیست) · پایگاه‌داده فقط‌خواندنی' : 'Asset Class: AI-Generated Conceptual Artwork (Representative Only · Not CAD or Stock) · DB Read-Only · No RFQ / Commercial Data'}
  </div>
  <header class="site-header">
    <div class="wrap header-inner">
      <a href="/${lang}" class="brand-lockup">
        <span class="btq-mark" title="BEHIN TECHNOLOGY QESHM (BTQ)">BTQ</span>
        <span class="brand-text">
          <strong>BEHINTECK</strong>
          <span>${isFa ? 'برند تخصصی تیتانیوم · وابسته به بهین تکنولوژی قشم (BTQ)' : 'Titanium Engineering · A BEHIN TECHNOLOGY QESHM (BTQ) Brand'}</span>
        </span>
      </a>
      <button id="mobile-nav-toggle" class="mobile-toggle" aria-expanded="false" aria-controls="main-nav">MENU</button>
      <nav id="main-nav" class="main-nav">
        <a href="/${lang}" class="${active === 'home' ? 'active' : ''}">${isFa ? 'خانه' : 'Home'}</a>
        <div class="nav-item">
          <a href="/${lang}/products" class="${active === 'products' ? 'active' : ''}">${isFa ? 'کاتالوگ (۷)' : 'Products (7)'}</a>
          <div class="mega-menu">
            ${CATEGORIES.map((c) => `<a href="/${lang}/products/${c.slug}">${c.num} · ${isFa ? c.fa : c.en}</a>`).join('')}
          </div>
        </div>
        <a href="/${lang}/products/titanium-bar" class="${active === 'bar' ? 'active' : ''}">${isFa ? 'میلگرد' : 'Bar'}</a>
        <a href="/${lang}/products/titanium-tubesheet" class="${active === 'tubesheet' ? 'active' : ''}">${isFa ? 'تیوب‌شیت' : 'Tubesheet'}</a>
        <a href="/${lang}/grades/grade-5" class="${active === 'grades' ? 'active' : ''}">${isFa ? 'گریدها (۱۹)' : 'Grades (19)'}</a>
        <a href="/${lang}/resources" class="${active === 'resources' ? 'active' : ''}">${isFa ? 'منابع فنی' : 'Resources'}</a>
        <a href="/${other}" class="lang-switch">${isFa ? 'EN (LTR)' : 'FA (RTL)'}</a>
      </nav>
    </div>
  </header>
  <main>${body}</main>
  <nav class="glass-dock" aria-label="Quick Category Dock">
    ${CATEGORIES.map((c) => `<a href="/${lang}/products/${c.slug}" class="${active === c.slug ? 'active' : ''}">${c.num} ${isFa ? c.fa.split(' ')[0] : c.en.replace('Titanium ', '')}</a>`).join('')}
  </nav>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div><strong>BEHINTECK</strong> — ${isFa ? 'مرجع فنی و کاتالوگ محصولات تیتانیوم' : 'Titanium Product & Engineering Catalogue'}</div>
      <div>${isFa ? 'هویت سازمانی: BTQ (سرمه‌ای، زرشکی، آبی) + نقره‌ای و گرافیت تیتانیوم' : 'Corporate Identity: BTQ Navy, Burgundy & Blue + Titanium Silver & Graphite'}</div>
    </div>
  </footer>
  <script src="/app.js?v=3b2"></script>
</body>
</html>`;
}

function renderHome(lang) {
  const isFa = lang === 'fa';
  return layout({
    lang,
    title: isFa ? 'صفحه اصلی' : 'Precision Titanium Product & Engineering Catalogue',
    active: 'home',
    body: `
    <section class="hero-arch bg-hero-depth bg-watermark-wrap">
      <div class="bg-watermark-text" aria-hidden="true">TITANIUM</div>
      <div class="wrap hero-split">
        <div class="hero-copy parallax-layer" data-speed="0.06" style="color:var(--pure-white);">
          <span class="kicker">${isFa ? 'مهندسی و متالورژی تیتانیوم' : 'BEHINTECK · TITANIUM ENGINEERING'}</span>
          <h1 class="typo-oversized mask-reveal" style="color:var(--pure-white);">${isFa ? 'کاتالوگ مهندسی هفت دسته‌ی تاییدشده‌ی تیتانیوم' : 'Precision Titanium. Seven Engineered Categories.'}</h1>
          <p>${isFa
            ? 'ساختار فنی ۱۹ گرید تیتانیوم و ۲۹ استاندارد بین‌المللی با تفکیک دقیق داده‌های تاییدشده از موارد در انتظار تایید.'
            : 'An architectural titanium reference uniting 19 alloy grades, 29 standard identifiers, and 7 owner-confirmed product categories with strict data provenance.'}</p>
          <div class="hero-actions">
            <a href="/${lang}/products/titanium-tubesheet" class="btn btn-primary">${isFa ? 'بررسی تیوب‌شیت تیتانیوم' : 'Inspect Titanium Tubesheet'}</a>
            <a href="/${lang}/products" class="btn btn-ghost">${isFa ? 'کاتالوگ ۷ دسته' : '7-Category Catalogue'}</a>
          </div>
        </div>
        <div class="hero-media parallax-layer" data-speed="0.14">
          <img src="/assets/renders/titanium-tubesheet.png" alt="Conceptual Titanium Tubesheet">
          <div class="media-tag">
            <span>FIG 07 · TITANIUM TUBESHEET (INDEPENDENT CATEGORY)</span>
            <span>AI Conceptual Artwork · Not Stock</span>
          </div>
        </div>
      </div>
    </section>


    <section class="comp-fullbleed">
      <img src="/assets/renders/titanium-tubesheet.png" alt="Full-bleed Conceptual Titanium Tubesheet">
      <div class="wrap comp-fullbleed-inner">
        <span class="kicker" style="color:var(--ti-silver);">INDEPENDENT CATEGORY · SHELL-AND-TUBE EXCHANGERS</span>
        <h2 class="typo-oversized" style="color:var(--pure-white);max-width:720px;margin-bottom:14px;">Titanium Tubesheet</h2>
        <p style="color:var(--ti-silver);max-width:560px;">Modeled independently from plate or machined components, preserving base-material and manufacturing relationships without implying equivalence.</p>
      </div>
    </section>

    <section class="sec bg-technical-light">
      <div class="wrap story-split">
        <div class="story-sticky-media">
          <div class="comp-vertical-label">
            <div class="vertical-rail">MATERIAL → INSPECTION</div>
            <div class="studio-frame" style="border:none;">
              <img src="/assets/renders/titanium-bar.png" alt="Conceptual Titanium Bar">
              <div class="studio-caption"><span>01 · TITANIUM BAR</span><span>Conceptual Artwork · Not Stock</span></div>
            </div>
          </div>
        </div>
        <div>
          <span class="kicker">VISUAL STORYTELLING SEQUENCE</span>
          <h2 style="font-size:30px;color:var(--btq-navy);margin-bottom:24px;">From Alloy Metallurgy to Verified Inspection</h2>
          <div class="story-step">
            <span class="num-highlight">01 / MATERIAL</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">19 Seeded Titanium Grades</h3>
            <p style="color:var(--ti-steel);font-size:14px;">CP, Alpha, Near-Alpha, Alpha-Beta, and Beta systems with explicit UNS designations and verification status.</p>
          </div>
          <div class="story-step">
            <span class="num-highlight">02 / PRODUCT FORM</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">7 Owner-Confirmed Categories</h3>
            <p style="color:var(--ti-steel);font-size:14px;">Bar, Sheet, Tube, Pipe, Wire, Forging (Ring/Disc), and independent Titanium Tubesheet.</p>
          </div>
          <div class="story-step">
            <span class="num-highlight">03 / MANUFACTURING</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">Controlled Forming &amp; Machining</h3>
            <p style="color:var(--ti-steel);font-size:14px;">Billet → Forging → Rolling/Extrusion → CNC Machining → Heat Treatment.</p>
          </div>
          <div class="story-step">
            <span class="num-highlight">04 / INSPECTION</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">Traceable Verification</h3>
            <p style="color:var(--ti-steel);font-size:14px;">Dimensional, Chemical, Tensile, Ultrasonic, and Source Traceability.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="poster-band bg-material-editorial">
      <div class="wrap poster-grid reveal">
        <div>
          <span class="kicker" style="color:var(--ti-silver);">EDITORIAL POSTER · GRADE 5 / TI-6AL-4V</span>
          <h2 class="poster-title">UNS R56400<span>Alpha-Beta Workhorse</span></h2>
          <p style="color:var(--ti-silver);max-width:500px;">High strength-to-weight ratio for aerospace, marine, and precision forged rings/discs. Owner-supplied tensile range: 895–1000 MPa (pending verification).</p>
          <div class="poster-meta">
            <div>ALLOY SYSTEM<strong>Alpha-Beta</strong></div>
            <div>TENSILE (IN001)<strong>895–1000 MPa</strong></div>
            <div>STATUS<strong>Pending Verification</strong></div>
          </div>
        </div>
        <div class="hero-media parallax-layer" data-speed="0.14">
          <img src="/assets/renders/titanium-forging.png" alt="Conceptual Forged Titanium Ring and Disc">
          <div class="media-tag">
            <span>FIG 06 · FORGING RING / DISC</span>
            <span>AI Conceptual Artwork · Not Stock</span>
          </div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <h2>${isFa ? 'شاخص هفت دسته‌ی محصولات تیتانیوم' : 'Seven Owner-Confirmed Product Categories'}</h2>
            <p>${isFa ? 'تیوب‌شیت به‌عنوان دسته‌ی مستقل مدل‌سازی شده است.' : 'Structured engineering index. Tubesheet is modeled as an independent category.'}</p>
          </div>
          <a href="/${lang}/products" class="btn btn-ghost">${isFa ? '۵ حالت نمایش کاتالوگ' : '5 Display Modes →'}</a>
        </div>
        <div class="cat-list">
          ${CATEGORIES.map((c) => `
            <a href="/${lang}/products/${c.slug}" class="cat-row">
              <span class="cat-num">${c.num}</span>
              <img class="cat-thumb" src="${c.img}" alt="${esc(c.en)}">
              <div>
                <div class="cat-title">${isFa ? c.fa : c.en}</div>
                <div class="cat-desc">${isFa ? c.descFa : c.descEn}</div>
              </div>
              <div>
                <span class="badge ${c.independent ? 'badge-ind' : ''}">
                  ${c.independent ? (isFa ? 'دسته‌ی مستقل' : 'Independent Category') : 'Owner-Supplied · Pending Verification'}
                </span>
              </div>
              <span class="cat-cta">${isFa ? 'مشاهده مشخصات ←' : 'Inspect Spec →'}</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>


    <section class="sec sec-tint">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <h2><span class="icon-inline">${ICONS.manufacturing}</span>${isFa ? 'قابلیت‌های مهندسی و تامین' : 'Engineering &amp; Material Capabilities'}</h2>
            <p>${isFa ? 'کارت‌های انباشته برای نمایش ساختاریافته‌ی قابلیت‌ها.' : 'Stacking capability cards for metallurgy, forms, standards, and provenance.'}</p>
          </div>
        </div>
        <div>
          <div class="stack-card">
            <span class="card-num">01 · METALLURGY</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">19 Titanium Grades (CP, Alpha, Near-Alpha, Alpha-Beta, Beta)</h3>
            <p style="color:var(--ti-steel);font-size:14px;">Every grade carries its UNS designation and explicit verification status.</p>
          </div>
          <div class="stack-card">
            <span class="card-num">02 · PRODUCT FORMS</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">7 Owner-Confirmed Categories (Tubesheet Independent)</h3>
            <p style="color:var(--ti-steel);font-size:14px;">Bar, Sheet, Tube, Pipe, Wire, Forging (Ring/Disc), and independent Titanium Tubesheet.</p>
          </div>
          <div class="stack-card">
            <span class="card-num">03 · PROVENANCE</span>
            <h3 style="color:var(--btq-navy);margin:6px 0;">21 Traced Sources &amp; Zero Fabricated Claims</h3>
            <p style="color:var(--ti-steel);font-size:14px;">Missing compositions, dimensions, and editions are transparently marked as pending verification.</p>
          </div>
        </div>
      </div>
    </section>

    <div class="sideways-marquee" aria-hidden="true">
      <div class="sideways-track">
        BEHINTECK TITANIUM ENGINEERING · 19 GRADES · 29 STANDARDS · 7 CONFIRMED CATEGORIES · TUBESHEET INDEPENDENT · BTQ AFFILIATED ·&nbsp;
        BEHINTECK TITANIUM ENGINEERING · 19 GRADES · 29 STANDARDS · 7 CONFIRMED CATEGORIES · TUBESHEET INDEPENDENT · BTQ AFFILIATED ·&nbsp;
      </div>
    </div>

    <section class="sec sec-tint">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <h2>${isFa ? 'کاوش گریدهای تیتانیوم (Card Arc)' : 'Materials Discovery — Titanium Alloy Systems'}</h2>
            <p>${isFa ? 'نمایش تعاملی گریدهای کلیدی با وضعیت تایید شفاف.' : 'Interactive Card Arc discovery across CP, Alpha, Near-Alpha, Alpha-Beta, and Beta titanium.'}</p>
          </div>
          <a href="/${lang}/grades/grade-5" class="btn btn-ghost">${isFa ? 'مشاهده همه ۱۹ گرید' : 'All 19 Grades →'}</a>
        </div>
        <div class="arc-carousel">
          ${[
            ['Grade 1', 'R50250', 'CP Titanium', 'Secondary Reference'],
            ['Grade 2', 'R50400', 'CP Titanium (≥400 MPa)', 'Pending Verification'],
            ['Grade 5', 'R56400', 'Ti-6Al-4V (895–1000 MPa)', 'Pending Verification'],
            ['Grade 7', 'R52400', 'Ti-0.15Pd Corrosion', 'Secondary Reference'],
            ['Grade 9', 'R56320', 'Ti-3Al-2.5V Tubing', 'Secondary Reference'],
            ['Grade 23', 'R56407', 'Ti-6Al-4V ELI (860–965 MPa)', 'Pending Verification'],
          ].map(([g, u, d, st]) => `
            <a href="/${lang}/grades/${g.toLowerCase().replace(' ', '-')}" class="arc-card">
              <div class="card-num">${u}</div>
              <h3 style="color:var(--btq-navy);margin:6px 0;">${g}</h3>
              <p style="font-size:13px;color:var(--ti-steel);margin-bottom:10px;">${d}</p>
              <span class="badge">${st}</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap pinned-split">
        <div class="pinned-col">
          <span class="kicker">INDUSTRIES &amp; APPLICATIONS</span>
          <h2 style="font-size:32px;color:var(--btq-navy);margin-bottom:14px;">${isFa ? 'صنایع و کاربردهای هدف' : 'Pinned Industrial Sectors'}</h2>
          <p style="color:var(--ti-steel);font-size:15px;">14 industrial sectors seeded in the database. Grade-to-industry mappings remain explicitly pending technical verification.</p>
        </div>
        <div class="focus-slider">
          ${[
            ['Aerospace & Defense', 'aerospace', 'High strength-to-weight structures and forged rings/discs.'],
            ['Chemical Processing', 'chemical_processing', 'Heat-exchanger tubesheets, tubes, and corrosion-resistant piping.'],
            ['Marine & Offshore', 'marine_offshore', 'Seawater cooling and desalination resistance.'],
            ['Power Generation', 'power_generation', 'Condenser tubing and turbine components.'],
          ].map(([title, slug, desc]) => `
            <a href="/${lang}/industries/${slug}" class="focus-frame">
              <h3 style="color:var(--btq-navy);margin-bottom:6px;">${title}</h3>
              <p style="font-size:14px;color:var(--ti-steel);">${desc}</p>
            </a>
          `).join('')}
        </div>
      </div>
    </section>
  `,
  });
}

function renderCatalogue(lang) {
  const isFa = lang === 'fa';
  return layout({
    lang,
    title: isFa ? 'کاتالوگ محصولات تیتانیوم' : 'Titanium Product Catalogue',
    active: 'products',
    body: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1>${isFa ? 'کاتالوگ ۷ دسته‌ی تیتانیوم' : 'Titanium Product Catalogue — 5 Display Modes'}</h1>
            <p>${isFa ? 'پنج تجربه‌ی نمایشی متفاوت: شبکه بصری، جدول فنی، نمای هندسی، نمایش تحریریه و نمای مهندسی.' : 'Five distinct visual experiences: Visual Grid, Technical Table, Geometry View, Editorial Showcase, and Engineering View.'}</p>
          </div>
        </div>
        <div class="mode-bar">
          <button class="mode-btn active" data-mode-btn="grid">Visual Grid</button>
          <button class="mode-btn" data-mode-btn="table">Technical Table</button>
          <button class="mode-btn" data-mode-btn="geometry">Geometry View</button>
          <button class="mode-btn" data-mode-btn="editorial">Editorial Showcase</button>
          <button class="mode-btn" data-mode-btn="engineering">Engineering View</button>
        </div>

        <div data-mode-panel="grid" class="grid-3">
          ${CATEGORIES.map((c) => `
            <a href="/${lang}/products/${c.slug}" class="product-card">
              <div class="product-card-media"><img src="${c.img}" alt="${esc(c.en)}"></div>
              <div class="product-card-body">
                <span class="card-num">${c.num}</span>
                <h3>${isFa ? c.fa : c.en}</h3>
                <p>${isFa ? c.descFa : c.descEn}</p>
              </div>
            </a>
          `).join('')}
        </div>

        <div data-mode-panel="table" hidden class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Category</th><th>Mapped Form</th><th>Dimensions</th><th>Status</th></tr></thead>
            <tbody>
              ${CATEGORIES.map((c) => `
                <tr>
                  <td class="mono">${c.num}</td>
                  <td><a href="/${lang}/products/${c.slug}"><strong>${isFa ? c.fa : c.en}</strong></a></td>
                  <td class="mono">${c.form}</td>
                  <td class="mono">${c.dims}</td>
                  <td><span class="badge badge-pending">Owner-Supplied · Pending Verification</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div data-mode-panel="geometry" hidden class="grid-3">
          ${CATEGORIES.map((c) => `
            <div class="card">
              <div class="studio-frame" style="margin-bottom:14px;"><img src="${c.img}" alt="${esc(c.en)}"></div>
              <span class="card-num">${c.num} · GEOMETRY</span>
              <h3>${isFa ? c.fa : c.en}</h3>
              <p class="mono" style="font-size:13px;color:var(--btq-navy);margin-top:6px;">${c.dims}</p>
            </div>
          `).join('')}
        </div>

        <div data-mode-panel="editorial" hidden class="grid-2">
          ${CATEGORIES.map((c) => `
            <a href="/${lang}/products/${c.slug}" class="product-card" style="background:var(--ti-graphite);color:var(--pure-white);border-color:#36404a;">
              <div class="product-card-media"><img src="${c.img}" alt="${esc(c.en)}"></div>
              <div class="product-card-body">
                <span class="card-num" style="color:var(--ti-silver);">${c.num} — EDITORIAL</span>
                <h3 style="color:var(--pure-white);">${isFa ? c.fa : c.en}</h3>
                <p style="color:var(--ti-silver);">${isFa ? c.descFa : c.descEn}</p>
              </div>
            </a>
          `).join('')}
        </div>

        <div data-mode-panel="engineering" hidden class="grid-2">
          ${CATEGORIES.map((c) => `
            <div class="card">
              <div style="display:flex;gap:16px;align-items:center;margin-bottom:12px;">
                <img src="${c.img}" alt="${esc(c.en)}" style="width:110px;height:74px;object-fit:cover;border-radius:6px;">
                <div>
                  <span class="card-num">${c.num}</span>
                  <h3>${isFa ? c.fa : c.en}</h3>
                </div>
              </div>
              <p style="font-size:13px;"><strong>Form Mapping:</strong> <span class="mono">${c.form}</span></p>
              <p style="font-size:13px;margin-bottom:12px;"><strong>Dimensions:</strong> <span class="mono">${c.dims}</span></p>
              <div class="unavailable-card"><strong>Standard-Grade Coverage</strong>Pending edition verification (Edition-level grade coverage pending verification).</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>`,
  });
}

function renderCategoryDetail(lang, slug) {
  const isFa = lang === 'fa';
  const cat = CATEGORIES.find((c) => c.slug === slug) || CATEGORIES[0];
  const detail = CATEGORY_DETAILS[cat.slug] || {};
  const stds = db.prepare(`
    SELECT s.designation, s.title, sp.verification_status
    FROM bt_standards s
    JOIN bt_standard_products sp ON sp.standard_id = s.id
    JOIN bt_product_forms pf ON pf.id = sp.product_form_id
    WHERE pf.form_key = ? LIMIT 8
  `).all(cat.slug === 'titanium-tubesheet' ? 'machined_component' : cat.form);

  return layout({
    lang,
    title: isFa ? cat.fa : cat.en,
    active: cat.slug,
    body: `
    <section class="section">
      <div class="container">
        <p style="font-size:13px;color:var(--ti-steel);margin-bottom:14px;">
          <a href="/${lang}/products">${isFa ? 'کاتالوگ محصولات' : 'Products'}</a> / ${isFa ? cat.fa : cat.en}
        </p>
        <div class="grid-2" style="align-items:start;">
          <div class="comp-vertical-label">
            <div class="vertical-rail">${esc(cat.num)} · TITANIUM</div>
            <div class="studio-frame" style="border:none;"><img src="${cat.img}" alt="${esc(cat.en)}">
            <div class="studio-caption">
              <span>${esc(cat.en.toUpperCase())}</span>
              <span>Conceptual Artwork · Not Stock</span>
            </div>
          </div>
          <div class="card">
            <span class="card-num">${cat.num}</span>
            <h1 style="font-size:30px;color:var(--btq-navy);margin-bottom:10px;">${isFa ? cat.fa : cat.en}</h1>
            <p style="margin-bottom:10px;font-family:var(--font-mono);font-size:12px;color:var(--btq-blue);">${isFa ? (detail.subformsFa || '') : (detail.subformsEn || '')}</p>
            <p style="margin-bottom:14px;">${isFa ? (detail.introFa || cat.descFa) : (detail.introEn || cat.descEn)}</p>
            <div style="margin-bottom:14px;">
              <span class="badge ${cat.independent ? 'badge-independent' : 'badge-pending'}">
                ${cat.independent ? 'Independent Product Category' : 'Owner-Supplied · Pending Verification'}
              </span>
            </div>
            <p style="font-size:13px;margin-bottom:16px;"><strong>Form Relationship:</strong> <span class="mono">${cat.form}</span></p>
            <div class="unavailable-card">
              <strong>Dimensional Envelope & Tolerances</strong>
              Exact owner-supplied dimensions await the original product-list image (Dimensional tolerances pending source verification).
            </div>
          </div>
        </div>

                ${cat.slug === 'titanium-bar' ? `
        <div class="drawing-panel" style="margin-top:36px;">
          <h3><span class="icon-inline">${ICONS.product_forms}</span>Titanium Bar Cross-Section Concept (Illustrative — Not Certified)</h3>
          <svg viewBox="0 0 360 120" width="100%" style="max-width:360px;border:1px solid var(--line);background:#fafbfc;" aria-label="Titanium Bar Cross-Section Concept">
            <circle cx="70" cy="60" r="32" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
            <text x="52" y="108" font-family="monospace" font-size="11" fill="#173454">Round</text>
            <rect x="145" y="28" width="64" height="64" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
            <text x="156" y="108" font-family="monospace" font-size="11" fill="#173454">Square</text>
            <polygon points="285,26 315,43 315,77 285,94 255,77 255,43" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
            <text x="272" y="108" font-family="monospace" font-size="11" fill="#173454">Hex</text>
          </svg>
        </div>` : ''}
        ${cat.slug === 'titanium-tubesheet' ? `
        <div class="drawing-panel" style="margin-top:36px;">
          <h3>Tubesheet Engineering Geometry &amp; Typed Form Relationships</h3>
          <div class="tech-grid-2">
            <svg viewBox="0 0 360 200" width="100%" style="max-width:360px;border:1px solid var(--line);background:#fafbfc;" aria-label="Tubesheet Hole Pattern Diagram">
              <circle cx="110" cy="100" r="76" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
              <circle cx="110" cy="100" r="62" fill="none" stroke="#8B1E2B" stroke-width="1" stroke-dasharray="4 3"/>
              <circle cx="110" cy="100" r="7" fill="#173454"/><circle cx="110" cy="68" r="7" fill="#173454"/><circle cx="110" cy="132" r="7" fill="#173454"/>
              <circle cx="82" cy="84" r="7" fill="#173454"/><circle cx="138" cy="84" r="7" fill="#173454"/>
              <circle cx="82" cy="116" r="7" fill="#173454"/><circle cx="138" cy="116" r="7" fill="#173454"/>
              <text x="205" y="55" font-family="monospace" font-size="11" fill="#173454">D: Outer Diameter (Pending)</text>
              <text x="205" y="85" font-family="monospace" font-size="11" fill="#173454">T: Plate Thickness (Pending)</text>
              <text x="205" y="115" font-family="monospace" font-size="11" fill="#8B1E2B">P: Ligament Pitch (Pending)</text>
              <text x="205" y="145" font-family="monospace" font-size="11" fill="#697784">Base: Plate / Forging</text>
              <text x="205" y="165" font-family="monospace" font-size="11" fill="#697784">Mfg: Machined Component</text>
            </svg>
            <div class="unavailable-box">
              <strong>Independent Category Architecture</strong>
              Titanium Tubesheet is an independent product category. It references <em>plate</em> / <em>forging</em> as base-material forms and <em>machined_component</em> as a manufacturing relationship without implying category equivalence.
            </div>
          </div>
        </div>` : ''}
        <div class="drawing-panel" style="margin-top:24px;margin-bottom:24px;">
          <h3>${isFa ? 'متغیرهای فنی برای استعلام و مشخصات' : 'Key Specification Variables'}</h3>
          <p style="font-size:14px;color:var(--ti-graphite);margin-bottom:14px;">${isFa ? (detail.specVarsFa || '') : (detail.specVarsEn || '')}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:12px;font-family:var(--font-mono);color:var(--ti-steel);">${isFa ? 'فرم‌های مرتبط:' : 'Related Forms:'}</span>
            ${(detail.related || []).map((rSlug) => {
              const rc = CATEGORIES.find((x) => x.slug === rSlug);
              return rc ? `<a href="/${lang}/products/${rc.slug}" class="badge badge-sec">${isFa ? rc.fa : rc.en}</a>` : '';
            }).join('')}
          </div>
        </div>
                <div style="margin-top:40px;">
          <div class="tech-grid-2" style="margin-bottom:36px;">
          <div class="drawing-panel">
            <h3><span class="icon-inline">${ICONS.manufacturing}</span>${isFa ? 'فرآیند تولید و شکل‌دهی' : 'Manufacturing &amp; Processing'}</h3>
            <p style="font-size:14px;color:var(--ti-graphite);">${isFa ? (detail.mfgFa || '') : (detail.mfgEn || '')}</p>
          </div>
          <div class="drawing-panel">
            <h3><span class="icon-inline">${ICONS.inspection}</span>${isFa ? 'بازرسی، آزمون و ردیابی' : 'Inspection, Testing &amp; Traceability'}</h3>
            <p style="font-size:14px;color:var(--ti-graphite);">${isFa ? (detail.inspFa || '') : (detail.inspEn || '')}</p>
          </div>
        </div>
        <h2 style="font-size:22px;color:var(--btq-navy);margin-bottom:14px;">${isFa ? 'استانداردهای مرتبط (در انتظار تایید ویرایش)' : 'Associated Standard Identifiers (Pending Edition Verification)'}</h2>
          ${stds.length ? `
            <div class="table-wrap"><table>
              <thead><tr><th>Standard</th><th>Title</th><th>Status</th></tr></thead>
              <tbody>${stds.map((s) => `<tr><td class="mono">${esc(s.designation)}</td><td>${esc(s.title)}</td><td><span class="badge badge-pending">${esc(s.verification_status)}</span></td></tr>`).join('')}</tbody>
            </table></div>
          ` : `<div class="unavailable-card"><strong>No direct form-scope rows</strong>Standard-form associations for this independent category are pending edition verification.</div>`}
        </div>
      </div>
    </section>`,
  });
}

function renderGradeDetail(lang, slug) {
  const isFa = lang === 'fa';
  const grades = db.prepare('SELECT id, designation, uns_number, alloy_designation, alloy_type, verification_status FROM bt_grades ORDER BY id').all()
    .map((g) => ({ ...g, slug: g.designation.toLowerCase().replace(/\s+/g, '-') }));
  const grade = grades.find((g) => g.slug === slug) || grades.find((g) => g.slug === 'grade-5') || grades[0];
  const props = db.prepare(`
    SELECT p.prop_key, gp.value_type, gp.value_min, gp.value_max, u.code AS unit, gp.verification_status, gp.revision_date, s.source_key
    FROM bt_grade_properties gp
    JOIN bt_properties p ON p.id = gp.property_id
    JOIN bt_units u ON u.id = gp.unit_id
    JOIN bt_sources s ON s.id = gp.source_id
    WHERE gp.grade_id = ?
  `).all(grade.id);

  return layout({
    lang,
    title: `${grade.designation} (${grade.uns_number})`,
    active: 'grades',
    body: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1>${esc(grade.designation)} · <span class="mono">${esc(grade.uns_number)}</span></h1>
            <p>${esc(grade.alloy_designation)} · ${esc(grade.alloy_type)}</p>
          </div>
          <span class="badge badge-secondary">${esc(grade.verification_status)}</span>
        </div>

        <div class="grid-2">
          <div class="card">
            <h3 style="margin-bottom:12px;">${isFa ? 'خواص مکانیکی (داده مالک)' : 'Mechanical Properties'}</h3>
            ${props.length ? `
              <div class="table-wrap"><table>
                <thead><tr><th>Property</th><th>Value</th><th>Status</th><th>Source</th></tr></thead>
                <tbody>${props.map((p) => `
                  <tr>
                    <td class="mono">${esc(p.prop_key)}</td>
                    <td class="mono">${p.value_type === 'min' ? '≥ ' + p.value_min : p.value_min + '–' + p.value_max} ${esc(p.unit)}</td>
                    <td><span class="badge badge-pending">${esc(p.verification_status)}</span></td>
                    <td class="mono">${esc(p.source_key)}</td>
                  </tr>`).join('')}</tbody>
              </table></div>
            ` : `<div class="unavailable-card"><strong>No numeric properties loaded</strong>Mechanical properties for ${esc(grade.designation)} are pending verified source data.</div>`}
          </div>

          <div class="card">
            <h3 style="margin-bottom:12px;">${isFa ? 'ترکیب شیمیایی' : 'Chemical Composition'}</h3>
            <div class="unavailable-card">
              <strong>Unavailable — Pending Verified Source</strong>
              Chemical composition limits are pending verified standard-edition data.
            </div>
          </div>
        </div>

        <div style="margin-top:32px;">
          <h3 style="margin-bottom:12px;color:var(--btq-navy);">${isFa ? 'همه‌ی ۱۹ گرید تیتانیوم' : 'All 19 Seeded Titanium Grades'}</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${grades.map((g) => `<a href="/${lang}/grades/${esc(g.slug)}" class="badge ${g.id === grade.id ? 'badge-verified' : 'badge-pending'}">${esc(g.designation)} (${esc(g.uns_number)})</a>`).join('')}
          </div>
        </div>
      </div>
    </section>`,
  });
}

function renderResources(lang) {
  const isFa = lang === 'fa';
  const sources = db.prepare('SELECT source_key, title, source_type, reliability FROM bt_sources ORDER BY id LIMIT 10').all();
  return layout({
    lang,
    title: isFa ? 'منابع فنی' : 'Technical Resources',
    active: 'resources',
    body: `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1>${isFa ? 'منابع فنی و دیتاشیت‌ها' : 'Technical Resources & Datasheets'}</h1>
            <p>${isFa ? 'ثبت منابع و وضعیت شفاف داده‌های فنی.' : 'Source traceability register and datasheet availability.'}</p>
          </div>
        </div>
        <div class="drawing-panel" style="margin-bottom:28px;">
          <h3><span class="icon-inline">${ICONS.inspection}</span>Manufacturing &amp; Inspection Sequence (Illustrative — Not to Scale)</h3>
          <div style="display:grid;gap:16px;">
            <div>${GRAPHICS.process_sequence}</div>
            <div>${GRAPHICS.inspection_workflow}</div>
          </div>
        </div>
        <div class="unavailable-card" style="margin-bottom:28px;">
          <strong>Technical Datasheets — Pending Verification</strong>
          No redistributable PDF datasheets are currently loaded. Only verified, copyright-cleared technical documents will be published here.
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Source Key</th><th>Type</th><th>Reliability</th><th>Title</th></tr></thead>
            <tbody>
              ${sources.map((s) => `<tr><td class="mono">${esc(s.source_key)}</td><td>${esc(s.source_type)}</td><td><span class="badge badge-secondary">${esc(s.reliability)}</span></td><td>${esc(s.title)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>`,
  });
}


function renderStandardDetail(lang, slug) {
  const isFa = lang === 'fa';
  const std = db.prepare("SELECT id, designation, title FROM bt_standards WHERE LOWER(REPLACE(designation, ' ', '-')) = ? OR id = 1 ORDER BY id DESC LIMIT 1").get(slug);
  const forms = db.prepare('SELECT pf.form_key, sp.verification_status FROM bt_standard_products sp JOIN bt_product_forms pf ON pf.id=sp.product_form_id WHERE sp.standard_id=?').all(std.id);
  return layout({
    lang, title: std.designation, active: 'resources',
    body: `<section class="sec"><div class="wrap">
      <span class="kicker">STANDARD SPECIFICATION</span>
      <h1 style="font-size:34px;color:var(--btq-navy);margin-bottom:8px;">${esc(std.designation)}</h1>
      <p style="font-size:16px;color:var(--ti-steel);margin-bottom:24px;">${esc(std.title)}</p>
      <div class="tech-grid-2">
        <div class="drawing-panel">
          <h3>Product-Form Scope (Pending Edition Verification)</h3>
          ${forms.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">${forms.map(f => `<span class="badge">${esc(f.form_key)}</span>`).join('')}</div>` : '<p>No form scope recorded.</p>'}
        </div>
        <div class="unavailable-box">
          <strong>Edition &amp; Grade Coverage</strong>
          Specific edition year and grade-by-grade chemical/mechanical tables are pending licensed standard verification. Listing this standard does not imply product certification.
        </div>
      </div>
    </div></section>`
  });
}

function renderIndustryDetail(lang, slug) {
  const ind = db.prepare('SELECT id, industry_key FROM bt_industries WHERE LOWER(industry_key) = ? OR id = 1 ORDER BY id DESC LIMIT 1').get(slug);
  return layout({
    lang, title: ind.industry_key.toUpperCase(), active: 'home',
    body: `<section class="sec"><div class="wrap">
      <span class="kicker">INDUSTRY &amp; APPLICATION</span>
      <h1 style="font-size:34px;color:var(--btq-navy);margin-bottom:16px;">${esc(ind.industry_key.replace(/_/g, ' ').toUpperCase())}</h1>
      <div class="unavailable-box">
        <strong>Verified Grade &amp; Product Mappings Pending</strong>
        Industry-to-grade and industry-to-product engineering mappings are currently pending technical verification. No unsupported application claims are published.
      </div>
    </div></section>`
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;

  if (p === '/styles.css') {
    res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(fs.readFileSync(path.join(__dirname, 'styles.css')));
  }
  if (p === '/app.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(fs.readFileSync(path.join(__dirname, 'app.js')));
  }
  if (p.startsWith('/assets/renders/') && p.endsWith('.png')) {
    const file = path.join(__dirname, 'assets', 'renders', path.basename(p));
    if (fs.existsSync(file)) {
      res.writeHead(200, { 'Content-Type': 'image/png' });
      return res.end(fs.readFileSync(file));
    }
  }
  if (p === '/') {
    res.writeHead(302, { Location: '/en' });
    return res.end();
  }

  const parts = p.split('/').filter(Boolean);
  const lang = parts[0] === 'fa' ? 'fa' : 'en';
  const rest = parts.slice(1);

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  if (rest.length === 0) return res.end(renderHome(lang));
  if (rest[0] === 'products' && !rest[1]) return res.end(renderCatalogue(lang));
  if (rest[0] === 'products' && rest[1]) return res.end(renderCategoryDetail(lang, rest[1]));
  if (rest[0] === 'grades') return res.end(renderGradeDetail(lang, rest[1] || 'grade-5'));
  if (rest[0] === 'resources') return res.end(renderResources(lang));
  if (rest[0] === 'standards') return res.end(renderStandardDetail(lang, rest[1] || 'astm-b348'));
  if (rest[0] === 'industries') return res.end(renderIndustryDetail(lang, rest[1] || 'aerospace'));
  return res.end(renderHome(lang));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`BEHINTECK visual prototype listening on http://0.0.0.0:${PORT}`);
});
