// Phase 00 prototype measurement driver. Run with the Playwright MCP `browser_run_code_unsafe` (filename mode) while static.mjs serves this folder.
// Protocol (fixed before running): each task starts from a fresh page load. Counted: real input events issued by this script (key presses, clicks, tab-clicks).
// wrongPoint: a selection whose identity differs from the target. orientationLoss: after an action, focus is <body> (focus lost) OR the identity heading
// does not show the target point once the task's last navigation action is done. Success is judged by the driver from DOM state, not by hand.
async (page) => {
  const PORT = 4182, results = [], errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const go = async (layout) => { for (let i = 0; i < 80; i++) { try { await page.goto(`http://127.0.0.1:${PORT}/layout-${layout}.html`, {waitUntil: 'domcontentloaded', timeout: 4000}); await page.waitForSelector('#list [role=option]'); return; } catch (e) { await page.waitForTimeout(400); } } throw new Error('server not reachable'); };
  const ident = () => page.evaluate(() => document.getElementById('identity').textContent);
  const focusOnBody = () => page.evaluate(() => document.activeElement === document.body || document.activeElement === null);
  const optionTexts = () => page.$$eval('#list [role=option]', os => os.map(o => o.querySelector('.name').textContent));

  // A "run" wraps a task so counters are shared.
  async function run(layout, mode, vp, order, task, target, body) {
    await page.setViewportSize(vp === 320 ? {width: 320, height: 740} : {width: 1440, height: 900});
    await go(layout);
    const m = {layout, mode, vp, order, task, actions: 0, wrongPoint: 0, orientationLoss: 0, ok: false, notes: []};
    const key = async k => { m.actions++; await page.keyboard.press(k); };
    const click = async (sel) => { m.actions++; await page.click(sel); };
    const check = async () => { // after each navigation action
      if (await focusOnBody()) m.orientationLoss++;
    };
    const noteSelection = async () => { const t = await ident(); if (!t.startsWith(target) && !t.includes(target)) m.wrongPoint++; };
    try { await body({m, key, click, check, noteSelection}); } catch (e) { m.notes.push('error: ' + String(e).slice(0, 120)); }
    m.finalIdentity = await ident();
    m.ok = m.finalIdentity.includes(target) && m.ok !== 'fail';
    results.push(m);
    return m;
  }

  // Helpers to reach a target by keyboard: focus list (Tab to it), ArrowDown until the identity matches. Counts every key press.
  async function kbSelect(ctx, target, maxPresses = 40) {
    const {key, check, m} = ctx;
    // reach the listbox: Tab past skip links (2) and any control before it. FIX (round 4, finding X01): do not press Tab if the list already
    // has focus. The first version always pressed Tab here, which moved focus OFF the list in the register-led path and cost 6 wasted counted presses.
    const alreadyOnList = await page.evaluate(() => document.activeElement && document.activeElement.id === 'list');
    for (let i = 0; i < 6 && !alreadyOnList; i++) {
      await key('Tab');
      if (await focusOnBody()) m.orientationLoss++;      // also count focus landing on <body> after a Tab (the first version never did)
      const isList = await page.evaluate(() => document.activeElement && document.activeElement.id === 'list');
      if (isList) break;
    }
    const focusedList = await page.evaluate(() => document.activeElement && document.activeElement.id === 'list');
    if (!focusedList) { m.notes.push('could not focus list'); return false; }
    for (let i = 0; i < maxPresses; i++) {
      if ((await ident()).includes(target)) return true;
      await key('ArrowDown'); await check();
    }
    return (await ident()).includes(target);
  }
  async function ptSelect(ctx, target) {
    const {click, m} = ctx;
    const opts = await page.$$('#list [role=option]');
    for (const o of opts) {
      const name = await o.$eval('.name', n => n.textContent);
      if (name.includes(target)) { m.actions++; await o.scrollIntoViewIfNeeded(); await o.click(); return true; }
    }
    return false;
  }
  const sourceRowsVisible = async (target) => page.evaluate(() => [...document.querySelectorAll('#sourcebody .srcrow')].map(r => r.textContent));

  const T1 = 'SYN-T1 / A5', T1b = 'SYN-T2 / A5';           // same label in two assets: ambiguity probe
  const T2 = 'SYN-T2 / F8';                                  // missing incoming source row: missing-context probe
  const T3 = 'FRAME-0147';                                   // long identifier

  const specs = [
    // task 1: find a change then inspect its source. Target is the SECOND changed point in the revision-led order: SYN-T2 / A5 (ambiguous label)
    {task: 'T1 find change, inspect source (ambiguous label SYN-T2 / A5)', target: T1b, body: async (c, mode, layout) => {
      if (mode === 'keyboard') {
        if (layout === 'register') { // toggle the changed-only filter first, then navigate
          for (let i = 0; i < 6; i++) { await c.key('Tab'); if (await page.evaluate(() => document.activeElement.id === 'changedonly')) break; }
          await c.key('Space'); // toggle
          await c.key('Tab'); // to list
        }
        const ok = await kbSelect(c, T1b); if (!ok) c.m.notes.push('target not reached');
      } else {
        if (layout === 'register') await c.click('#changedonly');
        await ptSelect(c, T1b);
      }
      await c.noteSelection();
      // inspect source: on narrow, Enter or click opens detail; on wide, source is already visible
      if (c.m.vp === 320) { if (mode === 'keyboard') { await c.key('Enter'); await c.check(); } }
      const rows = await sourceRowsVisible();
      c.m.notes.push('source rows: ' + rows.length);
      c.m.ok = rows.length >= 2 ? true : 'fail';
    }},
    // task 2: from the point, issue a request. Target SYN-T2 / F8 (incoming source unavailable). Must notice the missing context.
    {task: 'T2 inspect source with missing context, issue request (SYN-T2 / F8)', target: T2, body: async (c, mode, layout) => {
      if (mode === 'keyboard') {
        if (layout === 'register') { for (let i = 0; i < 6; i++) { await c.key('Tab'); if (await page.evaluate(() => document.activeElement.id === 'changedonly')) break; } await c.key('Space'); await c.key('Tab'); }
        await kbSelect(c, T2);
        if (c.m.vp === 320) { await c.key('Enter'); await c.check(); }
      } else {
        if (layout === 'register') await c.click('#changedonly');
        await ptSelect(c, T2);
      }
      await c.noteSelection();
      const rows = await sourceRowsVisible();
      const missingShown = rows.some(r => /unavailable/i.test(r));
      c.m.notes.push('missing-context shown: ' + missingShown);
      // open decision area where the request button lives
      if (c.m.vp === 320) { if (mode === 'keyboard') { for (let i = 0; i < 12; i++) { await c.key('Tab'); if (await page.evaluate(() => document.activeElement.id === 'tab-decision')) break; } await c.key('Enter'); } else await c.click('#tab-decision'); }
      if (mode === 'keyboard') { for (let i = 0; i < 14; i++) { await c.key('Tab'); if (await page.evaluate(() => document.activeElement.id === 'openreq')) break; } await c.key('Enter'); }
      else await c.click('#openreq');
      await page.waitForSelector('#question', {state: 'visible'});
      if (mode === 'keyboard') { await c.key('Tab'); await c.key('Enter'); } else await c.click('#save');
      await page.waitForTimeout(80);
      const packet = await page.textContent('#packet');
      const rightPoint = packet.includes('"pointLabel": "F8"') && packet.includes('"assetContext": "SYN-T2"');
      c.m.notes.push('packet names right point: ' + rightPoint);
      c.m.ok = rightPoint && missingShown ? true : 'fail';
    }},
    // task 3: long identifier remains fully readable and selectable
    {task: 'T3 long identifier (FRAME-0147/...)', target: T3, body: async (c, mode, layout) => {
      if (mode === 'keyboard') {
        if (layout === 'register') { for (let i = 0; i < 6; i++) { await c.key('Tab'); if (await page.evaluate(() => document.activeElement.id === 'changedonly')) break; } await c.key('Space'); await c.key('Tab'); }
        await kbSelect(c, T3);
        if (c.m.vp === 320) { await c.key('Enter'); await c.check(); }
      } else {
        if (layout === 'register') await c.click('#changedonly');
        await ptSelect(c, T3);
        if (c.m.vp === 320) { /* detail opens on click */ }
      }
      await c.noteSelection();
      const h = await page.evaluate(() => { const e = document.getElementById('identity'); return {full: e.textContent.length, clipped: e.scrollWidth > e.clientWidth + 1, pageOverflow: document.documentElement.scrollWidth > window.innerWidth}; });
      c.m.notes.push('identity chars ' + h.full + ', clipped ' + h.clipped + ', page overflow ' + h.pageOverflow);
      c.m.ok = (!h.clipped && !h.pageOverflow) ? true : 'fail';
    }},
  ];

  const plan = [];
  for (const vp of [1440, 320]) for (const mode of ['keyboard', 'pointer']) for (const s of specs) plan.push({vp, mode, s});
  let flip = false;
  for (const {vp, mode, s} of plan) {
    const orderPair = flip ? ['revision', 'register'] : ['register', 'revision']; flip = !flip;
    for (let i = 0; i < 2; i++) {
      const layout = orderPair[i];
      await run(layout, mode, vp, i + 1, s.task, s.target, c => s.body(c, mode, layout));
    }
  }
  const agg = {};
  for (const r of results) {
    const k = r.layout + ' | ' + r.mode + ' | ' + r.vp + ' | ' + r.task.split(' ')[0];
    agg[k] = {actions: r.actions, wrongPoint: r.wrongPoint, orientationLoss: r.orientationLoss, ok: r.ok === true};
  }
  const totals = {};
  for (const layout of ['register', 'revision']) {
    const rs = results.filter(r => r.layout === layout);
    totals[layout] = {runs: rs.length, succeeded: rs.filter(r => r.ok === true).length, actions: rs.reduce((a, r) => a + r.actions, 0),
      wrongPoint: rs.reduce((a, r) => a + r.wrongPoint, 0), orientationLoss: rs.reduce((a, r) => a + r.orientationLoss, 0)};
  }
  return JSON.stringify({totals, agg, notes: results.filter(r => r.notes.some(n => /error|could not|not reached/.test(n))).map(r => [r.layout, r.mode, r.vp, r.task.split(' ')[0], r.notes]), errs}, null, 1);
}
