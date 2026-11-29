'use strict';
// ---------------------------------------------------------------------------
// Act A: the hook, the first attempt, and the census.
// ---------------------------------------------------------------------------

const TA = {
  hook2: SEG.hook2.s, v1: SEG.v1.s, census: SEG.census.s, notsanta: SEG.notsanta.s, count: SEG.count.s, night: SEG.night.s,
  particle: wt('hook2', 'particle'), g24: wt('hook2', 'twenty-four'), wave: wt('hook2', 'wave'), hundredth: wt('hook2', 'hundredth'),
  two: wt('v1', 'Two'), bris: wt('v1', 'Brisbane'), tokyo: wt('v1', 'Tokyo'), so: wt('v1', 'So'),
  grid: wt('census', 'one-kilometre'), kids: wt('census', 'children'), evidence: wt('census', 'evidence'), santa: wt('census', 'Santa'),
  austria: wt('notsanta', 'Christ'), kings: wt('notsanta', 'Three'), frost: wt('notsanta', 'Grandfather'),
  n65: wt('count', 'sixty-five'), n37: wt('count', 'thirty-seven'),
};
const million = n => (n / 1e6).toFixed(1);

// --- hook: the globe at night, lit by the real census --------------------------------------
function globeA(t) {
  return { cx: 960, cy: 1750, R: 1210, lon: -8 - 2.2 * t, lat: -12,
           a: (1 - 0.45 * prog(t, TA.hook2 - 0.3, TA.hook2 + 0.5)) * (1 - prog(t, TA.v1 - 0.5, TA.v1 + 0.1, E.io2)) };
}
function sceneHook(ctx, t) {
  if (t > TA.v1 + 0.2) return;
  const g = globeA(t);
  drawGlobe(ctx, g);
  drawGlobeLights(ctx, g, 0.85);
  // "Santa has a physics problem. And this year, I actually did the maths."
  const a1 = env(t, 0, TA.hook2 + 0.1, 0.01, 0.35);
  if (a1 > 0) {
    ctx.save(); ctx.globalAlpha = a1;
    const glowTxt = { glow: 'rgba(4,7,20,0.9)', blur: 40 };
    statement(ctx, t, 'hook', 0, [{ t: 'Santa ' }, { t: 'has ' }, { t: 'a ' }, { t: 'physics ', color: C.teal }, { t: 'problem.' }], W / 2, 300, { size: 132, weight: 800, ls: -4.5, ...glowTxt });
    statement(ctx, t, 'hook', 5, [{ t: 'And ' }, { t: 'this ' }, { t: 'year, ' }, { t: 'I ' }, { t: 'actually ' }, { t: 'did ' }, { t: 'the ' }, { t: 'maths.' }], W / 2, 430, { ...SERIF, size: 96, color: C.gold, ...glowTxt });
    ctx.restore();
  }
  // "As a particle ... twenty-four million g. As a wave: about a hundredth of one."
  const a2 = env(t, TA.hook2, TA.v1 - 0.05, 0.3, 0.4);
  if (a2 > 0) {
    ctx.save(); ctx.globalAlpha = a2;
    const col = (x, label, color, t0, tNum, big, sub) => {
      const u = prog(t, t0 - 0.1, t0 + 0.3, E.out3), v = prog(t, tNum - 0.1, tNum + 0.35, E.out3);
      txt(ctx, label, x, 190, { family: F.mono, size: 32, weight: 600, ls: 6, color, align: 'center', alpha: u });
      txt(ctx, big(v), x, 360 + (1 - v) * 20, { size: 150, weight: 800, ls: -6, color, align: 'center', alpha: v, glow: rgba(color, 0.45), blur: 40 });
      txt(ctx, sub, x, 430, { family: F.text, size: 36, weight: 500, color: C.ink, align: 'center', alpha: prog(t, tNum + 0.3, tNum + 0.7) });
    };
    const g = PHYS.particle.min_peak_acceleration_g;
    col(520, 'AS A PARTICLE', C.red, TA.particle, TA.g24, v => fmt(Math.round(g / 1e6) * 1e6 * E.out3(prog(t, TA.g24 - 0.1, TA.g24 + 0.9))) + ' g', 'at the very least');
    col(1400, 'AS A WAVE', C.teal, TA.wave, TA.hundredth, () => PHYS.wave.typical_acceleration_of_mean_position_g.toFixed(3) + ' g', 'about a hundredth of a g');
    ctx.strokeStyle = rgba(C.faint, 0.6 * prog(t, TA.wave - 0.2, TA.wave + 0.2)); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(960, 170); ctx.lineTo(960, 440); ctx.stroke();
    ctx.restore();
  }
}

