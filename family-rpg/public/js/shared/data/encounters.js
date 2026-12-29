// エンカウント（てきの くみあわせ）
// group: [[モンスターID, 最小数, 最大数], ...]
// フィールドでは 先頭の モンスターの すがたで うろうろしている（シンボルエンカウント）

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
import { ENCOUNTERS_CH2, FIXED_CH2, ZONE_BG_CH2 } from './encounters-ch2.js';
import { NIGHT_ENCOUNTERS, NIGHT_ZONE_BG, NIGHT_ZONES } from './night.js';
import { ENCOUNTERS_CH3, FIXED_CH3, ZONE_BG_CH3 } from './encounters-ch3.js';
import { ENCOUNTERS_CH4, FIXED_CH4, ZONE_BG_CH4, NIGHT_ZONES_CH4 } from './encounters-ch4.js';
import { ENCOUNTERS_TEMPLE, FIXED_TEMPLE, ZONE_BG_TEMPLE } from './encounters-temple.js';
import { ENCOUNTERS_LAB, FIXED_LAB, ZONE_BG_LAB } from './encounters-lab.js';
import { FIXED_FAMILY } from './encounters-family.js';
// より道 2.0: 手配の 魔物・出会いクエストの 戦い（qv-encounters.js）
import { FIXED_QV } from './qv-encounters.js';
import { FIXED_NUSHI } from './monsters-nushi.js';
// 職業クエスト 2.0: 道を ふさぐ 魔物・クエストだけの ボス（jq-encounters.js）
import { FIXED_JQ } from './jq-encounters.js';
import { ENCOUNTERS_CH5, FIXED_CH5, ZONE_BG_CH5 } from './encounters-ch5.js';
import { ENCOUNTERS_KUMOI, FIXED_KUMOI, ZONE_BG_KUMOI } from './encounters-kumoi.js';
import { ENCOUNTERS_HOSHIYOMI, FIXED_HOSHIYOMI, ZONE_BG_HOSHIYOMI } from './encounters-hoshiyomi.js';
import { ENCOUNTERS_EARTH, FIXED_EARTH, ZONE_BG_EARTH } from './encounters-earth.js';
import { FIXED_FINAL } from './encounters-final.js';
import { ENCOUNTERS_PHANTOM, FIXED_PHANTOM, ZONE_BG_PHANTOM } from './encounters-phantom.js';
import { ENCOUNTERS_PAST, FIXED_PAST, ZONE_BG_PAST } from './encounters-past.js';
import { ENCOUNTERS_ROAD, FIXED_ROAD, ZONE_BG_ROAD } from './encounters-road.js';
import { ENCOUNTERS_TOKEI, FIXED_TOKEI, ZONE_BG_TOKEI } from './encounters-tokei.js';
import { ENCOUNTERS_TOKEI6, FIXED_TOKEI6, ZONE_BG_TOKEI6 } from './encounters-tokei6.js';
import { ENCOUNTERS_C7, FIXED_C7, ZONE_BG_C7 } from './encounters-c7.js';
import { ENCOUNTERS_C7S, FIXED_C7S, ZONE_BG_C7S } from './encounters-c7s.js';
import { ENCOUNTERS_C7I, FIXED_C7I, ZONE_BG_C7I } from './encounters-c7i.js';
import { ENCOUNTERS_C8A, FIXED_C8A, ZONE_BG_C8A } from './encounters-c8a.js';
import { ENCOUNTERS_C8B, FIXED_C8B, ZONE_BG_C8B } from './encounters-c8b.js';
import { ENCOUNTERS_C8C, FIXED_C8C, ZONE_BG_C8C } from './encounters-c8c.js';
import { ENCOUNTERS_C8R, FIXED_C8R, ZONE_BG_C8R } from './encounters-c8r.js';
import { ENCOUNTERS_C9A, FIXED_C9A, ZONE_BG_C9A } from './encounters-c9a.js';
import { ENCOUNTERS_C9B, FIXED_C9B, ZONE_BG_C9B } from './encounters-c9b.js';
import { ENCOUNTERS_C9C, FIXED_C9C, ZONE_BG_C9C } from './encounters-c9c.js';
import { ENCOUNTERS_C9D, FIXED_C9D, ZONE_BG_C9D } from './encounters-c9d.js';
import { ENCOUNTERS_C10A, FIXED_C10A, ZONE_BG_C10A } from './encounters-c10a.js';
// 第95回 B班: 第3部 第2章 第2幕（encounters-c10b.js）
import { ENCOUNTERS_C10B, FIXED_C10B, ZONE_BG_C10B } from './encounters-c10b.js';
// 第97回 B班: 第3部 第2章 第3幕（encounters-c10c.js）
import { ENCOUNTERS_C10C, FIXED_C10C, ZONE_BG_C10C } from './encounters-c10c.js';
// 第99回 B班: 第3部 第2章 第4幕（encounters-c10d.js。きまった 戦いだけ）
import { FIXED_C10D } from './encounters-c10d.js';
// 第101回 B班: 第3部 第3章 第1幕（encounters-c11a.js）
import { ENCOUNTERS_C11A, FIXED_C11A, ZONE_BG_C11A } from './encounters-c11a.js';
// 第102回 B班: 第3部 第3章 第2幕（encounters-c11b.js）
import { ENCOUNTERS_C11B, FIXED_C11B, ZONE_BG_C11B } from './encounters-c11b.js';
// 第103回 B班: 第3部 第3章 第3幕（encounters-c11c.js）
import { ENCOUNTERS_C11C, FIXED_C11C, ZONE_BG_C11C } from './encounters-c11c.js';
// 第104回 B班: 第3部 第3章 第4幕（encounters-c11d.js）
import { ENCOUNTERS_C11D, FIXED_C11D, ZONE_BG_C11D } from './encounters-c11d.js';
// 第4部 第1章 第1幕（B班。encounters-c12a.js）
import { ENCOUNTERS_C12A, FIXED_C12A, ZONE_BG_C12A } from './encounters-c12a.js';
// 第4部 第1章 第2幕（B班。encounters-c12b.js）
import { ENCOUNTERS_C12B, FIXED_C12B, ZONE_BG_C12B } from './encounters-c12b.js';
// 第4部 第1章 第3幕（B班。encounters-c12c.js）
import { ENCOUNTERS_C12C, FIXED_C12C, ZONE_BG_C12C } from './encounters-c12c.js';
// 第4部 第1章 第4幕（B班。encounters-c12d.js）
import { ENCOUNTERS_C12D, FIXED_C12D, ZONE_BG_C12D } from './encounters-c12d.js';
// 第4部 第2章 第1幕（B班。encounters-c13a.js）
import { ENCOUNTERS_C13A, FIXED_C13A, ZONE_BG_C13A } from './encounters-c13a.js';
// 第4部 第2章 第2幕（B班。encounters-c13b.js）
import { ENCOUNTERS_C13B, FIXED_C13B, ZONE_BG_C13B } from './encounters-c13b.js';
// 第4部 第2章 第3幕（B班。encounters-c13c.js）
import { ENCOUNTERS_C13C, FIXED_C13C, ZONE_BG_C13C } from './encounters-c13c.js';
// 第4部 第2章 第4幕（B班。encounters-c13d.js）
import { ENCOUNTERS_C13D, FIXED_C13D, ZONE_BG_C13D } from './encounters-c13d.js';
import { FIXED_C14A_GIFT } from './encounters-c14a-gift.js';
import { FIXED_C14B_FAIR } from './encounters-c14b-fair.js'; // 第146回 A班: 第2幕の 祭りの 軽い 戦い
// 第4部 第3章 第1幕（B班。encounters-c14a.js）
import { ENCOUNTERS_C14A, FIXED_C14A, ZONE_BG_C14A } from './encounters-c14a.js';
import { ENCOUNTERS_C14B, FIXED_C14B, ZONE_BG_C14B } from './encounters-c14b.js'; // 第2幕
import { ENCOUNTERS_C14C, FIXED_C14C, ZONE_BG_C14C } from './encounters-c14c.js'; // 第3幕
import { ENCOUNTERS_C14D, FIXED_C14D, ZONE_BG_C14D } from './encounters-c14d.js'; // 第4幕
import { ENCOUNTERS_C15A, FIXED_C15A, ZONE_BG_C15A } from './encounters-c15a.js'; // 第5部 第1章 第1幕
import { FIXED_FD } from './family-dungeon.js';
import { ENCOUNTERS_C15B, FIXED_C15B, ZONE_BG_C15B } from './encounters-c15b.js'; // 第2幕
import { ENCOUNTERS_C15C, FIXED_C15C, ZONE_BG_C15C } from './encounters-c15c.js'; // 第3幕
import { ENCOUNTERS_C15D, FIXED_C15D, ZONE_BG_C15D } from './encounters-c15d.js'; // 第4幕
import { ENCOUNTERS_C16A, FIXED_C16A, ZONE_BG_C16A } from './encounters-c16a.js'; // 第2章 第1幕
import { ENCOUNTERS_C16B, ENCOUNTERS_C16C, FIXED_C16B, FIXED_C16C, ZONE_BG_C16BC } from './encounters-c16bc.js'; // 第2章 第2幕・第3幕
import { ENCOUNTERS_C16D, FIXED_C16D, ZONE_BG_C16D } from './encounters-c16d.js'; // 第2章 第4幕
import { ENCOUNTERS_C17A, FIXED_C17A, ZONE_BG_C17A } from './encounters-c17a.js'; // 第3章
import { ENCOUNTERS_C17B, FIXED_C17B, ZONE_BG_C17B } from './encounters-c17b.js'; // 第3章
import { ENCOUNTERS_C17C, FIXED_C17C, ZONE_BG_C17C } from './encounters-c17c.js'; // 第3章
import { ENCOUNTERS_C17D, FIXED_C17D, ZONE_BG_C17D } from './encounters-c17d.js'; // 第3章
import { ENCOUNTERS_C18A, FIXED_C18A, ZONE_BG_C18A } from './encounters-c18a.js'; // 第6部
import { FIXED_C18B_WATCH } from './encounters-c18b-watch.js'; // 夜の 山番
import { FIXED_C18C_WATCH } from './encounters-c18c-watch.js'; // 夜の 屋根番
import { ENCOUNTERS_C18B, FIXED_C18B, ZONE_BG_C18B } from './encounters-c18b.js'; // 第6部
import { ENCOUNTERS_C18C, FIXED_C18C, ZONE_BG_C18C } from './encounters-c18c.js'; // 第6部
import { ENCOUNTERS_C18D, FIXED_C18D, ZONE_BG_C18D } from './encounters-c18d.js'; // 第6部
import { ENCOUNTERS_C19A, FIXED_C19A, ZONE_BG_C19A } from './encounters-c19a.js'; // 第6部 第2章
import { ENCOUNTERS_C19B, FIXED_C19B, ZONE_BG_C19B } from './encounters-c19b.js';
// 第37回 A: サファラ闘技場の ランク戦（3連戦）
import { FIXED_ARENA } from './encounters-arena.js';
// 第38回 B: 職業の試練（師しょうのまぼろし）
import { FIXED_TRIAL } from './monsters-trial.js';
import { FIXED_RIVAL } from './rivals-r88.js';

