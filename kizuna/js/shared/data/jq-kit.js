// 職業クエスト 2.0 の だいほんの どうぐ（J1 の data/job-quests-scripts.js から 分けた。J2 の data/job-quests2-scripts.js も 使う）
// ・clueGot 手がかり n/3・rewardSteps ごほうび・entry 小さな ダンジョンへ・bossSteps / bossSpot ボス戦（負けても よい）・orderPick じゅんばんの 選たくし
import { N } from './fq-common.js?v=c9e8253a83bc';
import { medalSteps } from './story-lab.js?v=c9e8253a83bc';
import { jqf, jqStage, jqNeedText, jqCluesDone, JQ_CLUES } from './job-quests.js?v=c9e8253a83bc';
import { JQ_ENTRIES } from '../maps/job-quests.js?v=c9e8253a83bc';

export const F = jqf;
export const stageOf = (x, q) => jqStage((k) => x.flag(k), q);
export const need = (q) => N(...jqNeedText(q));
export const dirty = ['call', (run) => run.world.markDirty()];

// 調べた（手がかり n/3）
export function clueGot(x, q, k) {
  const n = jqCluesDone((f) => x.flag(f), q) + (x.flag(F(q, k)) ? 0 : 1);
  return [
    ['flag', F(q, k)], ['sync'], dirty,
    ['sfx', 'sparkle'],
    ...N(n >= JQ_CLUES.length ? `（手掛かりが、全部そろった！\n${q.who}に、話してみよう）` : `（手掛かり ${n}/3）`),
  ];
}
// ごほうび（★5 アクセサリー・職業の種・お金・小さなメダル・称号）とおわった しるし
export function rewardSteps(q) {
  const r = q.reward;
  return [
    ['item', r.item, 1],
    ...(r.goods || []).map(([id, n]) => ['item', id, n]),
    ['gold', r.gold],
    ...medalSteps(q.id, r.medals),
    ['flag', F(q, 'done')], ['sync'], dirty,
    ['sfx', 'sparkle'],
    ['call', (run) => run.say(`★ ${run.owner.char.name}は、称号「${r.title}」を手に入れた！\n（メニューの「クエスト」の、終わったたのまれごとで見られる）`)],
  ];
}
// 小さな ダンジョンの 入り口（入り口の 物に 話す → 中へ）
export const entry = (id, look) => (x) => {
  const e = JQ_ENTRIES[id];
  if (!e) return N(...look);
  return [
    ...N(...look),
    ['choice', '中に入る？', ['入る', 'やめる'], [
      [['fade', 'out'], ['sfx', 'door'], ['teleport', e.room, e.x, e.y, 'up'], ['fade', 'in']],
      [],
    ]],
  ];
};
// ボスと 戦う（負けても その場で 立ち上がる。もう一度 話すと また 戦える）
export function bossSteps(q, o) {
  return [
    ...o.pre,
    ['bgm', null],
    ['battle', `jq_${q.line}_boss`],
    ['call', async (run) => {
      if (run.lastBattle === 'win') {
        await run.runSteps([['flag', F(q, 'boss')], ['sync'], dirty, ['bgm', 'resume'], ['sfx', 'sparkle'], ...o.win, ...N(`（${q.who}に、知らせよう）`)]);
      } else {
        await run.runSteps([['bgm', 'resume'], ...o.lose, ...N('（負けても、大丈夫。HPとMPは、元にもどった。\n準備をして、もう一度話しかけると、また戦える）')]);
      }
    }],
  ];
}
export const bossSpot = (q, o) => (x) => {
  if (x.flag(F(q, 'boss')) || !x.flag(F(q, 'skill'))) return null;
  return [...N(...o.again), ['choice', `${o.name}と戦う？`, ['戦う', 'まだ'], [bossSteps(q, { ...o, pre: [] }), []]]];
};
// 選たくしを じゅんに 選ぶ（list … 全部の 選たくし・answer … 正しい じゅん〈list の 番号〉）。まちがえたら wrong(えらんだ, 正しい) の あと おわり
export function orderPick(ask, list, answer, picked, wrong, ok) {
  const i = picked.length;
  if (i >= answer.length) return ok;
  const left = list.map((_, k) => k).filter((k) => !picked.includes(k));
  return [['choice', `${ask}（${i + 1}番目）`, left.map((k) => list[k]), left.map((k) => (k === answer[i] ? orderPick(ask, list, answer, [...picked, k], wrong, ok) : wrong(k, answer[i])))]];
}

