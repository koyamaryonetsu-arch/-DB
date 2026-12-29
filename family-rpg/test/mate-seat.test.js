// 台本の 間の 家族の 立つ 所（client/mate-seat.js）: サーバーが 台本の 先の 所へ もう 行って いても、今 見て いる 場面の 所に 家族が 立つ
import test from 'node:test';
import assert from 'node:assert/strict';
import { seatMates, matesNow, mateHidden } from '../public/js/client/mate-seat.js';

const who = (sid, x, y, o = {}) => ({ sid, name: sid, look: { n: sid }, x, y, dir: 'up', mv: 0, at: 5, ...o });
const field = (map = 'a') => { const f = { mapId: map, game: { busy: true }, others: new Map(), mateSeat: null, lastSnap: null, noteOthers(l) { this.others = new Map(l.map((p) => [p.sid, p])); }, snap(m, ...players) { const msg = { map: m, players }, l = matesNow(this, this.lastSnap = msg); if (l) this.noteOthers(l); return l; } }; return f; };
const spots = (f) => [...f.others.values()].map((o) => [o.sid, o.x, o.y]);
const seats = [['me', 5, 5, 1], ['b', 4, 5, 1], ['c', 6, 5, 1]];

test('サーバーが 先の 地図に いても、家族は 今の 場面に 立って いる', () => {
  const f = field('z'); f.snap('z', who('b', 1, 1), who('c', 2, 1), who('x', 9, 9));
  f.mapId = 'a'; f.others.clear(); seatMates(f, 'a', seats, 'left', 'me');
  assert.deepEqual(spots(f), [['b', 4, 5], ['c', 6, 5]], 'すぐ 出る。知らない 人は つれて 来ない');
  assert.equal(f.others.get('b').dir, 'left'); assert.deepEqual(f.others.get('b').look, { n: 'b' });
  f.snap('b', who('b', 20, 20), who('c', 21, 20)); assert.deepEqual(spots(f), [['b', 4, 5], ['c', 6, 5]]);
  f.hideMe = true; assert.ok(mateHidden(f, f.others.get('b')), '自分を かくす 場面では、前と 同じで 見えない');
});
test('同じ 地図の 先の 所に いる 時も、今の 場面の 所。通りすがりの 人は そのまま', () => {
  const f = field(); f.snap('a', who('b', 4, 5)); seatMates(f, 'a', seats, 'up', 'me');
  f.snap('a', who('b', 30, 30), who('c', 31, 30), who('x', 9, 9)); assert.deepEqual(spots(f), [['b', 4, 5], ['c', 6, 5], ['x', 9, 9]]);
  f.hideMe = true; assert.ok(!mateHidden(f, f.others.get('b')));
});
test('台本が 終わったら とどいた いち。先に 歩いて いる 人は その 人の いち', () => {
  const f = field(); seatMates(f, 'a', seats, 'up', 'me'); f.snap('a', who('b', 7, 8, { mv: 1 }), who('c', 9, 8, { mv: 1 })); assert.deepEqual(spots(f), [['b', 4, 5], ['c', 6, 5]], '歩きながら 台本に 入った 人'); f.snap('a', who('b', 8, 8, { mv: 1, at: 9 }), who('c', 9, 8)); assert.deepEqual(spots(f), [['b', 8, 8], ['c', 6, 5]]);
  f.snap('a', who('b', 8.5, 8, { at: 9 }), who('c', 9, 8)); assert.deepEqual(spots(f), [['b', 8.5, 8], ['c', 6, 5]], '止まっても もどらない');
  f.game.busy = false; f.snap('a', who('b', 8.5, 8), who('c', 9, 8)); assert.deepEqual(spots(f), [['b', 8.5, 8], ['c', 9, 8]]); assert.equal(f.mateSeat, null);
});
test('ほかの 地図の 知らせだけ・1人だけの 時は 何も しない', () => {
  const f = field(); assert.equal(f.snap('b', who('b', 1, 1)), null); seatMates(f, 'a', [['me', 5, 5, 1]], 'up', 'me'); assert.equal(f.mateSeat, null);
  seatMates(f, 'a', seats, 'up', 'me'); f.mapId = 'q'; assert.equal(f.snap('a', who('b', 1, 1)), null); assert.equal(f.mateSeat, null);
});
