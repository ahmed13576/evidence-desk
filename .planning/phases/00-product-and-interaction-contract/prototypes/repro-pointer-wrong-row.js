async (page) => {
  // Reproduces the anomaly in isolation: 320 px, revision-led, pointer click on the long-identifier row with nothing selected yet.
  const out = {};
  const go = async u => { for (let i = 0; i < 80; i++) { try { await page.goto(u, {waitUntil: 'domcontentloaded', timeout: 4000}); return; } catch (e) { await page.waitForTimeout(400); } } throw new Error('no server'); };
  await page.setViewportSize({width: 320, height: 740});
  for (const layout of ['revision', 'register']) {
    for (const via of ['mouse click on option', 'mouse click on option after first focusing list with the keyboard']) {
      await go('http://127.0.0.1:4182/layout-' + layout + '.html');
      await page.waitForSelector('#list [role=option]');
      if (layout === 'register') await page.click('#changedonly');
      if (via.includes('keyboard')) { await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); }
      const opt = page.locator('#list [role=option]', {hasText: 'FRAME-0147'});
      const before = await page.evaluate(() => ({sel: window.__desk.state.sel, scrollY: Math.round(scrollY)}));
      await opt.click();
      const after = await page.evaluate(() => ({sel: window.__desk.state.sel, view: document.body.dataset.view, scrollY: Math.round(scrollY), identity: document.getElementById('identity').textContent.slice(0, 40)}));
      out[layout + ' | ' + via] = {before, after, selectedTheRightRow: after.sel === 'p11'};
    }
  }
  return JSON.stringify(out, null, 1);
}
