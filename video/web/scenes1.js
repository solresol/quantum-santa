'use strict';
// ---------------------------------------------------------------------------
// Act 1: the physics problem (globe), particle vs wave, "a probability distribution".
// ---------------------------------------------------------------------------

const T1 = {
  zero: wt('midnight', 'midnight', 0, 'e') + 0.12,          // the clock strikes 00:00:00
  lune: wt('midnight', "London's"),
  count0: wt('midnight', 'forty-six'), count1: wt('midnight', 'households', 0, 'e'),
  instant: wt('midnight', 'at', 1),
  flash: wt('midnight', 'instant'),
  particle: SEG.wave.s, waveGo: wt('wave', 'wave'),
  whatif: SEG.whatif.s, sweep: SEG.sweep.s,
};

function globeState(t) {
  const A = { cx: 960, cy: 1740, R: 1200, lon: 14, lat: -14 };
  const B = { cx: 1415, cy: 505, R: 440, lon: 3, lat: 42 };
  const Cc = { cx: 1330, cy: 600, R: 1180, lon: -3, lat: 49 };
  const u1 = prog(t, SEG.midnight.s - 0.55, SEG.midnight.s + 0.95, E.io3);
  const u2 = prog(t, SEG.wave.s - 0.7, SEG.wave.s + 0.45, E.io3);
  const g = {};
  for (const k of ['cx', 'cy', 'R', 'lon', 'lat']) g[k] = lerp(lerp(A[k], B[k], u1), Cc[k], u2);
  g.lon -= 0.5 * Math.min(t, SEG.wave.s);                    // slow drift keeps the globe alive
  g.a = 1 - prog(t, T1.whatif - 0.35, T1.whatif + 0.25, E.io2);
  return g;
}

// the classical Santa: hops between households, one at a time
const HOP = 0.105;
function particlePos(t) {
  const k = (t - T1.particle - 0.1) / HOP, i = Math.max(0, Math.floor(k)), f = E.io2(clamp(k - i));
  const D = Globe.dots, pick = n => D[(n * 97 + 13) % D.length];
  const a = pick(i), b = pick(i + 1);
  return { lon: lerp(a.lon, b.lon, f), lat: lerp(a.lat, b.lat, f), hops: i };
}

