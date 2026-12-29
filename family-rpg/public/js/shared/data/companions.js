// なかまに なる モンスター
//
// 紋章の ちから「まもののこころ」に めざめると、たたかいで さいごに たおした まものが
// ときどき おきあがって なかまに なりたがる（ボスや ものがたりの てきは なかまに ならない）
//
// rate:   なかまに なりたがる かくりつ（たたかい 1かいごと）
// growth: レベルごとの のびかた（にんげんの 基本ステータスに かける ばいりつ。職業の mods と おなじ）
// learn:  [レベル, わざID] … レベルが あがると おぼえる
// names:  なかまに なった ときの なまえ（じゅんばんに つかう。酒場で かえられる）
// resist: たいせい（しゅぞくの たいせいを つかう。ここに かけば うわがき）
// gear:   装備できる 物（しゅぞくの けいの RACE_GEAR を うわがき。下の RACE_GEAR を 見てね）

import { hideC14a } from '../maps/c14a-flags.js'; // 第141回: まだ 開いて いない 幕の 物を 一覧に 出さない
import { hideC14b } from '../maps/c14b-flags.js'; // 第146回: まだ 開いて いない 幕（第2幕）の 物を 一覧に 出さない
import { hideC14c } from '../maps/c14c-flags.js'; // 第147回: 第3幕
import { hideC14d } from '../maps/c14d-flags.js'; // 第148回: 第4幕
import { hideC15a } from '../maps/c15a-flags.js'; // 第150回: まだ 開いて いない 第5部 第1幕の 物を 一覧に 出さない
import { hideC15b } from '../maps/c15b-flags.js'; // 第151回: 第5部 第2幕
import { hideC15c } from '../maps/c15c-flags.js'; // 第153回: 第5部 第3幕
import { hideC15d } from '../maps/c15d-flags.js'; // 第154回: 第5部 第4幕
import { hideC16a } from '../maps/c16a-flags.js'; // 第156回: 第5部 第2章 第1幕
import { hideC16b } from '../maps/c16b-flags.js'; // 第157回: 第2章 第2幕
import { hideC16c } from '../maps/c16c-flags.js'; // 第3幕
import { hideC16d } from '../maps/c16d-flags.js'; // 第158回: 第2章 第4幕
import { hideC17a } from '../maps/c17a-flags.js'; // 第159回: 第3章
import { hideC17b } from '../maps/c17b-flags.js'; // 第3章 第2幕
import { hideC17c } from '../maps/c17c-flags.js'; // 第3章 第3幕
import { hideC17d } from '../maps/c17d-flags.js'; // 第3章 第4幕
import { hideC18a } from '../maps/c18a-flags.js'; // 第6部
import { hideC18b } from '../maps/c18b-flags.js'; // 第6部
import { hideC18c } from '../maps/c18c-flags.js'; // 第6部
import { hideC18d } from '../maps/c18d-flags.js'; // 第6部
import { hideC19a } from '../maps/c19a-flags.js'; // 第6部 第2章
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { FRIENDS_CH2 } from './companions-ch2.js';
import { FRIENDS_RARE } from './monsters-rare.js';
import { FRIENDS_CH3 } from './companions-ch3.js';
import { FRIENDS_R23, RECIPES_R23 } from './monsters-r23.js';
import { FRIENDS_CH4 } from './companions-ch4.js';
import { FRIENDS_CH5 } from './companions-ch5.js';
import { FRIENDS_KUMOI } from './companions-kumoi.js';
import { FRIENDS_HOSHIYOMI } from './companions-hoshiyomi.js';
import { FRIENDS_EARTH } from './companions-earth.js';
import { FRIENDS_PHANTOM } from './companions-phantom.js';
import { FRIENDS_PAST } from './companions-past.js';
import { FRIENDS_ROAD } from './companions-road.js';
import { FRIENDS_TOKEI } from './companions-tokei.js';
import { FRIENDS_TOKEI6 } from './companions-tokei6.js';
import { FRIENDS_C7 } from './companions-c7.js';
import { FRIENDS_C7S } from './companions-c7s.js';
import { FRIENDS_C7I } from './companions-c7i.js';
import { FRIENDS_C8A } from './companions-c8a.js';
import { FRIENDS_C8B } from './companions-c8b.js';
import { FRIENDS_C8C } from './companions-c8c.js';
import { FRIENDS_C8R } from './companions-c8r.js';
import { FRIENDS_C9A } from './companions-c9a.js';
import { FRIENDS_C9B } from './companions-c9b.js';
import { FRIENDS_C9C } from './companions-c9c.js';
import { FRIENDS_C9D } from './companions-c9d.js';
import { FRIENDS_C10A } from './companions-c10a.js';
// 第95回 B班: 第3部 第2章 第2幕（companions-c10b.js）
import { FRIENDS_C10B } from './companions-c10b.js';
// 第97回 B班: 第3部 第2章 第3幕（companions-c10c.js）
import { FRIENDS_C10C } from './companions-c10c.js';
// 第101回 B班: 第3部 第3章 第1幕（companions-c11a.js）
import { FRIENDS_C11A } from './companions-c11a.js';
// 第102回 B班: 第3部 第3章 第2幕（companions-c11b.js）
import { FRIENDS_C11B } from './companions-c11b.js';
// 第103回 B班: 第3部 第3章 第3幕（companions-c11c.js）
import { FRIENDS_C11C } from './companions-c11c.js';
// 第104回 B班: 第3部 第3章 第4幕（companions-c11d.js）
import { FRIENDS_C11D } from './companions-c11d.js';
// 第4部 第1章 第1幕（B班。companions-c12a.js）
import { FRIENDS_C12A } from './companions-c12a.js';
// 第4部 第1章 第2幕（B班。companions-c12b.js）
import { FRIENDS_C12B } from './companions-c12b.js';
// 第4部 第1章 第3幕（B班。companions-c12c.js）
import { FRIENDS_C12C } from './companions-c12c.js';
// 第4部 第1章 第4幕（B班。companions-c12d.js）
import { FRIENDS_C12D } from './companions-c12d.js';
// 第4部 第2章 第1幕（B班。companions-c13a.js）
import { FRIENDS_C13A } from './companions-c13a.js';
// 第4部 第2章 第2幕（B班。companions-c13b.js）
import { FRIENDS_C13B } from './companions-c13b.js';
// 第4部 第2章 第3幕（B班。companions-c13c.js）
import { FRIENDS_C13C } from './companions-c13c.js';
// 第4部 第2章 第4幕（B班。companions-c13d.js）
import { FRIENDS_C13D } from './companions-c13d.js';
// 第4部 第3章 第1幕（B班。companions-c14a.js）
import { FRIENDS_C14A } from './companions-c14a.js';
import { FRIENDS_C14B } from './companions-c14b.js'; // 第2幕
import { FRIENDS_C14C } from './companions-c14c.js'; // 第3幕
import { FRIENDS_C14D } from './companions-c14d.js'; // 第4幕
import { FRIENDS_C15A } from './companions-c15a.js'; // 第5部 第1章 第1幕
import { FRIENDS_C15B } from './companions-c15b.js'; // 第2幕
import { FRIENDS_C15C } from './companions-c15c.js'; // 第3幕
import { FRIENDS_C15D } from './companions-c15d.js'; // 第4幕
import { FRIENDS_C16A } from './companions-c16a.js'; // 第2章 第1幕
import { FRIENDS_C16B, FRIENDS_C16C } from './companions-c16bc.js'; // 第2章 第2幕・第3幕
import { FRIENDS_C16D } from './companions-c16d.js'; // 第2章 第4幕
import { FRIENDS_C17A } from './companions-c17a.js'; // 第3章
import { FRIENDS_C17B } from './companions-c17b.js'; // 第3章
import { FRIENDS_C17C } from './companions-c17c.js'; // 第3章
import { FRIENDS_C17D } from './companions-c17d.js'; // 第3章
import { FRIENDS_C18A } from './companions-c18a.js'; // 第6部
import { FRIENDS_C18B } from './companions-c18b.js'; // 第6部
import { FRIENDS_C18C } from './companions-c18c.js'; // 第6部
import { FRIENDS_C18D } from './companions-c18d.js'; // 第6部
import { FRIENDS_C19A } from './companions-c19a.js'; // 第6部 第2章
import { FRIENDS_C19B } from './companions-c19b.js';
import { FRIENDS_BOSS, MATERIAL_RECIPES, FOUR_RECIPES } from './monsters-boss.js';
// 第43回 A: やせいの 魔物の ランク（めずらしさ）の 表（tools/gen-monster-ranks.mjs が 作る）
import { MONSTER_RANKS } from './monster-ranks.js';
// 第44回（ポケモン P1）: ポケモンの 魔物 19しゅ（配合と 進化。companions-pokemon.js）
import { FRIENDS_POKEMON, RECIPES_POKEMON, MATERIAL_RECIPES_POKEMON } from './companions-pokemon.js';
// 第45回（ドラクエふう D1）: ドラクエふうの 魔物 11しゅ（配合だけ。companions-dqm.js）
import { FRIENDS_DQM, RECIPES_DQM, MATERIAL_RECIPES_DQM } from './companions-dqm.js';
// 第50回 D3: 景品で しか 会えない 魔物（monsters-prize.js）
import { FRIENDS_PRIZE } from './monsters-prize.js';
// 第139回 M1: はじめの 仲間の 進化 12しゅ（monsters-evo.js）
import { FRIENDS_EVO, EVOLVE_EVO } from './monsters-evo.js';
// 第139回 M1: 配合だけで 会える 8しゅ（monsters-breed8.js）
import { FRIENDS_BREED8, RECIPES_BREED8 } from './monsters-breed8.js';
import { FRIENDS_NUSHI, MATERIAL_RECIPES_NUSHI, NUSHI } from './monsters-nushi.js';
// 第53回 A: 系統まぜ配合の 表（breed-mix.js）
import { MIX_TABLE, mixKey } from './breed-mix.js';
import { chapterOfId, CHAPTER_START } from '../screen-maps.js';

