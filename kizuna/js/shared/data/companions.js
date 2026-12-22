











import { FRIENDS_CH2 } from './companions-ch2.js?v=9507974a6014';
import { FRIENDS_RARE } from './monsters-rare.js?v=9507974a6014';
import { FRIENDS_CH3 } from './companions-ch3.js?v=9507974a6014';
import { FRIENDS_R23, RECIPES_R23 } from './monsters-r23.js?v=9507974a6014';
import { FRIENDS_CH4 } from './companions-ch4.js?v=9507974a6014';
import { FRIENDS_CH5 } from './companions-ch5.js?v=9507974a6014';
import { FRIENDS_KUMOI } from './companions-kumoi.js?v=9507974a6014';
import { FRIENDS_HOSHIYOMI } from './companions-hoshiyomi.js?v=9507974a6014';
import { FRIENDS_EARTH } from './companions-earth.js?v=9507974a6014';
import { FRIENDS_PHANTOM } from './companions-phantom.js?v=9507974a6014';
import { FRIENDS_PAST } from './companions-past.js?v=9507974a6014';
import { FRIENDS_ROAD } from './companions-road.js?v=9507974a6014';
import { FRIENDS_TOKEI } from './companions-tokei.js?v=9507974a6014';
import { FRIENDS_TOKEI6 } from './companions-tokei6.js?v=9507974a6014';
import { FRIENDS_C7 } from './companions-c7.js?v=9507974a6014';
import { FRIENDS_C7S } from './companions-c7s.js?v=9507974a6014';
import { FRIENDS_C7I } from './companions-c7i.js?v=9507974a6014';
import { FRIENDS_C8A } from './companions-c8a.js?v=9507974a6014';
import { FRIENDS_C8B } from './companions-c8b.js?v=9507974a6014';
import { FRIENDS_C8C } from './companions-c8c.js?v=9507974a6014';
import { FRIENDS_C8R } from './companions-c8r.js?v=9507974a6014';
import { FRIENDS_C9A } from './companions-c9a.js?v=9507974a6014';
import { FRIENDS_C9B } from './companions-c9b.js?v=9507974a6014';
import { FRIENDS_C9C } from './companions-c9c.js?v=9507974a6014';
import { FRIENDS_C9D } from './companions-c9d.js?v=9507974a6014';
import { FRIENDS_C10A } from './companions-c10a.js?v=9507974a6014';

import { FRIENDS_C10B } from './companions-c10b.js?v=9507974a6014';

import { FRIENDS_C10C } from './companions-c10c.js?v=9507974a6014';

import { FRIENDS_C11A } from './companions-c11a.js?v=9507974a6014';

import { FRIENDS_C11B } from './companions-c11b.js?v=9507974a6014';

import { FRIENDS_C11C } from './companions-c11c.js?v=9507974a6014';

import { FRIENDS_C11D } from './companions-c11d.js?v=9507974a6014';

import { FRIENDS_C12A } from './companions-c12a.js?v=9507974a6014';

import { FRIENDS_C12B } from './companions-c12b.js?v=9507974a6014';

import { FRIENDS_C12C } from './companions-c12c.js?v=9507974a6014';

import { FRIENDS_C12D } from './companions-c12d.js?v=9507974a6014';

import { FRIENDS_C13A } from './companions-c13a.js?v=9507974a6014';

import { FRIENDS_C13B } from './companions-c13b.js?v=9507974a6014';

import { FRIENDS_C13C } from './companions-c13c.js?v=9507974a6014';

import { FRIENDS_C13D } from './companions-c13d.js?v=9507974a6014';
import { FRIENDS_BOSS, MATERIAL_RECIPES, FOUR_RECIPES } from './monsters-boss.js?v=9507974a6014';

import { MONSTER_RANKS } from './monster-ranks.js?v=9507974a6014';

import { FRIENDS_POKEMON, RECIPES_POKEMON, MATERIAL_RECIPES_POKEMON } from './companions-pokemon.js?v=9507974a6014';

import { FRIENDS_DQM, RECIPES_DQM, MATERIAL_RECIPES_DQM } from './companions-dqm.js?v=9507974a6014';

