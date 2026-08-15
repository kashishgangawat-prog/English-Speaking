/*
 * End-to-end smoke test. Runs the whole app twice in a headless browser:
 * once as-is (headless Chromium ships no speech voices, which is exactly the
 * situation on a phone with no English TTS installed) and once with a voice
 * stubbed in, so both branches of the listening feature are covered.
 *
 *   npm install --no-save playwright && node tests/smoke.js
 */

const { chromium } = require('playwright');
const path = require('path');

/* TARGET lets the same suite run against the bundled single-file build:
   TARGET=dist/easy-english.html node tests/smoke.js */
const url = 'file://' + path.resolve(__dirname, '..', process.env.TARGET || 'index.html');
const fails = [];
function check(name, cond) {
  console.log((cond ? 'PASS  ' : 'FAIL  ') + name);
  if (!cond) fails.push(name);
}

/* Headless Chromium exposes speechSynthesis but ships zero voices, so the
   voice-present path has to be stubbed to be exercised at all. */
const VOICE_STUB = () => {
  const voice = { name: 'Test Indian English', lang: 'en-IN', default: true };
  const spoken = [];
  window.__spoken = spoken;
  // speechSynthesis is a read-only accessor on window; plain assignment is a no-op.
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => [voice],
      speak: (u) => spoken.push({ text: u.text, rate: u.rate, lang: u.lang }),
      cancel: () => {},
      addEventListener: () => {},
    },
  });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: function (text) { this.text = text; },
  });
};

async function run(withVoice) {
  const label = withVoice ? '[voice] ' : '[no voice] ';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (withVoice) await page.addInitScript(VOICE_STUB);

  await page.goto(url);
  await page.waitForSelector('.lesson-card');

  check(label + 'lesson cards render', await page.locator('.lesson-card').count() === 9);
  check(label + 'nav marks Learn active',
    await page.locator('.nav-item.is-active .nav-label').innerText() === 'सीखें');

  // --- lesson detail
  await page.locator('.lesson-card').nth(2).click();
  await page.waitForSelector('.phrase');
  check(label + 'health lesson opens', (await page.locator('.lesson-head h2').innerText()).includes('डॉक्टर'));
  check(label + 'health lesson has 12 phrases', await page.locator('.phrase').count() === 12);
  check(label + 'phrase shows English, pronunciation and meaning',
    (await page.locator('.phrase').first().innerText()).includes('आइ ऍम नॉट फ़ीलिंग वेल'));

  const listenButtons = await page.locator('.phrase .btn-listen').count();
  check(label + 'listen buttons ' + (withVoice ? 'shown' : 'hidden') + ' as appropriate',
    withVoice ? listenButtons === 24 : listenButtons === 0);

  if (withVoice) {
    await page.locator('.phrase .btn-listen').first().click();
    await page.locator('.phrase .btn-slow').first().click();
    const spoken = await page.evaluate(() => window.__spoken);
    check(label + 'tapping listen speaks the English sentence',
      spoken.length === 2 && spoken[0].text === 'I am not feeling well.');
    check(label + 'slow button speaks more slowly', spoken[1].rate < spoken[0].rate);
    check(label + 'utterance uses the Indian English voice', spoken[0].lang === 'en-IN');
  }

  // --- work through a full lesson quiz
  await page.locator('.lesson-foot [data-action="start"]').click();
  await page.waitForSelector('.options');

  const seenKinds = new Set();
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.results').count()) break;
    await page.waitForSelector('.option');
    seenKinds.add(await page.locator('.q-instruction').innerText());
    check(label + 'question ' + (i + 1) + ' offers 4 options',
      await page.locator('.option').count() === 4);
    await page.locator('.option').first().click();
    await page.waitForSelector('.feedback');
    check(label + 'question ' + (i + 1) + ' reveals exactly one correct option',
      await page.locator('.option.is-correct').count() === 1);
    check(label + 'question ' + (i + 1) + ' feedback shows pronunciation',
      (await page.locator('.feedback').innerText()).includes('बोलिए'));
    await page.locator('[data-action="next"]').click();
    await page.waitForTimeout(50);
  }

  await page.waitForSelector('.results');
  check(label + 'question types offered: ' + seenKinds.size,
    seenKinds.size === (withVoice ? 3 : 2));
  check(label + 'results show a score out of 10', /\/\s*10/.test(await page.locator('.results h2').innerText()));

  // --- progress recorded, and persisted across a reload
  await page.locator('.nav-item[href="#/progress"]').click();
  await page.waitForSelector('.stat-value');
  check(label + 'streak counted after a session',
    (await page.locator('.stat').nth(1).innerText()).includes('1'));
  const learntCount = parseInt(await page.locator('.stat-value').first().innerText(), 10);

  await page.reload();
  await page.waitForSelector('.stat-value');
  check(label + 'progress survives a reload',
    parseInt(await page.locator('.stat-value').first().innerText(), 10) === learntCount);

  // --- font scaling
  const before = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  await page.locator('[data-action="font"][data-delta="1"]').click();
  const after = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  check(label + 'font control enlarges text', parseFloat(after) > parseFloat(before));
  await page.reload();
  await page.waitForSelector('.stat-value');
  check(label + 'font size persists',
    await page.evaluate(() => getComputedStyle(document.documentElement).fontSize) === after);
  await page.locator('[data-action="font"][data-delta="-1"]').click();

  // --- layout holds at the narrowest common phone width
  await page.setViewportSize({ width: 320, height: 700 });
  for (const route of ['#/learn', '#/practice', '#/progress']) {
    await page.evaluate((r) => { window.location.hash = r; }, route);
    await page.waitForTimeout(80);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(label + 'no horizontal scroll at 320px on ' + route, overflow <= 1);
  }

  // --- tap targets stay large enough for unsteady hands
  await page.evaluate(() => { window.location.hash = '#/learn'; });
  await page.waitForSelector('.lesson-card');
  const smallest = await page.evaluate(() => {
    const nodes = document.querySelectorAll('button, .nav-item, .lesson-card');
    return Math.min(...Array.from(nodes).map(n => n.getBoundingClientRect().height));
  });
  check(label + 'every tap target is at least 44px tall (min ' + Math.round(smallest) + 'px)', smallest >= 44);

  // --- quitting a quiz
  await page.locator('.nav-item[href="#/practice"]').click();
  await page.locator('[data-action="start"][data-pool="daily"]').click();
  await page.waitForSelector('.options');
  await page.locator('[data-action="quit"]').click();
  await page.waitForSelector('.practice-picks');
  check(label + 'quitting a quiz returns to practice', await page.locator('.practice-picks').count() === 1);

  // --- unknown route
  await page.evaluate(() => { window.location.hash = '#/nonsense'; });
  await page.waitForTimeout(100);
  check(label + 'unknown route shows not-found', (await page.locator('.hero h2').innerText()).includes('नहीं मिला'));

  // --- reset clears progress
  page.once('dialog', d => d.accept());
  await page.locator('.nav-item[href="#/progress"]').click();
  await page.waitForSelector('[data-action="reset"]');
  await page.locator('[data-action="reset"]').click();
  await page.waitForTimeout(120);
  check(label + 'reset clears learnt count',
    parseInt(await page.locator('.stat-value').first().innerText(), 10) === 0);

  check(label + 'no page errors', errors.length === 0);
  if (errors.length) console.log(errors.join('\n'));

  await browser.close();
}

(async () => {
  await run(false);
  console.log('');
  await run(true);
  console.log(fails.length ? '\n' + fails.length + ' FAILED:\n' + fails.join('\n') : '\nAll checks passed');
  process.exit(fails.length ? 1 : 0);
})();
