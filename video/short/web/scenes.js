'use strict';
// ---------------------------------------------------------------------------
// The vertical (9:16) cut: about a minute, eight beats, timed to the narration.
//
// Layout on the 1080 x 1920 frame: headline band y 220-480, picture y 500-1250,
// captions around y 1370. Nothing that matters sits above y = 200, below
// y = 1440, or right of x = 960 in the lower half, where phone apps draw their
// own buttons and captions.
// ---------------------------------------------------------------------------
const CX = W / 2;
Object.assign(MAP, { x0: 50, x1: 1030, y0: 500, y1: 1250 });
MAP.cx = (MAP.x0 + MAP.x1) / 2; MAP.cy = (MAP.y0 + MAP.y1) / 2; MAP.s0 = (MAP.x1 - MAP.x0) / (MAP.lonMax - MAP.lonMin);

const TS = {
  quantum: wt('hook', 'quantum'), phen: wt('hook', 'phenomenon'), did: wt('hook', 'I'),
  count: SEG.count.s, newton: wt('count', 'Newtonian'), took: wt('count', 'I'), un: wt('count', "UN's"), kids: wt('count', 'kids'), who: wt('count', 'who'),
  total: SEG.total.s, households: wt('total', 'households'),
  night: SEG.night.s, h33: wt('night', 'thirty-three'), ofNight: wt('night', 'of'), thats: wt('night', "That's"), ms: wt('night', 'two'), aHouse: wt('night', 'a'),
  gforce: SEG.gforce.s, bars: wt('gforce', "that's") - 0.1, g24: wt('gforce', 'twenty-four'), gG: wt('gforce', 'g'), bullet: wt('gforce', 'A'), ninety: wt('gforce', 'ninety'),
  pan: SEG.pancake.s, hes: wt('pancake', "he's"), splat: wt('pancake', 'pancake') + 0.08,
  rule: SEG.rule.s, hasRule: wt('rule', 'has'), iff: wt('rule', 'If'), nothing: wt('rule', 'nothing'), which: wt('rule', 'which'), came: wt('rule', 'came'),
  one: wt('rule', 'one'), other: wt('rule', 'other'), he2: wt('rule', 'he', 1), every: wt('rule', 'every'), atOnce: wt('rule', 'at'),
  wave: SEG.wave.s, barely: wt('wave', 'barely'),
  catch_: SEG.catch.s, air: wt('catch', 'in'), lasts: wt('catch', 'lasts'), ten: wt('catch', 'ten'), t28: wt('catch', 'twenty-eight'), seconds: wt('catch', 'seconds'),
  isolated: SEG.isolated.s, best: wt('isolated', 'best-isolated'), inThe: wt('isolated', 'in'),
  never: [0, 1, 2].map(i => wt('isolated', 'Never', i)),
  punch: SEG.punch.s, does: wt('punch', 'does'),
  outro: SEG.outro.s, merry: wt('outro', 'Merry'), merryEnd: wt('outro', 'Christmas', 0, 'e'),
};
const G24 = Math.round(PHYS.particle.min_peak_acceleration_g / 1e6) * 1e6;          // 24,000,000
const GWAVE = PHYS.wave.typical_acceleration_of_mean_position_g.toFixed(3);         // 0.009

// --- small helpers -------------------------------------------------------------------------
const fitted = (ctx, s, maxW, o) => { const w = mw(ctx, s, o); return w <= maxW ? o : { ...o, size: o.size * maxW / w, ls: (o.ls || 0) * maxW / w }; };
function kicker(ctx, s, y, a, color = C.dim) { txt(ctx, s.toUpperCase(), CX, y, { family: F.mono, size: 34, weight: 600, ls: 3, color, align: 'center', alpha: a }); }
// centred text that pops in (u runs 0..1) from 86% of its size
function pop(ctx, s, y, u, o = {}) {
  if (u <= 0.003) return;
  const k = 0.86 + 0.14 * E.outBack(clamp(u));
  ctx.save(); ctx.translate(o.x ?? CX, y); ctx.scale(k, k);
  txt(ctx, s, 0, 0, { align: 'center', ...fitted(ctx, s, o.maxW ?? 900, o), alpha: Math.min(1, u * 1.8) * (o.alpha ?? 1) });
  ctx.restore();
}
const popAt = (t, at) => prog(t, at - 0.08, at + 0.22);
// a wave packet with Santa's hat riding the crest; collapse 0..1 squeezes it to a spike
function packet(ctx, t, cx, base, half, amp, collapse, a = 1, hatSize = 96) {
  if (a <= 0.003) return;
  const sig = lerp(half * 0.3, 9, collapse), h = lerp(amp, amp * 1.14, collapse);
  const f = x => { const z = (x - cx) / sig; return h * Math.exp(-0.5 * z * z) * (1 + (1 - collapse) * (0.1 * Math.sin((x - cx) / 34 - t * 3.1) + 0.05 * Math.sin((x - cx) / 61 + t * 1.7))); };
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(cx - half, base);
  for (let x = cx - half; x <= cx + half; x += 3) ctx.lineTo(x, base - f(x));
  ctx.lineTo(cx + half, base); ctx.closePath();
  const fg = ctx.createLinearGradient(0, base - amp, 0, base); fg.addColorStop(0, rgba(C.teal, 0.3)); fg.addColorStop(1, rgba(C.teal, 0.02));
  ctx.fillStyle = fg; ctx.fill();
  ctx.beginPath(); for (let x = cx - half; x <= cx + half; x += 3) (x === cx - half ? ctx.moveTo(x, base - f(x)) : ctx.lineTo(x, base - f(x)));
  ctx.save(); ctx.shadowColor = rgba(C.teal, 0.9); ctx.shadowBlur = 26; ctx.strokeStyle = C.teal; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  let px = cx, pv = 0; for (let x = cx - 40; x <= cx + 40; x += 2) { const v = f(x); if (v > pv) { pv = v; px = x; } }
  hat(ctx, px, base - pv - 12, lerp(hatSize, hatSize * 0.56, collapse), -0.1 + 0.03 * Math.sin(t * 2.2));
  ctx.restore();
}
// a quadratic curve from p0 to p1 drawn up to fraction u; returns the point reached
function arc(ctx, p0, c, p1, u, color, a = 1) {
  if (u <= 0 || a <= 0.003) return null;
  const q = v => [(1 - v) * (1 - v) * p0[0] + 2 * (1 - v) * v * c[0] + v * v * p1[0], (1 - v) * (1 - v) * p0[1] + 2 * (1 - v) * v * c[1] + v * v * p1[1]];
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.shadowColor = rgba(color, 0.8); ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
  for (let i = 1; i <= 40; i++) { const [x, y] = q(u * i / 40); ctx.lineTo(x, y); }
  ctx.stroke(); ctx.restore();
  const head = q(u), back = q(Math.max(0, u - 0.04));
  if (u > 0.08) arrow(ctx, back[0], back[1], head[0], head[1], color, 7, a);
  return head;
}

