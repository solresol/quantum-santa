'use strict';
// Burned-in captions, chunked into short phrases and lit word by word from the
// narration timestamps (most people will first see this muted).
const CAPS = (() => {
  const chunks = [];
  for (const seg of TIMING.segments) {
    let cur = [];
    const flush = () => { if (cur.length) { chunks.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; } };
    const len = () => cur.reduce((n, w) => n + w.w.length + 1, 0);
    seg.words.forEach((w, i) => {
      cur.push(w);
      const last = i === seg.words.length - 1, hard = /[.?!]["”]?$/.test(w.w), soft = /[,:;]$/.test(w.w);
      const remaining = seg.words.length - 1 - i;
      if (last || hard || (soft && len() >= 22 && remaining >= 2) || (len() >= 40 && remaining >= 2)) flush();
    });
    flush();
  }
  for (let i = 0; i < chunks.length; i++) {              // hold each phrase until the next one starts
    const next = chunks[i + 1];
    chunks[i].hold = next ? Math.min(next.s - 0.02, chunks[i].e + 0.9) : chunks[i].e + 0.9;
  }
  return chunks;
})();

function drawCaptions(ctx, t) {
  const c = CAPS.find(ch => t >= ch.s - 0.12 && t < ch.hold);
  if (!c) return;
  const a = Math.min(prog(t, c.s - 0.12, c.s + 0.06), 1 - prog(t, c.hold - 0.1, c.hold));
  const o = { family: F.text, size: 42, weight: 600, ls: -0.3 };
  const runs = c.words.map((w, i) => ({ t: w.w + (i < c.words.length - 1 ? ' ' : ''), color: C.ink, a: t >= w.s - 0.04 ? 1 : 0.42 }));
  const total = runs.reduce((n, r) => n + mw(ctx, r.t, o), 0);
  ctx.save();
  ctx.globalAlpha = a;
  rr(ctx, W / 2 - total / 2 - 30, 962, total + 60, 70, 18);
  ctx.fillStyle = 'rgba(3,5,15,0.72)'; ctx.fill();
  rich(ctx, runs, W / 2, 1011, { ...o, align: 'center' });
  ctx.restore();
}
