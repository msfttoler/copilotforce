// Solo smoke: plays a full solo round and checks scoring, explanations, results.
export async function run(browser, base) {
  const errors = [];
  const page = await browser.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

  await page.goto(base, { waitUntil: 'networkidle' });
  const title = await page.textContent('h1');
  if (!/CopilotForce/i.test(title || '')) throw new Error('Landing title wrong: ' + title);

  await page.click('button.solo-mode');
  await page.locator('.length-option', { hasText: /^10$/ }).click();
  await page.click('button:has-text("Start Training")');

  await page.waitForSelector('.answers-grid');
  let sawExplanation = false;
  for (let i = 0; i < 10; i++) {
    await page.waitForSelector('.answer-btn:not([disabled])', { timeout: 5000 });
    await page.click('.answer-btn:not([disabled])');
    await page.waitForSelector('.feedback-popup', { timeout: 5000 });
    if (await page.$('.feedback-popup .explain')) sawExplanation = true;
    const next = await page.$('.feedback-popup button');
    const label = await next.textContent();
    await next.click();
    if (/See Results/i.test(label || '')) break;
    await page.waitForTimeout(120);
  }

  await page.waitForSelector('text=Training Complete', { timeout: 5000 });
  const score = (await page.textContent('.my-score')) || '';
  const domains = await page.$$eval('.simple-leaderboard .lb-entry', (els) => els.length);

  await page.close();
  if (!sawExplanation) throw new Error('No per-question explanation was shown');
  if (!/pts/.test(score)) throw new Error('Score not rendered: ' + score);
  if (domains < 1) throw new Error('No domain breakdown rendered');
  if (errors.length) throw new Error('Runtime errors:\n' + errors.join('\n'));
  return `solo ✓ (${score.trim()}, ${domains} domains, explanations shown)`;
}
