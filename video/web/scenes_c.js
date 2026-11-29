'use strict';
// ---------------------------------------------------------------------------
// Act C: the rule. Add probabilities if anything records which way it went;
// add amplitudes if nothing does. Then: your house or your friend's first?
// ---------------------------------------------------------------------------

const TC = {
  rule: SEG.rule.s, order: SEG.order.s, sw: SEG.switch.s, scale: SEG.scale.s, worlds: SEG.worlds.s,
  alt: wt('rule', "Here's"), qm: wt('rule', 'Quantum'), two: wt('rule', 'two'), records: wt('rule', 'records'), add: wt('rule', 'add'),
  ordinary: wt('rule', "That's"), but: wt('rule', 'But'), nothing: wt('rule', 'nothing'), amps: wt('rule', 'amplitudes'), interfere: wt('rule', 'interfere'),
  did: wt('order', 'Did'), before: wt('order', 'before'), after: wt('order', 'after'), either: wt('order', 'Either'), presents: wt('order', 'presents'),
  ifn: wt('order', 'If'), camera: wt('order', 'camera'), child: wt('order', 'child'), photon: wt('order', 'photon'),
  those: wt('order', 'those'), apart: wt('order', 'apart'), says: wt('order', 'And'), both: wt('order', 'did', 1),
  physicists: wt('switch', 'Physicists'), superpos: wt('switch', 'superposition'),
  houses: wt('scale', 'Sixty-five'), number: wt('scale', 'number'), digits: wt('scale', 'four'), pick: wt('scale', 'pick'), all: wt('scale', 'does'),
};

// --- "So he can't be a particle. Here's the alternative." -----------------------------------------
function sceneAlternative(ctx, t) {
  const a = env(t, TC.rule - 0.05, TC.qm - 0.1, 0.3, 0.35); if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  statement(ctx, t, 'rule', 0, [{ t: 'So ' }, { t: 'he ' }, { t: 'can’t ' }, { t: 'be ' }, { t: 'a ' }, { t: 'particle.', color: C.red }], W / 2, 470, { size: 112, weight: 800, ls: -4 });
  statement(ctx, t, 'rule', 6, [{ t: 'Here’s ' }, { t: 'the ' }, { t: 'alternative.' }], W / 2, 620, { ...SERIF, size: 120, color: C.teal });
  ctx.restore();
}

