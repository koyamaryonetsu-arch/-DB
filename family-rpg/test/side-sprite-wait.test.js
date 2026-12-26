// 横から見る 冒険: 敵の 絵が できる 前に「影だけの 敵」に 当たらない（広間で 先に 描く・まだの 間は 当たる 大きさの 形を 出す）
import test from 'node:test';
import assert from 'node:assert/strict';
import { SideGame } from '../public/js/client/famact.js';
import { SideArt } from '../public/js/client/render/famact-art.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { foeLook, bossArt } from '../public/js/shared/data/famact-dark.js';
import { levelOf, FOES } from '../public/js/shared/data/famact.js';
import { FD_LOBBY, fdOf, starsOf } from '../public/js/shared/data/family-dungeon.js';

globalThis.document ||= { getElementById: () => null, createElement: () => ({ getContext: () => ({}) }) };
globalThis.innerWidth ||= 390; globalThis.innerHeight ||= 844;
const heroes = () => {
  const q = [], w = { postMessage: (m) => q.push(m), terminate() {} }; let made = 0;
  const H = new HeroCache({ makeWorker: () => { made++; return w; } });
  return { H, q, made: () => made, ready: () => w.onmessage({ data: { ready: true } }), work: () => { const l = []; while (q.length) { const m = q.shift(); l.push(m); w.onmessage({ data: { id: m.id, f: { w: 40, h: 40, res: 4, bmp: { close() {} } } } }); } return l; } };
};
const art0 = (star) => new Set([...[0, 5, 9, 12].flatMap((n) => levelOf(star, n).foes).map((f) => foeLook(f.kind, star).art), star === 4 ? 'side_kairyu' : star === 5 ? 'side_shou' : bossArt(star)]);
const lobby = (o, quests = {}) => { const g = new SideGame({ field: { mapId: FD_LOBBY, heroes: o.H }, me: { quests } }); g.go = (n) => { for (let i = 0; i < n; i++) { g.preAt = 0; g.frame(16); o.H.tick(); } }; return g; };

test('広間に いる 間に、係を 起こして、どの ★の 敵と 主も 1枚目を 描く（自分の いちばん 上の ★から）', () => {
  const o = heroes(), g = lobby(o, { fdStar: { side: 1 } }), n = starsOf(fdOf('side'));
  assert.equal(g.frame(16), false); assert.equal(o.made(), 1, '起こす');
  o.ready(); g.go(1); const first = o.work();
  assert.deepEqual(new Set(first.slice(0, art0(2).size).map((m) => m.mon.art)), art0(2), '★1を クリアした 人は ★2から');
  g.go(n + 2); o.work();
  for (let s = 1; s <= n; s++) for (const a of art0(s)) assert.ok([...g.pre.m.keys()].some((k) => k.startsWith(`m|${a}`) && k.endsWith('|0')), `★${s} ${a}`);
  // ほかの 地図へ: すてる
  const m = g.pre.m; g.game.field.mapId = 'overworld'; g.frame(16); assert.equal(g.pre, null); assert.equal(m.size, 0); assert.ok(!o.H.later.length && !o.H.extra.length);
});
test('うらが 使えない 機械では、広間で 描かない（画面が 止まる）', () => {
  const o = heroes(); o.H.workerState = 'dead'; const g = lobby(o); g.go(5); assert.ok(!g.pre && !o.H.later.length);
});
test('wake: 休んで いたら 起こす。起きて いれば 休ませない', () => {
  const o = heroes(); o.H.workerState = 'rest'; o.H.wake(); assert.equal(o.H.workerState, 'loading'); o.H.wake(); assert.equal(o.made(), 1);
  o.ready(); o.H.lastJob = -1e9; o.H.later.push({ mon: {}, done() {} }); o.H.wake(); o.work(); o.H.tick(); assert.equal(o.H.workerState, 'ready');
  o.H.lastJob = -1e9; o.H.wake(); o.H.people.set('x', { pre: 99, turn: 4, used: 0, live: 0 }); o.H.tick(); assert.equal(o.H.workerState, 'ready');
});
test('後まわしで たのんだ 絵が 今 いる 時は、先の 列へ うつる（2重に 描かない）', () => {
  const { H } = heroes(), a = new SideArt(H);
  a.mon('donguri', 0, 1.75, false); a.mon('goblin', 0, 1.95, false); a.mon('goblin', 0, 1.95, true); a.mon('goblin', 0, 1.95, true);
  assert.deepEqual([H.extra.map((j) => j.mon.art), H.later.map((j) => j.mon.art)], [['goblin'], ['donguri']]);
});
test('入った 時: 近い 2つの 敵を、人の 絵より 先に', () => {
  const { H } = heroes(), g = new SideGame({ field: { heroes: H } }), a = new SideArt(H), L = levelOf(1, 0);
  g.foes1(a, L.foes.map((f) => f.kind), 1, true); assert.deepEqual(H.extra.map((j) => j.mon.art), ['donguri', 'koumorin']); assert.equal(H.later.length, art0(1).size - 3);
});
test('絵が まだの 間も、当たる 大きさの 形が 出る', () => {
  for (const [kind, star] of [['donguri', 1], ['koumorin', 2], ['pururin', 3], ['knight', 5]]) {
    const { H } = heroes(), g = new SideGame({ field: { heroes: H } }), pts = []; let fills = 0;
    const x = new Proxy({}, { get: (_, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 1 }) : (...a) => { if (k === 'lineTo' || k === 'moveTo') pts.push(a); if (k === 'fill') fills++; assert.ok(a.every((v) => typeof v !== 'number' || Number.isFinite(v))); }), set: () => true });
    g.art = new SideArt(H); g.st = { star, L: levelOf(star, 0) };
    g.drawFoe(x, { id: 0, kind, hp: 5, ox: 0, oy: 0, flash: -1e9, seg: { t: 0, x: 14.5, y: 11, d: -1, v: 0, a: 12, b: 17 } }, 100, 1000, 5, 20);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    assert.ok(fills >= 3 && Math.max(...xs) - Math.min(...xs) >= FOES[kind].w - 0.01 && Math.max(...ys) - Math.min(...ys) >= FOES[kind].h * 0.5, kind);
  }
});
