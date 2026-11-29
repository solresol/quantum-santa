'use strict';
// ---------------------------------------------------------------------------
// Act 2: the midnight line, the 720-cell table, asking the model, the Makefile,
// the total and the "wavefunction". The flat map is one persistent layer whose
// camera and contents are functions of time; act 3 (scenes3.js) reuses it.
// ---------------------------------------------------------------------------

const T2 = {
  in: SEG.sweep.s - 0.4,
  sweep0: SEG.sweep.s + 0.15, sweep1: SEG.table.s + 1.1,
  wherever: wt('sweep', 'Wherever'),
  mer: wt('table', 'one'), merWord: wt('table', 'time'), rows: wt('table', 'at') , rowsWord: wt('table', 'latitude'), n720: wt('table', 'Seven'),
  llm: SEG.llm.s, type0: SEG.llm.s + 0.1, type1: wt('llm', 'So') + 0.1,
  resp0: wt('llm', 'language'), resp1: wt('llm', 'instead', 0, 'e') + 0.1,
  fill0: wt('llm', 'Seven'), fill1: wt('makefile', 'Christmas', 0, 'e') + 0.15,
  mk: SEG.makefile.s, perTarget: wt('makefile', 'one'), ans: wt('makefile', 'The', 1) - 0.2, days: wt('makefile', 'three', 1),
  total: SEG.total.s, norm: wt('total', 'Normalise'), psi: wt('total', "Santa's"),
  fine: SEG.fineprint.s,
  e1: wt('errors', 'Brisbane'), twice: wt('errors', 'Twice'),
  e2: wt('errors', 'home') - 0.25, southern: wt('errors', 'Southern'),
  e3: wt('errors', 'For'), millions: wt('errors', 'millions'), zero1: wt('errors', 'zero', 0),
  e4: wt('errors', 'Tokyo'), zero2: wt('errors', 'zero', 1),
  e5: wt('errors', 'It', 1),
  sup: SEG.superpos.s, insight: SEG.insight.s, readme: SEG.readme.s, outro: SEG.outro.s,
};

// --- the order and timing in which answers arrive ----------------------------------
// Makefile order: time zone ascending, latitude ascending. Arrival times follow the
// real git history: number of answer files present at each of the author's commits.
const ORDER = [];
for (const tz of TZS) for (const lat of LATS) ORDER.push(cell(tz, lat));
ORDER.forEach((c, i) => (c.idx = i));
const HISTORY = [                       // hours since "The setup." (Dec 24 11:14), files in outputs/
  { h: 0, n: 0, sha: '376cb59', date: 'Dec 24 11:14', msg: 'The setup.' },
  { h: 1.5, n: 21, sha: '20e0e06', date: 'Dec 24 12:44', msg: 'A timezone and a bit.' },
  { h: 46.07, n: 538, sha: '11ac71f', date: 'Dec 26 09:18', msg: 'Another day or two of processing.' },
  { h: 52.07, n: 625, sha: '7e3c88e', date: 'Dec 26 15:18', msg: 'More of today’s outputs.' },
  { h: 71.47, n: 830, sha: '7b919f7', date: 'Dec 27 10:42', msg: 'All the outputs' },
];
const HMAX = 71.47, NMAX = 830;
// a trickle while the Makefile is on screen, then the three days play out
const hoursAt = t => (t < T2.ans ? prog(t, T2.fill0, T2.ans) * 5 : lerp(5, HMAX, prog(t, T2.ans, T2.fill1, E.io2)));
function answeredAt(t) {
  const h = hoursAt(t);
  for (let i = 1; i < HISTORY.length; i++) {
    if (h <= HISTORY[i].h) {
      const a = HISTORY[i - 1], b = HISTORY[i];
      return Math.round(lerp(a.n, b.n, (h - a.h) / (b.h - a.h)) * 720 / NMAX);
    }
  }
  return 720;
}
function initScenes2() {
  // invert answeredAt(): the moment each cell receives its answer
  let n = 0;
  for (let t = T2.fill0; t <= T2.fill1 + 0.05; t += 1 / 240) {
    const k = answeredAt(t);
    while (n < k && n < 720) ORDER[n++].tFill = t;
  }
  while (n < 720) ORDER[n++].tFill = T2.fill1;
  EX.tFill = T2.resp1;                                // the worked example lights up first
}
window.initScenes2 = initScenes2;

