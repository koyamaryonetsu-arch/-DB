// よろい・かぶとの 細かい 絵（res 8。render/hero-fine-gear-*.js）: 全部の 品が 表に ある・どの 向きでも かける・見分けられる・はしで 切れない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paintHero } from '../public/js/client/render/hero.js';
import { ARMOR, HEAD, readLook, levelOf } from '../public/js/client/render/hero-fine-gear-list.js';
import { buildGear } from '../public/js/client/render/hero-fine-gear-armor.js';
import { HAT_TYPES } from '../public/js/client/render/hero-fine-gear-hats.js';
import { weaponOf } from '../public/js/client/render/hero-gear.js';
import { gearStarsOf } from '../public/js/shared/data/gear-looks.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { HAIR_STYLES } from '../public/js/shared/data/looks.js';

const DIRS = ['down', 'left', 'up', 'right'];
const of = (t) => Object.keys(ITEMS).filter((i) => ITEMS[i].type === t && !ITEMS[i].base);
const KEEP = new Set(['battle_suit']), FACE = new Set(['spy_glasses', 'kappa_sara']);
const armors = of('armor'), heads = of('head');
// はしの ドット（りんかくの すけた 1ドットは 数えない）
const cut = (im) => { let n = 0; for (let y = 0; y < im.h; y++) n += (im.rgba[y * im.w * 4 + 3] === 255) + (im.rgba[(y * im.w + im.w - 1) * 4 + 3] === 255); return n; };
const hash = (im, y0 = 0) => { let h = 2166136261; for (let i = y0 * im.w * 4; i < im.rgba.length; i++) h = Math.imul(h ^ im.rgba[i], 16777619) >>> 0; return h; };

test('全部の よろいと かぶとが 表に ある。表の id は ほんとうに ある・形の 名前も あって いる', () => {
  assert.deepEqual(armors.filter((i) => !ARMOR.has(i) && i !== 'cloth'), []);
  assert.deepEqual(heads.filter((i) => !HEAD.has(i) && !FACE.has(i)), []);
  for (const i of [...ARMOR.keys(), ...HEAD.keys()]) assert.ok(ITEMS[i] || /^c19a/.test(i) && !ITEMS.c19af_akari, i); // 第6部 第2章 第1幕の 品は 絵だけ 先に 入った（品の データが 入ったら ほかの 品と おなじ たしかめに なる）
  for (const [i, r] of HEAD) assert.ok(HAT_TYPES.includes(readLook(r).type), i);
});

test('どの 品も ここの 絵で かける（向き・男女を かえて）。布の服と、そのままに した 品は のぞく', () => {
  armors.forEach((id, q) => { const p = paintHero({ body: q & 1 }, 'warrior', { armor: id }, DIRS[q % 4], 0, 8).parts; assert.equal(p.includes('gear'), id !== 'cloth' && !KEEP.has(id), id); });
  heads.forEach((id, q) => { const p = paintHero({ body: q & 1, style: HAIR_STYLES[q % 18].id }, 'warrior', { armor: 'iron_armor', head: id }, DIRS[q % 4], 0, 8).parts; assert.equal(p.includes('gearHat'), !FACE.has(id), id); });
});

test('上の 品（ランク 7 から）は 1つずつ ちがう 絵（前と うしろ）', () => {
  for (const [t, L] of [['armor', armors], ['head', heads]]) for (const d of ['down', 'up']) {
    const seen = new Map();
    for (const id of L) { if ((ITEMS[id].rank || 1) < 7 || KEEP.has(id)) continue; const h = hash(paintHero({ style: 'bald' }, 'warrior', { [t]: id }, d, 0, 8)); if (seen.has(h) && !(d === 'up' && /megane|scouter/.test(id))) assert.fail(`${seen.get(h)} と ${id} が おなじ（${d}）`); seen.set(h, id); }
  }
});

test('強さの 段: はじめの 品に マント・しるしは なく、いちばん 上の 板の よろいには ある', () => {
  assert.equal(levelOf({ rank: 2 }, 1), 0); assert.equal(levelOf({ rank: 5 }, 3), 1); assert.equal(levelOf({ rank: 8 }, 1), 2); assert.equal(levelOf({ rank: 10 }, 1), 3); assert.equal(levelOf({ rank: 10 }, 5), 4);
  const iron = buildGear('iron_armor', ITEMS.iron_armor, false, '#3f7fd0');
  assert.ok(!iron.cape && !iron.emb && iron.lite);
  for (const id of armors) { const it = ITEMS[id]; if (it.rank < 9 || gearStarsOf(it) < 5 || it.armorType !== 'heavy') continue; const C = buildGear(id, it, false, '#3f7fd0'); assert.ok(C.cape && C.pad && C.emb && C.cape.glow, id); }
});

test('歩く・走る・止まった 絵で、帽子の つばも マントも よこの はしで 切れない', () => {
  [...armors, ...heads].forEach((id, q) => {
    if (q % 3) return;
    const e = { [ITEMS[id].type]: id }, look = { body: q & 1, style: HAIR_STYLES[q % 18].id }, d = DIRS[(q / 3 | 0) % 4];
    for (const m of [null, { act: 'walk', t: 0.25 }, { act: 'run', t: 0.6 }]) assert.equal(cut(paintHero(look, 'warrior', e, d, 0, 8, m)), 0, `${id} ${d} ${m?.act}`);
  });
});

test('第6部 第4幕の 身に つける 品は、どの 向き・髪でも よこの はしで 切れない', () => {
  for (const [q, id] of [...armors, ...heads].filter((i) => /^c18d/.test(i)).entries()) for (const d of DIRS) for (let k = 0; k < 6; k++) for (const m of [null, { act: 'run', t: 0.6 }]) assert.equal(cut(paintHero({ body: k & 1, style: HAIR_STYLES[(q + k * 3) % HAIR_STYLES.length].id }, 'warrior', { [ITEMS[id].type]: id }, d, 0, 8, m)), 0, `${id} ${d} ${k} ${m?.act}`);
});

test('長い 武器の 先は、よこむきで 走っても えの はしで 切れない', () => {
  const best = {};
  for (const i of of('weapon')) { const W = weaponOf(i), k = `${W.cat}:${W.shape}`; if (['staff', 'axe', 'spear', 'bat'].includes(W.cat) && !(ITEMS[best[k]]?.atk > (ITEMS[i].atk || 0))) best[k] = i; }
  for (const id of Object.values(best)) for (const d of ['left', 'right']) for (const t of [0, 0.125, 0.5, 0.625]) assert.equal(cut(paintHero({ style: 'bald' }, 'warrior', { weapon: id }, d, 0, 8, { act: 'run', t })), 0, `${ITEMS[id].name} ${d} ${t}`);
});

test('長い 髪の うしろ姿: 手は 髪の 下（細かい 絵だけ）', () => {
  const skin = (res) => { const im = paintHero({ style: 'hime', hcol: 'black', tone: 'fair' }, 'warrior', {}, 'up', 0, res), k = res / 8; let n = 0; for (let y = 108 * k | 0; y < 130 * k; y++) for (let x = 0; x < im.w; x++) { const i = (y * im.w + x) * 4; if (im.rgba[i + 3] === 255 && im.rgba[i] > 225 && im.rgba[i + 1] > 170) n++; } return n; };
  assert.equal(skin(8), 0);
});
