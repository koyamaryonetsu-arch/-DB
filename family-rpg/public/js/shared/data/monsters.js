// モンスターの データ
// str: こうげき力 / def: しゅび力 / agi: すばやさ / mag: まりょく
// resist: 属性や 状態異常の ききやすさ（1=ふつう 0=きかない 1.5=よわい）
// actions: [{w:重み, id:技ID or 'attack', cond:じょうけん}]
// turns: 1回の じゅんばんで こうどうする 回数（ボス用）
// speed: こうどうゲージの 速さの 倍率（ボス用。書かなければ ボスは 0.7。shared/battle.js の ATB）
// race: slime beast plant spirit undead material demon dragon（仲間に なった ときの 装備は companions.js の RACE_GEAR）
// hit: ふつうの 攻撃の みため（'slash' など。書かなければ 種族で きまる。render/enemyfx.js）
// drops: 落とす 物 { common: [品物, N], rare: [品物, N], boss: [品物] }（N回に 1回。くわしくは loot.js）

const ROCK_RESIST = { fire: 0.5, ice: 0.7, wind: 0.6, blast: 1.5, poison: 0, sleep: 0, confuse: 0.3, paralyze: 0.2 };
const METAL_RESIST = { fire: 0, ice: 0, wind: 0, blast: 0, bolt: 0, light: 0, dark: 0, void: 0.5, sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0, debuff: 0 };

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
import { MONSTERS_CH2 } from './monsters-ch2.js';
import { MONSTERS_TM } from './monsters-tm.js';
import { NIGHT_MONSTERS } from './night.js';
import { MONSTERS_RARE } from './monsters-rare.js';
import { MONSTERS_CH3 } from './monsters-ch3.js';
import { MONSTERS_CH4 } from './monsters-ch4.js';
import { MONSTERS_R23 } from './monsters-r23.js';
// 第4章 Step 7「砂の底の神殿とモルガナ」（monsters-temple.js）
import { MONSTERS_TEMPLE } from './monsters-temple.js';
import { MONSTERS_LAB } from './monsters-lab.js';
// 第37回 A: サファラ闘技場の 王者（数えない 形）
import { addArenaHidden } from './monsters-arena.js';
// 第38回 B: 職業の試練の 師しょうのまぼろし（数えない 形）
import { addTrialHidden } from './monsters-trial.js';
import { addRivalHidden } from './rivals-r88.js';
import { MONSTERS_CH5 } from './monsters-ch5.js';
import { MONSTERS_KUMOI, addGaiaParts } from './monsters-kumoi.js';
import { MONSTERS_HOSHIYOMI } from './monsters-hoshiyomi.js';
import { MONSTERS_EARTH, addEarthHidden } from './monsters-earth.js';
import { MONSTERS_FINAL } from './monsters-final.js';
import { MONSTERS_PHANTOM, addPhantomHidden } from './monsters-phantom.js';
import { MONSTERS_PAST } from './monsters-past.js';
import { MONSTERS_ROAD } from './monsters-road.js';
import { MONSTERS_TOKEI } from './monsters-tokei.js';
import { MONSTERS_TOKEI6, addTokei6Hidden } from './monsters-tokei6.js';
import { MONSTERS_C7, addC7Hidden } from './monsters-c7.js';
import { MONSTERS_C7S } from './monsters-c7s.js';
import { MONSTERS_C7I, addC7iHidden } from './monsters-c7i.js';
import { MONSTERS_C8A, addC8aHidden } from './monsters-c8a.js';
import { MONSTERS_C8B } from './monsters-c8b.js';
import { MONSTERS_C8C, addC8cHidden } from './monsters-c8c.js';
import { MONSTERS_C8R, addC8rHidden } from './monsters-c8r.js';
import { MONSTERS_C9A, addC9aHidden } from './monsters-c9a.js';
import { MONSTERS_C9B, addC9bHidden } from './monsters-c9b.js';
import { MONSTERS_C9C } from './monsters-c9c.js';
import { MONSTERS_C9D } from './monsters-c9d.js';
import { MONSTERS_C10A } from './monsters-c10a.js';
// 第95回 B班: 第3部 第2章 第2幕「青と白」（monsters-c10b.js）
import { MONSTERS_C10B } from './monsters-c10b.js';
// 第97回 B班: 第3部 第2章 第3幕「紫と、うばわれた音」（monsters-c10c.js）
import { MONSTERS_C10C } from './monsters-c10c.js';
// 第99回 B班: 第3部 第2章 第4幕「金の音と、星の橋」（monsters-c10d.js）
import { MONSTERS_C10D } from './monsters-c10d.js';
// 第101回 B班: 第3部 第3章 第1幕「星の船と、星座の島」（monsters-c11a.js）
import { MONSTERS_C11A } from './monsters-c11a.js';
// 第102回 B班: 第3部 第3章 第2幕「月の都と、名前のランプ」（monsters-c11b.js）
import { MONSTERS_C11B } from './monsters-c11b.js';
// 第103回 B班: 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」（monsters-c11c.js）
import { MONSTERS_C11C } from './monsters-c11c.js';
// 第104回 B班: 第3部 第3章 第4幕「かがやきの女王と、八つめの音」（monsters-c11d.js）
import { MONSTERS_C11D } from './monsters-c11d.js';
// 第4部 第1章 第1幕「流れついた手紙」（B班。monsters-c12a.js）
import { MONSTERS_C12A } from './monsters-c12a.js';
// 第4部 第1章 第2幕「大うずの帯」（B班。monsters-c12b.js）
import { MONSTERS_C12B, addC12bHidden } from './monsters-c12b.js';
// 第4部 第1章 第3幕「水をためる国」（B班。monsters-c12c.js）
import { MONSTERS_C12C, addC12cHidden } from './monsters-c12c.js';
// 第4部 第1章 第4幕「みなもとの約束」（B班。monsters-c12d.js）
import { MONSTERS_C12D, addC12dHidden } from './monsters-c12d.js';
// 第4部 第2章 第1幕「食べ物の国」（B班。monsters-c13a.js）
import { MONSTERS_C13A, addC13aHidden } from './monsters-c13a.js';
// 第4部 第2章 第2幕「明かりの国」（B班。monsters-c13b.js）
import { MONSTERS_C13B, addC13bHidden } from './monsters-c13b.js';
// 第4部 第2章 第3幕「風の国」（B班。monsters-c13c.js）
import { MONSTERS_C13C, addC13cHidden } from './monsters-c13c.js';
// 第4部 第2章 第4幕「四つの王の約束」（B班。monsters-c13d.js）
import { MONSTERS_C13D, addC13dHidden } from './monsters-c13d.js';
// 第4部 第3章 第1幕「霧の向こう」（B班。monsters-c14a.js）
import { MONSTERS_C14A, addC14aHidden } from './monsters-c14a.js';
import { MONSTERS_C14B, addC14bHidden } from './monsters-c14b.js'; // 第2幕「五つめの国」
import { MONSTERS_C14C } from './monsters-c14c.js'; // 第3幕「四つのほしがり」
import { MONSTERS_C14D } from './monsters-c14d.js'; // 第4幕「わけあう日」
import { MONSTERS_C15A } from './monsters-c15a.js'; // 第5部 第1章 第1幕「大きな足跡」
import { MONSTERS_FD, hideFd } from './family-dungeon.js';
import { MONSTERS_C15B } from './monsters-c15b.js'; // 第2幕「草の海」
import { MONSTERS_C15C } from './monsters-c15c.js'; // 第3幕「ドンドコ村」
import { MONSTERS_C15D } from './monsters-c15d.js'; // 第4幕「大あごの王」
import { MONSTERS_C16A } from './monsters-c16a.js'; // 第2章 第1幕
import { MONSTERS_C16B, MONSTERS_C16C } from './monsters-c16bc.js'; // 第2章 第2幕・第3幕
import { MONSTERS_C16D } from './monsters-c16d.js'; // 第2章 第4幕
import { MONSTERS_C17A } from './monsters-c17a.js'; // 第3章
import { MONSTERS_C17B } from './monsters-c17b.js'; // 第3章
import { MONSTERS_C17C } from './monsters-c17c.js'; // 第3章
import { MONSTERS_C17D } from './monsters-c17d.js'; // 第3章
import { MONSTERS_C18A } from './monsters-c18a.js'; // 第6部
import { MONSTERS_C18B } from './monsters-c18b.js'; // 第6部
import { MONSTERS_C18C } from './monsters-c18c.js'; // 第6部
import { MONSTERS_C18D } from './monsters-c18d.js'; // 第6部
import { MONSTERS_C19A } from './monsters-c19a.js'; // 第6部 第2章
import { MONSTERS_C19B } from './monsters-c19b.js';
// より道 2.0: 手配の 魔物 4体（数えない 形。qv-monsters.js）
import { addQvHidden } from './qv-monsters.js';
// 職業クエスト 2.0: クエストだけの ボス 6体（数えない 形。jq-monsters.js）
import { addJqHidden } from './jq-monsters.js';
import { MONSTERS_BOSS } from './monsters-boss.js';
// 第44回（ポケモン P1）: ポケモンの 魔物（配合と 進化で 生まれる。monsters-pokemon.js）
import { MONSTERS_POKEMON } from './monsters-pokemon.js';
// 第45回（ドラクエふう D1）: ドラクエふうの 魔物（配合で 生まれる。monsters-dqm.js）
import { MONSTERS_DQM } from './monsters-dqm.js';
// 第50回 D3: 景品で しか 会えない 魔物（monsters-prize.js）
import { MONSTERS_PRIZE } from './monsters-prize.js';
// 第139回 M1: はじめの 仲間の 進化 12しゅ（monsters-evo.js）
import { MONSTERS_EVO } from './monsters-evo.js';
// 第139回 M1: 配合だけで 会える 8しゅ（monsters-breed8.js）
import { MONSTERS_BREED8 } from './monsters-breed8.js';
import { MONSTERS_NUSHI, addNushiHidden } from './monsters-nushi.js';
// 第47回: 水の 属性（きまりで つける。data/water.js）
import { applyWater } from './water.js';
// 第110回 T班: 第3部の ボス 25戦の 数字（新しい 物さし。boss-r110.js）
import { applyBossR110Monsters } from './boss-r110.js';

