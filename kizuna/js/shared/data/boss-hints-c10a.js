



import { mergeBossHints } from './boss-hints.js?v=d0c8a3112ff6';
import { C10A_BATTLE } from '../maps/c10a-flags.js?v=d0c8a3112ff6';

export const C10A_HINT_WHO = 'ノクト';

export const C10A_BOSS_HINTS = {
[C10A_BATTLE.red]: [
'ドリルがうなったら、全体攻撃が来るぞ。',
'ドリルの前触れで「防御」だ。',
'あのメカは、あつくなると止まる。炎を当てると、早く止まるぞ。',
],
[C10A_BATTLE.green]: [
'HPが半分になると、大カビ爆弾が来るぞ。',
'爆弾がふくらんだら「防御」だ。',
'回復を忘れずに、たたみかけろ。スピカの星の歌も、使えるぞ。',
],
};

mergeBossHints(C10A_BOSS_HINTS, { who: { [C10A_BATTLE.red]: C10A_HINT_WHO, [C10A_BATTLE.green]: C10A_HINT_WHO } });
