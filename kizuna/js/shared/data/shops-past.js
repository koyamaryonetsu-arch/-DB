


import { PAST_SHOP_WEAPONS, PAST_SHOP_ARMOR, PAST_SHOP_TOOLS } from './items-past.js?v=920969a41edb';

export const SHOPS_PAST = {
past_weapon: {
name: '里の武器屋',
kind: 'weapon',
keeper: '里の鍛冶屋',
hello: 'おや、見ない顔だね。\n星の鉄を、たき火で打った武器だよ。\nどれにする？',
items: PAST_SHOP_WEAPONS,
},
past_armor: {
name: '里の防具屋',
kind: 'armor',
keeper: '里のぬい子',
hello: 'いらっしゃい。\n森の草でそめて、つたの糸でぬった防具よ。\nあなたの時代のものより、丈夫かもね。',
items: PAST_SHOP_ARMOR,
},
past_item: {
name: '里の道具屋',
kind: 'item',
keeper: '里のおばあさん',
hello: 'いらっしゃい。\n森でとれた薬草と、はちみつがあるよ。\n旅の備えを、していきな。',
items: PAST_SHOP_TOOLS,
},
};
