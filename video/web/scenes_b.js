'use strict';
// ---------------------------------------------------------------------------
// Act B: Santa as a particle. The night window, the route, the acceleration.
// ---------------------------------------------------------------------------

const TB = {
  night: SEG.night.s, hops: SEG.hops.s, gforce: SEG.gforce.s, rule: SEG.rule.s,
  asleep: wt('night', 'asleep'), ten: wt('night', 'ten'), from: wt('night', 'From'), line: wt('night', 'Line'), samoa: wt('night', 'American'),
  h33: wt('night', 'thirty-three'), under: wt('night', 'Under'),
  and: wt('hops', 'And'), hundred: wt('hops', 'hundred'), start: wt('hops', 'start'), zero: wt('hops', 'zero'), g24: wt('hops', 'twenty-four'),
  bullet: wt('gforce', 'bullet'), ultra: wt('gforce', 'ultracentrifuge'), santa: wt('gforce', 'Santa'), film: wt('gforce', 'thin'),
};
const P = PHYS.particle;
const sweepT = t => T_END * prog(t, TB.asleep + 0.3, TB.and - 0.2);       // hours since the first bedtime

// one frantic classical Santa: a new household somewhere in the open zones every HOP seconds
const HOPB = 0.07;
function particleAt(t) {
  const k = Math.floor(t / HOPB), T = sweepT(k * HOPB);
  const open = ZONES.map((z, i) => (nightW(z.off, T) > 0.02 ? i : -1)).filter(i => i >= 0);
  if (!open.length) return null;
  const r = rng(k * 7919 + 17);
  const pool = DATA.cells.filter(c => open.includes(c[2]) && c[3] > 1500);
  if (!pool.length) return null;
  const c = pool[Math.floor(r() * pool.length)];
  return [c[1] + (r() - 0.5), c[0] + (r() - 0.5)];
}
const PCACHE = new Map();
const particleCached = k => { if (!PCACHE.has(k)) PCACHE.set(k, particleAt(k * HOPB + 1e-6)); return PCACHE.get(k); };

