import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import * as simpleIcons from 'simple-icons';

const STACK_ICON_KEYS = {
  React: 'siReact',
  'Next.js': 'siNextdotjs',
  'Node.js': 'siNodedotjs',
  Express: 'siExpress',
  MongoDB: 'siMongodb',
  Firebase: 'siFirebase',
  Python: 'siPython',
  'C++': 'siCplusplus',
  Java: 'siOpenjdk',
  'Tailwind CSS': 'siTailwindcss',
  PyTorch: 'siPytorch',
  FastAPI: 'siFastapi',
  SQLite: 'siSqlite',
  Git: 'siGit',
  Vercel: 'siVercel',
  Tableau: 'siTableau',
};

// Fallback 24x24 path for Tableau (removed from simple-icons v13+)
const FALLBACK_ICONS = {
  Tableau: {
    hex: 'E97627',
    path: 'M11.2 1h1.6v2.6h2.6v1.6h-2.6v2.6h-1.6V5.2H8.6V3.6h2.6V1zm0 15.2h1.6v2.6h2.6v1.6h-2.6V23h-1.6v-2.6H8.6v-1.6h2.6v-2.6zM1 11.2h2.6V8.6h1.6v2.6h2.6v1.6H5.2v2.6H3.6v-2.6H1v-1.6zm15.2 0h2.6V8.6h1.6v2.6H23v1.6h-2.6v2.6h-1.6v-2.6h-2.6v-1.6zM11 8.4h2v2.6h2.6v2H13v2.6h-2V13H8.4v-2H11V8.4zM4.7 4.2h1.2v1.5h1.5v1.2H5.9v1.5H4.7V6.9H3.2V5.7h1.5V4.2zm13.4 0h1.2v1.5h1.5v1.2h-1.5v1.5h-1.2V6.9h-1.5V5.7h1.5V4.2zM4.7 15.6h1.2v1.5h1.5v1.2H5.9v1.5H4.7v-1.5H3.2v-1.2h1.5v-1.5zm13.4 0h1.2v1.5h1.5v1.2h-1.5v1.5h-1.2v-1.5h-1.5v-1.2h1.5v-1.5z',
  },
};

function isDarkHex(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.25;
}

