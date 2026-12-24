import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getIconData, iconToSVG } from '@iconify/utils';
import simpleIconsJson from '@iconify-json/simple-icons/icons.json' with { type: 'json' };
import lucideJson from '@iconify-json/lucide/icons.json' with { type: 'json' };
import { CYCLE_CSS, heartbeatFilterDef, heartbeatStrokeMarkup, glowFilterDef, breathingGlowBorder } from './lib/matrix.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets');

// Synced with assets/ui and assets/panels + 24s cycle15 hue-rotate
const THEMES = {
  dark: {
    panelBg: '#0a0e14',
    panelBdr: 'rgba(88, 182, 255, 0.24)',
    topHi: 'rgba(255, 255, 255, 0.08)',
    cardBg: '#131a24',
    cardBorder: 'rgba(88, 182, 255, 0.20)',
    insetBg: '#0e131b',
    insetBorder: 'rgba(88, 182, 255, 0.14)',
    accent: '#58b6ff',
    accentSoft: 'rgba(88, 182, 255, 0.12)',
    accentBorder: 'rgba(88, 182, 255, 0.36)',
    text: '#e6edf3',
    textMuted: '#9aa4b2',
    chipBg: '#192230',
    chipBorder: 'rgba(88, 182, 255, 0.22)',
    divider: 'rgba(255, 255, 255, 0.10)',
    stripBg: '#111822',
  },
  light: {
    panelBg: '#f0f4f8',
    panelBdr: 'rgba(9, 105, 218, 0.22)',
    topHi: 'rgba(255, 255, 255, 0.92)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(9, 105, 218, 0.18)',
    insetBg: '#f6f8fa',
    insetBorder: 'rgba(9, 105, 218, 0.14)',
    accent: '#0969da',
    accentSoft: 'rgba(9, 105, 218, 0.08)',
    accentBorder: 'rgba(9, 105, 218, 0.28)',
    text: '#1f2328',
    textMuted: '#59636e',
    chipBg: '#eef4fb',
    chipBorder: 'rgba(9, 105, 218, 0.22)',
    divider: 'rgba(31, 35, 40, 0.10)',
    stripBg: '#f8fafc',
  },
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function estimateChipWidth(label) {
  let w = 0;
  for (const ch of label) {
    if ('iIl1!|.,:;\' '.includes(ch)) w += 5.5;
    else if ('mwMW@%&'.includes(ch)) w += 14.5;
    else if (ch >= 'A' && ch <= 'Z') w += 11.5;
    else w += 9.8;
  }
  return Math.ceil(w) + 28;
}

function renderChips(chips, startX, startY, maxW, t) {
  const rowH = 36;
  const gapX = 10;
  const rows = [];
  let curRow = [];
  let curW = 0;

  for (const chip of chips) {
    const w = estimateChipWidth(chip);
    const needed = curRow.length === 0 ? w : curW + gapX + w;
    if (needed > maxW && curRow.length > 0) {
      rows.push({ items: curRow, totalW: curW });
      curRow = [{ chip, w }];
      curW = w;
    } else {
      curRow.push({ chip, w });
      curW = needed;
    }
  }
  if (curRow.length > 0) rows.push({ items: curRow, totalW: curW });

  const out = [];
  rows.forEach((row, rIdx) => {
    let cx = Math.round(startX + (maxW - row.totalW) / 2);
    const cy = startY + rIdx * rowH;
    for (const { chip, w } of row.items) {
      out.push(
        `<rect x="${cx}" y="${cy}" width="${w}" height="30" rx="15" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>` +
          `<text x="${cx + w / 2}" y="${cy + 21}" text-anchor="middle" font-size="18" font-weight="500" fill="${t.text}">${esc(chip)}</text>`
      );
      cx += w + gapX;
    }
  });
  return out.join('\n');
}

function renderVisual01(x, y, w, h, t, idPrefix) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const agents = [
    { ax: x + 124, ay: y + 28, label: 'Plan', lx: x + 104, ly: y + 34, anchor: 'end', delay: '0s' },
    { ax: x + w - 124, ay: y + 28, label: 'Retrieve', lx: x + w - 104, ly: y + 34, anchor: 'start', delay: '1.2s' },
    { ax: x + 124, ay: y + h - 28, label: 'Verify', lx: x + 104, ly: y + h - 22, anchor: 'end', delay: '2.4s' },
    { ax: x + w - 124, ay: y + h - 28, label: 'Act', lx: x + w - 104, ly: y + h - 22, anchor: 'start', delay: '3.6s' },
  ];

  const paths = agents
    .map(
      (a, idx) =>
        `<path id="${idPrefix}-v1-p${idx}" d="M ${cx} ${cy} L ${a.ax} ${a.ay}" stroke="${t.cardBorder}" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>` +
        `<circle r="4.5" fill="${t.accent}">` +
        `<animateMotion dur="4.8s" begin="${a.delay}" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear">` +
        `<mpath href="#${idPrefix}-v1-p${idx}"/>` +
        `</animateMotion>` +
        `</circle>`
    )
    .join('\n');

  const agentNodes = agents
    .map(
      (a) =>
        `<circle cx="${a.ax}" cy="${a.ay}" r="11" fill="${t.cardBg}" stroke="${t.accentBorder}" stroke-width="1.8"/>` +
        `<circle cx="${a.ax}" cy="${a.ay}" r="4.5" fill="${t.accent}" opacity="0.85">` +
        `<animate attributeName="opacity" values="0.4;1;0.4" dur="4.8s" begin="${a.delay}" repeatCount="indefinite"/>` +
        `</circle>` +
        `<text x="${a.lx}" y="${a.ly}" text-anchor="${a.anchor}" font-size="18" font-weight="500" fill="${t.textMuted}">${a.label}</text>`
    )
    .join('\n');

  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.insetBg}" stroke="${t.insetBorder}" stroke-width="1"/>
    ${paths}
    ${agentNodes}
    <circle cx="${cx}" cy="${cy}" r="22" fill="${t.accentSoft}" stroke="${t.accent}" stroke-width="1.5">
      <animate attributeName="r" values="20;24;20" dur="4.8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.7;0.3;0.7" dur="4.8s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${cx}" cy="${cy}" r="14" fill="${t.cardBg}" stroke="${t.accent}" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="${t.accent}"/>
  `;
}

function renderVisual02(x, y, w, h, t, idPrefix) {
  const nodes = [
    { nx: x + 42, ny: y + h / 2 },
    { nx: x + 96, ny: y + 28 },
    { nx: x + 96, ny: y + h - 28 },
    { nx: x + 158, ny: y + 36 },
    { nx: x + 158, ny: y + h - 36 },
    { nx: x + 214, ny: y + h / 2 },
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 4],
    [3, 5],
    [4, 5],
  ];

  const edgeSvg = edges
    .map(([a, b], i) => {
      const n1 = nodes[a];
      const n2 = nodes[b];
      return `<line x1="${n1.nx}" y1="${n1.ny}" x2="${n2.nx}" y2="${n2.ny}" stroke="${t.cardBorder}" stroke-width="1.8"/>` +
        `<line x1="${n1.nx}" y1="${n1.ny}" x2="${n2.nx}" y2="${n2.ny}" stroke="${t.accent}" stroke-width="2.2" opacity="0">` +
        `<animate attributeName="opacity" values="0;0.9;0" dur="5s" begin="${(i * 0.55).toFixed(2)}s" repeatCount="indefinite"/>` +
        `</line>`;
    })
    .join('\n');

  const nodeSvg = nodes
    .map(
      (n, i) =>
        `<circle cx="${n.nx}" cy="${n.ny}" r="10" fill="${t.cardBg}" stroke="${t.accentBorder}" stroke-width="1.8"/>` +
        `<circle cx="${n.nx}" cy="${n.ny}" r="5" fill="${t.accent}" opacity="0.25">` +
        `<animate attributeName="opacity" values="0.25;1;0.25" dur="5s" begin="${(i * 0.7).toFixed(2)}s" repeatCount="indefinite"/>` +
        `</circle>`
    )
    .join('\n');

  const gx = x + 266;
  const gy = y + 18;
  const gw = w - 288;
  const gh = h - 36;
  const curvePath = `M ${gx + 10} ${gy + 10} C ${gx + 46} ${gy + 14}, ${gx + 66} ${gy + gh - 18}, ${gx + 116} ${gy + gh - 10} S ${gx + gw - 36} ${gy + gh - 6}, ${gx + gw - 8} ${gy + gh - 6}`;

  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.insetBg}" stroke="${t.insetBorder}" stroke-width="1"/>
    ${edgeSvg}
    ${nodeSvg}
    <line x1="${x + 246}" y1="${y + 16}" x2="${x + 246}" y2="${y + h - 16}" stroke="${t.divider}" stroke-width="1"/>
    <path d="M ${gx} ${gy} L ${gx} ${gy + gh} L ${gx + gw} ${gy + gh}" stroke="${t.cardBorder}" stroke-width="1.5" fill="none"/>
    <path id="${idPrefix}-v2-curve" d="${curvePath}" stroke="${t.accent}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="${gx + gw - 8}" cy="${gy + gh - 6}" r="7" fill="none" stroke="${t.accent}" stroke-width="1.5" opacity="0.5">
      <animate attributeName="r" values="5;12;5" dur="5s" begin="3.4s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.8;0;0.8" dur="5s" begin="3.4s" repeatCount="indefinite"/>
    </circle>
    <circle r="5" fill="${t.accent}">
      <animateMotion dur="5s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="spline" keySplines="0.25 0.1 0.25 1; 0 0 1 1">
        <mpath href="#${idPrefix}-v2-curve"/>
      </animateMotion>
    </circle>
  `;
}

