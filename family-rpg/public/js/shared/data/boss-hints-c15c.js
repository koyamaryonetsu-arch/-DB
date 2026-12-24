// 第5部 第1章 第3幕「ドンドコ村」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す。船長の 戦いの 文は c15c-crew.js の CREW_BATTLE
import { mergeBossHints } from './boss-hints.js';
import { CREW_BATTLE } from './c15c-crew.js';
import { C15C_BATTLE } from '../maps/c15c-flags.js';

export const C15C_HINT_WHO = 'ノクト';
export const C15C_BOSS_HINTS = {
  [C15C_BATTLE.cage]: [
    'とびらが開いたら、だれかが中に入れられる。あわてるな。中からも、動けるぞ。',
    '外の人は、おりをなぐれ。中の人は「中からたたく」だ。一気に開くぞ。',
    'つかれていたら、中で「歌う」んだ。みんなが元気になって、おりは、おどり始める。',
  ],
  [C15C_BATTLE.captain]: [...CREW_BATTLE.hints],
};
mergeBossHints(C15C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C15C_BOSS_HINTS).map((id) => [id, C15C_HINT_WHO])) });
