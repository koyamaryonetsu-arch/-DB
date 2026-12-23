


import { C7S_SHOP_WEAPONS, C7S_SHOP_ARMOR, C7S_SHOP_TOOLS } from './items-c7s.js?v=fa5bfdad8296';
import { addR81Shops } from './items-r81.js?v=fa5bfdad8296';

export const SHOPS_C7I = {
c7i_weapon: {
name: '白雪の里の武器屋',
kind: 'weapon',
keeper: '里の鍛冶屋',
hello: 'いらっしゃい。\n凍った手でも、にぎりやすい武器だよ。\n城の前の茨には、気をつけな。',
items: C7S_SHOP_WEAPONS,
},
c7i_armor: {
name: '白雪の里の防具屋',
kind: 'armor',
keeper: '里のぬい子',
hello: 'いらっしゃい。\n雪うさぎの毛を、たっぷりぬいこんだ防具よ。\nぽかぽか、あったかいんだから。',
items: C7S_SHOP_ARMOR,
},
c7i_item: {
name: '白雪の里の道具屋',
kind: 'item',
keeper: '道具屋のむすめ',
hello: 'いらっしゃいませ！\n薬草も、はちみつも、そろってます。\n氷の城は、とっても寒いですよ。',
items: C7S_SHOP_TOOLS,
},
};

addR81Shops(SHOPS_C7I);