import { FRIENDS_PRIZE } from './monsters-prize.js?v=9507974a6014';

import { MIX_TABLE, mixKey } from './breed-mix.js?v=9507974a6014';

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

const NO_GEAR = { weapons: [], armor: [], shield: false, head: false };



const GEAR = {

pururin_beth: { armor: ['cloth', 'robe'] },
ice_pururin: { armor: ['cloth', 'robe'] },
marine_slime: { armor: ['cloth', 'robe'] },
fuwari: { armor: ['cloth', 'robe'] },

king_pururin: { armor: ['cloth', 'heavy'], head: false },

kobushi: { weapons: ['claw'], armor: ['cloth', 'gi'] },

goblin: { weapons: ['axe', 'dagger', 'claw', 'boomerang'], armor: ['cloth', 'gi'], head: 'hat' },

armor_crab: { armor: ['cloth', 'heavy'], shield: true, head: false },

shadow_mage: { weapons: ['staff', 'dagger'], armor: ['cloth', 'robe'], shield: false, head: 'hat' },

star_panther: { armor: ['cloth', 'gi'] },

demon_knight: { weapons: ['sword', 'axe', 'spear'] },

shell_knight: { weapons: ['spear', 'claw'], armor: ['cloth', 'heavy'], shield: true, head: 'helm' },

sea_serpent: { weapons: [] },

ghost_pirate: { armor: ['cloth'], shield: false, head: 'hat' },

storm_soldier: { weapons: ['sword', 'spear'] },
};



export function gearOf(species, race) {
const f = MONSTER_FRIENDS[species];
if (!f) return { ...NO_GEAR };
return { ...(RACE_GEAR[race] || NO_GEAR), ...(f.gear || {}) };
}


export const ROSTER_MAX = 40;

export const COMPANION_SLOTS = 3;



export function monsterNatural(level, grow = 1) {
const L = level - 1;
return { atk: (4 + 1.4 * L) * grow, dfn: (4 + 1.5 * L) * grow, mag: (1.5 + 1.0 * L) * grow, heal: (1.5 + 1.0 * L) * grow };
}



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







Object.assign(MONSTER_FRIENDS, FRIENDS_CH2);

Object.assign(MONSTER_FRIENDS, FRIENDS_RARE);

Object.assign(MONSTER_FRIENDS, FRIENDS_CH3);

Object.assign(MONSTER_FRIENDS, FRIENDS_R23);

Object.assign(MONSTER_FRIENDS, FRIENDS_CH4);

Object.assign(MONSTER_FRIENDS, FRIENDS_CH5);

Object.assign(MONSTER_FRIENDS, FRIENDS_KUMOI);

Object.assign(MONSTER_FRIENDS, FRIENDS_HOSHIYOMI);

Object.assign(MONSTER_FRIENDS, FRIENDS_EARTH);

Object.assign(MONSTER_FRIENDS, FRIENDS_PHANTOM);

Object.assign(MONSTER_FRIENDS, FRIENDS_PAST);

Object.assign(MONSTER_FRIENDS, FRIENDS_ROAD);

Object.assign(MONSTER_FRIENDS, FRIENDS_TOKEI);

Object.assign(MONSTER_FRIENDS, FRIENDS_TOKEI6);

Object.assign(MONSTER_FRIENDS, FRIENDS_C7);

Object.assign(MONSTER_FRIENDS, FRIENDS_C7S);

Object.assign(MONSTER_FRIENDS, FRIENDS_C7I);

Object.assign(MONSTER_FRIENDS, FRIENDS_C8A);

Object.assign(MONSTER_FRIENDS, FRIENDS_C8B);

Object.assign(MONSTER_FRIENDS, FRIENDS_C8C);

Object.assign(MONSTER_FRIENDS, FRIENDS_C8R);

Object.assign(MONSTER_FRIENDS, FRIENDS_C9A);

Object.assign(MONSTER_FRIENDS, FRIENDS_C9B);

Object.assign(MONSTER_FRIENDS, FRIENDS_C9C);

Object.assign(MONSTER_FRIENDS, FRIENDS_C9D);

Object.assign(MONSTER_FRIENDS, FRIENDS_C10A);

