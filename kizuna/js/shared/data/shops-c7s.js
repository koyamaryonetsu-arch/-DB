


import { C7_SHOP_WEAPONS, C7_SHOP_ARMOR, C7_SHOP_TOOLS } from './items-c7.js?v=9507974a6014';
import { addR81Shops } from './items-r81.js?v=9507974a6014';

export const SHOPS_C7S = {
c7s_weapon: {
name: 'ナギの村の武器屋',
kind: 'weapon',
keeper: '村の鍛冶屋',
hello: 'いらっしゃい！\n海の向こうの国から、船で運んできた武器だよ。\n海賊なんかに、負けるんじゃないよ！',
items: C7_SHOP_WEAPONS,
},
c7s_armor: {
name: 'ナギの村の防具屋',
kind: 'armor',
keeper: '村のぬい子',
hello: 'いらっしゃい。\n貝殻とあみで、丈夫にぬった防具よ。\n波にぬれても、へっちゃらなんだから。',
items: C7_SHOP_ARMOR,
},
c7s_item: {
name: 'ナギの村の道具屋',
kind: 'item',
keeper: '道具屋のむすめ',
hello: 'いらっしゃい！\n薬草も、はちみつも、そろってるよ。\n灯台へ行くなら、多めにどうぞ！',
items: C7_SHOP_TOOLS,
},
};

addR81Shops(SHOPS_C7S);
