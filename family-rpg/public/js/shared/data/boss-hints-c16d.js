// 第5部 第2章 第4幕の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）・言う 人は 物語の 係が 足した（story-c16d.js）
import { mergeBossHints } from './boss-hints.js';
import { C16D_BATTLE } from '../maps/c16d-flags.js';

export const C16D_HINT_WHO = 'ノクト';
export const C16D_BOSS_HINTS = {
  [C16D_BATTLE.hiemoe]: [
    '赤い時は冷たく、青い時は熱く。まちがえても、あばれたりはしない。',
    '赤い炎には「雪玉」、青いとげには「焼き石」だ。氷や炎の技でもいい。',
    '赤と青が続けて落ち着くと、湯気になる。そこで一気に攻めて、回復もしておけ。',
  ],
};
mergeBossHints(C16D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C16D_BOSS_HINTS).map((id) => [id, C16D_HINT_WHO])) });
