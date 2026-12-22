



import { mergeBossHints } from './boss-hints.js?v=a8f9a6908581';
import { C9C_BATTLE } from '../maps/c9c-flags.js?v=a8f9a6908581';

export const C9C_HINT_WHO = 'ノクト';

export const C9C_BOSS_HINTS = {
[C9C_BATTLE.riddle]: [
'あいつのなぞ、答えられると、楽になるぞ。',
'「答える」で、答えを選べ。逆さに読むんだ。',
'正解すると、あいつが考え込む。その間に、たたみかけろ。',
],
[C9C_BATTLE.trio2]: [
'あのメカ、砂が落ちきると、爆発するぞ。「防御」で備えろ。',
'「ひっくり返す」で、砂をもどせる。',
'砂が少なくなってから、ひっくり返せ。目を回したら、たたみかけろ。',
],
};

mergeBossHints(C9C_BOSS_HINTS, { who: { [C9C_BATTLE.riddle]: C9C_HINT_WHO, [C9C_BATTLE.trio2]: C9C_HINT_WHO } });
