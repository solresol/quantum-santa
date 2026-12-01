#!/usr/bin/env node
// Offline renderer: serves this folder, drives web/index.html frame by frame in
// headless Chromium and writes numbered frames (or named stills).
//   node render.mjs --out DIR [--from S] [--to S] [--fps 30] [--workers 4] [--format jpeg|png]
//   node render.mjs --out DIR --stills 1.5,12,40 [--no-captions]
//   add --page short/web/index.html --size 1080x1920 for the vertical cut
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out'); if (!out) { console.error('--out DIR required'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const fps = +arg('fps', 30), workers = +arg('workers', 4), format = arg('format', 'jpeg');
const mime = format === 'png' ? 'image/png' : 'image/jpeg', ext = format === 'png' ? 'png' : 'jpg';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(here, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(here) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/${arg('page', 'web/index.html')}`;
const [vw, vh] = arg('size', '1920x1080').split('x').map(Number);

const browser = await chromium.launch();
async function openPage() {
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR:', e.message); process.exitCode = 1; });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(url);
  const total = await page.evaluate(() => window.ready);
  return { page, total };
}
const captions = !process.argv.includes('--no-captions');
const grab = (page, t) => page.evaluate(([t, mime, captions]) => { renderAt(t, { captions }); return document.getElementById('c').toDataURL(mime, 0.96).split(',')[1]; }, [t, mime, captions]);

const stills = arg('stills');
if (stills) {
  const { page } = await openPage();
  for (const s of stills.split(',')) {
    const t = parseFloat(s);
    fs.writeFileSync(path.join(out, `still_${t.toFixed(2).padStart(7, '0')}.${ext}`), Buffer.from(await grab(page, t), 'base64'));
  }
} else {
  const first = await openPage();
  const f0 = Math.round(+arg('from', 0) * fps), f1 = Math.round(+arg('to', first.total) * fps);
  const pages = [first, ...(await Promise.all(Array.from({ length: workers - 1 }, openPage)))];
  let next = f0, done = 0; const started = Date.now();
  await Promise.all(pages.map(async ({ page }) => {
    for (;;) {
      const f = next++; if (f >= f1) return;
      fs.writeFileSync(path.join(out, `f_${String(f).padStart(6, '0')}.${ext}`), Buffer.from(await grab(page, f / fps), 'base64'));
      if (++done % 300 === 0) console.log(`${done}/${f1 - f0} frames, ${((Date.now() - started) / done).toFixed(0)} ms/frame`);
    }
  }));
  console.log(`rendered frames ${f0}..${f1 - 1} (${f1 - f0}) in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}
await browser.close(); server.close();
