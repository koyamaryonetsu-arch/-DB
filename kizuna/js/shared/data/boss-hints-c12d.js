



import { mergeBossHints } from './boss-hints.js?v=bcf5f347c9f8';
import { C12D_BATTLE_B as C12D_BATTLE } from '../maps/c12d-flags.js?v=bcf5f347c9f8';

export const C12D_HINT_WHO = 'ノクト';
export const C12D_BOSS_HINTS = {
[C12D_BATTLE.pocket]: [
'あの3人、ロボの中に、かくれているな。',
'ロボに乗っている間は、中の3人に攻撃が届かない。',
'まずロボをこわせ。出てきた3人は、1人ずつねらえ。',
],
[C12D_BATTLE.gabryu]: [
'あの竜、湖の水を飲むと、元気になってしまうな。',
'湖に口を近づけたら、その間に、みんなで攻撃を集めろ。',
'前触れの間に、たくさん当てれば、飲むのを止められる。',
],
};

mergeBossHints(C12D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12D_BOSS_HINTS).map((id) => [id, C12D_HINT_WHO])) });
