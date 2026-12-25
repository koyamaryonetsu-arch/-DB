// 第5部 第3章 第4幕の 負けた 時の ヒントの 文（docs/part5-ch3/serifu-c17cd.txt の とおり。言う 人は ノクト）
import { mergeBossHints } from './boss-hints.js';
import { C17D_BATTLE } from '../maps/c17d-flags.js';

export const C17D_HINT_WHO = 'ノクト';
export const C17D_BOSS_HINTS = {
  [C17D_BATTLE.zero]: [
    '番号札を付けられると、力が出ない。すぐに、名前を呼んでやれ。',
    '呼ばれた人は、次の技が大きくなる。一番強い技を持つ人から、呼ぶといい。',
    'みんなが番号になっても、あわてるな。あいつが呼んでくれる。その後に、一気に攻めろ。',
  ],
};
mergeBossHints(C17D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C17D_BOSS_HINTS).map((id) => [id, C17D_HINT_WHO])) });
