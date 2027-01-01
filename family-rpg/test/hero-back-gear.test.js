// うしろむきの 主人公: ぶきと 盾は からだの まえに かまえて いるので、からだの むこうに かくれる（さきだけ 見える）
import test from 'node:test';
import assert from 'node:assert/strict';
import { paintHero } from '../public/js/client/render/hero.js';

const NONE = { weapon: null, armor: 'cloth', shield: null, head: null };
const paint = (eq, dir, f = 0, res = 4, job = 'warrior') => paintHero({ body: 0, style: 'short', hcol: 'black' }, job, { ...NONE, ...eq }, dir, f, res);
// なにも もたない 絵と ちがう ドットの かず
function diff(eq, dir, f = 0, res = 4) {
  const a = new Uint32Array(paint(eq, dir, f, res).rgba.buffer), b = new Uint32Array(paint({}, dir, f, res).rgba.buffer);
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
}
// ぶきの 色（ほかの 服・かみには ない 明るい 金ぞくの 色）の ドット
function bright(eq, dir, f) {
  const { rgba } = paint(eq, dir, f);
  const none = new Set(new Uint32Array(paint({}, dir, f).rgba.buffer));
  let n = 0;
  for (const c of new Uint32Array(rgba.buffer)) if (c >>> 24 && !none.has(c)) n++;
  return n;
}

test('うしろむきでは、ぶきの 大部分が からだに かくれて、さきだけ 見える', () => {
  for (const weapon of ['steel_sword', 'iron_sword', 'iron_spear', 'battle_axe', 'iron_claw']) {
    for (const f of [0, 1]) {
      const front = bright({ weapon }, 'down', f), back = bright({ weapon }, 'up', f);
      assert.ok(back > 0, `${weapon} が すこしは 見える`);
      assert.ok(back < front * 0.8, `${weapon} コマ${f}: まえ ${front} ドット / うしろ ${back} ドット`);
    }
  }
});

test('うしろむきでは、盾も からだの むこう（そとの がわだけ 見える）', () => {
  for (const shield of ['leather_shield', 'iron_shield', 'dragon_shield']) {
    for (const f of [0, 1]) {
      const front = bright({ shield }, 'down', f), back = bright({ shield }, 'up', f);
      assert.ok(back > 0, `${shield} が すこしは 見える`);
      assert.ok(back < front * 0.7, `${shield} コマ${f}: まえ ${front} ドット / うしろ ${back} ドット`);
    }
  }
});

test('うしろむきの ぶきと 盾は、せなかと あたまの まえに 出ない', () => {
  for (const res of [4, 8]) {
    const k = res / 2, w = 32 * k;
    for (const weapon of ['steel_sword', 'iron_spear', 'battle_axe', 'iron_claw', 'oak_staff']) {
      const a = new Uint32Array(paint({ weapon, shield: 'iron_shield' }, 'up', 0, res).rgba.buffer), b = new Uint32Array(paint({}, 'up', 0, res).rgba.buffer);
      // あたま（横 8〜24 マス。あごの よこは 11〜21）と、うでの うちがわの せなか（横 12〜20 マス、すそ まで）は、なにも もたない ときと 同じ
      for (let y = 4 * k; y < 31 * k; y++) {
        const [x0, x1] = y < 18 * k ? [9, 23] : y < 21 * k ? [11, 21] : [12, 20];
        for (let x = x0 * k; x < x1 * k; x++) assert.equal(a[y * w + x], b[y * w + x], `${weapon} res${res} (${x / k}, ${y / k})`);
      }
    }
  }
  assert.ok(diff({ weapon: 'steel_sword' }, 'up') > 0);
});
