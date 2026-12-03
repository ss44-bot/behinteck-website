# BEHINTECK — Open-Source Reference Inventory

**Generated:** 2026-12-02  
**Branch:** `arena/4ce8aced-behinteck-website`  
**Status:** Research & License Verification (No dependencies installed without separate approval).

| Resource | URL | Relevant Pattern / Asset | License & Commercial Use | Attribution Required? | Modifications Permitted? | Stack Compatibility | Offline-Ready After Acquisition? | Recommendation |
|---|---|---|---|---|---|---|---|---|
| **Lucide Icons** | https://lucide.dev/ | 24px / 2px-stroke technical SVG icons | **ISC** (Commercial OK) | No (MIT/ISC notice in source) | Yes | Vanilla JS / inline SVG | Yes | **Adopt** (inline SVG subset in `preview/icons.js` — 0 npm deps) |
| **Tabler Icons** | https://tabler.io/icons | Supplemental engineering/industrial icons | **MIT** (Commercial OK) | No (MIT notice) | Yes | Vanilla JS / inline SVG | Yes | **Selective** (only where Lucide lacks a symbol) |
| **IBM Carbon** | https://carbondesignsystem.com/ | 2x-grid, dense technical tables, token structure | **Apache 2.0** (Commercial OK) | Yes (NOTICE) | Yes | CSS tokens/patterns | Yes | **Selectively Adapt** (CSS grid & table patterns only) |
| **shadcn/ui** | https://ui.shadcn.com/ | Accessible component anatomy | **MIT** (Commercial OK) | No | Yes | React/Tailwind (not our stack) | Yes | **Inspiration Only** |
| **Three.js** | https://threejs.org/ | Real WebGL `.glb` 3D viewer | **MIT** (Commercial OK) | No | Yes | Browser ESM | Yes | **Conditional** (requires separate `npm install` approval + `.glb` models) |
| **GSAP + ScrollTrigger** | https://gsap.com/ | Scroll-scrubbed timelines | **GSAP Standard "No Charge"** (Commercial OK for non-SaaS sites) | No | Yes | Browser ESM | Yes | **Conditional** (requires separate `npm install` approval) |
| **Google Fonts (Inter / Vazirmatn / JetBrains Mono)** | https://fonts.google.com/ | EN/FA typography + tabular mono | **SIL OFL 1.1** (Commercial OK) | No | Yes | CSS `@font-face` | Yes (when self-hosted) | **Adopt** (system/fallback stack in offline preview; self-host WOFF2 in prod) |
