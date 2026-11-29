'use strict';
// ---------------------------------------------------------------------------
// Background, the orthographic globe (opening scenes) and the flat
// "time zone x latitude" map that carries the rest of the film.
// ---------------------------------------------------------------------------

// --- data lookups ------------------------------------------------------------
const CELL = {};
for (const c of DATA.cells) CELL[c.tz + ',' + c.lat] = c;
const cell = (tz, lat) => CELL[tz + ',' + lat];
const TZS = DATA.tzs, LATS = DATA.lats;
const tzName = tz => {
  const a = Math.abs(tz), h = Math.floor(a), m = Math.round((a - h) * 60);
  return `UTC${tz < 0 ? '−' : '+'}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
};
const blobR = h => (h > 0 ? 2.4 + Math.sqrt(h / 25e6) * 44 : 0);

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
  Globe.lune0 = lune(-7.5, 7.5);
  // one dot per 150,000 households the model placed in UTC+0, scattered on land inside each cell
  const r = rng(2024), dots = [];
  for (const lat of LATS) {
    const c = cell(0, lat); if (!c || !c.h) continue;
    const n = Math.max(1, Math.round(c.h / 1.5e5));
    for (let i = 0; i < n; i++) {
      let p = null;
      for (let k = 0; k < 60 && !p; k++) {
        const q = [-7.5 + r() * 15, lat - 5 + r() * 10];
        if (d3.geoContains(Globe.land, q)) p = q;
      }
      if (!p) p = [-7.5 + r() * 15, lat - 5 + r() * 10];
      dots.push({ lon: p[0], lat: p[1], d: r(), ph: r() * 6.283, sz: 0.8 + r() * 0.7 });
    }
  }
  Globe.dots = dots;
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
