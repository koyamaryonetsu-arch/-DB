// 第138回 V9: 全部の 乗り物・船・馬車を 人を のせて 4つの むきで かく・まちがった 絵が 画面を 止めない
import test from 'node:test';
import assert from 'node:assert/strict';
import { FINE, paintMount, val } from '../public/js/client/render/vehicle-fine.js';
import { VEHICLE_ART } from '../public/js/client/render/vehicle-art.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { MountCache, hasFine, isBroken } from '../public/js/client/render/vehicle-fine-cache.js';

// きびしい にせの キャンバス: 大きさ・数・絵が おかしければ まちがいに する
let drawn = 0;
const num = (l) => l.forEach((v) => assert.ok(Number.isFinite(v), `数で ない ${l}`));
class Cv {
  constructor() { this.width = 0; this.height = 0; }
  getContext() {
    const num1 = (...a) => num(a);
    return {
      save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, translate: num1, scale: num1, rotate: num1, rect: num1, moveTo: num1, lineTo: num1, setTransform: num1, clearRect: num1,
      drawImage(c, ...a) { assert.ok(c?.width > 0 && c.height > 0, '絵が ない'); num(a); drawn++; },
      putImageData(d) { assert.ok(d.width > 0 && d.height > 0); },
      getImageData: (x, y, w, h) => { num([x, y, w, h]); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; },
    };
  }
}
globalThis.document ??= { createElement: () => new Cv() };
globalThis.ImageData ??= class { constructor(d, w, h) { assert.equal(d.length, w * h * 4); this.width = w; this.height = h; } };
const person = Object.assign(new Cv(), { width: 128, height: 168, res: 8 });

// うらの しごとを その場で
function cache() {
  const h = new HeroCache({ makeWorker: () => null }), m = new MountCache(h);
  h.tick = () => {};
  m.run = () => { const j = h.extra.find((q) => q.now) || h.extra[0]; h.extra.length = 0; h.later.length = 0; m.asked.clear(); if (j) j.done(paintMount(j.mount)); };
  return m;
}
const DIRS = ['down', 'up', 'left', 'right'];
const riders = { person: (() => { const f = () => person; f.run = () => person; return f; })(), empty: null };

const IDS = Object.keys(FINE);
for (const part of [0, 1, 2, 3]) {
  test(`全部の 乗り物・大鳥・竜・船・馬車（${part + 1}/4）: 人を のせた 絵と 乗り物だけの 絵が 4つの むきで 出る`, () => {
    assert.ok(IDS.includes('sky_bird') && IDS.includes('sky_dragon') && IDS.includes('star_dragon') && IDS.includes('ship') && IDS.includes('wagon') && IDS.length >= 123);
    for (const id of IDS.filter((_, i) => i % 4 === part)) {
      const m = cache();
      for (const [who, of] of Object.entries(riders)) for (const dir of DIRS) {
        m.rides.m.clear();
        let c = m.ride(id, who, of, dir, 0);
        if (!c) { m.run(); drawn = 0; c = m.ride(id, who, of, dir, 0); }
        assert.ok(!isBroken(id), `${id} ${dir} ${who}: まちがいが 出た`);
        assert.ok(c?.width > 0 && c.height > 0 && c.res === 8, `${id} ${dir} ${who}: 絵が ない`);
      }
    }
  });
}

test('表の あたいは 関数でも 数でも なしでも よい', () => {
  assert.equal(val(28, 'side'), 28);
  assert.equal(val((v) => v + 1, 1), 2);
  assert.equal(val(undefined, 1), undefined);
  FINE.zz_plain = { ...FINE.bicycle, crop: 30, lean: 0.1, win: undefined, ghosts: [[4, 0, 0.3]], roof: 2, hopY: 0.5, off: undefined, runAt: 1, arm: 3 };
  VEHICLE_ART.zz_plain = VEHICLE_ART.bicycle;
  try {
    for (const dir of DIRS) { const m = cache(); m.ride('zz_plain', 'k', riders.person, dir, 0); m.run(); assert.ok(m.ride('zz_plain', 'k', riders.person, dir, 0), dir); }
    assert.ok(!isBroken('zz_plain'));
  } finally { delete FINE.zz_plain; delete VEHICLE_ART.zz_plain; }
});

test('1つの 絵が まちがっても なげない: その 乗り物だけ これまでの 絵（null）に もどり、ほかは そのまま', () => {
  FINE.zz_bad = { ...FINE.bicycle, crop() { throw new Error('ためし'); } };
  VEHICLE_ART.zz_bad = VEHICLE_ART.bicycle;
  const err = console.error; let said = 0; console.error = () => said++;
  try {
    const m = cache();
    assert.equal(hasFine('zz_bad'), true);
    m.ride('zz_bad', 'k', riders.person, 'left', 0); m.run();
    assert.equal(m.ride('zz_bad', 'k', riders.person, 'left', 0), null);
    assert.equal(hasFine('zz_bad'), false);
    assert.equal(m.ride('zz_bad', 'k', riders.person, 'left', 0), null);
    assert.equal(said, 1, 'きろくは 1回だけ');
    assert.equal(hasFine('bicycle'), true);
  } finally { console.error = err; delete FINE.zz_bad; delete VEHICLE_ART.zz_bad; }
});

test('人の 絵が まだの 間（null）は まちがいに しない', () => {
  const m = cache(), none = () => null; none.run = () => null;
  for (const id of ['ninja_dash', 'bicycle', 'star_dragon']) { m.ride(id, 'n', none, 'left', 0); m.run(); assert.equal(m.ride(id, 'n', none, 'left', 0), null); assert.ok(!isBroken(id), id); }
});
