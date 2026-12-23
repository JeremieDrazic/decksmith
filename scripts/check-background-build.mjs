import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';

const require = createRequire(resolve('apps/storybook/package.json'));
const { chromium } = require('playwright');
const output = resolve('apps/storybook/storybook-static');
const prefix = '/design-system/';
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
};
const server = createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = resolve(output, decodeURIComponent(pathname.slice(prefix.length)));
  if (!pathname.startsWith(prefix) || !file.startsWith(`${output}${sep}`)) {
    response.writeHead(404).end();
    return;
  }
  void readFile(file).then(
    (body) => {
      response.writeHead(200, {
        'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
      });
      response.end(body);
    },
    () => {
      response.writeHead(404).end();
    }
  );
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const { port } = server.address();
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const story of ['playground', 'gold', 'mana', 'light-mana', 'mobile', 'mobile-light-mana']) {
    const mobile = story.startsWith('mobile');
    await page.setViewportSize(
      mobile ? { width: 320, height: 568 } : { width: 1440, height: 1000 }
    );
    await page.goto(
      `http://127.0.0.1:${port}${prefix}iframe.html?id=screens-magic-symbols--${story}&viewMode=story&globals=theme:${story.includes('light') ? 'light' : 'dark'}`
    );
    const background = page.locator('[data-slot="magic-background"]');
    await background.waitFor();
    const urls = await background.evaluate(async (element) => {
      const urls = [];
      for (const layer of element.children) {
        const url = getComputedStyle(layer).maskImage.match(/url\("([^"]+)"\)/)?.[1];
        if (!url) throw new Error('Missing mask URL');
        const image = new Image();
        image.src = url;
        await image.decode();
        if (image.naturalWidth < 500) throw new Error('Unexpected mask dimensions');
        urls.push(url);
      }
      if (element.getAnimations({ subtree: true }).length > 0)
        throw new Error('Animated background');
      return urls;
    });
    for (const url of urls) assert(new URL(url).pathname.startsWith(`${prefix}assets/`), url);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false
    );
    if (mobile) {
      const controls = await page.getByRole('group', { name: 'Background tone' }).boundingBox();
      const wordmark = await page.getByText('Deck', { exact: true }).boundingBox();
      assert(controls && wordmark, 'Missing controls or branding');
      assert(
        Number(controls.y) + Number(controls.height) < Number(wordmark.y),
        'Toolbar overlaps branding'
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    'Built backgrounds decode under /design-system/; 320px controls do not overlap branding.'
  );
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