function sceneGlobe(ctx, t) {
  const g = globeState(t);
  if (g.a <= 0.003) return;
  drawGlobe(ctx, g);
  const proj = Globe.proj, path = d3.geoPath(proj, ctx);
  ctx.save(); ctx.globalAlpha = g.a;

  // UTC+0 slice
  const la = prog(t, T1.lune, T1.lune + 0.6, E.out3);
  if (la > 0) {
    ctx.beginPath(); path(Globe.lune0);
    ctx.fillStyle = rgba(C.teal, 0.09 * la); ctx.fill();
    ctx.strokeStyle = rgba(C.teal, 0.55 * la); ctx.lineWidth = 1.6; ctx.stroke();
    const p = proj([0, 67]);
    if (p && t < SEG.wave.s - 0.4) txt(ctx, 'UTC+0', p[0], p[1] - 14, { family: F.mono, size: 26, weight: 600, color: C.teal, align: 'center', alpha: la * (1 - prog(t, SEG.wave.s - 0.8, SEG.wave.s - 0.4)) });
  }

  // households light up
  const waveT = t - T1.waveGo;
  const pp = t >= T1.particle ? particlePos(Math.min(t, T1.waveGo)) : null;
  const pxy = pp ? proj([pp.lon, pp.lat]) : null;
  const flash = Math.exp(-Math.max(0, t - T1.flash) * 3.2) * (t >= T1.flash ? 1 : 0);
  const zoom = g.R / 440;
  for (const d of Globe.dots) {
    if (!globeVisible(g, d.lon, d.lat)) continue;
    const on = prog(t, T1.count0 + d.d * (T1.count1 - T1.count0) * 0.9, T1.count0 + d.d * (T1.count1 - T1.count0) * 0.9 + 0.25, E.out3);
    if (on <= 0) continue;
    const [x, y] = proj([d.lon, d.lat]);
    let col = C.gold, boost = 1;
    if (pxy && waveT > 0) {                       // the wave front reaches this household
      const dist = Math.hypot(x - pxy[0], y - pxy[1]);
      const hit = prog(waveT, dist / 900, dist / 900 + 0.25, E.out3);
      col = mix(C.gold, C.teal, hit);
      boost = 1 + 1.6 * hit * Math.exp(-Math.max(0, waveT - dist / 900) * 2.2);
    }
    const tw = 0.8 + 0.2 * Math.sin(t * 3 + d.ph);
    const r = d.sz * (0.55 + 0.75 * zoom);
    glow(ctx, x, y, r * (3.6 + 4 * flash) * boost, flash > 0.05 ? mix(col, '#FFFFFF', flash * 0.7) : col, on * (0.16 + 0.2 * flash) * tw * g.a);
    dot(ctx, x, y, r * (1 + 0.35 * flash), mix(col, '#FFFFFF', 0.25 + 0.6 * flash), on * 0.95 * g.a);
  }
  if (flash > 0.01) {                              // "at the same instant"
    const c = proj([0, 52]);
    const rad = (1 - Math.exp(-(t - T1.flash) * 2.4)) * g.R * 1.1;
    ctx.beginPath(); ctx.arc(c[0], c[1], rad, 0, 6.283);
    ctx.strokeStyle = rgba('#FFFFFF', 0.55 * flash); ctx.lineWidth = 3; ctx.stroke();
  }

  // classical Santa: a particle with a hat, visiting one household at a time
  if (pp && pxy) {
    const pa = prog(t, T1.particle, T1.particle + 0.25) * (1 - prog(t, T1.waveGo, T1.waveGo + 0.22));
    if (pa > 0) {
      ctx.beginPath();
      for (let k = 0; k <= 22; k++) {
        const q = particlePos(t - k * 0.016), xy = proj([q.lon, q.lat]);
        k ? ctx.lineTo(xy[0], xy[1]) : ctx.moveTo(xy[0], xy[1]);
      }
      ctx.strokeStyle = rgba(C.red, 0.75 * pa); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
      glow(ctx, pxy[0], pxy[1], 30, C.red, 0.9 * pa);
      dot(ctx, pxy[0], pxy[1], 6.5, '#FFE9E9', pa);
      hat(ctx, pxy[0], pxy[1] - 8, 26, -0.12, pa);
    }
    // ...and the wave, everywhere at once
    if (waveT > 0) {
      for (let k = 0; k < 4; k++) {
        const wtm = waveT - k * 0.32; if (wtm <= 0) continue;
        const rad = wtm * 620, a = Math.exp(-wtm * 1.15) * 0.75;
        ctx.beginPath(); ctx.arc(pxy[0], pxy[1], rad, 0, 6.283);
        ctx.strokeStyle = rgba(C.teal, a); ctx.lineWidth = 2.5; ctx.stroke();
      }
      glow(ctx, pxy[0], pxy[1], 60 + waveT * 240, C.teal, 0.35 * Math.exp(-waveT * 1.5));
    }
  }
  ctx.restore();
}

function sceneHook(ctx, t) {
  const a = env(t, 0, SEG.midnight.s + 0.15, 0.01, 0.4);
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  const o = { size: 152, weight: 800, ls: -5, align: 'center', glow: 'rgba(4,7,20,0.9)', blur: 40 };
  const w = SEG.hook.words;
  rich(ctx, rising(t, [{ t: 'Santa ' }, { t: 'has ' }, { t: 'a' }], [w[0].s - 0.12, w[1].s - 0.06, w[2].s - 0.04]), W / 2, 330, o);
  rich(ctx, rising(t, [{ t: 'physics ', color: C.teal }, { t: 'problem.' }], [w[3].s - 0.04, w[4].s - 0.04]), W / 2, 490, o);
  ctx.restore();
}