function resolveStackIcon(name) {
  const key = STACK_ICON_KEYS[name];
  if (key && simpleIcons[key]) return simpleIcons[key];
  return FALLBACK_ICONS[name] || null;
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CONFIG_PATH = resolve(__dirname, 'config.json');

const FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

const SANS_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO_FONT = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHex(r, g, b) {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function fmtNum(n) {
  const num = Number(n) || 0;
  if (num >= 10000) return `${(num / 1000).toFixed(1)}k`;
  return num.toLocaleString('en-US');
}

function wrapText(text, maxChars = 54, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let line = '';
  let i = 0;
  for (; i < words.length; i += 1) {
    const word = words[i];
    const next = line ? `${line} ${word}` : word;
    if (next.length <= maxChars) {
      line = next;
    } else {
      if (line) {
        lines.push(line);
        if (lines.length === maxLines) {
          line = '';
          break;
        }
      }
      line = word;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
    i += 1;
  }
  if (i < words.length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/[.,;:]$/, '')}…`;
  }
  return lines;
}

/**
 * Loads profile/avatar.jpg as a base64 data URI so the original photo embeds
 * directly inside GitHub-safe standalone SVGs with zero external requests.
 */
async function loadAvatarDataUri(config) {
  const imgPath = resolve(ROOT, config.avatar?.path || 'profile/avatar.jpg');
  const rawBuf = await readFile(imgPath);
  const ext = extname(imgPath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${rawBuf.toString('base64')}`;
}

function renderPixelWord(word, { x, y, cell = 9, gap = 2, letterGap = 10, fill = '#f43f5e', className = 'pw' }) {
  const chars = String(word || 'SOURA').toUpperCase().slice(0, 8).split('');
  let cursorX = x;
  const parts = [];
  const step = cell + gap;

  chars.forEach((ch, ci) => {
    const glyph = FONT_5X7[ch] || FONT_5X7[' '];
    const delay = (ci * 0.14).toFixed(2);
    parts.push(`<g class="${className}" style="animation-delay:${delay}s">`);
    for (let r = 0; r < glyph.length; r += 1) {
      for (let c = 0; c < glyph[r].length; c += 1) {
        if (glyph[r][c] === '1') {
          parts.push(
            `<rect x="${cursorX + c * step}" y="${y + r * step}" width="${cell}" height="${cell}" rx="1.5" fill="${fill}"/>`
          );
        }
      }
    }
    parts.push('</g>');
    cursorX += 5 * step - gap + letterGap;
  });

  return parts.join('');
}

function renderHeroSvg(config, avatarDataUri, mode) {
  const t = config.theme[mode];
  const W = 860;
  const H = 264;
  const id = `hero-${mode}`;
  const frameX = 32;
  const frameY = 34;
  const frameSize = 180;
  const portraitSize = 164;
  const imgX = frameX + (frameSize - portraitSize) / 2;
  const imgY = frameY + (frameSize - portraitSize) / 2;

  const shortName = String(config.shortName || 'SOURA').toUpperCase().slice(0, 8);
  const pixelCellW = shortName.length > 6 ? 6.5 : shortName.length === 6 ? 7.5 : 8.5;
  const pixelGap = shortName.length > 6 ? 1.5 : 2;
  const letterGap = shortName.length > 6 ? 7 : 10;

  const badges = (config.badges || ['Full-Stack', 'Machine Learning', 'Open Source']).slice(0, 3);
  let badgeX = 248;
  const badgeSvg = badges
    .map((label, idx) => {
      const w = Math.max(84, Math.round(label.length * 6.45 + 32));
      const out = `
      <g class="badge" style="animation-delay:${(0.18 + idx * 0.1).toFixed(2)}s">
        <rect x="${badgeX}" y="176" width="${w}" height="24" rx="12" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="1"/>
        <circle cx="${badgeX + 12}" cy="188" r="2.8" fill="${t.accent}"/>
        <text x="${badgeX + 21}" y="191.8" font-family="${MONO_FONT}" font-size="10.5" font-weight="600" fill="${mode === 'dark' ? '#fecdd3' : t.accentBright}">${esc(label)}</text>
      </g>`;
      badgeX += w + 10;
      return out;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(config.fullName)} — ${esc(config.role)}">
  <defs>
    <pattern id="${id}-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.gridDot}" opacity="0.75"/>
    </pattern>
    <linearGradient id="${id}-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accentBright}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-word" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.text}"/>
      <stop offset="68%" stop-color="${t.text}"/>
      <stop offset="100%" stop-color="${t.accent}"/>
    </linearGradient>
    <linearGradient id="${id}-scan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-avatar-clip">
      <rect x="${imgX}" y="${imgY}" width="${portraitSize}" height="${portraitSize}" rx="8"/>
    </clipPath>
    <clipPath id="${id}-card-clip">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/>
    </clipPath>
  </defs>
  <style>
    @keyframes ${id}-blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.15; }
    }
    @keyframes ${id}-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.55; transform: scale(0.92); }
    }
    @keyframes ${id}-scanline {
      0% { transform: translateY(-30px); opacity: 0; }
      15% { opacity: 1; }
      85% { opacity: 1; }
      100% { transform: translateY(${portraitSize + 24}px); opacity: 0; }
    }
    @keyframes ${id}-letter {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-2.5px); }
    }
    @keyframes ${id}-sweep {
      0% { transform: translateX(-${W}px); }
      100% { transform: translateX(${W}px); }
    }
    @keyframes ${id}-badge-glow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.86; }
    }
    .${id}-cursor { animation: ${id}-blink 1.05s steps(1, end) infinite; }
    .${id}-dot { transform-box: fill-box; transform-origin: center; animation: ${id}-pulse 2.2s ease-in-out infinite; }
    .${id}-scan { animation: ${id}-scanline 4.4s ease-in-out infinite; }
    .${id}-pw { animation: ${id}-letter 3.6s ease-in-out infinite; }
    .${id}-sweep { animation: ${id}-sweep 6s ease-in-out infinite; }
    .badge { animation: ${id}-badge-glow 4.8s ease-in-out infinite; }
  </style>

  <g clip-path="url(#${id}-card-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}-dots)"/>
    <circle cx="820" cy="18" r="170" fill="${t.accent}" opacity="${mode === 'dark' ? '0.07' : '0.045'}"/>
    <rect class="${id}-sweep" x="0" y="0" width="${W}" height="3" fill="url(#${id}-accent)"/>

    <!-- Left portrait frame (original photo) -->
    <rect x="${frameX}" y="${frameY}" width="${frameSize}" height="${frameSize}" rx="12" fill="${t.pixelFrameBg}" stroke="${t.borderStrong}" stroke-width="1.2"/>
    <g clip-path="url(#${id}-avatar-clip)">
      <image href="${avatarDataUri}" x="${imgX}" y="${imgY}" width="${portraitSize}" height="${portraitSize}" preserveAspectRatio="xMidYMid slice"/>
    </g>
    <!-- Crisp crimson corner brackets -->
    <path d="M ${frameX - 4} ${frameY + 18} L ${frameX - 4} ${frameY - 4} L ${frameX + 18} ${frameY - 4}" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M ${frameX + frameSize - 18} ${frameY - 4} L ${frameX + frameSize + 4} ${frameY - 4} L ${frameX + frameSize + 4} ${frameY + 18}" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M ${frameX - 4} ${frameY + frameSize - 18} L ${frameX - 4} ${frameY + frameSize + 4} L ${frameX + 18} ${frameY + frameSize + 4}" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M ${frameX + frameSize - 18} ${frameY + frameSize + 4} L ${frameX + frameSize + 4} ${frameY + frameSize + 4} L ${frameX + frameSize + 4} ${frameY + frameSize - 18}" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round"/>

    <!-- Status pill under portrait -->
    <rect x="${frameX + 20}" y="${frameY + frameSize + 13}" width="140" height="22" rx="11" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <circle class="${id}-dot" cx="${frameX + 35}" cy="${frameY + frameSize + 24}" r="3.4" fill="${t.accent}"/>
    <text x="${frameX + 46}" y="${frameY + frameSize + 27.6}" font-family="${MONO_FONT}" font-size="9.5" font-weight="600" letter-spacing="0.8" fill="${t.textMuted}">OPEN TO BUILD</text>

    <!-- Right content column -->
    <rect x="248" y="34" width="6" height="6" rx="1.5" fill="${t.accent}"/>
    <text x="262" y="41" font-family="${MONO_FONT}" font-size="11" font-weight="600" letter-spacing="1.2" fill="${t.textMuted}">${esc(config.username.toUpperCase())}  •  ${esc(config.location.toUpperCase())}</text>

    <!-- Pixel Display Header -->
    ${renderPixelWord(shortName, {
      x: 248,
      y: 56,
      cell: pixelCellW,
      gap: pixelGap,
      letterGap,
      fill: `url(#${id}-word)`,
      className: `${id}-pw`,
    })}

    <!-- Accent slash beside wordmark -->
    <rect x="248" y="136" width="44" height="3" rx="1.5" fill="${t.accent}"/>
    <text x="302" y="142" font-family="${SANS_FONT}" font-size="17" font-weight="700" fill="${t.text}">${esc(config.fullName)}</text>
    <text x="248" y="164" font-family="${SANS_FONT}" font-size="14" font-weight="500" fill="${t.textMuted}">${esc(config.role)}</text>

    ${badgeSvg}

    <!-- Terminal tagline -->
    <rect x="248" y="214" width="576" height="28" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <text x="262" y="232" font-family="${MONO_FONT}" font-size="11.5" font-weight="700" fill="${t.accent}">&gt;</text>
    <text x="276" y="232" font-family="${MONO_FONT}" font-size="11.5" fill="${t.textMuted}">${esc(config.tagline)}</text>
    <rect class="${id}-cursor" x="${Math.min(804, 276 + Math.round(config.tagline.length * 6.42) + 6)}" y="222" width="7" height="12" rx="1" fill="${t.accent}"/>

    <!-- Top-right subtle tag -->
    <rect x="744" y="27" width="84" height="22" rx="11" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <text x="786" y="41.5" text-anchor="middle" font-family="${MONO_FONT}" font-size="9.5" font-weight="700" letter-spacing="0.6" fill="${t.accent}">PROFILE.SVG</text>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
}

