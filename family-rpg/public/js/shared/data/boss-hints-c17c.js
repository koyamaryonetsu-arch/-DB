// 第5部 第3章 第3幕の 負けた 時の ヒントの 文（docs/part5-ch3/serifu-c17cd.txt の とおり。言う 人は ノクト）
import { mergeBossHints } from './boss-hints.js';
import { C17C_BATTLE } from '../maps/c17c-flags.js';

export const C17C_HINT_WHO = 'ノクト';
export const C17C_BOSS_HINTS = {
  [C17C_BATTLE.tsuma]: [
    'つままれたやつがいたら、名前を呼べ。だれか1人が呼べば、足りる。',
    '呼ばれると、あいつの手がすべる。頭に荷物が落ちたら、みんなで攻めろ。',
    '呼ぶ人を、1人決めておけ。その人は、いつでも呼べるように。ほかは攻撃と回復だ。',
  ],
};
mergeBossHints(C17C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C17C_BOSS_HINTS).map((id) => [id, C17C_HINT_WHO])) });
