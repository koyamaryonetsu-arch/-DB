// 横から見る 冒険を コントローラーだけで: 「外へ出る？」の まど・ゲームオーバー・技（本物の Input と 画面の 計算。絵と まどの 見た目だけ なし）
import test from 'node:test';
import assert from 'node:assert/strict';
import { Input } from '../public/js/client/input.js';
import { SideGame } from '../public/js/client/famact.js';
import { SideOver } from '../public/js/client/famact-over.js';
import { FD_LOBBY } from '../public/js/shared/data/family-dungeon.js';
import { playSide } from './famact-play.js';

const B = { a: 0, b: 1, x: 2, y: 3, start: 9, up: 12, down: 13, left: 14, right: 15 };
const btn = () => { const c = new Set(); return { on: c, classList: { toggle: (k, v) => (v ? c.add(k) : c.delete(k)), add: (k) => c.add(k), contains: (k) => c.has(k) } }; };
// 1人目に 本物の コントローラーの 読みとりを つなぐ
function pad(q) {
  const g = q.g, down = new Set(), I = Object.create(Input.prototype), ev = [], e0 = g.ev.bind(g);
  const gp = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ get pressed() { return down.has(i); } })) };
  Object.assign(I, { stack: [], held: new Set(), stick: {}, hot: (a) => g.key(a), hotDirs: () => !g.ask.hidden || !!g.over?.on, pad: { prev: {}, dir: { x: 0, y: 0 }, repeat: {}, run: false, on: true }, quickPad: 6 });
  g.game.input = I; g.ev = (e) => { ev.push(e[0]); e0(e); }; g.read = SideGame.prototype.read; g.btns = { on: {}, gauge() {}, thin() {}, off() {} };
  g.ask = { hidden: true, querySelector: () => ({}) }; g.askB = [btn(), btn()];
  const O = g.over = Object.create(SideOver.prototype); Object.assign(O, { on: false, i: 0, sent: 0, at: 0, btns: [btn(), btn()], pick: (k) => { g.ev([k === 'q' ? 'q' : 'R']); g.send(true); }, show() { if (!this.on) { this.on = true; this.i = 0; this.at = performance.now(); this.mark(); } }, hide() { this.on = false; } });
  const nav = (fn) => { const d = Object.getOwnPropertyDescriptor(globalThis, 'navigator'); Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [gp] }, configurable: true }); try { return fn(); } finally { Object.defineProperty(globalThis, 'navigator', d); } };
  const step = q.step.bind(q); q.step = (dt) => nav(() => { I.update(); step(dt); });
  return { ev, gp, g, press: (...k) => { down.clear(); for (const n of k) down.add(B[n]); }, ring: () => g.askB.findIndex((b) => b.on.has('pad-focus')) };
}
const play = async (o, make) => { let l = null, P = null; await playSide({ n: 2, seed: 4, again: false, maxMin: 2, ...o, on: async (k, p) => { if (!k) { for (const q of p.ps) q.g.read = () => ({ dx: 0 }); } if (k === 40) { P = pad(p.ps[0]); l = make(P, p); } while (l && l.length && k >= l[0][0]) await l.shift()[1](); return !l || !!l.length; } }); };

test('「外へ出る？」: START で 開く・左右と 上下で 選ぶ・Aで 決める・Bで 閉じる。その間 動かない・攻撃も ジャンプも しない。家族は 続けられる', async () => {
  let x0, n;
  await play({}, (P, p) => { const s = () => P.g.st; return [
    [60, () => { P.gp.axes[0] = 1; }], [80, () => { assert.ok(s().b.x > 5, '歩ける'); P.press('start'); }], [84, () => { P.press(); assert.equal(P.g.ask.hidden, false); assert.equal(P.ring(), 0, '開く 前から たおして いた スティックでは 選ばない'); P.gp.axes[0] = 0; }],
    [130, () => { x0 = s().b.x; n = P.ev.length; P.press('left'); }], [136, () => { assert.equal(P.ring(), 0); P.press('down'); }], [142, () => { assert.equal(P.ring(), 1); P.press('up'); }], [148, () => { assert.equal(P.ring(), 0); P.press(); P.gp.axes[0] = 1; p.ps[1].g.read = () => ({ dx: 1 }); }], [200, () => { assert.equal(P.ring(), 1); assert.ok(Math.abs(s().b.x - x0) < 0.05, '動かない'); assert.ok(p.ps[1].g.st.b.x > 7, '家族は 動ける'); P.gp.axes[0] = 0; P.press('b'); }],
    [206, () => { assert.equal(P.g.ask.hidden, true, 'Bで 閉じる'); }], [230, () => { P.press(); assert.ok(s().b.ground); assert.ok(!P.ev.includes('a'), '攻撃 なし'); }],
    [240, () => P.press('start')], [246, () => P.press('a')], [270, () => { assert.equal(P.g.ask.hidden, true, '「まだ遊ぶ」'); assert.ok(!P.ev.includes('a') && !P.ev.includes('q'), 'Aを 押した ままでも 攻撃しない'); P.press(); }],
    [280, () => P.press('a')], [286, () => { P.press(); assert.ok(P.ev.includes('a'), '離して 押すと 攻撃'); }], [320, () => P.press('start')], [326, () => P.press('right')], [332, () => P.press('a')], [400, () => { assert.ok(P.ev.includes('q')); assert.equal(p.bots[0].s.map, FD_LOBBY, '外へ'); assert.notEqual(p.bots[1].s.map, FD_LOBBY, '家族は のこる'); }]]; });
});

test('ゲームオーバー: 右で「広間へもどる」・左で「もう一度」。スティックでも 選べる', async () => {
  for (const back of [true, false]) await play({}, (P, p) => [
    [60, () => { for (const z of p.run.st.ps.values()) { z.hp = 1; z.inv = 0; } for (const q of p.ps) { q.g.st.hp = 1; q.g.st.inv = 0; q.g.hurt(performance.now(), -1); } }],
    [240, () => { assert.ok(p.run.st.over && P.g.over.on); assert.equal(P.g.over.i, 0); P.gp.axes[0] = 1; }], [246, () => { P.gp.axes[0] = 0; assert.equal(P.g.over.i, 1); assert.ok(P.g.over.btns[1].on.has('sel')); }], [252, () => { if (!back) P.press('left'); }], [258, () => { assert.equal(P.g.over.i, back ? 1 : 0); P.press('a'); }],
    [340, () => { P.press(); if (back) assert.equal(p.bots[0].s.map, FD_LOBBY); else { assert.equal(p.run.st.tries, 2); assert.notEqual(p.bots[0].s.map, FD_LOBBY); } }]]);
});

test('技: ゲージが 満タンの 時、Yで 出る（ジャンプは しない）。たまって いなければ 出ない', async () => {
  await play({}, (P) => [[60, () => { P.g.st.gp = 50; P.press('y'); }], [70, () => { P.press(); assert.ok(!P.ev.includes('S')); assert.ok(P.g.st.b.ground); P.g.st.gp = 100; }], [80, () => P.press('y')], [90, () => { P.press(); assert.ok(P.ev.includes('S')); assert.ok(P.g.st.gp < 50); }]]);
});
