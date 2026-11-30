'use strict';
// ---------------------------------------------------------------------------
// Act E: the catch (decoherence), how far Santa is from the record, the end.
// ---------------------------------------------------------------------------

const TE = {
  catch_: SEG.catch.s, hurry: SEG.hurry.s, record: SEG.record.s, isolated: SEG.isolated.s, outro: SEG.outro.s,
  paper: wt('hurry', 'paper'), e71: wt('hurry', 'ten'), practice: wt('hurry', 'practice'), light: wt('hurry', 'light'), proton: wt('hurry', 'proton'),
  stay: wt('catch', 'To'), air: wt('catch', 'air'), six: wt('catch', 'six'), each: wt('catch', 'Each'), his: wt('catch', 'His'), last: wt('catch', 'last'), ten: wt('catch', 'ten'),
  heaviest: wt('record', 'heaviest'), sodium: wt('record', 'sodium'), santa: wt('record', 'Santa'), three: wt('record', 'three'),
  best: wt('isolated', 'best-isolated'), seen: wt('isolated', 'Never', 0), touched: wt('isolated', 'Never', 1), photo: wt('isolated', 'Never', 2), which: wt('isolated', 'Which'), fit: wt('isolated', 'does'),
  metaphor: wt('outro', 'metaphor'), numbers: wt('outro', 'numbers'), github: wt('outro', 'GitHub'), merry: wt('outro', 'Merry'), dont: wt('outro', "Don't"), look: wt('outro', 'look'),
};
const DEC = PHYS.decoherence;

// a probability cloud in a Santa hat; collapse 0 = spread out, 1 = one place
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
  ctx.save(); ctx.shadowColor = rgba(C.teal, 0.9); ctx.shadowBlur = 22; ctx.strokeStyle = C.teal; ctx.lineWidth = 3.5; ctx.stroke(); ctx.restore();
  let px = cx, pv = 0; for (let x = cx - 40; x <= cx + 40; x += 2) { const v = f(x); if (v > pv) { pv = v; px = x; } }
  hat(ctx, px, base - pv - 10, lerp(hatSize, hatSize * 0.56, collapse), -0.1 + 0.03 * Math.sin(t * 2.2));
  ctx.restore();
}

