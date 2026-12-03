'use strict';

// Reusable Lightweight SVG Engineering Graphics Library (Illustrative Only — Not to Scale, Not Certified)
const SVG_WRAP_STYLE = 'max-width:100%;height:auto;border:1px solid var(--line);background:#fafbfc;display:block;';

const GRAPHICS = {
  bar_sections: `<svg viewBox="0 0 420 130" style="${SVG_WRAP_STYLE}" aria-label="Illustrative Bar Cross-Sections">
    <circle cx="75" cy="60" r="32" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
    <text x="56" y="112" font-family="monospace" font-size="11" fill="#173454">Round</text>
    <rect x="178" y="28" width="64" height="64" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
    <text x="188" y="112" font-family="monospace" font-size="11" fill="#173454">Square</text>
    <polygon points="345,26 375,43 375,77 345,94 315,77 315,43" fill="#eef2f6" stroke="#173454" stroke-width="2"/>
    <text x="333" y="112" font-family="monospace" font-size="11" fill="#173454">Hex</text>
  </svg>`,

  tubesheet_joint: `<svg viewBox="0 0 420 170" style="${SVG_WRAP_STYLE}" aria-label="Illustrative Tube-to-Tubesheet Joint Concept">
    <rect x="40" y="25" width="70" height="120" fill="#dfe6ed" stroke="#173454" stroke-width="2"/>
    <rect x="40" y="65" width="220" height="40" fill="#ffffff" stroke="#8B1E2B" stroke-width="2"/>
    <line x1="110" y1="25" x2="110" y2="145" stroke="#173454" stroke-width="2"/>
    <text x="44" y="18" font-family="monospace" font-size="10" fill="#173454">Tubesheet (T)</text>
    <text x="140" y="56" font-family="monospace" font-size="10" fill="#8B1E2B">Tube-to-Tubesheet Joint</text>
    <text x="140" y="122" font-family="monospace" font-size="10" fill="#697784">Expanded / Seal-Welded Concept</text>
  </svg>`,

  process_sequence: `<svg viewBox="0 0 680 90" style="${SVG_WRAP_STYLE}" aria-label="Illustrative Manufacturing Process Sequence">
    ${['Billet', 'Forging', 'Rolling', 'Machining', 'Heat Treat', 'Inspection'].map((step, i) => {
      const x = 14 + i * 112;
      return `<rect x="${x}" y="22" width="94" height="42" fill="#ffffff" stroke="#173454" stroke-width="1.5"/>
        <text x="${x + 47}" y="47" text-anchor="middle" font-family="monospace" font-size="11" fill="#173454">${step}</text>
        ${i < 5 ? `<line x1="${x + 94}" y1="43" x2="${x + 112}" y2="43" stroke="#8B1E2B" stroke-width="2"/>` : ''}`;
    }).join('')}
  </svg>`,

  inspection_workflow: `<svg viewBox="0 0 600 85" style="${SVG_WRAP_STYLE}" aria-label="Illustrative Inspection Workflow">
    ${['Dimensional', 'Chemical', 'Tensile', 'Ultrasonic', 'Traceability'].map((step, i) => {
      const x = 12 + i * 118;
      return `<rect x="${x}" y="20" width="102" height="40" fill="#f4f6f8" stroke="#1D5B9B" stroke-width="1.5"/>
        <text x="${x + 51}" y="44" text-anchor="middle" font-family="monospace" font-size="11" fill="#173454">${step}</text>`;
    }).join('')}
  </svg>`,
};

module.exports = { GRAPHICS };
