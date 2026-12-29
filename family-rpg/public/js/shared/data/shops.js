// お店・ほしのかけら交換・サポートなかま
// お店: name 店の なまえ / kind かんばんの しゅるい / keeper 店の人 / hello さいしょの ことば / items 売っている 品物
//       more: 物語が すすむと ふえる 品物 [{ show: { all: [フラグ] }, items: [...], hello }]（show の 書き方は NPC と おなじ。hello が あれば あいさつも かわる）

// 第50回 D3: 星のかけらの こうかんの ふえた ぶん（data/prizes-r50.js）
import { STAR_TRADES_R50 } from './prizes-r50.js';
import { SHOPS_CH2 } from './items-ch2.js';
import { NIGHT_SHOPS } from './night.js';
import { SHOPS_CH3, CH3_GUESTS } from './items-ch3.js';
import { SHOPS_CH4 } from './items-ch4.js';
import { POWDER_ID, POWDER_SHOPS } from './friend-powder.js';
import { LURE_ITEM, FIELD27_SHOPS } from './abilities-field27.js';
import { R33_SHOP_ADD } from './items-r33.js';
import { SHOPS_KUMOI } from './shops-kumoi.js';
import { SHOPS_HOSHIYOMI } from './shops-hoshiyomi.js';
import { SHOPS_EARTH } from './shops-earth.js';
// 第2部 第6章: 千年前の ホシフルの里の 店（shops-past.js）・ゲストの ミナモ（companions-past.js）
import { SHOPS_PAST } from './shops-past.js';
// 第81回: 全滅で へる お金が 少なく なる アクセサリー（items-r81.js）
import { addR81Shops } from './items-r81.js';
// 第88回 G4班: 作品の はじめの 品（data/gacha-r88.js）
import { addR88Shops } from './gacha-r88.js';
import { addMovedShops } from './alchemy-move.js';
import { MINAMO_GUEST } from './companions-past.js';
import { RION_GUEST } from './companions-tokei.js';
import { KARIM_GUEST } from './companions-c7.js';
import { KAI_GUEST } from './companions-c7s.js';
// 第6部 第1章 第1幕: 店の ランク 26（items-c18a.js。幕が 開いて いる 時だけ）
import { C18A_SHOP_ADD } from './items-c18a.js';
import { C18A_SHOP_OPEN, PART6_C18A_OPEN } from '../maps/c18a-flags.js';
// 第2幕: 店の ランク 27（札の 家の 裏口の 行商）
import { C18B_SHOP, C18B_SHOP_ADD } from './items-c18b.js';
import { C18C_SHOP_ADD } from './items-c18c.js';
import { C18D_SHOP_ADD } from './items-c18d.js';
import { C19A_SHOP_ADD, C19A_SHOP_FUN } from './items-c19a.js';
import { C15A_SHOP_TOOLS } from './items-c15a.js';
import { hideC18b } from '../maps/c18b-flags.js';
import { C18C_SHOP, C18C_SHOP_TSUGI, hideC18c } from '../maps/c18c-flags.js';
import { C18D_SHOP, hideC18d } from '../maps/c18d-flags.js';
import { C19A_SHOP, hideC19a } from '../maps/c19a-flags.js';
import { C19B, C19B_SHOP, hideC19b } from '../maps/c19b-flags.js';
import { C19B_SHOP_ADD, C19B_SHOP_FUN } from './items-c19b.js';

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
    // 森の主を 助けると 鉄の 武器が とどく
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
// 夜の 商人（night.js）
Object.assign(SHOPS, NIGHT_SHOPS);
// 第3章の お店（items-ch3.js）
Object.assign(SHOPS, SHOPS_CH3);
// 第4章（items-ch4.js）
Object.assign(SHOPS, SHOPS_CH4);
// 第5章 雲の上の町ハネノ（shops-kumoi.js）
Object.assign(SHOPS, SHOPS_KUMOI);
// 第5章 Step 5 星読みの里（shops-hoshiyomi.js）
Object.assign(SHOPS, SHOPS_HOSHIYOMI);
// 第5章 Step 7 影の城が うかんだ あとの ハネノ（shops-earth.js）
Object.assign(SHOPS, SHOPS_EARTH);
Object.assign(SHOPS, SHOPS_PAST);
// 第81回: へそくりのさいふ（ホシフル村・ルミナ）・金庫番のお守り（千年前の 里。第7章の 町の 店は shops-c7*.js）
addR81Shops(SHOPS);
// 第88回 G4班: 作品の はじめの 品（木刀 など。data/gacha-r88.js。品が ふえても 自動で ならぶ）
addR88Shops(SHOPS);
// 第117回 G1班: 錬金がまで 作って いた 薬（上薬草・特薬草・万能薬）を 道具屋で（data/alchemy-move.js）
addMovedShops(SHOPS);
// 仲間の粉: 「魔物の心」に 目ざめた あと、町の 道具屋で 売る（friend-powder.js）
for (const id of POWDER_SHOPS) if (SHOPS[id]) SHOPS[id].more = [...(SHOPS[id].more || []), { show: { all: ['monster_bond'] }, items: [POWDER_ID] }];
// 魔物よせの笛: 町の 道具屋（abilities-field27.js）
for (const id of FIELD27_SHOPS) if (SHOPS[id] && !SHOPS[id].items.includes(LURE_ITEM)) SHOPS[id].items.push(LURE_ITEM);
// 第33回: 11の 職業の 装備（items-r33.js）。more は その フラグの 品ぞろえに 足す
for (const [id, add] of Object.entries(R33_SHOP_ADD)) {
  const shop = SHOPS[id];
  if (!shop) continue;
  shop.items.push(...(add.items || []).filter((x) => !shop.items.includes(x)));
  for (const [flag, list] of Object.entries(add.more || {})) {
    const m = (shop.more || []).find((x) => x.show?.all?.length === 1 && x.show.all[0] === flag);
    if (m) m.items.push(...list.filter((x) => !m.items.includes(x)));
  }
}

