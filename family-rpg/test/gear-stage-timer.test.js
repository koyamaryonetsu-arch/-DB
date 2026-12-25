// 装備の 画面に 立つ 人の タイマー（ui/gear-stage.js）: 画面を 閉じたら 止まる（絵が まだ 出て いなくても）・画面に 付く 前は 止まらない
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';

class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.style = { setProperty() {} }; this.isConnected = false; this.width = 1; this.height = 1; this.drawn = 0; }
  setAttribute(k, v) { this[k] = v; }
  addEventListener() {}
  append(k) { this.kids.push(k); }
  getContext() { return { clearRect() {}, drawImage: () => { this.drawn++; }, putImageData() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }; }
}
Object.assign(globalThis, { Node, ImageData: class {}, innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, document: { createElement: (t) => new Node(t), createTextNode: (t) => new Node(t) } });
const { gearStage } = await import('../public/js/client/ui/gear-stage.js');

// うら（絵を かく 係）は たのみを ためる だけ。paint() で 1まい できた ことに する
function open(color) {
  const extra = [];
  const stage = gearStage({ field: { heroes: { extra, workerState: 'ok' } } }, { job: 'warrior', look: { body: 0, hair: 1, hairColor: 2, skin: 0, color } }, {});
  const cv = stage.el.kids.at(-1);
  return { cv, extra, show: (on) => { cv.isConnected = on; }, paint: () => extra.shift().done({ w: 1, h: 1, ax: 0, ay: 0, rgba: new Uint8ClampedArray(4) }) };
}
function timers(t) {
  mock.timers.enable({ apis: ['setInterval'] });
  t.after(() => mock.timers.reset());
  const live = new Set(), set = globalThis.setInterval, clear = globalThis.clearInterval;
  globalThis.setInterval = (...a) => { const k = set(...a); live.add(k); return k; };
  globalThis.clearInterval = (k) => { live.delete(k); clear(k); };
  t.after(() => Object.assign(globalThis, { setInterval: set, clearInterval: clear }));
  return live;
}

test('絵が 出る 前に 閉じる → 止まる', (t) => {
  const live = timers(t), s = open(1);
  assert.equal(live.size, 1);
  s.show(true); mock.timers.tick(200);
  assert.ok(s.extra.length && !s.cv.drawn, 'まだ 絵は ない');
  assert.equal(live.size, 1, '開いて いる 間は うごく');
  s.show(false); mock.timers.tick(100);
  assert.equal(live.size, 0, '残らない');
});

test('まだ 画面に 付いて いない 間は 止まらない → 付いたら 絵が 出る → 閉じると 止まる', (t) => {
  const live = timers(t), s = open(2);
  mock.timers.tick(1000);
  assert.equal(live.size, 1, '付く 前');
  s.show(true); mock.timers.tick(100);
  s.paint(); mock.timers.tick(100);
  assert.ok(s.cv.drawn > 0, '絵が 出た');
  assert.equal(live.size, 1);
  s.show(false); mock.timers.tick(100);
  assert.equal(live.size, 0);
});
