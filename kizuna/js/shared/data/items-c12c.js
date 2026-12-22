











import { C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR, C12A_SHOP_TOOLS } from './items-c12a.js?v=a8f9a6908581';


export const C12C_CAPITAL_ARMS = [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR];
export const C12C_CAPITAL_TOOLS = [...C12A_SHOP_TOOLS];

export const C12C_CAPITAL_ADD = [...C12C_CAPITAL_ARMS];


export const WAIDAM_GEAR = 'c12c_waidam_gear';
const MATS = {
[WAIDAM_GEAR]: { name: 'ワイダムの歯車', type: 'mat', price: 0, sell: 340, desc: 'ワイダムマシンの、金色の歯車。回すと、カチカチと元気な音がする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C12C_FX_MATS = { [WAIDAM_GEAR]: { weapon: 'chase', armor: 'def', plus: 1, n: 1 } };

export const ITEMS_C12C = { ...MATS };


export const C12C_ITEM_KANA = {
[WAIDAM_GEAR]: 'わいだむのはぐるま',
};
