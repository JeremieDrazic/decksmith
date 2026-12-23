import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const require = createRequire(resolve('apps/storybook/package.json'));
const { chromium } = require('playwright');
const output = resolve('apps/web/src/prototypes/arcane-background/assets');
const baseUrl = process.argv[2] ?? 'http://localhost:6006';
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage();
  await page.goto(`${baseUrl}/iframe.html`);
  const masks = await page.evaluate(async () => {
    const source = new Image();
    source.src = './prototype-backgrounds/magic-mana-segmentation.png';
    await source.decode();
    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Missing canvas context');
    context.drawImage(source, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return ['neutral', 'white', 'blue', 'black', 'red', 'green'].map((name) => {
      const mask = context.createImageData(canvas.width, canvas.height);
      let coverage = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        const r = pixels[index] / 255;
        const g = pixels[index + 1] / 255;
        const b = pixels[index + 2] / 255;
        // The source colors are labels, never displayed UI colors. Differences preserve
        // antialiased stroke edges while removing both the white paper and other labels.
        const channels = {
          neutral: 1 - Math.max(r, g, b),
          white: Math.min(r, g) - b,
          blue: b - Math.max(r, g),
          black: Math.min(g, b) - r,
          red: r - Math.max(g, b),
          green: g - Math.max(r, b),
        };
        const strength = Math.max(0, channels[name]);
        // Discard faint segmentation noise and quantize coverage before caching.
        const alpha = strength < 0.04 ? 0 : Math.round(strength * 64) / 64;
        mask.data[index] = 255;
        mask.data[index + 1] = 255;
        mask.data[index + 2] = 255;
        mask.data[index + 3] = Math.round(alpha * 255);
        coverage += alpha;
      }
      if (coverage < 100) throw new Error(`Empty ${name} mask`);
      context.putImageData(mask, 0, 0);
      return { name, url: canvas.toDataURL('image/png'), coverage: Math.round(coverage) };
    });
  });
  for (const { name, url, coverage } of masks) {
    await writeFile(
      resolve(output, `magic-mana-${name}.png`),
      Buffer.from(url.split(',')[1], 'base64')
    );
    console.log(`Baked ${name}: ${coverage} pixels of stroke coverage`);
  }
} finally {
  await browser.close();
}
