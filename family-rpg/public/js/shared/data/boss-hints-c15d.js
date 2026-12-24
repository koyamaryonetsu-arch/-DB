// 第5部 第1章 第4幕「大あごの王」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C15D_BATTLE } from '../maps/c15d-flags.js';

export const C15D_HINT_WHO = 'ノクト';
export const C15D_BOSS_HINTS = {
  [C15D_BATTLE.pack]: [
    '群れは、背中をねらってくる。走りだしたら、「背中を合わせる」んだ。',
    '1人が選べば、となりの人も守れる。4人なら、2人が選べば足りる。',
    '全員の背中がうまると、群れは目を回す。長だけになった時に、攻めろ。',
  ],
  [C15D_BATTLE.king]: [
    '大口は、こわい。だが、開いている間なら、「骨を立てる」ことができる。',
    '1回で立たなくても、いい。持ち上げた分は、次に残る。HPが減ったら、強い回復も使おう。',
    '口に骨が立てば、口は閉じない。そこで強い技だ。半分をこえたら、相棒を信じろ。',
  ],
};
mergeBossHints(C15D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C15D_BOSS_HINTS).map((id) => [id, C15D_HINT_WHO])) });
