



import { mergeBossHints } from './boss-hints.js?v=a8f9a6908581';
import { C13D_BATTLE_B as C13D_BATTLE } from '../maps/c13d-flags.js?v=a8f9a6908581';

export const C13D_HINT_WHO = 'ノクト';
export const C13D_BOSS_HINTS = {
[C13D_BATTLE.pocket]: [
'あの3人、4つの国の道具を、出してから使うな。',
'道具を出したやつを、すぐにねらってみろ。',
'道具を持っている間に、そいつをたくさんへらせば、落とすぞ。',
],
[C13D_BATTLE.shadow]: [
'あの影、しるしをうばうと、どんどん強くなるな。',
'手を伸ばしている間に、みんなで攻撃を集めてみろ。',
'たくさん当てれば、うばわれたしるしも、取り戻せるぞ。',
],
};

mergeBossHints(C13D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13D_BOSS_HINTS).map((id) => [id, C13D_HINT_WHO])) });
