




import { mergeBossHints } from './boss-hints.js?v=fa5bfdad8296';
import { C11C_BATTLE_B as C11C_BATTLE } from '../maps/c11c-flags.js?v=fa5bfdad8296';

export const C11C_HINT_WHO = 'ノクト';
export const C11C_BOSS_HINTS = {

[C11C_BATTLE.mecha]: [
'こわした所のわざは、出なくなるぞ。',
'腕がぐるぐる回ったら、ねらわれた人は「防御」だ。腕から、こわすと楽だ。',
],
[C11C_BATTLE.ace]: [
'隊長は、次に使うわざのカードを、先に並べているぞ。',
'ほうき星のカードでねらわれた人は「防御」だ。スピカの『照らす』で、カードが見える。',
'こわいカードは、アルゴルに食べてもらえるぞ。3まいにつき1まいだ。',
],
};

mergeBossHints(C11C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11C_BOSS_HINTS).map((id) => [id, C11C_HINT_WHO])) });
