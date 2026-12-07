import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.argv[2] || 'http://127.0.0.1:4321');
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
});

try {
  for (const path of ['/dht-app/', '/dht/', '/dht-abnahme-3/']) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', response => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    let releaseScript;
    const scriptReady = new Promise(resolve => { releaseScript = resolve; });
    await page.route('**/dht-app/stoffwechsel.js', async route => {
      await scriptReady;
      await route.continue();
    });
    try {
      const response = await page.goto(new URL(path, base).href, { waitUntil: 'commit' });
      assert.equal(response.status(), 200);
      const viewer = path === '/dht/' ? page.frameLocator('iframe[src*="/dht-app/"]') : page;
      const section = viewer.locator('#stoffwechsel');
      await section.evaluate(element => {
        element.addEventListener('toggle', () => { element.dataset.testToggled = 'yes'; }, { once: true });
      });
      await section.locator('summary').click({ timeout: 15000 });
      await viewer.locator('#stoffwechsel[open][data-test-toggled="yes"]').waitFor();
      const scenario = section.locator('select');
      assert(await scenario.isDisabled());
      assert.equal(await scenario.locator('option').textContent(), 'Wird geladen');
      releaseScript();
      await scenario.locator('option[value="meal"]').waitFor({ state: 'attached', timeout: 15000 });
      await scenario.selectOption('meal');
      assert.equal(await scenario.locator('option').count(), 12);
      assert.equal(await section.locator('tbody tr').count(), 20);
      const slider = section.locator('input');
      assert(await slider.isEnabled());
      const initialTime = await section.locator('output').textContent();
      await slider.fill('1');
      assert.notEqual(await section.locator('output').textContent(), initialTime);
      assert.deepEqual(errors, []);
      console.log(`${path} HTTP 200, frühes Öffnen lädt 12 Szenarien und 20 Messgrößen.`);
    } finally {
      releaseScript();
      await page.close();
    }
  }
} finally {
  await browser.close();
}
