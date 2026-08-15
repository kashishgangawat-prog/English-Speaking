/*
 * Verifies the installable / offline setup, which the file:// smoke test
 * cannot reach: service workers and manifests need a real origin.
 *
 * Serves the folder on localhost (a secure context, like https), then checks
 * the manifest, the icons iOS needs for "Add to Home Screen", and that the
 * app still runs with the network cut off.
 *
 *   npm install --no-save playwright && node tests/pwa.js
 */

const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const fails = [];
function check(name, cond, detail) {
  console.log((cond ? 'PASS  ' : 'FAIL  ') + name + (cond || !detail ? '' : ' — ' + detail));
  if (!cond) fails.push(name);
}

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

/* Serve from a subpath, so the relative-URL handling that GitHub Pages
   requires is exercised rather than assumed. */
const BASE = '/English-Speaking/';

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split('?')[0]);
  if (!rel.startsWith(BASE)) { res.writeHead(404).end(); return; }
  rel = rel.slice(BASE.length) || 'index.html';
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = 'http://localhost:' + server.address().port + BASE;

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(url);
  await page.waitForSelector('.lesson-card');

  // --- manifest
  const manifestHref = await page.getAttribute('link[rel="manifest"]', 'href');
  check('page links a manifest', manifestHref === 'manifest.webmanifest');

  const manifest = await page.evaluate(async (href) => {
    const res = await fetch(href);
    return { ok: res.ok, type: res.headers.get('content-type'), body: await res.json() };
  }, manifestHref);
  check('manifest is served and valid JSON', manifest.ok);
  check('manifest display is standalone', manifest.body.display === 'standalone');
  check('manifest start_url is relative', manifest.body.start_url === './');
  check('manifest declares a maskable icon',
    manifest.body.icons.some((i) => i.purpose === 'maskable'));

  // --- icons actually resolve (a 404 here is why iOS shows a screenshot)
  for (const icon of manifest.body.icons) {
    const ok = await page.evaluate((src) => fetch(src).then((r) => r.ok), icon.src);
    check('icon resolves: ' + icon.src, ok);
  }
  const touchIcon = await page.getAttribute('link[rel="apple-touch-icon"]', 'href');
  check('apple-touch-icon resolves: ' + touchIcon,
    await page.evaluate((src) => fetch(src).then((r) => r.ok), touchIcon));

  // --- iOS-specific install tags
  check('apple-mobile-web-app-capable set',
    await page.getAttribute('meta[name="apple-mobile-web-app-capable"]', 'content') === 'yes');
  check('home-screen title set',
    (await page.getAttribute('meta[name="apple-mobile-web-app-title"]', 'content') || '').length > 0);

  // --- service worker
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 })
    .catch(() => {});
  const swState = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    return reg ? { scope: reg.scope, active: !!reg.active } : null;
  });
  check('service worker registered', !!swState && swState.active);
  check('service worker scoped to the subpath',
    !!swState && swState.scope.endsWith('/English-Speaking/'), swState && swState.scope);

  // --- offline: the whole point of the exercise
  await page.reload();
  await page.waitForSelector('.lesson-card');
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('.lesson-card', { timeout: 10000 });
  check('app loads with the network off', await page.locator('.lesson-card').count() === 9);

  await page.locator('.lesson-card').first().click();
  await page.waitForSelector('.phrase');
  check('lessons open with the network off', await page.locator('.phrase').count() === 12);

  await context.setOffline(false);

  check('no page errors', errors.length === 0, errors.join(' | '));

  await browser.close();
  server.close();
  console.log(fails.length ? '\n' + fails.length + ' FAILED:\n' + fails.join('\n') : '\nAll checks passed');
  process.exit(fails.length ? 1 : 0);
})();