// 第6部 第1章 第1幕: カモメ港の 武具屋に、帆布と 船の 鉄の 品（ランク 26）
if (PART6_C18A_OPEN) SHOPS.port_arms.more = [...(SHOPS.port_arms.more || []), { show: { all: [C18A_SHOP_OPEN] }, items: [...C18A_SHOP_ADD], hello: 'いらっしゃい。\n海が荒れて、船が出せないんでね。\n古い帆と船の鉄を、武具に打ち直したよ。' }];
// 第2幕: 札の 家の 行商ツギ（台本からは ['shop', 'c18b_shop']。幕が 閉じて いる 間は 店の 一覧に 出ない）
SHOPS[C18B_SHOP] = { name: '帆守りの切れ端', kind: 'general', keeper: '帆守りの若い者ツギ', hello: 'いらっしゃい。\n小さい声で、どうぞ。', items: [...C18B_SHOP_ADD, ...C15A_SHOP_TOOLS] };
hideC18b(SHOPS, { [C18B_SHOP]: 1 });
// 第3幕: 町の 市（台本からは ['shop', C18C_SHOP]）・帆の 上 2階の ツギ（SHOP_TSUGI18。ランク 27 と 28）
SHOPS[C18C_SHOP] = { name: '帆の下の市', kind: 'general', keeper: '市の人', hello: 'いらっしゃい。\n重い物から、どうぞ。', items: [...C18C_SHOP_ADD, ...C15A_SHOP_TOOLS] };
SHOPS[C18C_SHOP_TSUGI] = { name: '帆の谷の切れ端', kind: 'general', keeper: '帆守りの若い者ツギ', hello: 'いらっしゃい。\nふつうの声で、どうぞ。', items: [...C18B_SHOP_ADD, ...C18C_SHOP_ADD, ...C15A_SHOP_TOOLS] };
hideC18c(SHOPS, { [C18C_SHOP]: 1, [C18C_SHOP_TSUGI]: 1 });
// 第4幕: 幹 2階の 入口の ツギ（台本からは ['shop', C18D_SHOP]。ランク 28 と 29）
SHOPS[C18D_SHOP] = { name: '帆の谷の切れ端', kind: 'general', keeper: '帆守りの若い者ツギ', hello: 'いらっしゃい。\nここは、大きい声でも、いいです。', items: [...C18C_SHOP_ADD, ...C18D_SHOP_ADD, ...C15A_SHOP_TOOLS] };
hideC18d(SHOPS, { [C18D_SHOP]: 1 });
// 第2章 第1幕: 種の 島の 浜の オクミ（台本からは ['shop', C19A_SHOP]。ランク 29 と 30・見た目の 品 2つ）
SHOPS[C19A_SHOP] = { name: 'たらいの舟の店', kind: 'general', keeper: '行商のオクミ', hello: '手が、ふさがってるので。\n勝手に、見て下さい。', items: [...C18D_SHOP_ADD, ...C19A_SHOP_ADD, ...C19A_SHOP_FUN, ...C15A_SHOP_TOOLS] };
hideC19a(SHOPS, { [C19A_SHOP]: 1 });
// 第2幕: 音の 島の 舟着きの オクミ（台本からは ['shop', C19B_SHOP]。ランク 30 と 31・見た目の 品 3つ）。音が 帰る 前は、声を 出さない
SHOPS[C19B_SHOP] = { name: 'たらいの舟の店', kind: 'general', keeper: '行商のオクミ', hello: '……。\n（指が、九本。親指も、一本）', items: [...C19A_SHOP_ADD, ...C19B_SHOP_ADD, ...C19A_SHOP_FUN, ...C19B_SHOP_FUN, ...C15A_SHOP_TOOLS], more: [{ show: { all: [C19B.oto] }, items: [], hello: 'いらっしゃいませっ。\n指より、口が、早いです。' }] };
hideC19b(SHOPS, { [C19B_SHOP]: 1 });