// --- the map stage for the census -------------------------------------------------------------
const CAM_EU = { lon: 14, lat: 50, s: 15 }, CAM_RU = { lon: 46, lat: 54, s: 10.5 };
function camA(t) {
  const steps = [[TA.austria - 0.75, TA.austria + 0.25, CAM0, CAM_EU], [TA.frost - 0.5, TA.frost + 0.5, CAM_EU, CAM_RU], [TA.count - 0.55, TA.count + 0.6, CAM_RU, CAM0]];
  let cam = CAM0;
  for (const [a, b, from, to] of steps) { if (t < a) break; cam = camMix(from, to, prog(t, a, b, E.io3)); }
  return cam;
}
const legacyR = h => 2.4 + Math.sqrt(h / 25e6) * 44;
function mapLabel(ctx, cam, lon, lat, title, sub, a, o = {}) {
  if (a <= 0.003) return;
  const x = mx(cam, lon), y = my(cam, lat), col = o.color || C.ink;
  ctx.save(); ctx.globalAlpha *= a;
  dot(ctx, x, y, 6, col, 1);
  ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 2;
  const lx = x + (o.dx ?? 40), ly = y + (o.dy ?? -50);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, ly); ctx.stroke();
  const st = { family: F.text, size: o.size || 34, weight: 700 }, st2 = { family: F.mono, size: 22, weight: 500 };
  const w = Math.max(mw(ctx, title, st), sub ? mw(ctx, sub, st2) : 0) + 36, h = sub ? 92 : 58;
  const bx = (o.dx ?? 40) >= 0 ? lx : lx - w;
  rr(ctx, bx, ly - h + 12, w, h, 12); ctx.fillStyle = rgba('#050A1E', 0.92); ctx.fill(); ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = 1.5; ctx.stroke();
  txt(ctx, title, bx + 18, ly - h + 52, { ...st, color: col });
  if (sub) txt(ctx, sub, bx + 18, ly - 14, { ...st2, color: C.dim });
  ctx.restore();
}

