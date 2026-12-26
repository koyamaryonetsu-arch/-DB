// 家族ダンジョンの 鐘の 窓（client/fd-invite.js）: 話・戦い・メニューの 間は 出さない・1つだけ・古く なったら 出さない
import test from 'node:test';
import assert from 'node:assert/strict';
import { fdInvite } from '../public/js/client/fd-invite.js';

const cls = new Set();
globalThis.document = { body: { classList: { contains: (c) => cls.has(c) } } };
function rig(o = {}) {
  let t = 0; const boxes = [], sent = [], fd = [], plan = [];
  const game = { state: 'field', busy: false, menuOpen: false, battle: null, script: { running: false }, input: { busy: false }, field: { mapId: 'overworld' }, audio: { sfx() {} }, net: { send: (m) => { sent.push(m.action); fd.push(m.fd); } }, ...o };
  const wait = async (ms) => { t += ms; for (const p of plan.splice(0)) { if (t >= p[0]) p[1](); else plan.push(p); } await null; };
  const box = (input, text) => { let done; const p = new Promise((r) => { done = r; }); const b = { text, at: t, open: true, answer: (v) => { b.open = false; game.input.busy = false; done(v); } }; game.input.busy = true; p.close = () => b.answer(false); boxes.push(b); return p; };
  return { game, boxes, sent, fd, at: (ms, f) => plan.push([ms, f]), run: (m = { from: 'ソラ', sid: 's1' }) => fdInvite(game, m, wait, box, () => t) };
}
test('ひまな 時は すぐ 出て、答えを 1回 送る。もう 出て いる 時は 重ならない', async () => {
  const r = rig(); const a = r.run(), b = r.run(); r.at(900, () => r.boxes[0].answer(true)); await a; await b;
  assert.equal(r.boxes.length, 1); assert.deepEqual(r.sent, ['accept']); assert.deepEqual(r.fd, ['s1'], 'だれの 鐘の 答えか'); assert.equal(r.game.fdAsk, false);
});
test('話・メニュー・戦いの 間は 出さず、終わってから。2分 たったら もう 出さない', async () => {
  for (const [k, on, off] of [['busy', true, false], ['menuOpen', true, false], ['battle', {}, null], ['state', 'battle', 'field']]) {
    const r = rig({ [k]: on }); r.at(50000, () => { r.game[k] = off; }); r.at(52000, () => r.boxes[0].answer(false)); await r.run();
    assert.equal(r.boxes.length, 1, k); assert.ok(r.boxes[0].at >= 50000, k); assert.deepEqual(r.sent, ['decline']);
    const s = rig({ [k]: on }); await s.run(); assert.equal(s.boxes.length, 0, k); assert.deepEqual(s.sent, ['late'], k);
  }
});
test('出て いる 間に 戦いや 場面が 始まったら しまって、終わってから もう 一度。古い 窓は 残らない', async () => {
  const r = rig(); r.at(1000, () => { r.game.busy = true; }); r.at(9000, () => { assert.ok(!r.boxes[0].open); r.game.busy = false; }); r.at(12000, () => r.boxes[1].answer(true)); await r.run();
  assert.equal(r.boxes.length, 2); assert.deepEqual(r.sent, ['accept']);
  const s = rig(); await s.run(); assert.ok(!s.boxes[0].open); assert.deepEqual(s.sent, ['late']); // 答えない まま
});
test('つなぎ直しで 窓が 画面ごと 消えても、もう 一度 出る。別の 人の 鐘に かわって いたら、その 人の 窓に', async () => {
  const r = rig(); r.at(1000, () => { r.game.input.busy = false; }); r.at(3000, () => { assert.equal(r.boxes.length, 2); r.boxes[1].answer(true); }); await r.run();
  assert.deepEqual([r.sent, r.fd, r.game.fdAsk], [['accept'], ['s1'], false]);
  const s = rig(), a = s.run(); s.at(1000, () => s.run()); s.at(2000, () => { assert.equal(s.boxes.length, 1, '同じ 人なら そのまま'); s.run({ from: 'ハナ', sid: 's2' }); }); s.at(4000, () => { assert.ok(!s.boxes[0].open); assert.match(s.boxes[1].text, /ハナが/); s.boxes[1].answer(false); }); await a;
  assert.deepEqual([s.sent, s.fd], [['decline'], ['s2']]);
});
