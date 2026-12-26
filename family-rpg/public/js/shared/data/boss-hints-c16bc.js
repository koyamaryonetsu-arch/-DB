// 第5部 第2章 第2幕・第3幕の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints, BOSS_NOTE } from './boss-hints.js';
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
    // 命令の 名前と ならびは 戦いの 画面（client/battle-c16bc.js の c16bcCmdItems）と 同じ。前ぶれの はじめは いつも「毛の中にとびこむ」が いちばん 上
    'ぶるっとふるえたら、攻撃をやめろ。いちばん上の「毛の中にとびこむ」だ。',
    '2人が「毛の中にとびこむ」で、雪をはらえ。残りの人は「となりとくっつく」だ。',
    'なだれは、防御では止まらない。1人でもいい、「毛の中にとびこむ」か「となりとくっつく」だ。',
  ],
};
mergeBossHints(C16BC_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C16BC_BOSS_HINTS).map((id) => [id, C16BC_HINT_WHO])) });
// モフ大王: なだれで 倒れて 負けた 時は「すぐに生き返らせよう」を 足さない（本当の わけ ＝ なだれの 命令が うすれる）。
//   3回目からの 1人の 時だけ、相棒の ことを 足す（家族で いどんだ 人には 出さない）
BOSS_NOTE[C16C_BATTLE.mofu] = {
  noRevive: (b) => (b?.c16bc?.felled || 0) > 0,
  solo: { from: 3, text: '1人の時は、相棒が走ってきて、くっついてくれるぞ。' },
};
