// 第156回: 第4部・第5部の ボスに、手を 加えない 酒場の 仲間 3人（初めの 職業の まま）と 負けた 時、「転職させて、装備も 見直そう」の ひとことが 出る（world/boss-hints.js の partyNote）
//   本当の 戦いで 負けて、けっかの あとの 台本（bossHintSteps）に 入る ところまで
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { BOSS_HINTS, PARTY_NOTE } from '../public/js/shared/data/boss-hints.js';
import { partyNote, bossHintAfter, bossHintSteps } from '../public/js/shared/world/boss-hints.js';
import { CH14_IDS, ch14Run } from '../tools/sim-ch14.mjs';
import { CH15_IDS, ch15Run } from '../tools/sim-ch15.mjs';

const LIST = [['rat', CH14_IDS, ch14Run], ['piper', CH14_IDS, ch14Run], ['giant', CH14_IDS, ch14Run], ['king15', CH15_IDS, ch15Run], ['nobose', CH15_IDS, ch15Run]];
// 同じ やり方で 負けるまで（種を かえて）戦い、おわった 戦いを かえす
function lost(key, run, party) {
  for (let i = 0; i < 6; i++) { let end = null; const r = run(key, undefined, 'auto', 9090 + i * 7919, { party, kit: 'shop', onEnd: (b) => { end = b; } }); if (r.outcome === 'lose') return end; }
  return assert.fail(`${key} は 負けなかった`);
}
const after = (id, battle) => {
  const s = { id: 's1', char: { name: '勇者' } }, world = { parties: new Map([['p1', { leader: 's1' }]]) };
  bossHintAfter(world, { opts: { fixed: id, boss: true }, partyId: 'p1', map: 'x', actorMap: {}, battle }, [s], 'lose');
  return s.bossHint;
};

test('第4部の 3つ・大あごの王・ノボセ: 酒場の 3人が 初めの 職業の ままなら、名前を 言って すすめる', () => {
  for (const [key, ids, run] of LIST) {
    const id = ids[key], b = lost(key, run, 'k1tav'), want = PARTY_NOTE.basic(['ポポロ', 'リン', 'ミーナ']);
    assert.ok(BOSS_HINTS[id]?.length === 3, `${id} の ヒント`);
    assert.ok(partyNote(id, b.allies, b).split('\n').includes(want), `${id} の ひとこと`);
    const h = after(id, b), said = bossHintSteps(h, null).filter((q) => q[0] === 'say');
    assert.ok(h.note.includes(want), id);
    assert.ok(said.some((q) => q[1] === h.who && q[2].includes('ポポロとリンとミーナは、まだ初めの職業のままだ。神殿で転職させて、装備も見直そう。')), `${id} の 台本に 入る`);
  }
});

test('転職ずみの 仲間・ひとりだけ の 時は、その ひとことは 出ない', () => {
  for (const [, ids] of [['rat', CH14_IDS], ['king15', CH15_IDS]]) for (const id of Object.values(ids)) {
    const me = { kind: 'player', name: '勇者', job: 'hero', lv: 163 };
    assert.ok(!partyNote(id, [me, { kind: 'support', name: 'ポポロ', job: 'daikenja', lv: 163 }]).includes('初めの職業'), id);
    assert.ok(!partyNote(id, [me]).includes('初めの職業'), id);
  }
});
