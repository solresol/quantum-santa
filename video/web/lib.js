'use strict';
// ---------------------------------------------------------------------------
// Shared helpers: palette, easing, timing lookups, text and glow primitives.
// Everything is a pure function of time `t` so frames can be rendered offline.
// ---------------------------------------------------------------------------
const W = (window.FRAME && FRAME.w) || 1920, H = (window.FRAME && FRAME.h) || 1080;   // a page may set window.FRAME first

const C = {
  bg0: '#040714', bg1: '#0A1232',
  ink: '#F5F2E9', dim: '#98A2C6', faint: '#55608A', line: '#27335F',
  red: '#FF4F5E', teal: '#5FF2D2', gold: '#FFC861', violet: '#A78BFA',
  ocean: '#070D26', land: '#162150', landEdge: '#34468A',
  panel: '#0B1230', panelEdge: '#2A3768',
};
const F = {
  sans: '"Inter Display", "Inter", sans-serif',
  text: '"Inter", sans-serif',
  mono: '"JetBrains Mono", monospace',
  serif: '"Instrument Serif", serif',
};

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, u) => a + (b - a) * u;
const E = {
  lin: u => u,
  in2: u => u * u,
  out2: u => 1 - (1 - u) * (1 - u),
  in3: u => u * u * u,
  out3: u => 1 - Math.pow(1 - u, 3),
  out5: u => 1 - Math.pow(1 - u, 5),
  io2: u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2),
  io3: u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  outBack: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
  outExpo: u => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
};
// progress of t through [a,b], eased, clamped to 0..1
const prog = (t, a, b, ez = E.lin) => ez(clamp((t - a) / (b - a)));
// visibility envelope: 0 before a, fades in over fi, holds, fades out over fo ending at b
const env = (t, a, b, fi = 0.4, fo = 0.4) =>
  Math.max(0, Math.min(E.out3(clamp((t - a) / fi)), 1 - E.in3(clamp((t - (b - fo)) / fo))));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function mix(h1, h2, u) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
  const ch = s => Math.round(lerp((a >> s) & 255, (b >> s) & 255, u));
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}
const fmt = n => Math.round(n).toLocaleString('en-US');

// --- narration timing ------------------------------------------------------
const SEG = {};
for (const s of TIMING.segments) SEG[s.id] = s;
const normWord = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
// time at which a given spoken word starts ('s') or ends ('e') within a segment
function wt(id, word, nth = 0, edge = 's') {
  const hits = SEG[id].words.filter(w => normWord(w.w) === normWord(word));
  if (!hits[nth]) throw new Error(`word "${word}" #${nth} not found in segment ${id}`);
  return hits[nth][edge];
}

// --- text ------------------------------------------------------------------
const fontOf = o => `${o.italic ? 'italic ' : ''}${o.weight || 600} ${o.size || 40}px ${o.family || F.sans}`;
function applyFont(ctx, o) { ctx.font = fontOf(o); ctx.letterSpacing = (o.ls || 0) + 'px'; }
function txt(ctx, s, x, y, o = {}) {
  ctx.save();
  applyFont(ctx, o);
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'alphabetic';
  ctx.globalAlpha *= clamp(o.alpha ?? 1);
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.blur || 24; }
  ctx.fillStyle = o.color || C.ink;
  ctx.fillText(s, x, y);
  ctx.restore();
}
function mw(ctx, s, o = {}) {
  ctx.save(); applyFont(ctx, o);
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}
// one line made of differently styled runs; each run may carry its own alpha `a` and offset `dy`
function rich(ctx, runs, x, y, o = {}) {
  const ws = runs.map(r => mw(ctx, r.t, { ...o, ...r }));
  const total = ws.reduce((a, b) => a + b, 0);
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  runs.forEach((r, i) => {
    const a = (o.alpha ?? 1) * (r.a ?? 1);
    if (a > 0.004) txt(ctx, r.t, cx, y + (r.dy || 0), { ...o, ...r, align: 'left', alpha: a });
    cx += ws[i];
  });
  return total;
}
// words that rise into place at given times
function rising(t, runs, times, dur = 0.38, rise = 22) {
  return runs.map((r, i) => {
    const u = prog(t, times[i], times[i] + dur, E.out3);
    return { ...r, a: (r.a ?? 1) * u, dy: (r.dy || 0) + (1 - u) * rise };
  });
}
function wrap(ctx, s, maxW, o = {}) {
  const words = s.split(/\s+/), lines = [];
  let cur = '';
  for (const w of words) {
    const tryLine = cur ? cur + ' ' + w : w;
    if (cur && mw(ctx, tryLine, o) > maxW) { lines.push(cur); cur = w; } else cur = tryLine;
  }
  if (cur) lines.push(cur);
  return lines;
}

