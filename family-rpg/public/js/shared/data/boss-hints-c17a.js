// 第5部 第3章 第1幕の 負けた 時の ヒントの 文（docs/part5-ch3/serifu-c17ab.txt の とおり。言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）・言う 人は 物語の 係が 足した（story-c17a.js）
import { mergeBossHints } from './boss-hints.js';
import { C17A_BATTLE } from '../maps/c17a-flags.js';

export const C17A_HINT_WHO = 'ノクト';
export const C17A_BOSS_HINTS = {
  [C17A_BATTLE.pika]: [
    '泡から、にげるな。洗われると、すべるが、次の技が大きくなるぞ。',
    '「手を上げる」と、先に洗ってもらえる。1人ずつ、順番に手を上げろ。',
    '全員がぴかぴかなら、あいつは自分のよごれに気づく。そこで、一気に攻めろ。',
  ],
};
mergeBossHints(C17A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C17A_BOSS_HINTS).map((id) => [id, C17A_HINT_WHO])) });