function renderVisual03(x, y, w, h, t) {
  const midY = y + h / 2 + 8;
  const sx = x + 22;
  const ex = x + w - 22;
  const spikeX = x + 332;
  const spikeY = y + 20;

  const waveD = [
    `M ${sx} ${midY}`,
    `Q ${sx + 20} ${midY - 14}, ${sx + 40} ${midY}`,
    `T ${sx + 80} ${midY}`,
    `T ${sx + 120} ${midY}`,
    `T ${sx + 160} ${midY}`,
    `T ${sx + 200} ${midY}`,
    `T ${sx + 240} ${midY}`,
    `L ${sx + 280} ${midY + 6}`,
    `L ${spikeX - 18} ${midY - 4}`,
    `L ${spikeX} ${spikeY}`,
    `L ${spikeX + 16} ${midY + 14}`,
    `L ${spikeX + 34} ${midY - 4}`,
    `Q ${spikeX + 60} ${midY + 10}, ${spikeX + 86} ${midY}`,
    `T ${ex} ${midY}`,
  ].join(' ');

  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.insetBg}" stroke="${t.insetBorder}" stroke-width="1"/>
    <line x1="${sx}" y1="${midY}" x2="${ex}" y2="${midY}" stroke="${t.divider}" stroke-width="1" stroke-dasharray="4 4"/>
    <line x1="${sx}" y1="${y + 26}" x2="${ex}" y2="${y + 26}" stroke="${t.divider}" stroke-width="1" stroke-dasharray="2 6" opacity="0.6"/>
    <path d="${waveD}" stroke="${t.cardBorder}" stroke-width="2" fill="none" stroke-linejoin="round"/>
    <path d="${waveD}" stroke="${t.accent}" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-dasharray="140 600">
      <animate attributeName="stroke-dashoffset" from="140" to="-600" dur="5.2s" repeatCount="indefinite"/>
    </path>
    <circle cx="${spikeX}" cy="${spikeY}" r="5" fill="${t.accent}"/>
    <circle cx="${spikeX}" cy="${spikeY}" r="8" fill="none" stroke="${t.accent}" stroke-width="2" opacity="0">
      <animate attributeName="r" values="6;22" dur="5.2s" begin="2.4s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.95;0" dur="5.2s" begin="2.4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${spikeX}" cy="${spikeY}" r="14" fill="none" stroke="${t.accent}" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.7"/>
  `;
}

function renderVisual04(x, y, w, h, t, idPrefix) {
  const fx = x + 26;
  const mx = x + 318;
  const mw = 82;
  const my = y + 24;
  const mh = h - 48;
  const ox = x + 430;

  const features = [
    { fy: y + 22, barW: 92, important: true, delay: '0s' },
    { fy: y + 46, barW: 54, important: false, delay: '0.8s' },
    { fy: y + 70, barW: 102, important: true, delay: '1.6s' },
    { fy: y + 94, barW: 44, important: false, delay: '2.4s' },
  ];

  const featSvg = features
    .map((f, i) => {
      const startX = fx + 114;
      const endX = mx;
      const targetY = y + 34 + i * 16;
      const pD = `M ${startX} ${f.fy} C ${startX + 75} ${f.fy}, ${endX - 75} ${targetY}, ${endX} ${targetY}`;
      return `
        <rect x="${fx}" y="${f.fy - 6}" width="${f.barW}" height="12" rx="6" fill="${f.important ? t.accent : t.cardBorder}" opacity="${f.important ? '0.9' : '0.65'}"/>
        <path id="${idPrefix}-v4-p${i}" d="${pD}" stroke="${f.important ? t.accentBorder : t.divider}" stroke-width="${f.important ? '2.2' : '1.4'}" fill="none"/>
        ${
          f.important
            ? `<circle r="4.5" fill="${t.accent}"><animateMotion dur="4.6s" begin="${f.delay}" repeatCount="indefinite"><mpath href="#${idPrefix}-v4-p${i}"/></animateMotion></circle>`
            : ''
        }
      `;
    })
    .join('\n');

  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.insetBg}" stroke="${t.insetBorder}" stroke-width="1"/>
    ${featSvg}
    <rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="10" fill="${t.cardBg}" stroke="${t.accent}" stroke-width="1.8"/>
    <circle cx="${mx + mw / 2}" cy="${my + mh / 2}" r="12" fill="${t.accentSoft}" stroke="${t.accent}" stroke-width="1.5">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="4.6s" repeatCount="indefinite"/>
    </circle>
    <line x1="${mx + mw}" y1="${y + h / 2}" x2="${ox}" y2="${y + h / 2}" stroke="${t.accent}" stroke-width="2.2"/>
    <rect x="${ox}" y="${y + h / 2 - 14}" width="50" height="28" rx="8" fill="${t.accentSoft}" stroke="${t.accent}" stroke-width="1.6"/>
    <circle cx="${ox + 25}" cy="${y + h / 2}" r="5" fill="${t.accent}">
      <animate attributeName="r" values="4;6.5;4" dur="4.6s" repeatCount="indefinite"/>
    </circle>
  `;
}

