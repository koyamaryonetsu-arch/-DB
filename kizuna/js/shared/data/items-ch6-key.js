





import { CH6_SIDE_ITEMS, CH6_SIDE_KANA } from './items-ch6-side.js?v=9507974a6014';

import { CH6C_ITEMS, CH6C_KANA } from './items-ch6c.js?v=9507974a6014';

import { C7_KEY_ITEMS, C7_KEY_KANA } from './items-c7-key.js?v=9507974a6014';
export const CH6_KEY_ITEMS = {
toki_glass: {
name: '時の砂時計', type: 'key', hourglass: true,
desc: '光の砂が流れる、不思議な砂時計。時の精トキネが宿っている。「時の組」がある場所で使うと、いる場所のまま、千年前と今を行き来できる。町や家の中では使えない。',
},
star_seedling: {
name: '星の木のなえ', type: 'key',
desc: '千年前のホシフルの里のホシヨにもらった、小さななえ。星のしずくをあげて、ほしみの丘のふもとに植えると、大きく育つという。',
},
star_dew: {
name: '星のしずく', type: 'key',
desc: '千年前の鏡の湖のほとりで見つけた、星の光をすったしずく。星の木のなえを育てる力がある。',
},
};
export const CH6_KEY_KANA = {
toki_glass: 'ときのすなどけい',
star_seedling: 'ほしのきのなえ',
star_dew: 'ほしのしずく',
};

Object.assign(CH6_KEY_ITEMS, CH6_SIDE_ITEMS);
Object.assign(CH6_KEY_KANA, CH6_SIDE_KANA);

Object.assign(CH6_KEY_ITEMS, CH6C_ITEMS);
Object.assign(CH6_KEY_KANA, CH6C_KANA);

Object.assign(CH6_KEY_ITEMS, C7_KEY_ITEMS);
Object.assign(CH6_KEY_KANA, C7_KEY_KANA);