function renderStatsSvg(config, data, mode) {
  const t = config.theme[mode];
  const W = 860;
  const H = 354;
  const id = `stats-${mode}`;
  const isSample = Boolean(data.isSample);
  const s = data.stats || {};
  const statusColor = isSample ? t.sample : t.success;
  const statusBg = isSample ? t.sampleSoft : t.successSoft;
  const statusLabel = isSample ? 'Sample data' : 'Live data';

  const kpis = [
    { label: 'CONTRIBUTIONS', value: fmtNum(s.contributions), sub: 'past 12 months' },
    { label: 'PUBLIC REPOS', value: fmtNum(s.publicRepos), sub: 'original repositories' },
    { label: 'STARS EARNED', value: fmtNum(s.stars), sub: `${fmtNum(s.forks)} total forks` },
    { label: 'FOLLOWERS', value: fmtNum(s.followers), sub: `streak ${s.currentStreak || 0}d • best ${s.longestStreak || 0}d` },
  ];

  const kpiSvg = kpis
    .map((kpi, idx) => {
      const kx = 28 + idx * (191 + 13);
      return `
      <g>
        <rect x="${kx}" y="54" width="191" height="72" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <rect x="${kx + 12}" y="66" width="3" height="10" rx="1.5" fill="${t.accent}"/>
        <text x="${kx + 21}" y="74.5" font-family="${MONO_FONT}" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="${t.textMuted}">${esc(kpi.label)}</text>
        <text x="${kx + 12}" y="102" font-family="${SANS_FONT}" font-size="24" font-weight="800" fill="${t.text}">${esc(kpi.value)}</text>
        <text x="${kx + 12}" y="117" font-family="${MONO_FONT}" font-size="9.5" fill="${t.textSubtle}">${esc(kpi.sub)}</text>
      </g>`;
    })
    .join('');

  // Contribution heatmap (up to 53 weeks × 7 days)
  const weeks = (data.calendar?.weeks || []).slice(-53);
  const gridX = 56;
  const gridY = 166;
  const cell = 11;
  const gap = 3;
  const step = cell + gap;

  let lastMonth = -1;
  const monthLabels = [];
  const cells = [];

  weeks.forEach((week, wi) => {
    const days = week.contributionDays || [];
    if (days.length > 0) {
      const m = new Date(`${days[0].date}T00:00:00Z`).getUTCMonth();
      if (m !== lastMonth && wi < weeks.length - 1) {
        if (monthLabels.length === 0 || wi - monthLabels[monthLabels.length - 1].wi >= 3) {
          monthLabels.push({ wi, label: MONTHS[m] });
        }
        lastMonth = m;
      }
    }
    const waveGroup = wi % 6;
    days.forEach((day, di) => {
      const level = Math.max(0, Math.min(4, day.level || 0));
      const fill = t.contrib[level];
      const cx = gridX + wi * step;
      const cy = gridY + di * step;
      const cls = level >= 3 ? ` class="${id}-cell-${waveGroup}"` : '';
      cells.push(
        `<rect${cls} x="${cx}" y="${cy}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"><title>${esc(day.date)}: ${day.count} contributions</title></rect>`
      );
    });
  });

  const monthSvg = monthLabels
    .map(
      (ml) =>
        `<text x="${gridX + ml.wi * step}" y="${gridY - 8}" font-family="${MONO_FONT}" font-size="9.5" fill="${t.textSubtle}">${ml.label}</text>`
    )
    .join('');

  const legendColors = t.contrib
    .map(
      (c, i) => `<rect x="${728 + i * 13}" y="274" width="10" height="10" rx="2" fill="${c}"/>`
    )
    .join('');

  // Language bar
  const langs = (data.languages || []).slice(0, 6);
  const barX = 28;
  const barY = 308;
  const barW = 804;
  const barH = 10;
  let totalPct = langs.reduce((acc, l) => acc + (Number(l.percent) || 0), 0) || 1;
  let curX = barX;
  const barSegs = langs
    .map((l, i) => {
      const w = i === langs.length - 1 ? barX + barW - curX : Math.max(4, ((Number(l.percent) || 0) / totalPct) * barW);
      const seg = `<rect x="${curX.toFixed(1)}" y="${barY}" width="${Math.max(0, w).toFixed(1)}" height="${barH}" fill="${esc(l.color)}"/>`;
      curX += w;
      return seg;
    })
    .join('');

  let legX = barX;
  const langLegend = langs
    .map((l) => {
      const text = `${l.name} ${Number(l.percent).toFixed(1)}%`;
      const out = `
      <g>
        <circle cx="${legX + 4}" cy="333" r="3.8" fill="${esc(l.color)}"/>
        <text x="${legX + 13}" y="336.5" font-family="${MONO_FONT}" font-size="10.2" fill="${t.textMuted}">${esc(l.name)} <tspan fill="${t.text}" font-weight="700">${Number(l.percent).toFixed(1)}%</tspan></text>
      </g>`;
      legX += text.length * 6.5 + 32;
      return out;
    })
    .join('');

  const waveCss = [0, 1, 2, 3, 4, 5]
    .map(
      (i) => `.${id}-cell-${i} { animation: ${id}-twinkle 4.8s ease-in-out ${(i * 0.45).toFixed(2)}s infinite; }`
    )
    .join('\n    ');

  const statusWidth = statusLabel.length * 6.6 + 34;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub activity stats for ${esc(config.username)} (${esc(statusLabel)})">
  <defs>
    <clipPath id="${id}-card-clip">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/>
    </clipPath>
    <clipPath id="${id}-lang-clip">
      <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5"/>
    </clipPath>
    <clipPath id="${id}-lang-reveal">
      <rect class="${id}-grow" x="${barX}" y="${barY - 1}" width="${barW}" height="${barH + 2}"/>
    </clipPath>
  </defs>
  <style>
    @keyframes ${id}-twinkle {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.62; }
    }
    @keyframes ${id}-dot-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    @keyframes ${id}-bar-breathe {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.85; }
    }
    .${id}-dot { animation: ${id}-dot-pulse 2.2s ease-in-out infinite; }
    .${id}-bar { animation: ${id}-bar-breathe 4s ease-in-out infinite; }
    ${waveCss}
  </style>

  <g clip-path="url(#${id}-card-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>

    <!-- Header -->
    <rect x="28" y="21" width="8" height="8" rx="2" fill="${t.accent}"/>
    <text x="44" y="29" font-family="${MONO_FONT}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.text}">GITHUB ACTIVITY</text>
    <text x="176" y="29" font-family="${MONO_FONT}" font-size="10.5" fill="${t.textSubtle}">@${esc(config.username)}</text>

    <!-- Live / Sample badge -->
    <rect x="${W - 28 - statusWidth}" y="15" width="${statusWidth}" height="22" rx="11" fill="${statusBg}" stroke="${statusColor}" stroke-width="0.9" stroke-opacity="0.55"/>
    <circle class="${id}-dot" cx="${W - 28 - statusWidth + 12}" cy="26" r="3.2" fill="${statusColor}"/>
    <text x="${W - 28 - statusWidth + 21}" y="29.5" font-family="${MONO_FONT}" font-size="10" font-weight="700" fill="${statusColor}">${esc(statusLabel)}</text>

    <!-- KPI Row -->
    ${kpiSvg}

    <!-- Heatmap Panel -->
    <rect x="28" y="140" width="804" height="152" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    ${monthSvg}
    <text x="41" y="${gridY + 1 * step + 8.5}" font-family="${MONO_FONT}" font-size="9" fill="${t.textSubtle}">M</text>
    <text x="41" y="${gridY + 3 * step + 8.5}" font-family="${MONO_FONT}" font-size="9" fill="${t.textSubtle}">W</text>
    <text x="41" y="${gridY + 5 * step + 8.5}" font-family="${MONO_FONT}" font-size="9" fill="${t.textSubtle}">F</text>
    ${cells.join('')}

    <!-- Heatmap Legend -->
    <text x="56" y="282.5" font-family="${MONO_FONT}" font-size="9.5" fill="${t.textSubtle}">PRs: ${fmtNum(s.pullRequests)}  •  Issues: ${fmtNum(s.issues)}  •  Commits: ${fmtNum(s.commits)}${isSample ? '  •  Connect GITHUB_TOKEN for live sync' : ''}</text>
    <text x="698" y="282.5" font-family="${MONO_FONT}" font-size="9.5" fill="${t.textSubtle}">Less</text>
    ${legendColors}
    <text x="798" y="282.5" font-family="${MONO_FONT}" font-size="9.5" fill="${t.textSubtle}">More</text>

    <!-- Language Breakdown -->
    <g clip-path="url(#${id}-lang-clip)" class="${id}-bar">
      ${barSegs}
    </g>
    ${langLegend}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
}