const CARDS = [
  {
    num: 'TRACK 01',
    title: 'Agentic & Reasoning Systems',
    purposeLines: ['Agents that plan, retrieve, verify and act.'],
    chips: ['Agentic AI', 'Multi-Agent Orchestration', 'RAG'],
    research: null,
    proofLines: ['Proof: Agentic CTI-Hybrid, presented at ICCSI 2026'],
    visual: renderVisual01,
    stagger: '0s',
    sweepDelay: '0s',
  },
  {
    num: 'TRACK 02',
    title: 'Learning Methods',
    purposeLines: ['Models that learn structure, dynamics', 'and better search.'],
    chips: ['Generative Vision', 'GNNs', 'Neural ODEs & LNNs', 'Bio-Inspired Optimizers'],
    research: null,
    proofLines: ['Proof: NeuralJackal Optimizer (E-GJO', 'benchmarked against PSO and GA)'],
    visual: renderVisual02,
    stagger: '0.15s',
    sweepDelay: '1.5s',
  },
  {
    num: 'TRACK 03',
    title: 'Industrial & Connected Systems',
    purposeLines: ['AI that watches machines and networks', 'and flags trouble early.'],
    chips: ['Sensor Fusion', 'Anomaly Detection', 'Physics-ML', 'Predictive Maintenance'],
    research: ['Research: 6G SAGIN Digital Twins · O-RAN DRL Slicing'],
    proofLines: ['Proof: SENTINEX, Caterpillar Tech Challenge', '2026 Top 10 of 1,500+ teams'],
    visual: renderVisual03,
    stagger: '0.30s',
    sweepDelay: '3.0s',
  },
  {
    num: 'TRACK 04',
    title: 'Trust & Domains',
    purposeLines: ['AI people can understand and rely on.'],
    chips: ['Model Interpretability', 'Healthcare AI', 'Financial Intelligence'],
    research: null,
    proofLines: ['Proof: CrediSense AI, 1st place at HackRush 2025'],
    visual: renderVisual04,
    stagger: '0.45s',
    sweepDelay: '4.5s',
  },
];