function sceneMidnight(ctx, t) {
  const a = env(t, SEG.midnight.s + 0.1, SEG.wave.s - 0.1, 0.5, 0.4);
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  const X = 120;
  // clock
  const dt = t - T1.zero, struck = dt >= 0;
  const sec = struck ? 0 : Math.max(0, 60 + Math.floor(dt));
  const clock = struck ? '00:00:00' : `23:59:${String(sec).padStart(2, '0')}`;
  const pulse = struck ? Math.exp(-dt * 2.5) : 0;
  txt(ctx, struck ? 'DECEMBER 25' : 'DECEMBER 24', X + 4, 236, { family: F.mono, size: 30, weight: 600, ls: 4, color: struck ? C.gold : C.dim });
  txt(ctx, clock, X - 4, 372, { family: F.mono, size: 138, weight: 500, ls: -3, color: mix(C.ink, C.gold, pulse), glow: rgba(C.gold, 0.8 * pulse), blur: 50 });
  // 46,020,000
  const cu = prog(t, T1.count0, T1.count1 - 0.1, E.out3);
  if (cu > 0) {
    const n = cell(0, 55).h + cell(0, 45).h + 0, total = DATA.tzTotal['0.0'];
    txt(ctx, fmt(total * cu), X - 6, 592, { size: 158, weight: 800, ls: -6, color: C.gold, alpha: prog(t, T1.count0, T1.count0 + 0.3) });
    txt(ctx, 'households in London’s time zone', X, 652, { family: F.text, size: 40, weight: 500, color: C.ink, alpha: prog(t, T1.count0 + 0.3, T1.count0 + 0.7) });
    txt(ctx, 'sum of outputs/population-estimate,0,*.json', X + 2, 698, { family: F.mono, size: 22, weight: 400, color: C.faint, alpha: prog(t, T1.count0 + 0.6, T1.count0 + 1.0) });
  }
  // at the same instant.
  const ia = prog(t, T1.instant, T1.instant + 0.45, E.out3);
  if (ia > 0) txt(ctx, 'at the same instant.', X - 4, 852 + (1 - ia) * 24, { family: F.serif, italic: true, size: 128, weight: 400, color: C.ink, alpha: ia });
  ctx.restore();
}

function sceneWave(ctx, t) {
  const a = env(t, SEG.wave.s - 0.05, T1.whatif + 0.05, 0.3, 0.4);
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  const X = 120, w = SEG.wave.words;
  const o = { size: 92, weight: 700, ls: -3 };
  rich(ctx, rising(t, [{ t: 'A ' }, { t: 'particle ', color: C.red }, { t: 'can’t ' }, { t: 'do ' }, { t: 'that.' }], [w[0].s - 0.1, w[1].s - 0.05, w[2].s, w[3].s, w[4].s]), X, 400, o);
  // futile progress counter
  const hops = particlePos(Math.min(t, T1.waveGo)).hops + 1;
  const ca = prog(t, T1.particle + 0.3, T1.particle + 0.6) * (1 - prog(t, T1.waveGo - 0.1, T1.waveGo + 0.2));
  rich(ctx, [{ t: 'visited ', color: C.dim }, { t: String(hops).padStart(2, '0'), color: C.red }, { t: ' of ' + fmt(DATA.tzTotal['0.0']), color: C.dim }], X + 4, 462, { family: F.mono, size: 30, weight: 500, alpha: ca });
  const u = prog(t, T1.waveGo - 0.25, T1.waveGo + 0.2, E.out3);
  if (u > 0) {
    const y = 640 + (1 - u) * 26;
    const w1 = rich(ctx, [{ t: 'A ' }], X, y, { ...o, size: 128, alpha: u });
    const w2 = rich(ctx, [{ t: 'wave ' }], X + w1 + 4, y + 4, { family: F.serif, italic: true, weight: 400, size: 188, color: C.teal, alpha: u, glow: rgba(C.teal, 0.5), blur: 40 });
    rich(ctx, [{ t: 'can.' }], X + w1 + w2 + 8, y, { ...o, size: 128, alpha: prog(t, w[7].s - 0.05, w[7].s + 0.3, E.out3) });
  }
  ctx.restore();
}

