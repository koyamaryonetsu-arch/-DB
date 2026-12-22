




import { mergeBossHints } from './boss-hints.js?v=a8f9a6908581';
import { C13B_BATTLE_B as C13B_BATTLE } from '../maps/c13b-flags.js?v=a8f9a6908581';

export const C13B_HINT_WHO = 'ノクト';
export const C13B_BOSS_HINTS = {
[C13B_BATTLE.franken]: [
'あの大男、雷をためると、すごい一撃をうってくるな。',
'ボルトに雷が落ちたら、雷の技を当ててみろ。',
'ためている間に雷を当てれば、ためすぎて、しびれてしまうぞ。',
],
[C13B_BATTLE.dracul]: [
'あの伯爵、こうもりに化けると、攻撃が届かないな。',
'こうもりは、1ぴきずつでは、倒れない。全体攻撃で、まとめてだ。',
'朝日のかけらが、東の崖にあるらしい。こうもりの時に、使ってみろ。',
],
};

mergeBossHints(C13B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13B_BOSS_HINTS).map((id) => [id, C13B_HINT_WHO])) });