function renderCard(c, x, y, cardW, cardH, t, idPrefix) {
  const innerX = x + 24;
  const innerW = cardW - 48;
  const perim = 2 * (cardW + cardH);

  const purposeSvg = c.purposeLines
    .map(
      (line, li) =>
        `<text x="${innerX}" y="${y + 230 + li * 24}" font-size="18" font-weight="400" fill="${t.textMuted}">${esc(line)}</text>`
    )
    .join('\n');

  const chipsSvg = renderChips(c.chips, innerX, y + 276, innerW, t);

  const researchSvg = c.research
    ? c.research
        .map(
          (line, li) =>
            `<text x="${innerX}" y="${y + 388 + li * 22}" font-size="18" font-weight="500" fill="${t.text}">${esc(line)}</text>`
        )
        .join('\n')
    : '';

  const proofBoxH = c.proofLines.length > 1 ? 58 : 38;
  const proofRx = c.proofLines.length > 1 ? 14 : 19;
  const areaTop = c.research ? y + 398 : y + 364;
  const areaBot = y + cardH;
  const proofBoxY = Math.round(areaTop + (areaBot - areaTop - proofBoxH) / 2);
  const proofCenterY = proofBoxY + proofBoxH / 2;
  const proofSvg = `
    <rect x="${innerX}" y="${proofBoxY}" width="${innerW}" height="${proofBoxH}" rx="${proofRx}" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="1"/>
    ${c.proofLines
      .map((line, li) => {
        const ty =
          c.proofLines.length === 1
            ? proofCenterY + 6
            : proofCenterY + (li === 0 ? -5 : 17);
        return `<text x="${innerX + innerW / 2}" y="${ty}" text-anchor="middle" class="serif" font-size="18" font-weight="600" fill="${t.text}">${esc(line)}</text>`;
      })
      .join('\n')}
  `;

  return `
    <g class="card" style="animation-delay: ${c.stagger};">
      <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="18" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
      ${breathingGlowBorder(x, y, cardW, cardH, 18, t.accent, 'collab-cbglow', parseFloat(c.stagger))}
      <rect class="border-sweep" x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="18" fill="none" stroke="${t.accent}" stroke-width="2" stroke-dasharray="180 ${perim}" style="animation-delay: ${c.sweepDelay};"/>
      <text x="${innerX}" y="${y + 36}" font-size="18" font-weight="700" letter-spacing="1.4" fill="${t.accent}">${c.num}</text>
      <text x="${innerX}" y="${y + 68}" font-size="25" font-weight="700" class="serif" fill="${t.text}">${esc(c.title)}</text>
      ${c.visual(innerX, y + 84, innerW, 118, t, idPrefix)}
      ${purposeSvg}
      ${chipsSvg}
      <line x1="${innerX}" y1="${y + 364}" x2="${innerX + innerW}" y2="${y + 364}" stroke="${t.divider}" stroke-width="1"/>
      ${researchSvg}
      ${proofSvg}
    </g>
  `;
}

