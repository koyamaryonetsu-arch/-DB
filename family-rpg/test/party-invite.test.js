// パーティーの さそい: 話・選択・場面・戦いの 間は 窓を 出さず、何分 たっても なくならない（client/party-invite.js・world/invites.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { partyInvite } from '../public/js/client/party-invite.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { Bot } from './helpers.js';

const cls = new Set();
globalThis.document = { body: { classList: { contains: (c) => cls.has(c) } } };
function rig(o = {}) {
  let t = 0; const boxes = [], sent = [], plan = [];
  const game = { state: 'field', lastCharId: 'a', busy: false, menuOpen: false, battle: null, party: { members: [] }, script: { running: false }, input: { busy: false }, audio: { sfx() {} }, net: { send: (m) => sent.push(`${m.action} ${m.sid}`) }, ...o };
  const wait = async (ms) => { t += ms; for (const p of plan.splice(0)) { if (t >= p[0]) p[1](); else plan.push(p); } await null; };
  const box = (input, text) => { let done; const p = new Promise((r) => { done = r; }); const b = { text, at: t, open: true, answer: (v) => { b.open = false; game.input.busy = false; done(v); } }; game.input.busy = true; p.close = () => b.answer(false); boxes.push(b); return p; };
  return { game, boxes, sent, at: (ms, f) => plan.push([ms, f]), run: (m = { from: 'ソラ', sid: 's1' }) => partyInvite(game, m, wait, box, () => t) };
}
test('会話・選択・場面・戦い・メニューの 間は、10分 たっても 出さず、終わってから 1回 出す', async () => {
  for (const [k, on, off] of [['busy', true, false], ['menuOpen', true, false], ['battle', {}, null], ['state', 'battle', 'field'], ['script', { running: true }, { running: false }], ['input', { busy: true }, { busy: false }], ['fdAsk', true, false], ['race', { live: true }, { live: false }]]) {
    const r = rig({ [k]: on }); r.at(600000, () => { assert.equal(r.boxes.length, 0, k); r.game[k] = off; }); r.at(603000, () => r.boxes[0].answer(true)); await r.run();
    assert.equal(r.boxes.length, 1, k); assert.deepEqual(r.sent, ['accept s1'], k);
  }
  const r = rig(); cls.add('talking'); r.at(300000, () => { assert.equal(r.boxes.length, 0); cls.clear(); }); r.at(303000, () => r.boxes[0].answer(false)); await r.run();
  assert.deepEqual(r.sent, ['decline s1']);
});
test('出て いる 間に 場面が 始まったら しまって もう 一度・答えない 間は 消えない', async () => {
  const r = rig(); r.at(1000, () => { r.game.busy = true; }); r.at(200000, () => { assert.ok(!r.boxes[0].open); assert.deepEqual(r.sent, []); r.game.busy = false; }); r.at(900000, () => { assert.ok(r.boxes[1].open); r.boxes[1].answer(true); }); await r.run();
  assert.equal(r.boxes.length, 2); assert.deepEqual(r.sent, ['accept s1']);
});
test('名探偵の 物語の 画面が 出たら しまって、終わってから もう 一度 出す', async () => {
  const r = rig({ myst: { story: { on: false } } }); r.at(1000, () => { assert.ok(r.boxes[0].open); r.game.myst.story.on = true; }); r.at(900000, () => { assert.equal(r.boxes.length, 1); assert.ok(!r.boxes[0].open); assert.deepEqual(r.sent, []); r.game.myst.story.on = false; }); r.at(903000, () => r.boxes[1].answer(true)); await r.run();
  assert.equal(r.boxes.length, 2); assert.deepEqual(r.sent, ['accept s1']);
});
test('同じ 人は 1つ・ちがう 人は じゅんばん・もう いっしょの 人は 出さない・キャラを かえたら わすれる', async () => {
  const r = rig({ busy: true }); const a = r.run(); r.run(); r.run({ from: 'ハナ', sid: 's2' }); r.run({ from: 'パパ', sid: 's3' });
  r.at(5000, () => { r.game.busy = false; }); r.at(8000, () => { r.game.party = { members: [{ sid: 's2' }] }; r.boxes[0].answer(false); }); r.at(12000, () => r.boxes[1].answer(true)); await a;
  assert.deepEqual(r.boxes.map((b) => b.text.slice(0, 2)), ['ソラ', 'パパ']); assert.deepEqual(r.sent, ['decline s1', 'accept s3']);
  const s = rig({ state: 'select' }); s.at(3000, () => { s.game.lastCharId = 'b'; s.game.state = 'field'; }); await s.run(); assert.equal(s.boxes.length, 0); assert.equal(s.game.asks.length, 0);
});
test('サーバー: 答えた 時に 場面の 中なら さそいを 返す・前の 人の さそいも のこる・つなぎ直しで もう 一度 とどく', async () => {
  const world = new GameWorld({ offline: false, checkPassword: () => true, rateLimit: false });
  const P = {}; for (const n of ['ソラ', 'ハナ', 'パパ']) { const b = P[n] = new Bot(world, n); await b.login('x'); await b.createAndPlay('warrior'); await b.settle(); }
  const sid = (n) => P[n].s.id, ask = (a, b) => P[a].send({ t: 'party', action: 'invite', sid: sid(b) }), K = P['パパ'];
  ask('ソラ', 'パパ'); ask('ハナ', 'パパ');
  K.s.busy = 'script'; K.msgs.length = 0; K.send({ t: 'party', action: 'accept', sid: sid('ソラ') }); K.s.busy = null;
  assert.ok(K.msgs.some((m) => m.t === 'invite' && m.sid === sid('ソラ')), 'さそいが もどる');
  assert.notEqual(K.s.partyId, P['ソラ'].s.partyId);
  world.goAway(K.s); K.s.away = false; assert.equal([...(K.s.invitedOld || []), K.s.invitedBy].length, 2, '切れても のこる');
  K.s.conn = K.conn; K.send({ t: 'party', action: 'accept', sid: sid('ソラ') }); assert.equal(K.s.partyId, P['ソラ'].s.partyId, '選んだ 人の パーティーへ');
  K.send({ t: 'party', action: 'decline', sid: sid('ハナ') }); assert.equal(K.s.invitedBy, null);
});
test('窓が 出て いる 時に つなぎ直して 画面ごと 消えても、もう 一度 出る。同じ 人が もう 一度 さそっても 1つ', async () => {
  const r = rig(), a = r.run(); r.at(1000, () => { r.game.input.busy = false; r.run(); }); r.at(4000, () => { assert.equal(r.boxes.length, 2); assert.ok(r.boxes[1].open); r.boxes[1].answer(true); }); await a;
  assert.deepEqual(r.sent, ['accept s1']); assert.equal(r.game.asks.length, 0);
});
