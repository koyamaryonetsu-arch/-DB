
















import { C13D_BRACELET_B } from '../maps/c13d-flags.js?v=a8f9a6908581';


export const C13D_BRACELET = C13D_BRACELET_B;

const SELL10 = 4500;
const ARMS = {
[C13D_BRACELET]: {
name: '四つの約束の腕輪', type: 'acc', rank: 10, rarity: 3, src: 'c13d', unique: true,
bonus: { hp: 52, mp: 24, str: 10, mag: 10, def: 10 }, resist: { fire: 0.9, ice: 0.9, dark: 0.9, wind: 0.9 },
price: 0, sell: Math.round((SELL10 * (0.7 + 0.15 * 3)) / 10) * 10,
desc: '4つの国の王が、分け合う約束のしるしにくれた腕輪。水・実り・明かり・風の4つの石が、ならんで光る。だれでも装備でき、HPとMP、力と呪文と守りが上がる。炎・氷・闇・風に少し強い。',
},
};


export const SHADOW_SHARD = 'c13d_shadow_shard';
const MATS = {
[SHADOW_SHARD]: { name: 'ほしがりの影のかけら', type: 'mat', price: 0, sell: 440, desc: 'ほしがりの影が、にげるときに落としていった、黒いかけら。にぎると、少しだけ、ひんやりする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C13D_FX_MATS = { [SHADOW_SHARD]: { weapon: 'el_dark', armor: 'res_dark', plus: 1, n: 1 } };

export const ITEMS_C13D = { ...ARMS, ...MATS };


export const C13D_ITEM_KANA = {
[C13D_BRACELET]: 'よっつのやくそくのうでわ',
[SHADOW_SHARD]: 'ほしがりのかげのかけら',
};