export const MONSTER_FRIENDS = {
  pururin: {
    rate: 1 / 10, names: ['ぷるる', 'ぷるお', 'ぷるみ', 'ぷるたろう'],
    growth: { hp: 0.9, mp: 0.85, str: 0.85, def: 0.9, agi: 1.0, mag: 0.9, heal: 1.1 },
    learn: [[1, 'm_tackle'], [3, 'hoimi'], [7, 'mera'], [11, 'sukara'], [15, 'behoimi'], [20, 'merami'], [26, 'behomara']],
    note: 'いやしの呪文を覚えるぷるぷるの仲間。',
  },
  tsunousagi: {
    rate: 1 / 12, names: ['ツノすけ', 'ピョンタ', 'うさみ', 'ツノまる'],
    growth: { hp: 0.9, mp: 0.5, str: 1.05, def: 0.8, agi: 1.35, mag: 0.5, heal: 0.6 },
    learn: [[1, 'm_horn'], [4, 'mikawashi'], [8, 'piorimu'], [12, 'kamaitachi'], [17, 'mawashigeri'], [22, 'issen']],
    note: 'とても素早い。真っ先に飛び込んでいく。',
  },
  kobushi: {
    rate: 1 / 12, names: ['コブシン', 'キノパン', 'こぶりん', 'ナグール'],
    growth: { hp: 1.05, mp: 0.6, str: 1.1, def: 1.0, agi: 0.8, mag: 0.5, heal: 0.8 },
    learn: [[1, 'seiken'], [3, 'm_sleep_powder'], [7, 'kiarii'], [11, 'bakuretsu'], [16, 'kiaitame'], [22, 'hyakuretsu']],
    note: 'こぶしの技が得意なキノコ。',
  },
  koumorin: {
    rate: 1 / 14, names: ['コウモン', 'バッティ', 'ぱたぱた', 'よるまる'],
    growth: { hp: 0.85, mp: 0.8, str: 0.95, def: 0.8, agi: 1.3, mag: 0.9, heal: 0.7 },
    learn: [[1, 'm_drain'], [4, 'manusa'], [8, 'm_gust'], [12, 'bagi'], [18, 'bagima']],
    note: '敵のHPを吸い取る。風の呪文も覚える。',
  },
  goblin: {
    rate: 1 / 16, names: ['ゴブたろう', 'ゴブリー', 'いたずらっこ', 'ゴブすけ'],
    growth: { hp: 1.05, mp: 0.6, str: 1.15, def: 1.0, agi: 0.95, mag: 0.6, heal: 0.6 },
    learn: [[1, 'm_rock_throw'], [4, 'chikaratame'], [8, 'm_boulder'], [13, 'medapani'], [18, 'm_stomp']],
    note: '力持ちのいたずら者。',
  },
  pururin_beth: {
    rate: 1 / 14, names: ['ベス', 'ほのか', 'あかぷる', 'ベスたろう'],
    growth: { hp: 0.95, mp: 1.2, str: 0.8, def: 0.9, agi: 1.0, mag: 1.25, heal: 1.0 },
    learn: [[1, 'mera'], [4, 'hoimi'], [8, 'gira'], [12, 'merami'], [17, 'begirama'], [23, 'merazoma']],
    note: '炎の呪文が得意な赤いぷるりん。',
  },
  frog: {
    rate: 1 / 16, names: ['ケロッタ', 'ゲコすけ', 'どくみ', 'ケロまる'],
    growth: { hp: 1.0, mp: 0.8, str: 1.0, def: 0.95, agi: 1.05, mag: 0.9, heal: 0.8 },
    learn: [[1, 'm_poison_lick'], [4, 'kiarii'], [8, 'hyado'], [12, 'm_poison_spray'], [17, 'hyadaruko']],
    note: '毒に強いカエル。氷の呪文も使う。',
  },
  nemuri: {
    rate: 1 / 16, names: ['スヤリン', 'ねむこ', 'まくらん', 'ふわり'],
    growth: { hp: 1.1, mp: 1.1, str: 0.85, def: 1.05, agi: 0.7, mag: 0.9, heal: 1.2 },
    learn: [[1, 'm_sweet_breath'], [4, 'hoimi'], [8, 'rariho'], [13, 'behoimi'], [18, 'kiariku'], [24, 'zao']],
    note: '敵をねむらせる。いやしの力も強い。',
  },
  wolf: {
    rate: 1 / 18, names: ['ガルル', 'シルバ', 'ウルフィ', 'はやて'],
    growth: { hp: 1.05, mp: 0.5, str: 1.2, def: 0.95, agi: 1.35, mag: 0.5, heal: 0.6 },
    learn: [[1, 'm_bite'], [5, 'm_warcry'], [9, 'kamaitachi'], [14, 'mouko'], [20, 'issen']],
    note: 'するどいキバのおおかみ。おたけびでみんなを奮い立たせる。',
  },
  lamp: {
    rate: 1 / 18, names: ['ランプル', 'ともしび', 'ほむら', 'ポッポ'],
    growth: { hp: 0.85, mp: 1.35, str: 0.7, def: 0.85, agi: 1.05, mag: 1.4, heal: 0.8 },
    learn: [[1, 'mera'], [4, 'gira'], [8, 'merami'], [12, 'begirama'], [18, 'merazoma'], [24, 'm_fire_breath']],
    note: '炎の精霊。攻撃呪文の威力が高い。',
  },
  hedoron: {
    rate: 1 / 18, names: ['ヘドロン', 'どろすけ', 'ぬまお', 'べとべと'],
    growth: { hp: 1.25, mp: 0.7, str: 1.0, def: 1.1, agi: 0.7, mag: 0.7, heal: 0.9 },
    learn: [[1, 'm_poison_spray'], [5, 'm_harden'], [9, 'hoimi'], [14, 'm_poison_lick'], [19, 'behoimi']],
    note: 'HPが多くしぶとい。毒をまき散らす。',
  },
  armor_crab: {
    rate: 1 / 20, names: ['カニタ', 'ガニー', 'はさみん', 'よろいまる'],
    growth: { hp: 1.15, mp: 0.5, str: 1.1, def: 1.45, agi: 0.75, mag: 0.5, heal: 0.6 },
    learn: [[1, 'm_pinch'], [4, 'm_harden'], [8, 'kabau'], [12, 'sukuruto'], [18, 'nioudachi']],
    note: '固いこうらで仲間を守る。',
  },
  ice_pururin: {
    rate: 1 / 18, names: ['ヒャドりん', 'ゆきみ', 'つららん', 'ひえぷる'],
    growth: { hp: 0.95, mp: 1.2, str: 0.8, def: 1.0, agi: 1.05, mag: 1.25, heal: 1.05 },
    learn: [[1, 'hyado'], [4, 'hoimi'], [9, 'hyadaruko'], [14, 'behoimi'], [19, 'sukuruto']],
    note: '氷の呪文が得意な冷たいぷるりん。',
  },
  crow: {
    rate: 1 / 20, names: ['カーすけ', 'クロウ', 'はばたき', 'くろまる'],
    growth: { hp: 0.95, mp: 0.8, str: 1.1, def: 0.85, agi: 1.35, mag: 0.9, heal: 0.6 },
    learn: [[1, 'm_peck'], [4, 'm_gust'], [8, 'bagi'], [13, 'piorimu'], [18, 'bagima']],
    note: '空からつつく素早いカラス。',
  },
  skeleton: {
    rate: 1 / 18, names: ['ホネゾウ', 'カラコロ', 'ボーン', 'しろほね'],
    growth: { hp: 1.1, mp: 0.6, str: 1.25, def: 1.1, agi: 0.9, mag: 0.5, heal: 0.5 },
    learn: [[1, 'm_swing'], [5, 'chikaratame'], [10, 'm_glare'], [15, 'mawashigeri'], [21, 'tamashii']],
    note: '剣の腕が立つがいこつ。攻撃力が高い。',
  },
  dark_bat: {
    rate: 1 / 16, names: ['ヤミー', 'くらやみ', 'ノクト', 'バット'],
    growth: { hp: 0.95, mp: 1.0, str: 1.05, def: 0.85, agi: 1.35, mag: 1.0, heal: 0.7 },
    learn: [[1, 'm_drain'], [4, 'manusa'], [9, 'm_dark_bolt'], [14, 'rukani'], [19, 'mahoton']],
    note: '暗闇の力を使うこうもり。',
  },
  rockman: {
    rate: 1 / 22, names: ['ゴロン', 'いわお', 'ガンさん', 'ロック'],
    growth: { hp: 1.4, mp: 0.4, str: 1.3, def: 1.4, agi: 0.6, mag: 0.4, heal: 0.5 },
    learn: [[1, 'm_boulder'], [4, 'm_harden'], [9, 'kabau'], [14, 'm_stomp'], [20, 'm_avalanche']],
    note: 'とても固くて力持ち。動きはおそい。',
  },
  shadow_mage: {
    rate: 1 / 32, names: ['カゲロウ', 'シャドー', 'よみ', 'ゆらぎ'],
    growth: { hp: 0.95, mp: 1.35, str: 0.8, def: 0.9, agi: 1.0, mag: 1.3, heal: 1.2 },
    learn: [[1, 'gira'], [3, 'hoimi'], [7, 'rukani'], [11, 'begirama'], [15, 'behoimi'], [20, 'zao'], [25, 'iora']],
    note: '闇から解き放たれた魔法使い。攻撃も回復もできる。',
  },
  kirakira: {
    rate: 1 / 40, names: ['キラリン', 'ぎんちゃん', 'ピカ', 'メタリン'],
    growth: { hp: 0.7, mp: 1.0, str: 0.9, def: 2.0, agi: 1.8, mag: 1.0, heal: 1.0 },
    learn: [[1, 'mera'], [3, 'hoimi'], [6, 'piorimu'], [10, 'merami'], [15, 'io'], [20, 'behoimi'], [25, 'iora']],
    resist: { sleep: 0.5, poison: 0.5, confuse: 0.5 },
    note: 'めったに仲間にならない銀色のぷるりん。とても固くて素早い！',
  },
};

