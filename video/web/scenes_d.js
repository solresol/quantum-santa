'use strict';
// ---------------------------------------------------------------------------
// Act D: what it means (three interpretations), then the wave on the real map.
// ---------------------------------------------------------------------------

const TD = {
  worlds: SEG.worlds.s, copen: SEG.copen.s, pilot: SEG.pilot.s, gentle: SEG.gentle.s, psi: SEG.psi.s, catch_: SEG.catch.s,
  depends: wt('worlds', 'Depends'), many: wt('worlds', 'Many'), inOne: wt('worlds', 'In'), another: wt('worlds', 'another'),
  whileN: wt('worlds', 'While'), overlap: wt('worlds', 'They'), wave: wt('worlds', 'wave'), peek: wt('worlds', 'peek'), split: wt('worlds', 'split'), stuck: wt('worlds', 'stuck'),
  noFact: wt('copen', 'no'), looks: wt('copen', 'looks'), onePlace: wt('copen', 'exactly'), nowhere: wt('copen', 'nowhere'), which: wt('copen', 'Which'),
  oneReal: wt('pilot', 'one'), route: wt('pilot', 'route'), steered: wt('pilot', 'steered'), chimney: wt('pilot', 'chimney'), same: wt('pilot', 'Same'),
  noRoute: wt('gentle', 'A'), only: wt('gentle', 'The'), centre: wt('gentle', 'Its'), kmh: wt('gentle', 'twelve'), accel: wt('gentle', 'acceleration'), g100: wt('gentle', 'hundredth'), lift: wt('gentle', 'Gentler'),
  wavefn: wt('psi', "Santa's"), real: wt('psi', 'real'),
};
const tabTitle = (ctx, t, a, b, n, name) => headline(ctx, t, a, b, [{ t: n + '  ', family: F.mono, size: 40, weight: 600, color: C.dim }, { t: name }], { size: 60 });

// --- "What does that mean? Depends who you ask." -----------------------------------------------
function sceneMeaning(ctx, t) {
  const a = env(t, TD.worlds - 0.05, TD.many - 0.1, 0.3, 0.35); if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  statement(ctx, t, 'worlds', 0, [{ t: 'What ' }, { t: 'does ' }, { t: 'that ' }, { t: 'mean?' }], W / 2, 470, { size: 120, weight: 800, ls: -4 });
  statement(ctx, t, 'worlds', 4, [{ t: 'Depends ' }, { t: 'who ' }, { t: 'you ' }, { t: 'ask.' }], W / 2, 620, { ...SERIF, size: 120, color: C.gold });
  ctx.restore();
}