export const ENCOUNTER_TABLES = {
  outskirts: [
    { w: 6, group: [['pururin', 1, 2]] },
    { w: 4, group: [['tsunousagi', 1, 2]] },
    { w: 3, group: [['kobushi', 1, 2]] },
    { w: 2, group: [['pururin', 1, 1], ['tsunousagi', 1, 1]] },
    // あたらしい 仲間モンスター（monsters-r23.js）
    { w: 2, group: [['donguri', 1, 2]] },
  ],
  plains: [
    { w: 4, group: [['pururin', 2, 3]] },
    { w: 3, group: [['koumorin', 1, 3]] },
    { w: 3, group: [['goblin', 1, 2]] },
    { w: 2, group: [['pururin_beth', 1, 2]] },
    { w: 2, group: [['goblin', 1, 1], ['koumorin', 1, 2]] },
    { w: 1, group: [['tsunousagi', 2, 3]] },
    { w: 2, group: [['hana_pururin', 1, 2], ['pururin', 0, 1]] },
  ],
  forest: [
    { w: 4, group: [['frog', 2, 3]] },
    { w: 3, group: [['wolf', 1, 3]] },
    { w: 3, group: [['lamp', 1, 3]] },
    { w: 3, group: [['nemuri', 1, 3]] },
    { w: 2, group: [['wolf', 1, 2], ['frog', 1, 2]] },
    { w: 2, group: [['karamizuta', 1, 2]] },
  ],
  swamp: [
    { w: 4, group: [['hedoron', 1, 2]] },
    { w: 3, group: [['frog', 2, 3]] },
    { w: 2, group: [['nemuri', 1, 2], ['hedoron', 1, 1]] },
  ],
  east: [
    { w: 4, group: [['armor_crab', 1, 3]] },
    { w: 3, group: [['ice_pururin', 1, 3]] },
    { w: 3, group: [['crow', 2, 3]] },
    { w: 2, group: [['wolf', 2, 3]] },
    { w: 2, group: [['crow', 1, 2], ['armor_crab', 1, 2]] },
    // めずらしい: ぷるりん騎士（monsters-rare.js）
    { w: 1, group: [['pururin_knight', 1, 1], ['ice_pururin', 0, 2]] },
  ],
  cave1: [
    { w: 4, group: [['skeleton', 2, 3]] },
    { w: 3, group: [['dark_bat', 1, 3]] },
    { w: 2, group: [['rockman', 1, 1]] },
    { w: 2, group: [['shadow_mage', 1, 1], ['skeleton', 1, 2]] },
    { w: 2, group: [['koakuma', 1, 2], ['dark_bat', 0, 1]] },
  ],
  cave2: [
    { w: 3, group: [['skeleton', 2, 3]] },
    { w: 3, group: [['rockman', 1, 2], ['dark_bat', 0, 1]] },
    { w: 3, group: [['shadow_mage', 1, 2], ['dark_bat', 1, 2]] },
    { w: 2, group: [['dark_bat', 2, 4]] },
    { w: 2, group: [['buriki', 1, 2], ['koakuma', 0, 1]] },
  ],
  rare: [
    { w: 3, group: [['kirakira', 1, 1]] },
    { w: 1, group: [['kirakira', 1, 1], ['pururin', 1, 2]] },
  ],
};

