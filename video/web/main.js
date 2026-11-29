'use strict';
// Timeline: renderAt(t) paints the complete frame for time t (seconds).
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const SCENES = [
  sceneGlobe, sceneHook, sceneMidnight, sceneWave, sceneWhatIf,
  ...(window.SCENES2 || []), ...(window.SCENES3 || []),
];

window.renderAt = (t, opt = {}) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
  drawBG(ctx, t);
  for (const s of SCENES) { ctx.save(); s(ctx, t); ctx.restore(); }
  if (opt.captions !== false) drawCaptions(ctx, t);
  drawGrain(ctx, t);
};

window.ready = (async () => {
  const fonts = ['800 100px "Inter Display"', '700 100px "Inter Display"', '600 40px "Inter Display"', '600 40px "Inter"', '500 40px "Inter"', '400 40px "Inter"',
    '400 30px "JetBrains Mono"', '500 30px "JetBrains Mono"', '600 30px "JetBrains Mono"', '700 30px "JetBrains Mono"',
    '400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"'];
  await Promise.all(fonts.map(f => document.fonts.load(f)));
  const [w110, w50] = await Promise.all(['110m', '50m'].map(r => fetch(`/node_modules/world-atlas/countries-${r}.json`).then(x => x.json())));
  initGrain(); initGlobe(w110); initMap(w110, w50);
  if (window.initScenes2) initScenes2();
  if (window.initScenes3) initScenes3();
  return TIMING.total;
})();

// live preview in a normal browser: ?t=12.5 for a still, otherwise plays in real time
if (!navigator.webdriver) window.ready.then(total => {
  const q = new URLSearchParams(location.search);
  if (q.has('t')) return renderAt(parseFloat(q.get('t')));
  const t0 = performance.now();
  (function loop() { renderAt(((performance.now() - t0) / 1000) % total); requestAnimationFrame(loop); })();
});
