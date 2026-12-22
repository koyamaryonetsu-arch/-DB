


import { KUMOI_SHOP_WEAPONS, KUMOI_SHOP_ARMOR, KUMOI_SHOP_TOOLS } from './items-kumoi.js?v=d0c8a3112ff6';

export const SHOPS_KUMOI = {
hanono_weapon: {
name: 'ハネノの武器屋',
kind: 'weapon',
keeper: '武器屋のハネビト',
hello: 'いらっしゃい！地上のお客さんなんて、何百年ぶりかしら。\n雲の上の武器は、風のように軽いのよ。\nどれにする？',
items: KUMOI_SHOP_WEAPONS,
},
hanono_armor: {
name: 'ハネノの防具屋',
kind: 'armor',
keeper: '防具屋のハネビト',
hello: 'いらっしゃいませ。\n雲の糸でおった防具は、とても丈夫ですよ。\nどれになさいます？',
items: KUMOI_SHOP_ARMOR,
},
hanono_item: {
name: 'ハネノの道具屋',
kind: 'item',
keeper: '道具屋のおじいさん',
hello: 'いらっしゃい。\n島がしずみ始めてから、品物も少なくなってのう…。\nそれでも、旅の備えなら、ここでそろうよ。',
items: KUMOI_SHOP_TOOLS,
},
};
