// 第6部 第1章 第2幕の 負けた 時の ヒントの 文（戦いの 係。docs/part6/serifu-c18b.txt の とおり。言う 人は ノクト）※ ネタバレ注意
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C18B_BATTLE } from '../maps/c18b-flags.js';

export const C18B_HINT_WHO = 'ノクト';
export const C18B_BOSS_HINTS = {
  [C18B_BATTLE.tsuna]: [
    '荷の下の人は、身を守れ。それだけで、だいぶちがう。',
    '「引く」で、相手の上へ送れる。刃が上がってからでも、まだ間に合う。',
    '荷は、二つ重ねろ。大きくふらつく。大きな技は、その後だ。',
  ],
  [C18B_BATTLE.koe]: [
    '栓を抜いたら、最後に動く人が大事だ。その人の声が、びんに入る。',
    '攻め、いやし、守り。ちがう声を一つずつだ。三つそろえば、響き合う。',
    'そろわない時は、防御で待て。守りの声なら、返って来ても痛くない。',
  ],
};
mergeBossHints(C18B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C18B_BOSS_HINTS).map((id) => [id, C18B_HINT_WHO])) });
