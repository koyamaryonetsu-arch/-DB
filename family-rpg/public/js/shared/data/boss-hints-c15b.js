// 第5部 第1章 第2幕「草の海」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C15B_BATTLE } from '../maps/c15b-flags.js';

export const C15B_HINT_WHO = 'ノクト';
export const C15B_BOSS_HINTS = {
  [C15B_BATTLE.wing]: [
    '空へ上がったら、足元を見ろ。影の下の人が、ねらわれている。',
    '影の下の人が「防御」すれば、くちばしが、地面にささるぞ。',
    'もっといい手もある。2人で「声を出す」んだ。びっくりして、落ちてくるぞ。',
  ],
  [C15B_BATTLE.dosun]: [
    '丸まっている間は、とてもかたい。攻撃するより、用意をしろ。',
    'ぐらぐらしたら、転がってくる。みんなで「横へ飛ぶ」んだ。',
    '用意は1度でいい。みんながよければ、長く目を回す。そこで攻めろ。',
  ],
};
mergeBossHints(C15B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C15B_BOSS_HINTS).map((id) => [id, C15B_HINT_WHO])) });