// --- 1. Many worlds ---------------------------------------------------------------------------------
function worldPanel(ctx, t, cx, cy, youFirst, a, o = {}) {
  if (a <= 0.003) return;
  const k = 0.62, w = 830, h = 480, col = youFirst ? C.teal : C.gold;
  ctx.save(); ctx.globalAlpha *= a;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 24); ctx.fillStyle = rgba('#0B1230', o.fill ?? 0.9); ctx.fill();
  ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = o.hot ? 4 : 2; ctx.stroke();
  txt(ctx, youFirst ? 'he came to you first' : 'he came to you last', cx - w / 2 + 28, cy - h / 2 + 46, { family: F.mono, size: 24, weight: 600, color: col });
  ctx.translate(cx - 960 * k, cy + 120 - 650 * k); ctx.scale(k, k);
  history(ctx, t, 650, youFirst, 1, { presents: 1, phase: youFirst ? 0 : 0.5, color: col });
  ctx.restore();
}
function sceneWorlds(ctx, t) {
  const A = env(t, TD.many - 0.1, TD.copen - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const together = prog(t, TD.whileN - 0.1, TD.whileN + 0.9, E.io3) * (1 - prog(t, TD.split - 0.15, TD.split + 0.55, E.io3));
  const xA = lerp(500, 930, together), xB = lerp(1420, 990, together), cy = 600;
  const stuck = prog(t, TD.stuck - 0.2, TD.stuck + 0.4);
  const aA = prog(t, TD.inOne - 0.3, TD.inOne + 0.2, E.out3), aB = prog(t, TD.another - 0.3, TD.another + 0.2, E.out3);
  worldPanel(ctx, t, xB, cy + 14 * together, false, aB * lerp(1, 0.62, together) * (1 - 0.72 * stuck), { fill: lerp(0.9, 0.5, together) });
  worldPanel(ctx, t, xA, cy - 14 * together, true, aA * lerp(1, 0.62, together), { fill: lerp(0.9, 0.5, together), hot: stuck > 0.5 });
  // the overlap behaves like a wave
  const wv = prog(t, TD.overlap - 0.1, TD.overlap + 0.5) * together;
  if (wv > 0) {
    ctx.save(); rr(ctx, 560, cy - 240, 800, 480, 24); ctx.clip();
    for (let x = 560; x < 1360; x += 26) {
      const al = 0.5 + 0.5 * Math.sin(x / 26 * 1.9 - t * 3.2);
      ctx.fillStyle = rgba(C.teal, 0.16 * wv * al); ctx.fillRect(x, cy - 240, 13, 480);
    }
    ctx.restore();
    txt(ctx, 'the overlap is the wave', 960, cy + 306, { ...SERIF, size: 60, color: C.teal, align: 'center', alpha: prog(t, TD.wave - 0.5, TD.wave) * (1 - prog(t, TD.peek, TD.peek + 0.3)) });
  }
  // the observer
  const eyeA = prog(t, TD.whileN - 0.2, TD.whileN + 0.2), open = prog(t, TD.peek + 0.1, TD.peek + 0.35, E.out3);
  eye(ctx, 960, 236, 64, open, eyeA, open > 0.5 ? C.gold : C.dim);
  txt(ctx, open > 0.5 ? 'you peeked' : 'nobody observes him', 960, 334, { family: F.mono, size: 24, weight: 600, ls: 2, color: open > 0.5 ? C.gold : C.dim, align: 'center', alpha: eyeA * 0 });
  if (stuck > 0) chip(ctx, 'you are here', xA, cy + 278, stuck, { align: 'center', color: C.teal, size: 28 });
  tabTitle(ctx, t, TD.many - 0.05, TD.copen - 0.1, '1', 'Many worlds: every order really happens');
  ctx.restore();
}

// --- 2. Copenhagen ------------------------------------------------------------------------------------
const VILLAGE = (() => { const r = rng(2026), v = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) v.push([290 + i * 225 + (r() - 0.5) * 50, 470 + j * 190 + (r() - 0.5) * 30]); return v; })();
const CHOSEN = 10;
function sceneCopenhagen(ctx, t) {
  const A = env(t, TD.copen - 0.05, TD.pilot - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const looked = prog(t, TD.looks + 0.1, TD.looks + 0.4, E.out3), collapse = prog(t, TD.onePlace - 0.15, TD.onePlace + 0.35, E.io3);
  const nowhere = prog(t, TD.nowhere - 0.1, TD.nowhere + 0.4);
  VILLAGE.forEach(([x, y], i) => {
    const me = i === CHOSEN;
    const cloud = (1 - collapse) * (0.5 + 0.22 * Math.sin(t * 2.6 + i * 1.7));
    glow(ctx, x, y - 60, 120, C.teal, 0.42 * cloud);
    house(ctx, x, y, 92, me ? 1 : lerp(1, 0.32, nowhere), { lit: me ? 0.95 : lerp(0.9, 0.15, nowhere) });
    if (me && collapse > 0) { glow(ctx, x, y - 150, 50, C.red, 0.9 * collapse); dot(ctx, x, y - 150, 8, '#FFE9E9', collapse); hat(ctx, x, y - 160, 40, -0.1, collapse); gift(ctx, x + 62, y, 30, collapse); }
  });
  eye(ctx, 1640, 236, 72, looked, prog(t, TD.noFact - 0.3, TD.noFact + 0.1), looked > 0.5 ? C.gold : C.dim);
  txt(ctx, looked > 0.5 ? 'someone looks' : 'nobody looking', 1640, 318, { family: F.mono, size: 24, weight: 600, ls: 2, color: looked > 0.5 ? C.gold : C.dim, align: 'center', alpha: prog(t, TD.noFact - 0.3, TD.noFact + 0.1) });
  tabTitle(ctx, t, TD.copen, TD.which - 0.15, '2', 'Copenhagen: no fact until someone looks');
  headline(ctx, t, TD.which - 0.1, TD.pilot - 0.1, [{ t: 'Which is the real reason you have to be ' }, { t: 'asleep', ...SERIF, size: 84, color: C.gold }], { size: 56 });
  rich(ctx, [{ t: 'exactly one place', color: C.red }, { t: ', and nowhere else', a: nowhere }], 290, 300, { size: 50, weight: 700, ls: -1.5, alpha: collapse * (1 - prog(t, TD.pilot - 0.5, TD.pilot - 0.1)) });
  ctx.restore();
}

// --- 3. Pilot wave ------------------------------------------------------------------------------------
function scenePilot(ctx, t) {
  const A = env(t, TD.pilot - 0.05, TD.gentle - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const n = 7, y0 = 800, xs = Array.from({ length: n }, (_, i) => 250 + i * 236);
  const wave = prog(t, TD.steered - 0.3, TD.steered + 0.5, E.out3), same = prog(t, TD.same - 0.2, TD.same + 0.2, E.outBack);
  // the guiding wave: it reaches every chimney at once
  if (wave > 0) {
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      for (let x = 120; x <= 1800; x += 6) {
        const y = 430 + k * 22 + 26 * Math.sin(x / 62 - t * 2.4 + k * 0.6) * (0.6 + 0.4 * Math.sin(x / 240 + k));
        x === 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(C.teal, (0.34 - k * 0.028) * wave); ctx.lineWidth = 2.5; ctx.stroke();
    }
    xs.forEach((x, i) => {
      const g = ctx.createLinearGradient(0, 600, 0, y0 - 150); g.addColorStop(0, rgba(C.teal, 0)); g.addColorStop(1, rgba(C.teal, 0.55 * wave * (0.6 + 0.4 * Math.sin(t * 3 + i))));
      ctx.fillStyle = g; ctx.fillRect(x + 22, 600, 20, y0 - 150 - 600);
    });
  }
  ctx.strokeStyle = rgba(C.faint, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, y0); ctx.lineTo(1810, y0); ctx.stroke();
  xs.forEach(x => { house(ctx, x, y0, 128); gift(ctx, x + 84, y0, 36, Math.min(1, same)); });
  // one real Santa on one real route
  const one = prog(t, TD.oneReal - 0.2, TD.oneReal + 0.3, E.out3), rt = prog(t, TD.route - 0.3, TD.route + 0.3);
  const ph = ((t - TD.pilot) * 0.42) % (n - 1), i0 = Math.floor(ph), u = E.io2(ph - i0);
  const px = lerp(xs[i0], xs[i0 + 1], u), py = y0 - 250 - 46 * Math.sin(Math.PI * u);
  if (rt > 0) {
    ctx.strokeStyle = rgba(C.red, 0.7 * rt); ctx.lineWidth = 3; ctx.setLineDash([9, 8]); ctx.beginPath();
    for (let i = 0; i < n - 1; i++) { ctx.moveTo(xs[i], y0 - 250); ctx.quadraticCurveTo((xs[i] + xs[i + 1]) / 2, y0 - 342, xs[i + 1], y0 - 250); }
    ctx.stroke(); ctx.setLineDash([]);
  }
  glow(ctx, px, py, 40, C.red, 0.9 * one); dot(ctx, px, py, 9, '#FFE9E9', one); hat(ctx, px, py - 12, 42, -0.1, one);
  tabTitle(ctx, t, TD.pilot, TD.same - 0.15, '3', 'Pilot wave: one real Santa, steered by a wave');
  headline(ctx, t, TD.same - 0.1, TD.gentle - 0.1, [{ t: 'Same presents, ' }, { t: 'all three.', ...SERIF, size: 84, color: C.gold }], { size: 60 });
  ctx.restore();
}

// --- the wave on the real map ---------------------------------------------------------------------------
const waveT = t => lerp(2.2, 27.5, prog(t, TD.gentle + 0.3, TD.catch_ - 0.2));
function sceneWave(ctx, t) {
  const A = env(t, TD.gentle - 0.1, TD.catch_ + 0.15, 0.5, 0.45); if (A <= 0.003) return;
  const cam = CAM0, T = waveT(t);
  drawMapBase(ctx, cam, { alpha: A });
  // at the end, a long exposure of the whole night: the full distribution at once
  const full = prog(t, TD.wavefn - 0.3, TD.wavefn + 0.7, E.io2);
  drawLayer(ctx, cam, 'santa', A * 0.2 * (1 - full), 0.3);
  ZONES.forEach((z, i) => drawZone(ctx, cam, i, A * Math.max(Math.min(1, 1.7 * nightW(z.off, T)), 0.92 * full)));
  ctx.save(); ctx.globalAlpha = A; mapClip(ctx);
  // the edges of the night
  for (const [lon, lab, al] of [[15 * (ZONES[0].off - T), '10 pm', 'left'], [15 * (ZONES[0].off + NIGHT - T), '6 am', 'right']]) {
    const x = mx(cam, lon);
    ctx.strokeStyle = rgba('#DCE4FF', 0.35 * (1 - full)); ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(x, MAP.y0); ctx.lineTo(x, MAP.y1); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, lab, x + (al === 'left' ? 10 : -10), MAP.y1 - 22, { family: F.mono, size: 22, weight: 600, color: '#AFC1FF', align: al, alpha: 0.8 * (1 - full) });
  }
  // where the probability is centred, and where it has been
  const cA = prog(t, TD.centre - 0.3, TD.centre + 0.3) * (1 - full);
  if (cA > 0) {
    ctx.beginPath(); let first = true;
    for (let k = 60; k >= 0; k--) {
      const c = centroid(T - k * 0.12); if (!c) continue;
      const x = mx(cam, c[1]), y = my(cam, c[0]);
      first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false;
    }
    ctx.strokeStyle = rgba('#FFFFFF', 0.75 * cA); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    const c = centroid(T);
    if (c) {
      const x = mx(cam, c[1]), y = my(cam, c[0]);
      glow(ctx, x, y, 44, '#FFFFFF', 0.6 * cA); dot(ctx, x, y, 9, '#FFFFFF', cA);
      ctx.strokeStyle = rgba('#FFFFFF', cA); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 20 + 3 * Math.sin(t * 4), 0, 6.283); ctx.stroke();
      txt(ctx, 'average position', x + 34, y - 26, { family: F.mono, size: 22, weight: 600, color: '#FFFFFF', alpha: cA * (1 - prog(t, TD.psi - 0.3, TD.psi)), glow: 'rgba(3,6,18,0.95)', blur: 8 });
    }
  }
  // scale of the thing
  const cmpA = env(t, TD.accel - 0.2, TD.psi - 0.2, 0.4, 0.4);
  if (cmpA > 0) {
    let x = MAP.x0 + 34; const y = MAP.y1 - 70;
    x += chip(ctx, 'particle: ' + fmt(Math.round(PHYS.particle.min_peak_acceleration_g / 1e6) * 1e6) + ' g', x, y, cmpA, { color: C.red, size: 26 }) + 16;
    x += chip(ctx, 'a lift: about 0.1 g', x, y, cmpA * prog(t, TD.lift - 0.2, TD.lift + 0.2), { color: C.dim, size: 26 }) + 16;
    chip(ctx, 'wave: ' + PHYS.wave.typical_acceleration_of_mean_position_g.toFixed(3) + ' g', x, y, cmpA * prog(t, TD.g100 - 0.3, TD.g100), { color: C.teal, size: 26 });
  }
  ctx.restore();
  drawMapFrame(ctx, A);

  headline(ctx, t, TD.gentle + 0.05, TD.only - 0.15, [{ t: 'A wave has ' }, { t: 'no route', ...SERIF, color: C.teal }, { t: ' to accelerate along' }]);
  headline(ctx, t, TD.only - 0.1, TD.centre - 0.15, [{ t: 'The only thing that moves is ' }, { t: 'probability', ...SERIF, color: C.teal }]);
  headline(ctx, t, TD.centre - 0.1, TD.accel - 0.2, [{ t: 'Its centre drifts west at about ' }, { t: fmt(Math.round(PHYS.wave.typical_speed_of_mean_position_km_per_h / 100) * 100) + ' km/h', color: C.ink, weight: 800, a: prog(t, TD.kmh - 0.2, TD.kmh + 0.2) }]);
  headline(ctx, t, TD.accel - 0.15, TD.psi - 0.15, [{ t: 'Its acceleration: about ' }, { t: PHYS.wave.typical_acceleration_of_mean_position_g.toFixed(3) + ' g', color: C.teal, weight: 800, a: prog(t, TD.g100 - 0.3, TD.g100) }]);
  if (t > TD.psi - 0.3) {
    const al = env(t, TD.psi - 0.1, TD.catch_ + 0.1, 0.4, 0.35);
    headline(ctx, t, TD.psi - 0.1, TD.wavefn - 0.2, [{ t: 'Where you’d find him, ' }, { t: 'if you looked', ...SERIF, color: C.gold }]);
    const u = prog(t, TD.wavefn - 0.15, TD.wavefn + 0.3, E.out3);
    rich(ctx, [{ t: 'Santa’s ', size: 60, weight: 700, ls: -2 }, { t: 'wave function', ...SERIF, size: 88, color: C.teal, glow: rgba(C.teal, 0.5), blur: 30 }, { t: '*', size: 40, weight: 500, color: C.dim, dy: -26 }], HEAD.x, HEAD.y + 6 + (1 - u) * 14, { alpha: al * u });
    headRight(ctx, t, TD.real - 0.3, TD.catch_ + 0.1, [{ t: '*strictly |ψ|², over the whole night', size: 24 }]);
  }
  if (t < TD.psi) headRight(ctx, t, TD.gentle + 0.6, TD.psi - 0.2, [{ t: 'hour ' }, { t: String(Math.floor(T)).padStart(2, '0'), color: C.ink, weight: 700 }, { t: ' of ' + Math.round(PHYS.particle.hours_available) }]);
}

window.SCENES_D = [sceneMeaning, sceneWorlds, sceneCopenhagen, scenePilot, sceneWave];
