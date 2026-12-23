




import { STAR_TRADES_R50 } from './prizes-r50.js?v=bcf5f347c9f8';
import { SHOPS_CH2 } from './items-ch2.js?v=bcf5f347c9f8';
import { NIGHT_SHOPS } from './night.js?v=bcf5f347c9f8';
import { SHOPS_CH3, CH3_GUESTS } from './items-ch3.js?v=bcf5f347c9f8';
import { SHOPS_CH4 } from './items-ch4.js?v=bcf5f347c9f8';
import { POWDER_ID, POWDER_SHOPS } from './friend-powder.js?v=bcf5f347c9f8';
import { LURE_ITEM, FIELD27_SHOPS } from './abilities-field27.js?v=bcf5f347c9f8';
import { R33_SHOP_ADD } from './items-r33.js?v=bcf5f347c9f8';
import { SHOPS_KUMOI } from './shops-kumoi.js?v=bcf5f347c9f8';
import { SHOPS_HOSHIYOMI } from './shops-hoshiyomi.js?v=bcf5f347c9f8';
import { SHOPS_EARTH } from './shops-earth.js?v=bcf5f347c9f8';

import { SHOPS_PAST } from './shops-past.js?v=bcf5f347c9f8';

import { addR81Shops } from './items-r81.js?v=bcf5f347c9f8';

import { addR88Shops } from './gacha-r88.js?v=bcf5f347c9f8';
import { addMovedShops } from './alchemy-move.js?v=bcf5f347c9f8';
import { MINAMO_GUEST } from './companions-past.js?v=bcf5f347c9f8';
import { RION_GUEST } from './companions-tokei.js?v=bcf5f347c9f8';
import { KARIM_GUEST } from './companions-c7.js?v=bcf5f347c9f8';
import { KAI_GUEST } from './companions-c7s.js?v=bcf5f347c9f8';

export const SHOPS = {
village: {
name: 'ホシフル村のよろず屋',
kind: 'general',
keeper: 'よろず屋のおじさん',
hello: 'いらっしゃい！ホシフル村のよろず屋だよ。\n薬草から剣まで、何でもそろってるよ。\n今日はどんなご用だい？',
items: ['herb', 'antidote', 'holy_water', 'guide_thread', 'wood_sword', 'oak_staff', 'bronze_knife', 'feather_fan', 'harisen', 'ballpen', 'signal_flag', 'wood_bat',
'kitchen_knife', 'ladle', 'mop', 'pillow', 'selfie_stick', 'game_controller', 'mushimegane', 'sakabatou', 'cloth', 'battle_suit', 'leather_hat', 'leather_shield',
'spy_glasses', 'kappa_sara', 'neko_suzu'],
},
weapon: {
name: 'ルミナの武器屋',
kind: 'weapon',
keeper: '武器屋のおやじ',
hello: 'ここは武器屋だ。\n強い武器がなけりゃ、魔物とは戦えねえぞ。\nどんな用だい？',
items: ['bronze_sword', 'stone_axe', 'bronze_knife', 'bronze_spear', 'bronze_knuckle', 'feather_fan', 'oak_staff',
'poison_knife', 'leather_whip', 'penlight', 'bamboo_bat', 'wood_boomerang', 'kitchen_knife', 'frying_pan'],

more: [{
show: { all: ['c1_treant'] },
items: ['iron_sword', 'iron_axe', 'iron_spear', 'iron_claw', 'dancer_fan', 'wizard_staff', 'healing_staff', 'thorn_whip', 'metal_bat', 'katana', 'iron_boomerang',
'deck_brush', 'whisk', 'center_mic', 'chuuni_bokken', 'monkey_wrench'],
hello: 'ここは武器屋だ。\n森が元にもどって、鉄の武器が届くようになったぞ！\nどんな用だい？',
}],
},
armor: {
name: 'ルミナの防具屋',
kind: 'armor',
keeper: '防具屋のおねえさん',
hello: '防具屋へようこそ！\n身を守る装備は、とっても大切よ。\nどんなご用かしら？',
items: ['travel_clothes', 'leather_armor', 'martial_gi', 'wizard_robe', 'chain_mail', 'suit',
'leather_shield', 'scale_shield', 'briefcase', 'leather_hat', 'bandana', 'pointy_hat', 'bb_helmet'],
more: [{
show: { all: ['c1_treant'] },
items: ['holy_robe', 'dragon_gi', 'iron_armor', 'iron_shield', 'iron_helm'],
hello: '防具屋へようこそ！\n鉄の防具も入ったのよ。\nどんなご用かしら？',
}],
},
item: {
name: 'ルミナの道具屋',
kind: 'item',
keeper: '道具屋のむすめ',
hello: 'いらっしゃいませ！道具屋です。\n旅のおともに、薬草はいかがですか？\nどんなご用でしょう？',
items: ['herb', 'antidote', 'moonherb', 'holy_water', 'return_wing', 'guide_thread', 'smoke_ball'],
},
};
Object.assign(SHOPS, SHOPS_CH2);

Object.assign(SHOPS, NIGHT_SHOPS);

Object.assign(SHOPS, SHOPS_CH3);

Object.assign(SHOPS, SHOPS_CH4);

Object.assign(SHOPS, SHOPS_KUMOI);

Object.assign(SHOPS, SHOPS_HOSHIYOMI);

Object.assign(SHOPS, SHOPS_EARTH);
Object.assign(SHOPS, SHOPS_PAST);

addR81Shops(SHOPS);

addR88Shops(SHOPS);

addMovedShops(SHOPS);