// --- shapes ----------------------------------------------------------------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function glow(ctx, x, y, r, color, a = 1, core = 0.35) {
  if (a <= 0.003 || r <= 0.2) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a));
  g.addColorStop(core, rgba(color, a * 0.42));
  g.addColorStop(1, rgba(color, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function dot(ctx, x, y, r, color, a = 1) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function panel(ctx, x, y, w, h, o = {}) {
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rr(ctx, x, y, w, h, o.r ?? 22);
  ctx.fillStyle = o.fill || rgba(C.panel, 0.94); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.5; ctx.strokeStyle = o.stroke || C.panelEdge; ctx.stroke();
  ctx.restore();
}
// a small Santa hat; (x,y) is the centre of the brim, s its width in px
function hat(ctx, x, y, s, rot = 0, a = 1) {
  if (a <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.moveTo(-0.44, -0.02);
  ctx.quadraticCurveTo(-0.26, -0.86, 0.2, -0.98);
  ctx.quadraticCurveTo(0.62, -1.02, 0.74, -0.5);
  ctx.quadraticCurveTo(0.5, -0.74, 0.44, -0.02);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFF7EE';
  rr(ctx, -0.56, -0.16, 1.12, 0.3, 0.15); ctx.fill();
  ctx.beginPath(); ctx.arc(0.76, -0.44, 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- small icons and layout helpers shared by the scenes ---------------------------------
const SERIF = { family: F.serif, italic: true, weight: 400, size: 68, ls: 0 };
const HEAD = { x: 112, y: 112, size: 52 };
// headline row above the map; fades in at a, out by b
function headline(ctx, t, a, b, runs, o = {}) {
  const al = env(t, a, b, 0.4, 0.3); if (al <= 0.003) return;
  const u = prog(t, a, a + 0.4, E.out3);
  rich(ctx, runs, o.x ?? HEAD.x, (o.y ?? HEAD.y) + (1 - u) * 14, { size: HEAD.size, weight: 700, ls: -1.6, alpha: al, ...o });
}
function headRight(ctx, t, a, b, runs, o = {}) {
  const al = env(t, a, b, 0.4, 0.3); if (al <= 0.003) return;
  rich(ctx, runs, 1808, HEAD.y - 2, { family: F.mono, size: 30, weight: 500, align: 'right', alpha: al, color: C.dim, ...o });
}
// a labelled pill; anchor is its left edge unless o.align is 'center' or 'right'
function chip(ctx, label, x, y, a = 1, o = {}) {
  if (a <= 0.003) return 0;
  const st = { family: F.mono, size: o.size || 24, weight: 600 };
  const w = mw(ctx, label, st) + 32, h = (o.size || 24) + 22, col = o.color || C.teal;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.save(); ctx.globalAlpha *= a;
  rr(ctx, x0, y - h / 2, w, h, h / 2); ctx.fillStyle = rgba('#050A1E', 0.9); ctx.fill();
  ctx.strokeStyle = rgba(col, 0.85); ctx.lineWidth = 1.5; ctx.stroke();
  txt(ctx, label, x0 + 16, y + (o.size || 24) * 0.36, { ...st, color: col });
  ctx.restore();
  return w;
}
function house(ctx, x, y, s, a = 1, o = {}) {              // (x, y) is the middle of the ground line
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = o.fill || '#1B2A66'; ctx.strokeStyle = o.stroke || '#7F92E8'; ctx.lineWidth = 0.05; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.rect(0.22, -1.15, 0.16, 0.42); ctx.fill(); ctx.stroke();                      // chimney
  ctx.beginPath(); ctx.moveTo(-0.5, 0); ctx.lineTo(-0.5, -0.62); ctx.lineTo(0, -1.08); ctx.lineTo(0.5, -0.62); ctx.lineTo(0.5, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgba(C.gold, o.lit ?? 0.9); ctx.fillRect(-0.14, -0.5, 0.28, 0.26);                 // window
  ctx.restore();
}
function gift(ctx, x, y, s, a = 1) {                       // (x, y) is the middle of the base
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = C.red; rr(ctx, -0.5, -0.8, 1, 0.8, 0.08); ctx.fill();
  ctx.fillStyle = '#FFF7EE'; ctx.fillRect(-0.09, -0.8, 0.18, 0.8); ctx.fillRect(-0.5, -0.5, 1, 0.14);
  ctx.strokeStyle = '#FFF7EE'; ctx.lineWidth = 0.09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -0.8); ctx.quadraticCurveTo(-0.4, -1.25, -0.3, -0.84); ctx.moveTo(0, -0.8); ctx.quadraticCurveTo(0.4, -1.25, 0.3, -0.84); ctx.stroke();
  ctx.restore();
}
// an eye that is watching (open = 1) or asleep (open = 0); s is its half-width
function eye(ctx, x, y, s, open, a = 1, color = C.ink) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(3, s * 0.06); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (open > 0.1) {
    const eh = s * 0.56 * open, p = new Path2D();
    p.moveTo(-s, 0); p.quadraticCurveTo(0, -eh * 1.75, s, 0); p.quadraticCurveTo(0, eh * 1.75, -s, 0); p.closePath();
    ctx.fillStyle = '#0B1230'; ctx.fill(p);
    ctx.save(); ctx.clip(p);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, s * 0.38, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#0B1230'; ctx.beginPath(); ctx.arc(0, 0, s * 0.17, 0, 6.283); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(s * 0.09, -s * 0.09, s * 0.05, 0, 6.283); ctx.fill();
    ctx.restore(); ctx.stroke(p);
  } else {
    ctx.beginPath(); ctx.moveTo(-s, -s * 0.04); ctx.quadraticCurveTo(0, s * 0.46, s, -s * 0.04); ctx.stroke();
    for (let k = -2; k <= 2; k++) {
      const u = k / 2.6, lx = u * s, ly = -s * 0.04 + s * 0.25 * (1 - u * u);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + k * s * 0.07, ly + s * 0.24); ctx.stroke();
    }
  }
  ctx.restore();
}
function arrow(ctx, x0, y0, x1, y1, color, w = 3, a = 1) {
  if (a <= 0.003) return;
  const ang = Math.atan2(y1 - y0, x1 - x0), h = 6 + w * 3;
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(ang) * h * 0.7, y1 - Math.sin(ang) * h * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - h * Math.cos(ang - 0.42), y1 - h * Math.sin(ang - 0.42)); ctx.lineTo(x1 - h * Math.cos(ang + 0.42), y1 - h * Math.sin(ang + 0.42)); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// big centred statement with words rising in on their spoken times
function statement(ctx, t, segId, firstWord, runs, x, y, o = {}) {
  const w = SEG[segId].words;
  let i = firstWord;
  const times = runs.map(r => { const tt = w[Math.min(i, w.length - 1)].s - 0.06; i += r.n ?? r.t.trim().split(/\s+/).length; return tt; });
  rich(ctx, rising(t, runs, times, 0.36, o.rise ?? 24), x, y, { align: 'center', ...o });
}
