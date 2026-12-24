// 第4部 第3章 第4幕「わけあう日」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C14D_BATTLE } from '../maps/c14d-flags.js';

export const C14D_HINT_WHO = 'ノクト';
export const C14D_BOSS_HINTS = {
  [C14D_BATTLE.big]: [
    'なぐるほど、大きくなったな。力では、足りないらしい。',
    'あいつの言葉を、よく聞け。四つの国で、もう覚えたはずだ。',
    '四つとも返せば、しずかになる。そうしたら、「わける」だ。',
  ],
};
mergeBossHints(C14D_BOSS_HINTS, { who: { [C14D_BATTLE.big]: C14D_HINT_WHO } });