// --- the globe: fills the hook, then sinks to a horizon along the bottom of the frame ------------
function sceneGlobe(ctx, t) {
  const down = prog(t, TS.count - 0.25, TS.count + 0.55, E.io2);
  const g = { cx: CX, cy: lerp(1900, 2215, down), R: 660, lon: lerp(18, -62, prog(t, -0.5, TS.count + 0.4)) - 2.2 * Math.max(0, t - TS.count), lat: lerp(26, 34, down), a: lerp(1, 0.62, down) };
  drawGlobe(ctx, g); drawGlobeLights(ctx, g, 1, C.gold);
}

// --- 1. hook: a hat that is in several places at once -----------------------------------
function sceneHook(ctx, t) {
  const A = 1 - prog(t, TS.count - 0.2, TS.count + 0.15); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const base = 610, amp = 235, sig = 120;
  for (const [dx, a, size, ph] of [[-330, 0.2, 86, 0.3], [330, 0.2, 86, 2.1], [-175, 0.42, 112, 4.0], [175, 0.42, 112, 1.2]])
    hat(ctx, CX + dx, base - amp * Math.exp(-0.5 * (dx / sig) ** 2) - 12, size, -0.1 + 0.05 * Math.sin(t * 2.2 + ph), a * (0.55 + 0.45 * Math.sin(t * 6.5 + ph)));
  packet(ctx, t, CX, base, 410, amp, 0, 1, 150);
  txt(ctx, 'Santa is a', CX, 770, { size: 104, weight: 800, ls: -3.4, align: 'center' });
  pop(ctx, 'quantum', 960, popAt(t, TS.quantum), { ...SERIF, size: 260, color: C.teal, glow: rgba(C.teal, 0.5), blur: 50 });
  pop(ctx, 'phenomenon.', 1085, popAt(t, TS.phen), { size: 116, weight: 800, ls: -4 });
  pop(ctx, 'I did the maths.', 1225, popAt(t, TS.did), { ...SERIF, size: 116, color: C.gold });
  ctx.restore();
}

// --- 2. the count: people -> children -> households expecting Santa -----------------------
const CAM_S = { asia: { lon: 104, lat: 21, s: 8.3 }, eur: { lon: 17, lat: 19, s: 8.3 }, am: { lon: -84, lat: 9, s: 6.9 }, atl: { lon: -32, lat: 10, s: 5.0 } };
function camCount(t) {
  const u1 = prog(t, TS.took + 0.5, TS.kids + 0.3, E.io2), u2 = prog(t, TS.kids + 0.5, TS.who + 1.3, E.io2), u3 = prog(t, TS.total - 0.25, TS.households + 0.5, E.io2);
  return camMix(camMix(camMix(CAM_S.asia, CAM_S.eur, u1), CAM_S.am, u2), CAM_S.atl, u3);
}
function sceneCount(ctx, t) {
  const A = prog(t, TS.count - 0.15, TS.count + 0.2) * (1 - prog(t, TS.night - 0.12, TS.night + 0.12)); if (A <= 0.003) return;
  const cam = camCount(t);
  drawMapBase(ctx, cam, { alpha: A, borders: 0.8 });
  const aPop = prog(t, TS.count - 0.05, TS.count + 1.1, E.io2) * (1 - prog(t, TS.un + 0.25, TS.kids + 0.45));
  const aBel = prog(t, TS.un + 0.25, TS.kids + 0.45) * (1 - 0.5 * prog(t, TS.who, TS.who + 0.8)) * (1 - prog(t, TS.total - 0.3, TS.total + 0.5));
  const aSan = prog(t, TS.who + 0.1, TS.who + 1.0, E.io2);
  drawLayer(ctx, cam, 'pop', A * aPop * 0.95);
  drawLayer(ctx, cam, 'believe', A * aBel * 0.85, 0.5);
  drawLayer(ctx, cam, 'santa', A * aSan, 0.9, aBel > 0.02 ? 'source-over' : 'lighter');
  drawMapFrame(ctx, A);

  ctx.save(); ctx.globalAlpha = A;
  const band = (a, b) => env(t, a, b, 0.22, 0.2);
  let a = band(TS.count - 0.1, TS.took - 0.05);
  pop(ctx, 'Why can’t he follow', 315, popAt(t, TS.count + 0.1) * a, { size: 78, weight: 800, ls: -2.6 });
  pop(ctx, 'Newtonian physics?', 440, popAt(t, TS.newton - 0.25) * a, { ...SERIF, size: 128, color: C.gold });
  a = band(TS.took, TS.un - 0.05);
  kicker(ctx, 'everyone on Earth, 1 km grid', 300, a);
  pop(ctx, (DATA.people / 1e9).toFixed(2) + ' billion', 430, popAt(t, TS.took + 0.3) * a, { size: 136, weight: 800, ls: -5, color: '#AFC1FF' });
  a = band(TS.un, TS.who - 0.05);
  kicker(ctx, 'children aged 3 to 8', 300, a);
  pop(ctx, Math.round(DATA.children / 1e6) + ' million', 430, popAt(t, TS.kids) * a, { size: 136, weight: 800, ls: -5, color: '#CDB4FF' });
  a = band(TS.who, TS.night + 0.2);
  if (a > 0.003) {
    const u = prog(t, TS.who + 0.35, TS.total + 0.75, E.io2), v = lerp(DATA.believing, DATA.total, u);
    kicker(ctx, u < 0.02 ? 'households with a child that age' : 'households expecting Santa', 300, a, u < 0.02 ? C.dim : C.gold);
    const kk = 1 + 0.07 * Math.sin(Math.PI * prog(t, TS.total + 0.75, TS.total + 1.1));
    ctx.save(); ctx.translate(CX, 430); ctx.scale(kk, kk);
    txt(ctx, (v >= 99.95e6 ? String(Math.round(v / 1e6)) : (v / 1e6).toFixed(1)) + ' million', 0, 0, { size: 136, weight: 800, ls: -5, align: 'center', color: mix('#CDB4FF', C.gold, clamp(u * 4)), alpha: a, glow: rgba(C.gold, 0.35 * u), blur: 40 });
    ctx.restore();
  }
  ctx.restore();
}