// ───────────── モンスターの なかまの 装備（ドラクエ5 ふう）─────────────
// しゅぞくの けい（monsters.js の race）ごとに 装備できる 物。しゅぞくごとの ちがいは MONSTER_FRIENDS の gear で うわがき
//   weapons: 持てる 武器の 種類（items.js の cat）。[] は 武器を 持たない（からだで たたかう）
//   armor:   着られる よろいの 種類（items.js の armorType。cloth=服 heavy=重いよろい robe=ローブ gi=道着）
//   shield:  たてを 持てるか
//   head:    頭の 装備（false: なし / 'hat': ぼうし だけ / 'helm': かぶとも）
//   アクセサリーは だれでも
export const RACE_GEAR = {
  slime: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
  beast: { weapons: ['claw'], armor: ['cloth'], shield: false, head: 'hat' },
  plant: { weapons: ['whip', 'staff'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
  spirit: { weapons: ['staff', 'fan', 'boomerang'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
  undead: { weapons: ['sword', 'dagger', 'axe'], armor: ['cloth', 'heavy'], shield: true, head: 'helm' },
  material: { weapons: ['axe', 'claw'], armor: ['cloth', 'heavy'], shield: true, head: 'helm' },
  demon: { weapons: ['sword', 'axe', 'spear', 'dagger'], armor: ['cloth', 'heavy'], shield: true, head: 'helm' },
  dragon: { weapons: ['claw'], armor: ['cloth', 'heavy'], shield: false, head: 'helm' },
};
// 知らない しゅぞく（アクセサリー だけ）
const NO_GEAR = { weapons: [], armor: [], shield: false, head: false };

// しゅぞくごとの うわがき（ぜんぶ 書かなくても よい）。ファイルの さいごで MONSTER_FRIENDS の gear に 入れる
// （あたらしい しゅぞくは MONSTER_FRIENDS の gear に じかに 書いても よい: monsters-rare.js）
const GEAR = {
  // 呪文の とくいな ぷるりんは ローブも
  pururin_beth: { armor: ['cloth', 'robe'] },
  ice_pururin: { armor: ['cloth', 'robe'] },
  marine_slime: { armor: ['cloth', 'robe'] },
  fuwari: { armor: ['cloth', 'robe'] },
  // キングぷるりんは かんむりが あるので 頭は なし。大きな からだに 重いよろい
  king_pururin: { armor: ['cloth', 'heavy'], head: false },
  // こぶしで たたかう キノコ（こぶしの 技が つかえる ツメ だけ）
  kobushi: { weapons: ['claw'], armor: ['cloth', 'gi'] },
  // ゴブリンは 石の オノや ナイフ
  goblin: { weapons: ['axe', 'dagger', 'claw', 'boomerang'], armor: ['cloth', 'gi'], head: 'hat' },
  // かたい こうらの カニ: ハサミ（ツメ）と たて・重いよろい
  armor_crab: { armor: ['cloth', 'heavy'], shield: true, head: false },
  // まほうつかい
  shadow_mage: { weapons: ['staff', 'dagger'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },
  // ほしの もようの けもの: 道着も
  star_panther: { armor: ['cloth', 'gi'] },
  // 悪魔の騎士: 剣・オノ・やりと たて・かぶと・重いよろい
  demon_knight: { weapons: ['sword', 'axe', 'spear'] },
  // ヤドカリの 騎士: やりと ハサミ・たて・かぶと・重いよろい
  shell_knight: { weapons: ['spear', 'claw'], armor: ['cloth', 'heavy'], shield: true, head: 'helm' },
  // 海へびは 手が ないので 武器は もたない
  sea_serpent: { weapons: [] },
  // 海賊の ゆうれい: 船長の ぼうし
  ghost_pirate: { armor: ['cloth'], shield: false, head: 'hat' },
  // 嵐の兵: 剣と やり
  storm_soldier: { weapons: ['sword', 'spear'] },
};

// その しゅぞくが 装備できる 物（race: その しゅぞくの けい。data どうしの じゅんかんを さける ため MONSTERS は よまない）
// 知らない しゅぞく（MONSTER_FRIENDS に ない）は アクセサリー だけ
export function gearOf(species, race) {
  const f = MONSTER_FRIENDS[species];
  if (!f) return { ...NO_GEAR };
  return { ...(RACE_GEAR[race] || NO_GEAR), ...(f.gear || {}) };
}

// なかまに できる かず（酒場で まっている なかまも ふくむ）
//   第137回 T: 40 → 100（家族の ねがい「酒場も 40匹じゃ少ない」）。セーブの 形は かわらない（前の 版で 100ひきの セーブを 読んでも、ふやせない だけで 消えない）
export const ROSTER_MAX = 100;
// いっしょに ぼうけんできる なかまの かず（じぶんを のぞく）
export const COMPANION_SLOTS = 3;

// モンスターの なかまの 「からだの つよさ」（ぶきや よろいが なくても たたかえる。装備の ぶんは この 上に たす）
//   grow … 育ちの 倍率（stats.js の monsterGrowMult。第43回 A。なければ 1）
export function monsterNatural(level, grow = 1) {
  const L = level - 1;
  return { atk: (4 + 1.4 * L) * grow, dfn: (4 + 1.5 * L) * grow, mag: (1.5 + 1.0 * L) * grow, heal: (1.5 + 1.0 * L) * grow };
}

// ───────────── はいごうで うまれる まもの ─────────────
// breedOnly: やせいには いない（たおしても なかまに ならない。はいごう だけ）
Object.assign(MONSTER_FRIENDS, {
  king_pururin: {
    rate: 0, breedOnly: true, names: ['キングぷるる', 'おうさま', 'ぷるキング', 'だいおう'],
    growth: { hp: 1.3, mp: 1.1, str: 1.1, def: 1.15, agi: 0.9, mag: 1.1, heal: 1.2 },
    learn: [[1, 'm_tackle'], [4, 'behoimi'], [8, 'm_king_press'], [12, 'io'], [16, 'behomara'], [22, 'iora']],
    note: 'ぷるりんたちの王様。体が大きくHPがとても多い。',
  },
  fuwari: {
    rate: 0, breedOnly: true, names: ['ふわり', 'クラゲっち', 'ぷかぷか', 'ほいみん'],
    growth: { hp: 0.95, mp: 1.3, str: 0.8, def: 0.95, agi: 1.2, mag: 1.0, heal: 1.45 },
    learn: [[1, 'hoimi'], [3, 'kiarii'], [6, 'behoimi'], [10, 'kiariku'], [14, 'zao'], [18, 'behomara'], [24, 'sg_behoma']],
    note: '回復が得意なふわふわの仲間。',
  },
  chibi_dragon: {
    rate: 0, breedOnly: true, names: ['ドラコ', 'ちびドラ', 'リュウタ', 'ほむら'],
    growth: { hp: 1.2, mp: 0.8, str: 1.25, def: 1.1, agi: 1.05, mag: 0.9, heal: 0.7 },
    learn: [[1, 'm_bite'], [4, 'm_fire_breath'], [8, 'm_dragon_claw'], [12, 'm_warcry'], [16, 'm_blaze'], [22, 'dk_ikari']],
    note: '炎をはく小さなドラゴン。育つととても強くなる。',
  },
  golem: {
    rate: 0, breedOnly: true, names: ['ゴーレム', 'ガンセキ', 'いわまる', 'ストーン'],
    growth: { hp: 1.5, mp: 0.4, str: 1.3, def: 1.55, agi: 0.55, mag: 0.4, heal: 0.5 },
    learn: [[1, 'm_boulder'], [4, 'm_harden'], [8, 'kabau'], [12, 'm_stomp'], [16, 'gd_wall'], [22, 'm_avalanche']],
    note: '岩のきょじん。とても固くて力持ち。',
  },
  star_panther: {
    rate: 0, breedOnly: true, names: ['ほしまる', 'パンサー', 'きらり', 'シリウス'],
    growth: { hp: 1.1, mp: 0.6, str: 1.3, def: 1.0, agi: 1.55, mag: 0.6, heal: 0.6 },
    learn: [[1, 'm_pounce'], [4, 'piorimu'], [8, 'kamaitachi'], [12, 'm_dragon_claw'], [16, 'mouko'], [22, 'gh_shinsoku']],
    note: '背中に星の模様がある速いけもの。',
  },
  demon_knight: {
    rate: 0, breedOnly: true, names: ['デモンナイト', 'くろきし', 'ゼクス', 'ヤミまる'],
    growth: { hp: 1.15, mp: 0.8, str: 1.35, def: 1.2, agi: 1.0, mag: 0.9, heal: 0.5 },
    learn: [[1, 'm_darkslash'], [4, 'chikaratame'], [8, 'm_glare'], [12, 'ms_soul'], [16, 'tamashii'], [24, 'sm_jigo']],
    note: '闇のよろいをまとった騎士。剣の腕が立つ。',
  },
  chibi_treant: {
    rate: 0, breedOnly: true, names: ['もりっこ', 'きのめ', 'トレン', 'みどり'],
    growth: { hp: 1.3, mp: 1.0, str: 0.95, def: 1.2, agi: 0.6, mag: 0.8, heal: 1.35 },
    learn: [[1, 'm_root_heal'], [4, 'hoimi'], [8, 'm_branch_whip'], [12, 'behoimi'], [16, 'm_pollen'], [22, 'behomara']],
    note: '森の主の子ども。体をいやす力がある。',
  },
});

// ───────────── はいごう（ドラゴンクエストモンスターズ ふう） ─────────────
// レベル10いじょうの なかま 2ひきから あたらしい なかまが うまれる（おやは いなくなる）
// ・うまれた こは レベル1から。おやの つよさの 1/4ずつを うけつぎ、おやの わざを 4つまで おぼえられる
// ・「＋」（プラス）が つき、そだつと ふつうより つよくなる・レベルの 上限も 上がる
// ・うまれる こは 両方の おやで きまり、候補が 2つ いじょうなら えらべる。下の breedCandidates・breedOutcome
// 第2章の なかま
Object.assign(MONSTER_FRIENDS, FRIENDS_CH2);
// めずらしい 強い 魔物（ぷるりん騎士・ヴァルドラゴン など。gear も そこに ある）
Object.assign(MONSTER_FRIENDS, FRIENDS_RARE);
// 第3章の なかま
Object.assign(MONSTER_FRIENDS, FRIENDS_CH3);
// あたらしい 仲間モンスター（monsters-r23.js。gear も そこに ある）
Object.assign(MONSTER_FRIENDS, FRIENDS_R23);
// 第4章・夜の 魔物（2026年10月 見なおし。前は 仲間に ならなかった）
Object.assign(MONSTER_FRIENDS, FRIENDS_CH4);
// 第5章 Step 2「星の塔」の 魔物（companions-ch5.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_CH5);
// 第5章 Step 3・4 の 魔物（companions-kumoi.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_KUMOI);
// 第5章 Step 5 の 魔物（companions-hoshiyomi.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_HOSHIYOMI);
// 第5章 Step 6・7 の 魔物（companions-earth.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_EARTH);
// 第5章 Step 8 の 影の城の 魔物（companions-phantom.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_PHANTOM);
// 第2部 第6章 Step 1・2 の 魔物（companions-past.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_PAST);
// 第2部 第6章 Step 3・4 の 魔物（companions-road.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_ROAD);
// 第2部 第6章 Step 5 の 魔物（companions-tokei.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_TOKEI);
// 第2部 第6章 Step 6 の 魔物（companions-tokei6.js。系統配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_TOKEI6);
// 第2部 第7章 第1幕 の 手下の 魔物（companions-c7.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C7);
// 第2部 第7章 第2幕 の 手下の 魔物（companions-c7s.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C7S);
// 第2部 第7章 第3幕 の 手下の 魔物（companions-c7i.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C7I);
// 第2部 第8章 第1幕 の 手下の 魔物（companions-c8a.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C8A);
// 第2部 第8章 第2幕 の 手下の 魔物（companions-c8b.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C8B);
// 第2部 第8章 第3幕 の 手下の 魔物（companions-c8c.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C8C);
// 第2部 第8章 第4幕 の 手下の 魔物（companions-c8r.js。系統配合・系統まぜ配合の 子にも なる）
Object.assign(MONSTER_FRIENDS, FRIENDS_C8R);
// 第3部 第1章 第1幕 の 魔物（companions-c9a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C9A);
// 第3部 第1章 第2幕 の 魔物（companions-c9b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C9B);
// 第3部 第1章 第3幕 の 魔物（companions-c9c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C9C);
// 第3部 第1章 第4幕 の 魔物（companions-c9d.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C9D);
// 第3部 第2章 第1幕 の 魔物（companions-c10a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C10A);
// 第3部 第2章 第2幕 の 魔物（companions-c10b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C10B);
// 第3部 第2章 第3幕 の 魔物（companions-c10c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C10C);
// 第3部 第3章 第1幕 の 魔物（companions-c11a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C11A);
// 第3部 第3章 第2幕 の 魔物（companions-c11b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C11B);
// 第3部 第3章 第3幕 の 魔物（companions-c11c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C11C);
// 第3部 第3章 第4幕 の 魔物（companions-c11d.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C11D);
// 第4部 第1章 第1幕 の 魔物（companions-c12a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C12A);
// 第4部 第1章 第2幕 の 魔物（companions-c12b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C12B);
// 第4部 第1章 第3幕 の 魔物（companions-c12c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C12C);
// 第4部 第1章 第4幕 の 魔物（companions-c12d.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C12D);
// 第4部 第2章 第1幕 の 魔物（companions-c13a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C13A);
// 第4部 第2章 第2幕 の 魔物（companions-c13b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C13B);
// 第4部 第2章 第3幕 の 魔物（companions-c13c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C13C);
// 第4部 第2章 第4幕 の 魔物（companions-c13d.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C13D);
// 第4部 第3章 第1幕 の 魔物（companions-c14a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C14A);
Object.assign(MONSTER_FRIENDS, FRIENDS_C14B); // 第2幕（companions-c14b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C14C); // 第3幕（companions-c14c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C14D); // 第4幕（companions-c14d.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C15A); // 第5部 第1章 第1幕（companions-c15a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C15B); // 第2幕（companions-c15b.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C15C); // 第3幕（companions-c15c.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C15D); // 第4幕（companions-c15d.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C16A); // 第2章 第1幕（companions-c16a.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_C16B, FRIENDS_C16C); // 第2章 第2幕・第3幕
Object.assign(MONSTER_FRIENDS, FRIENDS_C16D); // 第2章 第4幕
Object.assign(MONSTER_FRIENDS, FRIENDS_C17A); // 第3章
Object.assign(MONSTER_FRIENDS, FRIENDS_C17B); // 第3章
Object.assign(MONSTER_FRIENDS, FRIENDS_C17C); // 第3章
Object.assign(MONSTER_FRIENDS, FRIENDS_C17D); // 第3章
Object.assign(MONSTER_FRIENDS, FRIENDS_C18A); // 第6部
Object.assign(MONSTER_FRIENDS, FRIENDS_C18B); // 第6部
Object.assign(MONSTER_FRIENDS, FRIENDS_C18C); // 第6部
Object.assign(MONSTER_FRIENDS, FRIENDS_C18D); // 第6部
Object.assign(MONSTER_FRIENDS, FRIENDS_C19A, FRIENDS_C19B); // 第6部 第2章
// ボス級（ランク SS）の 仲間。配合でしか 生まれない（monsters-boss.js。第35回）
Object.assign(MONSTER_FRIENDS, FRIENDS_BOSS);
// 第44回（ポケモン P1）: ポケモンの 魔物。配合と 進化でしか 会えない（companions-pokemon.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_POKEMON);
// 第45回（ドラクエふう D1）: ドラクエふうの 魔物。配合でしか 会えない（companions-dqm.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_DQM);
// 第50回 D3: 景品の よびぶえで 仲間に なる 魔物（monsters-prize.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_PRIZE);
// 第139回 M1: はじめの 仲間の 進化 12しゅ（Lv50・Lv100。monsters-evo.js）。もとの 6ぴきには evolve だけ 足す
Object.assign(MONSTER_FRIENDS, FRIENDS_EVO);
// 第139回 M1: 配合だけで 会える 8しゅ（monsters-breed8.js）
Object.assign(MONSTER_FRIENDS, FRIENDS_BREED8);
Object.assign(MONSTER_FRIENDS, FRIENDS_NUSHI);
for (const [sp, ev] of Object.entries(EVOLVE_EVO)) MONSTER_FRIENDS[sp].evolve = ev;
// しゅぞくごとの 装備の うわがき（上の GEAR）
for (const [sp, g] of Object.entries(GEAR)) if (MONSTER_FRIENDS[sp]) MONSTER_FRIENDS[sp].gear = { ...g, ...(MONSTER_FRIENDS[sp].gear || {}) };

// 図鑑の「仲間になりやすさ」: rate（1回の 戦いで 仲間に なりたがる かくりつ）を 4つに わける。
// （はじめての 魔物の 仲間・魔物使いや モンスターマスターが いる ときは、ここより なりやすい。world/party.js の rollBefriend）
export const JOIN_TIERS = [
  { min: 1 / 12, level: 4, text: '仲間になりやすい' },
  { min: 1 / 18, level: 3, text: '時々仲間になる' },
  { min: 1 / 28, level: 2, text: 'なかなか仲間にならない' },
  { min: 0, level: 1, text: '滅多に仲間にならない' },
];

// その 魔物の 仲間に なりやすさ（仲間に ならない・配合でしか 生まれない ときは null）
export function joinTier(species) {
  const f = MONSTER_FRIENDS[species];
  if (!f || f.breedOnly || !(f.rate > 0)) return null;
  return JOIN_TIERS.find((t) => f.rate >= t.min - 1e-9);
}

export const BREED_MIN_LEVEL = 10;
// 受けつげる 技: 親 1ぴきあたり 4つ・あわせて 8つ（第43回 B。前は 両方の 親で 4つ）
export const BREED_INHERIT_MAX = 4;
export const BREED_INHERIT_TOTAL = 8;

export const RACE_NAMES = {
  slime: 'スライム系', beast: 'けもの系', plant: '植物系', spirit: '精霊系', demon: '悪魔系',
  undead: 'ゾンビ系', material: '物質系', dragon: 'ドラゴン系', human: '人間',
};


// ───────────── 配合の きまり（ドラゴンクエストモンスターズ ふう。第35回で 作りなおし） ─────────────
// 家族の ねがい「強くしたいだけなのに、配合で 弱く なる」「親を えらぶ 順番で 子が かわるのは ややこしい」から:
// ・ランク（F→E→D→C→B→A→S→SS→★）。子の ランクは 高いほうの 親と 同じか 1つ上（下がらない）
// ・子の 候補は 両方の 親で きまる（どちらを 1ぴきめに しても 同じ 子・同じ 候補・同じ ならび）。候補が 2つ いじょうなら 自分で えらぶ
//   （前の「図鑑に ない 魔物を 先に」は やめた。見たことが ない 子には 目じるし）
//   第53回 B: 同じ しゅるい・同じ ランクの 中でだけ、図鑑で まだ 見ていない 子を 先に（おすすめが いつも 同じ 子に ならない ように）
// ・能力の 受けつぎ（両親の 今の 能力の 1/4ずつ）と 生まれる 前の めやすは shared/breed-calc.js
// 配合の しゅるい（kind）:
//   'four'     4体配合 … 両親と 祖父母が みんな その しゅぞく（monsters-boss.js の FOUR_RECIPES）
//   'material' 素材配合 … ボスの 品 ＋ S ランク 2ひき（MATERIAL_RECIPES。品が ふくろに ある とき だけ。配合すると なくなる）
//   （'rank' ランク配合〈S どうし → SS〉は 第43回 A で やめた）
//   'special'  特定配合 … しゅぞくID が 入った 組み合わせ（BREED_RECIPES）
//   'recipe'   系統どうしの 組み合わせ（例: スライム系 ＋ スライム系 → キングぷるりん）
//   'same'     新生配合 … 同じ しゅぞく 2ひき → 同じ しゅぞく（＋が 大きく 上がる。弱く ならない 道）
//   'parent'   ランクの 高いほうの 親と 同じ しゅぞく
//   'family'   系統配合 … 両方の 親の 系統の 魔物のうち、ランクが 高いほうの 親と 同じ（親を 育てると 1つ上も）
//   'mix'      系統まぜ配合（第53回 A）… ちがう 系統の 親 どうし。2つの 系統の「まぜの 子」（breed-mix.js）。ランクは family と 同じ
//   第53回 C: mix・family は 1つ下の ランクも 候補に 入る（えらべる だけ。low）
export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', '★'];
const RANK_S = 6;
// 第43回 A: ランクは「めずらしさ」で きめる（前は 出てくる 場所の 強さ〈しゅぞくの lv〉で、第5章の 魔物が ほとんど S だった）
//   1. MONSTER_FRIENDS の rank（ボス級 SS・★・手で きめた 物）
//   2. やせいの 魔物: data/monster-ranks.js の 表（出やすさ ＋ 仲間に なりにくさ）
//   3. 配合だけの 魔物: 親の きまり（きまった 組み合わせ〈特定配合〉の 子は、親の 高いほうより 1つ上。A まで）
//   4. さいごの 予備: 前の きめかた（しゅぞくの lv が この 数 いか → F, E, D, C, B, A。それより 上は S）
//      系統どうしの 組み合わせ・系統配合だけで 生まれる 子も これ（A まで）
const RANK_LV = [4, 9, 15, 22, 30, 38];
const RANK_A = 5;
const breedRankMemo = new Map();
function lvRank(sp, MONSTERS) {
  const lv = MONSTERS[sp]?.lv || 1;
  const i = RANK_LV.findIndex((x) => lv <= x);
  return i < 0 ? RANK_S : i;
}
// 配合だけの 魔物の ランク（特定配合の 親〈しゅぞくID〉の 高いほう ＋1。A まで。じゅんかんは 予備の きめかた）
function breedOnlyRank(sp, MONSTERS, seen) {
  if (breedRankMemo.has(sp)) return breedRankMemo.get(sp);
  if (seen.has(sp)) return Math.min(RANK_A, lvRank(sp, MONSTERS));
  seen.add(sp);
  let best = null;
  for (const r of BREED_RECIPES) {
    if (r.child !== sp) continue;
    const ids = [r.a, r.b].filter((x) => typeof x === 'string');
    if (!ids.length) continue;
    const hi = Math.max(...ids.map((x) => rankIdxOf(x, MONSTERS, seen)));
    // 第69回: S の 親からでも A に 下がらない ように、上は S まで（前は A まで。S どうし → A に なっていた）
    const v = Math.min(RANK_S, hi + 1);
    best = best === null ? v : Math.min(best, v);
  }
  const out = best ?? Math.min(RANK_A, lvRank(sp, MONSTERS));
  seen.delete(sp);
  breedRankMemo.set(sp, out);
  return out;
}
// きまった 組み合わせ（しゅぞくID）の 親の 高いほうの ランク（組み合わせが いくつか あれば いちばん 低い 物。ない ときは -1）
function recipeParentRank(sp, MONSTERS, seen) {
  if (seen.has(sp)) return -1;
  seen.add(sp);
  let best = null;
  for (const r of BREED_RECIPES) {
    if (r.child !== sp) continue;
    const ids = [r.a, r.b].filter((x) => typeof x === 'string');
    if (!ids.length) continue;
    const hi = Math.max(...ids.map((x) => rankIdxOf(x, MONSTERS, seen)));
    best = best === null ? hi : Math.min(best, hi);
  }
  seen.delete(sp);
  return Math.min(RANK_S, best ?? -1);
}
function rankIdxOf(sp, MONSTERS, seen) {
  const r = MONSTER_FRIENDS[sp]?.rank || MONSTER_RANKS[sp];
  // 第69回: 配合だけの 魔物で 手で きめた ランクが S より 下なら、きまった 組み合わせの 親の 高いほうより 下がらない
  if (r && RANKS.includes(r) && MONSTER_FRIENDS[sp]?.breedOnly && RANKS.indexOf(r) < RANK_S) return Math.max(RANKS.indexOf(r), recipeParentRank(sp, MONSTERS, seen));
  if (r && RANKS.includes(r)) return RANKS.indexOf(r);
  if (MONSTER_FRIENDS[sp]?.breedOnly) return breedOnlyRank(sp, MONSTERS, seen);
  return lvRank(sp, MONSTERS);
}
export function rankIdx(sp, MONSTERS) {
  return rankIdxOf(sp, MONSTERS, new Set());
}
export const rankOf = (sp, MONSTERS) => RANKS[rankIdx(sp, MONSTERS)];

// レベルの 上限: ランク F で Lv70、ランクが 1つ上がるごとに +10（S で 130・SS で 140）、＋1 ごとに +1。max（stats.js の MAX_LEVEL。第40回から 150・第111回 L班から 180）は こえない
// 第35回より 前から いる 仲間（ranked が ない）は 今までどおり max まで（下がらない ように）
// 第43回 A: 50＋5 → 70＋10。ランクが かわって 上限が 今の レベルより 下に なっても、今の レベルは 下げない（それより 上には 上がらない）
export const LV_CAP_BASE = 70;
export const LV_CAP_RANK = 10;
// 第111回 L班: max を わたさない 時（酒場の 画面 など）も stats.js の MAX_LEVEL（180）。stats.js は この ファイルを 読むので、ここでは 数で 書く（test/level-cap-r111.test.js で 同じかを 見る）
export function monsterLevelCap(ch, MONSTERS, max = 180) {
  if (!ch?.species || !ch.ranked) return max;
  const cap = Math.max(1, Math.min(max, LV_CAP_BASE + LV_CAP_RANK * rankIdx(ch.species, MONSTERS) + Math.floor(ch.plus || 0)));
  return Math.max(cap, Math.min(max, Number.isFinite(ch.level) ? ch.level : 0));
}

// 特定配合（しゅぞくID が 入った 組み合わせ）・系統どうしの 組み合わせ
// a・b: しゅぞくID か { race, flying, minRank } の じょうけん（どちらが 1ぴきめでも よい）
// 第35回: 第4章・第5章の 強い 魔物も 配合で 生まれる ように（親は 1つ下の ランクから）
const RECIPES_R35 = [
  { a: 'thunder_dragon', b: 'thunder_puff', child: 'cloud_wyvern' },
  { a: 'aurora_spirit', b: 'water_spirit', child: 'star_jelly' },
  { a: 'archmage', b: 'trick_mirror', child: 'gazer_eye' },
  { a: 'water_dragon', b: 'comet_bird', child: 'sky_serpent' },
  { a: 'mole_miner', b: 'sandstone_golem', child: 'rock_mole' },
  { a: 'mummy_soldier', b: 'castle_armor', child: 'haniwa_soldier' },
  { a: 'lamp', b: 'archmage', child: 'lamp_genie' },
];
export const BREED_RECIPES = [
  { a: 'wolf', b: 'kirakira', child: 'star_panther' },
  { a: 'rockman', b: 'armor_crab', child: 'golem' },
  // めずらしい 強い 魔物（monsters-rare.js）
  { a: 'chibi_dragon', b: { race: 'dragon' }, child: 'great_dragon' },
  { a: 'demon_knight', b: { race: 'dragon' }, child: 'axe_rider' },
  { a: 'star_panther', b: 'thunder_imp', child: 'ikazuchi_tiger' },
  { a: { race: 'slime' }, b: 'skeleton', child: 'pururin_knight' },
  { a: { race: 'material' }, b: 'skeleton', child: 'clockwork_knight' },
  { a: { race: 'material' }, b: { race: 'material' }, child: 'golem' },
  { a: 'pururin', b: { flying: true }, child: 'fuwari' },
  { a: { race: 'beast', flying: false }, b: 'lamp', child: 'chibi_dragon' },
  { a: { race: 'undead' }, b: { race: 'demon' }, child: 'demon_knight' },
  { a: { race: 'slime' }, b: { race: 'slime' }, child: 'king_pururin' },
  { a: { race: 'plant' }, b: { race: 'plant' }, child: 'chibi_treant' },
  // 第44回（ポケモン P1。companions-pokemon.js）。RECIPES_R35 は さいごの 7つの まま（test/breed-r35.test.js）
  ...RECIPES_POKEMON,
  // 第45回（ドラクエふう D1。companions-dqm.js）。minLv … どちらの 親も その レベル いじょう（S の 特定配合）
  ...RECIPES_DQM,
  // あたらしい 仲間モンスター（monsters-r23.js）
  ...RECIPES_R23,
  // 第139回 M1: 配合だけで 会える 8しゅ（どちらの 親も Lv50 いじょう。monsters-breed8.js）
  ...RECIPES_BREED8,
  ...RECIPES_R35,
];
// 第44回: ミュウ（進化した ポケモン 2ひき ＋ ふしぎないでんし）
MATERIAL_RECIPES.push(...MATERIAL_RECIPES_POKEMON);
// 第45回: こよみのせいれい（せいれい系 2ひき ＋ 四季のこよみ）・竜王のまご（ドラゴン系 2ひき ＋ 竜王のしるし）
MATERIAL_RECIPES.push(...MATERIAL_RECIPES_DQM);
MATERIAL_RECIPES.push(...MATERIAL_RECIPES_NUSHI);
export { MATERIAL_RECIPES, FOUR_RECIPES };

function specMatch(spec, sp, MONSTERS) {
  if (typeof spec === 'string') return spec === sp;
  const m = MONSTERS[sp];
  if (!m) return false;
  if (spec.race && m.race !== spec.race) return false;
  if (spec.flying !== undefined && !!m.flying !== spec.flying) return false;
  if (spec.minRank !== undefined && rankIdx(sp, MONSTERS) < spec.minRank) return false;
  // 第44回: { any: [しゅぞくID…] } … その どれか（かみなりの魔物・ほのおの魔物 など。companions-pokemon.js）
  if (Array.isArray(spec.any) && !spec.any.includes(sp)) return false;
  return true;
}

// 特定配合（しゅぞくID が 入った 組み合わせ）か
const isSpecialRecipe = (r) => typeof r.a === 'string' || typeof r.b === 'string';
const recipeMatch = (r, spA, spB, MONSTERS) =>
  (specMatch(r.a, spA, MONSTERS) && specMatch(r.b, spB, MONSTERS)) || (specMatch(r.a, spB, MONSTERS) && specMatch(r.b, spA, MONSTERS));

// その 系統で 系統配合から 生まれる ことが ある 魔物（仲間に なる 魔物。ボス・メタル・きまった 組み合わせ だけの 魔物は のぞく）
export function familyPool(race, MONSTERS) {
  return Object.keys(MONSTER_FRIENDS).filter((sp) => {
    const m = MONSTERS[sp];
    return m && m.race === race && !m.boss && !m.metal && !MONSTER_FRIENDS[sp].recipeOnly && !MONSTER_FRIENDS[sp].noFamily;
  });
}

// 第53回 A: 系統まぜ配合の 子（2つの 系統の どちらかの 魔物。breed-mix.js の 表 ＋ MONSTER_FRIENDS の mix）
//   ボス・メタル・SS・きまった 組み合わせ だけの 魔物・進化の すがたは 入れない
const mixMemo = new Map();
export function mixPool(raceA, raceB, MONSTERS) {
  if (!raceA || !raceB || raceA === raceB) return [];
  const key = mixKey(raceA, raceB);
  if (mixMemo.has(key)) return mixMemo.get(key);
  const ids = new Set(MIX_TABLE[key] || []);
  for (const [sp, f] of Object.entries(MONSTER_FRIENDS)) {
    const r = MONSTERS[sp]?.race;
    if (Array.isArray(f.mix) && (r === raceA || r === raceB) && f.mix.includes(r === raceA ? raceB : raceA)) ids.add(sp);
  }
  const out = [...ids].filter((sp) => {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp];
    return m && f && (m.race === raceA || m.race === raceB) && !m.boss && !m.metal && !f.recipeOnly && !EVOLVE_FROM[sp] && rankIdx(sp, MONSTERS) <= RANK_S;
  });
  mixMemo.set(key, out);
  return out;
}
// その 魔物が まぜの 子に なる 相手の 系統（図鑑の ヒント）
export function mixRacesOf(sp, MONSTERS) {
  const own = MONSTERS[sp]?.race;
  return Object.keys(RACE_NAMES).filter((r) => r !== 'human' && r !== own && mixPool(own, r, MONSTERS).includes(sp));
}

// ボス級（ランク SS）の 仲間（monsters-boss.js）
export function bossClassList(MONSTERS) {
  return Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTER_FRIENDS[sp].rank === 'SS' && MONSTERS[sp]);
}

const lvOf = (x) => (Number.isFinite(x?.level) ? x.level : BREED_MIN_LEVEL);
const plusOf = (x) => Math.max(0, Math.floor(x?.plus || 0));
// 1つ上の ランクの 子も 候補に 入る（親を 育てると）: 両親の レベルの 合計 ＋ ＋の 合計の 半分 が この 数 いじょう
//   F どうし Lv10＋Lv10 → E も。ランクが 1つ上がるごとに 8 ふえる
//   第43回 A: B から 上は きびしく（B→A 80・A→S 100。前は 60・68）
export const rankUpNeed = (hi) => (hi >= 4 ? 80 + 20 * (hi - 4) : 20 + 8 * hi);
export const rankUpOk = (a, b, hi) => lvOf(a) + lvOf(b) + Math.floor((plusOf(a) + plusOf(b)) / 2) >= rankUpNeed(hi);
// ランク配合（S × S → SS）の 親の レベル。第43回 A で ランク配合は やめた（SS は 素材配合と 4体配合だけ）。前の テスト・画面の ために 数は のこす
export const RANK_BREED_LV = 30;

// ふくろに その 品が あるか（装備して いる 物は 数えない。c が ない ときは ない もの と する）
//   第44回: 大事な物（ふしぎないでんし）も 見る（c.keyItems）
const hasItem = (c, id) => (Array.isArray(c?.items) && c.items.some((e) => e && e.id === id && e.n > 0))
  || (Array.isArray(c?.keyItems) && c.keyItems.includes(id));
// 第45回: レシピの レベルの じょうけん（minLv。どちらの 親も その レベル いじょう）
const recipeLvOk = (r, a, b) => !r.minLv || (lvOf(a) >= r.minLv && lvOf(b) >= r.minLv);
// その 親が 4体配合の 親に なれるか（両親が みんな sp）
const fourOk = (x, sp) => x.species === sp && Array.isArray(x.lineage?.p) && x.lineage.p.length === 2 && x.lineage.p.every((p) => p === sp);

// ならびの じゅん: きまった 組み合わせ → 新生配合 → そのほか（ランクの 高い じゅん → 図鑑で 見ていない じゅん → まぜの 子 → 強い じゅん → ID）。親より ランクの 低い 子は さいご
//   まぜの 子（mix）は 同じ ランクの 系統配合より 先。ランクの 高い 子を 下げる ことは ない
const KIND_PRI = { four: 0, material: 0, special: 1, recipe: 1, same: 2, mix: 3, parent: 3, family: 3 };
export const SPECIAL_KINDS = ['four', 'material', 'special', 'recipe'];

// まぜの 子の ならびの 数（親の 組み合わせ ＋ 子の しゅぞくID から きまる）
function mixOrd(pairKey, sp) {
  let h = 0x811c9dc5;
  for (const ch of `${pairKey}>${sp}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

// 第5部の 魔物（region 8 から）の 子は、その 人が その 章に 入ってから（まだの 人の 候補・おすすめは 前と 同じ まま）
//   c が ない 時（図鑑の ヒント・道具）は 全部。親と 同じ しゅぞくの 子は いつでも
const NEW_REGION = 8;
export const newLandKid = (sp, MONSTERS, c) => (MONSTERS[sp]?.region || 0) >= NEW_REGION && !!c && typeof c !== 'function' && !c.flags?.[CHAPTER_START[chapterOfId(sp)] || CHAPTER_START[15]];

// 生まれる 子の 候補（a・b は { species, level, plus, lineage }。c … 品を もつ キャラ）
//   list: しゅぞくID の ならび（いちばん 上が おすすめ）/ items: { sp, kind, rank, item? } / hi: 高いほうの 親の ランク / up: 1つ上の ランクも 入るか
//   どちらを 1ぴきめに しても 同じ（両方の 親の 系統・組み合わせは どちら向きでも・さいごに ならびなおす）
//   memo … breedCandMemo()（たくさんの 組を つづけて 見る 時。ランク・系統の 子の 一覧を 覚えて おく。けっかは 同じ。第135回 F4班）
//   第137回 T: memo は 1人の キャラ（c）の 1回の さがし表だけで 使う（持って いる 品の 素材配合も 覚えて おく）。
//     memo の ある 時は ならびかえを しない（さがし表は 自分で ならべる。list・items の 中みと kind は 同じで、じゅんだけ ちがう）
export const breedCandMemo = () => ({ rank: new Map(), family: new Map(), mats: null });
export function breedCandidates(a, b, MONSTERS, c = null, memo = null) {
  const spA = a.species, spB = b.species;
  const keep = (map, key, make) => {
    if (!map) return make();
    let v = map.get(key);
    if (v === undefined) map.set(key, (v = make()));
    return v;
  };
  const rankOfSp = (sp) => keep(memo?.rank, sp, () => rankIdx(sp, MONSTERS));
  const ra = rankOfSp(spA), rb = rankOfSp(spB);
  const hi = Math.max(ra, rb);
  const up = rankUpOk(a, b, hi);
  const found = new Map();
  const add = (sp, kind, extra = {}) => {
    if (!MONSTERS[sp] || !MONSTER_FRIENDS[sp] || found.has(sp)) return;
    if (sp !== spA && sp !== spB && newLandKid(sp, MONSTERS, c)) return;
    found.set(sp, { sp, kind, rank: rankOfSp(sp), ...extra });
  };
  for (const r of FOUR_RECIPES) if (fourOk(a, r.all) && fourOk(b, r.all)) add(r.child, 'four');
  const mats = memo ? (memo.mats ||= MATERIAL_RECIPES.filter((r) => hasItem(c, r.item))) : MATERIAL_RECIPES;
  for (const r of mats) if ((memo || hasItem(c, r.item)) && recipeMatch(r, spA, spB, MONSTERS)) add(r.child, 'material', { item: r.item });
  // 第43回 A: ランク配合（S どうし → SS）は やめた。SS は 素材配合（ボスの 品 ＋ 2ひき）と 4体配合だけ
  // 第45回: minLv（S の 特定配合）… どちらの 親も その レベル いじょう
  // 第69回: しゅぞくID が 2つの 組み合わせ（くわしい 方）を、系統で 書いた 組み合わせより 先に（ids）
  for (const r of BREED_RECIPES) if (isSpecialRecipe(r) && recipeMatch(r, spA, spB, MONSTERS) && recipeLvOk(r, a, b)) add(r.child, 'special', { ids: [r.a, r.b].filter((x) => typeof x === 'string').length });
  for (const r of BREED_RECIPES) if (!isSpecialRecipe(r) && recipeMatch(r, spA, spB, MONSTERS)) add(r.child, 'recipe');
  if (spA === spB) add(spA, 'same');
  // 第53回 C: 1つ下の ランクも えらべる（おすすめには ならない。ならびの さいご）
  const ranks = [...(hi > 0 ? [hi - 1] : []), hi, ...(up ? [hi + 1] : [])];
  const raceA = MONSTERS[spA]?.race, raceB = MONSTERS[spB]?.race;
  // 第53回 A: 系統まぜ配合（ちがう 系統の 親 どうし）
  for (const sp of mixPool(raceA, raceB, MONSTERS)) if (ranks.includes(rankOfSp(sp))) add(sp, 'mix');
  for (const race of new Set([raceA, raceB])) {
    if (!race) continue;
    if (memo) {
      // ランクごとに 分けて 覚える（ちがう ランクの 魔物を 1ぴきずつ 見ない）
      const byRank = keep(memo.family, race, () => {
        const m = new Map();
        for (const sp of familyPool(race, MONSTERS)) keep(m, rankOfSp(sp), () => []).push(sp);
        return m;
      });
      for (const r of ranks) for (const sp of byRank.get(r) || []) add(sp, 'family');
    } else for (const sp of familyPool(race, MONSTERS)) if (ranks.includes(rankOfSp(sp))) add(sp, 'family');
  }
  for (const sp of [spA, spB]) if (rankOfSp(sp) === hi) add(sp, 'parent');
  // 第53回 B: 同じ しゅるい・同じ ランクの 中では、図鑑で まだ 見ていない → 見た → 仲間に した の じゅん。その 次に まぜの 子
  //   まぜの 子 どうしは 親の 組み合わせで きまる じゅん（mixOrd。同じ 親なら いつも 同じ・親が かわると おすすめも かわる）
  if (memo) {
    const items = [...found.values()];
    return { list: items.map((x) => x.sp), items, hi, up };
  }
  const know = bestiaryKnow(c);
  const pairKey = [spA, spB].sort().join('|');
  const items = [...found.values()].sort((x, y) => (x.rank < hi) - (y.rank < hi) || KIND_PRI[x.kind] - KIND_PRI[y.kind]
    || (y.ids || 0) - (x.ids || 0) || y.rank - x.rank || know(x.sp) - know(y.sp) || (x.kind !== 'mix') - (y.kind !== 'mix')
    || (x.kind === 'mix' && y.kind === 'mix' ? mixOrd(pairKey, x.sp) - mixOrd(pairKey, y.sp) : 0)
    || (MONSTERS[y.sp].lv || 0) - (MONSTERS[x.sp].lv || 0) || (x.sp < y.sp ? -1 : x.sp > y.sp ? 1 : 0));
  return { list: items.map((x) => x.sp), items, hi, up };
}

// 図鑑で その 魔物を どこまで 知っているか（0: 見たことがない / 1: 見たことは ある / 2: 仲間に したことが ある）
// c … キャラ（bestiary・kills。図鑑と おなじ 数えかた）。c が ない ときは みんな 0（見たことがない）
export function bestiaryKnow(c) {
  if (typeof c === 'function') return c;
  const bs = c?.bestiary || {}, kills = c?.kills || {};
  return (sp) => {
    const b = bs[sp] || {};
    if ((b.friend || 0) > 0 || (b.bred || 0) > 0) return 2;
    if ((b.seen || 0) > 0 || (kills[sp] || 0) > 0) return 1;
    return 0;
  };
}

// うまれる こどもの「＋」: 両親の ＋の 合計÷2 ＋ 両親の レベルで 少し（新生配合〈same〉は 大きく）
export function breedPlus(a, b, same = false) {
  const base = Math.floor((plusOf(a) + plusOf(b)) / 2);
  const L = lvOf(a) + lvOf(b);
  return Math.min(99, base + (same ? Math.max(5, Math.floor(L / 5)) : Math.max(1, Math.floor(L / 10))));
}

// どんな まものが うまれるか（おすすめ〈いちばん 上〉の 子。MONSTERS を わたす: data どうしの じゅんかんを さける）
export function breedResult(spA, spB, MONSTERS, c = null) {
  return breedOutcome({ species: spA, level: BREED_MIN_LEVEL }, { species: spB, level: BREED_MIN_LEVEL }, MONSTERS, c).child;
}

// うまれる こ。a・b は { species, level, plus, lineage }、c は 図鑑と ふくろを もつ キャラ、pick は えらんだ 子（なければ おすすめ）
// サーバーの はいごう（world/breed.js）と、酒場の 一覧の みほん（client/ui/services.js）で つかう
//   child: 生まれる しゅぞく / ok: pick が 候補に あったか / plus: 「＋」/ rank: ランク / kind: 上の 配合の しゅるい / item: 使う 品
//   special: 親と ちがう しゅぞく / unseen: 図鑑に のっていない / firstFriend: はじめて 仲間に なる
//   count・unseenCount: 候補の 数・その うち 図鑑に のっていない 数 / list・items: 候補（breedCandidates）
export function breedOutcome(a, b, MONSTERS, c = null, pick = null) {
  const know = bestiaryKnow(c);
  const cand = breedCandidates(a, b, MONSTERS, c);
  const it = (pick && cand.items.find((x) => x.sp === pick)) || cand.items[0];
  const child = it.sp;
  const k = know(child);
  return {
    child, ok: !pick || it.sp === pick, kind: it.kind, item: it.item || null, rank: RANKS[it.rank], low: it.rank < cand.hi,
    plus: breedPlus(a, b, it.kind === 'same'), special: child !== a.species && child !== b.species,
    unseen: k === 0, firstFriend: k < 2,
    count: cand.list.length, unseenCount: cand.list.filter((sp) => know(sp) === 0).length,
    list: cand.list, items: cand.items, hi: RANKS[cand.hi], up: cand.up,
  };
}

// ずかんの ヒント（例: 「スライム系 ＋ スライム系」）。系統配合だけで 生まれる 魔物は「植物系 ＋ どの魔物でも（強い親から）」
// ボス級（SS）は 名前を 出さない（図鑑では ？？？）
export function recipeHint(child, MONSTERS) {
  // 第44回: きまった ヒント（ミュウ）・進化で 生まれる すがた（「ヒトカゲがLv25で進化」）
  if (MONSTER_FRIENDS[child]?.hint) return MONSTER_FRIENDS[child].hint;
  const evo = evolveHint(child, MONSTERS);
  if (evo) return evo;
  if (MONSTER_FRIENDS[child]?.rank === 'SS') return 'ボスの品 ＋ Sランク2ひき（配合でしか会えない）';
  const r = BREED_RECIPES.find((x) => x.child === child);
  // 第44回: label（かみなりの魔物 など）・minRank（「Dランク以上」。前から ある レシピには minRank は ない）
  const nm = (spec) => (typeof spec === 'string' ? MONSTERS[spec]?.name : spec.label ? spec.label : spec.flying ? '空を飛ぶ魔物'
    : `${RACE_NAMES[spec.race] || '？'}${spec.minRank !== undefined ? `（${RANKS[spec.minRank]}ランク以上）` : ''}`);
  if (r) return `${nm(r.a)} ＋ ${nm(r.b)}${r.minLv ? `（どちらもLv${r.minLv}以上）` : ''}`;
  const f = MONSTER_FRIENDS[child];
  if (f?.breedOnly && !f.recipeOnly && MONSTERS[child]) return `${RACE_NAMES[MONSTERS[child].race]} ＋ どの魔物でも（強い親から）`;
  // 第53回 A: 系統まぜ配合で 生まれる 魔物（「けもの系 ＋ ドラゴン系」。2つまで）
  const mx = MONSTERS[child] ? mixRacesOf(child, MONSTERS) : [];
  if (mx.length) return mx.slice(0, 2).map((r) => `${RACE_NAMES[MONSTERS[child].race]} ＋ ${RACE_NAMES[r]}`).join('／');
  return '';
}

// 酒場の うわさ: まだ 見たことがない 配合だけの 魔物の ヒント（弱い じゅんに n こ）
//   第139回 M1: 両方の 親（しゅぞくで きまる 組み合わせ）を もう 知って いる 子が ほかに あれば、もう 1つ（強い 魔物の 会い方も うわさに 出る）
export function breedRumors(c, MONSTERS, n = 3) {
  const know = bestiaryKnow(c);
  const list = Object.keys(MONSTER_FRIENDS)
    .filter((sp) => MONSTER_FRIENDS[sp].breedOnly && MONSTERS[sp] && know(sp) === 0 && !EVOLVE_FROM[sp] && !newLandKid(sp, MONSTERS, c))
    .sort((x, y) => MONSTERS[x].lv - MONSTERS[y].lv);
  const top = list.slice(0, n);
  const near = RECIPES_BREED8.find((r) => list.includes(r.child) && !top.includes(r.child) && know(r.a) > 0 && know(r.b) > 0);
  // 第139回 M1（3回目）: 幻の主（会える ように なって いて、まだ 仲間の すがたを 知らない 物を 1つ）
  const lord = NUSHI.find((n) => c?.flags?.[n.need] && MONSTERS[n.sp] && know(n.sp) < 2 && !top.includes(n.sp));
  return [...top, ...(near ? [near.child] : []), ...(lord ? [lord.sp] : [])].map((sp) => recipeHint(sp, MONSTERS)).filter(Boolean);
}

// ずかんの ならび: ふつうの まもの（つよさじゅん）→ はいごう だけの まもの（つよさじゅん）→ ボス（client/ui/menu.js）
//   第44回: 進化した すがたは 進化の 前の すがたの すぐ うしろ（ヒトカゲ → リザード → リザードン。イーブイ → 石の 4つ）
export function bestiaryOrder(MONSTERS) {
  const all = Object.keys(MONSTERS);
  const byLv = (a, b) => (MONSTERS[a].lv || 0) - (MONSTERS[b].lv || 0);
  // 第139回 M1: やせいの 魔物の 進化も すぐ うしろに（ぷるりん → はねぷるりん → ぷるりん天使）
  const evoLine = (sp) => evolveTargets(sp).filter((to) => MONSTERS[to]).flatMap((to) => [to, ...evoLine(to)]);
  const wild = all.filter((sp) => !MONSTERS[sp].boss && !MONSTERS[sp].breedOnly).sort(byLv);
  const normal = wild.flatMap((sp) => [sp, ...evoLine(sp)]);
  const placed = new Set(normal);
  const breed = [];
  const line = (sp) => {
    if (breed.includes(sp) || !MONSTERS[sp]) return;
    breed.push(sp);
    for (const to of evolveTargets(sp)) line(to);
    // 第45回: その しゅぞくの うしろに ならぶ 魔物（MONSTER_FRIENDS の after。ドラクエふう）
    for (const nx of BESTIARY_NEXT[sp] || []) line(nx);
  };
  for (const sp of all.filter((x) => MONSTERS[x].breedOnly && !EVOLVE_FROM[x] && !bestiaryAfter(x)).sort(byLv)) line(sp);
  for (const sp of all) if (MONSTERS[sp].breedOnly && !placed.has(sp) && !breed.includes(sp)) breed.push(sp);
  return [...normal, ...breed, ...all.filter((sp) => MONSTERS[sp].boss && !MONSTERS[sp].dexExtra), ...all.filter((sp) => MONSTERS[sp].dexExtra)];
}
// 図鑑の「見つけた 数／全部」に 入る 魔物（dexExtra … 家族ダンジョンの 主 は 入れない: 1人で 遊ぶ 人や、もう 全部 そろえた 人の 数・しるしを かえない）
export const bestiaryCounted = (MONSTERS) => bestiaryOrder(MONSTERS).filter((sp) => !MONSTERS[sp].dexExtra);

// 第45回: 図鑑で すぐ うしろに ならぶ しゅぞく（MONSTER_FRIENDS の after。その しゅぞくは 配合だけの 魔物）
export const bestiaryAfter = (sp) => MONSTER_FRIENDS[sp]?.after || null;
const BESTIARY_NEXT = {};
for (const sp of Object.keys(MONSTER_FRIENDS)) {
  const to = bestiaryAfter(sp);
  if (to) (BESTIARY_NEXT[to] = BESTIARY_NEXT[to] || []).push(sp);
}

// ───────────── 進化（第44回 ポケモン P1。docs/plan-breed-new.md の 2 の C・D）─────────────
// MONSTER_FRIENDS[sp].evolve = { lv, to }（レベルで 進化）・stones = { 品ID: しゅぞくID }（石で 進化）。data/companions-pokemon.js
// 進化の しょり（みまもる／とめる・石を 使う）は world/evolve.js
export const EVERSTONE = 'everstone';
// その しゅぞくが 進化する 先（レベル → 石の じゅん）
export function evolveTargets(sp) {
  const f = MONSTER_FRIENDS[sp];
  if (!f) return [];
  const out = [];
  if (f.evolve?.to) out.push(f.evolve.to);
  for (const to of Object.values(f.stones || {})) if (!out.includes(to)) out.push(to);
  return out;
}
// 進化した すがた → 進化の 前の すがた
export const EVOLVE_FROM = {};
for (const sp of Object.keys(MONSTER_FRIENDS)) for (const to of evolveTargets(sp)) EVOLVE_FROM[to] = sp;
// 第139回 M1: 進化の 前の 技 … 進化しても、前の すがたで 覚えて いた 技を 忘れない（イーブイの 体当たり・ピオリム など、進化の 先の 表に ない 技を 同じ レベルで 足す）
(function keepOldMoves() {
  const walk = (sp) => {
    for (const to of evolveTargets(sp)) {
      const f = MONSTER_FRIENDS[to];
      if (!f) continue;
      const at = new Map(f.learn.map(([l, id]) => [id, l]));
      const add = MONSTER_FRIENDS[sp].learn.filter(([l, id]) => !(at.get(id) <= l));
      if (add.length) f.learn = [...f.learn.filter(([, id]) => !add.some((x) => x[1] === id)), ...add].sort((a, b) => a[0] - b[0]);
      walk(to);
    }
  };
  for (const sp of Object.keys(MONSTER_FRIENDS)) if (!EVOLVE_FROM[sp]) walk(sp);
}());
// レベルで 進化する 先（まだ その レベルで ない・かわらずのいしを 装備している ときは null）
export function levelEvolveTo(ch) {
  const ev = MONSTER_FRIENDS[ch?.species]?.evolve;
  if (!ev?.to || !MONSTER_FRIENDS[ev.to] || !((ch.level || 0) >= ev.lv)) return null;
  if (Object.values(ch.equip || {}).includes(EVERSTONE)) return null;
  return ev.to;
}
// 第139回 M1: 進化すると 親に なれなく なる 配合が あるか（しゅぞくで きまる 組み合わせ・4体配合。進化した すがたでは 作れない 物）。進化の 前の ことばで 知らせる
export function evolveLosesRecipe(sp, to) {
  const needs = (spec) => (typeof spec === 'string' ? spec === sp : Array.isArray(spec?.any) && spec.any.includes(sp) && !spec.any.includes(to));
  return BREED_RECIPES.some((r) => needs(r.a) || needs(r.b)) || MATERIAL_RECIPES.some((r) => needs(r.a) || needs(r.b)) || FOUR_RECIPES.some((r) => r.all === sp);
}
// 石で 進化する 先（その 石で 進化しない ときは null）
export function stoneEvolveTo(sp, itemId) {
  const to = MONSTER_FRIENDS[sp]?.stones?.[itemId];
  return to && MONSTER_FRIENDS[to] ? to : null;
}
// 図鑑の ヒント: 進化で 生まれる すがた（「ヒトカゲがLv25で進化」「イーブイにほのおのいしを使う」）。進化の すがたで ない ときは ''
export function evolveHint(sp, MONSTERS) {
  const from = EVOLVE_FROM[sp];
  if (!from) return '';
  const f = MONSTER_FRIENDS[from];
  const name = MONSTERS[from]?.name || '？';
  if (f.evolve?.to === sp) return `${name}がLv${f.evolve.lv}で進化`;
  const stone = Object.keys(f.stones || {}).find((id) => f.stones[id] === sp);
  return stone ? `${name}に${STONE_NAMES[stone] || stone}を使う` : '';
}
// 図鑑の 説明: その しゅぞくの 進化（「Lv25で進化する」「石で進化する」。進化しない ときは ''）
export function evolveNote(sp) {
  const f = MONSTER_FRIENDS[sp];
  if (f?.evolve?.to) return `Lv${f.evolve.lv}で進化する`;
  if (f?.stones && Object.keys(f.stones).length) return `${Object.keys(f.stones).map((id) => STONE_NAMES[id] || id).join('・')}で進化する`;
  return '';
}
// 進化の 石の 名前（data/items-pokemon.js と おなじ。data どうしの じゅんかんを さける ため ここにも）
export const STONE_NAMES = { fire_stone: 'ほのおのいし', water_stone: 'みずのいし', thunder_stone: 'かみなりのいし', moon_stone: 'つきのいし' };
hideC14a(MONSTER_FRIENDS, FRIENDS_C14A);
hideC14b(MONSTER_FRIENDS, FRIENDS_C14B);
hideC14c(MONSTER_FRIENDS, FRIENDS_C14C);
hideC14d(MONSTER_FRIENDS, FRIENDS_C14D);
hideC15a(MONSTER_FRIENDS, FRIENDS_C15A);
hideC15b(MONSTER_FRIENDS, FRIENDS_C15B);
hideC15c(MONSTER_FRIENDS, FRIENDS_C15C);
hideC15d(MONSTER_FRIENDS, FRIENDS_C15D);
hideC16a(MONSTER_FRIENDS, FRIENDS_C16A);
hideC16b(MONSTER_FRIENDS, FRIENDS_C16B);
hideC16c(MONSTER_FRIENDS, FRIENDS_C16C);
hideC16d(MONSTER_FRIENDS, FRIENDS_C16D);
hideC17a(MONSTER_FRIENDS, FRIENDS_C17A);
hideC17b(MONSTER_FRIENDS, FRIENDS_C17B);
hideC17c(MONSTER_FRIENDS, FRIENDS_C17C);
hideC17d(MONSTER_FRIENDS, FRIENDS_C17D);
hideC18a(MONSTER_FRIENDS, FRIENDS_C18A);
hideC18b(MONSTER_FRIENDS, FRIENDS_C18B);
hideC18c(MONSTER_FRIENDS, FRIENDS_C18C);
hideC18d(MONSTER_FRIENDS, FRIENDS_C18D);
hideC19a(MONSTER_FRIENDS, FRIENDS_C19A);
hideC19a(MONSTER_FRIENDS, FRIENDS_C19B, PART6_C19B_OPEN);
