



import { mergeBossHints } from './boss-hints.js?v=a8f9a6908581';
import { C12B_BATTLE_B as C12B_BATTLE } from '../maps/c12b-flags.js?v=a8f9a6908581';

export const C12B_HINT_WHO = 'ノクト';
export const C12B_BOSS_HINTS = {
[C12B_BATTLE.eels]: [
'あのうつぼ2ひき、いつも一緒だな。1ぴきだけ倒すと、どうなる？',
'1ぴきだけ先に倒すと、残った方がおこって、強くなるぞ。',
'2ひきを同じくらいに減らせ。全体の技で、一緒に倒すと楽だ。',
],
[C12B_BATTLE.uzura]: [
'あの魔女、胸の貝の首飾りが、あやしいな。',
'声をうばわれたら、首飾りをねらえ。こわせば、声がもどるぞ。',
'首飾りは、またつけ直される。声をうばわれたら、すぐこわせ。',
],
};

mergeBossHints(C12B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12B_BOSS_HINTS).map((id) => [id, C12B_HINT_WHO])) });