// --- a small cartoon Santa and what 24 million g makes of him ------------------------------------
const PAN = { ground: 1180, h: 98, w: 690 };
const SKIN = '#F4C9A4', FUR = '#FFF7EE', BOOT = '#141A33', SYRUP = '#C9791C';
// feet at (x, y), about 2.5 s tall. o: sx, sy (squash), wave (arm angle), look (-1 = up), gasp
function santa(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.sx ?? 1), s * (o.sy ?? 1));
  const arm = (side, ang) => {
    ctx.save(); ctx.translate(side * 0.6, -1.5); ctx.rotate(-side * ang);
    ctx.fillStyle = C.red; rr(ctx, -0.13, 0, 0.26, 0.62, 0.13); ctx.fill();
    ctx.fillStyle = FUR; rr(ctx, -0.16, 0.5, 0.32, 0.15, 0.06); ctx.fill();
    ctx.fillStyle = BOOT; ctx.beginPath(); ctx.arc(0, 0.75, 0.13, 0, 6.283); ctx.fill();
    ctx.restore();
  };
  ctx.fillStyle = BOOT; rr(ctx, -0.52, -0.2, 0.44, 0.2, 0.08); ctx.fill(); rr(ctx, 0.08, -0.2, 0.44, 0.2, 0.08); ctx.fill();
  ctx.fillStyle = C.red; ctx.fillRect(-0.4, -0.55, 0.3, 0.38); ctx.fillRect(0.1, -0.55, 0.3, 0.38);
  arm(-1, o.armL ?? 0.45); arm(1, o.wave ?? 0.45);
  const body = () => { ctx.beginPath(); ctx.ellipse(0, -1.08, 0.76, 0.72, 0, 0, 6.283); };
  ctx.fillStyle = C.red; body(); ctx.fill();
  ctx.save(); body(); ctx.clip();
  ctx.fillStyle = FUR; ctx.fillRect(-0.09, -1.9, 0.18, 1.6); ctx.fillRect(-0.9, -0.56, 1.8, 0.22);
  ctx.fillStyle = BOOT; ctx.fillRect(-0.9, -1.16, 1.8, 0.2);
  ctx.restore();
  ctx.fillStyle = C.gold; rr(ctx, -0.17, -1.22, 0.34, 0.32, 0.05); ctx.fill(); ctx.fillStyle = BOOT; ctx.fillRect(-0.08, -1.13, 0.16, 0.14);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, -2.0, 0.4, 0, 6.283); ctx.fill();
  ctx.fillStyle = FUR; ctx.beginPath(); ctx.moveTo(-0.43, -2.02); ctx.quadraticCurveTo(-0.52, -1.4, 0, -1.3); ctx.quadraticCurveTo(0.52, -1.4, 0.43, -2.02);
  ctx.quadraticCurveTo(0.2, -1.84, 0, -1.86); ctx.quadraticCurveTo(-0.2, -1.84, -0.43, -2.02); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-0.13, -1.87, 0.15, 0.07, -0.3, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.13, -1.87, 0.15, 0.07, 0.3, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#E89A8A'; ctx.beginPath(); ctx.arc(0, -1.95, 0.07, 0, 6.283); ctx.fill();
  if (o.gasp) { ctx.fillStyle = '#5A2030'; ctx.beginPath(); ctx.ellipse(0, -1.72, 0.08, 0.1, 0, 0, 6.283); ctx.fill(); }
  const ey = -2.08 + (o.look ?? 0) * 0.05, er = o.gasp ? 0.065 : 0.045;
  ctx.fillStyle = BOOT; ctx.beginPath(); ctx.arc(-0.15, ey, er, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(0.15, ey, er, 0, 6.283); ctx.fill();
  hat(ctx, 0.02, -2.3, 0.98, -0.1);
  ctx.restore();
}
function star(ctx, x, y, r, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.gold; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * 0.45 : r, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(x + rr_ * Math.cos(an), y + rr_ * Math.sin(an)); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function drawPancake(ctx, t, tau, alpha) {
  const G = PAN.ground, x = CX;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.strokeStyle = rgba(C.dim, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, G); ctx.lineTo(930, G); ctx.stroke();
  if (tau < 0) {
    // standing: cheerful, then he looks up
    const inn = prog(t, TS.pan - 0.05, TS.pan + 0.3, E.outBack), worried = t > TS.hes - 0.05;
    const sq = prog(t, TS.splat - 0.07, TS.splat, E.in2);                       // the last instant
    const bob = worried ? 0 : Math.abs(Math.sin((t - TS.pan) * 7)) * 14;
    santa(ctx, x, G - bob * (1 - sq), 196 * inn, { sx: 1 + 1.5 * sq, sy: 1 - 0.84 * sq, wave: worried ? 2.75 : 2.3 + 0.45 * Math.sin(t * 13), armL: worried ? 2.75 : 0.45, look: worried ? -1 : 0, gasp: worried });
    if (worried) {                             // a shadow gathers
      ctx.fillStyle = rgba('#000000', 0.35 * prog(t, TS.hes, TS.splat)); ctx.beginPath(); ctx.ellipse(x, G + 6, 250 * prog(t, TS.hes, TS.splat), 16, 0, 0, 6.283); ctx.fill();
    }
    ctx.restore(); return;
  }
  // flat: a slab that wobbles like jelly, with everything that belongs on a pancake
  const wob = 1 + 0.16 * Math.exp(-7 * tau) * Math.cos(26 * tau), w = PAN.w * wob, h = PAN.h / wob;
  ctx.fillStyle = BOOT; rr(ctx, x + w / 2 - 14, G - h * 0.98, 78, h * 0.44, 12); ctx.fill(); rr(ctx, x + w / 2 - 14, G - h * 0.46, 78, h * 0.44, 12); ctx.fill();
  const slab = () => rr(ctx, x - w / 2, G - h, w, h, h * 0.46);
  ctx.fillStyle = C.red; slab(); ctx.fill();
  ctx.save(); slab(); ctx.clip();
  ctx.fillStyle = FUR; ctx.fillRect(x - w / 2, G - h * 0.24, w, h * 0.24);
  ctx.fillStyle = BOOT; ctx.fillRect(x + 60, G - h, 64, h);
  // syrup creeps over the top and down the front
  const sy = prog(tau, 0.85, 1.35, E.out2);
  if (sy > 0) {
    ctx.fillStyle = SYRUP; ctx.fillRect(x - 250, G - h, 290 * sy + 40, h * 0.3);
    [[-205, 0.95], [-110, 0.62], [-30, 0.8]].forEach(([dx, len], i) => { const d = prog(tau, 0.95 + i * 0.1, 1.45 + i * 0.1, E.out2); rr(ctx, x + dx - 16, G - h, 32, h * (0.3 + len * 0.62 * d), 16); ctx.fill(); });
  }
  ctx.restore();
  ctx.fillStyle = C.gold; rr(ctx, x + 70, G - h * 0.78, 44, h * 0.56, 6); ctx.fill(); ctx.fillStyle = BOOT; ctx.fillRect(x + 81, G - h * 0.62, 22, h * 0.24);       // buckle
  for (let k = 0; k < 5; k++) dot(ctx, x - w / 2 + 16 + k * 26, G - h * 0.5 + (k % 2 ? 12 : -10), 26, FUR, 1);                                   // beard
  // butter: drops, bounces, sits
  const bu = prog(tau, 0.7, 0.9, E.in2);
  if (tau > 0.7) { const bb = tau > 0.9 ? 16 * Math.exp(-8 * (tau - 0.9)) * Math.abs(Math.sin(18 * (tau - 0.9))) : 0, by = lerp(G - 700, G - h - 2, bu) - bb;
    ctx.fillStyle = '#FFE27A'; rr(ctx, x - 150, by - 34, 84, 34, 8); ctx.fill(); ctx.fillStyle = '#FFF3BD'; rr(ctx, x - 144, by - 30, 50, 9, 4); ctx.fill(); }
  // the hat drifts down last and lands jauntily
  const hu = prog(tau, 0.4, 0.75, E.in2);
  if (tau > 0.4) hat(ctx, x - w / 2 + 70, lerp(G - 640, G - h + 4, hu), 132, lerp(2.2, -0.42, hu) + (tau > 0.75 ? 0.12 * Math.exp(-7 * (tau - 0.75)) * Math.sin(24 * (tau - 0.75)) : 0), 1);
  // eyes stay stubbornly three-dimensional, and dizzy
  const eu = prog(tau, 0.32, 0.6, E.outBack);
  if (eu > 0.01) [[190, 1], [276, -1]].forEach(([dx, dir]) => {
    const ex = x + dx, ey = G - h - 26 * eu, an = dir * t * 9;
    ctx.fillStyle = FUR; ctx.strokeStyle = BOOT; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, 36 * eu, 0, 6.283); ctx.fill(); ctx.stroke();
    dot(ctx, ex + 13 * Math.cos(an) * eu, ey + 13 * Math.sin(an) * eu, 15 * eu, BOOT, 1);
  });
  for (let k = 0; k < 3; k++) { const an = t * 5 + k * 2.094; star(ctx, x + 233 + 86 * Math.cos(an), G - h - 108 + 22 * Math.sin(an), 15, prog(tau, 0.55, 0.8) * (0.55 + 0.45 * Math.sin(an))); }
  // impact: dust and lines, briefly
  const im = prog(tau, 0, 0.38);
  if (im < 1) {
    ctx.strokeStyle = rgba('#FFFFFF', 0.9 * (1 - im)); ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
      const an = (-0.1 - k * 0.2) * Math.PI / 2 * 0.9, r0 = w / 2 + 20 + 90 * im, r1 = r0 + 46;
      ctx.beginPath(); ctx.moveTo(x + side * r0 * Math.cos(an), G - 20 + r0 * 0.5 * Math.sin(an)); ctx.lineTo(x + side * r1 * Math.cos(an), G - 20 + r1 * 0.5 * Math.sin(an)); ctx.stroke();
      dot(ctx, x + side * (w / 2 + 30 + 120 * im + k * 12), G - 14 - k * 9 * im, 22 * (1 - im) + 6, '#C9D2F5', 0.5 * (1 - im));
    }
  }
  kicker(ctx, 'serves ' + (DATA.total / 1e6).toFixed(1) + ' million', G + 66, prog(tau, 0.95, 1.2));
  ctx.restore();
}

