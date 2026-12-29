// 横から見る 冒険: 通常攻撃の 見た目（武器 10種 × 5回。client/render/famact-swing.js・hero-poses.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMS, COMBO5, armOf } from '../public/js/shared/data/famact.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { CATS, MOVES, moveOf, posesOf, emptyHand, swingCat, swingOf, swingU, swingBody, gripAt, drawSwing, drawShot, drawBack, hitFx } from '../public/js/client/render/famact-swing.js';
import { POSES } from '../public/js/client/render/hero-poses.js';
import { paintFrame } from '../public/js/client/render/hero-frame.js';
import { save, Sparks, SideArt } from '../public/js/client/render/famact-art.js';
import { canvas, playSide } from './famact-play.js';

const ALL = [...CATS, 'fist'], one = (cat) => Object.keys(ITEMS).find((id) => ITEMS[id].cat === cat && !id.includes('+')) || null;
const who = (cat) => ({ eq: `${one(cat) || ''},,,`, job: 'warrior', arm: armOf(cat), look: {} });

test('10種 すべてに 5回分: 構えも 光も、5つとも ちがう', () => {
  assert.deepEqual([...CATS].sort(), ['axe', 'bat', 'boomerang', 'claw', 'dagger', 'fan', 'spear', 'staff', 'sword', 'whip']);
  for (const cat of ALL) {
    assert.equal(MOVES[cat].length, COMBO5.n, cat);
    assert.equal(new Set(MOVES[cat].map((m) => m.f.map((q) => q[0]).join())).size, COMBO5.n, `${cat} 体の 動き`);
    for (const m of MOVES[cat]) { assert.equal(m.f[0][1], 0, cat); assert.ok(m.f.every(([p, t], i) => POSES[p] && (!i || t > m.f[i - 1][1])), `${cat} ${m.fx}`); }
    if (!ARMS[armOf(cat)].fly) assert.equal(new Set(MOVES[cat].map((m) => m.fx)).size, COMBO5.n, `${cat} 光の 形`);
    assert.ok(posesOf(cat).length <= 14, `${cat} 焼く コマが 多すぎない`);
  }
});

test('強さ・間・長さの 数字は 変えて いない', () => {
  assert.deepEqual(COMBO5, { n: 5, rest: 500, gap: 600 });
  const n = Object.fromEntries(Object.entries(ARMS).map(([k, a]) => [k, [a.cd, a.on, a.dmg, a.fin, a.reach, a.up, a.low]]));
  assert.deepEqual(n, { sword: [330, 150, 6, 15, 1.9, 1.9, 0.2], spear: [390, 170, 6, 14, 2.9, 1.15, -0.3], claw: [215, 110, 4, 13, 1.45, 1.5, 0.1], shot: [400, 0, 5, 11, undefined, undefined, undefined] });
  assert.deepEqual(ARMS.shot.fly, { v: 12.5, life: 560, r: 0.42 });
});

test('見えて いる 武器と 本当の 武器: 型が 同じなら 見えて いる 方、ちがえば 本当の 方', () => {
  const eq = (c) => `${one(c)},,,`;
  assert.equal(swingCat(eq('whip'), 'warrior', 'spear', one('spear')).cat, 'whip');
  assert.equal(swingCat(eq('sword'), 'warrior', 'spear', one('whip')).cat, 'whip');
  assert.equal(swingCat(eq('sword'), 'warrior', 'shot').cat, 'staff', '家族の 本当の 武器は 分からない: 型の 代表');
  assert.equal(swingCat(',,,', 'warrior', 'claw').cat, 'fist');
  assert.equal(swingCat(eq('sword'), 'warrior', 'claw', null).cat, 'fist', '自分が 素手');
  assert.equal(swingCat(eq('sword'), 'warrior', 'claw').cat, 'claw');
});

