async (page) => {
  // Trace the register-led keyboard path of measure.js exactly: Tab to the checkbox, Space, Tab, then kbSelect's own Tab loop.
  const out = {steps: []};
  const go = async l => { for (let i = 0; i < 80; i++) { try { await page.goto('http://127.0.0.1:4182/layout-' + l + '.html', {waitUntil: 'domcontentloaded', timeout: 4000}); await page.waitForSelector('#list [role=option]'); return; } catch (e) { await page.waitForTimeout(400); } } throw new Error('no server'); };
  const where = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'BODY' : (e.id || e.tagName); });
  await page.setViewportSize({width: 1440, height: 900});
  for (const layout of ['register', 'revision']) {
    await go(layout);
    const steps = []; let presses = 0;
    const key = async k => { presses++; await page.keyboard.press(k); steps.push(k + ' -> ' + await where()); };
    if (layout === 'register') {
      for (let i = 0; i < 6; i++) { await key('Tab'); if ((await where()) === 'changedonly') break; }
      await key('Space'); await key('Tab');
    }
    const listFocusedBeforeKbSelect = (await where()) === 'list';
    // kbSelect's own loop, as written: always presses Tab first
    for (let i = 0; i < 6; i++) { await key('Tab'); if ((await where()) === 'list') break; }
    out[layout] = {listFocusedBeforeKbSelect, presses, steps};
  }
  return JSON.stringify(out, null, 1);
}