// 物語で ふえた 品ぞろえ（hasFlag: その人の 世界の フラグ）
function moreOpen(shop, hasFlag) {
  return (shop?.more || []).filter((m) => {
    const show = m.show || {};
    if (show.all && !show.all.every(hasFlag)) return false;
    if (show.not && show.not.some(hasFlag)) return false;
    return true;
  });
}

// 今 売っている 品物
export function shopItems(shop, hasFlag = () => false) {
  if (!shop) return [];
  const out = [...shop.items];
  for (const m of moreOpen(shop, hasFlag)) for (const id of m.items) if (!out.includes(id)) out.push(id);
  return out;
}

// 店の人の あいさつ（品ぞろえが ふえたら かわる）
export function shopHello(shop, hasFlag = () => false) {
  const open = moreOpen(shop, hasFlag).filter((m) => m.hello);
  return open.length ? open[open.length - 1].hello : shop?.hello || '';
}

// ほしのかけら と こうかん
// 第50回 D3: お話が 進むと ふえる（need。装備・乗り物・便利な道具・めずらしい魔物。種は 入れない。data/prizes-r50.js）
export const STAR_TRADES = [
  { shards: 2, item: 'magic_water' },
  { shards: 4, item: 'revive_flower' },
  { shards: 6, item: 'power_ring' },
  { shards: 8, item: 'guard_ring' },
  { shards: 10, item: 'swift_ring' },
  { shards: 15, item: 'star_mail' },
  ...STAR_TRADES_R50,
];
// 今 ならんでいる こうかん（flags … キャラの フラグ）
export function starTradesFor(flags = {}) {
  return STAR_TRADES.filter((t) => !t.need || flags?.[t.need]);
}

// やどや・きょうかいの ねだん
export const INN_PRICE = { village: 0, town: 12 };
export function revivePrice(level) { return 10 + level * 8; }
export const CURE_PRICE = 10;

// 酒場の サポートなかま（家族の キャラクターも ここに ならぶ）
export const NPC_SUPPORTS = [
  { id: 'npc_gard', name: 'ガルド', job: 'warrior', look: { body: 0, hair: 2, hairColor: 3, skin: 1, color: 0 }, tactics: 'balanced', desc: '力自慢の戦士。仲間を守るのが得意。' },
  { id: 'npc_mina', name: 'ミーナ', job: 'priest', look: { body: 1, hair: 1, hairColor: 1, skin: 0, color: 4 }, tactics: 'heal', desc: '優しい僧侶。回復を任せて安心。' },
  { id: 'npc_poporo', name: 'ポポロ', job: 'mage', look: { body: 0, hair: 0, hairColor: 5, skin: 0, color: 3 }, tactics: 'balanced', desc: '元気な魔法使いの子ども。メラが大好き。' },
  { id: 'npc_rin', name: 'リン', job: 'monk', look: { body: 1, hair: 3, hairColor: 0, skin: 1, color: 1 }, tactics: 'aggressive', desc: '素早い武闘家。真っ先に飛び込んでいく。' },
  { id: 'npc_tina', name: 'ティナ', job: 'performer', look: { body: 1, hair: 2, hairColor: 6, skin: 0, color: 2 }, tactics: 'balanced', desc: '旅の踊り子。ピオリムでみんなを速くする。' },
  { id: 'npc_luca', name: 'ルカ', job: 'monk', look: { body: 0, hair: 2, hairColor: 2, skin: 1, color: 5 }, tactics: 'aggressive', desc: 'ホシフル村の幼なじみ。一緒に旅をしたくてうずうずしている。', unlock: 'c1_clear' },
];

