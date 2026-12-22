














import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from './items-c12c.js?v=a8f9a6908581';


export const C12D_CAPITAL_ARMS = [...C12C_CAPITAL_ARMS];
export const C12D_CAPITAL_TOOLS = [...C12C_CAPITAL_TOOLS];


export const C12D_NECKLACE = 'c12d_necklace';

const SELL10 = 4500;
const NECK = {
[C12D_NECKLACE]: {
name: 'みなもとの首飾り', type: 'acc', rank: 10, rarity: 3, src: 'c12d', unique: true,
bonus: { hp: 48, mp: 20, mag: 14, heal: 14, def: 10 }, mpRegen: 2, resist: { fire: 0.85 },
price: 0, sell: Math.round((SELL10 * (0.7 + 0.15 * 3)) / 10) * 10,
desc: '水の国の王家に伝わる首飾り。みなもと湖の水のしずくが、青く光っている。だれでも装備でき、HPとMP、呪文と回復の力が上がる。行動するたびにMPが2もどる。湖の水の力で、炎に少し強い。',
},
};


export const SPRING_DROP = 'c12d_spring_drop';
const MATS = {
[SPRING_DROP]: { name: 'みなもとのしずく', type: 'mat', price: 0, sell: 360, desc: 'ガブリュウが飲みのこした、みなもと湖の水のしずく。いつまでも、冷たくすんでいる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C12D_FX_MATS = { [SPRING_DROP]: { weapon: 'drain', armor: 'regen', plus: 1, n: 1 } };

export const ITEMS_C12D = { ...NECK, ...MATS };


export const C12D_ITEM_KANA = {
[C12D_NECKLACE]: 'みなもとのくびかざり',
[SPRING_DROP]: 'みなもとのしずく',
};