// --- camera ----------------------------------------------------------------------------
const focus = (lon, lat, s, sx = 560) => ({ lon: lon + (MAP.cx - sx) / s, lat, s });
const CAMS = {
  aus: focus(150, 3, 7.7), syd: focus(149.5, -34, 21), eur: focus(13, 54, 21), jpn: focus(135, 36.5, 19),
};
function camAt(t) {
  const steps = [
    [T2.fine + 0.1, T2.e1 + 0.25, CAM0, CAMS.aus, 0],
    [T2.e2 - 0.2, T2.e2 + 0.65, CAMS.aus, CAMS.syd, 0],
    [T2.e3 - 0.2, T2.e3 + 0.75, CAMS.syd, CAMS.eur, 0.72],
    [T2.e4 - 0.15, T2.e4 + 0.6, CAMS.eur, CAMS.jpn, 0.7],
    [T2.e5 - 0.15, T2.e5 + 0.7, CAMS.jpn, CAM0, 0],
  ];
  let cam = CAM0;
  for (const [a, b, from, to, arc] of steps) {
    if (t < a) break;
    const u = prog(t, a, b, E.io3);
    cam = camMix(from, to, u);
    if (arc) cam.s *= 1 - arc * Math.sin(Math.PI * u);      // pull back during long pans
  }
  return cam;
}

// --- map layer -------------------------------------------------------------------------
const tzAtLine = t => lerp(14, -12, prog(t, T2.sweep0, T2.sweep1));       // UTC+14 at 10:00 UTC on the 24th ... UTC-12 at 12:00 UTC on the 25th
function profileAt(tzLine, lat) {                 // P(lat | tz), blended between neighbouring meridians
  let v = 0;
  for (const tz of TZS) {
    const w = 1 - Math.abs(tz - tzLine) / 0.8;
    if (w > 0) v = Math.max(v, w * cell(tz, lat).p);
  }
  return v;
}
function mapAlpha(t) { return prog(t, T2.in, T2.in + 0.7, E.out2) * (1 - prog(t, T2.readme - 0.35, T2.readme + 0.2, E.io2)); }
function latticeAlpha(t) { return prog(t, T2.mer - 0.1, T2.mer + 0.2); }

