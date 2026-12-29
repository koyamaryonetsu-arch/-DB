// 人の 粗い 絵（res 4）: 動きが 重い 時・まだ こまかい 絵が ない 時に 出る。どの 装備も、こまかい 絵（res 8）と 同じ 色・同じ 形に 見える 事
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../public/js/shared/data/items.js';
import { paintHero } from '../public/js/client/render/hero.js';
import { paintFrame } from '../public/js/client/render/hero-frame.js';

const LOOK = { body: 0, style: 'short', hcol: 'brown', tone: 'light', face: 'std', color: 0 }, SLOTS = ['weapon', 'armor', 'shield', 'head'], DIRS = ['down', 'right', 'up'];
const ids = (slot) => Object.keys(ITEMS).filter((id) => ITEMS[id].type === slot && !id.includes('+') && !ITEMS[id].orig);
const wear = (slot, id) => SLOTS.map((s) => (s === slot ? id : s === 'armor' ? 'cloth' : '')).join();
// せかいの 1ドットごとの 平均の 色 [r, g, b, こさ]（すけた 所は 黒に まぜる）
function dots(img) {
  const n = img.res / 2, W = img.w / n, H = img.h / n, o = new Float64Array(W * H * 4);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const p = (y * img.w + x) * 4, a = img.rgba[p + 3] / 255 / n / n, q = (Math.floor(y / n) * W + Math.floor(x / n)) * 4; for (let c = 0; c < 3; c++) o[q + c] += img.rgba[p + c] * a; o[q + 3] += a * 255; }
  return o;
}
const far = (a, b, i) => Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2], a[i + 3] - b[i + 3]);
const bare = {};
// その 品で 絵が かわった 所（どちらかの 絵で）の、こまかい 絵と 粗い 絵の 色の ずれの 平均（0〜510。直す 前は、ほとんどの 品が 60 を こえて いた）
export function gapOf(slot, id, dir, paint = paintHero) {
  const at = (ek) => [8, 4].map((res) => dots(paint(LOOK, 'warrior', ek, dir, 0, res))), [F0, C0] = (bare[dir] ||= at(wear())), [F, C] = at(wear(slot, id));
  let n = 0, sum = 0; for (let i = 0; i < F.length; i += 4) if (far(F, F0, i) > 24 || far(C, C0, i) > 24) { n++; sum += far(F, C, i); }
  return n ? sum / n : 0;
}

test('ぜんぶの 武器・よろい・盾・帽子: 粗い 絵の 色と 形が、こまかい 絵と 同じ', () => {
  const bad = [];
  for (const slot of SLOTS) {
    const l = ids(slot); assert.ok(l.length > 100, slot);
    l.forEach((id, i) => { const g = gapOf(slot, id, DIRS[i % 3]); if (g > 30) bad.push(`${slot} ${ITEMS[id].name} ${g.toFixed(0)}`); });
  }
  assert.deepEqual(bad, []);
});

test('動く コマも: 大きさ・足もと・にぎった 手が ぴったり 半分。すけた ふちが ない', () => {
  const ek = 'iron_sword,iron_armor,iron_shield,iron_helm';
  for (const [act, i, dir] of [['run', 2, 'right'], ['walk', 0, 'down'], ['idle', 3, 'up'], ['swing', 2, 'left'], ['atk', 'side', 'right'], ['pose', 0, 'right']]) {
    const [f, c] = [8, 4].map((res) => paintFrame({ look: LOOK, job: 'warrior', ek, dir, act, i, res }));
    assert.equal(c.res, 4); for (const k of ['w', 'h']) assert.ok(Math.abs(f[k] / 2 - c[k]) <= 2, `${act} ${k} ${f[k]} ${c[k]}`); for (const k of ['ax', 'ay']) assert.ok(Math.abs(f[k] - c[k]) <= 0.5, `${act} ${k} ${f[k]} ${c[k]}`);
    assert.deepEqual(c.grip, f.grip); for (let p = 3; p < c.rgba.length; p += 4) assert.ok(c.rgba[p] === 0 || c.rgba[p] === 255, act);
  }
});

test('止まった 絵の 大きさは 今までと 同じ（64×84・128×168）', () => {
  for (const [res, w, h] of [[4, 64, 84], [8, 128, 168]]) { const q = paintHero(LOOK, 'hero', undefined, 'down', 0, res); assert.deepEqual([q.w, q.h, q.res], [w, h, res]); }
});
