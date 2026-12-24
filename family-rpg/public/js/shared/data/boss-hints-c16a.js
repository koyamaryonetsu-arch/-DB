// 第5部 第2章 第1幕の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C16A_BATTLE } from '../maps/c16a-flags.js';

export const C16A_HINT_WHO = 'ノクト';
export const C16A_BOSS_HINTS = {
  [C16A_BATTLE.nobose]: [
    '体に湯気がたまったら、「湯おけ」だ。だれが使っても、効く。',
    '「熱い」時は氷の技、「冷たい」時は炎の技でも、いい。湯かげんを合わせろ。',
    '1回で足りなくても、かけた分は次に残る。いい湯かげんになったら、一気に攻めろ。',
  ],
};
mergeBossHints(C16A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C16A_BOSS_HINTS).map((id) => [id, C16A_HINT_WHO])) });