Object.assign(MONSTER_FRIENDS, FRIENDS_C10B);

Object.assign(MONSTER_FRIENDS, FRIENDS_C10C);

Object.assign(MONSTER_FRIENDS, FRIENDS_C11A);

Object.assign(MONSTER_FRIENDS, FRIENDS_C11B);

Object.assign(MONSTER_FRIENDS, FRIENDS_C11C);

Object.assign(MONSTER_FRIENDS, FRIENDS_C11D);

Object.assign(MONSTER_FRIENDS, FRIENDS_C12A);

Object.assign(MONSTER_FRIENDS, FRIENDS_C12B);

Object.assign(MONSTER_FRIENDS, FRIENDS_C12C);

Object.assign(MONSTER_FRIENDS, FRIENDS_C12D);

Object.assign(MONSTER_FRIENDS, FRIENDS_C13A);

Object.assign(MONSTER_FRIENDS, FRIENDS_C13B);

Object.assign(MONSTER_FRIENDS, FRIENDS_C13C);

Object.assign(MONSTER_FRIENDS, FRIENDS_C13D);

Object.assign(MONSTER_FRIENDS, FRIENDS_BOSS);

Object.assign(MONSTER_FRIENDS, FRIENDS_POKEMON);

Object.assign(MONSTER_FRIENDS, FRIENDS_DQM);

Object.assign(MONSTER_FRIENDS, FRIENDS_PRIZE);

for (const [sp, g] of Object.entries(GEAR)) if (MONSTER_FRIENDS[sp]) MONSTER_FRIENDS[sp].gear = { ...g, ...(MONSTER_FRIENDS[sp].gear || {}) };



export const JOIN_TIERS = [
{ min: 1 / 12, level: 4, text: '仲間になりやすい' },
{ min: 1 / 18, level: 3, text: '時々仲間になる' },
{ min: 1 / 28, level: 2, text: 'なかなか仲間にならない' },
{ min: 0, level: 1, text: '滅多に仲間にならない' },
];


export function joinTier(species) {
const f = MONSTER_FRIENDS[species];
if (!f || f.breedOnly || !(f.rate > 0)) return null;
return JOIN_TIERS.find((t) => f.rate >= t.min - 1e-9);
}

export const BREED_MIN_LEVEL = 10;

export const BREED_INHERIT_MAX = 4;
export const BREED_INHERIT_TOTAL = 8;

export const RACE_NAMES = {
slime: 'スライム系', beast: 'けもの系', plant: '植物系', spirit: '精霊系', demon: '悪魔系',
undead: 'ゾンビ系', material: '物質系', dragon: 'ドラゴン系', human: '人間',
};




















export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', '★'];
const RANK_S = 6;






const RANK_LV = [4, 9, 15, 22, 30, 38];
const RANK_A = 5;
const breedRankMemo = new Map();
function lvRank(sp, MONSTERS) {
const lv = MONSTERS[sp]?.lv || 1;
const i = RANK_LV.findIndex((x) => lv <= x);
return i < 0 ? RANK_S : i;
}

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

const v = Math.min(RANK_S, hi + 1);
best = best === null ? v : Math.min(best, v);
}
const out = best ?? Math.min(RANK_A, lvRank(sp, MONSTERS));
seen.delete(sp);
breedRankMemo.set(sp, out);
return out;
}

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

if (r && RANKS.includes(r) && MONSTER_FRIENDS[sp]?.breedOnly && RANKS.indexOf(r) < RANK_S) return Math.max(RANKS.indexOf(r), recipeParentRank(sp, MONSTERS, seen));
if (r && RANKS.includes(r)) return RANKS.indexOf(r);
if (MONSTER_FRIENDS[sp]?.breedOnly) return breedOnlyRank(sp, MONSTERS, seen);
return lvRank(sp, MONSTERS);
}
export function rankIdx(sp, MONSTERS) {
return rankIdxOf(sp, MONSTERS, new Set());
}
export const rankOf = (sp, MONSTERS) => RANKS[rankIdx(sp, MONSTERS)];




export const LV_CAP_BASE = 70;
export const LV_CAP_RANK = 10;

