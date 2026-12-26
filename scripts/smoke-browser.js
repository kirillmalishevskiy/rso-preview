#!/usr/bin/env node
/**
 * Живой браузерный smoke-тест прототипа РСО (Node 20+ + Chrome/Edge CDP, без npm-зависимостей).
 * Проверяет все актуальные маршруты на 1440x900, 1024x900 и 390x844:
 * - 0 ошибок JS/консоли, непустой рендер, 0 битых картинок (naturalWidth > 0), 0 горизонтального переполнения;
 * - живая проверка window.RSO_D04 (15 словарей / 260 значений / 42 условий) и гидратация localStorage.
 */
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp'
};

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  throw new Error('Chrome/Edge not found; set CHROME_PATH');
}

function freePort() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
    s.on('error', rej);
  });
}

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const full = path.join(ROOT, p);
      if (!full.startsWith(path.normalize(ROOT)) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404); res.end('404'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

async function waitCDP(port) {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); if (r.ok) { const j = await r.json(); if (j.find(x => x.type === 'page')) return j.find(x => x.type === 'page'); } } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('CDP timeout on port ' + port);
}

class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.id = 0; this.cb = new Map(); this.errs = []; }
  open() {
    return new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
      this.ws.addEventListener('message', (ev) => {
        const m = JSON.parse(ev.data);
        if (m.method === 'Runtime.exceptionThrown') this.errs.push('EXC: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
        if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
          const u = m.params.entry.url || '';
          if (!u.includes('fonts.g') && !u.endsWith('/favicon.ico')) this.errs.push('LOG: ' + m.params.entry.text + ' (' + u + ')');
        }
        if (m.id && this.cb.has(m.id)) { const fn = this.cb.get(m.id); this.cb.delete(m.id); fn(m); }
      });
    });
  }
  send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      this.cb.set(id, (m) => m.error ? rej(new Error(m.error.message)) : res(m.result));
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async goto(url, waitMs = 450) {
    this.errs = [];
    await this.send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, waitMs));
    for (let i = 0; i < 40; i++) {
      if (await this.eval("document.readyState==='complete'")) break;
      await new Promise(r => setTimeout(r, 100));
    }
    await new Promise(r => setTimeout(r, 200));
  }
  close() { try { this.ws.close(); } catch {} }
}

const ROUTES = [
  ['hub', '/index.html'],
  ['admin', '/proto/admin/index.html'],
  ['dicts', '/proto/index.html#/admin/settings'],
  ['lk_main', '/proto/lk/index.html'],
  ['lk_companies', '/proto/lk/index.html?tab=companies'],
  ['lk_company_101', '/proto/lk/index.html?tab=company-101'],
  ['lk_offers', '/proto/lk/index.html?tab=offers'],
  ['lk_offer_edit', '/proto/lk/index.html?tab=offer_edit&id=o1'],
  ['lk_requests', '/proto/lk/index.html?tab=requests'],
  ['lk_req_edit', '/proto/lk/index.html?tab=req_edit&id=r1'],
  ['lk_apps', '/proto/lk/index.html?tab=applications'],
  ['pub_offers', '/proto/index.html#/offers'],
  ['pub_offer_o1', '/proto/index.html#/offers/o1'],
  ['pub_requests', '/proto/index.html#/requests'],
  ['pub_req_r1', '/proto/index.html#/requests/r1'],
  ['companies', '/proto/index.html#/companies'],
  ['people', '/proto/index.html#/people'],
  ['pub_company', '/proto/index.html#/companies/101'],
  ['pub_person', '/proto/index.html#/people/a_sokolov'],
  ['auc_lots', '/auction.html#/lots'],
  ['auc_lot1', '/auction.html#/lot/1'],
  ['auc_admin', '/auction.html#/admin'],
  ['auc_editor', '/auction.html#/admin/lot/1'],
  ['ev_catalog', '/events.html#/catalog'],
  ['ev_calendar', '/events.html#/calendar'],
  ['ev_detail', '/events.html#/event/ev-sportbiz-2027'],
  ['ev_org', '/events.html#/organizer'],
  ['ev_admin', '/events.html#/admin'],
];