function buildOuterPanelBgAnim(W, H, t) {
  // Subtle animated horizon + wave + pulsing grid nodes on the overall bg panel
  const waveY1 = Math.round(H * 0.25);
  const waveY2 = Math.round(H * 0.72);
  const p1 = `M -120 ${waveY1} Q ${Math.round(W * 0.25)} ${waveY1 - 24} ${Math.round(W * 0.5)} ${waveY1} T ${W + 120} ${waveY1} T ${W * 2 + 120} ${waveY1}`;
  const p2 = `M -120 ${waveY2} Q ${Math.round(W * 0.25)} ${waveY2 + 22} ${Math.round(W * 0.5)} ${waveY2} T ${W + 120} ${waveY2} T ${W * 2 + 120} ${waveY2}`;
  const dots = [];
  const cols = Math.max(6, Math.round(W / 90));
  const rows = Math.max(2, Math.round(H / 110));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = Math.round(((c + 0.5) * W) / cols);
      const dy = Math.round(((r + 0.5) * H) / rows);
      const dur = (4.0 + ((c + r) % 4) * 0.9).toFixed(1);
      const begin = (((c * 3 + r * 5) % 9) * 0.45).toFixed(2);
      dots.push(
        `<circle cx="${dx}" cy="${dy}" r="1.4" fill="${t.accent}" opacity="0.06">` +
        `<animate attributeName="opacity" values="0.04;0.24;0.04" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`
      );
    }
  }
  return `
    <g>${dots.join('')}</g>
    <g fill="none" stroke="${t.accent}" stroke-linecap="round">
      <path d="${p1}" stroke-width="1.2" stroke-opacity="0.12" stroke-dasharray="10 8">
        <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="7s" repeatCount="indefinite"/>
      </path>
      <path d="${p2}" stroke-width="1" stroke-opacity="0.09" stroke-dasharray="14 10">
        <animate attributeName="stroke-dashoffset" from="0" to="48" dur="9s" repeatCount="indefinite"/>
      </path>
    </g>
    <rect x="-160" y="0" width="160" height="${H}" fill="${t.accent}" opacity="0.025">
      <animate attributeName="x" values="-160;${W + 80}" dur="11s" repeatCount="indefinite"/>
    </rect>
  `;
}

function svgWrapper(W, H, perim, t, body) {
  const r = 20;
  const clipId = `collab-clip-${W}-${H}`;
  const topPath = `M 0.5 ${H} L 0.5 ${r} A ${r - 0.5} ${r - 0.5} 0 0 1 ${r} 0.5 L ${W - r} 0.5 A ${r - 0.5} ${r - 0.5} 0 0 1 ${W - 0.5} ${r} L ${W - 0.5} ${H}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Let's Build Together — Open to research, open-source and applied AI collaborations across Agentic and Reasoning Systems, Learning Methods, Industrial and Connected Systems, and Trust and Domains.">
  <style>
${CYCLE_CSS}
    text {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
    }
    .serif {
      font-family: 'Times New Roman', Times, Georgia, serif;
    }
    .card {
      opacity: 0;
      transform: translateY(12px);
      animation: cardIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .border-sweep {
      opacity: 0.75;
      stroke-dashoffset: 180;
      animation: sweepBorder 6s linear infinite;
    }
    @keyframes cardIn {
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes sweepBorder {
      0% { stroke-dashoffset: 180; opacity: 0; }
      8% { opacity: 0.85; }
      28% { stroke-dashoffset: -${perim}; opacity: 0; }
      100% { stroke-dashoffset: -${perim}; opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .card { opacity: 1; transform: none; animation: none; }
      .border-sweep { animation: none; opacity: 0; }
      * { animation: none !important; }
    }
  </style>
  <defs>
    <clipPath id="${clipId}"><path d="${topPath} Z"/></clipPath>
    ${heartbeatFilterDef(`${clipId}-hbf`)}
    ${glowFilterDef('collab-cbglow')}
  </defs>
  <g class="accent-cycle">
    <path d="${topPath} Z" fill="${t.panelBg}"/>
    <g clip-path="url(#${clipId})">
      ${buildOuterPanelBgAnim(W, H, t)}
    </g>
    <line x1="20" y1="1.5" x2="${W - 20}" y2="1.5" stroke="${t.topHi}" stroke-width="1"/>
    <path d="${topPath}" fill="none" stroke="${t.panelBdr}" stroke-width="1.33"/>
    ${heartbeatStrokeMarkup(topPath, t.accent, `${clipId}-hbf`)}
    ${body}
  </g>
</svg>
`;
}

