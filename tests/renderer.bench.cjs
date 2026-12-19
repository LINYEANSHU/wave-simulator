// Optional browser test. Supply a Playwright install and a local Chromium binary.
// PLAYWRIGHT_MODULE=playwright CHROME_PATH=... node tests/renderer.bench.cjs 0854b3c
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.argv[2] || '0854b3c';
const root = path.resolve(__dirname, '..');
const origin = 'http://wave.test/';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

async function load(browser, baseline, fallback) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
  page.on('pageerror', e => { throw e; });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(origin)) return route.abort();
    const file = new URL(url).pathname.slice(1) || 'index.html';
    assert.match(file, /^(index\.html|(css|js)\/[\w.-]+)$/);
    const body = baseline ? execFileSync('git', ['show', base + ':' + file], { cwd: root })
      : fs.readFileSync(path.join(root, file));
    return route.fulfill({ body, contentType: mime[path.extname(file)] + '; charset=utf-8' });
  });
  await page.addInitScript(force => {
    if (force === 'webgl') {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, options) {
        return kind === 'webgl2' ? null : original.call(this, kind, options);
      };
    } else if (force === 'float') {
      const original = WebGL2RenderingContext.prototype.getExtension;
      WebGL2RenderingContext.prototype.getExtension = function (name) {
        return name === 'EXT_color_buffer_float' ? null : original.call(this, name);
      };
    }
    // Drive an identical input burst between frames, independent of monitor refresh.
    window.requestAnimationFrame = fn => { window.frame = fn; return 1; };
    window.setInterval = () => 1;
  }, fallback);
  await page.goto(origin);
  assert.equal(await page.evaluate(() => document.getElementById('fatal').hidden && !!WL.ui.ready), true);
  return page;
}

async function run(browser, baseline) {
  const page = await load(browser, baseline);
  const result = await page.evaluate(() => {
    const { sim, ui } = WL;
    if (!sim.gl) throw new Error('This benchmark needs a WebGL2 implementation');
    ui.setPaused(true);
    const input = document.querySelector('#screenX');
    const read = sim.readScreenProfile.bind(sim), draw = sim.render.bind(sim);
    let reads = 0, draws = 0;
    sim.readScreenProfile = out => { reads++; return read(out); };
    sim.render = t => { draws++; draw(t); };
    const tick = () => window.frame(performance.now());
    tick(); tick();
    const samples = [], inputTimes = [];
    const pixel = new Float32Array(4);
    for (let pass = 0; pass < 17; pass++) {
      // Drain previous rendering before timing the input handlers and submission.
      sim.readProbe(pixel);
      reads = 0;
      const start = performance.now();
      for (let k = 0; k < 32; k++) {
        input.value = (35 + k + pass) / 100;
        input.dispatchEvent(new Event('input'));
      }
      const inputDone = performance.now();
      tick();
      sim.readProbe(pixel);
      if (pass >= 4) {
        samples.push(performance.now() - start);
        inputTimes.push(inputDone - start);
      }
    }
    const burstReads = reads;
    draws = 0;
    for (let i = 0; i < 12; i++) tick();
    const idleDraws = draws;
    document.querySelector('#btnStep').click();
    tick();
    return { frameMs: samples.sort((a, b) => a - b)[6], inputMs: inputTimes.sort((a, b) => a - b)[6],
      reads: burstReads, idleDraws, stepDraws: draws - idleDraws,
      x: sim.screen.nx, time: sim.t, width: sim.w, height: sim.h };
  });
  if (!baseline) {
    const errors = await page.evaluate(() => {
      const gpu = new WL.WaveSim(document.createElement('canvas'));
      const cpu = new WL.CpuSim(document.createElement('canvas'));
      const output = [];
      for (const sim of [gpu, cpu]) {
        sim.setSize(96, 72);
        sim.sources.push({ nx: 0.25, ny: 0.5, type: 0, phase: 0, freq: 5, amp: 0.2, on: true });
        sim.sources.push({ nx: 0.1, ny: 0.5, type: 1, phase: 0, freq: 3, amp: 0.12, on: true });
        sim.wallRect(45, 0, 2, 30, 0);
        sim.wallRect(38, 32, 4, 9, 2);
        sim.wallRect(30, 50, 6, 13, 1);
        sim.impulse(23.5, 31, 0.2, 4);
        for (let i = 0; i < 64; i++) sim.step(WL.DT);
        const values = [];
        for (const nx of [0.08, 0.25, 0.4, 0.51, 0.65]) {
          sim.screen.nx = nx;
          values.push(...sim.readScreenProfile(new Float32Array(2 * sim.h)));
        }
        output.push(values);
      }
      return { max: Math.max(...output[0].map((v, i) => Math.abs(v - output[1][i]))),
        signal: Math.max(...output[0].map(Math.abs)) };
    });
    console.log('CPU vs WebGL2, 64 steps, 720 values', errors);
    assert.ok(errors.signal > 0.01 && errors.max < 0.001);
  }
  await page.close();
  return result;
}

async function fallbackCheck(browser, kind) {
  const page = await load(browser, false, kind);
  const result = await page.evaluate(() => {
    const { sim, ui } = WL;
    if (!sim.cpu) throw new Error('No CPU fallback');
    ui.setPaused(true);
    for (const id of Object.keys(WL.SCENES)) {
      ui.loadScene(id, true);
      document.getElementById('btnStep').click();
      window.frame(performance.now());
      if (!sim.current.every(Number.isFinite)) throw new Error(id);
    }
    ui.loadScene('slit2', true);
    document.getElementById('btnLang').click();
    document.getElementById('btnStep').click();
    window.frame(performance.now());
    const on = document.querySelector('#exportScreen');
    if (!on.title.includes('导出') || on.disabled) throw new Error('CSV control unavailable');
    return { scenes: Object.keys(WL.SCENES).length, height: sim.h };
  });
  const download = page.waitForEvent('download', { timeout: 3000 });
  await page.locator('#exportScreen').evaluate(el => el.click());
  const csv = fs.readFileSync(await (await download).path(), 'utf8').split('\r\n');
  assert.equal(csv.length, 1 + result.height);
  assert.ok(csv.slice(1).every((row, y) => row.split(',').every(n => Number.isFinite(+n)) && +row.split(',')[2] === y));
  console.log('No ' + kind, result, 'CSV rows', csv.length - 1);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const before = await run(browser, true);
    const after = await run(browser, false);
    console.log({ before, after, inputSpeedup: before.inputMs / after.inputMs,
      fullFrameSpeedup: before.frameMs / after.frameMs });
    assert.equal(after.reads, 1);
    assert.equal(after.idleDraws, 0);
    assert.equal(after.stepDraws, 1);
    for (const k of ['x', 'time', 'width', 'height']) assert.equal(after[k], before[k]);
    for (const kind of ['webgl', 'float']) await fallbackCheck(browser, kind);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
