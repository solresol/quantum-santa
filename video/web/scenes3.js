'use strict';
// ---------------------------------------------------------------------------
// Act 3: the fine print (what the model actually answered), the twist,
// the README's own caveat, and the end card.
// ---------------------------------------------------------------------------

const CITY = {
  Brisbane: [153.03, -27.47], Sydney: [151.21, -33.87], Melbourne: [144.96, -37.81], Canberra: [149.13, -35.28],
  London: [-0.13, 51.51], Paris: [2.35, 48.86], Amsterdam: [4.9, 52.37], Berlin: [13.4, 52.52],
  Copenhagen: [12.57, 55.68], Oslo: [10.75, 59.91], Stockholm: [18.07, 59.33],
  Tokyo: [139.69, 35.69], Osaka: [135.5, 34.69], Seoul: [126.98, 37.57], Busan: [129.08, 35.18],
  Athens: [23.73, 37.98], 'Washington, D.C.': [-77.04, 38.91], 'Buenos Aires': [-58.38, -34.6], Manila: [120.98, 14.6],
};
const fileOf = c => `outputs/population-estimate,${c.tz},${c.lat}.json`;
const bandOf = lat => (lat < 0 ? `${Math.abs(lat) + 5}°S–${Math.abs(lat) - 5}°S` : `${lat - 5}°N–${lat + 5}°N`);
const tzLong = tz => { const a = Math.abs(tz), h = Math.floor(a), m = Math.round((a - h) * 60); return `UTC${tz < 0 ? '−' : '+'}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };

// wrapped paragraph with an animated marker highlight over one phrase
function paragraph(ctx, text, x, y, maxW, o, hi, hiU = 1, hiCol = C.gold) {
  const lines = wrap(ctx, text, maxW, o), lh = o.lh || o.size * 1.42;
  const h0 = hi ? text.indexOf(hi) : -1, h1 = h0 + (hi ? hi.length : 0);
  let off = 0, done = 0; const total = hi ? hi.length : 1;
  lines.forEach((line, i) => {
    const ls = off, le = off + line.length; off = le + 1;
    const yy = y + i * lh;
    if (h0 >= 0 && h1 > ls && h0 < le) {
      const a = Math.max(h0, ls) - ls, b = Math.min(h1, le) - ls;
      const u = clamp((hiU * total - done) / (b - a)); done += b - a;
      const xa = x + mw(ctx, line.slice(0, a), o), wd = mw(ctx, line.slice(a, b), o);
      if (u > 0) { ctx.fillStyle = rgba(hiCol, 0.26); rr(ctx, xa - 5, yy - o.size * 0.92, (wd + 10) * u, o.size * 1.28, 6); ctx.fill(); }
      txt(ctx, line.slice(0, a), x, yy, o);
      txt(ctx, line.slice(a, b), xa, yy, { ...o, color: mix(o.color || C.ink, '#FFFFFF', 0.95 * u) });
      txt(ctx, line.slice(b), xa + wd, yy, o);
    } else txt(ctx, line, x, yy, o);
  });
  return lines.length * lh;
}

// --- markers drawn on the zoomed map -------------------------------------------------------
function cityMark(ctx, cam, name, a, o = {}) {
  if (a <= 0.003) return;
  const [lon, lat] = CITY[name], x = mx(cam, lon), y = my(cam, lat), col = o.color || C.ink;
  glow(ctx, x, y, 16, col, 0.5 * a); dot(ctx, x, y, 5, col, a);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#050A1E'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.283); ctx.stroke(); ctx.restore();
  const left = o.side === 'left';
  txt(ctx, o.label || name, x + (left ? -14 : 14), y + 9 + (o.dy || 0), { family: F.text, size: o.size || 28, weight: 600, color: col, align: left ? 'right' : 'left', alpha: a, glow: 'rgba(3,6,18,0.95)', blur: 10 });
}
function cellBox(ctx, cam, tz, lat, col, a, label) {
  if (a <= 0.003) return;
  const x0 = mx(cam, tz * 15 - 7.5), x1 = mx(cam, tz * 15 + 7.5), y0 = my(cam, lat + 5), y1 = my(cam, lat - 5);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = rgba(col, 0.08); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.setLineDash([9, 7]); ctx.lineWidth = 2.5; ctx.strokeStyle = rgba(col, 0.95); ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.restore();
  if (label) txt(ctx, label, x0 + 10, y1 - 12, { family: F.mono, size: 20, weight: 600, color: col, alpha: a, glow: 'rgba(3,6,18,0.95)', blur: 8 });
}

// --- evidence card (right half) --------------------------------------------------------------
const CARD = { x: 1010, y: 196, w: 780, h: 690 };
function cardFrame(ctx, a, file) {
  panel(ctx, CARD.x, CARD.y, CARD.w, CARD.h, { alpha: a });
  ctx.save(); ctx.globalAlpha *= a;
  txt(ctx, file, CARD.x + 36, CARD.y + 50, { family: F.mono, size: 22, weight: 500, color: C.teal });
  ctx.strokeStyle = rgba(C.panelEdge, 0.9); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(CARD.x, CARD.y + 74); ctx.lineTo(CARD.x + CARD.w, CARD.y + 74); ctx.stroke();
  ctx.restore();
}
// spec: {c: cell, quote, hi, hiT, valT, note, noteT}
function evidence(ctx, t, a, sp) {
  if (a <= 0.003) return;
  const c = sp.c, X = CARD.x + 36, Wd = CARD.w - 72;
  cardFrame(ctx, a, fileOf(c));
  ctx.save(); ctx.globalAlpha *= a;
  let y = CARD.y + 132;
  txt(ctx, `${tzLong(c.tz)}  ·  ${bandOf(c.lat)}`, X, y, { size: 40, weight: 700, ls: -1 });
  y += 54;
  txt(ctx, '"major_cities"', X, y, { family: F.mono, size: 20, weight: 500, color: C.dim });
  y += 36;
  const cities = c.cities.length ? c.cities.join(', ') : '[ ]  (none listed)';
  const cl = wrap(ctx, cities, Wd, { family: F.text, size: 28, weight: 600 });
  cl.forEach((l, i) => txt(ctx, l, X, y + i * 38, { family: F.text, size: 28, weight: 600, color: c.cities.length ? C.gold : C.dim }));
  y += cl.length * 38 + 26;
  txt(ctx, '"reasoning"', X, y, { family: F.mono, size: 20, weight: 500, color: C.dim });
  y += 40;
  y += paragraph(ctx, sp.quote, X, y, Wd, { family: F.text, size: 28, weight: 400, color: '#BCC6EE', lh: 40 }, sp.hi, prog(t, sp.hiT, sp.hiT + 0.55, E.io2));
  // the number
  const yv = CARD.y + CARD.h - 122;
  txt(ctx, '"estimated_number_of_households"', X, yv - 34, { family: F.mono, size: 20, weight: 500, color: C.dim });
  const va = prog(t, sp.valT - 0.05, sp.valT + 0.22, E.outBack);
  if (va > 0) {
    const zero = c.h === 0;
    txt(ctx, fmt(c.h), X - 2, yv + 62, { family: F.mono, size: 96 * (zero ? 0.75 + 0.25 * va : 1), weight: 700, color: zero ? C.red : C.gold, alpha: Math.min(1, va), glow: rgba(zero ? C.red : C.gold, 0.5), blur: 30 });
  }
  if (sp.note) txt(ctx, sp.note, CARD.x + CARD.w - 36, yv + 34, { family: F.text, size: 26, weight: 600, color: C.ink, align: 'right', alpha: prog(t, sp.noteT, sp.noteT + 0.35) });
  if (sp.note2) txt(ctx, sp.note2, CARD.x + CARD.w - 36, yv + 70, { family: F.text, size: 22, weight: 500, color: C.dim, align: 'right', alpha: prog(t, sp.noteT + 0.25, sp.noteT + 0.6) });
  ctx.restore();
}

const B = { real: cell(10, -25), g1: cell(10, 25), g2: cell(10, 35) };
const NORTH_SHARE = (B.g1.h + B.g2.h) / DATA.tzTotal['10.0'];
function cardBrisbane(ctx, t, a) {
  if (a <= 0.003) return;
  const X = CARD.x + 36, Wd = CARD.w - 72;
  cardFrame(ctx, a, 'outputs/population-estimate,10,*.json');
  ctx.save(); ctx.globalAlpha *= a;
  let y = CARD.y + 132;
  txt(ctx, 'UTC+10:00  ·  where the model put Brisbane', X, y, { size: 36, weight: 700, ls: -1 });
  y += 34;
  const rows = [[B.g2, false, T2.twice + 0.22], [B.g1, false, T2.twice + 0.02], [B.real, true, T2.e1 + 0.15]];
  for (const [c, ok, tt] of rows) {
    const ra = prog(t, tt, tt + 0.3, E.out3);
    ctx.save(); ctx.globalAlpha *= ra;
    rr(ctx, X, y, Wd, 100, 14); ctx.fillStyle = rgba(ok ? C.teal : C.red, 0.09); ctx.fill();
    ctx.strokeStyle = rgba(ok ? C.teal : C.red, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
    txt(ctx, bandOf(c.lat), X + 22, y + 42, { family: F.mono, size: 26, weight: 700, color: ok ? C.teal : C.red });
    txt(ctx, c.cities.join(', '), X + 22, y + 80, { family: F.text, size: 24, weight: 500, color: '#C9D2F5' });
    txt(ctx, fmt(c.h), X + Wd - 22, y + 44, { family: F.mono, size: 30, weight: 700, color: C.gold, align: 'right' });
    txt(ctx, ok ? 'Brisbane is here' : 'open ocean', X + Wd - 22, y + 80, { family: F.text, size: 22, weight: 600, color: ok ? C.teal : C.red, align: 'right' });
    ctx.restore();
    y += 114;
  }
  y += 34;
  const qa = prog(t, T2.twice + 0.45, T2.twice + 0.75);
  ctx.save(); ctx.globalAlpha *= qa;
  paragraph(ctx, '“…there is a small portion of Australia that falls within this latitude range.”', X, y, Wd, { family: F.text, size: 27, weight: 400, color: '#BCC6EE', lh: 38 }, 'a small portion of Australia', prog(t, T2.twice + 0.7, T2.twice + 1.15, E.io2), C.red);
  ctx.restore();
  rich(ctx, [{ t: (NORTH_SHARE * 100).toFixed(1) + '%', color: C.red, weight: 700, size: 34 }, { t: '  of this time zone’s Santa is north of the equator', color: C.ink }],
    X, CARD.y + CARD.h - 34, { family: F.text, size: 25, weight: 600, alpha: prog(t, T2.twice + 0.95, T2.twice + 1.3) });
  ctx.restore();
}

const GONE = ['UTC+00:20', 'UTC−10:30', 'UTC−11:30', 'UTC−08:45', 'UTC−08:30', 'UTC−05:45'];
const GONE_COMMITS = [['002602a', 'Remove UTC+0:20'], ['a787c94', 'Remove UTC-10:30'], ['f128e63', 'Remove a lot of non-existent timezones.']];
function cardZones(ctx, t, a) {
  if (a <= 0.003) return;
  const X = CARD.x + 36, Wd = CARD.w - 72;
  cardFrame(ctx, a, 'timezones-include-fraction.json');
  ctx.save(); ctx.globalAlpha *= a;
  txt(ctx, 'Time zones the model listed for', X, CARD.y + 130, { size: 36, weight: 700, ls: -1 });
  txt(ctx, 'Christmas Day 2024', X, CARD.y + 176, { size: 36, weight: 700, ls: -1 });
  GONE.forEach((z, i) => {
    const cx = X + (i % 2) * (Wd / 2 + 8), cy = CARD.y + 216 + Math.floor(i / 2) * 82, w = Wd / 2 - 8;
    const ia = prog(t, T2.e5 + 0.02 + i * 0.05, T2.e5 + 0.25 + i * 0.05, E.out3), st = prog(t, T2.e5 + 0.42 + i * 0.07, T2.e5 + 0.64 + i * 0.07, E.out3);
    ctx.save(); ctx.globalAlpha *= ia;
    rr(ctx, cx, cy, w, 66, 12); ctx.fillStyle = rgba(C.red, 0.07 + 0.06 * st); ctx.fill(); ctx.strokeStyle = rgba(st > 0 ? C.red : C.dim, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
    txt(ctx, z, cx + w / 2, cy + 45, { family: F.mono, size: 34, weight: 600, color: mix(C.ink, C.red, st * 0.75), align: 'center' });
    if (st > 0) { const tw = mw(ctx, z, { family: F.mono, size: 34, weight: 600 }) + 24; ctx.strokeStyle = C.red; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx + w / 2 - tw / 2, cy + 34); ctx.lineTo(cx + w / 2 - tw / 2 + tw * st, cy + 34); ctx.stroke(); }
    ctx.restore();
  });
  txt(ctx, 'git log', X, CARD.y + 510, { family: F.mono, size: 20, weight: 500, color: C.dim, alpha: prog(t, T2.e5 + 0.55, T2.e5 + 0.8) });
  GONE_COMMITS.forEach(([sha, msg], i) => rich(ctx, [{ t: sha + '  ', color: C.faint }, { t: msg, color: C.ink }], X, CARD.y + 552 + i * 40, { family: F.mono, size: 24, weight: 500, alpha: prog(t, T2.e5 + 0.62 + i * 0.1, T2.e5 + 0.87 + i * 0.1) }));
  ctx.restore();
}

const EV = {
  syd: { c: cell(10, -35), quote: '“…a region in the Southern Ocean, which is mostly uninhabited. There are no major landmasses or permanent residents within this area, only some research stations on remote islands.”', hi: 'the Southern Ocean, which is mostly uninhabited', hiT: T2.southern - 0.1, valT: wt('errors', 'mostly') + 0.05 },
  eur: { c: cell(1, 55), quote: '“…considering the broad area and significant population centers like London, Paris, Amsterdam, Berlin, Copenhagen, Oslo, and Stockholm, there are millions of households.”', hi: 'there are millions of households', hiT: T2.millions - 0.25, valT: T2.zero1 },
  jpn: { c: cell(9, 35), quote: '“…Given the high population density in these areas, it is reasonable to estimate that there are millions of households.”', hi: 'there are millions of households', hiT: T2.e4 + 0.3, valT: T2.zero2 },
};

function sceneErrors(ctx, t) {
  if (t < T2.fine - 0.2 || t > T2.sup + 0.5) return;
  const cam = camAt(t), A = mapAlpha(t);
  // each exhibit holds through its punchline; the next one fades up as the camera arrives
  const w1 = env(t, T2.e1 - 0.15, T2.e2 + 0.25, 0.35, 0.3), w2 = env(t, T2.e2 + 0.3, T2.e3 + 0.3, 0.35, 0.3);
  const w3 = env(t, T2.e3 + 0.35, T2.e4 + 0.15, 0.35, 0.3), w4 = env(t, T2.e4 + 0.2, T2.e5 + 0.1, 0.3, 0.3), w5 = env(t, T2.e5 + 0.12, T2.sup + 0.1, 0.35, 0.45);

  // --- annotations on the map ---
  ctx.save(); ctx.globalAlpha = A; mapClip(ctx);
  if (w1 > 0) {
    const xc = mx(cam, 150);
    ctx.fillStyle = rgba(C.teal, 0.06 * w1); ctx.fillRect(mx(cam, 142.5), MAP.y0, mx(cam, 157.5) - mx(cam, 142.5), MAP.y1 - MAP.y0);
    txt(ctx, 'UTC+10', xc, MAP.y0 + 40, { family: F.mono, size: 24, weight: 700, color: C.teal, align: 'center', alpha: w1 });
    txt(ctx, 'EQUATOR', MAP.x0 + 26, my(cam, 0) - 12, { family: F.mono, size: 20, weight: 600, ls: 3, color: C.dim, alpha: w1 });
    ctx.strokeStyle = rgba('#9FB0FF', 0.5 * w1); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(MAP.x0, my(cam, 0)); ctx.lineTo(CARD.x, my(cam, 0)); ctx.stroke();
    const gA = prog(t, T2.twice - 0.05, T2.twice + 0.3, E.out3) * w1, rA = prog(t, T2.e1, T2.e1 + 0.3, E.out3) * w1;
    cellBox(ctx, cam, 10, -25, C.teal, rA); cellBox(ctx, cam, 10, 25, C.red, gA); cellBox(ctx, cam, 10, 35, C.red, gA * prog(t, T2.twice + 0.2, T2.twice + 0.5));
    cityMark(ctx, cam, 'Brisbane', rA, { color: C.teal, side: 'left', size: 32 });
    const lab = (lat, s1, s2, col, al) => {
      const x = mx(cam, 142.5) - 18, y = my(cam, lat);
      txt(ctx, s1, x, y + 2, { family: F.text, size: 32, weight: 700, color: col, align: 'right', alpha: al, glow: 'rgba(3,6,18,0.95)', blur: 10 });
      txt(ctx, s2, x, y + 34, { family: F.mono, size: 21, weight: 500, color: C.ink, align: 'right', alpha: al, glow: 'rgba(3,6,18,0.95)', blur: 10 });
    };
    lab(25, '“Brisbane”', fmt(B.g1.h) + ' households', C.red, gA);
    lab(35, '“Brisbane”', fmt(B.g2.h) + ' households', C.red, gA * prog(t, T2.twice + 0.2, T2.twice + 0.5));
    txt(ctx, fmt(B.real.h) + ' households', mx(cam, 142.5) - 18, my(cam, -25) - 22, { family: F.mono, size: 21, weight: 500, color: C.ink, align: 'right', alpha: rA, glow: 'rgba(3,6,18,0.95)', blur: 10 });
  }
  if (w2 > 0) {
    cellBox(ctx, cam, 10, -35, C.red, w2, 'UTC+10 · 40°S–30°S');
    const ca = prog(t, T2.e2 + 0.45, T2.e2 + 0.8) * w2;
    cityMark(ctx, cam, 'Sydney', ca, { size: 34 }); cityMark(ctx, cam, 'Melbourne', ca, { size: 34, side: 'left' }); cityMark(ctx, cam, 'Canberra', ca * 0.9, { size: 26, side: 'left' });
  }
  if (w3 > 0) {
    cellBox(ctx, cam, 1, 55, C.red, w3, 'UTC+1 · 50°N–60°N');
    ['Berlin', 'Paris', 'Stockholm', 'Copenhagen', 'Oslo', 'London'].forEach((n, i) => {
      const main = i < 3;
      cityMark(ctx, cam, n, prog(t, T2.e3 + 0.45 + i * 0.07, T2.e3 + 0.75 + i * 0.07) * w3 * (main ? 1 : 0.8), { size: main ? 34 : 26, side: n === 'Oslo' || n === 'London' ? 'left' : 'right', color: main ? C.ink : '#C9D2F5' });
    });
  }
  if (w4 > 0) {
    cellBox(ctx, cam, 9, 35, C.red, w4, 'UTC+9 · 30°N–40°N');
    ['Tokyo', 'Seoul', 'Osaka', 'Busan'].forEach((n, i) => cityMark(ctx, cam, n, w4, { size: i ? 26 : 36, side: n === 'Osaka' || n === 'Busan' ? 'left' : 'right', dy: n === 'Osaka' ? 22 : n === 'Busan' ? 20 : 0, color: i ? '#C9D2F5' : C.ink }));
  }
  ctx.restore();

  // --- cards ---
  const cardA = env(t, T2.e1 - 0.25, T2.sup + 0.15, 0.4, 0.45);
  if (cardA > 0) {
    const slide = (1 - prog(t, T2.e1 - 0.25, T2.e1 + 0.2, E.out3)) * 60;
    ctx.save(); ctx.translate(slide, 0);
    cardBrisbane(ctx, t, w1 * cardA);
    evidence(ctx, t, w2 * cardA, { ...EV.syd, note: 'Sydney + Melbourne: about 10 million people', note2: 'their summer-time zone, UTC+11, also gets 0', noteT: EV.syd.valT + 0.3 });
    evidence(ctx, t, w3 * cardA, EV.eur);
    evidence(ctx, t, w4 * cardA, EV.jpn);
    cardZones(ctx, t, w5 * cardA);
    ctx.restore();
  }

  // --- headlines ---
  headline(ctx, t, T2.fine - 0.05, T2.e1 - 0.2, [{ t: 'Then you read ' }, { t: 'the fine print.', ...SERIF, color: C.gold }]);
  headline(ctx, t, T2.e1 - 0.1, T2.e2 + 0.2, [{ t: 'Brisbane appears ' }, { t: 'three times', color: C.gold }, { t: ', twice in the ', a: prog(t, T2.twice - 0.1, T2.twice + 0.2) }, { t: 'wrong hemisphere', color: C.red, a: prog(t, T2.twice - 0.1, T2.twice + 0.2) }]);
  headline(ctx, t, T2.e2 + 0.2, T2.e3 + 0.25, [{ t: 'Sydney and Melbourne: ' }, { t: '“mostly uninhabited”', ...SERIF, color: C.red, a: prog(t, T2.southern, T2.southern + 0.3) }]);
  headline(ctx, t, T2.e3 + 0.25, T2.e4 + 0.12, [{ t: 'Berlin, Paris, Stockholm: ' }, { t: '“millions”', ...SERIF, color: C.gold, a: prog(t, T2.millions - 0.1, T2.millions + 0.2) }, { t: '  →  0', color: C.red, weight: 800, a: prog(t, T2.zero1, T2.zero1 + 0.2) }]);
  headline(ctx, t, T2.e4 + 0.12, T2.e5 + 0.08, [{ t: 'Tokyo: ' }, { t: '“millions”', ...SERIF, color: C.gold }, { t: '  →  0', color: C.red, weight: 800, a: prog(t, T2.zero2, T2.zero2 + 0.2) }]);
  headline(ctx, t, T2.e5 + 0.08, T2.sup - 0.1, [{ t: 'It even ' }, { t: 'invented time zones', ...SERIF, color: C.red }]);
}

// --- "something here really is in superposition" -----------------------------------------------
const TWINS = [
  { name: 'London', cells: [[0, 45], [0, 55]], side: 'left', dx: -62 },
  { name: 'Brisbane', cells: [[10, -25], [10, 25], [10, 35]], side: 'right', dx: 46 },
  { name: 'Mexico City', cells: [[-6, 25], [-6, 35]], side: 'left', dx: -52 },
];
// capitals the model listed (or whose cell it described) and then gave zero households
const VANISH = [['Berlin', 16, 9, 'left'], ['Athens', 16, 9, 'left'], ['Buenos Aires', -16, 9, 'right'], ['Manila', -16, 9, 'right'], ['Tokyo', -16, 9, 'right'], ['Canberra', 16, 10, 'left']];
function sceneSuper(ctx, t) {
  if (t < T2.sup - 0.2 || t > T2.insight + 0.4) return;
  const tCities = wt('superpos', 'Cities'), tCap = wt('superpos', 'Capitals'), tIt = wt('superpos', 'It');
  const A = env(t, T2.sup + 0.1, T2.insight + 0.1, 0.4, 0.4);
  ctx.save(); ctx.globalAlpha = A; mapClip(ctx);
  // cities in two places at once
  TWINS.forEach((tw, k) => {
    const a = prog(t, tCities + k * 0.3, tCities + k * 0.3 + 0.35, E.out3) * (1 - prog(t, tIt - 0.2, tIt + 0.2));
    if (a <= 0) return;
    const pts = tw.cells.map(([tz, lat]) => [mx(CAM0, tz * 15), my(CAM0, lat)]);
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = C.teal; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t * 30;
    ctx.beginPath();
    const bow = tw.dx * 0.9;
    pts.forEach(([x, y], i) => { if (!i) ctx.moveTo(x, y); else { const [px, py] = pts[i - 1]; ctx.quadraticCurveTo(x + bow, (y + py) / 2, x, y); } });
    ctx.stroke(); ctx.setLineDash([]);
    pts.forEach(([x, y], i) => {
      const pulse = 1 + 0.12 * Math.sin(t * 6 + i);
      ctx.beginPath(); ctx.arc(x, y, (blobR(cell(...tw.cells[i]).h) * 0.75 + 12) * pulse, 0, 6.283); ctx.lineWidth = 2.5; ctx.strokeStyle = C.teal; ctx.stroke();
    });
    const my_ = pts.reduce((s, p) => s + p[1], 0) / pts.length, x0 = pts[0][0] + tw.dx * 1.35;
    const label = `${tw.name} ×${tw.cells.length}`, o = { family: F.text, size: 30, weight: 700 };
    const wd = mw(ctx, label, o) + 28, lx = tw.side === 'left' ? x0 - wd : x0;
    rr(ctx, lx, my_ - 26, wd, 46, 10); ctx.fillStyle = rgba('#04141A', 0.92); ctx.fill(); ctx.strokeStyle = rgba(C.teal, 0.8); ctx.lineWidth = 1.5; ctx.stroke();
    txt(ctx, label, lx + 14, my_ + 8, { ...o, color: C.teal });
    ctx.restore();
  });
  // capitals tunnelling out of existence
  VANISH.forEach(([name, ldx, ldy, lal], k) => {
    const t0 = tCap - 0.25 + k * 0.1, tv = tCap + 0.55 + k * 0.16;
    const a = prog(t, t0, t0 + 0.25, E.out3), v = prog(t, tv, tv + 0.5, E.io2), out = 1 - prog(t, tIt - 0.2, tIt + 0.2);
    if (a <= 0 || out <= 0) return;
    const [lon, lat] = CITY[name], x = mx(CAM0, lon), y = my(CAM0, lat);
    const r = rng(k * 77 + 5);
    for (let i = 0; i < 9; i++) {                         // the dot dissolves into specks
      const ang = r() * 6.283, dist = v * (14 + r() * 26);
      dot(ctx, x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, 2.2 * (1 - v), '#FFFFFF', a * out * (1 - v) * (v > 0 ? 1 : 0));
    }
    dot(ctx, x, y, 5.5 * (1 - v), '#FFFFFF', a * out);
    ctx.save(); ctx.globalAlpha *= a * out; ctx.strokeStyle = rgba(C.red, 0.9 * v); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5 + 9 * v, 0, 6.283); ctx.stroke(); ctx.restore();
    const o = { family: F.text, size: 27, weight: 600, glow: 'rgba(3,6,18,0.95)', blur: 8 };
    const runs = [{ t: name, color: C.ink }, { t: '  0', color: C.red, weight: 800, a: v }];
    const lw = mw(ctx, name, o) + mw(ctx, '  0', { ...o, weight: 800 });
    rich(ctx, runs, lal === 'right' ? x + ldx - lw : x + ldx, y + ldy, { ...o, alpha: a * out });
  });
  // "It just isn't Santa."
  const ia = prog(t, tIt - 0.15, tIt + 0.25, E.out3) * (1 - prog(t, T2.insight - 0.25, T2.insight + 0.1));
  if (ia > 0) {
    ctx.fillStyle = rgba('#03050F', 0.72 * ia); ctx.fillRect(MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0);
    const w = SEG.superpos.words, i0 = w.length - 4;
    const runs = rising(t, [{ t: 'It ' }, { t: 'just ' }, { t: 'isn’t ' }, { t: 'Santa.', color: C.red }], [w[i0].s - 0.1, w[i0 + 1].s - 0.05, w[i0 + 2].s - 0.05, w[i0 + 3].s - 0.05], 0.35, 26);
    rich(ctx, runs, W / 2, MAP.cy + 50, { family: F.serif, italic: true, weight: 400, size: 190, align: 'center', alpha: ia });
  }
  ctx.restore();
  headline(ctx, t, T2.sup + 0.05, tIt - 0.15, [{ t: 'Something here really ' }, { t: 'is', ...SERIF, color: C.ink }, { t: ' in ' }, { t: 'superposition', ...SERIF, color: C.teal }]);
  const ha = env(t, tCities - 0.1, tIt - 0.15, 0.3, 0.3);
  if (ha > 0) headRight(ctx, t, tCities - 0.1, tIt - 0.15, t < tCap - 0.2 ? [{ t: 'cities in two places at once', color: C.teal }] : [{ t: 'capitals tunnelling out of existence', color: C.red }]);
}

// --- "you get a map of the model" -------------------------------------------------------------------
function sceneInsight(ctx, t) {
  if (t < T2.insight - 0.2 || t > T2.readme + 0.4) return;
  const tYou = wt('insight', 'you'), tGet = wt('insight', 'You', 1);
  headline(ctx, t, T2.insight + 0.05, tYou - 0.15, [{ t: 'Ask a language model ' }, { t: '720 questions', color: C.gold }, { t: ' about the Earth…' }]);
  headline(ctx, t, tYou - 0.1, T2.readme - 0.2, [{ t: '…and you ' }, { t: 'don’t', ...SERIF, color: C.red }, { t: ' get a map of the Earth.' }]);
  const a = env(t, tGet - 0.15, T2.readme - 0.15, 0.4, 0.35);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a; mapClip(ctx);
    const g = ctx.createLinearGradient(0, MAP.cy - 60, 0, MAP.y1);
    g.addColorStop(0, rgba('#03050F', 0)); g.addColorStop(0.45, rgba('#03050F', 0.8)); g.addColorStop(1, rgba('#03050F', 0.9));
    ctx.fillStyle = g; ctx.fillRect(MAP.x0, MAP.cy - 60, MAP.x1 - MAP.x0, MAP.y1 - MAP.cy + 60);
    const w = SEG.insight.words, n = w.length;
    const u = k => prog(t, w[n - 7 + k].s - 0.08, w[n - 7 + k].s + 0.3, E.out3);
    rich(ctx, [{ t: 'You get a map of ', size: 96, weight: 700, ls: -3, a: u(0) }, { t: 'the model.', family: F.serif, italic: true, weight: 400, size: 170, color: C.teal, glow: rgba(C.teal, 0.5), blur: 40, a: u(5) }], W / 2, MAP.y1 - 96, { align: 'center' });
    txt(ctx, 'llama3.3  ·  720 answers  ·  December 2024', W / 2, MAP.y1 - 34, { family: F.mono, size: 24, weight: 500, ls: 2, color: C.dim, align: 'center', alpha: u(6) });
    ctx.restore();
  }
}

// --- the README's own caveat --------------------------------------------------------------------------
const README_TEXT = 'The “quantum” framing here is thematic: the data model captures static estimates of households per latitude and timezone and normalizes them into probabilities, not a physical wavefunction. […] Any notion of Santa simultaneously taking every path is a playful metaphor rather than a computed superposition in the code.';
function sceneReadme(ctx, t) {
  const a = env(t, T2.readme - 0.05, T2.outro - 0.05, 0.5, 0.4); if (a <= 0.003) return;
  const x = 250, w = 1420, y = 150, h = 430, slide = (1 - prog(t, T2.readme - 0.05, T2.readme + 0.5, E.out3)) * 40;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, slide);
  panel(ctx, x, y, w, h);
  txt(ctx, 'README.md', x + 40, y + 50, { family: F.mono, size: 24, weight: 600, color: C.teal });
  txt(ctx, 'solresol/quantum-santa', x + w - 40, y + 50, { family: F.mono, size: 22, weight: 500, color: C.dim, align: 'right' });
  ctx.strokeStyle = rgba(C.panelEdge, 0.9); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 76); ctx.lineTo(x + w, y + 76); ctx.stroke();
  rich(ctx, [{ t: '## ', color: C.faint, weight: 500 }, { t: 'Quantum metaphor and physical limits' }], x + 40, y + 150, { size: 46, weight: 700, ls: -1.2 });
  paragraph(ctx, README_TEXT, x + 40, y + 222, w - 80, { family: F.text, size: 34, weight: 400, color: '#BCC6EE', lh: 52 }, 'a playful metaphor rather than a computed superposition', prog(t, wt('readme', 'playful') - 0.2, wt('readme', 'metaphor', 0, 'e') + 0.2, E.io2), C.teal);
  ctx.restore();
  const tU = wt('readme', 'uncertainty'), ws = SEG.readme.words, n = ws.length;
  if (t > tU - 0.3) {
    const runs = rising(t, [{ t: 'The uncertainty, though, is ', size: 92, weight: 700, ls: -3 }, { t: 'real.', family: F.serif, italic: true, weight: 400, size: 150, color: C.gold, glow: rgba(C.gold, 0.5), blur: 40 }], [tU - 0.12, ws[n - 1].s - 0.06], 0.4, 26);
    rich(ctx, runs, W / 2, 790, { align: 'center', alpha: a });
  }
}

// --- end card ---------------------------------------------------------------------------------------------
function sceneOutro(ctx, t) {
  const a = prog(t, T2.outro - 0.05, T2.outro + 0.5, E.out3) * (1 - prog(t, TIMING.total - 0.45, TIMING.total - 0.05, E.in2)); if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  // logo: a bell curve wearing the hat
  const cx = W / 2, base = 330, amp = 150, sig = 120;
  const f = x => amp * Math.exp(-0.5 * Math.pow((x - cx) / sig, 2)) * (1 + 0.06 * Math.sin((x - cx) / 26 - t * 2.4));
  ctx.beginPath(); ctx.moveTo(cx - 420, base);
  for (let x = cx - 420; x <= cx + 420; x += 3) ctx.lineTo(x, base - f(x));
  ctx.lineTo(cx + 420, base); ctx.closePath();
  const fg = ctx.createLinearGradient(0, base - amp, 0, base); fg.addColorStop(0, rgba(C.teal, 0.3)); fg.addColorStop(1, rgba(C.teal, 0.02));
  ctx.fillStyle = fg; ctx.fill();
  ctx.beginPath(); for (let x = cx - 420; x <= cx + 420; x += 3) (x === cx - 420 ? ctx.moveTo(x, base - f(x)) : ctx.lineTo(x, base - f(x)));
  ctx.save(); ctx.shadowColor = rgba(C.teal, 0.9); ctx.shadowBlur = 20; ctx.strokeStyle = C.teal; ctx.lineWidth = 3.5; ctx.stroke(); ctx.restore();
  hat(ctx, cx, base - f(cx) - 8, 78, -0.1 + 0.03 * Math.sin(t * 2.2));
  const u = prog(t, T2.outro, T2.outro + 0.5, E.out3);
  rich(ctx, [{ t: 'Quantum ', family: F.serif, italic: true, weight: 400, size: 216, color: C.teal, glow: rgba(C.teal, 0.45), blur: 40 }, { t: 'Santa', size: 176, weight: 800, ls: -6 }], W / 2, 540 + (1 - u) * 20, { align: 'center', alpha: u });
  const tG = wt('outro', 'All') - 0.1, u2 = prog(t, tG, tG + 0.45, E.out3);
  const url = 'github.com/solresol/quantum-santa', o = { family: F.mono, size: 52, weight: 600, ls: -1 };
  const uw = mw(ctx, url, o);
  rr(ctx, W / 2 - uw / 2 - 40, 618, uw + 80, 96, 48); ctx.fillStyle = rgba('#0B1230', 0.9 * u2); ctx.fill();
  ctx.strokeStyle = rgba(C.gold, 0.85 * u2); ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, url, W / 2, 684, { ...o, color: C.gold, align: 'center', alpha: u2 });
  const stats = [['720', 'prompts'], [fmt(DATA.total), 'households'], ['1', 'Makefile'], ['0', 'Santas observed']];
  const u3 = prog(t, tG + 0.5, tG + 1.0, E.out3);
  const so = { family: F.mono, size: 28, weight: 500 };
  const runs = [];
  stats.forEach(([n, l], i) => { runs.push({ t: n + ' ', color: C.ink, weight: 700 }); runs.push({ t: l + (i < stats.length - 1 ? '   ·   ' : ''), color: C.dim }); });
  rich(ctx, runs, W / 2, 800, { ...so, align: 'center', alpha: u3 });
  txt(ctx, 'Data: the repository’s own outputs  ·  llama3.3 via ollama, December 2024', W / 2, 868, { family: F.text, size: 24, weight: 400, color: C.faint, align: 'center', alpha: prog(t, tG + 0.9, tG + 1.4) });
  ctx.restore();
}

window.SCENES3 = [sceneErrors, sceneSuper, sceneInsight, sceneReadme, sceneOutro];