test('描いても こわれない: 右・左、手前・奥、かざりを へらした 時も', () => {
  const q0 = save.q;
  try {
    for (const q of [0, 2, 3]) for (const cat of ALL) {
      save.q = q; const G = swingOf(who(cat)), x = canvas(); assert.equal(G.cat, cat);
      for (let k = 1; k <= 5; k++) {
        let n = 0;
        for (let u = 0; u <= 1; u += 0.02) for (const f of [1, -1]) { const B = swingBody(cat, k, u); assert.ok(POSES[B.pose] && Math.abs(B.dx) < 1 && B.dy <= 0 && B.dy > -1); const g = gripAt({ grip: [6, -9, 0.2] }, B); x.n = 0; drawSwing(x, G, k, u, 10, 11, f, g, false); drawSwing(x, G, k, u, 10, 11, f, g, true); n = Math.max(n, x.n); if (ARMS[armOf(cat)].fly) { drawShot(x, G, { k, d: f, last: true }, 12, 10, u * 560); drawBack(x, G, { k, x0: 15, y0: 10 }, u, 10, 10, null); } }
        assert.equal(x.depth, 0); assert.ok(n > 0 && n < 800, `${cat} ${k} ${n}`);
        hitFx(new Sparks(), G, k, 3, 4, 1, 1);
      }
    }
  } finally { save.q = q0; }
});

test('当たったら、武器が とどいた 絵まで 早送り（もどらない・終わりは 同じ 時）', () => {
  for (const cat of ALL) for (let k = 1; k <= 5; k++) for (const h of [0, 0.1, 0.4]) {
    let was = 0; for (let u = h; u <= 1.0001; u += 0.01) { const v = swingU(cat, k, u, h, (u - h) * 330); assert.ok(v >= was - 1e-9 && v >= u - 1e-9 && v <= 1.0001, `${cat} ${k} ${u} ${v}`); was = v; }
    assert.ok(Math.abs(was - 1) < 0.011); assert.equal(swingU(cat, k, 0.3, null, 0), 0.3);
  }
  assert.ok(swingU('whip', 1, 0.15, 0, 50) > 0.3);
});

test('鞭は 手に 棒が 見えない・ブーメランは 投げた 後 手に 無い。にぎった 手の 場所が 分かる', () => {
  for (const p of posesOf('whip')) assert.ok(emptyHand('whip', p), p);
  for (const m of MOVES.boomerang) assert.ok(emptyHand('boomerang', m.f[m.f.length - 1][0]));
  assert.ok(!emptyHand('sword', 'side'));
  const go = (i, ek) => paintFrame({ look: { body: 0 }, job: 'warrior', ek, dir: POSES[i].dir || 'right', act: 'atk', i, res: 4 });
  for (const p of ['coil', 'lash', 'lasso']) assert.ok(go(p, ',iron_armor,,').grip.every(Number.isFinite), p);
  const a = go('high', 'iron_sword,,,').grip, b = go('low', 'iron_sword,,,').grip; assert.ok(a[1] < b[1] - 3 && a[0] < b[0] - 3, 'ふりかぶると 手は 上・後ろ');
});

test('先に 焼く: 自分の 攻撃は 先の 列、家族の 攻撃は 後の 列。まだの 時は 近い 構え', () => {
  const H = { extra: [], later: [] }, A = new SideArt(H), o = { ...who('whip'), rough: {} };
  A.warmHero(o, true, { cat: 'whip' }); const at = (l) => l.filter((j) => j.hero.act === 'atk');
  assert.equal(at(H.extra).length, posesOf('whip').length); assert.ok(at(H.extra).every((j) => j.hero.ek.startsWith(',')), '武器の 絵 なし'); assert.equal(at(H.later).length, 0);
  const p = { ...who('sword'), look: { body: 1 }, rough: {} }; A.warmHero(p, false, { cat: 'sword' }); assert.equal(at(H.later).length, posesOf('sword').length);
  const c = { cv: {} }; A.m.set(`${A.heroKey(p)}|atk|low`, c); assert.equal(A.atk(p, 'sword', 1, 'high'), c);
  assert.equal(at(H.extra).filter((j) => j.hero.i === 'high').length, 1, '今 いる 物は 先の 列へ');
});

test('遊んで いる 画面で: どの 武器でも 5回 ふって かける。ブーメランは もどって くる', async () => {
  for (const cat of ALL) {
    let back = 0, seen = new Set();
    await playSide({ n: 2, seed: 4, again: false, maxMin: 0.4, draw: true, on: (k, p) => { const s = p.ps[0].g.st; if (!s?.my) return; for (const q of p.ps) q.g.read = () => ({ dx: 0, atk: Math.floor(k / 3) % 2 === 0 }); if (s.my.sg?.cat !== cat) Object.assign(s.my, who(cat), { sg: null, key: null, A: ARMS[armOf(cat)] }); if (s.atk) seen.add(s.atk.k); if (s.backs?.size) back++; } });
    assert.deepEqual([...seen].sort(), [1, 2, 3, 4, 5], cat); assert.equal(back > 0, cat === 'boomerang', cat);
  }
});