// ストーリーで きまった たたかい
export const FIXED_ENCOUNTERS = {
  shadow_attack: { group: [['shadow_soldier', 2, 2]], bg: 'village_night', bgm: 'battle', canFlee: false },
  treant: { group: [['dark_treant', 1, 1]], bg: 'forest', bgm: 'boss', canFlee: false, boss: true },
  goldoon: { group: [['goldoon', 1, 1]], bg: 'cave_boss', bgm: 'boss', canFlee: false, boss: true },
};

// 地域ごとの バトルはいけい
export const ZONE_BG = {
  outskirts: 'grass', plains: 'grass', forest: 'forest', swamp: 'swamp', east: 'plains_east',
  cave1: 'cave', cave2: 'cave', rare: 'grass',
};

// 第2章
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_CH2);
Object.assign(FIXED_ENCOUNTERS, FIXED_CH2);
Object.assign(ZONE_BG, ZONE_BG_CH2);
// 夜の 出現表（night.js）
Object.assign(ENCOUNTER_TABLES, NIGHT_ENCOUNTERS);
Object.assign(ZONE_BG, NIGHT_ZONE_BG);
// 第3章
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_CH3);
Object.assign(FIXED_ENCOUNTERS, FIXED_CH3);
Object.assign(ZONE_BG, ZONE_BG_CH3);
// 第4章（昼と 夜で 出る 魔物が かわる ちいきも ある）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_CH4);
Object.assign(FIXED_ENCOUNTERS, FIXED_CH4);
Object.assign(ZONE_BG, ZONE_BG_CH4);
Object.assign(NIGHT_ZONES, NIGHT_ZONES_CH4);
// 第4章 Step 7「砂の底の神殿」（encounters-temple.js。昼と 夜の 区別は ない）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_TEMPLE);
Object.assign(FIXED_ENCOUNTERS, FIXED_TEMPLE);
Object.assign(ZONE_BG, ZONE_BG_TEMPLE);
// 第4章クリアの あとの より道: 古代の大迷宮・たのまれごとの 強い 魔物（encounters-lab.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_LAB);
Object.assign(FIXED_ENCOUNTERS, FIXED_LAB);
// 第39回 C・第41回: お仕事いらい板の たのまれごとの 軽い 戦い（encounters-family.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_FAMILY);
// より道 2.0（qv-encounters.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_QV);
Object.assign(FIXED_ENCOUNTERS, FIXED_NUSHI); // 第139回 M1: 幻の主
// 職業クエスト 2.0（jq-encounters.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_JQ);
Object.assign(ZONE_BG, ZONE_BG_LAB);
// 第5章 Step 2「星の塔」（encounters-ch5.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_CH5);
Object.assign(FIXED_ENCOUNTERS, FIXED_CH5);
Object.assign(ZONE_BG, ZONE_BG_CH5);
// 第5章 Step 3・4「クモイ地方・しずみゆく島の古い神殿」・ガイアイーター（encounters-kumoi.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_KUMOI);
Object.assign(FIXED_ENCOUNTERS, FIXED_KUMOI);
Object.assign(ZONE_BG, ZONE_BG_KUMOI);
// 第5章 Step 5「星読みの里・ノクトの思い出の迷宮」・ノクトの影（encounters-hoshiyomi.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_HOSHIYOMI);
Object.assign(FIXED_ENCOUNTERS, FIXED_HOSHIYOMI);
Object.assign(ZONE_BG, ZONE_BG_HOSHIYOMI);
// 第5章 Step 6・7「根の島・大地の神殿」・ノクト（1回目）（encounters-earth.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_EARTH);
Object.assign(FIXED_ENCOUNTERS, FIXED_EARTH);
Object.assign(FIXED_ENCOUNTERS, FIXED_ARENA);
Object.assign(FIXED_ENCOUNTERS, FIXED_TRIAL);
// 第88回 G3班: まぼろしの回廊の ライバル（data/rivals-r88.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_RIVAL);
Object.assign(ZONE_BG, ZONE_BG_EARTH);
// 第5章 Step 9: ノクト（本気）・魔王ソリトゥス（encounters-final.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_FINAL);
// 第5章 Step 8「影の城」・3人の まぼろし（encounters-phantom.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_PHANTOM);
Object.assign(FIXED_ENCOUNTERS, FIXED_PHANTOM);
Object.assign(ZONE_BG, ZONE_BG_PHANTOM);
// 第2部 第6章 Step 1・2「千年前」「時の祠」「時の遺跡」・サンドクロック・ギアドン（encounters-past.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_PAST);
Object.assign(FIXED_ENCOUNTERS, FIXED_PAST);
Object.assign(ZONE_BG, ZONE_BG_PAST);
// 第2部 第6章 Step 3・4「星めぐりの古道」・星くいのよる鳥・ペンデュラ（encounters-road.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_ROAD);
Object.assign(FIXED_ENCOUNTERS, FIXED_ROAD);
Object.assign(ZONE_BG, ZONE_BG_ROAD);
// 第2部 第6章 Step 5「止まった時計塔」・カリヨン（encounters-tokei.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_TOKEI);
Object.assign(FIXED_ENCOUNTERS, FIXED_TOKEI);
Object.assign(ZONE_BG, ZONE_BG_TOKEI);
// 第2部 第6章 Step 6「時計塔の心臓」・ゼンマイ・リオンの けいこ・時のまぼろし（encounters-tokei6.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_TOKEI6);
Object.assign(FIXED_ENCOUNTERS, FIXED_TOKEI6);
Object.assign(ZONE_BG, ZONE_BG_TOKEI6);
// 第2部 第7章 第1幕「緑の王国」・みどりの水の神殿・ウツボきょうだい・オクタリア（encounters-c7.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C7);
Object.assign(FIXED_ENCOUNTERS, FIXED_C7);
Object.assign(ZONE_BG, ZONE_BG_C7);
// 第2部 第7章 第2幕「海の紋章」・しずむ前の島の灯台・ジョリーホック号・ホック船長（encounters-c7s.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C7S);
Object.assign(FIXED_ENCOUNTERS, FIXED_C7S);
Object.assign(ZONE_BG, ZONE_BG_C7S);
// 第2部 第7章 第3幕「ひとりぼっちの星」・氷の竜の城・いばらの魔女マレフィナ・カイの影（encounters-c7i.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C7I);
Object.assign(FIXED_ENCOUNTERS, FIXED_C7I);
Object.assign(ZONE_BG, ZONE_BG_C7I);
// 第2部 第8章 第1幕「月の王宮の うらぎり」・月の王宮の 地下迷宮・オウムのイアゴン・大臣ジャハール（encounters-c8a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C8A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C8A);
Object.assign(ZONE_BG, ZONE_BG_C8A);
// 第2部 第8章 第2幕「よみの 青い火」・よみの 海底神殿・ペイニックと パニクル・よみの王ハデロス（encounters-c8b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C8B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C8B);
Object.assign(ZONE_BG, ZONE_BG_C8B);
// 第2部 第8章 第3幕「くろがねの 空中ようさい」・マジカメック・初代大魔王クッパード（encounters-c8c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C8C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C8C);
Object.assign(ZONE_BG, ZONE_BG_C8C);
// 第2部 第8章 第4幕「時のはざま」・時の門番フリーゾン・心の ためし・ソリトゥス（encounters-c8r.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C8R);
Object.assign(FIXED_ENCOUNTERS, FIXED_C8R);
Object.assign(ZONE_BG, ZONE_BG_C8R);
// 第3部 第1章 第1幕「星ふるえの夜」・3人組と スイトール1号・ホシモリの ともしびの ためし（encounters-c9a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C9A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C9A);
Object.assign(ZONE_BG, ZONE_BG_C9A);
// 第3部 第1章 第2幕「鉱山の底の先」・デデドン大王・やしきの 手下（encounters-c9b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C9B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C9B);
Object.assign(ZONE_BG, ZONE_BG_C9B);
// 第3部 第1章 第3幕「さかさのピラミッド」・ナゾカケ・ヒックリカエール2号（encounters-c9c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C9C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C9C);
Object.assign(ZONE_BG, ZONE_BG_C9C);
// 第3部 第1章 第4幕「星のはかば」・あそびたい魔人 ムウ（encounters-c9d.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C9D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C9D);
Object.assign(ZONE_BG, ZONE_BG_C9D);
// 第3部 第2章 第1幕「赤と緑」・2人の 中ボス（encounters-c10a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C10A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C10A);
Object.assign(ZONE_BG, ZONE_BG_C10A);
// 第3部 第2章 第2幕「青と白」・2人の 中ボス・見はりの 戦い（encounters-c10b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C10B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C10B);
Object.assign(ZONE_BG, ZONE_BG_C10B);
// 第3部 第2章 第3幕「紫と、うばわれた音」・たいさ・アルゴル（encounters-c10c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C10C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C10C);
Object.assign(ZONE_BG, ZONE_BG_C10C);
// 第3部 第2章 第4幕「金の音と、星の橋」の 門の 番人・ミラーレ（encounters-c10d.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_C10D);
// 第3部 第3章 第1幕「星の船と、星座の島」の 魔物・星座のけもの・いかり船長（encounters-c11a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C11A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C11A);
Object.assign(ZONE_BG, ZONE_BG_C11A);
// 第3部 第3章 第2幕「月の都と、名前のランプ」の 魔物・ランプの番人・月のむかえ オボロ（encounters-c11b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C11B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C11B);
Object.assign(ZONE_BG, ZONE_BG_C11B);
// 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」の 魔物・バラバラン3号・近衛の隊長エース（encounters-c11c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C11C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C11C);
Object.assign(ZONE_BG, ZONE_BG_C11C);
// 第3部 第3章 第4幕「かがやきの女王と、八つめの音」の 魔物・鏡と月の使い・かがやきの女王ポラリス（encounters-c11d.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C11D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C11D);
Object.assign(ZONE_BG, ZONE_BG_C11D);
// 第4部 第1章 第1幕「流れついた手紙」の 魔物・ポケット団・大ダコ（encounters-c12a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C12A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C12A);
Object.assign(ZONE_BG, ZONE_BG_C12A);
// 第4部 第1章 第2幕「大うずの帯」の 魔物・ヌルリと ニュルリ・海の魔女ウズーラ（encounters-c12b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C12B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C12B);
Object.assign(ZONE_BG, ZONE_BG_C12B);
// 第4部 第1章 第3幕「水をためる国」の 魔物・バブルボーイ・ワイダムマシン（encounters-c12c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C12C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C12C);
Object.assign(ZONE_BG, ZONE_BG_C12C);
// 第4部 第1章 第4幕「みなもとの約束」の 魔物・ポケット団 ふたたび・水のみ竜 ガブリュウ（encounters-c12d.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C12D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C12D);
Object.assign(ZONE_BG, ZONE_BG_C12D);
// 第4部 第2章 第1幕「食べ物の国」の 魔物・つまみぐい 3きょうだい・みどりの グリンチョ（encounters-c13a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C13A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C13A);
Object.assign(ZONE_BG, ZONE_BG_C13A);
// 第4部 第2章 第2幕「明かりの国」の 魔物・フランケボルト・ドラキュロン（encounters-c13b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C13B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C13B);
Object.assign(ZONE_BG, ZONE_BG_C13B);
// 第4部 第2章 第3幕「風の国」の 魔物・空とぶ猿の兵たち・ウエスティア（encounters-c13c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C13C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C13C);
Object.assign(ZONE_BG, ZONE_BG_C13C);
// 第4部 第2章 第4幕「四つの王の約束」の 魔物・ポケット団・ほしがりの影（encounters-c13d.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C13D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C13D);
Object.assign(ZONE_BG, ZONE_BG_C13D);
// 第4部 第3章 第1幕「霧の向こう」の 魔物・ガブロク・フエフキン（encounters-c14a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C14A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C14A);
Object.assign(ZONE_BG, ZONE_BG_C14A);
// 第140回 A班: 第4部 第3章 第1幕の おみやげ集めの 少し 強めの 魔物（encounters-c14a-gift.js）
Object.assign(FIXED_ENCOUNTERS, FIXED_C14A_GIFT);
Object.assign(FIXED_ENCOUNTERS, FIXED_C14B_FAIR);
// 第2幕「五つめの国」の 魔物・大ガチョウ・ガリガン（encounters-c14b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C14B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C14B);
Object.assign(ZONE_BG, ZONE_BG_C14B);
// 第3幕「四つのほしがり」の 魔物・ほしがり 4たい（encounters-c14c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C14C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C14C);
Object.assign(ZONE_BG, ZONE_BG_C14C);
// 第4幕「わけあう日」の 魔物・大きなほしがり（encounters-c14d.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C14D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C14D);
Object.assign(ZONE_BG, ZONE_BG_C14D);
// 第5部 第1章 第1幕「大きな足跡」の 魔物・大ガニ・ヤドロック（encounters-c15a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C15A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C15A);
Object.assign(ZONE_BG, ZONE_BG_C15A);
// 第2幕「草の海」の 魔物・オオツバサ・ドスン（encounters-c15b.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C15B);
Object.assign(FIXED_ENCOUNTERS, FIXED_FD); // 家族ダンジョン
Object.assign(FIXED_ENCOUNTERS, FIXED_C15B);
Object.assign(ZONE_BG, ZONE_BG_C15B);
// 第3幕「ドンドコ村」の 魔物・からくりおり・船長（encounters-c15c.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C15C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C15C);
Object.assign(ZONE_BG, ZONE_BG_C15C);
// 第4幕「大あごの王」の 魔物・カゲバシリの長・大あごの王（encounters-c15d.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C15D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C15D);
Object.assign(ZONE_BG, ZONE_BG_C15D);
// 第2章 第1幕の 魔物・中ボス「ノボセ」（encounters-c16a.js）
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C16A);
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C16B, ENCOUNTERS_C16C); // 第2章 第2幕・第3幕
Object.assign(FIXED_ENCOUNTERS, FIXED_C16A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C16B, FIXED_C16C);
Object.assign(ZONE_BG, ZONE_BG_C16A);
Object.assign(ZONE_BG, ZONE_BG_C16BC);
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C16D); // 第2章 第4幕
Object.assign(FIXED_ENCOUNTERS, FIXED_C16D);
Object.assign(ZONE_BG, ZONE_BG_C16D);
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C17A); // 第3章
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C17B); // 第3章
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C17C); // 第3章
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C17D); // 第3章
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C18A); // 第6部
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C18B); // 第6部
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C18C); // 第6部
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C18D); // 第6部
Object.assign(ENCOUNTER_TABLES, ENCOUNTERS_C19A, ENCOUNTERS_C19B); // 第6部 第2章
Object.assign(FIXED_ENCOUNTERS, FIXED_C17A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C17B);
Object.assign(FIXED_ENCOUNTERS, FIXED_C17C);
Object.assign(FIXED_ENCOUNTERS, FIXED_C17D);
Object.assign(FIXED_ENCOUNTERS, FIXED_C18A);
Object.assign(FIXED_ENCOUNTERS, FIXED_C18B, FIXED_C18B_WATCH, FIXED_C18C, FIXED_C18C_WATCH, FIXED_C18D, FIXED_C19A, FIXED_C19B);
Object.assign(ZONE_BG, ZONE_BG_C17A);
Object.assign(ZONE_BG, ZONE_BG_C17B);
Object.assign(ZONE_BG, ZONE_BG_C17C);
Object.assign(ZONE_BG, ZONE_BG_C17D);
Object.assign(ZONE_BG, ZONE_BG_C18A);
Object.assign(ZONE_BG, ZONE_BG_C18B);
Object.assign(ZONE_BG, ZONE_BG_C18C);
Object.assign(ZONE_BG, ZONE_BG_C18D);
Object.assign(ZONE_BG, ZONE_BG_C19A, ZONE_BG_C19B);
hideC14a(ENCOUNTER_TABLES, ENCOUNTERS_C14A);
hideC14b(ENCOUNTER_TABLES, ENCOUNTERS_C14B);
hideC14c(ENCOUNTER_TABLES, ENCOUNTERS_C14C);
hideC14d(ENCOUNTER_TABLES, ENCOUNTERS_C14D);
hideC15a(ENCOUNTER_TABLES, ENCOUNTERS_C15A);
hideC15b(ENCOUNTER_TABLES, ENCOUNTERS_C15B);
hideC15c(ENCOUNTER_TABLES, ENCOUNTERS_C15C);
hideC15d(ENCOUNTER_TABLES, ENCOUNTERS_C15D);
hideC16a(ENCOUNTER_TABLES, ENCOUNTERS_C16A);
hideC16b(ENCOUNTER_TABLES, ENCOUNTERS_C16B);
hideC16c(ENCOUNTER_TABLES, ENCOUNTERS_C16C);
hideC16d(ENCOUNTER_TABLES, ENCOUNTERS_C16D);
hideC17a(ENCOUNTER_TABLES, ENCOUNTERS_C17A);
hideC17b(ENCOUNTER_TABLES, ENCOUNTERS_C17B);
hideC17c(ENCOUNTER_TABLES, ENCOUNTERS_C17C);
hideC17d(ENCOUNTER_TABLES, ENCOUNTERS_C17D);
hideC18a(ENCOUNTER_TABLES, ENCOUNTERS_C18A);
hideC18b(ENCOUNTER_TABLES, ENCOUNTERS_C18B);
hideC18c(ENCOUNTER_TABLES, ENCOUNTERS_C18C);
hideC18d(ENCOUNTER_TABLES, ENCOUNTERS_C18D);
hideC19a(ENCOUNTER_TABLES, ENCOUNTERS_C19A);
hideC19a(ENCOUNTER_TABLES, ENCOUNTERS_C19B, PART6_C19B_OPEN);

// 第67回 B: モンスター闘技場の 王者（色ちがい）を とうろく（画面でも 名前と 絵が 引けるように。data/monarena.js）
import './monarena.js';
