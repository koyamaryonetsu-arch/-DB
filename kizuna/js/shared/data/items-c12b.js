











import { C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR, C12A_SHOP_TOOLS } from './items-c12a.js?v=920969a41edb';


export const C12B_PORT_ARMS = [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR];
export const C12B_PORT_TOOLS = [...C12A_SHOP_TOOLS];

export const C12B_PORT_ADD = [...C12B_PORT_ARMS];


export const UZURA_SHELL = 'c12b_uzura_shell';
const MATS = {
[UZURA_SHELL]: { name: 'ウズーラの貝殻', type: 'mat', price: 0, sell: 320, desc: '海の魔女の、首飾りの貝殻。耳にあてると、歌が聞こえる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C12B_FX_MATS = { [UZURA_SHELL]: { weapon: 'mana', armor: 'mpregen', plus: 1, n: 1 } };

export const ITEMS_C12B = { ...MATS };


export const C12B_ITEM_KANA = {
[UZURA_SHELL]: 'うずーらのかいがら',
};