// --- "what if Santa is a probability distribution?" ---------------------------------
const PKT = (() => {
  const r = rng(99);
  return Array.from({ length: 170 }, (_, i) => ({ q: (i + 0.5) / 170, j: r(), k: r(), ph: r() * 6.283 }));
})();
// inverse normal CDF (Acklam) for placing sample dots under the curve
function invNorm(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

function sceneWhatIf(ctx, t) {
  const a = env(t, T1.whatif - 0.1, T1.sweep - 0.05, 0.5, 0.45);
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  const w = SEG.whatif.words, tW = s => wt('whatif', s);
  txt(ctx, 'CHRISTMAS 2024  ·  A PROGRAMMER ASKS', W / 2, 148, { family: F.mono, size: 26, weight: 500, ls: 5, color: C.dim, align: 'center', alpha: prog(t, w[0].s, w[0].s + 0.5) });
  const u1 = prog(t, tW('what') - 0.1, tW('what') + 0.4, E.out3);
  txt(ctx, 'What if Santa isn’t a man in a sleigh,', W / 2, 258 + (1 - u1) * 20, { size: 78, weight: 700, ls: -2.5, align: 'center', alpha: u1 });
  const u2 = prog(t, tW('but') - 0.1, tW('but') + 0.4, E.out3);
  rich(ctx, [{ t: 'but a ', size: 78, weight: 700, ls: -2.5 }, { t: 'probability distribution', family: F.serif, italic: true, weight: 400, size: 112, color: C.teal, glow: rgba(C.teal, 0.45), blur: 36 }, { t: '?', size: 78, weight: 700 }],
    W / 2, 372 + (1 - u2) * 20, { align: 'center', alpha: u2 });

  // observation gag: open eye -> he is in one place; closed -> everywhere
  const tOpen = tW('It') + 0.05, tShut = tW("nobody's") - 0.05;
  const open = prog(t, tOpen + 0.1, tOpen + 0.4, E.out3) * (1 - prog(t, tShut, tShut + 0.22, E.io2));
  const gag = E.io3(clamp((t - tOpen - 0.3) / 0.35)) * (1 - E.out3(clamp((t - tShut - 0.12) / 0.7)));
  // before the idea lands he is "a man in a sleigh": one definite place, sliding across the sky
  const classical = 1 - prog(t, tW('but') + 0.05, tW('probability') + 0.45, E.io3);
  const col = Math.max(classical, gag);
  const eyeA = prog(t, tOpen - 0.25, tOpen + 0.1);

  // the wave packet
  const base = 842, x0 = 300, x1 = 1620, mid = 960;
  const sig = lerp(190, 9, col), amp = lerp(290, 330, col);
  const mu = mid + Math.sin((t - T1.whatif) * 1.55 - 0.6) * 400 * classical + 150 * gag;
  const pa = prog(t, T1.whatif + 0.15, T1.whatif + 0.7, E.out3);
  const f = x => {
    const z = (x - mu) / sig;
    const ripple = 1 + (1 - col) * 0.11 * Math.sin((x - mid) / 34 - t * 3.1) + (1 - col) * 0.05 * Math.sin((x - mid) / 61 + t * 1.7);
    return amp * Math.exp(-0.5 * z * z) * ripple * pa;
  };
  ctx.beginPath(); ctx.moveTo(x0, base);
  for (let x = x0; x <= x1; x += 3) ctx.lineTo(x, base - f(x));
  ctx.lineTo(x1, base); ctx.closePath();
  const fg = ctx.createLinearGradient(0, base - 330, 0, base);
  fg.addColorStop(0, rgba(C.teal, 0.3)); fg.addColorStop(1, rgba(C.teal, 0.02));
  ctx.fillStyle = fg; ctx.fill();
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 3) (x === x0 ? ctx.moveTo(x, base - f(x)) : ctx.lineTo(x, base - f(x)));
  ctx.save(); ctx.shadowColor = rgba(C.teal, 0.9); ctx.shadowBlur = 22; ctx.strokeStyle = C.teal; ctx.lineWidth = 3.5; ctx.stroke(); ctx.restore();
  // sample dots: "where you might find him"
  for (const p of PKT) {
    const fl = Math.floor(t * 7 + p.ph);                                   // re-sample a few times a second
    const q = clamp(p.q + 0.02 * Math.sin(fl * 12.9898 + p.ph * 78.233), 0.003, 0.997);
    const x = mu + invNorm(q) * sig;
    if (x < x0 || x > x1) continue;
    const y = base - f(x) * (0.08 + 0.84 * ((p.j + fl * 0.618) % 1));
    dot(ctx, x, y, 2.6 + p.k * 1.6, mix(C.teal, '#FFFFFF', 0.4), pa * (0.25 + 0.5 * p.k));
  }
  ctx.strokeStyle = rgba(C.dim, 0.5 * pa); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x0 - 20, base); ctx.lineTo(x1 + 20, base); ctx.stroke();
  txt(ctx, '←  where Santa is  →', mid, base + 46, { family: F.mono, size: 24, weight: 500, color: C.dim, align: 'center', alpha: pa });
  // hat on the peak
  let peakX = mu, peakY = 0;
  for (let x = mu - 40; x <= mu + 40; x += 2) { const v = f(x); if (v > peakY) { peakY = v; peakX = x; } }
  hat(ctx, peakX, base - peakY - 10, lerp(96, 54, col), -0.1 + 0.03 * Math.sin(t * 2.2), pa);
  if (col > 0.5) { glow(ctx, mu, base - 14, 46, C.red, 0.8 * (col - 0.5) * 2); dot(ctx, mu, base - 14, 9, '#FFE9E9', (col - 0.5) * 2); }

  // the eye
  if (eyeA > 0) {
    const ex = 1600, ey = 590, ew = 100, eh = 56 * open;
    ctx.save(); ctx.globalAlpha *= eyeA; ctx.translate(ex, ey);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (open > 0.1) {
      const almond = new Path2D();
      almond.moveTo(-ew, 0); almond.quadraticCurveTo(0, -eh * 1.75, ew, 0); almond.quadraticCurveTo(0, eh * 1.75, -ew, 0); almond.closePath();
      ctx.fillStyle = '#0B1230'; ctx.fill(almond);
      ctx.save(); ctx.clip(almond);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#0B1230'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.283); ctx.fill();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(9, -9, 5, 0, 6.283); ctx.fill();
      ctx.restore();
      ctx.stroke(almond);
    } else {                                              // closed lid with lashes
      ctx.beginPath(); ctx.moveTo(-ew, -4); ctx.quadraticCurveTo(0, 46, ew, -4); ctx.stroke();
      for (let k = -2; k <= 2; k++) {
        const u = k / 2.6, lx = u * ew, ly = -4 + 25 * (1 - u * u);
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + k * 7, ly + 24); ctx.stroke();
      }
    }
    ctx.restore();
    const lab = open > 0.5 ? 'SOMEONE LOOKS: ONE PLACE' : 'NOBODY WATCHING: EVERYWHERE';
    txt(ctx, lab, ex, ey + 104, { family: F.mono, size: 22, weight: 600, ls: 2, color: open > 0.5 ? C.red : C.teal, align: 'center', alpha: eyeA });
  }
  ctx.restore();
}
