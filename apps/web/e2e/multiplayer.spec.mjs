// Multiplayer smoke: host + 2 players, verifies anti-cheat and a full synced game.
export async function run(browser, base) {
  const errors = [];
  const track = (label, page) => {
    page.on('console', (m) => m.type() === 'error' && errors.push(`[${label}] ` + m.text()));
    page.on('pageerror', (e) => errors.push(`[${label}] ` + e.message));
  };

  const hostCtx = await browser.newContext();
  const host = await hostCtx.newPage();
  track('host', host);
  await host.goto(base, { waitUntil: 'networkidle' });
  await host.click('button.multi-mode');
  await host.waitForSelector('.game-code');
  const code = (await host.textContent('.game-code')).trim();
  await host.locator('.length-option', { hasText: /^10$/ }).click();
  await host.waitForTimeout(300);

  const players = [];
  for (const name of ['Ann', 'Bob']) {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    track(name, p);
    await p.goto(`${base}/?join=${code}`, { waitUntil: 'networkidle' });
    await p.fill('.join-form input >> nth=0', name);
    await p.click('button:has-text("Enter Arena")');
    await p.waitForSelector('text=Waiting for the host', { timeout: 8000 });
    players.push(p);
  }

  await host.waitForFunction(
    () => document.querySelectorAll('.players-list-setup .player-item').length === 2,
    { timeout: 8000 },
  );

  await host.click('button:has-text("Begin Battle")');
  for (const p of players) await p.waitForSelector('.answer-btn:not([disabled])', { timeout: 8000 });
  const leak = await players[0].$$eval('.answer-btn.correct', (els) => els.length);
  if (leak !== 0) throw new Error('anti-cheat FAILED: correct answer leaked before reveal');

  let rounds = 0;
  for (let r = 0; r < 10; r++) {
    for (const p of players) {
      await p.waitForSelector('.answer-btn:not([disabled])', { timeout: 8000 });
      await p.click('.answer-btn:not([disabled])');
    }
    await host.waitForSelector('.next-btn', { timeout: 8000 });
    rounds++;
    const label = (await host.textContent('.next-btn')).trim();
    await host.click('.next-btn');
    if (/Final/i.test(label)) break;
    await host.waitForTimeout(120);
  }

  await host.waitForSelector('text=Force Rankings', { timeout: 8000 });
  for (const p of players) await p.waitForSelector('text=Battle Complete', { timeout: 8000 });

  await hostCtx.close();
  if (errors.length) throw new Error('Runtime errors:\n' + errors.join('\n'));
  return `multiplayer ✓ (host + 2 players, anti-cheat ok, ${rounds} rounds synced)`;
}