function sceneMap(ctx, t) {
  const A = mapAlpha(t); if (A <= 0.003) return;
  const cam = camAt(t), zoom = cam.s / MAP.s0, zf = Math.pow(zoom, 0.62), zb = Math.pow(zoom, 0.36);
  const dimForPanel = 0;
  const landA = 1 - 0.94 * prog(t, wt('insight', 'you') - 0.05, wt('insight', 'Earth', 1) + 0.1, E.io2);
  drawMapBase(ctx, cam, { alpha: A, land: landA, borders: prog(zoom, 1.6, 3) * 0.9 });
  ctx.save();
  ctx.globalAlpha = A;
  mapClip(ctx);

  // band boundaries and the equator
  const rowsA = prog(t, T2.rows - 0.1, T2.rows + 0.6);
  if (rowsA > 0) {
    for (let la = -80; la <= 80; la += 10) {
      const y = my(cam, la);
      ctx.strokeStyle = rgba('#7F92E8', (la === 0 ? 0.3 : 0.1) * rowsA); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(MAP.x0, y); ctx.lineTo(MAP.x1, y); ctx.stroke();
    }
  }

  // --- the midnight line (first pass) ---
  if (t > T2.sweep0 - 0.3 && t < T2.mer + 0.6) {
    const la = prog(t, T2.sweep0 - 0.3, T2.sweep0 + 0.2) * (1 - prog(t, T2.sweep1 - 0.1, T2.sweep1 + 0.5));
    const tzL = tzAtLine(t), x = mx(cam, tzL * 15);
    // east of the line it is already December 25
    const g = ctx.createLinearGradient(x, 0, MAP.x1, 0);
    g.addColorStop(0, rgba(C.gold, 0.13 * la)); g.addColorStop(0.5, rgba(C.gold, 0.04 * la)); g.addColorStop(1, rgba(C.gold, 0.02 * la));
    ctx.fillStyle = g; ctx.fillRect(x, MAP.y0, MAP.x1 - x, MAP.y1 - MAP.y0);
    // afterglow of the profile on meridians already passed
    for (const tz of TZS) {
      const since = (tz - tzL) / 26 * (T2.sweep1 - T2.sweep0);
      if (since < 0 || since > 2.2) continue;
      const fade = Math.exp(-since * 1.6) * la;
      for (const lat of LATS) { const p = cell(tz, lat).p; if (p > 0) glow(ctx, mx(cam, tz * 15), my(cam, lat), 10 + 30 * Math.sqrt(p), C.teal, 0.55 * fade * Math.sqrt(p)); }
    }
    // Santa, smeared along the line: wider where he is more likely to be found
    for (const lat of LATS) {
      const p = profileAt(tzL, lat); if (p <= 0.002) continue;
      const y = my(cam, lat), half = 14 + 170 * Math.pow(p, 0.7);
      const bg = ctx.createLinearGradient(x - half, 0, x + half, 0);
      bg.addColorStop(0, rgba(C.teal, 0)); bg.addColorStop(0.5, rgba(C.teal, 0.95 * la)); bg.addColorStop(1, rgba(C.teal, 0));
      ctx.fillStyle = bg; rr(ctx, x - half, y - 15, half * 2, 30, 15); ctx.fill();
      glow(ctx, x, y, 26 + 60 * Math.sqrt(p), C.teal, 0.5 * la * Math.sqrt(p));
    }
    const lg = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
    lg.addColorStop(0, rgba(C.teal, 0)); lg.addColorStop(0.5, rgba(C.teal, 0.22 * la)); lg.addColorStop(1, rgba(C.teal, 0));
    ctx.fillStyle = lg; ctx.fillRect(x - 40, MAP.y0, 80, MAP.y1 - MAP.y0);
    ctx.strokeStyle = rgba('#EFFFFA', 0.95 * la); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, MAP.y0); ctx.lineTo(x, MAP.y1); ctx.stroke();
    // tag
    const nearest = TZS.reduce((b, z) => (Math.abs(z - tzL) < Math.abs(b - tzL) ? z : b), TZS[0]);
    const tx = clamp(x, MAP.x0 + 120, MAP.x1 - 120);
    rr(ctx, tx - 104, MAP.y0 + 16, 208, 44, 10); ctx.fillStyle = rgba('#04101C', 0.85 * la); ctx.fill();
    ctx.strokeStyle = rgba(C.teal, 0.8 * la); ctx.lineWidth = 1.5; ctx.stroke();
    txt(ctx, `00:00  ${tzName(nearest)}`, tx, MAP.y0 + 47, { family: F.mono, size: 22, weight: 600, color: C.teal, align: 'center', alpha: la });
    const sideA = la * prog(t, T2.sweep0 + 0.5, T2.sweep0 + 1.0);
    if (x < MAP.x1 - 330) txt(ctx, 'DECEMBER 25  →', MAP.x1 - 28, MAP.y1 - 26, { family: F.mono, size: 22, weight: 600, ls: 2, color: C.gold, align: 'right', alpha: sideA * 0.9 });
    if (x > MAP.x0 + 330) txt(ctx, '←  STILL DECEMBER 24', MAP.x0 + 28, MAP.y1 - 26, { family: F.mono, size: 22, weight: 600, ls: 2, color: C.dim, alpha: sideA * 0.9 });
  }

  // --- the lattice: 40 midnight meridians x 18 latitude bands ---
  const LA = latticeAlpha(t);
  if (LA > 0) {
    const barMix = prog(t, T2.norm, T2.norm + 0.9, E.io2) * (1 - prog(t, T2.fine + 0.05, T2.fine + 0.7, E.io2));
    const psiT = t - T2.psi;
    TZS.forEach((tz, i) => {
      const x = mx(cam, tz * 15); if (x < MAP.x0 - 80 || x > MAP.x1 + 80) return;
      const ma = prog(t, T2.mer + i * 0.058, T2.mer + i * 0.058 + 0.4, E.out3);
      if (ma <= 0) return;
      const whole = Number.isInteger(tz);
      ctx.save();
      ctx.setLineDash([2, 6]); ctx.lineWidth = whole ? 1.2 : 1;
      ctx.strokeStyle = rgba('#8DA2FF', (whole ? 0.42 : 0.26) * ma);
      ctx.beginPath(); ctx.moveTo(x, MAP.y1); ctx.lineTo(x, lerp(MAP.y1, MAP.y0, ma)); ctx.stroke();
      ctx.restore();
      const shimmer = psiT > 0 ? Math.exp(-Math.pow((psiT - (14 - tz) / 26 * 1.3) / 0.16, 2)) : 0;   // second pass of midnight
      for (const lat of LATS) {
        const c = cell(tz, lat), y = my(cam, lat);
        if (y < MAP.y0 - 60 || y > MAP.y1 + 60) continue;
        const na = prog(t, T2.rows + (lat + 85) / 170 * 0.5, T2.rows + (lat + 85) / 170 * 0.5 + 0.3) * ma;
        if (na <= 0) continue;
        const since = t - c.tFill;
        if (since < 0) {                                  // question not answered yet
          ctx.strokeStyle = rgba('#9FB0FF', 0.5 * na); ctx.lineWidth = 1;
          ctx.strokeRect(x - 2.5 * zf, y - 2.5 * zf, 5 * zf, 5 * zf);
          continue;
        }
        const pop = E.outBack(clamp(since / 0.3)), flashA = Math.exp(-since * 5);
        if (c.h <= 0) {                                   // answered: zero
          dot(ctx, x, y, 2.1 * zf, '#6475C0', 0.75 * na);
          if (flashA > 0.02) glow(ctx, x, y, 9 * zf, '#9FB0FF', 0.5 * flashA);
          continue;
        }
        const r = blobR(c.h) * zb * pop;
        if (barMix < 0.995) {
          const a = (1 - barMix) * na;
          glow(ctx, x, y, r * 1.75, C.gold, 0.5 * a + 0.4 * flashA, 0.5);
          dot(ctx, x, y, Math.max(1.6, r * 0.5), mix(C.gold, '#FFFFFF', 0.25 + 0.5 * flashA), 0.92 * a);
        }
        if (barMix > 0.005) {                             // normalised within the time zone
          const half = (5 + 25 * c.p) * zf * barMix, hh = 6.5 * zf;
          const col = mix(C.teal, '#FFFFFF', 0.75 * shimmer);
          glow(ctx, x, y, half * 1.5 + 6, C.teal, (0.2 + 0.45 * c.p + 0.5 * shimmer) * barMix);
          ctx.fillStyle = rgba(col, 0.95 * barMix * na);
          rr(ctx, x - half, y - hh, half * 2, hh * 2, hh); ctx.fill();
        }
      }
    });
  }
  ctx.restore();
  drawMapFrame(ctx, A);

  // axis labels (outside the frame), only at the base camera
  const axA = A * LA * (1 - prog(zoom, 1.02, 1.25)) * (1 - prog(t, T2.insight - 0.3, T2.insight + 0.3));
  if (axA > 0.003) {
    for (const tz of [-12, -9, -6, -3, 0, 3, 6, 9, 12, 14]) {
      txt(ctx, (tz > 0 ? '+' : tz < 0 ? '−' : '') + Math.abs(tz), mx(cam, tz * 15), MAP.y0 - 12, { family: F.mono, size: 20, weight: 500, color: C.dim, align: 'center', alpha: axA * prog(t, T2.mer + 0.3, T2.mer + 0.8) });
    }
    for (const la of [60, 30, 0, -30, -60]) {
      txt(ctx, la === 0 ? '0°' : Math.abs(la) + '°' + (la > 0 ? 'N' : 'S'), MAP.x1 + 14, my(cam, la) + 7, { family: F.mono, size: 20, weight: 500, color: C.dim, alpha: axA * prog(t, T2.rows + 0.2, T2.rows + 0.7) });
    }
    txt(ctx, 'UTC', MAP.x0 - 16, MAP.y0 - 12, { family: F.mono, size: 20, weight: 500, color: C.faint, align: 'right', alpha: axA * prog(t, T2.mer + 0.3, T2.mer + 0.8) });
  }
}