export function monsterLevelCap(ch, MONSTERS, max = 180) {
if (!ch?.species || !ch.ranked) return max;
const cap = Math.max(1, Math.min(max, LV_CAP_BASE + LV_CAP_RANK * rankIdx(ch.species, MONSTERS) + Math.floor(ch.plus || 0)));
return Math.max(cap, Math.min(max, Number.isFinite(ch.level) ? ch.level : 0));
}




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

...RECIPES_POKEMON,

...RECIPES_DQM,

...RECIPES_R23,
...RECIPES_R35,
];

MATERIAL_RECIPES.push(...MATERIAL_RECIPES_POKEMON);

MATERIAL_RECIPES.push(...MATERIAL_RECIPES_DQM);
export { MATERIAL_RECIPES, FOUR_RECIPES };

function specMatch(spec, sp, MONSTERS) {
if (typeof spec === 'string') return spec === sp;
const m = MONSTERS[sp];
if (!m) return false;
if (spec.race && m.race !== spec.race) return false;
if (spec.flying !== undefined && !!m.flying !== spec.flying) return false;
if (spec.minRank !== undefined && rankIdx(sp, MONSTERS) < spec.minRank) return false;

if (Array.isArray(spec.any) && !spec.any.includes(sp)) return false;
return true;
}


const isSpecialRecipe = (r) => typeof r.a === 'string' || typeof r.b === 'string';
const recipeMatch = (r, spA, spB, MONSTERS) =>
(specMatch(r.a, spA, MONSTERS) && specMatch(r.b, spB, MONSTERS)) || (specMatch(r.a, spB, MONSTERS) && specMatch(r.b, spA, MONSTERS));


export function familyPool(race, MONSTERS) {
return Object.keys(MONSTER_FRIENDS).filter((sp) => {
const m = MONSTERS[sp];
return m && m.race === race && !m.boss && !m.metal && !MONSTER_FRIENDS[sp].recipeOnly && !MONSTER_FRIENDS[sp].noFamily;
});
}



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

export function mixRacesOf(sp, MONSTERS) {
const own = MONSTERS[sp]?.race;
return Object.keys(RACE_NAMES).filter((r) => r !== 'human' && r !== own && mixPool(own, r, MONSTERS).includes(sp));
}


export function bossClassList(MONSTERS) {
return Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTER_FRIENDS[sp].rank === 'SS' && MONSTERS[sp]);
}

const lvOf = (x) => (Number.isFinite(x?.level) ? x.level : BREED_MIN_LEVEL);
const plusOf = (x) => Math.max(0, Math.floor(x?.plus || 0));



export const rankUpNeed = (hi) => (hi >= 4 ? 80 + 20 * (hi - 4) : 20 + 8 * hi);
export const rankUpOk = (a, b, hi) => lvOf(a) + lvOf(b) + Math.floor((plusOf(a) + plusOf(b)) / 2) >= rankUpNeed(hi);

export const RANK_BREED_LV = 30;



const hasItem = (c, id) => (Array.isArray(c?.items) && c.items.some((e) => e && e.id === id && e.n > 0))
|| (Array.isArray(c?.keyItems) && c.keyItems.includes(id));

const recipeLvOk = (r, a, b) => !r.minLv || (lvOf(a) >= r.minLv && lvOf(b) >= r.minLv);

const fourOk = (x, sp) => x.species === sp && Array.isArray(x.lineage?.p) && x.lineage.p.length === 2 && x.lineage.p.every((p) => p === sp);



const KIND_PRI = { four: 0, material: 0, special: 1, recipe: 1, same: 2, mix: 3, parent: 3, family: 3 };
export const SPECIAL_KINDS = ['four', 'material', 'special', 'recipe'];


