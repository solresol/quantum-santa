'use strict';
// Captions for the vertical cut: two or three words at a time, large, with the word being
// spoken in gold. They sit above the app's own caption and buttons (nothing below y = 1440).
// Segments listed in NO_CAPTIONS set their own words on screen instead.
const NO_CAPTIONS = new Set(['hook', 'outro']);
const CAPS = (() => {
  const chunks = [];
  for (const seg of TIMING.segments) {
    if (NO_CAPTIONS.has(seg.id)) continue;
    let cur = [];
    const flush = () => { if (cur.length) { chunks.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; } };
    const len = () => cur.reduce((n, w) => n + w.w.length + 1, 0);
    seg.words.forEach((w, i) => {
      if (cur.length && len() + w.w.length > 17) flush();
      cur.push(w);
      if (i === seg.words.length - 1 || /[.?!,:;]["”]?$/.test(w.w) || cur.length >= 3) flush();
    });
    flush();
  }
  for (let i = 0; i < chunks.length; i++) {
    const next = chunks[i + 1];
    chunks[i].hold = next ? Math.min(next.s - 0.01, chunks[i].e + 0.5) : chunks[i].e + 0.5;
  }
  return chunks;
})();

function drawCaptions(ctx, t) {
  const c = CAPS.find(ch => t >= ch.s - 0.06 && t < ch.hold);
  if (!c) return;
  const pop = prog(t, c.s - 0.06, c.s + 0.1, E.outBack);
  let o = { family: F.sans, size: 84, weight: 800, ls: -2.2 };
  const texts = c.words.map((w, i) => w.w + (i < c.words.length - 1 ? ' ' : ''));
  let total = texts.reduce((n, s) => n + mw(ctx, s, o), 0);
  if (total > 820) { const k = 820 / total; o = { ...o, size: o.size * k, ls: o.ls * k }; total = 820; }
  ctx.save();
  ctx.translate(W / 2, 1372); ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);
  ctx.globalAlpha = Math.min(1, prog(t, c.s - 0.06, c.s + 0.02) * (1 - prog(t, c.hold - 0.06, c.hold)));
  applyFont(ctx, o); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  let x = -total / 2;
  const widths = texts.map(s => ctx.measureText(s).width);
  ctx.strokeStyle = 'rgba(3,5,15,0.92)'; ctx.lineWidth = 18; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  texts.forEach((s, i) => { ctx.strokeText(s, x, 0); x += widths[i]; });
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  x = -total / 2;
  c.words.forEach((w, i) => {
    const said = t >= w.s - 0.03, now = said && (i === c.words.length - 1 || t < c.words[i + 1].s - 0.03);
    ctx.fillStyle = now ? C.gold : said ? C.ink : 'rgba(245,242,233,0.5)';
    ctx.fillText(texts[i], x, 0); x += widths[i];
  });
  ctx.restore();
}