function sceneCensus(ctx, t) {
  const A = prog(t, TA.v1 - 0.35, TA.v1 + 0.35, E.out2) * (1 - prog(t, TA.night - 0.05, TA.night + 0.25));
  if (A <= 0.003) return;
  const cam = camA(t), zoom = cam.s / MAP.s0;
  drawMapBase(ctx, cam, { alpha: A, borders: prog(zoom, 1.5, 2.6) });

  // layers: all people -> households with a believer -> households expecting Santa
  const aPop = env(t, TA.grid - 0.3, TA.kids + 0.7, 0.8, 0.8);
  const aBel = prog(t, TA.kids - 0.1, TA.kids + 0.8) * (1 - 0.45 * prog(t, TA.evidence, TA.santa + 0.3)) * (1 - prog(t, TA.count - 0.6, TA.count + 0.3));
  const aSan = prog(t, TA.evidence + 0.1, TA.santa + 0.8, E.io2);
  drawLayer(ctx, cam, 'pop', A * aPop * 0.95);
  drawLayer(ctx, cam, 'believe', A * aBel * 0.8, 0.5);
  drawLayer(ctx, cam, 'santa', A * aSan, 0.9, aBel > 0.02 ? 'source-over' : 'lighter');   // gold covers violet where Santa is expected

  ctx.save(); ctx.globalAlpha = A; mapClip(ctx);
  // --- the first attempt: the language model's answers, where it put them
  const aOld = prog(t, TA.two - 0.3, TA.two + 0.4) * (1 - prog(t, TA.so - 0.1, TA.so + 0.5, E.io2));
  if (aOld > 0) {
    const shrink = 1 - 0.5 * prog(t, TA.so - 0.1, TA.so + 0.5);
    for (const [off, lat, n] of DATA.legacy) {
      const x = mx(cam, off * 15), y = my(cam, lat), r = legacyR(n) * shrink;
      glow(ctx, x, y, r * 1.7, '#FF7A5C', 0.5 * aOld, 0.5); dot(ctx, x, y, Math.max(1.6, r * 0.5), '#FFB199', 0.9 * aOld);
    }
    const ring = (lon, lat, a) => { if (a <= 0) return; ctx.strokeStyle = rgba(C.ink, a); ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(mx(cam, lon), my(cam, lat), 26, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); };
    const aB = prog(t, TA.bris - 0.1, TA.bris + 0.3, E.out3) * aOld, aT = prog(t, TA.tokyo - 0.1, TA.tokyo + 0.3, E.out3) * aOld;
    ring(150, 25, aB); ring(150, 35, aB);
    mapLabel(ctx, cam, 150, 30, '“Brisbane”, twice', 'in the North Pacific', aB, { dx: -60, dy: -70, color: C.ink });
    mapLabel(ctx, cam, 153.03, -27.47, 'the real Brisbane', null, aB, { dx: -50, dy: 70, size: 28, color: C.teal });
    mapLabel(ctx, cam, 139.69, 35.69, 'Tokyo: 0', 'households', aT, { dx: 110, dy: 150, color: C.red });
  }
  // --- who does not count
  const lab = (t0, t1, lon, lat, title, sub, o) => mapLabel(ctx, cam, lon, lat, title, sub, env(t, t0, t1, 0.35, 0.35), o);
  lab(TA.austria + 0.2, TA.frost - 0.1, 14.3, 47.6, 'the Christ Child', 'Austria: Santa in 4% of homes', { dx: 60, dy: 150, color: C.violet });
  lab(TA.kings + 0.1, TA.frost - 0.1, -3.7, 40.2, 'the Three Kings, 6 January', 'Spain: Santa in 57% of homes', { dx: -40, dy: 190, color: C.violet });
  lab(TA.frost + 0.3, TA.count - 0.3, 37.6, 55.75, 'Grandfather Frost, 31 December', 'Russia: Santa in 1% of homes', { dx: 80, dy: -90, color: C.violet });
  // --- evidence behind the Santa layer
  const ev = (k, lon, lat, label, dx, dy) => {
    const a = env(t, TA.santa - 0.2 + k * 0.25, TA.austria - 0.6, 0.35, 0.3); if (a <= 0) return;
    const x = mx(cam, lon), y = my(cam, lat);
    ctx.strokeStyle = rgba(C.gold, 0.8 * a); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
    dot(ctx, x, y, 4, C.gold, a);
    chip(ctx, label, x + dx, y + dy, a, { color: C.gold, size: 24 });
  };
  ev(0, -98, 39, 'USA · Pew: 69% of parents play Santa', -330, -130);
  ev(1, -102, 23, 'Mexico · Kantar: Santa 68%, Niño Dios 15%', -330, 180);
  ev(2, 10.4, 51.2, 'Germany · YouGov: Weihnachtsmann 46%, Christkind 41%', 70, -110);
  ctx.restore();

  // --- legend while both layers are on screen
  const lg = env(t, TA.santa + 0.4, TA.count - 0.3, 0.4, 0.4) * A;
  if (lg > 0) {
    const w1 = chip(ctx, 'gold: expects Santa', MAP.x0 + 30, MAP.y1 - 44, lg, { color: C.gold, size: 24 });
    chip(ctx, 'violet: children, other traditions', MAP.x0 + 46 + w1, MAP.y1 - 44, lg, { color: '#CDB4FF', size: 24 });
  }
  // --- 37 time zones
  const aZ = prog(t, TA.n37 - 0.2, TA.n37 + 0.2) * A * (1 - prog(zoom, 1.02, 1.2));
  if (aZ > 0) {
    ZONES.forEach((z, i) => {
      const u = prog(t, TA.n37 - 0.2 + i * 0.018, TA.n37 + 0.1 + i * 0.018, E.out3) * aZ, x = mx(cam, z.off * 15);
      ctx.strokeStyle = rgba(C.teal, 0.85 * u); ctx.lineWidth = Number.isInteger(z.off) ? 2 : 1.2;
      ctx.beginPath(); ctx.moveTo(x, MAP.y0 - 4); ctx.lineTo(x, MAP.y0 - 4 - 16 * u); ctx.stroke();
    });
    for (const z of [-11, -8, -5, -3, 0, 3, 5.5, 8, 11, 14]) txt(ctx, (z > 0 ? '+' : z < 0 ? '−' : '') + (Number.isInteger(z) ? Math.abs(z) : '5:30'), mx(cam, z * 15), MAP.y0 + 26, { family: F.mono, size: 19, weight: 500, color: C.dim, align: 'center', alpha: aZ });
  }
  drawMapFrame(ctx, A);

  // --- headlines
  headline(ctx, t, TA.v1 + 0.05, TA.two - 0.15, [{ t: 'First: how many houses?' }]);
  headline(ctx, t, TA.two - 0.1, TA.so - 0.15, [{ t: 'Two years ago, I asked a ' }, { t: 'language model', ...SERIF, color: '#FF9C80' }]);
  headRight(ctx, t, TA.two + 0.3, TA.so - 0.15, [{ t: 'llama3.3 · Christmas 2024 · 720 guesses' }]);
  headline(ctx, t, TA.so - 0.1, TA.grid - 0.25, [{ t: 'So this time: ' }, { t: 'no guessing.', ...SERIF, color: C.gold }]);
  headline(ctx, t, TA.grid - 0.2, TA.kids - 0.25, [{ t: 'Everyone on Earth, to the nearest ' }, { t: 'kilometre', color: '#AFC1FF' }]);
  headRight(ctx, t, TA.grid + 0.4, TA.kids - 0.25, [{ t: (DATA.people / 1e9).toFixed(2) + ' billion people', color: C.ink }]);
  headline(ctx, t, TA.kids - 0.2, TA.evidence - 0.25, [{ t: 'Children aged 3 to 8: ' }, { t: 'believing age', ...SERIF, color: '#CDB4FF' }]);
  headRight(ctx, t, TA.kids + 0.5, TA.evidence - 0.25, [{ t: Math.round(DATA.children / 1e6) + 'M children in ' }, { t: Math.round(DATA.believing / 1e6) + 'M households', color: C.ink }]);
  headline(ctx, t, TA.evidence - 0.2, TA.notsanta - 0.2, [{ t: 'Country by country: who expects ' }, { t: 'Santa', ...SERIF, color: C.gold }, { t: '?' }]);
  const nA = prog(t, TA.austria - 0.15, TA.austria + 0.2), nK = prog(t, TA.kings - 0.15, TA.kings + 0.2), nF = prog(t, TA.frost - 0.15, TA.frost + 0.2);
  headline(ctx, t, TA.notsanta, TA.count - 0.25, [{ t: 'Not the Christ Child. ', a: nA }, { t: 'Not the Three Kings. ', a: nK }, { t: 'Not Grandfather Frost.', a: nF }], { size: 46 });
  if (t > TA.count - 0.2) {
    const al = env(t, TA.count, TA.night - 0.1, 0.4, 0.35), cu = prog(t, TA.n65 - 0.5, TA.n65 + 0.6, E.out3);
    const w1 = rich(ctx, [{ t: million(DATA.total * cu) + ' million', color: C.gold, weight: 800, ls: -2.5 }], HEAD.x, HEAD.y + 6, { size: 84, alpha: al });
    rich(ctx, [{ t: 'households expect Santa', color: C.ink }], HEAD.x + w1 + 24, HEAD.y + 2, { size: 44, weight: 600, ls: -1, alpha: al * prog(t, TA.n65, TA.n65 + 0.4) });
    headRight(ctx, t, TA.n65 + 0.6, TA.n37 - 0.2, [{ t: `plausible range ${Math.floor(DATA.low / 1e6)} to ${Math.ceil(DATA.high / 1e6)} million` }]);
    headRight(ctx, t, TA.n37 - 0.15, TA.night - 0.1, [{ t: ZONES.length + ' time zones', color: C.teal, weight: 700 }]);
  }
}

window.SCENES_A = [sceneHook, sceneCensus];