function renderStackSvg(config, mode) {
  const t = config.theme[mode];
  const W = 860;
  const H = 266;
  const id = `stack-${mode}`;
  const items = (config.stack || []).slice(0, 16);

  const cols = 4;
  const tileW = 191;
  const tileH = 44;
  const gapX = 13;
  const gapY = 11;
  const startX = 28;
  const startY = 50;

  const tiles = items
    .map((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);
      const delay = ((idx % 8) * 0.28).toFixed(2);
      const accentColor = item.color || t.accent;
      const icon = resolveStackIcon(item.name);
      const rawHex = icon ? `#${icon.hex}` : accentColor;
      const isMonoDark = icon && isDarkHex(icon.hex);
      const iconFill = isMonoDark
        ? (mode === 'dark' ? '#f1f5f9' : rawHex)
        : rawHex;
      const badgeFill = isMonoDark && mode === 'dark' ? '#e2e8f0' : rawHex;
      const iconContent = icon
        ? `<svg x="${x + 14}" y="${y + 14}" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="${icon.path}" fill="${iconFill}"/></svg>`
        : `<text x="${x + 22}" y="${y + 25.8}" text-anchor="middle" font-family="${MONO_FONT}" font-size="10.5" font-weight="800" fill="${mode === 'dark' ? accentColor : t.text}">${esc(item.mark || item.name.slice(0, 2))}</text>`;
      return `
      <g class="${id}-tile" style="animation-delay:${delay}s">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <rect x="${x + 9}" y="${y + 9}" width="26" height="26" rx="7" fill="${badgeFill}" fill-opacity="${mode === 'dark' ? '0.14' : '0.11'}" stroke="${badgeFill}" stroke-opacity="${isMonoDark ? '0.28' : '0.4'}" stroke-width="1"/>
        ${iconContent}
        <text x="${x + 44}" y="${y + 20}" font-family="${SANS_FONT}" font-size="12.5" font-weight="700" fill="${t.text}">${esc(item.name)}</text>
        <text x="${x + 44}" y="${y + 34}" font-family="${MONO_FONT}" font-size="9.2" fill="${t.textSubtle}">${esc(item.category || 'Tool')}</text>
        <circle class="${id}-pip" cx="${x + tileW - 14}" cy="${y + 22}" r="2.3" fill="${accentColor}" style="animation-delay:${delay}s"/>
      </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack — ${items.length} tools">
  <defs>
    <clipPath id="${id}-card-clip">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/>
    </clipPath>
    <linearGradient id="${id}-line" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    @keyframes ${id}-pip-pulse {
      0%, 100% { opacity: 0.9; }
      50% { opacity: 0.25; }
    }
    @keyframes ${id}-shimmer {
      0% { transform: translateX(-${W}px); }
      100% { transform: translateX(${W}px); }
    }
    .${id}-pip { animation: ${id}-pip-pulse 3.2s ease-in-out infinite; }
    .${id}-sweep { animation: ${id}-shimmer 7s ease-in-out infinite; }
  </style>

  <g clip-path="url(#${id}-card-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>
    <rect class="${id}-sweep" x="0" y="0" width="${W}" height="2.5" fill="url(#${id}-line)"/>

    <rect x="28" y="21" width="8" height="8" rx="2" fill="${t.accent}"/>
    <text x="44" y="29" font-family="${MONO_FONT}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.text}">TECH STACK</text>
    <text x="140" y="29" font-family="${MONO_FONT}" font-size="10.2" fill="${t.textSubtle}">languages • frameworks • data • cloud</text>

    <rect x="${W - 28 - 76}" y="15" width="76" height="22" rx="11" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="0.9"/>
    <text x="${W - 28 - 38}" y="29.5" text-anchor="middle" font-family="${MONO_FONT}" font-size="9.5" font-weight="700" fill="${mode === 'dark' ? '#fecdd3' : t.accentBright}">${items.length} TOOLS</text>

    ${tiles}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
}

function renderProjectsSvg(config, mode) {
  const t = config.theme[mode];
  const W = 860;
  const H = 354;
  const id = `projects-${mode}`;
  const projects = (config.projects || []).slice(0, 4);

  const cardW = 395;
  const cardH = 136;
  const gapX = 14;
  const gapY = 14;
  const startX = 28;
  const startY = 52;

  const cards = projects
    .map((proj, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const lines = wrapText(proj.summary, 56, 3);
      const delay = (idx * 0.5).toFixed(2);
      const langColor = proj.languageColor || config.languageColors?.[proj.language] || t.accent;

      const summarySvg = lines
        .map(
          (ln, li) =>
            `<text x="${x + 18}" y="${y + 58 + li * 16}" font-family="${SANS_FONT}" font-size="12" fill="${t.textMuted}">${esc(ln)}</text>`
        )
        .join('');

      // Render tags right-aligned along bottom bar
      const tags = (proj.tags || []).slice(0, 3);
      let tagRight = x + cardW - 16;
      const tagSvgs = [];
      for (let ti = tags.length - 1; ti >= 0; ti -= 1) {
        const label = tags[ti];
        const tw = Math.max(46, label.length * 6.0 + 16);
        const tx = tagRight - tw;
        tagSvgs.push(
          `<g>
            <rect x="${tx}" y="${y + cardH - 32}" width="${tw}" height="20" rx="10" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="0.9"/>
            <text x="${tx + tw / 2}" y="${y + cardH - 18.7}" text-anchor="middle" font-family="${MONO_FONT}" font-size="9" font-weight="600" fill="${t.textMuted}">${esc(label)}</text>
          </g>`
        );
        tagRight = tx - 6;
      }

      return `
      <a href="${esc(proj.url)}" target="_blank" rel="noreferrer">
        <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="12" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <rect class="${id}-accent" x="${x + 18}" y="${y}" width="44" height="2.5" rx="1.25" fill="${t.accent}" style="animation-delay:${delay}s"/>
        <text x="${x + 18}" y="${y + 27}" font-family="${MONO_FONT}" font-size="10" font-weight="700" fill="${t.accent}">0${idx + 1}</text>
        <text x="${x + 38}" y="${y + 27}" font-family="${SANS_FONT}" font-size="14.5" font-weight="700" fill="${t.text}">${esc(proj.name)}</text>
        <text x="${x + cardW - 22}" y="${y + 27}" font-family="${MONO_FONT}" font-size="13" fill="${t.textSubtle}">↗</text>
        <line x1="${x + 18}" y1="${y + 39}" x2="${x + cardW - 18}" y2="${y + 39}" stroke="${t.border}" stroke-width="0.9"/>
        ${summarySvg}
        <circle cx="${x + 22}" cy="${y + cardH - 22}" r="4.2" fill="${esc(langColor)}"/>
        <text x="${x + 32}" y="${y + cardH - 18.5}" font-family="${MONO_FONT}" font-size="10" font-weight="600" fill="${t.text}">${esc(proj.language || 'Code')}</text>
        ${tagSvgs.join('')}
      </a>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Featured projects">
  <defs>
    <clipPath id="${id}-card-clip">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/>
    </clipPath>
  </defs>
  <style>
    @keyframes ${id}-glow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    .${id}-accent { animation: ${id}-glow 3.4s ease-in-out infinite; }
  </style>

  <g clip-path="url(#${id}-card-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>

    <rect x="28" y="21" width="8" height="8" rx="2" fill="${t.accent}"/>
    <text x="44" y="29" font-family="${MONO_FONT}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.text}">FEATURED PROJECTS</text>
    <text x="198" y="29" font-family="${MONO_FONT}" font-size="10.2" fill="${t.textSubtle}">selected open-source &amp; full-stack builds</text>

    <rect x="${W - 28 - 94}" y="15" width="94" height="22" rx="11" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="0.9"/>
    <text x="${W - 28 - 47}" y="29.5" text-anchor="middle" font-family="${MONO_FONT}" font-size="9.5" font-weight="700" fill="${mode === 'dark' ? '#fecdd3' : t.accentBright}">0${projects.length} SELECTED</text>

    ${cards}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
}

function socialIcon(kind, color) {
  if (kind === 'github') {
    return `<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" fill="${color}"/>`;
  }
  if (kind === 'linkedin') {
    return `<path d="M19 3A2 2 0 0121 5v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14zm-9.5 14v-6.5H7V17h2.5zM8.25 9.3a1.45 1.45 0 100-2.9 1.45 1.45 0 000 2.9zM17 17v-3.7c0-2-1.1-2.95-2.55-2.95-1.18 0-1.7.65-2 1.1v-.95H10V17h2.45v-3.2c0-.85.16-1.67 1.2-1.67 1.03 0 1.05.97 1.05 1.72V17H17z" fill="${color}"/>`;
  }
  if (kind === 'instagram') {
    return `<path d="M7.5 2h9A5.5 5.5 0 0122 7.5v9a5.5 5.5 0 01-5.5 5.5h-9A5.5 5.5 0 012 16.5v-9A5.5 5.5 0 017.5 2zm0 2A3.5 3.5 0 004 7.5v9A3.5 3.5 0 007.5 20h9a3.5 3.5 0 003.5-3.5v-9A3.5 3.5 0 0016.5 4h-9zm4.5 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5zm4.8-2.6a1.1 1.1 0 110 2.2 1.1 1.1 0 010-2.2z" fill="${color}"/>`;
  }
  // email
  return `<path d="M4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2zm0 2.2l8 5.2 8-5.2V7l-8 5-8-5v.2zm0 2.3V17h16V9.5l-8 5.2-8-5.2z" fill="${color}"/>`;
}

function renderFooterSvg(config, mode) {
  const t = config.theme[mode];
  const W = 860;
  const H = 122;
  const id = `footer-${mode}`;
  const links = config.links || {};

  // Proportional widths summing to 804 - 3*12 = 768 so the full email fits without clipping.
  const entries = [
    { key: 'github', data: links.github, width: 158 },
    { key: 'linkedin', data: links.linkedin, width: 176 },
    { key: 'instagram', data: links.instagram, width: 192 },
    { key: 'email', data: links.email, width: 242 },
  ].filter((e) => e.data);

  let cx = 28;
  const pills = entries
    .map((entry, idx) => {
      const { key, data, width } = entry;
      const delay = (idx * 0.35).toFixed(2);
      const handleSize = key === 'email' ? 9.0 : 9.8;
      const out = `
      <a href="${esc(data.url)}" target="_blank" rel="noreferrer">
        <rect x="${cx}" y="22" width="${width}" height="54" rx="11" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <rect x="${cx + 12}" y="35" width="28" height="28" rx="8" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="0.8"/>
        <g transform="translate(${cx + 17.5}, 40.5) scale(0.72)">
          ${socialIcon(key, t.accent)}
        </g>
        <text x="${cx + 49}" y="45.5" font-family="${SANS_FONT}" font-size="12" font-weight="700" fill="${t.text}">${esc(data.label)}</text>
        <text x="${cx + 49}" y="60.5" font-family="${MONO_FONT}" font-size="${handleSize}" fill="${t.textMuted}">${esc(data.handle)}</text>
        <circle class="${id}-dot" cx="${cx + width - 12}" cy="33" r="2.2" fill="${t.accent}" style="animation-delay:${delay}s"/>
      </a>`;
      cx += width + 12;
      return out;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Connect with ${esc(config.fullName)}">
  <defs>
    <clipPath id="${id}-card-clip">
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/>
    </clipPath>
    <linearGradient id="${id}-pulse" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    @keyframes ${id}-blink {
      0%, 100% { opacity: 0.9; }
      50% { opacity: 0.25; }
    }
    @keyframes ${id}-slide {
      0% { transform: translateX(-${W}px); }
      100% { transform: translateX(${W}px); }
    }
    .${id}-dot { animation: ${id}-blink 3s ease-in-out infinite; }
    .${id}-slide { animation: ${id}-slide 5.5s ease-in-out infinite; }
  </style>

  <g clip-path="url(#${id}-card-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${t.bg}"/>
    ${pills}
    <line x1="28" y1="92" x2="${W - 28}" y2="92" stroke="${t.border}" stroke-width="1"/>
    <text x="${W / 2}" y="108" text-anchor="middle" font-family="${MONO_FONT}" font-size="9.5" fill="${t.textSubtle}">${esc(config.fullName)}  •  ${esc(config.location)}  •  Automated SVG cards updated daily via GitHub Actions</text>
    <rect class="${id}-slide" x="0" y="${H - 3}" width="${W}" height="3" fill="url(#${id}-pulse)"/>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
}

function buildReadme(config) {
  const relDir = (config.outputDir || 'profile/generated').replaceAll('\\', '/');
  const picture = (name, alt) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./${relDir}/${name}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./${relDir}/${name}-light.svg" />
  <img alt="${esc(alt)}" src="./${relDir}/${name}-light.svg" width="860" />
</picture>`;

  const snakeCfg = config.snake || {};
  const snakeBase = `https://raw.githubusercontent.com/${config.username}/${config.username}/${snakeCfg.branch || 'output'}`;
  const snakeBlock = snakeCfg.enabled
    ? `\n<br />\n\n<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${snakeBase}/${snakeCfg.darkFile || 'github-contribution-grid-snake-dark.svg'}" />
  <source media="(prefers-color-scheme: light)" srcset="${snakeBase}/${snakeCfg.lightFile || 'github-contribution-grid-snake.svg'}" />
  <img alt="${esc(config.username)} contribution snake animation" src="${snakeBase}/${snakeCfg.lightFile || 'github-contribution-grid-snake.svg'}" width="860" />
</picture>\n`
    : '';

  const projectLinks = (config.projects || [])
    .map((p) => `[${p.name}](${p.url})`)
    .join(' · ');

  const links = config.links || {};
  const socialLinks = [links.github, links.linkedin, links.instagram, links.email]
    .filter(Boolean)
    .map((l) => `[${l.label}](${l.url})`)
    .join(' · ');

  return `<div align="center">

${picture('hero', `${config.fullName} — ${config.role}`)}

<br />

${picture('stats', `${config.username} GitHub activity and language breakdown`)}
${snakeBlock}
<br />

${picture('stack', `${config.fullName} tech stack`)}

<br />

${picture('projects', `${config.fullName} featured projects`)}

<sub>**Featured:** ${projectLinks}</sub>

<br /><br />

${picture('footer', `Connect with ${config.fullName}`)}

<sub>**Connect:** ${socialLinks}</sub>

</div>
`;
}

function buildPreviewHtml(config, data) {
  const relDir = './generated';
  const badgeText = data.isSample ? 'Sample data' : 'Live data';
  const badgeColor = data.isSample ? '#f59e0b' : '#10b981';
  const snakeCfg = config.snake || {};
  const snakeBase = `https://raw.githubusercontent.com/${config.username}/${config.username}/${snakeCfg.branch || 'output'}`;
  const snakeDarkUrl = `${snakeBase}/${snakeCfg.darkFile || 'github-contribution-grid-snake-dark.svg'}`;
  const snakeLightUrl = `${snakeBase}/${snakeCfg.lightFile || 'github-contribution-grid-snake.svg'}`;

  const projectLinks = (config.projects || [])
    .map(
      (p) => `<a href="${esc(p.url)}" target="_blank" rel="noreferrer">${esc(p.name)}</a>`
    )
    .join(' <span>·</span> ');

  const socialLinks = Object.values(config.links || {})
    .map(
      (l) => `<a href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)}</a>`
    )
    .join(' <span>·</span> ');

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(config.fullName)} — Profile Cards Preview</title>
  <style>
    :root {
      --page-bg: #f6f8fa;
      --bar-bg: rgba(255, 255, 255, 0.88);
      --bar-border: #d0d7de;
      --text: #1f2328;
      --muted: #656d76;
      --accent: #e11d48;
      --chip-bg: #ffffff;
    }
    html[data-theme="dark"] {
      --page-bg: #010409;
      --bar-bg: rgba(13, 17, 23, 0.88);
      --bar-border: #30363d;
      --text: #e6edf3;
      --muted: #8d96a0;
      --accent: #f43f5e;
      --chip-bg: #161b22;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      background: var(--page-bg);
      color: var(--text);
      transition: background 200ms ease, color 200ms ease;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 24px;
      background: var(--bar-bg);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--bar-border);
    }
    .title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 14px;
    }
    .dot {
      width: 9px;
      height: 9px;
      border-radius: 999px;
      background: var(--accent);
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid ${badgeColor};
      color: ${badgeColor};
      background: var(--chip-bg);
    }
    .toggle {
      appearance: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid var(--bar-border);
      background: var(--chip-bg);
      color: var(--text);
      font-weight: 600;
      font-size: 13px;
    }
    .toggle:hover {
      border-color: var(--accent);
    }
    main {
      max-width: 900px;
      margin: 28px auto 64px;
      padding: 0 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
    }
    .card {
      width: 100%;
      max-width: 860px;
      display: block;
      height: auto;
      border-radius: 16px;
    }
    .snake-frame {
      width: 100%;
      max-width: 860px;
      padding: 14px 18px;
      border-radius: 16px;
      border: 1px solid var(--bar-border);
      background: var(--chip-bg);
    }
    .snake-frame img {
      width: 100%;
      height: auto;
      display: block;
    }
    .links-row {
      font-size: 12px;
      color: var(--muted);
      text-align: center;
      margin-top: -6px;
    }
    .links-row a {
      color: var(--text);
      text-decoration: none;
      font-weight: 600;
    }
    .links-row a:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .avatar-strip {
      width: 100%;
      max-width: 860px;
      margin-top: 12px;
      padding: 16px 20px;
      border-radius: 14px;
      border: 1px solid var(--bar-border);
      background: var(--chip-bg);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .avatar-pair {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .avatar-pair img {
      width: 80px;
      height: 80px;
      border-radius: 10px;
      border: 1px solid var(--bar-border);
      object-fit: cover;
    }
    .avatar-label {
      font-size: 12px;
      color: var(--muted);
    }
    .avatar-label strong {
      display: block;
      color: var(--text);
      font-size: 13px;
      margin-bottom: 4px;
    }
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="title">
      <span class="dot"></span>
      <span>${esc(config.username)} / README Preview</span>
    </div>
    <div class="meta">
      <span class="status">● ${esc(badgeText)}</span>
      <button class="toggle" id="themeToggle" type="button" aria-label="Toggle color theme">
        <span id="toggleIcon">☀️</span>
        <span id="toggleLabel">Switch to Light</span>
      </button>
    </div>
  </header>

  <main>
    <img class="card" data-card="hero" src="${relDir}/hero-dark.svg" alt="Hero card" />
    <img class="card" data-card="stats" src="${relDir}/stats-dark.svg" alt="Stats card" />
    ${snakeCfg.enabled ? `<div class="snake-frame"><img id="snakeImg" src="${snakeDarkUrl}" alt="Contribution snake animation" /></div>` : ''}
    <img class="card" data-card="stack" src="${relDir}/stack-dark.svg" alt="Tech stack card" />
    <img class="card" data-card="projects" src="${relDir}/projects-dark.svg" alt="Featured projects card" />
    <div class="links-row"><strong>Featured:</strong> ${projectLinks}</div>
    <img class="card" data-card="footer" src="${relDir}/footer-dark.svg" alt="Social links footer" />
    <div class="links-row"><strong>Connect:</strong> ${socialLinks}</div>
  </main>

  <script>
    const root = document.documentElement;
    const btn = document.getElementById('themeToggle');
    const icon = document.getElementById('toggleIcon');
    const label = document.getElementById('toggleLabel');
    const cards = document.querySelectorAll('img[data-card]');
    const snakeImg = document.getElementById('snakeImg');

    function applyTheme(theme) {
      root.setAttribute('data-theme', theme);
      cards.forEach((img) => {
        const name = img.getAttribute('data-card');
        img.src = '${relDir}/' + name + '-' + theme + '.svg';
      });
      if (snakeImg) {
        snakeImg.src = theme === 'dark' ? '${snakeDarkUrl}' : '${snakeLightUrl}';
      }
      if (theme === 'dark') {
        icon.textContent = '☀️';
        label.textContent = 'Switch to Light';
      } else {
        icon.textContent = '🌙';
        label.textContent = 'Switch to Dark';
      }
      try { localStorage.setItem('profile-preview-theme', theme); } catch {}
    }

    const saved = (() => {
      try { return localStorage.getItem('profile-preview-theme'); } catch { return null; }
    })();
    applyTheme(saved === 'light' ? 'light' : 'dark');

    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  </script>
</body>
</html>
`;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

function startPreviewServer(port = 4173) {
  const server = http.createServer(async (req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/') {
      res.writeHead(302, { Location: '/profile/preview.html' });
      res.end();
      return;
    }
    const cleanPath = reqPath;
    const filePath = resolve(ROOT, `.${cleanPath}`);
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    try {
      const body = await readFile(filePath);
      const mime = MIME[extname(filePath).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-cache' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`[preview] Serving profile preview at http://127.0.0.1:${port}/`);
  });
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const dataPath = resolve(ROOT, config.dataPath || 'profile/data.json');
  const outDir = resolve(ROOT, config.outputDir || 'profile/generated');
  const readmePath = resolve(ROOT, config.readmePath || 'README.md');
  const previewPath = resolve(ROOT, config.previewPath || 'profile/preview.html');

  const data = JSON.parse(await readFile(dataPath, 'utf8'));
  const avatarDataUri = await loadAvatarDataUri(config);

  await mkdir(outDir, { recursive: true });
  await unlink(resolve(outDir, 'avatar-pixel.svg')).catch(() => {});

  for (const mode of ['light', 'dark']) {
    await writeFile(resolve(outDir, `hero-${mode}.svg`), renderHeroSvg(config, avatarDataUri, mode), 'utf8');
    await writeFile(resolve(outDir, `stats-${mode}.svg`), renderStatsSvg(config, data, mode), 'utf8');
    await writeFile(resolve(outDir, `stack-${mode}.svg`), renderStackSvg(config, mode), 'utf8');
    await writeFile(resolve(outDir, `projects-${mode}.svg`), renderProjectsSvg(config, mode), 'utf8');
    await writeFile(resolve(outDir, `footer-${mode}.svg`), renderFooterSvg(config, mode), 'utf8');
  }

  await writeFile(readmePath, buildReadme(config), 'utf8');
  await writeFile(previewPath, buildPreviewHtml(config, data), 'utf8');

  console.log(`[render] Generated 10 SVGs in ${outDir}`);
  console.log(`[render] Updated ${readmePath} (${data.isSample ? 'Sample data' : 'Live data'})`);
  console.log(`[render] Generated local preview at ${previewPath}`);

  if (process.argv.includes('--serve')) {
    const portArg = process.argv.find((a) => a.startsWith('--port='));
    const port = portArg ? Number(portArg.split('=')[1]) : 4173;
    startPreviewServer(port);
  }
}

main().catch((err) => {
  console.error('[render] Fatal error:', err);
  process.exitCode = 1;
});