// --- 3. the particle: the night, the time per house, the g-force, the pancake ----------------
function sceneParticle(ctx, t) {
  const A = prog(t, TS.night - 0.1, TS.night + 0.15) * (1 - prog(t, TS.rule - 0.15, TS.rule + 0.1)); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const aP = prog(t, TS.pan - 0.12, TS.pan + 0.1), tau = t - TS.splat;      // tau: seconds since the splat
  const aN = 1 - prog(t, TS.bars - 0.15, TS.bars + 0.05), aG = prog(t, TS.bars - 0.03, TS.bars + 0.2);
  if (aN > 0.003) {
    ctx.save(); ctx.globalAlpha = A * aN;
    pop(ctx, Math.round(PHYS.particle.hours_available) + ' hours', 470, popAt(t, TS.night + 0.1), { size: 190, weight: 800, ls: -7 });
    pop(ctx, 'of night', 570, popAt(t, TS.ofNight), { ...SERIF, size: 92, color: C.dim });
    const bu = prog(t, TS.night + 0.2, TS.ofNight + 0.5, E.io2), bA = prog(t, TS.night + 0.1, TS.night + 0.35);
    rr(ctx, 140, 632, 800, 16, 8); ctx.fillStyle = rgba('#27335F', 0.9 * bA); ctx.fill();
    if (bu > 0.003) { const gr = ctx.createLinearGradient(140, 0, 940, 0); gr.addColorStop(0, '#3C52C8'); gr.addColorStop(1, '#AFC1FF'); rr(ctx, 140, 632, 800 * bu, 16, 8); ctx.fillStyle = gr; ctx.fill(); }
    txt(ctx, '10 pm, Kiritimati', 140, 690, { family: F.mono, size: 30, weight: 500, color: C.dim, alpha: bA });
    txt(ctx, '6 am, Samoa', 940, 690, { family: F.mono, size: 30, weight: 500, color: C.dim, align: 'right', alpha: prog(t, TS.ofNight + 0.2, TS.ofNight + 0.5) });
    kicker(ctx, '÷ ' + (DATA.total / 1e6).toFixed(1) + ' million houses', 768, prog(t, TS.thats - 0.1, TS.thats + 0.2));
    pop(ctx, PHYS.particle.average_time_per_household_ms.toFixed(1) + ' ms', 940, popAt(t, TS.ms), { size: 200, weight: 800, ls: -8, color: C.gold, glow: rgba(C.gold, 0.4), blur: 40 });
    pop(ctx, 'per house', 1036, popAt(t, TS.aHouse), { ...SERIF, size: 88, color: C.dim });
    // a street: he is past it before you have finished blinking
    const sA = prog(t, TS.thats, TS.thats + 0.3), cyc = t > TS.ms ? ((t - TS.ms) / 0.5) % 1 : -1, hx = lerp(-80, 1160, cyc);
    for (let i = 0; i < 8; i++) house(ctx, 132 + i * 116.5, 1240, 86, sA, { lit: cyc >= 0 && 132 + i * 116.5 < hx ? 0.95 : 0.16 });
    if (cyc >= 0) {
      const gr = ctx.createLinearGradient(hx - 340, 0, hx, 0); gr.addColorStop(0, rgba(C.red, 0)); gr.addColorStop(1, rgba(C.red, 0.95));
      ctx.strokeStyle = gr; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx - 340, 1118); ctx.lineTo(hx, 1118); ctx.stroke();
      glow(ctx, hx, 1118, 40, C.red, 0.8);
    }
    ctx.restore();
  }
  if (aG > 0.003) {
    ctx.save(); ctx.globalAlpha = A * aG;
    if (tau > 0 && tau < 0.5) ctx.translate(16 * Math.exp(-9 * tau) * Math.sin(70 * tau), 12 * Math.exp(-9 * tau) * Math.cos(57 * tau));     // the frame shakes
    kicker(ctx, 'at least, on the perfect route', 290, 1 - aP);
    kicker(ctx, 'Newtonian Santa', 290, aP, C.red);
    const cu = prog(t, TS.g24 - 0.25, TS.gG + 0.25, E.out3), base = 1235, full = 640;
    const kk = 1 + 0.08 * Math.sin(Math.PI * prog(t, TS.gG + 0.2, TS.gG + 0.55));
    const o = fitted(ctx, fmt(G24) + ' g', 880, { size: 150, weight: 800, ls: -6 });
    // the number: counts up, and later comes down on him like a weight
    const yNum = lerp(lerp(430, PAN.ground - PAN.h + 2, prog(t, TS.splat - 0.17, TS.splat, E.in3)), 430, prog(tau, 0.3, 0.8, E.io3));
    ctx.save(); ctx.translate(CX, yNum); ctx.scale(kk, kk * (tau > 0 && tau < 0.3 ? 1 - 0.18 * Math.exp(-12 * tau) : 1));
    txt(ctx, fmt(Math.round(G24 * cu / 1e5) * 1e5) + ' g', 0, 0, { ...o, align: 'center', color: C.red, glow: rgba(C.red, 0.5), blur: 44, alpha: prog(t, TS.g24 - 0.3, TS.g24 - 0.1) });
    ctx.restore();
    if (aP > 0.003) drawPancake(ctx, t, tau, A * aG * aP);
    ctx.globalAlpha = A * aG * (1 - aP);
    // bars on one linear scale: the bullet's is 1/266 of Santa's
    ctx.strokeStyle = rgba(C.dim, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, base); ctx.lineTo(930, base); ctx.stroke();
    const hS = full * cu, sx = 610, sw = 270;
    if (hS > 1) {
      const gr = ctx.createLinearGradient(0, base - hS, 0, base); gr.addColorStop(0, C.red); gr.addColorStop(1, rgba(C.red, 0.35));
      ctx.save(); ctx.shadowColor = rgba(C.red, 0.6); ctx.shadowBlur = 40; ctx.fillStyle = gr; rr(ctx, sx, base - hS, sw, hS, [14, 14, 0, 0]); ctx.fill(); ctx.restore();
      hat(ctx, sx + sw / 2 - 8, base - hS - 8, 120, -0.08, prog(t, TS.g24 - 0.25, TS.g24));
    }
    txt(ctx, 'Santa', sx + sw / 2, base + 46, { family: F.mono, size: 32, weight: 600, color: C.red, align: 'center' });
    const bA = prog(t, TS.bullet - 0.1, TS.bullet + 0.2), bx = 200, bw = 270;
    const hB = full * 90000 / PHYS.particle.min_peak_acceleration_g;
    ctx.fillStyle = rgba(C.gold, bA); ctx.fillRect(bx, base - Math.max(3, hB), bw, Math.max(3, hB));
    txt(ctx, 'rifle bullet', bx + bw / 2, base + 46, { family: F.mono, size: 32, weight: 600, color: C.gold, align: 'center', alpha: bA });
    const nA = popAt(t, TS.ninety);
    pop(ctx, '90,000 g', base - 150, nA, { x: bx + bw / 2, size: 76, weight: 800, ls: -2.5, color: C.gold });
    arrow(ctx, bx + bw / 2, base - 120, bx + bw / 2, base - 16, C.gold, 5, nA);
    txt(ctx, 'that sliver', bx + bw / 2 + 22, base - 62, { family: F.mono, size: 30, weight: 500, color: C.dim, alpha: prog(t, TS.ninety + 0.25, TS.ninety + 0.5) });
    ctx.restore();
  }
  ctx.restore();
}

