/*
 * Generates the home-screen icons from one SVG source.
 *
 * iOS ignores SVG and data: URIs for apple-touch-icon, so real PNGs at real
 * sizes are required for "Add to Home Screen" to show anything but a blurry
 * screenshot of the page.
 *
 *   npm install --no-save playwright && node tools/make-icons.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'assets', 'icons');

/* The glyph pair अ→A says "Hindi into English" without a word of either
   language — the one thing the whole app does, legible at 40px on a
   home screen. `pad` insets the art for maskable icons, which Android
   crops to a circle. */
function svg(size, pad) {
  const inset = size * pad;
  const box = size - inset * 2;
  return `
  <div style="width:${size}px;height:${size}px;display:grid;place-items:center;
              background:#A8480A;">
    <div style="width:${box}px;height:${box}px;display:flex;align-items:center;
                justify-content:center;gap:${box * 0.04}px;
                font-family:'Noto Sans Devanagari','Nirmala UI',system-ui,sans-serif;
                color:#FFFFFF;font-weight:700;line-height:1;">
      <span style="font-size:${box * 0.46}px;">अ</span>
      <span style="font-size:${box * 0.30}px;opacity:.75;">›</span>
      <span style="font-size:${box * 0.46}px;">A</span>
    </div>
  </div>`;
}

const targets = [
  { file: 'icon-180.png', size: 180, pad: 0.06 },  // apple-touch-icon
  { file: 'icon-192.png', size: 192, pad: 0.06 },
  { file: 'icon-512.png', size: 512, pad: 0.06 },
  { file: 'icon-maskable-512.png', size: 512, pad: 0.16 },
];

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();

  for (const t of targets) {
    const page = await browser.newPage({
      viewport: { width: t.size, height: t.size },
      deviceScaleFactor: 1,
    });
    await page.setContent(
      '<body style="margin:0">' + svg(t.size, t.pad) + '</body>'
    );
    await page.screenshot({ path: path.join(outDir, t.file), omitBackground: false });
    await page.close();
    console.log('wrote assets/icons/' + t.file);
  }

  await browser.close();
})();