// --- air molecules as witnesses --------------------------------------------------------------------
const AIR = (() => { const r = rng(808); return Array.from({ length: 110 }, () => ({ th: r() * 6.283, hit: 120 + r() * 210, ph: r(), sp: 0.5 + r() * 0.5, turn: (r() - 0.5) * 2.2 })); })();
function sceneCatch(ctx, t) {
  const A = env(t, TE.catch_ - 0.05, TE.hurry - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const cx = 960, cy = 640, collapse = prog(t, TE.last - 0.2, TE.last + 0.25, E.io3);
  const air = prog(t, TE.air - 0.3, TE.six + 0.6), eyes = prog(t, TE.each - 0.2, TE.each + 0.3);
  if (t < TE.stay - 0.1) {
    statement(ctx, t, 'catch', 0, [{ t: 'There\u2019s ' }, { t: 'one ' }, { t: 'catch.', color: C.gold }], W / 2, 420, { size: 132, weight: 800, ls: -4.5, alpha: 1 - prog(t, TE.stay - 0.5, TE.stay - 0.15) });
  }
  const pk = prog(t, TE.stay - 0.2, TE.stay + 0.4, E.out3);
  packet(ctx, t, cx, 860, 560, 300, collapse, pk);
  // molecules fly in, bounce off, and carry away where he was
  if (air > 0) for (const m of AIR) {
    const u = (t * m.sp * 0.55 + m.ph) % 1, R0 = 1150;
    let d, th = m.th, bounced = u > 0.5;
    if (!bounced) d = lerp(R0, m.hit, u / 0.5); else { d = lerp(m.hit, R0, (u - 0.5) / 0.5); th = m.th + m.turn * Math.min(1, (u - 0.5) * 6); }
    const x = cx + Math.cos(th) * d, y = cy + Math.sin(th) * d * 0.62;
    if (y > 930 || y < 150) continue;
    dot(ctx, x, y, 3.2, bounced ? mix('#AFC1FF', C.gold, eyes) : '#AFC1FF', 0.85 * air);
    if (bounced) {
      const age = (u - 0.5) / 0.5;
      if (age < 0.16) glow(ctx, cx + Math.cos(m.th) * m.hit, cy + Math.sin(m.th) * m.hit * 0.62, 26, '#FFFFFF', 0.7 * air * (1 - age / 0.16));
      if (eyes > 0 && age < 0.75) eye(ctx, x, y - 16, 13, 1, eyes * air * (1 - age / 0.75) * 0.95, C.gold);
    }
  }
  // readouts
  headline(ctx, t, TE.stay - 0.1, TE.air - 0.2, [{ t: 'To stay a wave, ' }, { t: 'nothing', ...SERIF, size: 78, color: C.teal }, { t: ' can observe him' }], { size: 60 });
  headline(ctx, t, TE.air - 0.15, TE.each - 0.2, [{ t: 'In air: ' }, { t: '6 \u00D7 10\u00B2\u2077', color: C.gold, weight: 800 }, { t: ' molecules hit him every second' }], { size: 60 });
  headline(ctx, t, TE.each - 0.15, TE.his - 0.2, [{ t: 'Each one is a ' }, { t: 'tiny witness', ...SERIF, size: 78, color: C.gold }], { size: 60 });
  headline(ctx, t, TE.his - 0.15, TE.hurry - 0.1, [{ t: 'His superposition lasts about ' }, { t: '2 \u00D7 10\u207B\u00B2\u2078 seconds', color: C.red, weight: 800, a: prog(t, TE.ten - 0.3, TE.ten + 0.1) }], { size: 60 });
  txt(ctx, 'six thousand trillion trillion', HEAD.x + 2, HEAD.y + 54, { family: F.mono, size: 26, weight: 500, color: C.dim, alpha: env(t, TE.six + 0.5, TE.each - 0.2, 0.3, 0.3) });
  ctx.restore();
}

// --- could he just hurry? ---------------------------------------------------------------------------
const HUR = PHYS.hurry;
function sceneHurry(ctx, t) {
  const A = env(t, TE.hurry - 0.05, TE.record - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  headline(ctx, t, TE.hurry, TE.record - 0.1, [{ t: 'Could he finish ' }, { t: 'New York\u2019s time zone', color: C.gold }, { t: ' before that?' }], { size: 56 });
  txt(ctx, `${(HUR.households / 1e6).toFixed(1)} million households (${tzName(HUR.zone_utc_offset)}) in 2 \u00D7 10\u207B\u00B2\u2078 seconds`, HEAD.x + 2, HEAD.y + 56, { family: F.mono, size: 26, weight: 500, color: C.dim, alpha: prog(t, TE.hurry + 0.4, TE.hurry + 0.9) });
  // on paper
  const pA = prog(t, TE.paper - 0.2, TE.paper + 0.2, E.out3), nA = prog(t, TE.e71 - 0.1, TE.e71 + 0.3, E.out3);
  txt(ctx, 'ON PAPER (NEWTON)', 180, 350, { family: F.mono, size: 30, weight: 600, ls: 5, color: C.red, alpha: pA });
  rich(ctx, [{ t: '10', size: 250, weight: 800, ls: -8 }, { t: String(Math.round(HUR.newtonian_acceleration_log10_g)), size: 130, weight: 800, ls: -4, dy: -112 }, { t: ' g', size: 250, weight: 800, ls: -8 }], 170, 600 + (1 - nA) * 24, { color: C.red, alpha: nA, glow: rgba(C.red, 0.45), blur: 50 });
  rich(ctx, [{ t: 'and ' }, { t: '10\u00B2\u00B9', color: C.ink, weight: 700 }, { t: ' times the speed of light' }], 184, 676, { family: F.mono, size: 30, weight: 500, color: C.dim, alpha: prog(t, TE.e71 + 0.8, TE.e71 + 1.3) });
  // in practice
  const lA = prog(t, TE.practice - 0.2, TE.practice + 0.2, E.out3), qA = prog(t, TE.light - 0.1, TE.light + 0.4, E.out3);
  txt(ctx, 'IN PRACTICE (EINSTEIN)', 1060, 350, { family: F.mono, size: 30, weight: 600, ls: 5, color: C.teal, alpha: lA });
  if (qA > 0) {
    const px = 1400, py = 650, R = 170;                       // a proton, and how far light gets
    ctx.save(); ctx.globalAlpha *= qA;
    const g = ctx.createRadialGradient(px - 50, py - 60, 10, px, py, R); g.addColorStop(0, rgba('#8FA8FF', 0.55)); g.addColorStop(1, rgba('#8FA8FF', 0.1));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.fill();
    ctx.strokeStyle = rgba('#AFC1FF', 0.9); ctx.lineWidth = 2.5; ctx.stroke();
    txt(ctx, 'one proton', px, py + R + 44, { family: F.mono, size: 26, weight: 600, color: '#AFC1FF', align: 'center' });
    // light sets off across it and gets nowhere
    const lx = px - R, crawl = 5 * prog(t, TE.light, TE.record);
    glow(ctx, lx + crawl, py, 26, C.gold, 0.9); dot(ctx, lx + crawl, py, 5, '#FFFFFF');
    ctx.strokeStyle = rgba(C.gold, 0.5); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(lx, py); ctx.lineTo(px + R, py); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, 'light', lx - 22, py + 9, { family: F.mono, size: 26, weight: 600, color: C.gold, align: 'right' });
    ctx.restore();
    rich(ctx, [{ t: 'light crosses ' }, { t: '1/' + fmt(Math.round(1 / HUR.proton_diameters_light_travels / 1000) * 1000), color: C.teal, weight: 800 }, { t: ' of a proton' }], 1060, 420, { size: 44, weight: 700, ls: -1, alpha: prog(t, TE.proton - 0.3, TE.proton + 0.1) });
  }
  ctx.restore();
}

// --- how far from the record ------------------------------------------------------------------------
const MASSES = [
  { u: 720, name: 'buckyball', sub: '720 u \u00B7 1999', t: () => TE.heaviest + 0.1, up: 100, al: 'right', dx: 14 },
  { u: 25000, name: 'large molecule', sub: '25,000 u \u00B7 2019', t: () => TE.heaviest + 0.8, up: 215, al: 'right', dx: 40 },
  { u: 170000, name: 'speck of sodium', sub: '170,000 u \u00B7 2026', t: () => TE.sodium - 0.35, up: 345, al: 'left', dx: -30, hot: true },
];
function sceneRecord(ctx, t) {
  const A = env(t, TE.record - 0.05, TE.isolated - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const x0 = 170, x1 = 1750, y = 610, X = u => x0 + (Math.log10(u) / 30) * (x1 - x0);
  txt(ctx, 'Heaviest things caught behaving like waves', HEAD.x, HEAD.y, { size: 56, weight: 700, ls: -2 });
  ctx.strokeStyle = rgba(C.dim, 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  for (let e = 0; e <= 30; e += 5) {
    const x = X(10 ** e);
    ctx.strokeStyle = rgba(C.dim, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.stroke();
    rich(ctx, [{ t: '10' }, { t: String(e), size: 18, dy: -12 }], x, y + 46, { family: F.mono, size: 26, weight: 500, color: C.dim, align: 'center' });
  }
  txt(ctx, 'mass, in atomic mass units', x1, y + 96, { family: F.mono, size: 22, weight: 500, color: C.faint, align: 'right' });
  MASSES.forEach((m, i) => {
    const u = prog(t, m.t(), m.t() + 0.35, E.outBack); if (u <= 0) return;
    const x = X(m.u), col = m.hot ? C.teal : '#AFC1FF', ly = y - m.up;
    ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x, ly + 16); ctx.stroke();
    glow(ctx, x, y, m.hot ? 34 : 20, col, 0.7 * Math.min(1, u)); dot(ctx, x, y, m.hot ? 10 : 7, col, Math.min(1, u));
    txt(ctx, m.name, x + m.dx, ly - 32, { family: F.text, size: m.hot ? 46 : 32, weight: 700, color: col, align: m.al, alpha: Math.min(1, u) });
    txt(ctx, m.sub, x + m.dx, ly, { family: F.mono, size: 24, weight: 500, color: C.dim, align: m.al, alpha: Math.min(1, u) });
  });
  // Santa, far away
  const sU = prog(t, TE.santa - 0.2, TE.santa + 0.3, E.outBack);
  if (sU > 0) {
    const x = X(DEC.santa_mass_in_daltons);
    glow(ctx, x, y, 44, C.red, 0.8 * Math.min(1, sU)); dot(ctx, x, y, 12, '#FFE9E9', Math.min(1, sU)); hat(ctx, x, y - 16, 64 * Math.min(1, sU), -0.1);
    txt(ctx, 'Santa', x, y - 124, { size: 46, weight: 800, color: C.red, align: 'center', alpha: Math.min(1, sU) });
    txt(ctx, '6 \u00D7 10\u00B2\u2078 u', x, y - 86, { family: F.mono, size: 24, weight: 500, color: C.dim, align: 'center', alpha: Math.min(1, sU) });
  }
  const bU = prog(t, TE.three - 0.2, TE.three + 0.4, E.out3);
  if (bU > 0) {
    const xa = X(170000) + 16, xb = X(DEC.santa_mass_in_daltons) - 16, by = y + 132;
    ctx.strokeStyle = rgba(C.gold, bU); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xa, by - 16); ctx.lineTo(xa, by); ctx.lineTo(lerp(xa, xb, bU), by); if (bU > 0.98) ctx.lineTo(xb, by - 16); ctx.stroke();
    rich(ctx, [{ t: '3 \u00D7 10\u00B2\u00B3', size: 88, weight: 800, ls: -3, color: C.gold }, { t: '  times heavier', size: 50, weight: 600 }], (xa + xb) / 2, by + 96, { align: 'center', alpha: bU });
    txt(ctx, 'three hundred thousand billion billion', (xa + xb) / 2, by + 140, { family: F.mono, size: 24, weight: 500, color: C.dim, align: 'center', alpha: prog(t, TE.three + 0.4, TE.three + 0.9) });
  }
  ctx.restore();
}

// --- never seen ---------------------------------------------------------------------------------------
function sceneIsolated(ctx, t) {
  const A = env(t, TE.isolated - 0.05, TE.outro - 0.05, 0.4, 0.45); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  headline(ctx, t, TE.isolated, TE.outro - 0.1, [{ t: 'He\u2019d have to be the ' }, { t: 'best-isolated', ...SERIF, size: 84, color: C.teal }, { t: ' object in the universe' }], { size: 56 });
  const lines = [['Never seen.', TE.seen], ['Never touched.', TE.touched], ['Never photographed.', TE.photo]];
  lines.forEach(([s, tt], i) => { const u = prog(t, tt - 0.12, tt + 0.28, E.out3); txt(ctx, s, 260, 400 + i * 150 + (1 - u) * 24, { size: 124, weight: 800, ls: -4.5, alpha: u }); });
  const f = prog(t, TE.which - 0.1, TE.which + 0.4, E.out3);
  rich(ctx, rising(t, [{ t: 'Which, to be fair, ' }, { t: 'does fit the evidence.', color: C.gold }], [TE.which - 0.1, TE.fit - 0.15], 0.4, 20), 264, 880, { ...SERIF, size: 92 });
  eye(ctx, 1560, 520, 130, 0, prog(t, TE.seen - 0.3, TE.seen + 0.2) * 0.9, C.dim);
  ctx.restore();
}

// --- end card -----------------------------------------------------------------------------------------
function sceneOutro(ctx, t) {
  const A = prog(t, TE.outro - 0.05, TE.outro + 0.5, E.out3) * (1 - prog(t, TIMING.total - 0.5, TIMING.total - 0.05, E.in2)); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  packet(ctx, t, W / 2, 300, 420, 150, 0, 1, 78);
  const u = prog(t, TE.outro, TE.outro + 0.5, E.out3);
  rich(ctx, [{ t: 'Quantum ', family: F.serif, italic: true, weight: 400, size: 200, color: C.teal, glow: rgba(C.teal, 0.45), blur: 40 }, { t: 'Santa', size: 164, weight: 800, ls: -6 }], W / 2, 490 + (1 - u) * 20, { align: 'center', alpha: u });
  rich(ctx, [{ t: 'It\u2019s a metaphor. ', a: prog(t, TE.metaphor - 0.3, TE.metaphor + 0.1) }, { t: 'The numbers are real.', color: C.gold, a: prog(t, TE.numbers - 0.2, TE.numbers + 0.3) }], W / 2, 584, { ...SERIF, size: 64, align: 'center' });
  const u2 = prog(t, TE.github - 0.5, TE.github, E.out3);
  const url = 'github.com/solresol/quantum-santa', o = { family: F.mono, size: 48, weight: 600, ls: -1 }, uw = mw(ctx, url, o);
  rr(ctx, W / 2 - uw / 2 - 38, 632, uw + 76, 88, 44); ctx.fillStyle = rgba('#0B1230', 0.9 * u2); ctx.fill(); ctx.strokeStyle = rgba(C.gold, 0.85 * u2); ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, url, W / 2, 693, { ...o, color: C.gold, align: 'center', alpha: u2 });
  const g24 = fmt(Math.round(PHYS.particle.min_peak_acceleration_g / 1e6) * 1e6);
  const stats = [[(DATA.total / 1e6).toFixed(1) + ' million', 'households'], [String(ZONES.length), 'time zones'], [g24 + ' g', 'as a particle'], [PHYS.wave.typical_acceleration_of_mean_position_g.toFixed(3) + ' g', 'as a wave']];
  const runs = []; stats.forEach(([n, l], i) => { runs.push({ t: n + ' ', color: C.ink, weight: 700 }); runs.push({ t: l + (i < stats.length - 1 ? '   \u00B7   ' : ''), color: C.dim }); });
  rich(ctx, runs, W / 2, 786, { family: F.mono, size: 26, weight: 500, align: 'center', alpha: prog(t, TE.github + 0.2, TE.github + 0.7) });
  // Merry Christmas. Don't look.
  const m = prog(t, TE.merry - 0.15, TE.merry + 0.3, E.out3), d = prog(t, TE.dont - 0.12, TE.dont + 0.25, E.out3);
  rich(ctx, [{ t: 'Merry Christmas. ', a: m }, { t: 'Don\u2019t look.', color: C.gold, a: d, family: F.serif, italic: true, weight: 400, size: 96 }], W / 2 - 60, 900, { size: 68, weight: 800, ls: -2, align: 'center' });
  const shut = prog(t, TE.look + 0.15, TE.look + 0.4, E.io2);
  eye(ctx, 1500, 876, 56, 1 - shut, d, shut > 0.5 ? C.dim : C.gold);
  ctx.restore();
}

window.SCENES_E = [sceneCatch, sceneHurry, sceneRecord, sceneIsolated, sceneOutro];