// --- 4. the rule: no record of the order, so every order ---------------------------------
const FIELD = (() => {
  const r = rng(64), pts = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) pts.push([172 + i * 245 + (r() - 0.5) * 70, 730 + j * 168 + (r() - 0.5) * 44]);
  const tours = Array.from({ length: 34 }, () => {
    const idx = pts.map((_, k) => k);
    for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    const p = idx.slice(0, 9).map(k => [pts[k][0] + (r() - 0.5) * 30, pts[k][1] - 50 + (r() - 0.5) * 30]);
    let len = 0; for (let k = 1; k < p.length; k++) len += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
    return { p, len: len * 1.1 };
  });
  return { pts, tours };
})();
function sceneRule(ctx, t) {
  const A = prog(t, TS.rule - 0.1, TS.rule + 0.15) * (1 - prog(t, TS.wave - 0.15, TS.wave + 0.1)); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  // "quantum mechanics has a rule"
  const a1 = env(t, TS.rule - 0.1, TS.iff + 0.05, 0.2, 0.25);
  pop(ctx, 'Quantum mechanics', 720, popAt(t, TS.rule + 0.1) * a1, { size: 96, weight: 800, ls: -3.4 });
  pop(ctx, 'has a rule.', 880, popAt(t, TS.hasRule) * a1, { ...SERIF, size: 170, color: C.teal, glow: rgba(C.teal, 0.45), blur: 40 });

  // two houses, two histories, and nothing that could tell them apart
  const a2 = env(t, TS.iff, TS.he2 + 0.1, 0.3, 0.25);
  if (a2 > 0.003) {
    ctx.save(); ctx.globalAlpha = A * a2;
    const nA = prog(t, TS.nothing - 0.1, TS.nothing + 0.25);
    eye(ctx, CX, 330, 78, 0, nA, C.dim);
    kicker(ctx, 'nothing records the order', 440, nA);
    const L = [270, 870], R = [810, 870], s = 170;
    house(ctx, L[0], L[1], s, 1); house(ctx, R[0], R[1], s, 1);
    txt(ctx, 'your house', L[0], L[1] + 52, { family: F.mono, size: 34, weight: 600, color: C.dim, align: 'center' });
    txt(ctx, 'your friend’s', R[0], R[1] + 52, { family: F.mono, size: 34, weight: 600, color: C.dim, align: 'center' });
    // which one is lit depends on the word being spoken: "one order", "or the other", then both
    const dimmed = (from, to) => 1 - 0.78 * prog(t, from - 0.1, from + 0.1) * (1 - prog(t, to - 0.1, to + 0.1));
    const eG = dimmed(TS.other, TS.other + 0.5), dimT = dimmed(TS.one, TS.other);
    const uG = prog(t, TS.which - 0.05, TS.which + 0.55, E.io2), uT = prog(t, TS.came + 0.1, TS.came + 0.7, E.io2);
    arc(ctx, [L[0], 655], [CX, 470], [R[0], 655], uG, C.gold, eG);
    arc(ctx, [R[0], 965], [CX, 1160], [L[0], 965], uT, C.teal, dimT);
    chip(ctx, 'you first', CX, 520, uG * eG, { color: C.gold, size: 34, align: 'center' });
    chip(ctx, 'your friend first', CX, 1112, uT * dimT, { color: C.teal, size: 34, align: 'center' });
    ctx.restore();
  }

  // every order at once
  const a3 = prog(t, TS.he2 + 0.05, TS.he2 + 0.35);
  if (a3 > 0.003) {
    ctx.save(); ctx.globalAlpha = A * a3;
    pop(ctx, 'every order', 340, popAt(t, TS.every), { size: 122, weight: 800, ls: -4.4 });
    pop(ctx, 'at once.', 470, popAt(t, TS.atOnce), { ...SERIF, size: 150, color: C.teal, glow: rgba(C.teal, 0.45), blur: 40 });
    kicker(ctx, 'number of orders: ' + Math.round(PHYS.wave.delivery_orders_digits / 1e6) + ' million digits long', 560, prog(t, TS.atOnce + 0.25, TS.atOnce + 0.6));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    FIELD.tours.forEach((tour, k) => {
      const u = prog(t, TS.he2 + 0.15 + k * 0.022, TS.he2 + 0.6 + k * 0.022, E.out2); if (u <= 0) return;
      ctx.strokeStyle = rgba(k % 5 === 0 ? C.gold : C.teal, 0.3 * A * a3);
      ctx.setLineDash([tour.len * u, tour.len * 2]);
      ctx.beginPath(); ctx.moveTo(tour.p[0][0], tour.p[0][1]);
      for (let i = 1; i < tour.p.length - 1; i++) ctx.quadraticCurveTo(tour.p[i][0], tour.p[i][1], (tour.p[i][0] + tour.p[i + 1][0]) / 2, (tour.p[i][1] + tour.p[i + 1][1]) / 2);
      ctx.stroke();
    });
    ctx.restore();
    FIELD.pts.forEach(([x, y], i) => house(ctx, x, y, 84, prog(t, TS.he2 + 0.05 + i * 0.02, TS.he2 + 0.3 + i * 0.02), { lit: 0.9 }));
    ctx.restore();
  }
  ctx.restore();
}

