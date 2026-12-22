















import { C13A_TOWN_ARMS, C13A_TOWN_TOOLS } from './items-c13a.js?v=a8f9a6908581';
import { C13B_DAWN_B } from '../maps/c13b-flags.js?v=a8f9a6908581';


export const C13B_TOWN_ARMS = [...C13A_TOWN_ARMS];
export const C13B_TOWN_TOOLS = [...C13A_TOWN_TOOLS];

export const C13B_SHOP_RANK = 17;


export const DAWN = C13B_DAWN_B;


export const CAPE_CLOTH = 'c13b_cape';
const MATS = {
[CAPE_CLOTH]: { name: '伯爵の黒いマント地', type: 'mat', price: 0, sell: 400, desc: '夜の伯爵のマントの、はしきれ。うらがわが、赤くつやつや光る。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C13B_FX_MATS = { [CAPE_CLOTH]: { weapon: 'drain', armor: 'res_dark', plus: 1, n: 1 } };

export const ITEMS_C13B = { ...MATS };


export const C13B_ITEM_KANA = {
[CAPE_CLOTH]: 'はくしゃくのくろいまんとじ',
};