function sceneNight(ctx, t) {
  const A = prog(t, TB.night - 0.25, TB.night + 0.3) * (1 - prog(t, TB.and - 0.1, TB.and + 0.5, E.io2));
  if (A <= 0.003) return;
  const cam = CAM0, T = sweepT(t), on = prog(t, TB.asleep - 0.2, TB.asleep + 0.5);
  drawMapBase(ctx, cam, { alpha: A });
  drawLayer(ctx, cam, 'santa', A * lerp(1, 0.3, on), 0.6);
  ZONES.forEach((z, i) => { const w = nightW(z.off, T); if (w > 0) drawZone(ctx, cam, i, A * on * Math.min(1, w * 6), true); });

  ctx.save(); ctx.globalAlpha = A * on; mapClip(ctx);
  // the band where it is between 22:00 and 06:00
  const xw = mx(cam, 15 * (ZONES[0].off - T)), xe = mx(cam, 15 * (ZONES[0].off + NIGHT - T));
  const g = ctx.createLinearGradient(xw, 0, xe, 0);
  g.addColorStop(0, rgba('#8FA8FF', 0.16)); g.addColorStop(0.5, rgba('#8FA8FF', 0.07)); g.addColorStop(1, rgba('#8FA8FF', 0.16));
  ctx.fillStyle = g; ctx.fillRect(xw, MAP.y0, xe - xw, MAP.y1 - MAP.y0);
  for (const [x, lab, al] of [[xw, '10 pm', 'left'], [xe, '6 am', 'right']]) {
    ctx.strokeStyle = rgba('#DCE4FF', 0.8); ctx.lineWidth = 2; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(x, MAP.y0); ctx.lineTo(x, MAP.y1); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, lab, x + (al === 'left' ? 12 : -12), MAP.y0 + 40, { family: F.mono, size: 26, weight: 700, color: '#DCE4FF', align: al, glow: 'rgba(3,6,18,0.9)', blur: 8 });
  }
  txt(ctx, 'asleep', (Math.max(xw, MAP.x0) + Math.min(xe, MAP.x1)) / 2, MAP.y1 - 24, { family: F.mono, size: 24, weight: 600, ls: 5, color: '#AFC1FF', align: 'center', alpha: 0.9 });
  // the particle and its recent hops
  const k0 = Math.floor(t / HOPB);
  ctx.beginPath(); let started = false, head = null;
  for (let k = k0; k > k0 - 16; k--) {
    const p = particleCached(k); if (!p) continue;
    const x = mx(cam, p[0] > 180 ? p[0] : p[0] < cam.lon - 202 ? p[0] + 360 : p[0]), y = my(cam, p[1]);
    if (!head) head = [x, y];
    started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true;
  }
  ctx.strokeStyle = rgba(C.red, 0.55); ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
  if (head) { glow(ctx, head[0], head[1], 26, C.red, 0.9); dot(ctx, head[0], head[1], 5, '#FFE9E9'); hat(ctx, head[0], head[1] - 7, 22, -0.1); }
  // first bedtime, last dawn
  const mark = (lon, lat, title, sub, a, dx, dy) => mapLabel(ctx, cam, lon, lat, title, sub, a, { dx, dy, size: 30, color: C.gold });
  mark(202.6, 1.9, 'first bedtime', 'Kiritimati, Line Islands · UTC+14', env(t, TB.line - 0.2, TB.under + 0.3, 0.3, 0.4), -60, -110);
  mark(-170.7, -14.3, 'last dawn', 'American Samoa · UTC−11', env(t, TB.samoa - 0.1, TB.and - 0.2, 0.3, 0.4), 70, 120);
  ctx.restore();
  drawMapFrame(ctx, A);

  headline(ctx, t, TB.night + 0.05, TB.asleep - 0.2, [{ t: 'Now make him a ' }, { t: 'particle', ...SERIF, color: C.red }]);
  headline(ctx, t, TB.asleep - 0.15, TB.under - 0.2, [{ t: 'He can only be where children are ' }, { t: 'asleep', ...SERIF, color: '#AFC1FF' }]);
  if (t > TB.asleep) headRight(ctx, t, TB.asleep + 0.3, TB.hops - 0.1, [{ t: 'hour ' }, { t: String(Math.min(33, Math.floor(T))).padStart(2, '0'), color: C.ink, weight: 700 }, { t: ' of ' + Math.round(P.hours_available) }]);
  headline(ctx, t, TB.under - 0.15, TB.hops - 0.1, [{ t: P.average_time_per_household_ms.toFixed(2) + ' milliseconds', color: C.red }, { t: ' per household' }]);
  headline(ctx, t, TB.hops, TB.and + 0.1, [{ t: 'Shortest possible route: ' }, { t: (P.shortest_route_km / 1e6).toFixed(1) + ' million km', color: C.red }]);
  headRight(ctx, t, TB.hops + 1.2, TB.and + 0.1, [{ t: 'about ' + Math.round(P.shortest_route_km / 384400) + ' times the distance to the Moon' }]);
}