function buildDesktopSvg(themeName) {
  const t = THEMES[themeName];
  const W = 1200;
  const cardW = 556;
  const cardH = 472;
  const gap = 24;
  const padX = 32;
  const gridTop = 132;
  const perim = 2 * (cardW + cardH);

  const cardsSvg = CARDS.map((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = padX + col * (cardW + gap);
    const y = gridTop + row * (cardH + gap);
    return renderCard(c, x, y, cardW, cardH, t, `d-${themeName}`);
  }).join('\n');

  const stripY = gridTop + 2 * cardH + gap + 24;
  const stripH = 112;
  const stripW = W - 2 * padX;

  const stripTiles = [
    {
      title: 'Research co-authoring',
      sub: 'Papers and experiments',
      icon: (ix, iy) =>
        `<path d="M${ix + 14} ${iy + 2}H${ix + 6}a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V${iy + 8}z M${ix + 14} ${iy + 2}v6h6 M${ix + 8} ${iy + 13}h8 M${ix + 8} ${iy + 17}h5"/>`,
    },
    {
      title: 'Open-source builds',
      sub: 'Tools and agent systems',
      icon: (ix, iy) =>
        `<path d="M${ix + 6} ${iy + 9}v6 M${ix + 18} ${iy + 11}a6 6 0 0 1-6 6H${ix + 9} M${ix + 6} ${iy + 6}m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M${ix + 6} ${iy + 18}m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M${ix + 18} ${iy + 8}m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/>`,
    },
    {
      title: 'Hackathon teams',
      sub: 'Fast, focused building',
      icon: (ix, iy) =>
        `<path d="M${ix + 13} ${iy + 2}L${ix + 4} ${iy + 14}h7l-1 8 9-12h-7l1-8z"/>`,
    },
    {
      title: 'Industry prototypes',
      sub: 'From idea to working demo',
      icon: (ix, iy) =>
        `<path d="M${ix + 12} ${iy + 2}l8.5 5v10L${ix + 12} ${iy + 22}l-8.5-5V${iy + 7}L${ix + 12} ${iy + 2}z M${ix + 12} ${iy + 22}V${iy + 12} M${ix + 20.5} ${iy + 7}L${ix + 12} ${iy + 12} ${ix + 3.5} ${iy + 7}"/>`,
    },
  ];

  const tilePadX = 16;
  const tileGap = 12;
  const tileW = (stripW - 2 * tilePadX - 3 * tileGap) / 4; // 267
  const tileH = 62;
  const tileY = stripY + 38;

  const stripTilesSvg = stripTiles
    .map((st, i) => {
      const tx = padX + tilePadX + i * (tileW + tileGap);
      const begin = `${i * 2}s`;
      const iconPaths = st.icon(tx + 12, tileY + 19);
      return `
        <g>
          <rect x="${tx}" y="${tileY}" width="${tileW}" height="${tileH}" rx="11" fill="${t.cardBg}" stroke="${t.insetBorder}" stroke-width="1"/>
          <rect x="${tx}" y="${tileY}" width="${tileW}" height="${tileH}" rx="11" fill="${t.accentSoft}" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.04;0.21;0.25;1" dur="8s" begin="${begin}" repeatCount="indefinite"/>
          </rect>
          <rect x="${tx}" y="${tileY}" width="${tileW}" height="${tileH}" rx="11" fill="none" stroke="${t.accent}" stroke-width="1.8" opacity="0">
            <animate attributeName="opacity" values="0;0.95;0.95;0;0" keyTimes="0;0.04;0.21;0.25;1" dur="8s" begin="${begin}" repeatCount="indefinite"/>
          </rect>
          <g fill="none" stroke="${t.textMuted}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.45">
            ${iconPaths}
          </g>
          <g fill="none" stroke="${t.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100" stroke-dashoffset="100">
            ${iconPaths}
            <animate attributeName="stroke-dashoffset" values="100;0;0;100;100" keyTimes="0;0.10;0.22;0.25;1" dur="8s" begin="${begin}" repeatCount="indefinite"/>
          </g>
          <text x="${tx + 44}" y="${tileY + 26}" font-size="18" font-weight="700" fill="${t.text}">${esc(st.title)}</text>
          <text x="${tx + 44}" y="${tileY + 48}" font-size="16" font-weight="400" fill="${t.textMuted}">${esc(st.sub)}</text>
        </g>
      `;
    })
    .join('\n');

  const H = stripY + stripH + 14;

  const body = `
    <text x="${W / 2}" y="64" text-anchor="middle" class="serif" font-size="38" font-weight="700" fill="${t.text}">Let&#8217;s Build Together</text>
    <text x="${W / 2}" y="100" text-anchor="middle" font-size="20" font-weight="400" fill="${t.textMuted}">Open to research, open-source and applied AI collaborations</text>
    ${cardsSvg}
    <g>
      <rect x="${padX}" y="${stripY}" width="${stripW}" height="${stripH}" rx="16" fill="${t.stripBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
      <text x="${W / 2}" y="${stripY + 26}" text-anchor="middle" class="serif" font-size="18" font-weight="700" letter-spacing="1.6" fill="${t.accent}">WAYS TO WORK TOGETHER</text>
      ${stripTilesSvg}
    </g>
  `;

  return svgWrapper(W, H, perim, t, body);
}

