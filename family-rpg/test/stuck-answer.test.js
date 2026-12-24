// 台本の 見張り（client/game.js の watchStuck）: 返事を 待って いる 間は「止まった」と まちがえない・画面が 止まって いた 間は 数えない
//   第5部の 丘に 名前を つけた あと、画面が 重い 時に 場面が 3びょうで おわりに なって いた（stuck:busy）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../public/js/client/game.js';

function fake() {
  const box = { children: [], classList: { contains: () => false, remove() {} } };
  const sent = [], ends = [], notes = [];
  const g = Object.assign(Object.create(Game.prototype), {
    busy: true, watchRun: null, ackRun: 'r1', battleClosing: false, menuOpen: false, stuckT: null,
    script: { running: false }, input: { busy: false, dir: { x: 0, y: 0 }, stack: [] }, field: { riding: null }, net: { status: 'ok', send: (m) => sent.push(m) },
    endScript() { ends.push(1); this.busy = false; }, waitNote(on, t) { notes.push(on ? t || 'leader' : null); }, showRescue() {},
  });
  return { g, box, sent, ends, notes };
}
async function clock(fn) {
  const doc = globalThis.document, now = performance.now.bind(performance);
  let t = 1000;
  const f = fake();
  globalThis.document = { getElementById: () => f.box, querySelectorAll: () => [] };
  performance.now = () => t;
  try { await fn(f, (ms, step = 100) => { for (let k = 0; k < ms; k += step) { t += step; f.g.watchStuck(step, false); } }); } finally { performance.now = now; globalThis.document = doc; }
}
const asked = (f) => f.sent.filter((m) => m.t === 'resync').length;

test('返事を 送った あと: 3びょうでは おわりに しない・2びょうから 知らせ・8びょうで サーバーに 聞く', () => clock((f, run) => {
  run(3500);
  assert.deepEqual([f.ends.length, asked(f), f.notes.at(-1)], [0, 0, '次の場面を待っています…']);
  run(5000);
  assert.deepEqual([f.ends.length, asked(f)], [0, 1]);
}));
test('返事を 待って いない（台本が ないのに「台本中」）: 今までどおり 3びょうで 動ける', () => clock((f, run) => {
  f.g.ackRun = null;
  run(2900); assert.equal(f.ends.length, 0);
  run(400); assert.equal(f.ends.length, 1);
}));
test('通信が 切れて いる 間は 聞かない（つなぎ直しに まかせる）', () => clock((f, run) => {
  f.g.net.status = 'lost';
  run(20000);
  assert.deepEqual([f.ends.length, asked(f)], [0, 0]);
}));
test('画面が 止まって いた 間（スマホを 閉じて いた）は 数えない', () => clock((f, run) => {
  f.g.ackRun = null;
  run(500); run(60000, 60000);
  assert.equal(f.ends.length, 0);
  run(2000); assert.equal(f.ends.length, 1);
}));
