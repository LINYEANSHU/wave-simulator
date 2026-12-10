const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const experiment = require('../js/experiment.js');

const setup = {
  scene: 'waveguide', tool: 'wall', paused: true, speed: 0.5, brush: 8,
  newFreq: 5, newAmp: 0.5, C: 0.62, gain: 2.5, view: 1, pal: 2, bound: 1, wallMat: 1,
  screen: { nx: 0.7, on: true }, probe: { nx: 0.2, ny: 0.4 },
  sources: [{ nx: 0.18, ny: 0.5, type: 0, freq: 3, amp: 0.5, phase0: 0, on: false,
    motion: { ux: 0.075, uy: 0, minX: 0.16, maxX: 0.84 } }],
  mask: 'data:image/png;base64,aW1hZ2U=',
};

test('experiment snapshot preserves materials, moving source settings and measurement positions', () => {
  assert.deepEqual(experiment.decode(experiment.encode(setup)), setup);
  const glassSetup = { ...setup, scene: 'lens', wallMat: 2 };
  assert.deepEqual(experiment.decode(experiment.encode(glassSetup)), glassSetup);
});

test('experiment decoder rejects unsafe wall sources and invalid model parameters', () => {
  const encode = overrides => JSON.stringify({ version: 1, ...setup, ...overrides });
  assert.throws(() => experiment.decode(encode({ mask: 'https://example.com/walls.png' })));
  assert.throws(() => experiment.decode(encode({ C: 0.71 })));
  assert.throws(() => experiment.decode(encode({ wallMat: 3 })));
  assert.throws(() => experiment.decode(encode({ sources: [{ ...setup.sources[0], amp: null }] })));
});

test('all scenes including lens, prism, mach, and phased build cleanly with bilingual metadata', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'scenes.js'), 'utf8');
  const sandbox = { window: { WL: { DT_RATE: 180 } } };
  sandbox.WL = sandbox.window.WL;
  vm.runInNewContext(src, sandbox);
  const scenes = sandbox.window.WL.SCENES;

  for (const id of ['lens', 'prism', 'mach', 'phased']) {
    assert.ok(Object.hasOwn(scenes, id), `missing required scene: ${id}`);
  }

  for (const [id, sc] of Object.entries(scenes)) {
    assert.ok(sc.name && sc.nameEn, `${id} must define bilingual names`);
    assert.ok(sc.desc && sc.descEn, `${id} must define bilingual descriptions`);
    assert.ok(sc.tip && sc.tipEn, `${id} must define bilingual tips`);
    const builtSources = [];
    let drawOps = 0;
    sc.build({
      W: 960, H: 540, C: 0.62,
      addSource(o) {
        builtSources.push({
          nx: o.nx, ny: o.ny,
          freq: o.freq, amp: o.amp,
          type: o.type ?? 0,
          phase0: o.phase0 ?? 0,
          on: true,
          motion: o.motion ?? null,
        });
      },
      barrierGaps() { drawOps++; },
      wallRect() { drawOps++; },
      wallStroke() { drawOps++; },
      glassPoly(pts) { assert.ok(Array.isArray(pts) && pts.length >= 3); drawOps++; },
      glassLens(cx, cy, halfH, radius) { assert.ok(halfH > 0 && radius > halfH); drawOps++; },
    });
    assert.ok(builtSources.length >= 1 && builtSources.length <= 8, `${id} source count valid`);
    if (id === 'lens' || id === 'prism') assert.ok(drawOps > 0, `${id} should draw refractive geometry`);
    if (id === 'mach') assert.ok(builtSources[0].motion && builtSources[0].motion.ux * 960 > 0.62 * 180, 'mach source must exceed wave speed');
    if (id === 'phased') {
      assert.equal(builtSources.length, 5);
      assert.ok(builtSources[4].phase0 > builtSources[0].phase0, 'phased array must have progressive phase offsets');
    }
    const candidate = { ...setup, scene: id, sources: builtSources };
    assert.doesNotThrow(() => experiment.encode(candidate), `${id} sources must satisfy experiment schema`);
  }
});