export const MONSTERS = {
  pururin: {
    name: 'ぷるりん', lv: 1, hp: 8, mp: 0, str: 9, def: 4, agi: 5, mag: 0, exp: 2, gold: 3,
    race: 'slime', size: 's', resist: { bolt: 1.3, wind: 0.8 }, drops: { common: ['jelly', 4], rare: ['seed_hp', 384] },
    actions: [{ w: 1, id: 'attack' }],
    desc: 'ぷるぷるふるえる青いゼリーの魔物。いたずら好きだが弱い。',
  },
  tsunousagi: {
    name: 'ツノうさぎ', lv: 2, hp: 12, str: 12, def: 5, agi: 12, exp: 3, gold: 4,
    race: 'beast', size: 's', resist: { fire: 1.3, ice: 0.8 }, drops: { common: ['herb', 8], rare: ['bronze_spear', 64] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_horn' }],
    desc: 'ひたいのツノでつっこんでくるうさぎ。',
  },
  kobushi: {
    name: 'こぶしキノコ', lv: 2, hp: 14, str: 11, def: 7, agi: 4, exp: 4, gold: 5,
    race: 'plant', size: 's', resist: { fire: 1.5, wind: 0.8 }, drops: { common: ['herb', 8], rare: ['seed_str', 384] },
    actions: [{ w: 4, id: 'attack' }, { w: 1, id: 'm_sleep_powder' }],
    desc: '小さなこぶしでなぐってくるキノコ。ねむりの粉に注意。',
  },
  koumorin: {
    name: 'こうもりん', lv: 3, hp: 14, str: 17, def: 6, agi: 16, exp: 5, gold: 5,
    race: 'beast', size: 's', flying: true, resist: { wind: 1.5, dark: 0.7 }, drops: { common: ['herb', 8], rare: ['seed_agi', 384] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_drain' }],
    desc: 'ひらひら飛び回るこうもり。血を吸って元気になる。',
  },
  goblin: {
    name: 'いたずらゴブリン', lv: 4, hp: 25, str: 21, def: 9, agi: 10, exp: 8, gold: 12,
    race: 'demon', size: 'm', resist: { light: 1.4, ice: 1.2, dark: 0.7 }, drops: { common: ['herb', 6], rare: ['stone_axe', 64] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_rock_throw' }],
    desc: '石を投げてくるいたずら者。',
  },
  pururin_beth: {
    name: 'ぷるりんベス', lv: 4, hp: 20, mp: 12, str: 16, def: 8, agi: 8, mag: 12, exp: 7, gold: 8,
    race: 'slime', size: 's', resist: { fire: 0.5, ice: 1.5 }, drops: { common: ['jelly', 4], rare: ['seed_mag', 384] },
    actions: [{ w: 2, id: 'attack' }, { w: 1, id: 'mera' }],
    desc: '赤いぷるりん。メラを使う。',
  },
  shadow_soldier: {
    name: '影の兵', lv: 3, hp: 18, str: 15, def: 8, agi: 9, exp: 10, gold: 0,
    race: 'demon', size: 'm', resist: { dark: 0.5, light: 1.5 }, drops: { common: ['herb', 4], rare: ['seed_def', 384] },
    actions: [{ w: 1, id: 'attack' }],
    desc: '闇の魔道士が呼び出した影の兵士。',
  },
  frog: {
    name: 'どくどくガエル', lv: 5, hp: 30, str: 24, def: 12, agi: 11, exp: 11, gold: 9,
    race: 'beast', size: 's', resist: { poison: 0, ice: 1.3, bolt: 1.2, fire: 0.8 }, drops: { common: ['antidote', 5], rare: ['poison_knife', 64] },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_poison_lick' }],
    desc: '毒の舌を持つカエル。毒消し草を忘れずに。',
  },
  nemuri: {
    name: 'ねむりキノコ', lv: 5, hp: 31, str: 21, def: 13, agi: 6, exp: 10, gold: 8,
    race: 'plant', size: 's', resist: { fire: 1.5, sleep: 0 }, drops: { common: ['moonherb', 12], rare: ['pointy_hat', 64] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_sweet_breath' }],
    desc: 'あまい息でみんなをねむらせるキノコ。',
  },
  wolf: {
    name: 'はぐれウルフ', lv: 6, hp: 33, str: 26, def: 11, agi: 21, exp: 14, gold: 12,
    race: 'beast', size: 'm', resist: { fire: 1.3, ice: 0.7 }, drops: { common: ['herb', 6], rare: ['iron_claw', 64] },
    actions: [{ w: 6, id: 'attack' }, { w: 1, id: 'm_howl', cond: 'callHelp' }],
    desc: '群れからはぐれたオオカミ。素早く、仲間を呼ぶ。',
  },
  lamp: {
    name: 'ランプの精', lv: 6, hp: 25, mp: 24, str: 17, def: 9, agi: 14, mag: 18, exp: 13, gold: 16,
    race: 'spirit', size: 's', resist: { fire: 0.3, ice: 1.5 }, drops: { common: ['magic_water', 32], rare: ['flame_whip', 128] },
    actions: [{ w: 2, id: 'mera' }, { w: 1, id: 'gira' }, { w: 1, id: 'attack' }],
    desc: '古いランプに宿った炎の精霊。',
  },
  hedoron: {
    name: 'ヘドロン', lv: 6, hp: 37, str: 24, def: 15, agi: 7, exp: 13, gold: 10,
    race: 'slime', size: 'm', resist: { poison: 0, fire: 1.3, ice: 0.7 }, drops: { common: ['antidote', 5], rare: ['seed_hp', 288] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_poison_spray' }],
    desc: '沼に住むどろどろの魔物。毒をまき散らす。',
  },
  armor_crab: {
    name: 'よろいガニ', lv: 7, hp: 37, str: 30, def: 32, agi: 9, exp: 18, gold: 16,
    race: 'beast', size: 'm', resist: { fire: 1.5, ice: 0.5, bolt: 1.5 }, drops: { common: ['herb', 8], rare: ['iron_shield', 64] },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_pinch' }, { w: 1, id: 'm_harden' }],
    desc: '固いこうらのカニ。呪文やかぶと割りが効き目あり。',
  },
  ice_pururin: {
    name: 'ヒャドぷるりん', lv: 7, hp: 31, mp: 30, str: 22, def: 15, agi: 13, mag: 22, exp: 16, gold: 12,
    race: 'slime', size: 's', resist: { ice: 0, fire: 1.5 }, drops: { common: ['jelly', 4], rare: ['seed_mag', 288] },
    actions: [{ w: 2, id: 'hyado' }, { w: 2, id: 'attack' }],
    desc: '冷たい体のぷるりん。ヒャドを使う。',
  },
  crow: {
    name: '大ガラス', lv: 7, hp: 33, str: 30, def: 13, agi: 23, exp: 17, gold: 14,
    race: 'beast', size: 'm', flying: true, resist: { wind: 1.5, bolt: 1.2, dark: 0.7 }, drops: { common: ['herb', 6], rare: ['seed_agi', 192] },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_peck' }, { w: 1, id: 'm_gust' }],
    desc: '東の平原を飛び回る大きなカラス。',
  },
  skeleton: {
    name: 'がいこつ剣士', lv: 8, hp: 44, str: 35, def: 20, agi: 13, exp: 24, gold: 20,
    race: 'undead', size: 'm', resist: { fire: 1.5, light: 2, poison: 0, sleep: 0 }, drops: { common: ['holy_water', 8], rare: ['katana', 64] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_swing' }],
    desc: '洞窟をさまようがいこつの剣士。空裂斬がよく効く。',
  },
  dark_bat: {
    name: '闇コウモリ', lv: 8, hp: 35, str: 31, def: 15, agi: 25, exp: 22, gold: 16,
    race: 'beast', size: 's', flying: true, resist: { dark: 0.5, light: 1.5 }, drops: { common: ['herb', 6], rare: ['seed_agi', 288] },
    actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_drain' }, { w: 1, id: 'manusa' }],
    desc: '暗闇に住むこうもり。マヌーサでまどわせてくる。',
  },
  rockman: {
    name: '岩男', lv: 9, hp: 63, str: 39, def: 32, agi: 5, exp: 30, gold: 18,
    race: 'material', size: 'l', resist: ROCK_RESIST, drops: { common: ['star_shard', 8], rare: ['seed_def', 144] },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_boulder' }, { w: 1, id: 'm_harden' }],
    desc: '岩が動き出した魔物。爆発に弱い。',
  },
  shadow_mage: {
    name: '影の魔道士', lv: 9, hp: 42, mp: 60, str: 25, def: 16, agi: 15, mag: 30, exp: 28, gold: 30,
    race: 'demon', size: 'm', resist: { dark: 0.5, light: 1.5 }, drops: { common: ['magic_water', 12], rare: ['wizard_staff', 64] },
    actions: [{ w: 2, id: 'gira' }, { w: 2, id: 'hoimi', cond: 'allyHurt' }, { w: 1, id: 'rukani' }, { w: 1, id: 'attack' }],
    desc: 'ザルバに仕える影の魔法使い。仲間を回復する。',
  },
  rock_shard: {
    name: '岩のかけら', lv: 8, hp: 33, str: 36, def: 27, agi: 11, exp: 0, gold: 0,
    race: 'material', size: 's', resist: ROCK_RESIST,
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_boulder' }],
    desc: 'ゴルドーンの体からはがれた岩。',
  },
  kirakira: {
    name: 'きらきらぷるりん', lv: 8, hp: 4, mp: 10, str: 15, def: 255, agi: 80, mag: 10, exp: 320, gold: 12,
    race: 'slime', size: 's', metal: true, resist: METAL_RESIST, drops: { common: ['seed_agi', 24], rare: ['swift_ring', 64] },
    actions: [{ w: 3, id: 'm_flee' }, { w: 2, id: 'attack' }, { w: 1, id: 'mera' }],
    desc: 'めったに会えない銀色のぷるりん。とても固く、すぐ逃げる。倒せばたくさんの経験値！',
  },

  // ───── はいごうで うまれる まもの（やせいには いない） ─────
  king_pururin: {
    name: 'キングぷるりん', lv: 18, hp: 220, mp: 40, str: 60, def: 50, agi: 22, mag: 40, exp: 0, gold: 0, breedOnly: true,
    race: 'slime', size: 'l', resist: { fire: 0.8, ice: 0.8, bolt: 1.3 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_king_press' }],
    desc: 'ぷるりんたちの王様。大きな体でのしかかる。',
  },
  fuwari: {
    name: 'ふわりん', lv: 12, hp: 90, mp: 60, str: 35, def: 30, agi: 38, mag: 40, exp: 0, gold: 0, breedOnly: true,
    race: 'slime', size: 's', flying: true, resist: { wind: 0.5, fire: 1.3 },
    actions: [{ w: 2, id: 'attack' }, { w: 1, id: 'hoimi' }],
    desc: 'ふわふわういているクラゲのようなぷるりん。回復が得意。',
  },
  chibi_dragon: {
    name: 'ちびドラゴン', lv: 15, hp: 150, mp: 30, str: 58, def: 45, agi: 36, mag: 30, exp: 0, gold: 0, breedOnly: true,
    race: 'dragon', size: 'm', resist: { fire: 0.5, ice: 1.3 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_fire_breath' }],
    desc: '炎をはく小さなドラゴン。育つととても強くなる。',
  },
  golem: {
    name: 'ストーンゴーレム', lv: 18, hp: 260, str: 70, def: 70, agi: 12, exp: 0, gold: 0, breedOnly: true,
    race: 'material', size: 'l', resist: { fire: 0.7, ice: 0.8, blast: 1.4, sleep: 0, poison: 0 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_stomp' }],
    desc: '岩でできたきょじん。とても固くて力持ち。',
  },
  star_panther: {
    name: '星形パンサー', lv: 16, hp: 160, str: 68, def: 40, agi: 70, exp: 0, gold: 0, breedOnly: true,
    race: 'beast', size: 'm', resist: { light: 0.5, dark: 1.3 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_pounce' }],
    desc: '背中に星の模様がある、風のように速いけもの。',
  },
  demon_knight: {
    name: '悪魔の騎士', lv: 17, hp: 180, mp: 20, str: 72, def: 55, agi: 34, exp: 0, gold: 0, breedOnly: true,
    race: 'demon', size: 'm', resist: { dark: 0.5, light: 1.5 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_darkslash' }],
    desc: '闇のよろいをまとった騎士。剣の腕が立つ。',
  },
  chibi_treant: {
    name: 'ちびトレント', lv: 14, hp: 170, mp: 40, str: 45, def: 50, agi: 16, mag: 30, exp: 0, gold: 0, breedOnly: true,
    race: 'plant', size: 'm', resist: { fire: 1.5, wind: 0.7 },
    actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'm_branch_whip' }],
    desc: 'ささやきの森の主の子ども。体をいやす力がある。',
  },

  // ───── ボス ─────
  dark_treant: {
    name: 'ダークトレント', lv: 8, hp: 461, str: 33, def: 18, agi: 10, mag: 20, exp: 300, gold: 150,
    race: 'plant', size: 'xl', boss: true, turns: 1, speed: 0.75, drops: { boss: ['forest_necklace'] },
    resist: { fire: 1.5, wind: 0.7, sleep: 0, poison: 0.5, confuse: 0.2, blind: 0.5, silence: 0, paralyze: 0.2 },
    actions: [
      { w: 3, id: 'attack' }, { w: 2, id: 'm_branch_whip' }, { w: 1, id: 'm_pollen' },
      { w: 3, id: 'm_root_heal', cond: 'hpBelow:0.5', limit: 2 },
    ],
    phases: [
      { hpBelow: 0.5, msg: ['ダークトレントはいかりくるっている！', '枝がまがまがしくのびていく…！'], buff: { atk: 1.25 }, turns: 2, addActions: [{ w: 2, id: 'm_big_branch' }] },
    ],
    desc: '闇の力で暴れ出したささやきの森の主。',
  },
  goldoon: {
    name: 'ゴルドーン', lv: 12, hp: 1299, str: 45, def: 27, agi: 14, mag: 25, exp: 1200, gold: 600,
    race: 'material', size: 'xl', boss: true, turns: 2, speed: 0.74, drops: { boss: ['rock_bangle'] },
    resist: { fire: 0.5, ice: 1.0, wind: 0.75, blast: 1.5, bolt: 1.0, sleep: 0, poison: 0, confuse: 0.1, blind: 0.3, silence: 0, paralyze: 0 },
    actions: [
      { w: 3, id: 'attack' }, { w: 2, id: 'm_rock_crush' }, { w: 2, id: 'm_stomp' }, { w: 1, id: 'm_inhale', cond: 'notRecent:m_inhale' },
    ],
    phases: [
      { hpBelow: 0.6, msg: ['ゴルドーンがほえた！'], summon: ['rock_shard', 'rock_shard'] },
      { hpBelow: 0.3, msg: ['ゴルドーンの体がくずれ始めた！', '守備力が下がった！'], debuff: { def: 0.7 }, addActions: [{ w: 2, id: 'm_inhale', cond: 'notRecent:m_inhale' }] },
    ],
    desc: 'なげきの洞窟にねむっていた岩のまじゅう。守り星の石の力で目覚めさせられた。',
  },
};
Object.assign(MONSTERS, MONSTERS_CH2, MONSTERS_TM);
// 夜の 魔物（night.js）
Object.assign(MONSTERS, NIGHT_MONSTERS);
// めずらしい 強い 魔物（monsters-rare.js: ぷるりん騎士・ヴァルドラゴン など）
Object.assign(MONSTERS, MONSTERS_RARE);
// 第3章「星の竜がねむる山」
Object.assign(MONSTERS, MONSTERS_CH3);
// 第4章「砂の海にしずむ星」（monsters-ch4.js）
Object.assign(MONSTERS, MONSTERS_CH4);
// あたらしい 仲間モンスター（monsters-r23.js: どんぐりん・ぷるりんタワー・いかずちドラゴン など）
Object.assign(MONSTERS, MONSTERS_R23);
// 第4章 Step 7「砂の底の神殿」の 魔物と モルガナ（monsters-temple.js）
Object.assign(MONSTERS, MONSTERS_TEMPLE);
// 第4章クリアの あとの より道: 古代の大迷宮の ボス（monsters-lab.js）
Object.assign(MONSTERS, MONSTERS_LAB);
// 第5章 Step 2「星の塔」の 魔物と 星の番人アルゴス（monsters-ch5.js）
Object.assign(MONSTERS, MONSTERS_CH5);
// 第5章 Step 3・4「クモイ地方・しずみゆく島の古い神殿」の 魔物と ガイアイーター（部位は 数えない 形。monsters-kumoi.js）
Object.assign(MONSTERS, MONSTERS_KUMOI);
// 第5章 Step 5「星読みの里・ノクトの思い出の迷宮」の 魔物と ノクトの影（monsters-hoshiyomi.js）
Object.assign(MONSTERS, MONSTERS_HOSHIYOMI);
// 第5章 Step 6・7「根の島・大地の神殿」の 魔物と ノクト（1回目。分身は 数えない 形。monsters-earth.js）
Object.assign(MONSTERS, MONSTERS_EARTH);
// 第5章 Step 9「星のない広間」の ノクト（本気）と 魔王ソリトゥス（monsters-final.js）
Object.assign(MONSTERS, MONSTERS_FINAL);
addEarthHidden(MONSTERS);
// 第5章 Step 8「影の城」の 魔物と 3人の まぼろし（まぼろしの 手下は 数えない 形。monsters-phantom.js）
Object.assign(MONSTERS, MONSTERS_PHANTOM);
addPhantomHidden(MONSTERS);
// 第2部 第6章 Step 1・2「千年前」「時の祠」「時の遺跡」の 魔物と サンドクロック・ギアドン（monsters-past.js）
Object.assign(MONSTERS, MONSTERS_PAST);
// 第2部 第6章 Step 3・4「星めぐりの古道」の 魔物と 星くいのよる鳥・ペンデュラ（monsters-road.js）
Object.assign(MONSTERS, MONSTERS_ROAD);
// 第2部 第6章 Step 5「止まった時計塔」の 魔物と カリヨン（monsters-tokei.js）
Object.assign(MONSTERS, MONSTERS_TOKEI);
// 第2部 第6章 Step 6「時計塔の心臓」の 魔物と ゼンマイ（歯車・リオンの けいこ・時のまぼろしは 数えない 形。monsters-tokei6.js）
Object.assign(MONSTERS, MONSTERS_TOKEI6);
addTokei6Hidden(MONSTERS);
// 第2部 第7章 第1幕「緑の王国」の 手下の 魔物・ウツボきょうだい・オクタリア（声の貝は 数えない 形。monsters-c7.js）
Object.assign(MONSTERS, MONSTERS_C7);
addC7Hidden(MONSTERS);
// 第2部 第7章 第2幕「海の紋章」の 手下の 魔物・ジョリーホック号・ホック船長（monsters-c7s.js）
Object.assign(MONSTERS, MONSTERS_C7S);
// 第2部 第7章 第3幕「ひとりぼっちの星」の 手下の 魔物・いばらの魔女マレフィナ（いばらのかべ）・カイの影（monsters-c7i.js）
Object.assign(MONSTERS, MONSTERS_C7I);
addC7iHidden(MONSTERS);
// 第2部 第8章 第1幕「月の王宮の うらぎり」の 手下の 魔物・オウムのイアゴン・大臣ジャハール（へびのつえ・黒いランプ）（monsters-c8a.js）
Object.assign(MONSTERS, MONSTERS_C8A);
// 第2部 第8章 第2幕「よみの 青い火」の 手下の 魔物・ペイニックと パニクル・よみの王ハデロス（monsters-c8b.js）
Object.assign(MONSTERS, MONSTERS_C8B);
// 第2部 第8章 第3幕「くろがねの 空中ようさい」の 手下の 魔物・マジカメック・初代大魔王クッパード（橋のオノ）（monsters-c8c.js）
Object.assign(MONSTERS, MONSTERS_C8C);
addC8cHidden(MONSTERS);
// 第2部 第8章 第4幕「時のはざま」の 手下の 魔物・時の門番フリーゾン・ソリトゥス（心の ためしの 敵）（monsters-c8r.js）
Object.assign(MONSTERS, MONSTERS_C8R);
addC8rHidden(MONSTERS);
// 第3部 第1章 第1幕「星ふるえの夜」の 魔物・スイトール1号（すいこみ口）・ホシモリ（monsters-c9a.js）
Object.assign(MONSTERS, MONSTERS_C9A);
addC9aHidden(MONSTERS);
// 第3部 第1章 第2幕「鉱山の底の先」の 魔物・デデドン大王（皿）（monsters-c9b.js）
Object.assign(MONSTERS, MONSTERS_C9B);
addC9bHidden(MONSTERS);
// 第3部 第1章 第3幕「さかさのピラミッド」の 魔物・ナゾカケ・ヒックリカエール2号（monsters-c9c.js）
Object.assign(MONSTERS, MONSTERS_C9C);
// 第3部 第1章 第4幕「星のはかば」の 魔物・あそびたい魔人 ムウ（monsters-c9d.js）
Object.assign(MONSTERS, MONSTERS_C9D);
// 第3部 第2章 第1幕「赤と緑」の 魔物・中ボス 2人（monsters-c10a.js）
Object.assign(MONSTERS, MONSTERS_C10A);
// 第3部 第2章 第2幕「青と白」の 魔物・中ボス 2人・まぼろし（monsters-c10b.js）
Object.assign(MONSTERS, MONSTERS_C10B);
// 第3部 第2章 第3幕「紫と、うばわれた音」の 魔物・たいさ・アルゴル（monsters-c10c.js）
Object.assign(MONSTERS, MONSTERS_C10C);
// 第3部 第2章 第4幕「金の音と、星の橋」の 門の 番人・ミラーレ・うつし身（monsters-c10d.js）
Object.assign(MONSTERS, MONSTERS_C10D);
// 第3部 第3章 第1幕「星の船と、星座の島」の 魔物・星座のけもの・いかり船長（monsters-c11a.js）
Object.assign(MONSTERS, MONSTERS_C11A);
// 第3部 第3章 第2幕「月の都と、名前のランプ」の 魔物・ランプの番人・月のむかえ オボロ・天人（monsters-c11b.js）
Object.assign(MONSTERS, MONSTERS_C11B);
// 第3部 第3章 第3幕「はかりの回ろうと、ふたつの光」の 魔物・バラバラン3号・近衛の隊長エース・へいたい（monsters-c11c.js）
Object.assign(MONSTERS, MONSTERS_C11C);
// 第3部 第3章 第4幕「かがやきの女王と、八つめの音」の 魔物・鏡と月の使い・かがやきの女王ポラリス（monsters-c11d.js）
Object.assign(MONSTERS, MONSTERS_C11D);
// 第4部 第1章 第1幕「流れついた手紙」の 魔物・ポケット団・大ダコ（monsters-c12a.js）
Object.assign(MONSTERS, MONSTERS_C12A);
// 第4部 第1章 第2幕「大うずの帯」の 魔物・ヌルリと ニュルリ・海の魔女ウズーラ（monsters-c12b.js）
Object.assign(MONSTERS, MONSTERS_C12B);
addC12bHidden(MONSTERS);
// 第4部 第1章 第3幕「水をためる国」の 魔物・バブルボーイ・ワイダムマシン（monsters-c12c.js）
Object.assign(MONSTERS, MONSTERS_C12C);
addC12cHidden(MONSTERS);
// 第4部 第1章 第4幕「みなもとの約束」の 魔物・ポケットロボ（と 出て くる 3人）・水のみ竜 ガブリュウ（monsters-c12d.js）
Object.assign(MONSTERS, MONSTERS_C12D);
addC12dHidden(MONSTERS);
// 第4部 第2章 第1幕「食べ物の国」の 魔物・つまみぐい 3きょうだい・みどりの グリンチョ（monsters-c13a.js）
Object.assign(MONSTERS, MONSTERS_C13A);
addC13aHidden(MONSTERS);
// 第4部 第2章 第2幕「明かりの国」の 魔物・城の門番 フランケボルト・夜の伯爵 ドラキュロン（monsters-c13b.js。こうもり・顔を かくした えは 数えない 形）
Object.assign(MONSTERS, MONSTERS_C13B);
addC13bHidden(MONSTERS);
// 第4部 第2章 第3幕「風の国」の 魔物・空とぶ猿の兵たち・西の魔女 ウエスティア（monsters-c13c.js。ほうきが おれた えは 数えない 形）
Object.assign(MONSTERS, MONSTERS_C13C);
addC13cHidden(MONSTERS);
// 第4部 第2章 第4幕「四つの王の約束」の 魔物・ポケット団・ほしがりの影（monsters-c13d.js。湖へ にげる えは 数えない 形）
Object.assign(MONSTERS, MONSTERS_C13D);
addC13dHidden(MONSTERS);
// 第4部 第3章 第1幕「霧の向こう」の 魔物・ガブロク・フエフキン（monsters-c14a.js。ガブロクが 呼ぶ 子ネズミは 数えない 形）
Object.assign(MONSTERS, MONSTERS_C14A);
// 第2幕「五つめの国」（金の卵・金のひなは 数えない 形）
Object.assign(MONSTERS, MONSTERS_C14B);
Object.assign(MONSTERS, MONSTERS_C14C); // 第3幕「四つのほしがり」
Object.assign(MONSTERS, MONSTERS_C14D); // 第4幕「わけあう日」
Object.assign(MONSTERS, MONSTERS_C15A); // 第5部 第1章 第1幕「大きな足跡」（大ガニの きょうだい・ヤドロック）
Object.assign(MONSTERS, MONSTERS_FD); // 家族ダンジョンの 主
Object.assign(MONSTERS, MONSTERS_C15B); // 第2幕「草の海」（オオツバサ・ドスン）
Object.assign(MONSTERS, MONSTERS_C15C); // 第3幕「ドンドコ村」（からくりおり・船長）
Object.assign(MONSTERS, MONSTERS_C15D); // 第4幕「大あごの王」（カゲバシリの長・大あごの王）
Object.assign(MONSTERS, MONSTERS_C16A); // 第5部 第2章 第1幕（中ボス「ノボセ」）
Object.assign(MONSTERS, MONSTERS_C16B, MONSTERS_C16C); // 第2章 第2幕・第3幕
Object.assign(MONSTERS, MONSTERS_C16D); // 第2章 第4幕
Object.assign(MONSTERS, MONSTERS_C17A); // 第3章
Object.assign(MONSTERS, MONSTERS_C17B); // 第3章
Object.assign(MONSTERS, MONSTERS_C17C); // 第3章
Object.assign(MONSTERS, MONSTERS_C17D); // 第3章
Object.assign(MONSTERS, MONSTERS_C18A); // 第6部
Object.assign(MONSTERS, MONSTERS_C18B); // 第6部
Object.assign(MONSTERS, MONSTERS_C18C); // 第6部
Object.assign(MONSTERS, MONSTERS_C18D); // 第6部
Object.assign(MONSTERS, MONSTERS_C19A, MONSTERS_C19B); // 第6部 第2章
addC14aHidden(MONSTERS);
addC14bHidden(MONSTERS);
// より道 2.0: 手配の 魔物（数えない 形。qv-monsters.js）
addQvHidden(MONSTERS);
// 職業クエスト 2.0: クエストだけの ボス（数えない 形。jq-monsters.js）
addJqHidden(MONSTERS);
addC8aHidden(MONSTERS);
addArenaHidden(MONSTERS);
addTrialHidden(MONSTERS);
// 第88回 G3班: まぼろしの回廊の ライバルの まぼろし（数えない 形。data/rivals-r88.js）
addRivalHidden(MONSTERS);
addGaiaParts(MONSTERS);
// ボス級（ランク SS）の 仲間。配合でしか 生まれない（monsters-boss.js。第35回）
Object.assign(MONSTERS, MONSTERS_BOSS);
// 第44回（ポケモン P1）: ポケモンの 魔物 19しゅ（配合と 進化で 生まれる。monsters-pokemon.js）
Object.assign(MONSTERS, MONSTERS_POKEMON);
// 第45回（ドラクエふう D1）: ドラクエふうの 魔物 11しゅ（配合で 生まれる。monsters-dqm.js）
Object.assign(MONSTERS, MONSTERS_DQM);
// 第50回 D3: 景品の よびぶえで 仲間に なる 魔物 6しゅ（monsters-prize.js）
Object.assign(MONSTERS, MONSTERS_PRIZE);
// 第139回 M1: はじめの 仲間の 進化 12しゅ（進化で 生まれる。monsters-evo.js）
Object.assign(MONSTERS, MONSTERS_EVO);
// 第139回 M1: 配合だけで 会える 8しゅ（monsters-breed8.js）
Object.assign(MONSTERS, MONSTERS_BREED8);
// 第139回 M1: 幻の主（仲間の すがた）と、戦う 相手の すがた（数えない 形）
Object.assign(MONSTERS, MONSTERS_NUSHI);
addNushiHidden(MONSTERS);
// 第47回: 水の 効きぐあい（resist.water）を きまりで つける。いちばん さいごに（数えない 形の 魔物も ふくめる。色ちがいは もとを うけつぐ）
applyWater(MONSTERS);
// 第110回 T班: 第3部の ボス 25戦の 数字を かさねる（新しい 物さし。boss-r110.js）
applyBossR110Monsters(MONSTERS);
hideC14a(MONSTERS, MONSTERS_C14A);
hideC14b(MONSTERS, MONSTERS_C14B);
hideC14c(MONSTERS, MONSTERS_C14C);
hideC14d(MONSTERS, MONSTERS_C14D);
hideC15a(MONSTERS, MONSTERS_C15A);
hideC15b(MONSTERS, MONSTERS_C15B);
hideFd(MONSTERS, MONSTERS_FD);
hideC15c(MONSTERS, MONSTERS_C15C);
hideC15d(MONSTERS, MONSTERS_C15D);
hideC16a(MONSTERS, MONSTERS_C16A);
hideC16b(MONSTERS, MONSTERS_C16B);
hideC16c(MONSTERS, MONSTERS_C16C);
hideC16d(MONSTERS, MONSTERS_C16D);
hideC17a(MONSTERS, MONSTERS_C17A);
hideC17b(MONSTERS, MONSTERS_C17B);
hideC17c(MONSTERS, MONSTERS_C17C);
hideC17d(MONSTERS, MONSTERS_C17D);
hideC18a(MONSTERS, MONSTERS_C18A);
hideC18b(MONSTERS, MONSTERS_C18B);
hideC18c(MONSTERS, MONSTERS_C18C);
hideC18d(MONSTERS, MONSTERS_C18D);
hideC19a(MONSTERS, MONSTERS_C19A);
hideC19a(MONSTERS, MONSTERS_C19B, PART6_C19B_OPEN);