// --- two ways, recorded or not -----------------------------------------------------------------
function sceneRule(ctx, t) {
  const A = env(t, TC.qm - 0.1, TC.order - 0.05, 0.45, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const src = [300, 600], top = [760, 380], bot = [760, 820], scrX = 1240, y0 = 330, y1 = 870;
  const quantum = prog(t, TC.nothing - 0.1, TC.amps + 0.3, E.io2);                       // 0 = recorded, 1 = nothing records it
  const fringes = prog(t, TC.interfere - 0.3, TC.interfere + 0.7, E.io2);
  const pathsA = prog(t, TC.two - 0.4, TC.two + 0.3, E.out3);

  txt(ctx, 'Quantum mechanics has a rule', HEAD.x, HEAD.y, { size: 60, weight: 700, ls: -2, alpha: prog(t, TC.qm, TC.qm + 0.4) });
  // source, the two ways, the screen
  dot(ctx, src[0], src[1], 14, C.ink, pathsA); glow(ctx, src[0], src[1], 46, C.ink, 0.4 * pathsA);
  const way = (mid, label, ly) => {
    ctx.save(); ctx.globalAlpha *= pathsA;
    ctx.strokeStyle = rgba(mix('#8FA8FF', C.teal, quantum), 0.9); ctx.lineWidth = 3; ctx.setLineDash([3, 9]);
    ctx.beginPath(); ctx.moveTo(src[0], src[1]); ctx.quadraticCurveTo(mid[0], mid[1] + (mid[1] < 600 ? -120 : 120), scrX, 600); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, label, mid[0], ly, { family: F.mono, size: 26, weight: 600, color: C.dim, align: 'center' });
    ctx.restore();
  };
  way(top, 'one way', 316); way(bot, 'the other way', 912);
  const along = (mid, u) => {                              // point on the curved way at parameter u
    const cy = mid[1] + (mid[1] < 600 ? -120 : 120), v = 1 - u;
    return [v * v * src[0] + 2 * v * u * mid[0] + u * u * scrX, v * v * src[1] + 2 * v * u * cy + u * u * 600];
  };
  // things going one way or the other (recorded), or waves going both (not recorded)
  for (let k = 0; k < 7; k++) {
    const ph = ((t * 0.55 + k / 7) % 1);
    for (const [mid, sel] of [[top, 0], [bot, 1]]) {
      const [x, y] = along(mid, ph);
      const classical = (Math.floor(t * 0.55 + k / 7) * 31 + k * 17) % 2 === sel ? 1 : 0;
      const a = pathsA * lerp(classical, 0.75, quantum);
      if (a <= 0.01) continue;
      glow(ctx, x, y, lerp(18, 30, quantum), mix(C.gold, C.teal, quantum), 0.8 * a);
      dot(ctx, x, y, lerp(6, 4, quantum), '#FFFFFF', a);
    }
  }
  // the recorder: watching, then not
  const eyeA = prog(t, TC.records - 0.25, TC.records + 0.15, E.out3);
  const open = 1 - prog(t, TC.nothing - 0.15, TC.nothing + 0.2, E.io2);
  for (const mid of [top, bot]) {
    const [x, y] = along(mid, 0.5);
    eye(ctx, x, y + (mid[1] < 600 ? -74 : 74), 46, open, eyeA * (1 - 0.6 * quantum), open > 0.5 ? C.gold : C.dim);
  }
  txt(ctx, open > 0.5 ? 'something records which way' : 'nothing records which way', 760, 610, { family: F.mono, size: 26, weight: 600, color: open > 0.5 ? C.gold : C.teal, align: 'center', alpha: eyeA });
  // screen and what arrives
  const scrA = prog(t, TC.add - 0.6, TC.add - 0.1, E.out3);
  ctx.strokeStyle = rgba(C.ink, 0.9 * scrA); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(scrX, y0); ctx.lineTo(scrX, y1); ctx.stroke();
  const dist = prog(t, TC.add - 0.15, TC.add + 0.5, E.out3);
  if (dist > 0) {
    const P = y => {
      const z1 = (y - 520) / 95, z2 = (y - 680) / 95, env_ = 0.5 * (Math.exp(-0.5 * z1 * z1) + Math.exp(-0.5 * z2 * z2));
      const zz = (y - 600) / 150, q = Math.exp(-0.5 * zz * zz) * (1 + Math.cos((y - 600) / 13.5)) * 0.62;
      return lerp(env_, q, fringes);
    };
    ctx.beginPath(); ctx.moveTo(scrX + 6, y0);
    for (let y = y0; y <= y1; y += 2) ctx.lineTo(scrX + 6 + 330 * P(y) * dist, y);
    ctx.lineTo(scrX + 6, y1); ctx.closePath();
    const col = mix(C.gold, C.teal, quantum);
    const g = ctx.createLinearGradient(scrX, 0, scrX + 340, 0); g.addColorStop(0, rgba(col, 0.12)); g.addColorStop(1, rgba(col, 0.6));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  }
  // the rule itself
  const fy = 270;
  const f1 = env(t, TC.add - 0.2, TC.amps - 0.1, 0.35, 0.3), f2 = prog(t, TC.amps - 0.05, TC.amps + 0.35, E.out3);
  rich(ctx, [{ t: 'add the ', color: C.ink }, { t: 'probabilities', color: C.gold }], 1650, fy - 62, { size: 44, weight: 700, ls: -1, align: 'right', alpha: f1 });
  txt(ctx, 'P = P₁ + P₂', 1650, fy, { family: F.mono, size: 40, weight: 600, color: C.gold, align: 'right', alpha: f1 });
  txt(ctx, 'ordinary life', 1650, fy + 46, { ...SERIF, size: 44, color: C.dim, align: 'right', alpha: env(t, TC.ordinary - 0.1, TC.amps - 0.1, 0.3, 0.3) });
  rich(ctx, [{ t: 'add the ', color: C.ink }, { t: 'amplitudes', color: C.teal }], 1650, fy - 62, { size: 44, weight: 700, ls: -1, align: 'right', alpha: f2 });
  txt(ctx, 'P = |ψ₁ + ψ₂|²', 1650, fy, { family: F.mono, size: 40, weight: 600, color: C.teal, align: 'right', alpha: f2 });
  txt(ctx, 'they interfere, like waves', 1650, fy + 46, { ...SERIF, size: 44, color: C.teal, align: 'right', alpha: prog(t, TC.interfere - 0.1, TC.interfere + 0.3) });
  ctx.restore();
}

