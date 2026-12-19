const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function canvas() {
  const ctx = {
    fillRect() {}, drawImage() {},
    createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; },
    getImageData(x, y, w, h) { return this.createImageData(w, h); },
  };
  return { getContext: () => ctx };
}

const env = vm.createContext({ window: {}, document: { createElement: canvas } });
for (const file of ['sim.js', 'cpu.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), env);
}
const { CpuSim } = env.window.WL;

function makeSim() {
  const sim = new CpuSim(canvas());
  sim.setSize(80, 80);
  sim.flushMask();
  return sim;
}

function close(a, b) {
  assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);
}

test('CPU advances the five-point stencil, including the intensity average and readback', () => {
  const sim = makeSim();
  const i = 40 * sim.w + 40;
  sim.current[i] = 0.2;
  sim.previous[i] = 0.1;
  sim.step(1 / 180);
  const next = 0.3 - sim.C ** 2 * 0.8;
  close(sim.current[i], next);
  close(sim.intensity[i], 0.0045 * next ** 2);
  for (const offset of [1, -1, sim.w, -sim.w]) close(sim.current[i + offset], 0.2 * sim.C ** 2);
  sim.probe = { nx: 0.5, ny: 0.5 };
  sim.screen.nx = 0.5;
  const point = sim.readProbe(new Float32Array(4));
  const col = sim.readScreenProfile(new Float32Array(160));
  close(point[0], col[40]);
  close(point[2], col[120]);
  close(point[1], 0.2);
  close(sim.t, 1 / 180);
});

test('CPU distinguishes reflective, absorbing and refractive cells, and respects rigid edges', () => {
  const sim = makeSim();
  const i = 40 * sim.w + 40;
  const data = new Uint8ClampedArray(sim.w * sim.h * 4);
  data[(i - 1) * 4] = 255;
  data[(i + 1) * 4 + 1] = 255;
  data[(i - sim.w) * 4 + 2] = 255;
  sim.getMaskImageData = () => ({ data });
  sim.maskDirty = true;
  sim.current[i] = 0.5;
  sim.current[0] = 0.5;
  sim.bound = 1;
  sim.step(1 / 180);
  assert.equal(sim.current[0], 0);
  assert.equal(sim.current[i - 1], 0);
  close(sim.current[i + 1], 0.5 * sim.C ** 2 * 0.4);
  close(sim.current[i - sim.w], 0.5 * sim.C ** 2 / 2.56);
});

test('paused frames stay still until a source, probe, overlay, field or wall changes', () => {
  const sim = makeSim();
  const check = () => {
    assert.equal(sim.needsPaint(true), true);
    assert.equal(sim.needsPaint(true), false);
  };
  check();
  sim.sources.push({ nx: 0.5, ny: 0.5, type: 0, on: true, phase: 0, amp: 0.15, freq: 5 });
  check();
  sim.sources[0].nx += 0.2;
  check();
  sim.probe = { nx: 0, ny: 1 };
  check();
  sim.pal++;
  check();
  sim.setOverlayGeometry({});
  check();
  sim.setOverlayGeometry(null);
  check();
  sim.setOverlayGeometry(null);
  assert.equal(sim.needsPaint(true), false);
  sim.step(1 / 180);
  check();
  sim.impulse(15, 12, 1, 3);
  check();
  sim.clearWalls();
  assert.equal(sim.needsPaint(true), true);
  sim.flushMask();
  assert.equal(sim.needsPaint(true), false);
  assert.equal(sim.needsPaint(false), true);
  sim.resetField();
  assert.equal(sim.t, 0);
  assert.ok(sim.current.every(x => x === 0));
  assert.ok(sim.previous.every(x => x === 0));
  assert.ok(sim.intensity.every(x => x === 0));
});