// --- 5. the wave on the real map -----------------------------------------------------------
function sceneWave(ctx, t) {
  const A = prog(t, TS.wave - 0.12, TS.wave + 0.15) * (1 - prog(t, TS.catch_ - 0.15, TS.catch_ + 0.1)); if (A <= 0.003) return;
  const cam = CAM_S.atl, T = lerp(16, 24, prog(t, TS.wave - 0.2, TS.catch_ + 0.1));
  drawMapBase(ctx, cam, { alpha: A, borders: 0.5 });
  drawLayer(ctx, cam, 'santa', A * 0.3, 0.3);
  ZONES.forEach((z, i) => drawZone(ctx, cam, i, A * Math.min(1, 2.2 * nightW(z.off, T))));
  // where the probability is centred, and where it has been
  ctx.save(); ctx.globalAlpha = A; mapClip(ctx);
  ctx.beginPath(); let first = true;
  for (let k = 50; k >= 0; k--) {
    const c = centroid(T - k * 0.14); if (!c) continue;
    const x = mx(cam, c[1]), y = my(cam, c[0]);
    first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
  const c = centroid(T);
  if (c) {
    const x = mx(cam, c[1]), y = my(cam, c[0]);
    glow(ctx, x, y, 56, '#FFFFFF', 0.6); dot(ctx, x, y, 11, '#FFFFFF', 1);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 24 + 3 * Math.sin(t * 5), 0, 6.283); ctx.stroke();
    txt(ctx, 'his average position', x + 40, y - 30, { family: F.mono, size: 28, weight: 600, color: '#FFFFFF', alpha: prog(t, TS.barely - 0.2, TS.barely + 0.1), glow: 'rgba(3,6,18,0.95)', blur: 10 });
  }
  ctx.restore();
  drawMapFrame(ctx, A);

  ctx.save(); ctx.globalAlpha = A;
  const a1 = 1 - prog(t, TS.barely - 0.25, TS.barely - 0.05), a2 = prog(t, TS.barely - 0.1, TS.barely + 0.15);
  pop(ctx, 'He’s a wave.', 410, popAt(t, TS.wave + 0.2) * a1, { ...SERIF, size: 190, color: C.teal, glow: rgba(C.teal, 0.5), blur: 44 });
  if (a2 > 0.003) {
    const s = fmt(G24) + ' g', o = { size: 62, weight: 700, ls: -2 }, w = mw(ctx, s, o);
    txt(ctx, s, CX, 300, { ...o, color: C.red, align: 'center', alpha: a2 * 0.9 });
    ctx.strokeStyle = rgba(C.red, a2); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(CX - w / 2 - 14, 280); ctx.lineTo(CX - w / 2 - 14 + (w + 28) * prog(t, TS.barely, TS.barely + 0.3, E.out3), 280); ctx.stroke();
    pop(ctx, GWAVE + ' g', 450, popAt(t, TS.barely + 0.1), { size: 170, weight: 800, ls: -6, color: C.teal, glow: rgba(C.teal, 0.5), blur: 44 });
  }
  ctx.restore();
}