// --- your house first, or your friend's? ---------------------------------------------------------
function history(ctx, t, y, youFirst, a, o = {}) {
  if (a <= 0.003) return;
  const xYou = 640, xFriend = 1280, s = 150;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = rgba(C.faint, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(380, y); ctx.lineTo(1540, y); ctx.stroke();
  house(ctx, xYou, y, s); house(ctx, xFriend, y, s);
  if (!o.noLabels) {
    txt(ctx, 'YOU', xYou, y + 46, { family: F.mono, size: 26, weight: 700, ls: 3, align: 'center' });
    txt(ctx, 'YOUR FRIEND', xFriend, y + 46, { family: F.mono, size: 26, weight: 700, ls: 3, align: 'center' });
  }
  const col = o.color || (youFirst ? C.teal : C.gold), a1 = youFirst ? xYou : xFriend, a2 = youFirst ? xFriend : xYou;
  // the order: 1 then 2
  const ty = y - s * 1.55, bow = y - s * 2.35;
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 40 * (a2 > a1 ? 1 : -1);
  ctx.beginPath(); ctx.moveTo(a1, ty); ctx.quadraticCurveTo((a1 + a2) / 2, bow, a2, ty); ctx.stroke(); ctx.setLineDash([]);
  for (const [x, n] of [[a1, '1'], [a2, '2']]) {
    dot(ctx, x, ty, 24, '#050A1E'); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, ty, 24, 0, 6.283); ctx.stroke();
    txt(ctx, n, x, ty + 11, { family: F.mono, size: 30, weight: 700, color: col, align: 'center' });
  }
  // Santa on his way
  const ph = (t * 0.5 + (o.phase || 0)) % 1, v = 1 - ph;
  const sx = v * v * a1 + 2 * v * ph * (a1 + a2) / 2 + ph * ph * a2, sy = v * v * ty + 2 * v * ph * bow + ph * ph * ty;
  glow(ctx, sx, sy, 30, C.red, 0.8); dot(ctx, sx, sy, 7, '#FFE9E9'); hat(ctx, sx, sy - 9, 30, -0.1);
  const pa = o.presents ?? 0;
  gift(ctx, xYou + 100, y, 46, pa); gift(ctx, xFriend + 100, y, 46, pa);
  if (o.tag) txt(ctx, o.tag, 384, y - s * 1.9, { family: F.mono, size: 26, weight: 600, color: col });
  ctx.restore();
}
function noRecord(ctx, x, y, kind, a) {                   // a witness that was not there
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  ctx.strokeStyle = C.ink; ctx.fillStyle = C.ink; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 'camera') { rr(ctx, -34, -20, 68, 46, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 3, 13, 0, 6.283); ctx.stroke(); ctx.fillRect(-14, -30, 28, 10); }
  if (kind === 'child') eye(ctx, 0, 2, 36, 1, 1);
  if (kind === 'photon') { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const px = -36 + i * 1.1, py = 9 * Math.sin(i / 4.2); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.beginPath(); ctx.moveTo(40, 6); ctx.lineTo(26, -6); ctx.lineTo(27, 12); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-44, 40); ctx.lineTo(44, -40); ctx.stroke();
  ctx.restore();
}
function sceneOrder(ctx, t) {
  const A = env(t, TC.order - 0.05, TC.sw - 0.05, 0.45, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const merge = prog(t, TC.those - 0.1, TC.apart + 0.3, E.io3);
  const yA = lerp(455, 650, merge), yB = lerp(850, 650, merge);
  const pres = prog(t, TC.presents - 0.35, TC.presents + 0.15, E.outBack);
  const aA = prog(t, TC.before - 0.5, TC.before - 0.1, E.out3), aB = prog(t, TC.after - 0.3, TC.after + 0.1, E.out3);
  const both = prog(t, TC.both - 0.2, TC.both + 0.3);
  history(ctx, t, yA, true, aA * lerp(1, 0.75, merge), { presents: Math.min(1, pres), tag: merge < 0.5 ? 'your house first' : '', color: mix(C.teal, '#FFFFFF', 0.25 * both) });
  history(ctx, t, yB, false, aB * lerp(1, 0.75, merge), { presents: Math.min(1, pres), tag: merge < 0.5 ? 'your friend’s first' : '', phase: 0.5, noLabels: merge > 0.5, color: mix(C.gold, '#FFFFFF', 0.25 * both) });
  // nothing recorded the order
  const xs = 1700;
  noRecord(ctx, xs, 300, 'camera', env(t, TC.camera - 0.15, TC.says + 0.2, 0.25, 0.4));
  noRecord(ctx, xs, 450, 'child', env(t, TC.child - 0.15, TC.says + 0.2, 0.25, 0.4));
  noRecord(ctx, xs, 600, 'photon', env(t, TC.photon - 0.3, TC.says + 0.2, 0.25, 0.4));
  // headlines
  headline(ctx, t, TC.did - 0.3, TC.either - 0.2, [{ t: 'Your house first, or your friend’s?' }], { size: 60 });
  headline(ctx, t, TC.either - 0.15, TC.ifn - 0.2, [{ t: 'Either way: ' }, { t: 'presents under both trees', color: C.red }], { size: 60 });
  headline(ctx, t, TC.ifn - 0.15, TC.those - 0.2, [{ t: 'If ' }, { t: 'nothing', ...SERIF, size: 78, color: C.teal }, { t: ' recorded the order…' }], { size: 60 });
  headline(ctx, t, TC.those - 0.15, TC.says - 0.1, [{ t: '…the two histories can’t be told apart' }], { size: 60 });
  if (both > 0) rich(ctx, rising(t, [{ t: 'He ', size: 92, weight: 800, ls: -3 }, { t: 'did ', size: 92, weight: 800, ls: -3 }, { t: 'both.', ...SERIF, size: 150, color: C.teal, glow: rgba(C.teal, 0.5), blur: 40 }], [TC.both - 0.35, TC.both - 0.1, TC.both + 0.15], 0.35, 24), HEAD.x, HEAD.y + 26, {});
  ctx.restore();
}

// --- the quantum switch ---------------------------------------------------------------------------
function sceneSwitch(ctx, t) {
  const A = env(t, TC.sw - 0.05, TC.scale - 0.05, 0.4, 0.4); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  txt(ctx, 'Less mad than it sounds', HEAD.x, HEAD.y, { size: 60, weight: 700, ls: -2 });
  const px = 260, py = 220, pw = 1400, ph = 620;
  panel(ctx, px, py, pw, ph);
  txt(ctx, 'THE QUANTUM SWITCH', px + 50, py + 70, { family: F.mono, size: 28, weight: 700, ls: 5, color: C.teal });
  // one photon, two operations, both orders
  const bx = [px + 520, px + 880], cy = py + 300, pa = prog(t, TC.physicists - 0.2, TC.physicists + 0.4, E.out3);
  const box = (x, label) => { rr(ctx, x - 70, cy - 70, 140, 140, 18); ctx.fillStyle = '#16224F'; ctx.fill(); ctx.strokeStyle = '#8FA8FF'; ctx.lineWidth = 3; ctx.stroke(); txt(ctx, label, x, cy + 22, { size: 64, weight: 800, align: 'center' }); };
  const route = (first, second, bow, col, off) => {
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 60;
    ctx.beginPath(); ctx.moveTo(px + 150, cy); ctx.bezierCurveTo(px + 300, cy + bow, first - 120, cy + bow, first, cy + bow * 0.55);
    ctx.bezierCurveTo(first + 150, cy + bow * 1.9, second - 150, cy - bow * 1.9, second, cy - bow * 0.55);
    ctx.bezierCurveTo(second + 160, cy - bow, px + pw - 320, cy - bow, px + pw - 150, cy); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, off, px + 330, cy + bow * 1.25 + (bow > 0 ? 34 : -14), { family: F.mono, size: 26, weight: 600, color: col, align: 'center' });
  };
  ctx.save(); ctx.globalAlpha *= pa;
  route(bx[0], bx[1], -92, C.teal, 'A, then B');
  route(bx[1], bx[0], 92, C.gold, 'B, then A');
  box(bx[0], 'A'); box(bx[1], 'B');
  glow(ctx, px + 150, cy, 40, C.ink, 0.6); dot(ctx, px + 150, cy, 11, C.ink);
  txt(ctx, 'one photon', px + 150, cy + 60, { family: F.mono, size: 24, weight: 500, color: C.dim, align: 'center' });
  glow(ctx, px + pw - 150, cy, 40, C.teal, 0.6); dot(ctx, px + pw - 150, cy, 11, C.ink);
  ctx.restore();
  const sa = prog(t, TC.superpos - 0.3, TC.superpos + 0.2, E.out3);
  rich(ctx, [{ t: 'the order of two operations, in ' }, { t: 'superposition', ...SERIF, size: 66, color: C.teal }], px + 50, py + 510, { size: 44, weight: 700, ls: -1, alpha: sa });
  txt(ctx, 'Procopio et al., Nature Communications (2015)  ·  Rubino et al., Science Advances (2017)', px + 50, py + 566, { family: F.mono, size: 23, weight: 500, color: C.dim, alpha: sa });
  ctx.restore();
}

