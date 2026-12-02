// Phase 00 evidence: re-checks the starter after the focus and glyph repairs. Run with the Playwright MCP `browser_run_code_unsafe`
// (filename mode) while `node src/server.mjs` runs on Node 24. Output is returned as JSON; screenshots go to the session artifacts folder.
async (page) => {
  const D = '/projects/sandbox/.kiro/artifacts/screenshots/fix-';
  const out = {console: [], checks: {}};
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) out.console.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => out.console.push('pageerror: ' + e.message));
  const go = async u => { for (let i = 0; i < 80; i++) { try { await page.goto(u); return; } catch (e) { await page.waitForTimeout(500); } } throw new Error('server not reachable'); };
  await go('http://127.0.0.1:4173/'); await page.setViewportSize({width: 1440, height: 900}); await page.waitForSelector('#summary:not(:empty)');
  const st = () => page.evaluate(() => { const e = document.activeElement, b = document.querySelector('#apply'), cs = getComputedStyle(b);
    return {active: e.tagName + (e.id ? '#' + e.id : ''), text: b.textContent, disabled: b.disabled, ariaDisabled: b.getAttribute('aria-disabled'),
      outline: getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth, bg: cs.backgroundColor, color: cs.color}; });
  out.checks.optionText = await page.$eval('#order option', o => o.textContent);
  out.checks.optionTextAllLatin1 = await page.$$eval('#order option', os => os.every(o => [...o.textContent].every(c => c.codePointAt(0) <= 255)));
  out.checks.optionCount = await page.locator('#order option').count();
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  out.checks.beforeEnter = await st();
  await page.screenshot({path: D + 'keyboard-before-enter.png'});
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  out.checks.afterEnter = await st();
  await page.screenshot({path: D + 'keyboard-after-enter.png'});
  await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  out.checks.amendmentSentenceCountAfterSecondEnter = (await page.textContent('#amendment')).split('Amendment 01').length - 1;
  await page.keyboard.press('Tab'); out.checks.nextTabAfterEnter = await st();
  const vals = []; for (let i = 0; i < 24; i++) { await page.selectOption('#order', {index: i}); vals.push((await page.textContent('#corrected')).trim()); }
  out.checks.corrected24 = [...new Set(vals)];
  out.checks.summary = (await page.textContent('#summary')).trim();
  await go('http://127.0.0.1:4173/'); await page.waitForSelector('#summary:not(:empty)');
  await page.click('#apply'); await page.waitForTimeout(150);
  out.checks.afterClick = await st();
  await page.setViewportSize({width: 320, height: 740}); await page.screenshot({path: D + 'replay-320.png', fullPage: true});
  out.checks.noHorizontalOverflow320 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await page.setViewportSize({width: 1440, height: 900}); await go('http://127.0.0.1:4173/register.html');
  await page.waitForFunction(() => !document.querySelector('#grid').disabled);
  out.checks.register = {status: (await page.textContent('#status')).trim(), grids: await page.locator('#grid option').count()};
  await page.selectOption('#grid', 'A5'); out.checks.register.a5Rows = await page.locator('tbody tr').count();
  out.checks.register.saveDisabledWithoutQuestion = await page.isDisabled('#save');
  await page.fill('#question', 'Phase 00 repair re-check question.');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#save')]); out.checks.register.download = dl.suggestedFilename();
  await page.screenshot({path: D + 'register-1440.png', fullPage: true});
  return JSON.stringify(out, null, 1);
}