function buildMobileSvg(themeName) {
  const t = THEMES[themeName];
  const W = 600;
  const padX = 24;
  const cardW = W - 2 * padX; // 552
  const cardH = 472;
  const gap = 24;
  const gridTop = 148;
  const perim = 2 * (cardW + cardH);

  const cardsSvg = CARDS.map((c, idx) => {
    const y = gridTop + idx * (cardH + gap);
    return renderCard(c, padX, y, cardW, cardH, t, `m-${themeName}`);
  }).join('\n');

  const stripY = gridTop + 4 * cardH + 3 * gap + 24;
  const stripH = 148;
  const stripW = cardW;

  const H = stripY + stripH + 14;

  const body = `
    <text x="${W / 2}" y="58" text-anchor="middle" class="serif" font-size="34" font-weight="700" fill="${t.text}">Let&#8217;s Build Together</text>
    <text x="${W / 2}" y="92" text-anchor="middle" font-size="18" font-weight="400" fill="${t.textMuted}">Open to research, open-source and</text>
    <text x="${W / 2}" y="116" text-anchor="middle" font-size="18" font-weight="400" fill="${t.textMuted}">applied AI collaborations</text>
    ${cardsSvg}
    <g>
      <rect x="${padX}" y="${stripY}" width="${stripW}" height="${stripH}" rx="16" fill="${t.stripBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
      <text x="${W / 2}" y="${stripY + 34}" text-anchor="middle" class="serif" font-size="19" font-weight="700" letter-spacing="1.6" fill="${t.accent}">WAYS TO WORK TOGETHER</text>
      <text x="${padX + 150}" y="${stripY + 72}" text-anchor="middle" font-size="18" font-weight="600" fill="${t.text}">Research co-authoring</text>
      <text x="${padX + 276}" y="${stripY + 72}" text-anchor="middle" font-size="18" font-weight="600" fill="${t.accent}">&#8594;</text>
      <text x="${padX + 410}" y="${stripY + 72}" text-anchor="middle" font-size="18" font-weight="600" fill="${t.text}">Open-source builds</text>
      <text x="${padX + 150}" y="${stripY + 106}" text-anchor="middle" font-size="18" font-weight="600" fill="${t.text}">Hackathon teams</text>
      <text x="${padX + 276}" y="${stripY + 106}" text-anchor="middle" font-size="18" font-weight="600" fill="${t.accent}">&#8594;</text>
      <text x="${padX + 410}" y="${stripY + 106}" text-anchor="middle" font-size="18" font-weight="600" fill="${t.text}">Industry prototypes</text>
      <line x1="${padX + 36}" y1="${stripY + 128}" x2="${padX + stripW - 36}" y2="${stripY + 128}" stroke="${t.divider}" stroke-width="2" stroke-linecap="round"/>
      <line x1="${padX + 36}" y1="${stripY + 128}" x2="${padX + stripW - 36}" y2="${stripY + 128}" stroke="${t.accent}" stroke-width="3" stroke-linecap="round" stroke-dasharray="90 ${stripW}">
        <animate attributeName="stroke-dashoffset" from="90" to="-${stripW - 72}" dur="4.5s" repeatCount="indefinite"/>
      </line>
    </g>
  `;

  return svgWrapper(W, H, perim, t, body);
}