// --- one hop, start to stop ----------------------------------------------------------------------
function sceneHops(ctx, t) {
  const A = env(t, TB.and + 0.15, TB.gforce - 0.1, 0.5, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const y0 = 850, x0 = 260, gap = 350, n = 5, period = 1.15;
  // street
  ctx.strokeStyle = rgba(C.faint, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(120, y0); ctx.lineTo(1800, y0); ctx.stroke();
  const ph = (t - TB.and) / period, hop = Math.floor(ph), u = ph - hop;
  for (let i = 0; i < n; i++) {
    const visited = i <= hop % n;
    house(ctx, x0 + i * gap, y0, 128, 1, { lit: 0.9 });
    if (visited && !(i === hop % n && u < 0.02)) gift(ctx, x0 + i * gap + 84, y0, 36, 1);
  }
  // "accelerate for half, brake for half": position follows u^2 then mirrors
  const s = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), v = u < 0.5 ? 4 * u : 4 * (1 - u);
  const i0 = hop % n, wrap = i0 === n - 1;
  const px = wrap ? x0 + i0 * gap : x0 + (i0 + s) * gap, py = y0 - 200;
  if (!wrap) {
    const tail = ctx.createLinearGradient(px - 40 - 160 * v, 0, px, 0); tail.addColorStop(0, rgba(C.red, 0)); tail.addColorStop(1, rgba(C.red, 0.85));
    ctx.strokeStyle = tail; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px - 40 - 160 * v, py); ctx.lineTo(px, py); ctx.stroke();
  }
  glow(ctx, px, py, 40, C.red, 0.9); dot(ctx, px, py, 9, '#FFE9E9'); hat(ctx, px, py - 12, 40, -0.1);
  // spacing brace
  const bA = prog(t, TB.hundred - 0.3, TB.hundred + 0.2, E.out3);
  if (bA > 0) {
    const bx0 = x0 + 6, bx1 = x0 + gap - 6, by = y0 + 30;
    ctx.strokeStyle = rgba(C.ink, bA); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx0, by - 10); ctx.lineTo(bx0, by); ctx.lineTo(bx1, by); ctx.lineTo(bx1, by - 10); ctx.stroke();
    txt(ctx, 'about ' + Math.round(P.typical_hop_m) + ' m', (bx0 + bx1) / 2, by + 38, { family: F.mono, size: 30, weight: 600, align: 'center', alpha: bA });
  }
  txt(ctx, '0 s inside', x0 + 2 * gap, y0 + 68, { family: F.mono, size: 30, weight: 600, color: C.gold, align: 'center', alpha: prog(t, TB.zero - 0.2, TB.zero + 0.2) });
  // speed profile of one hop
  const gx = 1180, gy = 420, gw = 520, gh = 150, gA = prog(t, TB.start - 0.3, TB.start + 0.3, E.out3);
  if (gA > 0) {
    ctx.save(); ctx.globalAlpha *= gA;
    ctx.strokeStyle = rgba(C.dim, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy - gh - 20); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw + 20, gy); ctx.stroke();
    ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw / 2, gy - gh); ctx.lineTo(gx + gw, gy); ctx.stroke();
    dot(ctx, gx + gw * u, gy - gh * (v / 2), 8, '#FFE9E9');
    txt(ctx, 'speed', gx - 14, gy - gh - 30, { family: F.mono, size: 24, weight: 500, color: C.dim });
    txt(ctx, 'start', gx, gy + 36, { family: F.mono, size: 24, weight: 500, color: C.dim, align: 'center' });
    txt(ctx, 'stop', gx + gw, gy + 36, { family: F.mono, size: 24, weight: 500, color: C.dim, align: 'center' });
    txt(ctx, P.average_time_per_household_ms.toFixed(1) + ' ms', gx + gw / 2, gy + 36, { family: F.mono, size: 24, weight: 600, color: C.ink, align: 'center' });
    txt(ctx, 'peak ' + Math.round(P.peak_speed_on_typical_hop_km_per_s) + ' km/s', gx + gw / 2, gy - gh - 22, { family: F.mono, size: 26, weight: 600, color: C.red, align: 'center' });
    ctx.restore();
  }
  // the bound
  txt(ctx, 'Every hop, start to stop', 130, 190, { size: 60, weight: 700, ls: -2, alpha: prog(t, TB.and + 0.2, TB.and + 0.6) });
  rich(ctx, [{ t: 'a ', ...SERIF, size: 64 }, { t: '≥ 4d / t²', family: F.mono, size: 46, weight: 600, color: C.ink }], 132, 280, { alpha: prog(t, TB.start - 0.1, TB.start + 0.3) });
  const u24 = prog(t, TB.g24 - 0.15, TB.g24 + 0.3, E.out3);
  if (u24 > 0) {
    txt(ctx, 'at least', 132, 372, { family: F.mono, size: 30, weight: 600, ls: 4, color: C.red, alpha: u24 });
    txt(ctx, fmt(Math.round(P.min_peak_acceleration_g / 1e6) * 1e6) + ' g', 126, 500 + (1 - u24) * 20, { size: 142, weight: 800, ls: -6, color: C.red, alpha: u24, glow: rgba(C.red, 0.45), blur: 40 });
  }
  ctx.restore();
}