// --- headline row above the map --------------------------------------------------------
const HEAD = { y: 112, size: 52 };
function headline(ctx, t, a, b, runs, o = {}) {
  const al = env(t, a, b, 0.4, 0.3); if (al <= 0.003) return;
  const u = prog(t, a, a + 0.4, E.out3);
  rich(ctx, runs, o.x ?? MAP.x0 + 2, HEAD.y + (1 - u) * 14, { size: HEAD.size, weight: 700, ls: -1.6, alpha: al, ...o });
}
function headRight(ctx, t, a, b, runs, o = {}) {
  const al = env(t, a, b, 0.4, 0.3); if (al <= 0.003) return;
  rich(ctx, runs, MAP.x1 - 2, HEAD.y - 2, { family: F.mono, size: 30, weight: 500, align: 'right', alpha: al, color: C.dim, ...o });
}
const SERIF = { family: F.serif, italic: true, weight: 400, size: 68, ls: 0 };

function sceneHeads2(ctx, t) {
  // sweep
  headline(ctx, t, wt('sweep', 'Midnight') - 0.15, T2.wherever - 0.1, [{ t: 'Midnight takes ' }, { t: '26 hours', color: C.gold }, { t: ' to cross the planet' }]);
  headline(ctx, t, T2.wherever - 0.05, SEG.table.s - 0.05, [{ t: 'Wherever that line falls, Santa is ' }, { t: 'smeared along it', ...SERIF, color: C.teal }]);
  if (t > T2.sweep0 - 0.4 && t < SEG.table.s) {
    const z = tzAtLine(t), utc = 24 - z, day = utc >= 24 ? 25 : 24, hh = Math.floor(utc % 24), mm = Math.floor(((utc % 24) - hh) * 60 / 10) * 10;
    headRight(ctx, t, T2.sweep0 - 0.3, SEG.table.s - 0.1, [{ t: `DEC ${day}  ` , color: day === 25 ? C.gold : C.dim }, { t: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} UTC`, color: C.ink }]);
  }
  // table
  headline(ctx, t, SEG.table.s + 0.05, T2.llm - 0.05, [{ t: 'To find him, you need ' }, { t: 'one table', color: C.gold }]);
  if (t > T2.merWord - 0.4 && t < T2.llm) {
    const a1 = prog(t, T2.merWord - 0.2, T2.merWord + 0.1), a2 = prog(t, T2.rowsWord - 0.2, T2.rowsWord + 0.1), a3 = prog(t, T2.n720, T2.n720 + 0.3);
    headRight(ctx, t, T2.merWord - 0.3, T2.llm - 0.05, [{ t: '40 time zones', a: a1 }, { t: ' × 18 bands', a: a2 }, { t: ' = ', a: a3 }, { t: '720 cells', a: a3, color: C.ink, weight: 700 }]);
  }
  // llm
  headline(ctx, t, T2.llm, T2.type1 + 0.25, [{ t: 'Nobody publishes that table.' }]);
  headline(ctx, t, T2.type1 + 0.3, T2.mk - 0.05, [{ t: 'So a ' }, { t: 'language model', ...SERIF, color: C.teal }, { t: ' was asked instead.' }]);
  // makefile
  headline(ctx, t, T2.mk + 0.05, T2.ans + 0.1, [{ t: 'The scheduler: ' }, { t: '746,516 bytes', color: C.gold }, { t: ' of Makefile' }]);
  headline(ctx, t, T2.ans + 0.15, T2.total - 0.05, [{ t: 'The answers took ' }, { t: 'three days', color: C.gold }, { t: ', right across Christmas' }]);
  if (t > T2.fill0 - 0.2 && t < T2.total) {
    const n = Math.min(720, ORDER.filter(c => c.tFill <= t).length);
    headRight(ctx, t, T2.fill0 - 0.1, T2.total - 0.05, [{ t: 'answers ' }, { t: String(n).padStart(3, '0'), color: C.gold, weight: 700 }, { t: ' / 720' }]);
  }
  // total
  if (t > T2.total - 0.2 && t < T2.psi + 0.2) {
    const al = env(t, T2.total, T2.psi - 0.05, 0.35, 0.3);
    const cu = prog(t, T2.total + 0.1, wt('total', 'households') + 0.1, E.out3);
    const wN = rich(ctx, [{ t: fmt(DATA.total * cu), color: C.gold, weight: 800, ls: -2.5 }], MAP.x0, HEAD.y + 4, { size: 76, alpha: al });
    rich(ctx, [{ t: 'households', color: C.ink }], MAP.x0 + wN + 22, HEAD.y + 2, { size: 44, weight: 600, ls: -1, alpha: al * prog(t, T2.total + 0.4, T2.total + 0.8) });
    headRight(ctx, t, T2.total + 1.2, T2.norm - 0.1, [{ t: 'only ' }, { t: String(DATA.nonzero), color: C.ink, weight: 700 }, { t: ' of 720 cells are non-zero' }]);
    headRight(ctx, t, T2.norm, T2.psi - 0.05, [{ t: 'p = households ÷ time-zone total', color: C.teal }]);
  }
  if (t > T2.psi - 0.2 && t < T2.fine + 0.4) {
    const al = env(t, T2.psi - 0.1, T2.fine + 0.15, 0.4, 0.3), u = prog(t, T2.psi - 0.1, T2.psi + 0.35, E.out3);
    rich(ctx, [{ t: 'Santa’s ', size: 60, weight: 700, ls: -2 }, { t: 'wavefunction', ...SERIF, size: 88, color: C.teal, glow: rgba(C.teal, 0.5), blur: 30 }, { t: '*', size: 40, weight: 500, color: C.dim, dy: -26 }], MAP.x0, HEAD.y + 6 + (1 - u) * 14, { alpha: al });
    headRight(ctx, t, T2.psi + 0.5, T2.fine + 0.1, [{ t: '*strictly |ψ|²: P(latitude | time zone)', size: 24 }]);
  }
}

// --- terminal / Makefile panel ------------------------------------------------------------
const PAN = { x: 770, y: 196, w: 1020, h: 690 };
function flow(tokens, cols) {                       // wrap coloured tokens for a monospace panel
  const lines = [[]]; let col = 0;
  const newline = indent => { lines.push([]); col = indent; if (indent) lines[lines.length - 1].push({ t: ' '.repeat(indent), c: C.dim }); };
  for (const tk of tokens) {
    for (const part of tk.t.split(/(\n)/)) {
      if (part === '\n') { newline(0); continue; }
      for (const w of part.split(/(?<= )/)) {
        if (!w) continue;
        if (col + w.trimEnd().length > cols) newline(tk.indent || 0);
        lines[lines.length - 1].push({ t: w, c: tk.c, w: tk.w }); col += w.length;
      }
    }
  }
  return lines;
}
function drawFlow(ctx, lines, x, y, size, lh, nChars, alpha = 1) {
  const cw = size * 0.6; let n = 0, last = null;
  lines.forEach((line, i) => {
    let cx = x;
    for (const p of line) {
      if (n >= nChars) return;
      const s = p.t.slice(0, Math.max(0, nChars - n));
      txt(ctx, s, cx, y + i * lh, { family: F.mono, size, weight: p.w || 400, color: p.c, alpha });
      cx += p.t.length * cw; n += p.t.length; last = [x + (cx - x) - (p.t.length - s.length) * cw, y + i * lh];
    }
  });
  return last;
}
const EX = cell(-5, 45);
const PROMPT_LINES = flow([
  { t: '$ ', c: C.teal, w: 700 }, { t: 'ollama run llama3.3 ', c: C.ink, w: 600 },
  { t: '\'Pretend that Santa exists. Estimate the number of households that Santa would have to visit in the timezone "UTC-05:00" in the latitudes between 40N and 50N. In your answer, consider how many cities there are, and then estimate the proportion of households where someone might believe in Santa. …\' ', c: '#C9D2F5', indent: 2 },
  { t: '--format=json', c: C.dim, indent: 2 },
], 57);
const RESP_LINES = flow([
  { t: '{\n', c: C.dim },
  { t: '  "reasoning": ', c: C.teal }, { t: '"' + EX.reasoning.split('. ').slice(0, 2).join('. ') + '. …",\n', c: '#C9D2F5', indent: 4 },
  { t: '  "major_cities": ', c: C.teal }, { t: JSON.stringify(EX.cities).replace(/","/g, '", "') + ',\n', c: C.gold, indent: 4 },
  { t: '  "estimated_number_of_households": ', c: C.teal }, { t: String(EX.h) + '\n', c: C.gold, w: 700 },
  { t: '}', c: C.dim },
], 57);
const nChars = lines => lines.reduce((n, l) => n + l.reduce((m, p) => m + p.t.length, 0), 0);
const MK_LINES = (() => {
  const L = [['.PHONY: all', C.dim], ['', C.dim], ['all: outputs/population-estimate,-12,-85.json outputs/population-estimate,-12,-75.json outputs/', C.dim], ['\techo Done', C.dim], ['', C.dim]];
  for (const f of DATA.makefileTargets.slice(0, 40)) {             // the real target order, straight from the Makefile
    L.push([f + ':', C.teal]);
    L.push([`\tollama run llama3.3 'Pretend that Santa exists. Estimate the number of households that Santa`, '#C9D2F5']);
    L.push([`\tgit add ${f}`, C.dim]);
    L.push(['', C.dim]);
  }
  return L;
})();

function scenePanel(ctx, t) {
  const a = env(t, T2.llm + 0.05, T2.ans + 0.45, 0.45, 0.45); if (a <= 0.003) return;
  const slide = (1 - prog(t, T2.llm + 0.05, T2.llm + 0.55, E.out3)) * 60 + prog(t, T2.ans, T2.ans + 0.45, E.in3) * 160;
  const P = { ...PAN, x: PAN.x + slide };
  const mkMix = prog(t, T2.mk - 0.15, T2.mk + 0.35, E.io2);
  ctx.save(); ctx.globalAlpha = a;
  // connector from the example cell to the panel
  const ex = mx(CAM0, EX.tz * 15), ey = my(CAM0, EX.lat), ca = prog(t, T2.type0, T2.type0 + 0.4) * (1 - mkMix);
  if (ca > 0) {
    ctx.strokeStyle = rgba(C.gold, 0.9 * ca); ctx.lineWidth = 2;
    ctx.strokeRect(ex - 13, ey - 13, 26, 26);
    ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(ex + 13, ey); ctx.lineTo(P.x, ey); ctx.stroke(); ctx.setLineDash([]);
  }
  panel(ctx, P.x, P.y, P.w, P.h);
  // title bar
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => dot(ctx, P.x + 30 + i * 24, P.y + 30, 7, c, 0.9));
  txt(ctx, 'zsh', P.x + P.w / 2, P.y + 38, { family: F.mono, size: 22, weight: 500, color: C.dim, align: 'center', alpha: 1 - mkMix });
  txt(ctx, 'Makefile', P.x + P.w / 2, P.y + 38, { family: F.mono, size: 22, weight: 600, color: C.ink, align: 'center', alpha: mkMix });
  ctx.strokeStyle = rgba(C.panelEdge, 0.9); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P.x, P.y + 58); ctx.lineTo(P.x + P.w, P.y + 58); ctx.stroke();
  rr(ctx, P.x + 1, P.y + 59, P.w - 2, P.h - 60, 20); ctx.clip();
  const X = P.x + 34, Y = P.y + 108, size = 27, lh = 35;
  if (mkMix < 0.99) {                                      // the prompt, then the model's answer
    const np = nChars(PROMPT_LINES), nr = nChars(RESP_LINES);
    const typed = Math.floor(prog(t, T2.type0, T2.type1) * np);
    const cur = drawFlow(ctx, PROMPT_LINES, X, Y, size, lh, typed, 1 - mkMix);
    const y2 = Y + (PROMPT_LINES.length + 0.7) * lh;
    const streamed = Math.floor(prog(t, T2.resp0, T2.resp1, E.out2) * nr);
    const cur2 = drawFlow(ctx, RESP_LINES, X, y2, size, lh, streamed, 1 - mkMix);
    const c = streamed > 0 ? cur2 : cur;
    if (c && Math.floor(t * 2.5) % 2 === 0 && streamed < nr) { ctx.fillStyle = rgba(C.ink, 0.85 * (1 - mkMix)); ctx.fillRect(c[0] + 2, c[1] - 24, 15, 30); }
    const st = prog(t, T2.fill0 - 0.05, T2.fill0 + 0.3, E.outBack);
    if (st > 0) txt(ctx, '× 720', (MAP.x0 + P.x) / 2, 770, { size: 150 * (0.7 + 0.3 * st), weight: 800, ls: -5, color: C.gold, align: 'center', alpha: Math.min(1, st) * (1 - mkMix), glow: rgba(C.gold, 0.55), blur: 40 });
  }
  if (mkMix > 0.01) {                                      // the Makefile, scrolling
    const lh2 = 36, scroll = Math.max(0, t - T2.mk - 0.9) * 62;
    MK_LINES.forEach(([s, c], i) => {
      const y = Y + i * lh2 - scroll; if (y < P.y + 40 || y > P.y + P.h + 20) return;
      const str = s.replace('\t', '    ');
      txt(ctx, str.length > 59 ? str.slice(0, 58) + '…' : str, X, y, { family: F.mono, size: 26, weight: c === C.teal ? 600 : 400, color: c, alpha: mkMix });
    });
    const fg = ctx.createLinearGradient(0, P.y + P.h - 150, 0, P.y + P.h);
    fg.addColorStop(0, rgba(C.panel, 0)); fg.addColorStop(1, rgba(C.panel, 0.98));
    ctx.fillStyle = fg; ctx.fillRect(P.x, P.y + P.h - 150, P.w, 150);
    const c1 = prog(t, T2.perTarget - 0.1, T2.perTarget + 0.3, E.out3);
    const chip = (label, x, al) => {
      const w = mw(ctx, label, { family: F.mono, size: 22, weight: 600 }) + 36;
      rr(ctx, x, P.y + P.h - 66, w, 42, 21); ctx.fillStyle = rgba('#0F2A2B', 0.96 * al); ctx.fill();
      ctx.strokeStyle = rgba(C.teal, 0.8 * al); ctx.lineWidth = 1.5; ctx.stroke();
      txt(ctx, label, x + 18, P.y + P.h - 37, { family: F.mono, size: 22, weight: 600, color: C.teal, alpha: al });
      return w;
    };
    const w1 = chip('1 target = 1 prompt', X, c1 * mkMix);
    chip('interrupt it, re-run make, it resumes', X + w1 + 14, prog(t, T2.perTarget + 0.7, T2.perTarget + 1.1, E.out3) * mkMix);
  }
  ctx.restore();
}

