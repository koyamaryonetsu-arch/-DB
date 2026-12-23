




import { mergeBossHints } from './boss-hints.js?v=fa5bfdad8296';
import { C10D_BATTLE_B as C10D_BATTLE } from '../maps/c10d-flags.js?v=fa5bfdad8296';

export const C10D_HINT_WHO = 'ノクト';

export const C10D_BOSS_HINTS = {
[C10D_BATTLE.gate1]: ['門の番人は、普通に強いぞ。回復を忘れるな。'],
[C10D_BATTLE.gate2]: ['2人いるぞ。1人ずつ、倒していけ。'],
[C10D_BATTLE.gate3]: ['2人いるぞ。1人ずつ、強いわざで、倒していけ。'],
[C10D_BATTLE.gate4]: ['小さいかけらは、1つずつ早くへらせ。'],
[C10D_BATTLE.mirror]: [
'あの鏡、色のまくで、攻撃を少しはじいているぞ。',
'「音を鳴らす」で、まくと同じ色の音を鳴らすと、まくがわれる。2色とも、だ。',
'光をはかる前触れは「防御」だ。スピカの星の歌で、まくの色がへる。',
],
};

mergeBossHints(C10D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C10D_BOSS_HINTS).map((id) => [id, C10D_HINT_WHO])) });