// --- how much is 24 million g? --------------------------------------------------------------------
const GBARS = [
  { name: 'Fighter pilot, briefly', g: 9, t: () => TB.gforce - 0.2, col: '#8FA8FF' },
  { name: 'Bullet in a rifle barrel', g: 9e4, t: () => TB.bullet - 0.1, col: '#8FA8FF' },
  { name: 'Ultracentrifuge', g: 1e6, t: () => TB.ultra - 0.1, col: '#8FA8FF' },
  { name: 'Santa, as a particle', g: P.min_peak_acceleration_g, t: () => TB.santa - 0.1, col: C.red },
];
function sceneGForce(ctx, t) {
  const A = env(t, TB.gforce - 0.15, TB.rule + 0.1, 0.4, 0.45); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const x0 = 620, x1 = 1700, yTop = 290, row = 112, X = g => x0 + (Math.log10(g) / 8) * (x1 - x0);
  txt(ctx, 'How hard is that?', 130, 170, { size: 60, weight: 700, ls: -2 });
  for (let e = 0; e <= 8; e += 2) {
    const x = X(10 ** e);
    ctx.strokeStyle = rgba(C.faint, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, yTop - 50); ctx.lineTo(x, yTop + row * 3 + 60); ctx.stroke();
    txt(ctx, e === 0 ? '1 g' : e === 2 ? '100' : e === 4 ? '10,000' : e === 6 ? '1 million' : '100 million g', x, yTop + row * 3 + 100, { family: F.mono, size: 22, weight: 500, color: C.dim, align: 'center' });
  }
  GBARS.forEach((b, i) => {
    const u = prog(t, b.t(), b.t() + 0.55, E.out3); if (u <= 0) return;
    const y = yTop + i * row, w = (X(b.g) - x0) * u;
    txt(ctx, b.name, x0 - 30, y + 12, { family: F.text, size: 36, weight: 600, align: 'right', color: i === 3 ? C.red : C.ink, alpha: u });
    const gr = ctx.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, rgba(b.col, 0.35)); gr.addColorStop(1, rgba(b.col, 1));
    ctx.fillStyle = gr; rr(ctx, x0, y - 24, Math.max(4, w), 48, 10); ctx.fill();
    if (i === 3) glow(ctx, x0 + w, y, 60, C.red, 0.6 * u);
    txt(ctx, fmt(b.g >= 1e6 ? Math.round(b.g / 1e6) * 1e6 : b.g) + ' g', x0 + w + 22, y + 13, { family: F.mono, size: 34, weight: 700, color: i === 3 ? C.red : C.ink, alpha: prog(t, b.t() + 0.3, b.t() + 0.6) });
  });
  // "He's a thin film."
  const f = prog(t, TB.film - 0.5, TB.film + 0.25, E.io3), fa = prog(t, TB.film - 1.2, TB.film - 0.8);
  if (fa > 0) {
    const hx = 380, hy = 880;
    ctx.save(); ctx.translate(hx, hy); ctx.scale(lerp(1, 2.6, f), lerp(1, 0.06, f)); hat(ctx, 0, 0, 120, 0, fa); ctx.restore();
    ctx.strokeStyle = rgba(C.faint, fa); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx - 220, hy + 14); ctx.lineTo(hx + 220, hy + 14); ctx.stroke();
    rich(ctx, rising(t, [{ t: 'He’s a ', size: 76, weight: 700, ls: -2.5 }, { t: 'thin film.', ...SERIF, size: 120, color: C.red }], [TB.film - 0.5, TB.film - 0.05], 0.35, 20), 660, 900, {});
  }
  ctx.restore();
}

window.SCENES_B = [sceneNight, sceneHops, sceneGForce];
