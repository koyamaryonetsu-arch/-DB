// 第157回: 2つの 山の 受け渡し（world/pass16.js）… 消えない・2つに ならない・切れても のこる・今の セーブの 形を かえない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addPlayer, fixedWorld } from './c9a-play.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { cleanPass16, make16, send16, take16, back16, use16, inHand16, onTable16, buddyBring16, lack16, MAX16 } from '../public/js/shared/world/pass16.js';

const all = (w) => w.data.pass16?.l || [];
const ids = (w) => all(w).map((e) => e.i).sort((a, b) => a - b);
async function two(seed, opts) { const world = fixedWorld(seed, opts), A = await addPlayer(world, 'ソラ', 'c8_solitus'), B = await addPlayer(world, 'ママ', 'c8_solitus'); return { world, A: A.bot, B: B.bot }; }
// 今の セーブを 書いて 読みなおした 世界（電気が 切れた 時と 同じ）
const reload = (w, raw = JSON.stringify(w.data)) => new GameWorld({ offline: true, rng: makeRng(1), rateLimit: false, data: JSON.parse(raw) });

test('火の 山の 人が 置いた 火種が、氷の 山の 台に 出る。氷も 反対に 出る', async () => {
  const { world, A, B } = await two(15701);
  assert.equal(world.data.pass16, undefined, '使う 前は セーブに 何も ない');
  assert.ok(make16(world, A.s, 'ember').ok); assert.equal(onTable16(world, 'ice').length, 0);
  assert.equal(make16(world, A.s, 'ember').why, 'hand', '1人が 持つのは 1つ');
  assert.equal(send16(world, A.s).by, 'ソラ'); assert.equal(inHand16(world, A.s), null);
  assert.equal(onTable16(world, 'fire').length, 0); assert.equal(onTable16(world, 'ice').length, 1);
  assert.equal(take16(world, A.s, 'fire'), null); assert.ok(take16(world, B.s, 'ice'));
  assert.ok(make16(world, A.s, 'ember').ok, '送った あとは また もらえる');
  let done = 0; assert.equal(use16(world, B.s, 'ice', () => done++), false, 'ちがう 物では 使えない'); 
  assert.ok(use16(world, B.s, 'ember', () => done++)); assert.equal(use16(world, B.s, 'ember', () => done++), false); assert.equal(done, 1);
  assert.equal(all(world).length, 1);
  // 自分で 山を こえて 持って いっても 使える・受けとった 物を 持った まま 作る 時は、台に もどる（消えない）
  assert.ok(use16(world, A.s, 'ember')); buddyBring16(world, 'fire'); take16(world, A.s, 'fire'); assert.ok(make16(world, A.s, 'ice').ok); assert.equal(onTable16(world, 'fire').length, 1); assert.equal(all(world).length, 2);
});
test('2人が 同時に 手を のばしても 1つ・もどせば 次の 人が とれる', async () => {
  const { world, A, B } = await two(15702);
  make16(world, A.s, 'ice'); send16(world, A.s);
  const x = take16(world, A.s, 'fire'), y = take16(world, B.s, 'fire');
  assert.ok(x); assert.equal(y, null); back16(world, A.s);
  assert.equal(take16(world, B.s, 'fire').i, x.i); assert.equal(all(world).length, 1);
});
test('どの とちゅうで 切れても・電気が 落ちても、同じ 物が 1つだけ のこる', async () => {
  const saves = []; const { world, A, B } = await two(15703, { storage: { load: () => ({}), save: (d) => saves.push(JSON.stringify(d)) } });
  const steps = [() => make16(world, A.s, 'ice'), () => send16(world, A.s), () => take16(world, B.s, 'fire'), () => back16(world, B.s), () => take16(world, B.s, 'fire')];
  for (const f of steps) {
    const n = saves.length; f(); assert.ok(saves.length > n, 'すぐ セーブする');
    const w2 = reload(world, saves.at(-1)); lack16(w2, 'fire'); const l = cleanPass16(w2.data.pass16, w2.data.characters).l;
    assert.equal(l.length, 1); assert.deepEqual([l[0].i, l[0].at, l[0].who], [all(world)[0].i, all(world)[0].at, all(world)[0].who]);
  }
  // 通信が 切れて もどっても、手の 中に ある
  B.s.map = 'c16b_2'; assert.ok(!lack16(world, 'fire'), 'この 山に いる 人が 持って いる'); B.s.map = 'overworld';
  const id = B.s.charId; assert.ok(lack16(world, 'fire'), 'ほかの 所へ 行った 時も 相棒が 運べる'); world.leaveWorld(B.s); assert.equal(all(world)[0].who, id); assert.ok(lack16(world, 'fire'), 'その 人が いない 間は 相棒が 運べる');
  assert.ok(buddyBring16(world, 'fire')); assert.equal(buddyBring16(world, 'fire'), null, '台に ある 間は ふえない'); assert.equal(all(world).length, 2);
});
test('使った 時は、印と 記録が 同じ セーブに 入る', async () => {
  const saves = []; const { world, A } = await two(15704, { storage: { load: () => ({}), save: (d) => saves.push(JSON.stringify(d)) } });
  buddyBring16(world, 'fire'); take16(world, A.s, 'fire'); const n = saves.length;
  use16(world, A.s, 'ice', () => { A.s.char.flags.c16b_ice = true; });
  for (const t of saves.slice(n)) { const d = JSON.parse(t); assert.equal(!!d.characters[A.s.charId].flags.c16b_ice, d.pass16.l.length === 0); }
  assert.ok(saves.length > n);
});
test('でたらめに 500回 動かしても、作った 数 ＝ のこり ＋ 使った 数', async () => {
  const { world, A, B } = await two(15705); let w = world, people = [A.s, B.s], made = 0, used = 0; let sd = 77; const rng = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 500; i++) {
    const s = people[Math.floor(rng() * 2)], side = rng() < 0.5 ? 'fire' : 'ice';
    switch (Math.floor(rng() * 7)) {
      case 0: if (make16(w, s, side === 'fire' ? 'ember' : 'ice').ok) made++; break;
      case 1: send16(w, s); break; case 2: take16(w, s, side); break; case 3: back16(w, s); break;
      case 4: use16(w, s, side === 'fire' ? 'ice' : 'ember', () => used++); break;
      case 5: if (buddyBring16(w, side)) made++; break;
      default: { const w2 = reload(w); people = people.map((q) => ({ ...q, char: w2.data.characters[q.charId] })); for (const q of people) w2.sessions.set(q.id, { ...q, inWorld: true }); w = w2; }
    }
    lack16(w, 'fire'); const l = ids(w); assert.equal(new Set(l).size, l.length); assert.equal(l.length, made - used, `${i}`);
    for (const q of people) assert.ok(all(w).filter((e) => e.who === q.charId).length <= 1);
  }
  assert.ok(used > 3 && made > 15, `${made} ${used}`);
});
test('こわれた 記録は すてる・いない 人の 物は 台の 上へ・作りすぎない', async () => {
  const l = [{ i: 1, k: 'ice', at: 'have', who: 'x' }, { i: 1, k: 'ice', at: 'table' }, { i: 2, k: 'gold', at: 'table' }, null, { i: 3, k: 'ember', at: 'send', who: 'gone' }, { i: 4, k: 'ember', at: 'send', who: 'x' }, { i: -1, k: 'ice', at: 'table' }];
  assert.deepEqual(cleanPass16({ n: 2, l }, { x: {} }), { n: 5, l: [{ i: 1, k: 'ice', at: 'have', by: '', t: 0, who: 'x' }, { i: 3, k: 'ember', at: 'table', by: '', t: 0 }, { i: 4, k: 'ember', at: 'table', by: '', t: 0 }] });
  for (const bad of [null, 5, 'x', [], { l: 5 }]) assert.deepEqual(cleanPass16(bad), { n: 1, l: [] });
  const { world, A } = await two(15706); for (let i = 0; i < MAX16; i++) { assert.ok(make16(world, A.s, 'ice').ok); send16(world, A.s); }
  assert.equal(make16(world, A.s, 'ice').why, 'full');
});