// --- every order at once ----------------------------------------------------------------------------
// digits in N! for the N households on screen (Stirling's series; exact to the last digit at this size)
const ORDER_DIGITS = (() => { const n = DATA.total; return Math.floor((n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n)) / Math.LN10) + 1; })();
const TOWN = (() => { const r = rng(4711); return Array.from({ length: 64 }, () => [150 + r() * 1620, 300 + r() * 600]); })();
function sceneScale(ctx, t) {
  const A = env(t, TC.scale - 0.05, TC.worlds - 0.05, 0.4, 0.45); if (A <= 0.003) return;
  ctx.save(); ctx.globalAlpha = A;
  const all = prog(t, TC.all - 0.2, TC.all + 0.6, E.io2), pick = env(t, TC.pick - 0.4, TC.all - 0.05, 0.3, 0.3);
  // many delivery orders drawn over each other
  const nRoutes = Math.round(lerp(3, 26, prog(t, TC.houses, TC.digits + 1.2)));
  const step = Math.floor(t * 9);
  for (let k = 0; k < nRoutes; k++) {
    const r = rng((step + k) * 2654435 + k * 97), order = TOWN.map((_, i) => i).sort(() => r() - 0.5);
    ctx.beginPath(); order.forEach((i, j) => (j ? ctx.lineTo(TOWN[i][0], TOWN[i][1]) : ctx.moveTo(TOWN[i][0], TOWN[i][1])));
    ctx.strokeStyle = rgba(C.teal, lerp(0.085, 0.16, all)); ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (pick > 0) {                                          // one particular order, for a moment
    const r = rng(99), order = TOWN.map((_, i) => i).sort(() => r() - 0.5);
    ctx.beginPath(); order.forEach((i, j) => (j ? ctx.lineTo(TOWN[i][0], TOWN[i][1]) : ctx.moveTo(TOWN[i][0], TOWN[i][1])));
    ctx.strokeStyle = rgba(C.red, 0.85 * pick); ctx.lineWidth = 3; ctx.stroke();
  }
  for (const [x, y] of TOWN) { glow(ctx, x, y, 16 + 22 * all, mix(C.gold, C.teal, all), 0.5); dot(ctx, x, y, 5, '#FFF3D6'); }
  // the count
  const nA = prog(t, TC.number - 0.3, TC.number + 0.2, E.out3), dA = prog(t, TC.digits - 0.2, TC.digits + 0.3, E.out3);
  if (nA > 0) {
    rr(ctx, 240, 420, 1440, 300, 26); ctx.fillStyle = rgba('#050A1E', 0.86 * nA); ctx.fill(); ctx.strokeStyle = rgba(C.panelEdge, nA); ctx.lineWidth = 1.5; ctx.stroke();
    rich(ctx, [{ t: fmt(DATA.total) + '!', family: F.mono, size: 84, weight: 700, color: C.ink }, { t: '  possible orders', size: 48, weight: 600, color: C.dim }], W / 2, 530, { align: 'center', alpha: nA });
    rich(ctx, [{ t: 'a number with ', size: 52, weight: 600 }, { t: fmt(ORDER_DIGITS), size: 84, weight: 800, ls: -2.5, color: C.teal }, { t: ' digits', size: 52, weight: 600 }], W / 2, 650, { align: 'center', alpha: dA });
  }
  headline(ctx, t, TC.scale + 0.05, TC.pick - 0.3, [{ t: 'Now scale it up' }], { size: 60 });
  headline(ctx, t, TC.pick - 0.25, TC.all - 0.15, [{ t: 'He doesn’t pick ' }, { t: 'one.', color: C.red }], { size: 60 });
  headline(ctx, t, TC.all - 0.1, TC.worlds - 0.1, [{ t: 'He does ' }, { t: 'all of them.', ...SERIF, size: 84, color: C.teal }], { size: 60 });
  ctx.restore();
}

window.SCENES_C = [sceneAlternative, sceneRule, sceneOrder, sceneSwitch, sceneScale];
