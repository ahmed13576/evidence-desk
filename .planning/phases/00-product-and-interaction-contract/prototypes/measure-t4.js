// Sensitivity task T4 (added after the main run because T1-T3 all start from a CHANGED point, which favours the revision-led list):
// open an UNCHANGED point (SYN-T1 / D2) and read its history. The register-led layout should be at least as good here.
// Same protocol as measure.js: fresh load per run, alternating order, counted real input events, success judged from DOM.
async (page) => {
  const PORT = 4182, results = [];
  const go = async layout => { for (let i = 0; i < 80; i++) { try { await page.goto(`http://127.0.0.1:${PORT}/layout-${layout}.html`, {waitUntil: 'domcontentloaded', timeout: 4000}); await page.waitForSelector('#list [role=option]'); return; } catch (e) { await page.waitForTimeout(400); } } throw new Error('no server'); };
  const ident = () => page.evaluate(() => document.getElementById('identity').textContent);
  const onBody = () => page.evaluate(() => document.activeElement === document.body);
  const TARGET = 'SYN-T1 / D2';
  let flip = false;
  for (const vp of [1440, 320]) for (const mode of ['keyboard', 'pointer']) {
    const pair = flip ? ['revision', 'register'] : ['register', 'revision']; flip = !flip;
    for (let i = 0; i < 2; i++) {
      const layout = pair[i];
      await page.setViewportSize(vp === 320 ? {width: 320, height: 740} : {width: 1440, height: 900});
      await go(layout);
      const m = {layout, mode, vp, actions: 0, wrongPoint: 0, orientationLoss: 0, ok: false};
      const key = async k => { m.actions++; await page.keyboard.press(k); };
      const click = async s => { m.actions++; await page.click(s); };
      if (mode === 'keyboard') {
        if (layout === 'revision') { // the register is one control away: focus "Show full register" and press it
          for (let n = 0; n < 6; n++) { await key('Tab'); if (await page.evaluate(() => document.activeElement.id === 'showreg')) break; }
          await key('Enter');
          if (await onBody()) m.orientationLoss++;
        }
        if (!(await page.evaluate(() => document.activeElement.id === 'list'))) for (let n = 0; n < 6; n++) { await key('Tab'); if (await onBody()) m.orientationLoss++; if (await page.evaluate(() => document.activeElement.id === 'list')) break; }
        for (let n = 0; n < 40 && !(await ident()).includes(TARGET); n++) { await key('ArrowDown'); if (await onBody()) m.orientationLoss++; }
        if (vp === 320) { await key('Enter'); }
      } else {
        if (layout === 'revision') await click('#showreg');
        const opt = page.locator('#list [role=option]', {hasText: TARGET});
        m.actions++; await opt.scrollIntoViewIfNeeded(); await opt.click();
      }
      const id = await ident();
      if (!id.includes(TARGET)) m.wrongPoint++;
      const hist = await page.$$eval('#history li', l => l.map(x => x.textContent));
      m.ok = id.includes(TARGET);
      m.finalIdentity = id; m.history = hist.length ? hist : ['(no observations: this synthetic point has no history rows)'];
      results.push(m);
    }
  }
  const totals = {};
  for (const layout of ['register', 'revision']) { const rs = results.filter(r => r.layout === layout); totals[layout] = {runs: rs.length, succeeded: rs.filter(r => r.ok).length, actions: rs.reduce((a, r) => a + r.actions, 0), wrongPoint: rs.reduce((a, r) => a + r.wrongPoint, 0), orientationLoss: rs.reduce((a, r) => a + r.orientationLoss, 0)}; }
  return JSON.stringify({totals, rows: results.map(r => [r.layout, r.mode, r.vp, r.actions, r.wrongPoint, r.orientationLoss, r.ok])}, null, 1);
}
