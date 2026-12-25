// 第159回 第5部 第3章 第2幕「ねむる卵の船」の 土地の 絵: タイル・立って いる 物・ゆりかごの 灯り・力の 弱い スマホで かく 回数
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { TB_OLD } from '../public/js/shared/maps/c17b-tiles.js';
import { C17B } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_PAINTERS } from '../public/js/client/render/tiles-c17b.js';
import { SCENE_OF, C15A_OUTSIDE } from '../public/js/client/render/c15-scenery.js';
import { SCENE_PARTS_17B } from '../public/js/client/render/c17b-scene-parts.js';
import { paintDinoPart } from '../public/js/client/render/c15-dino-parts.js';

const L = Object.entries(T).filter(([k]) => k.startsWith('C17B_'));
const ctxOf = (log) => new Proxy({ globalAlpha: 1 }, { get: (o, k) => (k in o ? o[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : (...a) => { if (k === 'drawImage' || k === 'fillRect') log.push([k, o.globalAlpha, ...a]); }), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0 }; c.getContext = () => ctxOf([]); return c; } };

test('タイル 1941〜1960: 番号が 重ならない・絵が ある・通れる／通れないが、仮の 絵の 時と おなじ', () => {
  const count = new Map(); for (const id of Object.values(T)) count.set(id, (count.get(id) || 0) + 1);
  for (const [k, id] of L) { const old = TILE_INFO[T[TB_OLD[k.slice(5)]]], q = TILE_INFO[id]; assert.ok(id >= 1941 && id <= 1960 && q && old, k); assert.equal(count.get(id), 1, k); assert.ok(C17B_PAINTERS[id], k); assert.equal(!!q.solid, !!old.solid, k); assert.equal(!!q.talkThrough, !!old.talkThrough, k); for (const n of SCENE_OF[id]?.[0] || []) assert.ok(n in SCENE_PARTS_17B, n); }
  assert.equal(L.length, 20); for (const k of ['CRADLE', 'LAMP', 'DOOR', 'DOOR_ON', 'BED', 'TREE', 'MOON', 'BUMP', 'SLAB']) assert.ok(SCENE_OF[T[`C17B_${k}`]], k); for (const id of ['c17b_cradle', 'c17b_garden']) assert.ok(C15A_OUTSIDE[MAPS[id].outside], id); for (const s of MAPS.c17b_garden.scenery) { assert.ok(s.k in SCENE_PARTS_17B); assert.ok(!TILE_INFO[MAPS.c17b_garden.tiles[Math.floor(s.y) * MAPS.c17b_garden.w + Math.floor(s.x)]].solid); }
});
test('立って いる 物: わくから はみ出さない・ゆりかごは 2マスごとに 入る 大きさ', () => {
  for (const k of Object.keys(SCENE_PARTS_17B)) { const m = paintDinoPart({ kind: 'scene', part: k }), at = (x, y) => m.rgba[(y * m.w + x) * 4 + 3] > 200; let e = 0, l = m.w, r = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (at(x, y)) { l = Math.min(l, x); r = Math.max(r, x); if (!x || !y || x === m.w - 1 || y === m.h - 1) e++; } assert.equal(e, 0, `${k} が 切れて いる`); if (k.startsWith('jcradle')) assert.ok((r - l + 1) / m.w * SCENE_PARTS_17B[k].w < 30, k); }
});
test('足もとの 灯り: 手前から 奥へ 走り、消えない・点めつしない。かく 回数は 少ない', async () => {
  const { drawB17 } = await import('../public/js/client/render/c17b-air.js'), m = MAPS.c17b_cradle, flags = new Set(), P0 = (f) => (a, b) => ({ x: 195 + (a - f.me.x) * 32, y: 480 + (b - f.me.y) * 32, k: 32 });
  const shot = (f) => { const log = []; drawB17(f, ctxOf(log), P0(f), 390, 844); return log.filter((q) => q[0] === 'drawImage'); };
  const f = { map: m, time: 0, clock17: 0, me: { x: 32, y: 92 }, vw: 390, vh: 844, skyFx: { quality: 1 }, hasFlag: (k) => flags.has(k), actors: new Map([['dark17', {}]]) }; assert.equal(shot(f).length, 0, 'まっ暗'); f.actors.set('lit17', {}); let was = 0; for (let t = 0; t <= 9000; t += 50) { f.clock17 = 1000 + t; const n = shot(f).reduce((a, q) => a + q[1], 0); assert.ok(n >= was - 1e-6, `${t} 消えない`); was = n; } assert.ok(was > 3);
  f.actors.clear(); flags.add(C17B.found); flags.add(C17B.guess); let most = 0, weak = 0; for (let y = 6; y < m.h; y += 4) for (let x = 4; x < m.w; x += 6) for (const q of [1, 0.4]) { f.me = { x, y }; f.skyFx.quality = q; const n = shot(f).length; if (q === 1) most = Math.max(most, n); else weak = Math.max(weak, n); }
  console.log(`# 灯り ${most}・弱い きかい ${weak}`); assert.ok(most <= 180 && weak <= 135, `${most} ${weak}`);
});
test('庭の うその 空: つぎ目は 近くへ 行った 時だけ。空の 帯を かく 回数', async () => {
  const { drawB17 } = await import('../public/js/client/render/c17b-air.js'), n = (y) => { const log = [], f = { map: MAPS.c17b_garden, time: 0, clock17: 0, me: { x: 24, y }, skyFx: { quality: 1 }, hasFlag: () => false, actors: new Map() }; drawB17(f, ctxOf(log), (a, b) => ({ x: 195 + (a - 24) * 32, y: 480 + (b - y) * 32, k: 32 }), 390, 844); return log.filter((q) => q[0] === 'drawImage').length; };
  assert.equal(n(45), 0); assert.equal(n(28), 1); assert.equal(n(8), 2);
});
test('昔の 夜・走る 道・白い 空: かく 回数が 少ない・点めつしない・白い 空でも 主人公の 上まで', async () => {
  const { drawB17 } = await import('../public/js/client/render/c17b-air.js'), kit = (id, me, flags, acts = [], night = null) => ({ map: MAPS[id], time: 0, clock17: 0, me, vw: 390, vh: 844, nightOverride: night, skyFx: { quality: 1 }, hasFlag: (k) => flags.includes(k), actors: new Map(acts.map((a) => [a, {}])) });
  const run = (f) => { const log = [], y = []; const g = new Proxy({ globalAlpha: 1 }, { get: (o, k) => (k in o ? o[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : (...a) => { if (/^(drawImage|fillRect|fill)$/.test(String(k))) log.push([k, o.globalAlpha]); if (k === 'fillRect') y.push(a[1] + a[3]); }), set: (o, k, v) => { o[k] = v; return true; } }); drawB17(f, g, (a, b) => ({ x: 195 + (a - f.me.x) * 32, y: 540 + (b - f.me.y) * 32, k: 32 })); return { n: log.length, low: Math.max(0, ...y.filter((v) => v < 844)) }; };
  for (const night of [true, false]) assert.ok(run(kit('c17b_past', { x: 12, y: 16 }, [], [], night)).n <= 60);
  const F = [C17B.found, C17B.guess, C17B.last, C17B.wake], a = kit('c17b_cradle', { x: 49, y: 74 }, F); let most = 0; for (let t = 0; t < 9000; t += 100) { a.time = t; most = Math.max(most, run(a).n); } console.log(`# 走る 道 ${most}`); assert.ok(most <= 230, `${most}`);
  const w = kit('c17a_iron', { x: 31, y: 27 }, [], ['white17']); run(w); w.clock17 = 5000; assert.ok(run(w).low < 540 - 60, '主人公の 頭より 上'); const o = kit('c17a_iron', { x: 31, y: 27 }, [], ['open17']); run(o); for (let t = 0; t < 7000; t += 200) { o.clock17 = t; assert.ok(run(o).n <= 8); }
});
test('1024番の ゆりかごと、入ろうと する 相棒・庭の 小物: はしで 切れない・灯りの 有る 無しで ちがう 絵', async () => {
  const { paintC17bxSpecial, C17BX_SPECIALS } = await import('../public/js/client/render/c17bx-npc-art.js'), key = (p) => p.px.join('').length + p.px.filter(Boolean).join('').slice(0, 4000);
  for (const k of C17BX_SPECIALS.filter((n) => /_(bed|try|garden|bug|dust|armtree|boat|nest|rock|star|clod)/.test(n))) for (const g of [0, 1]) { const p = paintC17bxSpecial(k, 'down', g).done; assert.ok(p.res >= 4); let e = 0; for (let x = 0; x < p.w; x++) e += !!p.px[x]; for (let y = 0; y < p.h; y++) e += !!p.px[y * p.w] + !!p.px[y * p.w + p.w - 1]; assert.equal(e, 0, k); }
  assert.notEqual(key(paintC17bxSpecial('c17bx_bed', 'down', 0).done), key(paintC17bxSpecial('c17bx_bed_on', 'down', 0).done));
});
