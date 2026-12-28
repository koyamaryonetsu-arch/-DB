// 第6部 第1章 第1幕（第173回 土地の 係）: 東の 海の 嵐の かべ。前から ある 島・宝・印・人・船に、1点も かからない（絵は 地図の 東の はしの 外だけ）
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { attachC18a } from '../public/js/shared/maps/c18a.js';
import { drawWall18, wallPad18 } from '../public/js/client/render/c18-wall.js';

const old = MAPS.sea, maps = structuredClone(Object.fromEntries(['sea'].map((k) => [k, JSON.parse(JSON.stringify(old))]))); maps.sea.tiles = old.tiles;
// 記ろくする ctx: clip の 前に 色を ぬらない・clip の 形を おぼえる
function rec() {
  const o = { path: [], clip: null, painted: 0, early: 0, depth: 0, clipDepth: 0 }, paint = () => { if (o.clip && o.depth >= o.clipDepth) o.painted++; else o.early++; };
  const on = { save: () => { o.depth++; }, restore: () => { o.depth--; }, beginPath: () => { o.path = []; }, moveTo: (x, y) => o.path.push([x, y]), lineTo: (x, y) => o.path.push([x, y]), clip: () => { if (!o.clip) { o.clip = o.path.slice(); o.clipDepth = o.depth; } }, fill: paint, stroke: paint, fillRect: paint, strokeRect: paint, drawImage: paint, fillText: paint, createLinearGradient: () => ({ addColorStop() {} }) };
  return [o, new Proxy({ globalAlpha: 1 }, { get: (t, k) => on[k] || (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } })];
}
const flat = (me, vw, vh, w) => { const cam = Math.max(0, Math.min(w * 16 - vw + 6 * 16, me.x * 16 - vw / 2)), cy = me.y * 16 - vh / 2; return (x, y) => ({ x: x * 16 - cam, y: y * 16 - cy, k: 16 }); };
const deep = (me, vw, vh) => (x, y) => { const d = 1 / (1 - (y - me.y) * 0.03), k = vw * d / 12; return { x: vw / 2 + (x - me.x) * k, y: vh / 2 + (y - me.y) * k * 0.74, k }; };

test('かべは 地図の 東の はしの 外だけに かく（海の どこに いても・2D と 2.5D・スマホと パソコン）', () => {
  let seen = 0; const m = { w: old.w, h: old.h, wall18: { x: old.w + 1, flag: 'c18a_start' } };
  for (const [vw, vh] of [[200, 430], [480, 270], [640, 360]]) for (const mk of [flat, deep]) for (let x = 1; x < old.w; x += 1) for (let y = 2; y < old.h; y += 5) {
    const me = { x: x + 0.5, y: y + 0.5 }, P = mk(me, vw, vh, old.w), [o, ctx] = rec(); drawWall18({ map: m, me, vw, vh, time: x * 977 + y, hasFlag: () => true }, ctx, P);
    assert.equal(o.early, 0, 'clip の 前に ぬらない'); assert.equal(o.depth, 0); if (!o.painted) continue; seen++;
    // clip の 左の 辺は、x = map.w の 線の 上か 外。中の マスの 東の はし（x ≤ map.w）は、どれも 左がわ
    const [a, b] = o.clip; for (let ty = Math.max(0, y - 9); ty <= Math.min(old.h - 1, y + 6); ty++) { const q = P(old.w, ty); const ex = a[0] + (b[0] - a[0]) * (q.y - a[1]) / (b[1] - a[1]); assert.ok(ex >= q.x - 0.01, `${me.x},${me.y} 行${ty}: ${ex} < ${q.x}`); }
    for (const p of o.clip.slice(2)) assert.ok(p[0] >= vw);
  }
  assert.ok(seen > 50, `はしでは 見える（${seen}）`);
});
test('印が ない 時・ほかの 地図では、何も かかない。カメラも 前と 同じ', () => {
  for (const f of [{ map: { w: 96, h: 72, wall18: { x: 97, flag: 'c18a_start' } }, hasFlag: () => false }, { map: { w: 96, h: 72 }, hasFlag: () => true }]) { const [o, ctx] = rec(); drawWall18({ me: { x: 95, y: 30 }, vw: 200, vh: 400, time: 0, ...f }, ctx, () => ({ x: 0, y: 0, k: 16 })); assert.equal(o.painted + o.early, 0); assert.equal(wallPad18(f), 0); }
});
test('旗を 開けても、海の 地面・宝・人・印・出入口・看板は 前と 同じ 所に ある', () => {
  const all = { ...MAPS, sea: { ...maps.sea, tiles: old.tiles.slice(), npcs: [...old.npcs], triggers: [...old.triggers] } }; for (const k of Object.keys(MAPS)) if (k !== 'sea') all[k] = { ...MAPS[k], npcs: [...(MAPS[k].npcs || [])], triggers: [...(MAPS[k].triggers || [])], warps: [...(MAPS[k].warps || [])], gates: [...(MAPS[k].gates || [])], signs: [...(MAPS[k].signs || [])], boards: [...(MAPS[k].boards || [])] };
  attachC18a(all, true); const s = all.sea; assert.ok(s.wall18.x > old.w && s.wall18.flag === 'c18a_start'); assert.equal(s.w, old.w); assert.equal(s.h, old.h); assert.deepEqual([...s.tiles], [...old.tiles]);
  for (const k of ['chests', 'npcs', 'signs', 'boards', 'warps', 'triggers', 'sparkles', 'gates', 'labels', 'links']) { const now = JSON.stringify(s[k]).slice(1, -1), was = JSON.stringify(old[k] || []).slice(1, -1); assert.ok(now.startsWith(was), k); }
  const far = [...old.npcs, ...old.chests, ...old.signs, ...old.sparkles, ...old.warps].map((q) => q.x); assert.ok(Math.max(...far) < old.w - 2, 'いちばん 東の 物も、はしより 中');
});
