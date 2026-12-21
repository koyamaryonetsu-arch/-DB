// 第4部 第2章 第3幕「風の国」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 13-3）
// C13C_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ボスの 3回目は 金のくつの うわさに ふれる（先回りクエスト。なくても 勝てる）
//   ここで mergeBossHints を よぶ（encounters-c13c.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=b5ffe0e7bff6';
import { C13C_BATTLE_B as C13C_BATTLE } from '../maps/c13c-flags.js?v=b5ffe0e7bff6';

export const C13C_HINT_WHO = 'ノクト';
export const C13C_BOSS_HINTS = {
  [C13C_BATTLE.monkeys]: [
    'あの猿たち、仲間をつかんで、遠くへ運んでいくな。',
    'つかんで飛び上がった猿を、すぐにねらってみろ。',
    'つかんでいる間に、その猿を倒すか、たくさんへらせば、手を離すぞ。',
  ],
  [C13C_BATTLE.witch]: [
    'あの魔女、ほうきを回すと、大きなたつまきが来るな。',
    'ほうきを回している間に、風の技を当ててみろ。たつまきが弱まる。',
    '金のくつがあれば、たつまきを消せるらしい。村の子が、知っているかもな。',
  ],
};

mergeBossHints(C13C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13C_BOSS_HINTS).map((id) => [id, C13C_HINT_WHO])) });
