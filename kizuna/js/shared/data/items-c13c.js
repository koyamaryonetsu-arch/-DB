















import { C13B_TOWN_ARMS, C13B_TOWN_TOOLS } from './items-c13b.js?v=9cac4326539a';
import { C13C_BOOTS_B } from '../maps/c13c-flags.js?v=9cac4326539a';


export const C13C_TOWN_ARMS = [...C13B_TOWN_ARMS];
export const C13C_TOWN_TOOLS = [...C13B_TOWN_TOOLS];

export const C13C_SHOP_RANK = 17;


export const BOOTS = C13C_BOOTS_B;

export const BOOTS_NAME = '金のくつ';


export const BROOM_STICK = 'c13c_broom';
const MATS = {
[BROOM_STICK]: { name: '魔女のほうきの柄', type: 'mat', price: 0, sell: 420, desc: '西の魔女の、おれたほうきの柄。持つと、ふわりと体が軽くなる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};

export const C13C_FX_MATS = { [BROOM_STICK]: { weapon: 'el_wind', armor: 'agi', plus: 1, n: 1 } };

export const ITEMS_C13C = { ...MATS };


export const C13C_ITEM_KANA = {
[BROOM_STICK]: 'まじょのほうきのえ',
};