// Clickable icon pill buttons below the SVG (Email, LinkedIn, Portfolio)
function buildActionButton(key, label, iconSpec, brandColor, themeName) {
  const t = THEMES[themeName];
  const W = 210;
  const H = 52;
  const iconData = iconSpec.si
    ? getIconData(simpleIconsJson, iconSpec.si)
    : getIconData(lucideJson, iconSpec.lucide);
  const rendered = iconToSVG(iconData, { height: 20 });
  const vb = rendered.attributes.viewBox || '0 0 24 24';
  const body = iconSpec.si
    ? rendered.body.replace(/currentColor/g, brandColor).replace(/fill="[^"]*"/g, `fill="${brandColor}"`)
    : rendered.body.replace(/currentColor/g, brandColor);
  const iconSvg = iconSpec.si
    ? `<svg x="20" y="16" width="20" height="20" viewBox="${vb}" fill="${brandColor}">${body}</svg>`
    : `<svg x="20" y="16" width="20" height="20" viewBox="${vb}" fill="none" stroke="${brandColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
  <style>
${CYCLE_CSS}
    text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <g class="accent-cycle">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
    <rect x="12" y="10" width="36" height="32" rx="9" fill="${brandColor}" fill-opacity="0.14" stroke="${brandColor}" stroke-opacity="0.35" stroke-width="1"/>
    ${iconSvg}
    <text x="62" y="32" font-size="18" font-weight="600" fill="${t.text}">${esc(label)}</text>
    <path d="M180 30l6-6m-4.5 0H186v4.5" fill="none" stroke="${t.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`;
}

function buildBotPanelSvg(themeName) {
  const t = THEMES[themeName];
  const W = 900;
  const H = 36;
  const r = 18;
  const botPath = `M 0.5 0 L 0.5 ${H - r} A ${r - 0.5} ${r - 0.5} 0 0 0 ${r} ${H - 0.5} L ${W - r} ${H - 0.5} A ${r - 0.5} ${r - 0.5} 0 0 0 ${W - 0.5} ${H - r} L ${W - 0.5} 0`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Collaborate panel bottom">
  <style>
${CYCLE_CSS}
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>
    <clipPath id="cbot-clip-${themeName}"><path d="${botPath} Z"/></clipPath>
    ${heartbeatFilterDef(`cbot-hbf-${themeName}`)}
  </defs>
  <g class="accent-cycle">
    <path d="${botPath} Z" fill="${t.panelBg}"/>
    <g clip-path="url(#cbot-clip-${themeName})">
      <path d="M-120 18 Q 120 4 360 18 T 840 18 T 1320 18" fill="none" stroke="${t.accent}" stroke-width="1.4" stroke-opacity="0.16">
        <animateTransform attributeName="transform" type="translate" values="0 0;-480 0" dur="10s" repeatCount="indefinite"/>
      </path>
    </g>
    <path d="${botPath}" fill="none" stroke="${t.panelBdr}" stroke-width="1"/>
    ${heartbeatStrokeMarkup(botPath, t.accent, `cbot-hbf-${themeName}`)}
  </g>
</svg>
`;
}

for (const theme of ['dark', 'light']) {
  const desktopPath = path.join(OUT_DIR, `collaborate-${theme}.svg`);
  fs.writeFileSync(desktopPath, buildDesktopSvg(theme), 'utf8');
  console.log(`Wrote ${desktopPath}`);

  const mobilePath = path.join(OUT_DIR, `collaborate-mobile-${theme}.svg`);
  fs.writeFileSync(mobilePath, buildMobileSvg(theme), 'utf8');
  console.log(`Wrote ${mobilePath}`);

  const botPath = path.join(OUT_DIR, `collaborate-bot-${theme}.svg`);
  fs.writeFileSync(botPath, buildBotPanelSvg(theme), 'utf8');
  console.log(`Wrote ${botPath}`);

  const buttons = [
    ['email', 'Email', { si: 'gmail' }, '#EA4335'],
    ['linkedin', 'LinkedIn', { si: 'linkedin' }, '#0A66C2'],
    ['portfolio', 'Portfolio', { lucide: 'globe' }, THEMES[theme].accent],
  ];
  for (const [key, label, spec, color] of buttons) {
    const btnPath = path.join(OUT_DIR, `collaborate-link-${key}-${theme}.svg`);
    fs.writeFileSync(btnPath, buildActionButton(key, label, spec, color, theme), 'utf8');
    console.log(`Wrote ${btnPath}`);
  }
}
