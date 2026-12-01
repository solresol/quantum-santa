'use strict';
// ---------------------------------------------------------------------------
// Background, the orthographic globe (opening scenes) and the flat
// "time zone x latitude" map that carries the rest of the film.
// ---------------------------------------------------------------------------

// --- data lookups ------------------------------------------------------------
const ZONES = DATA.zones;                               // UTC offsets, east to west
const PHYS = DATA.physics;
const tzName = tz => {
  const a = Math.abs(tz), h = Math.floor(a), m = Math.round((a - h) * 60);
  return `UTC${tz < 0 ? '\u2212' : '+'}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
};

// --- the night ------------------------------------------------------------------
// Children are asleep from 22:00 to 06:00 local time. T counts hours from the first bedtime
// (22:00 at UTC+14); zone z is open for T in [14 - z, 14 - z + 8], fading in and out smoothly
// exactly as in santa_physics.py.
const NIGHT = 8, T_END = (ZONES[0].off - ZONES[ZONES.length - 1].off) + NIGHT;
const nightW = (off, T) => { const u = (T - (ZONES[0].off - off)) / NIGHT; return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0; };
// where the probability is centred at time T: [lat, lon] of the mean position vector
function centroid(T) {
  let x = 0, y = 0, z = 0, w = 0;
  for (const zn of ZONES) {
    const k = zn.n * nightW(zn.off, T); if (k <= 0) continue;
    const la = zn.lat * Math.PI / 180, lo = zn.lon * Math.PI / 180;
    x += k * Math.cos(la) * Math.cos(lo); y += k * Math.cos(la) * Math.sin(lo); z += k * Math.sin(la); w += k;
  }
  if (w <= 0) return null;
  return [Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI, Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y, z) / w];
}

// --- background ----------------------------------------------------------------
const STARS = (() => {
  const r = rng(42);
  return Array.from({ length: 340 }, () => ({ x: r() * W, y: r() * H, s: 0.5 + r() * r() * 1.6, p: r() * 6.283, f: 0.4 + r() * 1.4, a: 0.12 + r() * 0.5 }));
})();
let GRAIN = null;
function initGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256;
  const g = GRAIN.getContext('2d'), im = g.createImageData(256, 256), r = rng(7);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.floor(r() * 255); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
}
function drawBG(ctx, t) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.38, 60, W * 0.5, H * 0.5, W * 0.72);
  g.addColorStop(0, '#0C1640'); g.addColorStop(0.55, '#070C26'); g.addColorStop(1, '#03050F');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    const a = s.a * (0.62 + 0.38 * Math.sin(t * s.f + s.p));
    ctx.globalAlpha = a; ctx.fillStyle = '#DCE4FF';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawGrain(ctx, t) {       // fine dither: hides banding in the dark gradients
  const f = Math.round(t * 30), ox = (f * 73) % 256, oy = (f * 151) % 256;
  ctx.save(); ctx.globalAlpha = 0.028; ctx.globalCompositeOperation = 'overlay';
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.restore();
}

// --- globe -----------------------------------------------------------------------
const Globe = {};
function lune(l0, l1) {
  const pts = [];
  for (let la = -88; la <= 88; la += 2) pts.push([l0, la]);
  for (let la = 88; la >= -88; la -= 2) pts.push([l1, la]);
  pts.push(pts[0]);
  const poly = { type: 'Polygon', coordinates: [pts] };
  if (d3.geoArea(poly) > 2 * Math.PI) poly.coordinates[0].reverse();
  return poly;
}
function initGlobe(world110) {
  Globe.land = topojson.feature(world110, world110.objects.land);
  Globe.grat = d3.geoGraticule().step([15, 10])();      // meridians every 15 degrees = one hour of time zone
  Globe.proj = d3.geoOrthographic().clipAngle(90).precision(0.3);
  // every one-degree cell of the census, brightness by households (log scale)
  Globe.cells = DATA.cells.map(([lat, lon, zi, n]) => ({ lat, lon, zi, n, b: clamp((Math.log10(n) - 1.3) / 3.6) }))
    .filter(c => c.b > 0);
}
// household lights on the globe; weight(cell) may dim or recolour them
function drawGlobeLights(ctx, g, alpha = 1, color = C.gold, weight = null) {
  if (alpha <= 0.003) return;
  const proj = Globe.proj, k = Math.max(0.8, g.R / 420);
  ctx.save();
  ctx.fillStyle = color;
  for (const c of Globe.cells) {
    if (!globeVisible(g, c.lon, c.lat)) continue;
    const w = weight ? weight(c) : 1; if (w <= 0.003) continue;
    const [x, y] = proj([c.lon, c.lat]);
    const fore = Math.cos(d3.geoDistance([c.lon, c.lat], [g.lon, g.lat]));          // lights thin out towards the limb
    ctx.globalAlpha = Math.min(1, alpha * g.a * w * (0.12 + 0.78 * c.b * c.b) * (0.35 + 0.65 * fore));
    ctx.beginPath(); ctx.arc(x, y, (0.7 + 1.5 * c.b) * k * (0.45 + 0.55 * fore), 0, 6.283); ctx.fill();
  }
  ctx.restore();
}
function drawGlobe(ctx, g) {
  if (g.a <= 0.003) return;
  const { cx, cy, R } = g;
  Globe.proj.scale(R).translate([cx, cy]).rotate([-g.lon, -g.lat]);
  const path = d3.geoPath(Globe.proj, ctx);
  ctx.save();
  ctx.globalAlpha = g.a;
  const ag = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.2);
  ag.addColorStop(0, rgba('#4E7CFF', 0.34)); ag.addColorStop(0.3, rgba('#4E7CFF', 0.1)); ag.addColorStop(1, rgba('#4E7CFF', 0));
  ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, R * 1.2, 0, 6.283); ctx.fill();
  const sg = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.36, R * 0.05, cx, cy, R);
  sg.addColorStop(0, '#13225E'); sg.addColorStop(0.6, '#0A1338'); sg.addColorStop(1, '#050A22');
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = sg; ctx.fill();
  ctx.beginPath(); path(Globe.grat); ctx.strokeStyle = rgba('#93A6FF', 0.075); ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); path(Globe.land); ctx.fillStyle = '#1C2B6A'; ctx.fill();
  ctx.strokeStyle = rgba('#6880E6', 0.6); ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = rgba('#8FA8FF', 0.35); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}
const globeVisible = (g, lon, lat) => d3.geoDistance([lon, lat], [g.lon, g.lat]) < Math.PI / 2 - 0.03;

// --- flat map ----------------------------------------------------------------------
// x is longitude = UTC offset x 15 degrees (as make_sqlite_database.py does), running from
// UTC-12 on the left to UTC+14 on the right, so the Pacific is drawn twice: UTC+13/+14
// are the same ocean as UTC-11/-10, one calendar day ahead.
const MAP = { x0: 110, x1: 1810, y0: 160, y1: 916, lonMin: -187.5, lonMax: 217.5 };
MAP.s0 = (MAP.x1 - MAP.x0) / (MAP.lonMax - MAP.lonMin);
MAP.cx = (MAP.x0 + MAP.x1) / 2; MAP.cy = (MAP.y0 + MAP.y1) / 2;
const CAM0 = { lon: 15, lat: 0, s: MAP.s0 };
const mx = (cam, lon) => MAP.cx + (lon - cam.lon) * cam.s;
const my = (cam, lat) => MAP.cy - (lat - cam.lat) * cam.s;
const camMix = (a, b, u) => ({ lon: lerp(a.lon, b.lon, u), lat: lerp(a.lat, b.lat, u), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), u)) });

// Planar path in "degree space" (x = lon, y = -lat). Rings that cross the antimeridian are
// unwrapped so they stay continuous (the map draws copies at +/-360 anyway); rings that wrap
// right around a pole (Antarctica) are closed along that pole.
function polyPath(fc) {
  const p = new Path2D();
  const geoms = fc.type === 'FeatureCollection' ? fc.features.map(f => f.geometry) : [fc.geometry || fc];
  for (const geom of geoms) {
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    for (const poly of polys) for (const ring of poly) {
      let off = 0, prev = null, sumLon = 0, sumLat = 0;
      const pts = ring.map(([lo, la]) => {
        if (prev !== null && Math.abs(lo - prev) > 180) off += lo < prev ? 360 : -360;
        prev = lo; sumLon += lo + off; sumLat += la;
        return [lo + off, la];
      });
      if (Math.abs(pts[pts.length - 1][0] - pts[0][0]) > 180) {
        const pole = sumLat < 0 ? -90 : 90;
        pts.push([pts[pts.length - 1][0], pole], [pts[0][0], pole]);
      }
      const shift = -360 * Math.round(sumLon / pts.length / 360);
      pts.forEach(([lo, la], i) => (i ? p.lineTo(lo + shift, -la) : p.moveTo(lo + shift, -la)));
      p.closePath();
    }
  }
  return p;
}
function linePath(geom) {
  const p = new Path2D();
  for (const line of geom.coordinates) {
    let prev = null;
    for (const [lo, la] of line) {
      if (!prev || Math.abs(lo - prev) > 180) p.moveTo(lo, -la); else p.lineTo(lo, -la);
      prev = lo;
    }
  }
  return p;
}
function initMap(world110, world50) {
  MAP.land110 = polyPath(topojson.feature(world110, world110.objects.land));
  MAP.land50 = polyPath(topojson.feature(world50, world50.objects.land));
  MAP.border50 = linePath(topojson.mesh(world50, world50.objects.countries, (a, b) => a !== b));
}
function mapClip(ctx) { rr(ctx, MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0, 20); ctx.clip(); }
// o: alpha, land (0..1), borders (0..1), ocean (0..1)
function drawMapBase(ctx, cam, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0.003) return;
  ctx.save();
  ctx.globalAlpha = a;
  mapClip(ctx);
  ctx.fillStyle = rgba(C.ocean, (o.ocean ?? 1) * 0.92); ctx.fillRect(MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0);
  const landA = o.land ?? 1;
  if (landA > 0.003) {
    const hi = cam.s > MAP.s0 * 1.5;
    const visMin = cam.lon - (MAP.cx - MAP.x0) / cam.s, visMax = cam.lon + (MAP.x1 - MAP.cx) / cam.s;
    for (const off of [-360, 0, 360]) {
      if (off + 180 < visMin || off - 180 > visMax) continue;
      ctx.save();
      ctx.translate(MAP.cx - cam.lon * cam.s + off * cam.s, MAP.cy + cam.lat * cam.s);
      ctx.scale(cam.s, cam.s);
      ctx.globalAlpha = a * landA;
      ctx.fillStyle = C.land; ctx.fill(hi ? MAP.land50 : MAP.land110);
      ctx.lineWidth = 1.2 / cam.s; ctx.strokeStyle = rgba(C.landEdge, 0.9); ctx.stroke(hi ? MAP.land50 : MAP.land110);
      const ba = (o.borders ?? 0) * landA;
      if (ba > 0.003) { ctx.globalAlpha = a * ba; ctx.lineWidth = 0.9 / cam.s; ctx.strokeStyle = rgba('#4A5DA8', 0.7); ctx.stroke(MAP.border50); }
      ctx.restore();
    }
  }
  ctx.restore();
}
function drawMapFrame(ctx, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  rr(ctx, MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0, 20);
  ctx.lineWidth = 1.5; ctx.strokeStyle = rgba('#3A4A8C', 0.8); ctx.stroke();
  ctx.restore();
}

// --- quarter-degree map layers ---------------------------------------------------------
const LAYER = {};
function loadImage(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
async function initLayers() {
  for (const name of ['pop', 'believe', 'santa']) {
    const im = await loadImage(`${window.ASSETS || ''}layer_${name}.png`);
    const sharp = document.createElement('canvas'); sharp.width = im.width; sharp.height = im.height;
    sharp.getContext('2d').drawImage(im, 0, 0);
    const bloom = document.createElement('canvas'); bloom.width = im.width; bloom.height = im.height;
    const bc = bloom.getContext('2d'); bc.filter = 'blur(2.5px)'; bc.drawImage(im, 0, 0);
    LAYER[name] = { sharp, bloom };
  }
  // one teal canvas per UTC offset, cut from the Santa layer with the zone index image
  const zim = await loadImage((window.ASSETS || '') + 'layer_zone.png');
  const zc = document.createElement('canvas'); zc.width = zim.width; zc.height = zim.height;
  const zctx = zc.getContext('2d'); zctx.drawImage(zim, 0, 0);
  const zid = zctx.getImageData(0, 0, zc.width, zc.height).data;
  const sd = LAYER.santa.sharp.getContext('2d').getImageData(0, 0, zc.width, zc.height).data;
  const W4 = zc.width, H4 = zc.height;
  LAYER.zones = ZONES.map((zn, i) => {
    let x0 = W4, x1 = -1, y0 = H4, y1 = -1;
    for (let y = 0; y < H4; y++) for (let x = 0; x < W4; x++) if (zid[(y * W4 + x) * 4] === i + 1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'), im = cx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = ((y + y0) * W4 + x + x0) * 4;
      if (zid[p] !== i + 1) continue;
      const q = (y * w + x) * 4;
      im.data[q] = 110; im.data[q + 1] = 245; im.data[q + 2] = 215; im.data[q + 3] = sd[p + 3];
    }
    cx.putImageData(im, 0, 0);
    const gold = document.createElement('canvas'); gold.width = w; gold.height = h;      // same households in gold
    const gx = gold.getContext('2d'); gx.drawImage(cv, 0, 0); gx.globalCompositeOperation = 'source-in'; gx.fillStyle = 'rgb(255,205,110)'; gx.fillRect(0, 0, w, h);
    const bl = document.createElement('canvas'); bl.width = w + 16; bl.height = h + 16;
    const bx = bl.getContext('2d'); bx.filter = 'blur(3px)'; bx.drawImage(cv, 8, 8);
    return { cv, bl, gold, lon: -180 + x0 * 0.25, lat: 90 - y0 * 0.25, w: w * 0.25, h: h * 0.25 };
  });
}
function drawWrapped(ctx, cam, img, lon, lat, wdeg, hdeg) {
  for (const off of [-360, 0, 360]) {
    const x = mx(cam, lon + off), w = wdeg * cam.s;
    if (x + w < MAP.x0 || x > MAP.x1) continue;
    ctx.drawImage(img, x, my(cam, lat), w, hdeg * cam.s);
  }
}
// name: 'pop' | 'believe' | 'santa'; drawn additively inside the map viewport
function drawLayer(ctx, cam, name, alpha, glowBoost = 0.7, mode = 'lighter') {
  if (alpha <= 0.003) return;
  const L = LAYER[name];
  ctx.save(); mapClip(ctx); ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = Math.min(1, alpha * glowBoost); drawWrapped(ctx, cam, L.bloom, -180, 90, 360, 180);
  ctx.globalAlpha = Math.min(1, alpha); drawWrapped(ctx, cam, L.sharp, -180, 90, 360, 180);
  ctx.restore();
}
// the households of one UTC offset: teal for probability, or gold for plain households
function drawZone(ctx, cam, i, alpha, gold = false) {
  const z = LAYER.zones[i]; if (!z || alpha <= 0.003) return;
  ctx.save(); mapClip(ctx); ctx.globalCompositeOperation = 'lighter';
  if (!gold) { ctx.globalAlpha = Math.min(1, alpha * 0.9); drawWrapped(ctx, cam, z.bl, z.lon - 2, z.lat + 2, z.w + 4, z.h + 4); }
  ctx.globalAlpha = Math.min(1, alpha); drawWrapped(ctx, cam, gold ? z.gold : z.cv, z.lon, z.lat, z.w, z.h);
  ctx.restore();
}
