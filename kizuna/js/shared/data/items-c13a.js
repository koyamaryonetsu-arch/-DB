












import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from './items-c12c.js?v=a8f9a6908581';


export const C13A_TOWN_ARMS = [...C12C_CAPITAL_ARMS];
export const C13A_TOWN_TOOLS = [...C12C_CAPITAL_TOOLS];

export const C13A_SHOP_RANK = 17;


export const FEAST_SACK = 'c13a_feast_sack';
const MATS = {
[FEAST_SACK]: { name: 'グリンチョのごちそう袋', type: 'mat', price: 0, sell: 380, desc: 'グリンチョが、ごちそうを入れていた大きな袋。いつも、ほんのり、あまいにおいがする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C13A_FX_MATS = { [FEAST_SACK]: { weapon: 'slay_demon', armor: 'hp', plus: 1, n: 1 } };

export const ITEMS_C13A = { ...MATS };


export const C13A_ITEM_KANA = {
[FEAST_SACK]: 'ぐりんちょのごちそうぶくろ',
};