// --- 6. the catch: air ---------------------------------------------------------------------
const AIR = (() => { const r = rng(28); return Array.from({ length: 60 }, () => ({ x: r() * W, y: 520 + r() * 520, vx: (r() - 0.5) * 900, vy: (r() - 0.5) * 500, s: 3 + r() * 4 })); })();
const ZEROS = ['0.000 000 000 000 000', '000 000 000 000 2 s'];
function sceneCatch(ctx, t) {
  const A = prog(t, TS.catch_ - 0.12, TS.catch_ + 0.15) * (1 - prog(t, TS.isolated - 0.15, TS.isolated + 0.1)); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  pop(ctx, 'The catch:', 380, popAt(t, TS.catch_ + 0.1), { size: 136, weight: 800, ls: -5 });
  const aA = prog(t, TS.air - 0.15, TS.air + 0.25);
  pop(ctx, 'air', 480, popAt(t, TS.air + 0.1), { ...SERIF, size: 100, color: '#AFC1FF' });
  const col = prog(t, TS.lasts - 0.05, TS.lasts + 0.3, E.in2), gone = prog(t, TS.lasts + 0.3, TS.lasts + 0.55);
  packet(ctx, t, CX, 960, 420, 330, col, 1 - gone, 120);
  if (gone > 0 && gone < 1) glow(ctx, CX, 640, 60 + 260 * gone, '#FFFFFF', 0.7 * (1 - gone));
  if (gone > 0) { const fall = prog(t, TS.lasts + 0.3, TS.lasts + 0.75, E.in2); hat(ctx, CX, lerp(590, 958, fall), 70, lerp(-0.1, 1.2, fall), 1); }
  for (const m of AIR) {                        // molecules: every one of them a witness
    const x = ((m.x + m.vx * t) % W + W) % W, y = 520 + (((m.y - 520 + m.vy * t) % 520) + 520) % 520;
    dot(ctx, x, y, m.s, '#AFC1FF', 0.75 * aA);
  }
  // 2 x 10^-28 seconds, written out
  const total = ZEROS[0].length + ZEROS[1].length, n = Math.floor(total * prog(t, TS.ten - 0.3, TS.t28 + 0.4));
  const o = { family: F.mono, size: 62, weight: 600 }, x0 = CX - mw(ctx, ZEROS[0], o) / 2;
  ZEROS.forEach((line, i) => {
    const shown = clamp(n - (i ? ZEROS[0].length : 0), 0, line.length); if (!shown) return;
    const s = line.slice(0, shown), cut = i === 1 ? line.indexOf('2') : -1;
    if (cut >= 0 && shown > cut) {
      const w = mw(ctx, line.slice(0, cut), o);
      txt(ctx, line.slice(0, cut), x0, 1090 + i * 86, o);
      txt(ctx, s.slice(cut), x0 + w, 1090 + i * 86, { ...o, weight: 700, color: C.red, glow: rgba(C.red, 0.6), blur: 24 });
    } else txt(ctx, s, x0, 1090 + i * 86, o);
  });
  kicker(ctx, 'before the air has noticed him', 1250, prog(t, TS.seconds, TS.seconds + 0.3));
  ctx.restore();
}