function mixOrd(pairKey, sp) {
let h = 0x811c9dc5;
for (const ch of `${pairKey}>${sp}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
return h >>> 0;
}





export const breedCandMemo = () => ({ rank: new Map(), family: new Map() });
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
found.set(sp, { sp, kind, rank: rankOfSp(sp), ...extra });
};
for (const r of FOUR_RECIPES) if (fourOk(a, r.all) && fourOk(b, r.all)) add(r.child, 'four');
for (const r of MATERIAL_RECIPES) if (hasItem(c, r.item) && recipeMatch(r, spA, spB, MONSTERS)) add(r.child, 'material', { item: r.item });



for (const r of BREED_RECIPES) if (isSpecialRecipe(r) && recipeMatch(r, spA, spB, MONSTERS) && recipeLvOk(r, a, b)) add(r.child, 'special', { ids: [r.a, r.b].filter((x) => typeof x === 'string').length });
for (const r of BREED_RECIPES) if (!isSpecialRecipe(r) && recipeMatch(r, spA, spB, MONSTERS)) add(r.child, 'recipe');
if (spA === spB) add(spA, 'same');

const ranks = [...(hi > 0 ? [hi - 1] : []), hi, ...(up ? [hi + 1] : [])];
const raceA = MONSTERS[spA]?.race, raceB = MONSTERS[spB]?.race;

for (const sp of mixPool(raceA, raceB, MONSTERS)) if (ranks.includes(rankOfSp(sp))) add(sp, 'mix');
for (const race of new Set([raceA, raceB])) {
if (!race) continue;
for (const sp of keep(memo?.family, race, () => familyPool(race, MONSTERS))) if (ranks.includes(rankOfSp(sp))) add(sp, 'family');
}
for (const sp of [spA, spB]) if (rankOfSp(sp) === hi) add(sp, 'parent');


const know = bestiaryKnow(c);
const pairKey = [spA, spB].sort().join('|');
const items = [...found.values()].sort((x, y) => (x.rank < hi) - (y.rank < hi) || KIND_PRI[x.kind] - KIND_PRI[y.kind]
|| (y.ids || 0) - (x.ids || 0) || y.rank - x.rank || know(x.sp) - know(y.sp) || (x.kind !== 'mix') - (y.kind !== 'mix')
|| (x.kind === 'mix' && y.kind === 'mix' ? mixOrd(pairKey, x.sp) - mixOrd(pairKey, y.sp) : 0)
|| (MONSTERS[y.sp].lv || 0) - (MONSTERS[x.sp].lv || 0) || (x.sp < y.sp ? -1 : x.sp > y.sp ? 1 : 0));
return { list: items.map((x) => x.sp), items, hi, up };
}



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


export function breedPlus(a, b, same = false) {
const base = Math.floor((plusOf(a) + plusOf(b)) / 2);
const L = lvOf(a) + lvOf(b);
return Math.min(99, base + (same ? Math.max(5, Math.floor(L / 5)) : Math.max(1, Math.floor(L / 10))));
}


export function breedResult(spA, spB, MONSTERS, c = null) {
return breedOutcome({ species: spA, level: BREED_MIN_LEVEL }, { species: spB, level: BREED_MIN_LEVEL }, MONSTERS, c).child;
}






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



export function recipeHint(child, MONSTERS) {

if (MONSTER_FRIENDS[child]?.hint) return MONSTER_FRIENDS[child].hint;
const evo = evolveHint(child, MONSTERS);
if (evo) return evo;
if (MONSTER_FRIENDS[child]?.rank === 'SS') return 'ボスの品 ＋ Sランク2ひき（配合でしか会えない）';
const r = BREED_RECIPES.find((x) => x.child === child);

const nm = (spec) => (typeof spec === 'string' ? MONSTERS[spec]?.name : spec.label ? spec.label : spec.flying ? '空を飛ぶ魔物'
: `${RACE_NAMES[spec.race] || '？'}${spec.minRank !== undefined ? `（${RANKS[spec.minRank]}ランク以上）` : ''}`);
if (r) return `${nm(r.a)} ＋ ${nm(r.b)}${r.minLv ? `（どちらもLv${r.minLv}以上）` : ''}`;
const f = MONSTER_FRIENDS[child];
if (f?.breedOnly && !f.recipeOnly && MONSTERS[child]) return `${RACE_NAMES[MONSTERS[child].race]} ＋ どの魔物でも（強い親から）`;

const mx = MONSTERS[child] ? mixRacesOf(child, MONSTERS) : [];
if (mx.length) return mx.slice(0, 2).map((r) => `${RACE_NAMES[MONSTERS[child].race]} ＋ ${RACE_NAMES[r]}`).join('／');
return '';
}


export function breedRumors(c, MONSTERS, n = 3) {
const know = bestiaryKnow(c);
return Object.keys(MONSTER_FRIENDS)
.filter((sp) => MONSTER_FRIENDS[sp].breedOnly && MONSTERS[sp] && know(sp) === 0 && !EVOLVE_FROM[sp])
.sort((x, y) => MONSTERS[x].lv - MONSTERS[y].lv)
.slice(0, n)
.map((sp) => recipeHint(sp, MONSTERS))
.filter(Boolean);
}



export function bestiaryOrder(MONSTERS) {
const all = Object.keys(MONSTERS);
const byLv = (a, b) => (MONSTERS[a].lv || 0) - (MONSTERS[b].lv || 0);
const normal = all.filter((sp) => !MONSTERS[sp].boss && !MONSTERS[sp].breedOnly).sort(byLv);
const breed = [];
const line = (sp) => {
if (breed.includes(sp) || !MONSTERS[sp]) return;
breed.push(sp);
for (const to of evolveTargets(sp)) line(to);

for (const nx of BESTIARY_NEXT[sp] || []) line(nx);
};
for (const sp of all.filter((x) => MONSTERS[x].breedOnly && !EVOLVE_FROM[x] && !bestiaryAfter(x)).sort(byLv)) line(sp);
for (const sp of all) if (MONSTERS[sp].breedOnly && !breed.includes(sp)) breed.push(sp);
return [...normal, ...breed, ...all.filter((sp) => MONSTERS[sp].boss)];
}


export const bestiaryAfter = (sp) => MONSTER_FRIENDS[sp]?.after || null;
const BESTIARY_NEXT = {};
for (const sp of Object.keys(MONSTER_FRIENDS)) {
const to = bestiaryAfter(sp);
if (to) (BESTIARY_NEXT[to] = BESTIARY_NEXT[to] || []).push(sp);
}




export const EVERSTONE = 'everstone';

export function evolveTargets(sp) {
const f = MONSTER_FRIENDS[sp];
if (!f) return [];
const out = [];
if (f.evolve?.to) out.push(f.evolve.to);
for (const to of Object.values(f.stones || {})) if (!out.includes(to)) out.push(to);
return out;
}

export const EVOLVE_FROM = {};
for (const sp of Object.keys(MONSTER_FRIENDS)) for (const to of evolveTargets(sp)) EVOLVE_FROM[to] = sp;

export function levelEvolveTo(ch) {
const ev = MONSTER_FRIENDS[ch?.species]?.evolve;
if (!ev?.to || !MONSTER_FRIENDS[ev.to] || !((ch.level || 0) >= ev.lv)) return null;
if (Object.values(ch.equip || {}).includes(EVERSTONE)) return null;
return ev.to;
}

export function stoneEvolveTo(sp, itemId) {
const to = MONSTER_FRIENDS[sp]?.stones?.[itemId];
return to && MONSTER_FRIENDS[to] ? to : null;
}

export function evolveHint(sp, MONSTERS) {
const from = EVOLVE_FROM[sp];
if (!from) return '';
const f = MONSTER_FRIENDS[from];
const name = MONSTERS[from]?.name || '？';
if (f.evolve?.to === sp) return `${name}がLv${f.evolve.lv}で進化`;
const stone = Object.keys(f.stones || {}).find((id) => f.stones[id] === sp);
return stone ? `${name}に${STONE_NAMES[stone] || stone}を使う` : '';
}

export function evolveNote(sp) {
const f = MONSTER_FRIENDS[sp];
if (f?.evolve?.to) return `Lv${f.evolve.lv}で進化する`;
if (f?.stones && Object.keys(f.stones).length) return `${Object.keys(f.stones).map((id) => STONE_NAMES[id] || id).join('・')}で進化する`;
return '';
}

export const STONE_NAMES = { fire_stone: 'ほのおのいし', water_stone: 'みずのいし', thunder_stone: 'かみなりのいし', moon_stone: 'つきのいし' };