// --- three days of commits ------------------------------------------------------------------
function sceneTimeline(ctx, t) {
  const a = env(t, T2.ans - 0.05, T2.total - 0.1, 0.5, 0.4); if (a <= 0.003) return;
  const x0 = MAP.x0 + 60, x1 = MAP.x1 - 60, y = MAP.y1 - 62, h = hoursAt(t);
  ctx.save(); ctx.globalAlpha = a;
  rr(ctx, x0 - 26, y - 92, x1 - x0 + 52, 136, 16); ctx.fillStyle = rgba('#050A1E', 0.88); ctx.fill();
  ctx.strokeStyle = rgba(C.panelEdge, 0.9); ctx.lineWidth = 1.2; ctx.stroke();
  const X = hh => lerp(x0, x1, hh / HMAX);
  ctx.strokeStyle = rgba(C.faint, 0.9); ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(X(h), y); ctx.stroke();
  let current = HISTORY[0];
  for (const c of HISTORY) {
    const on = h >= c.h - 0.01;
    dot(ctx, X(c.h), y, on ? 7 : 5, on ? C.gold : C.faint, 1);
    if (on) current = c;
  }
  for (const [hh, lab] of [[0, 'DEC 24'], [12.77, 'DEC 25'], [36.77, 'DEC 26'], [60.77, 'DEC 27']]) {
    ctx.strokeStyle = rgba(C.dim, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(hh), y + 8); ctx.lineTo(X(hh), y + 16); ctx.stroke();
    txt(ctx, lab, X(hh), y + 36, { family: F.mono, size: 18, weight: 500, color: lab === 'DEC 25' ? C.gold : C.dim, align: hh === 0 ? 'left' : 'center' });
  }
  rich(ctx, [{ t: current.sha + '  ', color: C.faint }, { t: current.date + '  ', color: C.dim }, { t: '“' + current.msg + '”', color: C.ink, weight: 600 }], x0, y - 46, { family: F.mono, size: 23, weight: 500 });
  const da = prog(t, T2.days - 0.1, T2.days + 0.3, E.out3);
  txt(ctx, '≈ 3 days', x1, y - 46, { family: F.mono, size: 26, weight: 700, color: C.gold, align: 'right', alpha: da });
  ctx.restore();
}

window.SCENES2 = [sceneMap, sceneHeads2, scenePanel, sceneTimeline];
