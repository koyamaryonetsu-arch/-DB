// 手配書: 勝った 直後に サーバーが 起動し直しても、同じ段の ごほうびは 1回だけ・飛ばした 段の ごほうびは へらない（world/quests-v2.js の wantedWin）
//   返事待ちの 所 ぜんぶで 「セーブの 写しから 新しい 世界」に して、つづきを 遊ぶ → 切らなかった 時と くらべる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Hand } from './cut-spots.js';
import { tickN } from './helpers.js';
import { QV_WANTED_BY_ID, tierBeaten, tierCleared, tierSkips, wantedTierReward, wantedSymId } from '../public/js/shared/data/quests-v2.js';
import { mapState } from '../public/js/shared/world/monsters.js';
import { itemCount } from '../public/js/shared/stats.js';

const w = QV_WANTED_BY_ID.w1, ON = `q${w.id}s`, DONE = `q${w.id}d`;
class Wanted extends Hand {
  boot(d) { super.boot(d); this.world.rng.chance = () => false; } // 落とす 物・ふつうの「仲間に なりたそう」は 出さない
  async take(t) {
    this.K.picks = [['どの手配書', 0], ['強さで', t], ['やめる？', 1]];
    await this.talk('qv_board');
    assert.ok(this.f(ON), '受けた');
  }
  async fight() {
    await this.near(w.map, w.mark.x, w.mark.y);
    await tickN(this.world, 25);
    const sym = mapState(this.world, w.map).symbols.get(wantedSymId(w));
    assert.ok(sym, '手配の 魔物が 出て いる');
    await this.near(w.map, sym.x, sym.y);
    sym.x = this.bot.s.x; sym.y = this.bot.s.y + 1;
    this.bot.s.invuln = 0;
    this.bot.send({ t: 'touch', id: sym.id });
    await this.quiet();
  }
  // その段の はじめての クリアまで（切れて いたら つづきから）
  async win(t) {
    for (let i = 0; i < 3 && !tierBeaten(this.c, w, t); i++) {
      if (!this.f(ON)) await this.take(t);
      await this.fight();
    }
    assert.ok(tierBeaten(this.c, w, t), `段${t} クリア`);
  }
  end() {
    const ids = [...new Set([0, 1, 2, 3, 4].flatMap((t) => (wantedTierReward(w, t).items || []).map(([id]) => id)))];
    return {
      on: this.f(ON), done: this.f(DONE), c: tierCleared(this.c, w), x: tierSkips(this.c, w), k: this.c.quests[`q${w.id}k`] || 0,
      who: this.ids.map((id) => { const c = this.world.data.characters[id]; return [...ids.map((k) => itemCount(c, k)), (c.eggs || []).length + (c.eggBox || []).length, (c.companions || []).length]; }),
    };
  }
}
const K = () => ({ upto: 'c5_clear', flags: [], want: [] });
const said = (h, re) => h.texts.some((s) => re.test(s));
async function start(two, before) {
  const h = new Wanted(K(), 23);
  await h.start(two);
  Object.assign(h.c.quests ||= {}, before.quests);
  Object.assign(h.c.flags, before.flags);
  return h;
}
const CASES = [
  ['上級（基本は 飛ばした）', 1, {}],
  ['上級（基本は クリアずみ）', 1, { flags: { [DONE]: true } }],
  ['基本', 0, {}],
  ['基本（上級を 先に クリア）', 0, { flags: { [DONE]: true }, quests: { qw1c: 2, qw1x: 1 } }],
  ['伝説（超級まで クリアずみ）', 3, { flags: { [DONE]: true }, quests: { qw1c: 3 } }],
  ['幻（上級だけ 飛ばした まま）', 4, { flags: { [DONE]: true }, quests: { qw1c: 4, qw1x: 2 } }],
];
for (const [name, t, before] of CASES) for (const two of [false, true]) {
  test(`勝った 直後に 落ちても ごほうびは 1回だけ: ${name}・${two ? 2 : 1}人`, { timeout: 300000 }, async () => {
    const g = await start(two, before);
    await g.win(t);
    const want = g.end();
    assert.ok(!want.on && want.k === 0 && want.done);
    let cuts = 0, after = 0;
    for (let cut = 1; cut < 60; cut++) {
      const h = await start(two, before);
      h.cutAt = cut;
      let was = false;
      try { await h.win(t); } catch (e) { if (e.constructor.name !== 'Cut') throw e; was = true; }
      if (!was) break;
      cuts++;
      if (!h.f(ON) && h.c.items && said(h, /を、倒した！/)) after++;
      await h.back('boot');
      await h.win(t);
      assert.deepEqual(h.end(), want, `${cut}回めの 返事待ちで 落ちた`);
    }
    assert.ok(cuts > 3 && after >= 1, `切った 所 ${cuts}・勝った あと ${after}`);
  });
}
test('もう 終わって いる 人: どの段を もう一度 倒しても 記録は へらず、ごほうびは 増えない', { timeout: 300000 }, async () => {
  for (const [t, quests] of [[0, {}], [0, { qw1c: 5 }], [2, { qw1c: 5 }], [4, { qw1c: 5 }], [1, { qw1c: 3, qw1x: 1 }]]) {
    const h = await start(false, { flags: { [DONE]: true }, quests });
    const was = h.end();
    await h.take(t);
    await h.fight();
    assert.ok(said(h, /もう一度倒した/) && !said(h, /ごほうびをもらった/), `段${t}`);
    assert.deepEqual(h.end(), was, `段${t} ${JSON.stringify(quests)}`);
  }
});
