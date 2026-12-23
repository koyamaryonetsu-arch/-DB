



import { mergeBossHints } from './boss-hints.js?v=bcf5f347c9f8';
import { C12C_BATTLE_B as C12C_BATTLE } from '../maps/c12c-flags.js?v=bcf5f347c9f8';

export const C12C_HINT_WHO = 'ノクト';
export const C12C_BOSS_HINTS = {
[C12C_BATTLE.bubble]: [
'あのロボ、大きく息を吸い込んだら、あわが来るぞ。',
'あわに包まれた仲間は、動けない。あわをこわしてやれ。',
'あわは、ほかの仲間が攻撃すれば、すぐわれる。助け合え。',
],
[C12C_BATTLE.waidam]: [
'あのマシン、ボディの色が変わるな。何か意味がありそうだ。',
'色が変わった時の文を、よく読め。弱点が、書いてあるぞ。',
'赤には水、青には雷、黄には氷だ。弱点をつけば、大きく減る。',
],
};

mergeBossHints(C12C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12C_BOSS_HINTS).map((id) => [id, C12C_HINT_WHO])) });
