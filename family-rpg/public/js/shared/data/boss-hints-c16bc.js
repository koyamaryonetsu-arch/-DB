// 第5部 第2章 第2幕・第3幕の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C16B_BATTLE } from '../maps/c16b-flags.js';
import { C16C_BATTLE } from '../maps/c16c-flags.js';

export const C16BC_HINT_WHO = 'ノクト';
export const C16BC_BOSS_HINTS = {
  [C16B_BATTLE.dorodon]: [
    'こうらが黒い間は、かたい。赤い所が見えたら、みんなでたたけ。',
    '「赤い所をたたく」は、だれが使ってもいい。ふつうの攻撃の、2回分だ。',
    '割れるたびに、足が速くなる。のびのびしている間に、一気に攻めて、回復もしておけ。',
  ],
  [C16C_BATTLE.mofu]: [
    'ぶるっとふるえたら、なだれが来る。となりの人と、くっつけ。',
    '「毛の中にとびこむ」と、雪をはらえる。2人がとびこんで、残りの人は、くっつくといい。',
    '1人でも、相棒とくっつける。はらった分は次に残るから、あせるな。',
  ],
};
mergeBossHints(C16BC_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C16BC_BOSS_HINTS).map((id) => [id, C16BC_HINT_WHO])) });
