// 第5部 第2章 第1幕を 幕を 開けた 形で 通す（node --import ./test/c15a-open-hook.mjs test/c16a-play.mjs [story|cut]。test/c16a-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, stride, pathTo, joinParty } from './qb-helpers.js';
import { C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A, C16A_LINE, C16A_MAP, C16A_BATTLE } from '../public/js/shared/maps/c16a-flags.js';
import { C16A_MARK, C16A_SHOP } from '../public/js/shared/maps/c16a-names.js';
import { ROAD_POS16A as R, VAL_POS16A as V, CAVE_POS16A as K } from '../public/js/shared/maps/c16a-rows.js';
import { objective16a } from '../public/js/shared/data/story-c16a.js';
import { C16A_FUN, C16A_SHOP_ADD } from '../public/js/shared/data/items-c16a.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { yuOf } from '../public/js/shared/world/qv-scenes-c16a.js';

const FL = [...C15C_LINE, ...C15D_LINE, 'c15b_start', 'c15b_boss', 'c15_act2', 'c15c_w9', ...[1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`), 'c15c_j1', 'c15c_j5'];
const scene = (w, c) => w.qvScenes?.get(`${c.id}:c16a_yu`), VIL = C15C_MAP.village, { road: ROAD, valley: VAL, cave_1: CV1, cave_2: CV2 } = C16A_MAP;
const count = (c, id) => JSON.stringify([c.bag, c.items, c.gear, c.equip]).split(`"${id}"`).length - 1;
async function family(seed, n, flags = []) {
  const world = fixedWorld(seed), L = [];
  for (let i = 0; i < n; i++) L.push(await player15(world, ['ソラ', 'ハナ', 'リク'][i], 'c15_act2', [...FL, ...flags]));
  for (const l of L) l.bot.s.repelUntil = world.now() + 1e9;
  for (const l of L.slice(1)) await joinParty(world, L[0].bot, l.bot);
  return { world, bots: L.map((l) => l.bot), c: L[0].bot.s.char };
}
const all = async (bots, map, x, y) => { for (const [i, b] of bots.entries()) await place(b, map, x, y + (i % 2), 'up', { bots: bots.filter((q) => q !== b) }); };
const go = async (bots, map, near, p) => { await all(bots, map, near.x, near.y); await stepOn(bots[0], p.x, p.y, { bots: bots.slice(1) }); await quiet(bots[0].world, bots); };
const walk = async (world, bots, b, x, y) => { const p = pathTo(world, b.s, x, y) || []; for (let k = 0; k < 900 && p.length && Math.hypot(b.s.x - x - 0.5, b.s.y - y - 0.5) > 0.4; k++) { if (!b.s.busy) stride(world, b, p, 5.6); await step(world, bots); } };
// 湯かげん: over … はじめに 赤だけ ぜんぶ 開けて しまう
async function bath(world, bots, c, over = false) {
  const b = bots[0], t0 = world.now(), use = async (q = b) => { q.send({ t: 'interact', kind: 'tile', x: Math.floor(q.s.x), y: Math.floor(q.s.y) - 1 }); await step(world, bots, 2); await quiet(world, bots); };
  await all(bots, VAL, 36, 35); await step(world, bots, 3); assert.ok(scene(world, c), '湯かげんの 場面');
  const seen = new Set(), saw = () => { const g = scene(world, c); if (g) seen.add(yuOf(g.st.R, g.st.B)); };
  for (const k of ['cold', 'hot', 'warm']) { const d = V.digs.find((q) => q.k === k); await place(b, VAL, Math.floor(d.x), Math.floor(d.y) + (k === 'warm' ? 1 : 0), 'up'); await step(world, bots, 2); await use(); }
  assert.ok(c.flags[C16A_MARK.dig], 'ほり当てた'); assert.equal(c.objective, objective16a((f) => !!c.flags[f]));
  const turn = async (w, n, q = b) => { await place(q, VAL, w.x + (w === V.weirR ? 3 : -1), w.y + 1, w === V.weirR ? 'left' : 'right'); await step(world, bots, 2); for (let i = 0; i < n; i++) { q.send({ t: 'interact', kind: 'tile', x: w.x + 1, y: w.y }); await step(world, bots, 2); await quiet(world, bots); } for (let i = 0; i < 140; i++) { await step(world, bots); saw(); } };
  await turn(V.weirR, over ? 7 : 3); await turn(V.weirB, over ? 7 : 3, bots[1] || b);
  for (let i = 0; i < 400 && !c.flags[C16A.bath]; i++) { await step(world, bots); await quiet(world, bots); }
  assert.ok(c.flags[C16A.bath], 'ちょうど よい'); assert.ok(seen.has('hot'), '熱い 時も あった');
  return Math.round((world.now() - t0) / 1000);
}
const obj = (c) => assert.equal(c.objective, objective16a((f) => !!c.flags[f]));
// 村の 朝 → 谷の 穴（第1幕の 道。n … 人数）
export async function whole(bots) {
  const b = bots[0], world = b.world, c = b.s.char, n = bots.length, out = { n };
  await go(bots, VIL, { x: 28, y: 43 }, { x: 28, y: 41 }); assert.ok(c.flags[C16A.start], '村の 朝'); assert.ok(bots.every((q) => q.s.map === ROAD)); obj(c);
  await go(bots, ROAD, { x: 21, y: 62 }, { x: 21, y: 60 }); assert.ok(c.flags[C16A_MARK.hot]);
  await go(bots, ROAD, { x: 19, y: 46 }, { x: 19, y: 44 }); assert.ok(c.flags[C16A_MARK.cold]);
  await go(bots, ROAD, { x: 22, y: 3 }, R.north[1]); assert.equal(b.s.map, VAL, '谷へ');
  await go(bots, VAL, { x: 36, y: 53 }, { x: 36, y: 51 }); assert.ok(c.flags[C16A.name], '名前'); obj(c); out.name = world.data.names?.valley1?.n;
  out.bath = await bath(world, bots, c, n === 3); obj(c);
  await place(b, VAL, V.holeStand.x, 23); await stepOn(b, V.holeStand.x, 20, { bots: bots.slice(1) }); await quiet(world, bots); assert.ok(!c.flags[C16A.act1], '湯気で まだ 見えない'); assert.ok(b.s.y > 21);
  await talkTo(b, VAL, 'c16a_doko', 0); await quiet(world, bots); assert.ok(c.flags[C16A.drum], 'ドコの 話'); obj(c);
  await go(bots, VAL, V.caveIn, { x: 10, y: 15 }); assert.equal(b.s.map, CV1, '洞くつ');
  await go(bots, CV1, { x: 30, y: 5 }, K.up1[0]); assert.equal(b.s.map, CV2, 'おくへ');
  await go(bots, CV2, { x: 17, y: 18 }, { x: 17, y: 16 }); assert.ok(c.flags[C16A.cave], 'ノボセ'); assert.ok(bots.every((q) => q.s.map === VAL)); obj(c);
  await go(bots, VAL, { x: 36, y: 22 }, { x: 36, y: 20 }); for (const f of C16A_LINE) assert.ok(c.flags[f], f); obj(c);
  return out;
}
const mine = process.argv[1].endsWith('c16a-play.mjs');
if (mine && (process.argv[2] || 'story') === 'story') for (const n of [1, 3]) {
  const { world, bots, c } = await family(15800 + n, n), b = bots[0], out = await whole(bots);
  // 見た目の 品 6こ・店・行き来
  const near = async (x, y, X, Y, q = b) => { await place(q, VAL, x, y); await examine(q, X, Y, 0); await quiet(world, bots); };
  for (const q of bots) { // はなれて いた 人も、あとから 自分で もらえる
    for (const id of ['doko', 'doko', 'napper', 'bather_kid']) { await talkTo(q, VAL, `c16a_${id}`, 0); await quiet(world, bots); }
    await near(V.oke.x, V.oke.y + 1, V.oke.x, V.oke.y, q); await near(36, 35, 36, 33, q);
  }
  await near(40, 32, 39, 32); // 大きな 竜（右の はしから）
  for (const q of bots) for (const id of C16A_FUN) assert.equal(count(q.s.char, id), 1, `${q.s.char.name} ${id}`);
  await talkTo(b, VAL, 'c16a_doko', 0); assert.equal(count(c, 'c16af_milk'), 1, '2こは もらえない');
  await place(b, VAL, V.stall.x + 1, V.stall.y + 1); await examine(b, V.stall.x + 1, V.stall.y, 0); assert.equal(b.s.openShop, C16A_SHOP, '店'); assert.ok(C16A_SHOP_ADD.every((id) => SHOPS[C16A_SHOP].items.includes(id))); b.send({ t: 'shopClose' }); b.s.openShop = null; await quiet(world, bots);
  await near(V.sign.x, V.sign.y + 1, V.sign.x, V.sign.y); assert.equal(b.s.map, VIL, '立て札から 村へ');
  await talkTo(b, VIL, 'c15c_x_watch', 0); await quiet(world, bots); assert.equal(b.s.map, ROAD, '見はりから 北の 道へ');
  await stepOn(b, ...(() => { const d = R.south[1]; return [d.x, d.y - 1]; })()); await stepOn(b, R.south[1].x, R.south[1].y); await quiet(world, bots); assert.equal(b.s.map, VIL, '歩いても 村へ');
  console.log(JSON.stringify({ ok: true, ...out }));
}
if (mine && process.argv[2] === 'cut') {
  const fl = (n, ...m) => [...C16A_LINE.slice(0, n), ...m], dug = [C16A_MARK.dig, C16A_MARK.red];
  // 名前の 前で 切れた・ノボセの 後で 切れた
  for (const [f, map, a, p, want] of [[fl(2), VAL, { x: 36, y: 53 }, { x: 36, y: 51 }, C16A.name], [fl(5, ...dug, C16A_MARK.won), CV2, { x: 17, y: 18 }, { x: 17, y: 16 }, C16A.cave]]) {
    const { world, bots, c } = await family(15850, 1, f), fought = []; await place(bots[0], map, a.x, a.y); await stepOn(bots[0], p.x, p.y, { fought }); await quiet(world, bots); assert.ok(c.flags[want], want); assert.deepEqual(fought, []); console.log(JSON.stringify({ ok: true, want }));
  }
  { // 湯かげんの とちゅうで 切れた: 赤は 1だん 開いた ところから
    const { world, bots, c } = await family(15851, 1, fl(3, ...dug)); await place(bots[0], VAL, 36, 35); await step(world, bots, 3); assert.equal(scene(world, c).st.r, 1); console.log(JSON.stringify({ ok: true, want: 'bath' }));
  }
  { // 負けても また いどめる
    const { world, bots, c } = await family(15852, 1, fl(5, ...dug)); await place(bots[0], CV2, 17, 18); await stepOn(bots[0], 17, 16, { lose: (id) => id === C16A_BATTLE.nobose }); await quiet(world, bots); assert.ok(!c.flags[C16A.cave]);
    await place(bots[0], CV2, 17, 18); await stepOn(bots[0], 17, 16); await quiet(world, bots); assert.ok(c.flags[C16A.cave], '2回めで 勝つ'); console.log(JSON.stringify({ ok: true, want: 'retry' }));
  }
}