// ものがたりで いっしょに たたかう ゲスト
// 第78回: 強さは きまり（shared/guest-rule.js・docs/plan-r78-guest.md）が 戦いの はじめに きめる。
//   書く もの: id・name・job・look・tactics・skills（その 人の 技）・gear（装備の 見た目。その 幕の 品）・minLevel（その 幕の はじめの レベル）。
//   maxLevel は 2つの 幕に 出る 時だけ（ない ときは minLevel ＋ 8）。手で 強さを 合わせない
export const GUESTS = {
  luca: { id: 'guest_luca', name: 'ルカ', job: 'monk', look: { body: 0, hair: 2, hairColor: 2, skin: 1, color: 5 }, tactics: 'aggressive', minLevel: 2 },
};
// 第3章: 竜のみこユキナ（items-ch3.js）
Object.assign(GUESTS, CH3_GUESTS);
// 第2部 第6章: 星読みの むすめ ミナモ（A が 台本の guest で 入れる。companions-past.js）
GUESTS.minamo = MINAMO_GUEST;
// 第2部 第6章 Step 5: 最初の 紋章の 勇者 リオン（A が 台本の guest で 入れる。companions-tokei.js）
GUESTS.rion = RION_GUEST;
// 第2部 第7章 第1幕: 千年前の 若い 騎士 カリム（A が 台本の guest で 入れる。companions-c7.js）
//   第8章 第1幕（Lv80〜83）でも もう一度 ゲスト。レベルの 上限（第78回 shared/guest-rule.js）は 第8章 第1幕まで
GUESTS.karim = { ...KARIM_GUEST, maxLevel: 84 };
// 第2部 第7章 第2幕: 千年前の 海の 小さな 島の 少年 カイ（A が 台本の guest で 入れる。companions-c7s.js）
GUESTS.kai = KAI_GUEST;
// 第2部 第8章 第2幕: もう一度 ゲストの カイ（第7章の 装備のままだと 第8章の ボスで たおれやすいので、第8章の 装備）
GUESTS.kai8 = { ...KAI_GUEST, id: 'guest_kai8', minLevel: 84, gear: { weapon: 'c7h_shadow_boomerang', armor: 'c8bt_soul_robe', head: 'c8bt_temple_helm', acc: 'c8bt_blue_pendant' } };
// 第2部 第8章 第3幕: もう一度 ゲストの リオン（第6章の 装備のままだと 第8章の ボスで たおれやすいので、第8章の 装備。家族の 勇者より 少し 弱い 品）
GUESTS.rion8 = { ...RION_GUEST, id: 'guest_rion8', minLevel: 88, gear: { weapon: 'c8at_palace_sword', armor: 'c8bt_temple_mail', shield: 'c8at_crescent_shield', head: 'c8bt_temple_helm', acc: 'c8at_crescent_ring' } };
// 第2部 第8章 第4幕: 4人 そろう（カリム・ミナモも 第8章の 装備で もう一度 ゲスト。カイは kai8・リオンは rion8）。
//   家族の 勇者より 少し 弱い 品（ボスの 品・第3幕・第4幕の 宝箱は 持たない）。強さは 第78回の きまり（shared/guest-rule.js）
//   戦う 人数の 上限（PARTY_MAX）に 入りきらない 人は「かけつけ」で 手だすけ（shared/battle-c8r.js）
GUESTS.karim8r = { ...KARIM_GUEST, id: 'guest_karim8r', minLevel: 89, gear: { weapon: 'c7_kingdom_spear', armor: 'c8bt_temple_mail', shield: 'c8bt_flame_shield', head: 'c8at_palace_turban', acc: 'c8at_crescent_ring' } };
GUESTS.minamo8 = { ...MINAMO_GUEST, id: 'guest_minamo8', minLevel: 89, gear: { weapon: 'c8bt_lantern_staff', armor: 'c8bt_soul_robe', head: 'c8bl_shell_crown', acc: 'c8bt_blue_pendant' } };