// --- 7. the best-isolated thing in the universe --------------------------------------------
function sceneIsolated(ctx, t) {
  const A = prog(t, TS.isolated - 0.12, TS.isolated + 0.15) * (1 - prog(t, TS.outro - 0.2, TS.outro + 0.05)); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  pop(ctx, 'He’d have to be the', 300, popAt(t, TS.isolated + 0.15), { size: 66, weight: 700, ls: -2 });
  pop(ctx, 'best-isolated thing', 420, popAt(t, TS.best), { ...SERIF, size: 128, color: C.teal, glow: rgba(C.teal, 0.4), blur: 36 });
  pop(ctx, 'in the universe', 508, popAt(t, TS.inThe), { size: 66, weight: 700, ls: -2 });
  const bub = env(t, TS.isolated + 0.1, TS.never[0] - 0.05, 0.4, 0.3);
  if (bub > 0.003) {
    const bx = CX, by = 880, br = 250;
    ctx.save(); ctx.globalAlpha = A * bub;
    for (const m of AIR) {                      // the air keeps its distance
      const x = ((m.x + m.vx * t * 0.6) % W + W) % W, y = 560 + (((m.y - 520 + m.vy * t * 0.6) % 660) + 660) % 660;
      const d = Math.hypot(x - bx, y - by); if (d < br + 14) continue;
      dot(ctx, x, y, m.s, '#AFC1FF', 0.7 * clamp((d - br - 14) / 60));
    }
    const gr = ctx.createRadialGradient(bx, by, br * 0.2, bx, by, br); gr.addColorStop(0, rgba(C.teal, 0.02)); gr.addColorStop(1, rgba(C.teal, 0.12));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fill();
    ctx.save(); ctx.shadowColor = rgba(C.teal, 0.8); ctx.shadowBlur = 24; ctx.strokeStyle = rgba(C.teal, 0.9); ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.stroke(); ctx.restore();
    packet(ctx, t, bx, by + 90, 190, 170, 0, 1, 76);
    ctx.restore();
  }
  ['Never seen.', 'Never touched.', 'Never photographed.'].forEach((s, i) =>
    pop(ctx, s, 700 + i * 132, popAt(t, TS.never[i]), { size: 84, weight: 800, ls: -3 }));
  pop(ctx, 'Which, to be fair,', 1140, popAt(t, TS.punch), { ...SERIF, size: 84 });
  pop(ctx, 'does fit the evidence.', 1238, popAt(t, TS.does), { ...SERIF, size: 104, color: C.gold, glow: rgba(C.gold, 0.35), blur: 30 });
  ctx.restore();
}

// --- 8. end card -----------------------------------------------------------------------------
function sceneOutro(ctx, t) {
  const A = prog(t, TS.outro - 0.05, TS.outro + 0.3, E.out3); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  packet(ctx, t, CX, 620, 340, 180, 0, 1, 110);
  txt(ctx, 'Quantum', CX, 850, { family: F.serif, italic: true, weight: 400, size: 230, color: C.teal, align: 'center', glow: rgba(C.teal, 0.45), blur: 44 });
  txt(ctx, 'Santa', CX, 1020, { size: 200, weight: 800, ls: -7, align: 'center' });
  pop(ctx, 'Merry Christmas.', 1190, popAt(t, TS.merry), { size: 100, weight: 800, ls: -3.6 });
  const u = prog(t, TS.merryEnd + 0.25, TS.merryEnd + 0.65, E.out3), url = 'github.com/solresol/quantum-santa', o = { family: F.mono, size: 36, weight: 600 }, uw = mw(ctx, url, o);
  rr(ctx, CX - uw / 2 - 30, 1272, uw + 60, 70, 35); ctx.fillStyle = rgba('#0B1230', 0.9 * u); ctx.fill(); ctx.strokeStyle = rgba(C.gold, 0.8 * u); ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, url, CX, 1320, { ...o, color: C.gold, align: 'center', alpha: u });
  ctx.restore();
}

window.SCENES_S = [sceneGlobe, sceneHook, sceneCount, sceneParticle, sceneRule, sceneWave, sceneCatch, sceneIsolated, sceneOutro];