for (const id of POWDER_SHOPS) if (SHOPS[id]) SHOPS[id].more = [...(SHOPS[id].more || []), { show: { all: ['monster_bond'] }, items: [POWDER_ID] }];

for (const id of FIELD27_SHOPS) if (SHOPS[id] && !SHOPS[id].items.includes(LURE_ITEM)) SHOPS[id].items.push(LURE_ITEM);

for (const [id, add] of Object.entries(R33_SHOP_ADD)) {
const shop = SHOPS[id];
if (!shop) continue;
shop.items.push(...(add.items || []).filter((x) => !shop.items.includes(x)));
for (const [flag, list] of Object.entries(add.more || {})) {
const m = (shop.more || []).find((x) => x.show?.all?.length === 1 && x.show.all[0] === flag);
if (m) m.items.push(...list.filter((x) => !m.items.includes(x)));
}
}


function moreOpen(shop, hasFlag) {
return (shop?.more || []).filter((m) => {
const show = m.show || {};
if (show.all && !show.all.every(hasFlag)) return false;
if (show.not && show.not.some(hasFlag)) return false;
return true;
});
}


export function shopItems(shop, hasFlag = () => false) {
if (!shop) return [];
const out = [...shop.items];
for (const m of moreOpen(shop, hasFlag)) for (const id of m.items) if (!out.includes(id)) out.push(id);
return out;
}


export function shopHello(shop, hasFlag = () => false) {
const open = moreOpen(shop, hasFlag).filter((m) => m.hello);
return open.length ? open[open.length - 1].hello : shop?.hello || '';
}



export const STAR_TRADES = [
{ shards: 2, item: 'magic_water' },
{ shards: 4, item: 'revive_flower' },
{ shards: 6, item: 'power_ring' },
{ shards: 8, item: 'guard_ring' },
{ shards: 10, item: 'swift_ring' },
{ shards: 15, item: 'star_mail' },
...STAR_TRADES_R50,
];

export function starTradesFor(flags = {}) {
return STAR_TRADES.filter((t) => !t.need || flags?.[t.need]);
}


export const INN_PRICE = { village: 0, town: 12 };
export function revivePrice(level) { return 10 + level * 8; }
export const CURE_PRICE = 10;


export const NPC_SUPPORTS = [
{ id: 'npc_gard', name: 'ガルド', job: 'warrior', look: { body: 0, hair: 2, hairColor: 3, skin: 1, color: 0 }, tactics: 'balanced', desc: '力自慢の戦士。仲間を守るのが得意。' },
{ id: 'npc_mina', name: 'ミーナ', job: 'priest', look: { body: 1, hair: 1, hairColor: 1, skin: 0, color: 4 }, tactics: 'heal', desc: '優しい僧侶。回復を任せて安心。' },
{ id: 'npc_poporo', name: 'ポポロ', job: 'mage', look: { body: 0, hair: 0, hairColor: 5, skin: 0, color: 3 }, tactics: 'balanced', desc: '元気な魔法使いの子ども。メラが大好き。' },
{ id: 'npc_rin', name: 'リン', job: 'monk', look: { body: 1, hair: 3, hairColor: 0, skin: 1, color: 1 }, tactics: 'aggressive', desc: '素早い武闘家。真っ先に飛び込んでいく。' },
{ id: 'npc_tina', name: 'ティナ', job: 'performer', look: { body: 1, hair: 2, hairColor: 6, skin: 0, color: 2 }, tactics: 'balanced', desc: '旅の踊り子。ピオリムでみんなを速くする。' },
{ id: 'npc_luca', name: 'ルカ', job: 'monk', look: { body: 0, hair: 2, hairColor: 2, skin: 1, color: 5 }, tactics: 'aggressive', desc: 'ホシフル村の幼なじみ。一緒に旅をしたくてうずうずしている。', unlock: 'c1_clear' },
];





export const GUESTS = {
luca: { id: 'guest_luca', name: 'ルカ', job: 'monk', look: { body: 0, hair: 2, hairColor: 2, skin: 1, color: 5 }, tactics: 'aggressive', minLevel: 2 },
};

Object.assign(GUESTS, CH3_GUESTS);

GUESTS.minamo = MINAMO_GUEST;

GUESTS.rion = RION_GUEST;


GUESTS.karim = { ...KARIM_GUEST, maxLevel: 84 };

GUESTS.kai = KAI_GUEST;

GUESTS.kai8 = { ...KAI_GUEST, id: 'guest_kai8', minLevel: 84, gear: { weapon: 'c7h_shadow_boomerang', armor: 'c8bt_soul_robe', head: 'c8bt_temple_helm', acc: 'c8bt_blue_pendant' } };

GUESTS.rion8 = { ...RION_GUEST, id: 'guest_rion8', minLevel: 88, gear: { weapon: 'c8at_palace_sword', armor: 'c8bt_temple_mail', shield: 'c8at_crescent_shield', head: 'c8bt_temple_helm', acc: 'c8at_crescent_ring' } };



GUESTS.karim8r = { ...KARIM_GUEST, id: 'guest_karim8r', minLevel: 89, gear: { weapon: 'c7_kingdom_spear', armor: 'c8bt_temple_mail', shield: 'c8bt_flame_shield', head: 'c8at_palace_turban', acc: 'c8at_crescent_ring' } };
GUESTS.minamo8 = { ...MINAMO_GUEST, id: 'guest_minamo8', minLevel: 89, gear: { weapon: 'c8bt_lantern_staff', armor: 'c8bt_soul_robe', head: 'c8bl_shell_crown', acc: 'c8bt_blue_pendant' } };
