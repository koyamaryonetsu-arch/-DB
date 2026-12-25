// 第5部 第3章 第2幕の 負けた 時の ヒントの 文（docs/part5-ch3/serifu-c17ab.txt の とおり。言う 人は ノクト）
import { mergeBossHints } from './boss-hints.js';
import { C17B_BATTLE } from '../maps/c17b-flags.js';

export const C17B_HINT_WHO = 'ノクト';
export const C17B_BOSS_HINTS = {
  [C17B_BATTLE.kazo]: [
    'あいつは、10から数えて、0で光る。技を使うだけでも、数がずれるぞ。',
    '「ちがう数を言う」と、2つもどる。歌や、おたけびでもいい。何の数でも、構わない。',
    '数が分からなくなったら、目を回す。そこで攻めろ。間に合わない時は、防御でいい。',
  ],
};
mergeBossHints(C17B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C17B_BOSS_HINTS).map((id) => [id, C17B_HINT_WHO])) });