(async () => {
  const browser = findBrowser();
  const cdpPort = await freePort();
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rso-smoke-'));
  const srv = await startServer();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const proc = spawn(browser, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND, MAP fonts.gstatic.com ~NOTFOUND',
    `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDir}`, '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' });

  let pass = 0, fail = 0;
  const failures = [];
  const check = (name, cond, detail = '') => {
    if (cond) pass++;
    else { fail++; failures.push(`${name}: ${detail}`); console.error(`FAIL | ${name} :: ${detail}`); }
  };

  try {
    const page = await waitCDP(cdpPort);
    const cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.open();
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable');

    // Pass 1: 1440x900 across all routes (clean profile)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    for (const [name, rel] of ROUTES) {
      await cdp.goto(base + rel);
      const st = await cdp.eval(`(() => {
        const imgs = [...document.images].filter(i => i.offsetParent !== null);
        const broken = imgs.filter(i => i.naturalWidth === 0).map(i => i.getAttribute('src'));
        return { textLen: document.body.innerText.trim().length, overflow: document.documentElement.scrollWidth - window.innerWidth, broken };
      })()`);
      check(`1440:${name}`, cdp.errs.length === 0 && st.textLen > 80 && st.overflow <= 1 && st.broken.length === 0,
        `errs=${cdp.errs.length} text=${st.textLen} ov=${st.overflow}px broken=${JSON.stringify(st.broken)} ${cdp.errs[0] || ''}`);
      if (name === 'dicts') {
        const d04 = await cdp.eval(`(() => {
          const r = window.RSO_D04 && window.RSO_D04.rawItems;
          if (!r) return null;
          const dicts = Object.keys(r).length;
          const items = Object.values(r).reduce((s, a) => s + a.length, 0);
          const conds = (r.PublicationType || []).reduce((s, x) => s + (x.options || []).length, 0);
          return { dicts, items, conds, org: (r.OrgType || []).length, cat: (r.Category || []).length };
        })()`);
        check('runtime:RSO_D04', d04 && d04.dicts === 15 && d04.items === 260 && d04.conds === 42 && d04.org === 18 && d04.cat === 48, JSON.stringify(d04));
      }
    }

    // Pass 2: 1024x900 & 390x844 on all routes + localStorage hydration check
    const responsiveTargets = ROUTES.map(([name]) => name);
    for (const [w, h, mob] of [[1024, 900, false], [390, 844, true]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
      for (const key of responsiveTargets) {
        const [, rel] = ROUTES.find(([n]) => n === key);
        await cdp.goto(base + rel, 350);
        const st = await cdp.eval(`({ textLen: document.body.innerText.trim().length, overflow: document.documentElement.scrollWidth - window.innerWidth, broken: [...document.images].filter(i => i.offsetParent !== null && !i.naturalWidth).map(i=>i.src) })`);
        check(`${w}:${key}`, cdp.errs.length === 0 && st.textLen > 80 && st.overflow <= 1 && !st.broken.length, `broken=${st.broken} errs=${cdp.errs.length} ov=${st.overflow}px ${cdp.errs[0] || ''}`);
      }
    }
    // Hydration reload check with non-empty localStorage
    await cdp.goto(base + '/proto/lk/index.html', 400);
    await cdp.eval("localStorage.setItem('rso_unified_proto_d04_v11', localStorage.getItem('rso_unified_proto_d04_v11') || '{}')");
    await cdp.goto(base + '/proto/index.html#/requests/r1', 400);
    check('hydration:localStorage', cdp.errs.length === 0 && await cdp.eval('document.body.innerText.trim().length > 100'), cdp.errs[0] || '');
    const delivery = require('./check-delivery');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width:1440, height:900, deviceScaleFactor:1, mobile:false });
    for (const [name, probe, route] of [
      ['market', delivery.market, '/proto/index.html#/requests/r1'],
      ['cabinet', delivery.cabinet, '/proto/lk/index.html']
    ]) {
      await cdp.goto(base + route);
      const issues = await cdp.eval('(' + probe.toString() + ')()');
      check(name, !issues.length && !cdp.errs.length, issues.concat(cdp.errs).join(', '));
    }
    cdp.close();
  } finally {
    try { proc.kill(); } catch {}
    srv.close();
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
  }

  console.log(`SMOKE_BROWSER_DONE: ${pass} PASS / ${fail} FAIL`);
  if (fail > 0) process.exit(1);
})();
