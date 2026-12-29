// どうぐ・そうびの データ
// type: use(つかう どうぐ) weapon armor shield head acc key(だいじなもの)
// weapon.cat: sword dagger axe staff spear claw fan whip bat boomerang
//   ムチは ふつうの 攻撃で 敵1グループ、ブーメランは 敵全体（2体め からは 少し 弱く なる。shared/battle.js の WEAPON_REACH）
// armor.armorType: cloth(だれでも) heavy(戦士) robe(僧侶/魔法使い/旅芸人) gi(武闘家/戦士/旅芸人)
// head.helm: true だと 戦士だけ
// rank: 装備の ランク（1〜10。下の EQUIP_RANKS）。star: 店では 買えない 1つ上の 品（宝箱・レアドロップ）
// unique: 1人 1つの 品（ボスが 落とす 物）。データを 合わせる ときに ふえすぎない
// rarity: レア度 0〜5（★の 数。items-rare.js の assignRarity が つける。店の 品は 0）

import { hideC14a } from '../maps/c14a-flags.js'; // 第141回: まだ 開いて いない 幕の 物を 一覧に 出さない
import { hideC14b } from '../maps/c14b-flags.js'; // 第146回: まだ 開いて いない 幕（第2幕）の 物を 一覧に 出さない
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
import { ITEMS_CH2 } from './items-ch2.js';
import { ITEMS_TM } from './items-tm.js';
import { NIGHT_ITEMS, NIGHT_ITEM_KANA } from './night.js';
import { SKY_ITEMS, SKY_ITEM_KANA } from './sky.js';
import { ITEMS_FORGE, FORGE_KANA, addUpgradeItems } from './items-forge.js';
import { ITEMS_CASINO, CASINO_KANA } from './items-casino.js';
import { RARE_ITEMS, RARE_ITEM_KANA } from './monsters-rare.js';
import { ESCAPE_ITEMS, ESCAPE_KANA } from './escape.js';
import { ITEMS_CH3, CH3_ITEM_KANA } from './items-ch3.js';
import { ITEMS_CH4, CH4_ITEM_KANA } from './items-ch4.js';
import { ITEMS_TEMPLE, TEMPLE_ITEM_KANA } from './items-temple.js';
import { ITEMS_LAB, LAB_ITEM_KANA } from './items-lab.js';
import { ITEMS_TOWER, TOWER_ITEM_KANA } from './items-tower.js';
import { ITEMS_KUMOI, KUMOI_ITEM_KANA } from './items-kumoi.js';
import { ITEMS_HOSHIYOMI, HOSHIYOMI_ITEM_KANA } from './items-hoshiyomi.js';
import { ITEMS_EARTH, EARTH_ITEM_KANA } from './items-earth.js';
import { ITEMS_FINAL, FINAL_ITEM_KANA } from './items-final.js';
import { ITEMS_PAST, PAST_ITEM_KANA } from './items-past.js';
import { ITEMS_ROAD, ROAD_ITEM_KANA } from './items-road.js';
import { ITEMS_TOKEI, TOKEI_ITEM_KANA } from './items-tokei.js';
import { ITEMS_TOKEI6, TOKEI6_ITEM_KANA } from './items-tokei6.js';
import { ITEMS_C7, C7_ITEM_KANA } from './items-c7.js';
import { ITEMS_C7S, C7S_ITEM_KANA } from './items-c7s.js';
import { ITEMS_C7I, C7I_ITEM_KANA } from './items-c7i.js';
import { ITEMS_C8A, C8A_ITEM_KANA } from './items-c8a.js';
import { ITEMS_C8B, C8B_ITEM_KANA } from './items-c8b.js';
import { ITEMS_C8C, C8C_ITEM_KANA } from './items-c8c.js';
import { ITEMS_C8R, C8R_ITEM_KANA } from './items-c8r.js';
import { ITEMS_C9A, C9A_ITEM_KANA } from './items-c9a.js';
import { ITEMS_C9B, C9B_ITEM_KANA } from './items-c9b.js';
import { ITEMS_C9C, C9C_ITEM_KANA } from './items-c9c.js';
import { ITEMS_C9D, C9D_ITEM_KANA } from './items-c9d.js';
import { ITEMS_C10A, C10A_ITEM_KANA } from './items-c10a.js';
// 第95回 B班: 第3部 第2章 第2幕（items-c10b.js）
import { ITEMS_C10B, C10B_ITEM_KANA } from './items-c10b.js';
// 第97回 B班: 第3部 第2章 第3幕（items-c10c.js）
import { ITEMS_C10C, C10C_ITEM_KANA } from './items-c10c.js';
// 第99回 B班: 第3部 第2章 第4幕（items-c10d.js）
import { ITEMS_C10D, C10D_ITEM_KANA } from './items-c10d.js';
// 第101回 B班: 第3部 第3章 第1幕（items-c11a.js）
import { ITEMS_C11A, C11A_ITEM_KANA } from './items-c11a.js';
// 第102回 B班: 第3部 第3章 第2幕（items-c11b.js）
import { ITEMS_C11B, C11B_ITEM_KANA } from './items-c11b.js';
// 第103回 B班: 第3部 第3章 第3幕（items-c11c.js）
import { ITEMS_C11C, C11C_ITEM_KANA } from './items-c11c.js';
// 第104回 B班: 第3部 第3章 第4幕（items-c11d.js）
import { ITEMS_C11D, C11D_ITEM_KANA } from './items-c11d.js';
// 第4部 第1章 第1幕（B班。items-c12a.js）
import { ITEMS_C12A, C12A_ITEM_KANA } from './items-c12a.js';
// 第4部 第1章 第2幕（B班。items-c12b.js）
import { ITEMS_C12B, C12B_ITEM_KANA } from './items-c12b.js';
// 第4部 第1章 第3幕（B班。items-c12c.js）
import { ITEMS_C12C, C12C_ITEM_KANA } from './items-c12c.js';
// 第4部 第1章 第4幕（B班。items-c12d.js … 第1章の 大事な 装備 みなもとの首飾り・素材）
import { ITEMS_C12D, C12D_ITEM_KANA } from './items-c12d.js';
// 第4部 第1章 第2幕（A班。だいじな 物 あわの首かざり。items-c12b-key.js）
import { ITEMS_C12B_KEY, C12B_KEY_KANA } from './items-c12b-key.js';
// 第4部 第1章 第4幕（A班。だいじな 物 約束のしるし（水）。items-c12d-key.js）
import { ITEMS_C12D_KEY, C12D_KEY_KANA } from './items-c12d-key.js';
// 第4部 第2章 第1幕（B班。items-c13a.js … ボスの 素材 グリンチョのごちそう袋。店は ランク 17 の まま）
import { ITEMS_C13A, C13A_ITEM_KANA } from './items-c13a.js';
// 第4部 第2章 第1幕（A班。だいじな 物 約束のしるし（実り）。items-c13a-key.js）
import { ITEMS_C13A_KEY, C13A_KEY_KANA } from './items-c13a-key.js';
// 第4部 第2章 第2幕（B班。items-c13b.js … 朝日のかけら・伯爵の黒いマント地。店は ランク 17 の まま）
import { ITEMS_C13B, C13B_ITEM_KANA } from './items-c13b.js';
// 第4部 第2章 第2幕（A班。だいじな 物 約束のしるし（明かり）・朝日のかけら。items-c13b-key.js）
import { ITEMS_C13B_KEY, C13B_KEY_KANA } from './items-c13b-key.js';
// 第4部 第2章 第3幕（B班。items-c13c.js … 魔女のほうきの柄。店は ランク 17 の まま。金のくつは A班の だいじな 物）
import { ITEMS_C13C, C13C_ITEM_KANA } from './items-c13c.js';
// 第4部 第2章 第3幕（A班。だいじな 物 約束のしるし（風）・金のくつ。items-c13c-key.js）
import { ITEMS_C13C_KEY, C13C_KEY_KANA } from './items-c13c-key.js';
// 第4部 第2章 第4幕（B班。items-c13d.js … 第2章の 大事な 装備 四つの約束の腕輪・ほしがりの影のかけら。新しい 店は なし）
import { ITEMS_C13D, C13D_ITEM_KANA } from './items-c13d.js';
// 第4部 第3章 第1幕（B班。items-c14a.js … 店の ランク 18 の 朝霧の 品・笛のかけら）
import { ITEMS_C14A, C14A_ITEM_KANA } from './items-c14a.js';
import { ITEMS_C14B, C14B_ITEM_KANA } from './items-c14b.js'; // 第2幕（豆の木の 品・祭りの 見た目装備・金の卵）
import { ITEMS_C14D, ITEMS_C14D_WAKEAU, C14D_ITEM_KANA } from './items-c14d.js'; // 第4幕（谷灯りの 品・わけあう日の 大事な 装備）
import { ITEMS_C15A, C15A_ITEM_KANA } from './items-c15a.js'; // 第5部 第1章 第1幕（店の ランク 20・海岸の 見た目装備・素材）
import { ITEMS_C15B, C15B_ITEM_KANA } from './items-c15b.js'; // 第5部 第1章 第2幕（草の海の 品・見た目の 品・素材）
import { ITEMS_C15C, C15C_ITEM_KANA } from './items-c15c.js'; // 第5部 第1章 第3幕（ドンドコ村の 品・見た目の 品）
import { ITEMS_FD, FD_ITEM_KANA } from './items-fd.js'; // 家族ダンジョンの 見た目装備
import { hideFd } from './family-dungeon.js';
import { ITEMS_C15D, C15D_ITEM_KANA } from './items-c15d.js'; // 第5部 第1章 第4幕（骨の谷の 品・見た目の 品）
import { ITEMS_C16A, C16A_ITEM_KANA } from './items-c16a.js'; // 第5部 第2章 第1幕（夏と 冬の 対の 品・見た目の 品）
import { ITEMS_C16B, ITEMS_C16C, ITEMS_C16BC_CRAFT, C16BC_ITEM_KANA } from './items-c16bc.js'; // 第2章 第2幕・第3幕（見た目の 品・合わせの品）
import { ITEMS_C16D, C16D_ITEM_KANA } from './items-c16d.js'; // 第2章 第4幕（光る 森の 品・見た目の 品）
import { ITEMS_C17A, C17A_ITEM_KANA } from './items-c17a.js'; // 第3章 第1幕（鉄の葉の 品・見た目の 品）
import { ITEMS_C17B, C17B_ITEM_KANA } from './items-c17b.js'; // 第3章 第2幕（見た目の 品・素材）
import { ITEMS_C17C, C17C_ITEM_KANA } from './items-c17c.js'; // 第3章 第3幕（店の 品・見た目の 品・合わせの品）
import { ITEMS_C17D, C17D_ITEM_KANA } from './items-c17d.js'; // 第3章 第4幕（見た目の 品・素材）
import { ITEMS_C18A, C18A_ITEM_KANA } from './items-c18a.js'; // 第6部 第1章 第1幕（店の 品・見た目の 品・合わせの品・素材）
import { ITEMS_C18B, C18B_ITEM_KANA } from './items-c18b.js'; // 第6部 第1章 第2幕（店の 品・見た目の 品・合わせの品・素材）
import { ITEMS_C18C, C18C_ITEM_KANA } from './items-c18c.js'; // 第6部 第1章 第3幕（店の 品・見た目の 品・合わせの品・素材）
import { ITEMS_C18D, C18D_ITEM_KANA } from './items-c18d.js'; // 第6部 第1章 第4幕（店の 品・見た目の 品・合わせの品・素材）
import { ITEMS_C19A, C19A_ITEM_KANA } from './items-c19a.js'; // 第6部 第2章 第1幕
import { ITEMS_C19B, C19B_ITEM_KANA } from './items-c19b.js'; // 第2幕
// より道 2.0: 職業の種・めずらしい 素材（qv-items.js）
import { ITEMS_QV, QV_ITEM_KANA } from './qv-items.js';
import { ITEMS_CASTLE, CASTLE_ITEM_KANA } from './items-castle.js';
// 第37回 A: サファラ闘技場の ごほうび
import { ITEMS_ARENA, ARENA_ITEM_KANA } from './items-arena.js';
import { POWDER_ITEMS, POWDER_KANA } from './friend-powder.js';
import { FIELD27_ITEMS, FIELD27_KANA } from './abilities-field27.js';
import { RARE_GEAR, RARE_GEAR_KANA, assignRarity } from './items-rare.js';
import { applyGearLooks } from './gear-looks.js';

export const ITEMS = {
  // ───── つかう どうぐ ─────
  herb: {
    name: '薬草', type: 'use', price: 8, target: 'ally', battle: true, field: true,
    effect: { type: 'heal', base: [30, 40], fixed: true },
    desc: 'HPを35ほど回復する薬草。',
  },
  antidote: {
    name: '毒消し草', type: 'use', price: 10, target: 'ally', battle: true, field: true,
    effect: { type: 'cure', statuses: ['poison'] },
    desc: '毒を消す草。',
  },
  moonherb: {
    name: '満月草', type: 'use', price: 25, target: 'ally', battle: true, field: true,
    effect: { type: 'cure', statuses: ['paralyze', 'sleep', 'confuse'] },
    desc: 'マヒ・ねむり・混乱を治す不思議な草。',
  },
  magic_water: {
    name: '魔法の聖水', type: 'use', price: 0, sell: 75, target: 'ally', battle: true, field: true,
    effect: { type: 'mpHeal', base: [20, 28] },
    desc: 'MPを25ほど回復する。とても貴重。',
  },
  holy_water: {
    name: '聖水', type: 'use', price: 20, target: 'self', battle: false, field: true,
    effect: { type: 'repel', seconds: 120 },
    desc: 'しばらくの間、弱いモンスターが寄ってこなくなる。',
  },
  return_wing: {
    name: '帰り道の羽', type: 'use', price: 25, target: 'self', battle: false, field: true,
    effect: { type: 'warp' },
    desc: '一度行った町や村へ、仲間とひとっ飛びでもどれる羽。',
  },
  smoke_ball: {
    name: 'けむり玉', type: 'use', price: 30, target: 'self', battle: true, field: false,
    effect: { type: 'escape' },
    desc: '戦いから必ず逃げられる。ボスには効かない。',
  },
  revive_flower: {
    name: 'よみがえりの花', type: 'use', price: 0, sell: 200, target: 'deadAlly', battle: true, field: true,
    effect: { type: 'revive', hpRatio: 0.5 },
    desc: '死んでしまった仲間を生き返らせる不思議な花。',
  },
  jelly: {
    name: 'ぷるりんゼリー', type: 'use', price: 0, sell: 6, target: 'ally', battle: true, field: true,
    effect: { type: 'heal', base: [10, 14], fixed: true },
    desc: 'ぷるりんが落とすぷるぷるのゼリー。少しHPが回復する。',
  },
  star_shard: {
    name: '星のかけら', type: 'use', price: 0, sell: 0, target: 'self', battle: false, field: false,
    desc: 'きらきら光る星のかけら。ルミナの町の「星集めのおばあさん」が集めている。',
  },
  seed_str: {
    name: '力の種', type: 'use', price: 0, sell: 30, target: 'ally', battle: false, field: true,
    effect: { type: 'seed', stat: 'str', amount: [1, 2] }, desc: '食べると力が少し上がる。',
  },
  seed_def: {
    name: '守りの種', type: 'use', price: 0, sell: 30, target: 'ally', battle: false, field: true,
    effect: { type: 'seed', stat: 'def', amount: [1, 2] }, desc: '食べると身の守りが少し上がる。',
  },
  seed_agi: {
    name: '素早さの種', type: 'use', price: 0, sell: 30, target: 'ally', battle: false, field: true,
    effect: { type: 'seed', stat: 'agi', amount: [1, 2] }, desc: '食べると素早さが少し上がる。',
  },
  seed_mag: {
    name: 'かしこさの種', type: 'use', price: 0, sell: 30, target: 'ally', battle: false, field: true,
    effect: { type: 'seed', stat: 'mag', amount: [1, 2] }, desc: '食べると魔力が少し上がる。',
  },
  seed_hp: {
    name: '命の木の実', type: 'use', price: 0, sell: 30, target: 'ally', battle: false, field: true,
    effect: { type: 'seed', stat: 'hp', amount: [3, 5] }, desc: '食べると最大HPが上がる。',
  },

  // ───── ぶき ─────
  wood_sword: { name: '木の剣', type: 'weapon', rank: 1, cat: 'sword', atk: 6, price: 30, desc: '木でできたけいこ用の剣。' },
  bronze_sword: { name: '銅の剣', type: 'weapon', rank: 2, cat: 'sword', atk: 12, price: 110, desc: '銅でできた剣。' },
  iron_sword: { name: '鉄の剣', type: 'weapon', rank: 3, cat: 'sword', atk: 20, price: 420, desc: '丈夫な鉄の剣。' },
  stardust_sword: { name: '星くずの剣', type: 'weapon', rank: 3, star: true, cat: 'sword', atk: 27, bonus: { agi: 4 }, price: 0, sell: 600, desc: '星の光を宿した剣。軽くて素早くふれる。' },
  stone_axe: { name: '石のオノ', type: 'weapon', rank: 2, cat: 'axe', atk: 15, price: 160, desc: '重たい石のオノ。' },
  iron_axe: { name: '鉄のオノ', type: 'weapon', rank: 3, cat: 'axe', atk: 25, bonus: { agi: -3 }, price: 520, desc: '威力はあるが少し重い。' },
  bronze_knife: { name: '銅のナイフ', type: 'weapon', rank: 1, cat: 'dagger', atk: 8, price: 60, desc: '軽いナイフ。' },
  poison_knife: { name: '毒のナイフ', type: 'weapon', rank: 2, cat: 'dagger', atk: 12, price: 300, onHit: { status: 'poison', chance: 0.25 }, desc: '時々敵を毒にするナイフ。' },
  oak_staff: { name: 'かしのつえ', type: 'weapon', rank: 1, cat: 'staff', atk: 5, bonus: { mag: 4, heal: 4 }, price: 45, desc: '魔力を高める木のつえ。' },
  wizard_staff: { name: '魔道士のつえ', type: 'weapon', rank: 3, cat: 'staff', atk: 9, bonus: { mag: 10 }, price: 340, desc: '攻撃呪文の威力が上がるつえ。' },
  healing_staff: { name: 'いやしのつえ', type: 'weapon', rank: 3, cat: 'staff', atk: 8, bonus: { heal: 12 }, price: 340, desc: '回復呪文の効き目が上がるつえ。' },
  bronze_spear: { name: '銅のやり', type: 'weapon', rank: 2, cat: 'spear', atk: 12, price: 120, desc: '銅でできたやり。' },
  iron_spear: { name: '鉄のやり', type: 'weapon', rank: 3, cat: 'spear', atk: 19, price: 400, desc: '鉄のやり。' },
  bronze_knuckle: { name: 'ブロンズナックル', type: 'weapon', rank: 2, cat: 'claw', atk: 10, price: 90, desc: 'こぶしにはめる銅の武器。' },
  iron_claw: { name: '鉄のツメ', type: 'weapon', rank: 3, cat: 'claw', atk: 18, bonus: { agi: 2 }, price: 380, desc: 'するどい鉄のツメ。' },
  leather_whip: { name: '皮のムチ', type: 'weapon', rank: 2, cat: 'whip', atk: 10, price: 180, desc: 'しなやかな皮のムチ。魔物使いや旅芸人が使う。' },
  thorn_whip: { name: '茨のムチ', type: 'weapon', rank: 3, cat: 'whip', atk: 18, price: 460, desc: 'トゲの付いたムチ。' },
  flame_whip: { name: '炎のムチ', type: 'weapon', rank: 3, star: true, cat: 'whip', atk: 22, bonus: { mag: 4 }, price: 0, sell: 520, desc: '炎をまとったムチ。ランプの精がごくまれに持っている。' },
  feather_fan: { name: '羽のおうぎ', type: 'weapon', rank: 1, cat: 'fan', atk: 7, bonus: { agi: 3 }, price: 70, desc: '軽い羽のおうぎ。' },
  dancer_fan: { name: '踊り子のおうぎ', type: 'weapon', rank: 3, cat: 'fan', atk: 14, bonus: { agi: 5 }, price: 360, desc: '踊り子が使う美しいおうぎ。' },
  // 新しい 職業の ぶき
  harisen: { name: 'ハリセン', type: 'weapon', rank: 1, cat: 'fan', atk: 5, bonus: { agi: 2 }, price: 40, desc: '紙でできたおうぎ。たたくといい音がする。遊び人の相棒。' },
  signal_flag: { name: '手旗', type: 'weapon', rank: 1, cat: 'fan', atk: 6, bonus: { def: 2 }, price: 50, desc: '合図に使う旗。鉄道員の相棒。' },
  ballpen: { name: 'ボールペン', type: 'weapon', rank: 1, cat: 'dagger', atk: 6, bonus: { mag: 2 }, price: 30, desc: '会社員には、なくてはならない道具。ペンは剣よりも強し？' },
  penlight: { name: 'ペンライト', type: 'weapon', rank: 2, cat: 'staff', atk: 7, bonus: { heal: 5, agi: 2 }, price: 160, desc: 'キラキラ光るライト。ふると仲間が元気になる。' },
  wood_bat: { name: '木のバット', type: 'weapon', rank: 1, cat: 'bat', atk: 8, price: 60, desc: '木でできたバット。よくしなる。' },
  bamboo_bat: { name: '竹のバット', type: 'weapon', rank: 2, cat: 'bat', atk: 13, price: 170, desc: '竹を何まいも重ねたバット。軽くてふりやすい。' },
  metal_bat: { name: '金属バット', type: 'weapon', rank: 3, cat: 'bat', atk: 19, price: 380, desc: 'カキーンといい音がするバット。' },
  legend_bat: { name: 'ホームランバット', type: 'weapon', rank: 4, cat: 'bat', atk: 31, bonus: { agi: 3 }, price: 1300, desc: '海の男たちが使う、よく飛ぶバット。当たれば場外ホームラン！' },
  katana: { name: '刀', type: 'weapon', rank: 3, cat: 'sword', atk: 24, bonus: { agi: 2 }, price: 760, desc: 'よく切れる刀。サムライの魂。' },
  // 料理・仕事・お笑いの 職業の ぶき（2026年10月）
  kitchen_knife: { name: '包丁', type: 'weapon', rank: 1, cat: 'dagger', atk: 9, bonus: { heal: 2 }, price: 80, desc: 'よく切れる包丁。料理人の相棒。' },
  ladle: { name: 'おたま', type: 'weapon', rank: 1, cat: 'staff', atk: 5, bonus: { heal: 5 }, price: 50, desc: 'スープをすくうおたま。料理人の大切な道具。' },
  mop: { name: 'モップ', type: 'weapon', rank: 1, cat: 'staff', atk: 6, bonus: { agi: 2 }, price: 40, desc: 'ゆかをぴかぴかにするモップ。アルバイトのあいぼう。' },
  frying_pan: { name: 'フライパン', type: 'weapon', rank: 2, cat: 'axe', atk: 15, bonus: { def: 2 }, price: 220, desc: 'ふりまわすと「カーン！」といい音がするフライパン。' },
  deck_brush: { name: 'デッキブラシ', type: 'weapon', rank: 3, cat: 'staff', atk: 11, bonus: { agi: 3, def: 2 }, price: 400, desc: '長い手の付いた、丈夫なブラシ。' },
  whisk: { name: 'あわだて器', type: 'weapon', rank: 3, cat: 'fan', atk: 15, bonus: { agi: 4, heal: 4 }, price: 480, desc: 'クリームをあわだてる道具。パティシエの相棒。' },
  center_mic: { name: 'センターマイク', type: 'weapon', rank: 3, cat: 'staff', atk: 11, bonus: { mag: 6, agi: 2 }, price: 450, desc: 'まんざいの真ん中に立つマイク。お笑い芸人の相棒。' },
  chinese_wok: { name: '中華なべ', type: 'weapon', rank: 4, cat: 'axe', atk: 30, bonus: { def: 4 }, price: 1400, desc: '大きな鉄のなべ。重いが、たてにもなる。' },
  gold_mic: { name: '金のマイク', type: 'weapon', rank: 5, cat: 'staff', atk: 16, bonus: { mag: 14, agi: 4 }, price: 2400, desc: '金色にかがやくマイク。話すとみんなが聞き入る。' },
  chef_knife: { name: '三ツ星の包丁', type: 'weapon', rank: 6, cat: 'dagger', atk: 36, bonus: { agi: 3, heal: 8 }, price: 3600, desc: '世界一のシェフが使う包丁。金色の手元がかがやく。' },
  // ニート・ユーチューバー・ゲーマー・サイヤ人・中二病・設備屋・ゴム人間などの 道具（2026年10月 第21回）
  pillow: { name: 'まくら', type: 'weapon', rank: 1, cat: 'fan', atk: 4, bonus: { heal: 3, hp: 5 }, price: 30, desc: 'ふかふかのまくら。投げてよし、ねてよし。ニートの相棒。' },
  selfie_stick: { name: '自どり棒', type: 'weapon', rank: 1, cat: 'staff', atk: 6, bonus: { mag: 2 }, price: 60, desc: 'スマホをつけてのばす棒。ユーチューバーの相棒。' },
  game_controller: { name: 'ゲームのコントローラー', type: 'weapon', rank: 1, cat: 'boomerang', atk: 4, bonus: { agi: 3 }, price: 100, desc: 'コードの付いたコントローラー。振り回して投げると、敵全体に当たる。ゲーマーの相棒。' },
  battle_suit: { name: 'サイヤ人の戦闘服', type: 'armor', rank: 1, armorType: 'gi', def: 6, bonus: { agi: 1 }, price: 120, desc: 'かたの部分が丈夫な、よくのびる戦闘服。サイヤ人の正装。' },
  chuuni_bokken: { name: '封印の木刀', type: 'weapon', rank: 2, cat: 'sword', atk: 13, bonus: { mag: 4 }, price: 260, desc: '封印の紙と包帯をまいた木刀。本人いわく、闇の力が封印されている。' },
  monkey_wrench: { name: 'モンキーレンチ', type: 'weapon', rank: 3, cat: 'axe', atk: 22, bonus: { def: 2 }, price: 520, desc: 'ねじの大きさに合わせて口が開く、仕事道具のレンチ。' },
  gaming_keyboard: { name: 'ゲーミングキーボード', type: 'weapon', rank: 4, cat: 'axe', atk: 28, bonus: { agi: 5 }, price: 1300, desc: 'にじ色に光るキーボード。振り回すと、キーが飛び散る。' },
  gold_button: { name: '金の記念たて', type: 'shield', rank: 5, def: 18, bonus: { mag: 4, heal: 4 }, price: 1800, desc: '登録者100万人の記念にもらった、金色にかがやくたて。' },
  straw_hat: { name: '麦わら帽子', type: 'head', rank: 4, def: 6, bonus: { agi: 3, hp: 10 }, price: 600, desc: '赤いリボンの麦わら帽子。かぶると、なぜか元気がわいてくる。だれでも装備できる。' },
  pipe_wrench: { name: 'パイプレンチ', type: 'weapon', rank: 6, cat: 'axe', atk: 54, bonus: { def: 4 }, price: 3800, desc: '太い配管もがっちりつかむ、赤い大きなレンチ。' },
  dark_feather_staff: { name: '黒い羽根のつえ', type: 'weapon', rank: 6, cat: 'staff', atk: 17, bonus: { mag: 24, agi: 3 }, price: 3400, desc: '黒い羽根とむらさきの宝石のつえ。呪文の力が大きく上がる。' },
  // おかん・最強のおかんの 道具（2026年10月 第22回）
  slipper: { name: 'スリッパ', type: 'weapon', rank: 4, cat: 'fan', atk: 22, bonus: { agi: 4, heal: 2 }, price: 850, desc: 'おかんのピンクのスリッパ。はたくと、スパーンといい音がする。' },
  // 第26回の 職業の 道具（スパイ・少年探てい団・ネコ型ロボット・カッパの はじめの 装備と、きさつ隊・木の葉の忍び・ドラえもんらしい 品）
  mushimegane: { name: '虫眼鏡', type: 'weapon', rank: 1, cat: 'staff', atk: 5, bonus: { mag: 3, agi: 1 }, price: 50, desc: '小さな手掛かりも見逃さない虫眼鏡。探偵団の相棒。' },
  spy_glasses: { name: 'スパイのサングラス', type: 'head', rank: 1, def: 2, bonus: { agi: 3 }, price: 60, desc: '目の動きを隠す、黒いサングラス。スパイには、かかせない品。' },
  kappa_sara: { name: 'カッパのお皿', type: 'head', rank: 1, def: 3, bonus: { hp: 8 }, price: 50, desc: '頭に乗せるお皿。いつも水でぬらしておこう。' },
  neko_suzu: { name: 'ネコのすず', type: 'acc', rank: 1, bonus: { hp: 6, agi: 2 }, price: 80, desc: '首につける、金色のすず。チリンといい音がする。' },
  nichirin: { name: '日輪刀', type: 'weapon', rank: 4, cat: 'sword', atk: 30, bonus: { agi: 3 }, price: 1300, desc: '太陽に一番近い山の鉄で作った刀。持ち主によって色が変わる。' },
  kunai: { name: 'クナイ', type: 'weapon', rank: 5, cat: 'dagger', atk: 30, bonus: { agi: 5 }, price: 1700, desc: '忍びが使う、投げてもよし、切ってもよしの小刀。' },
  // 第29回: るろうに剣士の はじめの 装備（刀の はが 反対がわに ついた 刀。「刃」は 習わない 字なので「逆ば刀」）
  sakabatou: { name: '逆ば刀', type: 'weapon', rank: 1, cat: 'sword', atk: 7, bonus: { agi: 2 }, price: 90, desc: '刀のはが、反対側についたふしぎな刀。切れないけれど、悪いやつはしっかりこらしめる。' },
  takecopter: { name: 'タケコプター', type: 'acc', rank: 5, bonus: { agi: 12, def: 2 }, price: 1900, desc: '頭につける小さなプロペラ。体が軽くなって、素早く動ける。' },
  leopard_shirt: { name: 'ヒョウがらの服', type: 'armor', rank: 5, armorType: 'cloth', def: 21, bonus: { agi: 3, hp: 15 }, price: 1600, desc: 'ヒョウがらの、はでな服。着ると、なぜか強気になれる。' },
  // ブーメラン（ふつうの 攻撃で 敵全体に 当たる。何体にも 当たる ぶん、同じ ランクの 剣より 攻撃力は 低い）
  wood_boomerang: { name: '木のブーメラン', type: 'weapon', rank: 1, cat: 'boomerang', atk: 5, price: 120, upMat: 'wind_feather', desc: '投げると敵全体に当たって、手元にもどってくる木のブーメラン。' },
  iron_boomerang: { name: '鉄のブーメラン', type: 'weapon', rank: 3, cat: 'boomerang', atk: 13, price: 620, desc: '重みのある鉄のブーメラン。敵全体をなぎはらって、もどってくる。' },
  silver_boomerang: { name: '銀のブーメラン', type: 'weapon', rank: 4, cat: 'boomerang', atk: 19, price: 1250, desc: '銀でつくった、よく飛ぶブーメラン。' },
  // はがねの ブーメランは 第3章の 店で 売る（店の 品ぞろえは 第3章で 足す）
  steel_boomerang: { name: 'はがねのブーメラン', type: 'weapon', rank: 5, cat: 'boomerang', atk: 26, price: 2500, desc: '鋼を鍛えた、するどいブーメラン。' },
  gale_boomerang: { name: 'はやてのブーメラン', type: 'weapon', rank: 4, star: true, cat: 'boomerang', atk: 24, bonus: { agi: 4 }, price: 0, sell: 820, upMat: 'wind_feather', desc: '風をまとって飛ぶブーメラン。ストームバードがごくまれに持っている。' },

  // ───── よろい・ふく ─────
  cloth: { name: '布の服', type: 'armor', rank: 1, armorType: 'cloth', def: 4, price: 10, desc: '普通の布の服。' },
  suit: { name: 'スーツ', type: 'armor', rank: 2, armorType: 'cloth', def: 9, bonus: { def: 2 }, price: 260, desc: 'びしっと決まるスーツ。着ると仕事ができそうに見える。' },
  travel_clothes: { name: '旅人の服', type: 'armor', rank: 1, armorType: 'cloth', def: 7, price: 70, desc: '旅に向いたじょうぶな服。' },
  leather_armor: { name: '皮のよろい', type: 'armor', rank: 2, armorType: 'cloth', def: 11, price: 190, desc: 'なめし革のよろい。' },
  wind_clothes: { name: '風の服', type: 'armor', rank: 2, star: true, armorType: 'cloth', def: 10, bonus: { agi: 8 }, price: 0, sell: 300, desc: '風のように身軽に動ける服。' },
  chain_mail: { name: 'くさりかたびら', type: 'armor', rank: 2, armorType: 'heavy', def: 16, price: 280, desc: 'くさりを編んだよろい。' },
  iron_armor: { name: '鉄のよろい', type: 'armor', rank: 3, armorType: 'heavy', def: 23, bonus: { agi: -2 }, price: 560, desc: '丈夫な鉄のよろい。' },
  wizard_robe: { name: '魔道士のローブ', type: 'armor', rank: 2, armorType: 'robe', def: 8, bonus: { mag: 4 }, price: 130, desc: '魔力を高めるローブ。' },
  holy_robe: { name: '聖なるローブ', type: 'armor', rank: 3, armorType: 'robe', def: 12, bonus: { heal: 6 }, price: 360, desc: 'いやしの力が宿るローブ。' },
  martial_gi: { name: '武道着', type: 'armor', rank: 2, armorType: 'gi', def: 9, bonus: { agi: 2 }, price: 150, desc: '動きやすい武闘家の服。' },
  dragon_gi: { name: '竜の道着', type: 'armor', rank: 3, armorType: 'gi', def: 15, bonus: { agi: 4 }, price: 480, desc: '竜のししゅうがある道着。' },
  star_mail: { name: '星のよろい', type: 'armor', rank: 3, star: true, armorType: 'cloth', def: 18, bonus: { agi: 3, mag: 3 }, price: 0, sell: 700, desc: '星の布を織り込んだ不思議なよろい。だれでも装備できる。' },

  // ───── たて ─────
  leather_shield: { name: '皮のたて', type: 'shield', rank: 1, def: 4, price: 50, desc: '皮でできたたて。' },
  briefcase: { name: 'ビジネスバッグ', type: 'shield', rank: 1, def: 5, price: 90, desc: '書類でいっぱいのがんじょうなかばん。たてにもなる。' },
  scale_shield: { name: 'うろこのたて', type: 'shield', rank: 2, def: 8, price: 190, desc: '魔物のうろこのたて。' },
  iron_shield: { name: '鉄のたて', type: 'shield', rank: 3, def: 12, price: 400, desc: '鉄のたて。' },

  // ───── かぶと・ぼうし ─────
  leather_hat: { name: '皮のぼうし', type: 'head', rank: 1, def: 2, price: 30, desc: '皮のぼうし。' },
  bb_helmet: { name: 'ヘルメット', type: 'head', rank: 2, helm: true, def: 5, price: 150, desc: '頭を守るじょうぶなヘルメット。野球選手や鉄道員にも。' },
  pointy_hat: { name: 'とんがりぼうし', type: 'head', rank: 2, def: 4, bonus: { mag: 3 }, price: 150, desc: '魔法使いに人気のぼうし。' },
  bandana: { name: 'バンダナ', type: 'head', rank: 2, def: 3, bonus: { agi: 2 }, price: 80, desc: '頭に巻く布。' },
  iron_helm: { name: '鉄かぶと', type: 'head', rank: 3, helm: true, def: 7, price: 300, desc: '鉄のかぶと。戦士だけが装備できる。' },

  // ───── アクセサリー ─────
  power_ring: { name: '力の指輪', type: 'acc', rank: 2, bonus: { str: 5 }, price: 0, sell: 150, desc: '力が5上がる指輪。' },
  guard_ring: { name: '守りの指輪', type: 'acc', rank: 2, bonus: { def: 6 }, price: 0, sell: 150, desc: '身の守りが6上がる指輪。' },
  swift_ring: { name: 'はやてのリング', type: 'acc', rank: 3, bonus: { agi: 10 }, price: 0, sell: 300, desc: '素早さが10上がる。行動の順番が早く来る！' },
  star_charm: { name: '星のお守り', type: 'acc', rank: 2, bonus: { hp: 10, mp: 5 }, resist: { sleep: 0.5, poison: 0.5 }, price: 0, sell: 200, desc: 'ねむりと毒にかかりにくくなるお守り。' },
  mage_earring: { name: '魔法のイヤリング', type: 'acc', rank: 2, bonus: { mp: 8, mag: 2 }, price: 0, sell: 200, desc: 'MPと魔力が上がるイヤリング。' },
  // ボスが かならず 落とす 物（1人 1つ）
  forest_necklace: { name: '森の首飾り', type: 'acc', rank: 2, unique: true, bonus: { hp: 15, heal: 4 }, resist: { poison: 0.5 }, price: 0, sell: 150, desc: 'ダークトレントが落とした木の実の首飾り。HPと回復魔力が上がり、毒にかかりにくい。' },
  rock_bangle: { name: '岩の腕輪', type: 'acc', rank: 3, unique: true, bonus: { def: 6, str: 4 }, price: 0, sell: 250, desc: 'ゴルドーンの体からけずり出したうでわ。力と身の守りが上がる。' },

  // ───── だいじなもの ─────
  star_flower: { name: '星の花', type: 'key', desc: '星見の丘にさく、星の光を吸った花。' },
  spirit_wood: { name: '精霊の木', type: 'key', desc: '森の主からもらった不思議な材木。' },
  cave_key: { name: '洞窟のカギ', type: 'key', desc: 'なげきの洞窟の奥のとびらを開くカギ。' },
  guardian_stone: { name: '守り星の石', type: 'key', desc: 'ホシフル村を守ってきた星の石。ヒビが入っている。' },
  mike_bell: { name: 'ミケのすず', type: 'key', desc: '迷子のねこミケの首輪に付いていたすず。' },
};
Object.assign(ITEMS, ITEMS_CH2, ITEMS_TM);
// 夜の 品物（night.js）・空の 旅（sky.js）
Object.assign(ITEMS, NIGHT_ITEMS, SKY_ITEMS);
// 第6章 Step 1・2（A）の 大事な物: 時の砂時計・星の木のなえ・星のしずく（items-ch6-key.js）
import { CH6_KEY_ITEMS, CH6_KEY_KANA } from './items-ch6-key.js'; Object.assign(ITEMS, CH6_KEY_ITEMS);
// ふしぎなかじの 素材と 作れる 装備（items-forge.js）
Object.assign(ITEMS, ITEMS_FORGE);
// カジノの 景品・メダル王の ごほうび（items-casino.js）
Object.assign(ITEMS, ITEMS_CASINO);
// めずらしい 魔物が 落とす 物（monsters-rare.js）
Object.assign(ITEMS, RARE_ITEMS);
// みちびきの糸（escape.js）
Object.assign(ITEMS, ESCAPE_ITEMS);
// 第3章「星の竜がねむる山」（items-ch3.js）
Object.assign(ITEMS, ITEMS_CH3);
// 第4章「砂の海にしずむ星」（items-ch4.js）
Object.assign(ITEMS, ITEMS_CH4);
// 第4章 Step 7: モルガナが 落とす 品（items-temple.js）
Object.assign(ITEMS, ITEMS_TEMPLE);
// 古代の大迷宮・たのまれごとの 品（items-lab.js）
Object.assign(ITEMS, ITEMS_LAB);
// 第5章 Step 2: アルゴスが 落とす 品（items-tower.js）
Object.assign(ITEMS, ITEMS_TOWER);
// 第5章 Step 3・4: ハネノの 店・神殿の 宝箱・ガイアイーター・空の レア・れん金（items-kumoi.js）
Object.assign(ITEMS, ITEMS_KUMOI);
// 第5章 Step 5: 星読みの里の 店・思い出の迷宮の 宝箱・ノクトの影・れん金（items-hoshiyomi.js）
Object.assign(ITEMS, ITEMS_HOSHIYOMI);
// 第5章 Step 6・7: ハネノの ランク9の 店・大地の神殿の 宝箱・ノクト（1回目）・みんなが くれる 品・れん金（items-earth.js）
Object.assign(ITEMS, ITEMS_EARTH);
// 第5章 Step 9: ノクト（本気）・魔王ソリトゥスの 品（items-final.js）
Object.assign(ITEMS, ITEMS_FINAL);
// 第5章 Step 8: 影の城の 宝箱・3人の まぼろしの 品・素材・れん金（items-castle.js）
Object.assign(ITEMS, ITEMS_CASTLE);
// 第2部 第6章 Step 1・2: 千年前の 里の ランク10の 店・宝箱・ボスの 品・素材・れん金（items-past.js）
Object.assign(ITEMS, ITEMS_PAST);
// 第2部 第6章 Step 3・4: 星めぐりの古道の 宝箱・星くいのよる鳥と ペンデュラの 品（items-road.js）
Object.assign(ITEMS, ITEMS_ROAD);
// 第2部 第6章 Step 5: 止まった時計塔の 宝箱・カリヨンの 品（items-tokei.js。宝箱の ならびは items-tower.js の TOWER_TREASURE_FLOORS）
Object.assign(ITEMS, ITEMS_TOKEI);
// 第2部 第6章 Step 6: 時計塔 6〜10階の 宝箱・ゼンマイの 品・第6章クリアの 武器・時のまぼろしの 素材（items-tokei6.js）
Object.assign(ITEMS, ITEMS_TOKEI6);
// 第2部 第7章 第1幕: 緑の王国の 店・みどりの水の神殿の 宝箱・ボスの 品・時をこえる手紙の ごほうび（items-c7.js）
Object.assign(ITEMS, ITEMS_C7);
// 第2部 第7章 第2幕: 島の 店・しずむ前の島の灯台の 宝箱・ボスの 品・時をこえる手紙の ごほうび（items-c7s.js）
Object.assign(ITEMS, ITEMS_C7S);
// 第2部 第7章 第3幕: 雪の 村の 店・氷の竜の城の 宝箱・ボスの 品・時をこえる手紙の ごほうび（items-c7i.js）
Object.assign(ITEMS, ITEMS_C7I);
// 第2部 第8章 第1幕: 月の王宮の 地下迷宮の 宝箱・ボスの 品・時をこえる手紙の ごほうび（items-c8a.js）
Object.assign(ITEMS, ITEMS_C8A);
// 第2部 第8章 第2幕: よみの 海底神殿の 宝箱・ボスの 品・時をこえる手紙の ごほうび（items-c8b.js）
Object.assign(ITEMS, ITEMS_C8B);
// 第2部 第8章 第3幕: くろがねの 空中ようさいの 宝箱・ボスの 品・時をこえる手紙の ごほうび（items-c8c.js）
Object.assign(ITEMS, ITEMS_C8C);
// 第2部 第8章 第4幕: 時のはざまの 宝箱・ボスの 品（items-c8r.js）
Object.assign(ITEMS, ITEMS_C8R);
// 第3部 第1章 第1幕: 星ふるえの森・星の石の地下道の 宝箱・ボスの 品・星の音さ（items-c9a.js）
Object.assign(ITEMS, ITEMS_C9A);
// 第3部 第1章 第2幕: 大地の下・大王の やしきの 宝箱・くぼ地の 武具屋・ボスの 品・いかだ（items-c9b.js）
Object.assign(ITEMS, ITEMS_C9B);
// 第3部 第1章 第3幕: 地下の川・さかさのピラミッドの 宝箱・くぼ地の 武具屋に 足す 品・ボスの 品・星の音（items-c9c.js）
Object.assign(ITEMS, ITEMS_C9C);
// 第3部 第1章 第4幕: ふたごの道の 宝箱・ボスの 品（items-c9d.js）
Object.assign(ITEMS, ITEMS_C9D);
// 第3部 第2章 第1幕: 古い 道・根の国の 宝箱・くぼ地の 武具屋に 足す 品・中ボスの 品・星の音（items-c10a.js）
Object.assign(ITEMS, ITEMS_C10A);
// 第3部 第2章 第2幕: 水鏡の うら・氷の 下の 道の 宝箱・くぼ地の 武具屋に 足す 品・中ボスの 品・星の音（items-c10b.js）
Object.assign(ITEMS, ITEMS_C10B);
// 第3部 第2章 第3幕: 空の 小島・少年の とりでの 宝箱・くぼ地の 武具屋に 足す 品・ボスの 品・星の音（items-c10c.js）
Object.assign(ITEMS, ITEMS_C10C);
// 第3部 第2章 第4幕: 星の 階段の 宝箱・くぼ地の 武具屋に 足す 品・ボスの 品・星の音（items-c10d.js）
Object.assign(ITEMS, ITEMS_C10D);
// 第3部 第3章 第1幕: 星の海・星座の 島の 宝箱・とまり木の島の 店・ボスの 品・星図・星の船（items-c11a.js）
Object.assign(ITEMS, ITEMS_C11A);
// 第3部 第3章 第2幕: 月の都・名前の 塔の 宝箱・おもての 店・うらの ほり出し物・ボスの 品・名前のランプ（items-c11b.js）
Object.assign(ITEMS, ITEMS_C11B);
// 第3部 第3章 第3幕: はかりの 回ろうの 宝箱・うらの 町の 店（幕の クリアで ふえる）・ボスの 品（items-c11c.js）
Object.assign(ITEMS, ITEMS_C11C);
// 第3部 第3章 第4幕: かがやきの 塔の 宝箱・月の都の おもての 店（第3部の クリアで ふえる）・ボスの 品・八つめの音（items-c11d.js）
Object.assign(ITEMS, ITEMS_C11D);
// 第4部 第1章 第1幕: 店の ランク 17（カモメ港・くぼ地の 武具屋）・大ダコのすみ（items-c12a.js）
Object.assign(ITEMS, ITEMS_C12A);
// 第4部 第1章 第2幕: ウズーラの貝がら（items-c12b.js。店は ランク 17 の まま）
Object.assign(ITEMS, ITEMS_C12B);
// 第4部 第1章 第3幕: ワイダムの歯車（items-c12c.js。店は ランク 17 の まま）
Object.assign(ITEMS, ITEMS_C12C);
// 第4部 第1章 第4幕: みなもとの首飾り（第1章の 大事な 装備。王が わたす）・みなもとのしずく（items-c12d.js。店は ランク 17 の まま）
Object.assign(ITEMS, ITEMS_C12D);
// 第4部 第1章 第2幕: だいじな 物 あわの首かざり（items-c12b-key.js）
Object.assign(ITEMS, ITEMS_C12B_KEY);
// 第4部 第1章 第4幕: だいじな 物 約束のしるし（水）（items-c12d-key.js）
Object.assign(ITEMS, ITEMS_C12D_KEY);
// 第4部 第2章 第1幕: グリンチョのごちそう袋（items-c13a.js。店は ランク 17 の まま）
Object.assign(ITEMS, ITEMS_C13A);
// 第4部 第2章 第1幕: だいじな 物 約束のしるし（実り）（items-c13a-key.js）
Object.assign(ITEMS, ITEMS_C13A_KEY);
// 第4部 第2章 第2幕: 朝日のかけら・伯爵の黒いマント地（items-c13b.js。店は ランク 17 の まま）
Object.assign(ITEMS, ITEMS_C13B);
// 第4部 第2章 第2幕: だいじな 物 約束のしるし（明かり）・朝日のかけら（items-c13b-key.js）
Object.assign(ITEMS, ITEMS_C13B_KEY);
// 第4部 第2章 第3幕: 魔女のほうきの柄（items-c13c.js。店は ランク 17 の まま）
Object.assign(ITEMS, ITEMS_C13C);
// 第4部 第2章 第3幕: だいじな 物 約束のしるし（風）・金のくつ（items-c13c-key.js）
Object.assign(ITEMS, ITEMS_C13C_KEY);
// 第4部 第2章 第4幕: 四つの約束の腕輪（第2章の 大事な 装備。4人の 王が わたす）・ほしがりの影のかけら（items-c13d.js）
Object.assign(ITEMS, ITEMS_C13D);
// 第4部 第3章 第1幕: 店の ランク 18 の 朝霧の 品・笛のかけら（items-c14a.js）
Object.assign(ITEMS, ITEMS_C14A);
Object.assign(ITEMS, ITEMS_C14B); // 第2幕（items-c14b.js）
Object.assign(ITEMS, ITEMS_C14D, ITEMS_C14D_WAKEAU); // 第4幕（items-c14d.js）
Object.assign(ITEMS, ITEMS_C15A); // 第5部 第1章 第1幕（items-c15a.js）
Object.assign(ITEMS, ITEMS_C15B); // 第2幕（items-c15b.js）
Object.assign(ITEMS, ITEMS_C15C); // 第3幕（items-c15c.js）
Object.assign(ITEMS, ITEMS_C15D); // 第4幕（items-c15d.js）
Object.assign(ITEMS, ITEMS_C16A); // 第2章 第1幕（items-c16a.js）
Object.assign(ITEMS, ITEMS_C16B, ITEMS_C16C, ITEMS_C16BC_CRAFT); // 第2章 第2幕・第3幕
Object.assign(ITEMS, ITEMS_C16D); // 第2章 第4幕
Object.assign(ITEMS, ITEMS_C17A); // 第3章
Object.assign(ITEMS, ITEMS_C17B); // 第3章
Object.assign(ITEMS, ITEMS_C17C); // 第3章
Object.assign(ITEMS, ITEMS_C17D); // 第3章
Object.assign(ITEMS, ITEMS_C18A); // 第6部
Object.assign(ITEMS, ITEMS_C18B); // 第6部
Object.assign(ITEMS, ITEMS_C18C); // 第6部
Object.assign(ITEMS, ITEMS_C18D); // 第6部
Object.assign(ITEMS, ITEMS_C19A, ITEMS_C19B); // 第6部 第2章
Object.assign(ITEMS, ITEMS_FD); // 家族ダンジョン（items-fd.js）
// より道 2.0: 職業の種・めずらしい 素材（qv-items.js）
Object.assign(ITEMS, ITEMS_QV);
// 第3部の 2幕めから あとの 品（くぼ地の 武具屋〈ランク10・k 2.06〜〉・宝箱・ボスの 品）。前の 章の「店の いちばん よい 品」・
//   職業の はかりの もとに まぜない ため（tools/sim-jobs.mjs・test/craft-trial-r65・test/ch5-castle-battle）。幕を 足す ときは ここに 足す
//   第4部の 品（items-c12a.js 〜）も ここに 入れる（名前は 前の まま）
export const PART3_LATE_ITEMS = new Set([...Object.keys(ITEMS_FD), ...Object.keys(ITEMS_C9B), ...Object.keys(ITEMS_C9C), ...Object.keys(ITEMS_C9D), ...Object.keys(ITEMS_C10A), ...Object.keys(ITEMS_C10B), ...Object.keys(ITEMS_C10C), ...Object.keys(ITEMS_C10D), ...Object.keys(ITEMS_C11A), ...Object.keys(ITEMS_C11B), ...Object.keys(ITEMS_C11C), ...Object.keys(ITEMS_C11D), ...Object.keys(ITEMS_C12A), ...Object.keys(ITEMS_C12B), ...Object.keys(ITEMS_C12C), ...Object.keys(ITEMS_C12D), ...Object.keys(ITEMS_C13A), ...Object.keys(ITEMS_C13B), ...Object.keys(ITEMS_C13C), ...Object.keys(ITEMS_C13D), ...Object.keys(ITEMS_C14A), ...Object.keys(ITEMS_C14B), ...Object.keys(ITEMS_C14D), ...Object.keys(ITEMS_C14D_WAKEAU), ...Object.keys(ITEMS_C15A), ...Object.keys(ITEMS_C15B), ...Object.keys(ITEMS_C15C), ...Object.keys(ITEMS_C15D), ...Object.keys(ITEMS_C16A), ...Object.keys(ITEMS_C16B), ...Object.keys(ITEMS_C16C), ...Object.keys(ITEMS_C16D), ...Object.keys(ITEMS_C17A), ...Object.keys(ITEMS_C17B), ...Object.keys(ITEMS_C17C), ...Object.keys(ITEMS_C17D), ...Object.keys(ITEMS_C18A), ...Object.keys(ITEMS_C18B), ...Object.keys(ITEMS_C18C), ...Object.keys(ITEMS_C18D), ...Object.keys(ITEMS_C19A), ...Object.keys(ITEMS_C19B), ...Object.keys(ITEMS_C16BC_CRAFT)]);
Object.assign(ITEMS, ITEMS_ARENA);
// なかまの粉（friend-powder.js）
Object.assign(ITEMS, POWDER_ITEMS);
// 魔物よせの笛（abilities-field27.js）
Object.assign(ITEMS, FIELD27_ITEMS);
// 第31回: しあわせのぼうし・こうふくのくつ（items-r31.js）
import { ITEMS_R31, R31_ITEM_KANA } from './items-r31.js'; Object.assign(ITEMS, ITEMS_R31);
// 第32回: ひみつのダンジョンの お店だけの 回復薬（items-secret.js）
import { SD_POTIONS, SD_POTION_KANA } from './items-secret.js'; Object.assign(ITEMS, SD_POTIONS);
// 第31回: レア装備（items-rare.js）と、すべての 装備の レア度（★1〜★5。店の 品は 0）
Object.assign(ITEMS, RARE_GEAR);
// 第32回: れん金がまの 品・生まれ変わりの 武器（items-alchemy.js）
import { ALCHEMY_ITEMS, ALCHEMY_KANA } from './items-alchemy.js'; Object.assign(ITEMS, ALCHEMY_ITEMS);
// 第33回: 11の 職業の 装備（items-r33.js。店の 品と レア装備）
import { ITEMS_R33, R33_ITEM_KANA } from './items-r33.js'; Object.assign(ITEMS, ITEMS_R33);
// 第39回 C・第41回: お仕事いらい板の たのまれごとの ★5の アクセサリーと 大事な物（items-family.js）
import { FAMILY_ITEMS, FAMILY_ITEM_KANA } from './items-family.js'; Object.assign(ITEMS, FAMILY_ITEMS);
// 職業クエスト 2.0: ごほうびの ★5の アクセサリーと 大事な物（jq-items.js）
import { JQ_ITEMS, JQ_ITEM_KANA } from './jq-items.js'; Object.assign(ITEMS, JQ_ITEMS);
// 第44回（ポケモン P1）: 進化の 石・かわらずのいし・ふしぎないでんし（items-pokemon.js）
import { POKEMON_ITEMS, POKEMON_ITEM_KANA } from './items-pokemon.js'; Object.assign(ITEMS, POKEMON_ITEMS);
import { NUSHI_ITEMS, NUSHI_ITEM_KANA } from './monsters-nushi.js'; Object.assign(ITEMS, NUSHI_ITEMS); // 第139回 M1: 幻の主の しるし
// 第45回（ドラクエふう D1）: 四季のこよみ・竜王のしるし（素材配合の 大事な物。items-dqm.js）
import { DQM_ITEMS, DQM_ITEM_KANA } from './items-dqm.js'; Object.assign(ITEMS, DQM_ITEMS);
// 第53回 D: 色の石（配合で 色ちがいの 子。breed-mix.js）
import { MIX_ITEMS, MIX_ITEM_KANA } from './breed-mix.js'; Object.assign(ITEMS, MIX_ITEMS);
// 第50回 D3: 景品の 品（カジノ・小さなメダル・星のかけら。items-prize-r50.js）
import { ITEMS_PRIZE_R50, PRIZE_R50_KANA } from './items-prize-r50.js'; Object.assign(ITEMS, ITEMS_PRIZE_R50);
// 第65回 D1: かじ屋の ランク6〜10の 装備・れん金の 第6章・第7章の 品（items-craft-r65.js）
import { ITEMS_CRAFT_R65, CRAFT_R65_KANA } from './items-craft-r65.js'; Object.assign(ITEMS, ITEMS_CRAFT_R65);
// 第81回: 全滅で へる お金が 少なく なる アクセサリー（items-r81.js）
import { ITEMS_R81, R81_ITEM_KANA } from './items-r81.js'; Object.assign(ITEMS, ITEMS_R81);
// 第117回 T班: 宝の地図 2.0 の テーマの 素材（items-tm2.js）
import { TM_MATS, TM_MAT_KANA } from './items-tm2.js'; Object.assign(ITEMS, TM_MATS);
// 第88回: 作品を 思い出す 装備（items-r88.js）。伝説の 数字は その 種類の いちばん 強い 品に 合わせる（fitR88Legends。新しい 品は この 行より 上に）
import { ITEMS_R88, R88_ITEM_KANA, fitR88Legends } from './items-r88.js'; Object.assign(ITEMS, ITEMS_R88); fitR88Legends(ITEMS);
// 第117回 G2班: 職業ごとの ★5 の 武器（210本。宝の地図の 主の ごほうび。items-r117-job5.js）。
//   作品の 伝説の 数字（fitR88Legends）を 合わせた あとに 足す（この 武器で 作品の 伝説が 強く ならない）
import { ITEMS_R117_JOB5, R117_JOB5_KANA } from './items-r117-job5.js'; Object.assign(ITEMS, ITEMS_R117_JOB5);
assignRarity(ITEMS);
// 第38回 D: 見た目の 武器と 盾の 形（look。gear-looks.js）
applyGearLooks(ITEMS);
// きたえた 装備（'iron_sword+1'〜'+3'）。新しい 装備を 足す ときは この 行より 上で
addUpgradeItems(ITEMS);
hideC14a(ITEMS, ITEMS_C14A);
hideC14b(ITEMS, ITEMS_C14B);
hideC14d(ITEMS, { ...ITEMS_C14D, ...ITEMS_C14D_WAKEAU });
hideC15a(ITEMS, ITEMS_C15A);
hideC15b(ITEMS, ITEMS_C15B);
hideC15c(ITEMS, ITEMS_C15C);
hideC15d(ITEMS, ITEMS_C15D);
hideC16a(ITEMS, ITEMS_C16A);
hideC16b(ITEMS, ITEMS_C16B);
hideC16c(ITEMS, ITEMS_C16C);
hideC16d(ITEMS, ITEMS_C16D);
hideC17a(ITEMS, ITEMS_C17A);
hideC17b(ITEMS, ITEMS_C17B);
hideC17c(ITEMS, ITEMS_C17C);
hideC17d(ITEMS, ITEMS_C17D);
hideC18a(ITEMS, ITEMS_C18A);
hideC18b(ITEMS, ITEMS_C18B);
hideC18c(ITEMS, ITEMS_C18C);
hideC18d(ITEMS, ITEMS_C18D);
hideC19a(ITEMS, ITEMS_C19A);
hideC19a(ITEMS, ITEMS_C19B, PART6_C19B_OPEN);
for (const hide of [hideC16b, hideC16c]) hide(ITEMS, ITEMS_C16BC_CRAFT); // 合わせの品は 両方の 山が 開いて から
hideFd(ITEMS, Object.fromEntries(Object.entries(ITEMS).filter(([, it]) => it.src === 'fdf'))); // きたえた 物（+1〜）も

// ───── 装備の ランク（長い 物語の ための ものさし）─────
// 1つの 章で 1〜2ランク すすむ。新しい 章を 作る ときは、その章の 町で 次の ランクを 売る。
//   ・店で 売るのは その章の ランク。物語が すすむと 品ぞろえが ふえる（shops.js の more）
//   ・★（star）は 店で 買えない 少し 強い 品。宝箱・ボス・魔物の レアドロップで 手に入る
//   ・「伝説」の 名前は ランク10（さいごの 章）だけで 使う
// sword: その ランクの 剣の 攻撃力の めやす（ほかの 武器は これより 弱く、ボーナスが つく）
// cloth: その ランクの だれでも 着られる 服の 守備力の めやす
export const EQUIP_RANKS = [
  { rank: 1, name: '木と皮', where: '序章のホシフル村', sword: 6, cloth: 5 },
  { rank: 2, name: '銅と石', where: '第1章のルミナの町', sword: 12, cloth: 10 },
  { rank: 3, name: '鉄', where: '第1章のルミナの町（森の主を助けたあと）', sword: 20, cloth: 14 },
  { rank: 4, name: '銀と海', where: '第2章のカモメ港', sword: 30, cloth: 17 },
  { rank: 5, name: 'はがね', where: '第3章の鉱山の町カナトコ（鉱山を取り戻すと品ぞろえが増える）', sword: 40, cloth: 22 },
  { rank: 6, name: '魔法', where: '第4章の王都サファラ', sword: 50, cloth: 27 },
  { rank: 7, name: 'プラチナ', where: '第4章の砂の港ドゥナ（第4章クリアのあと）', sword: 61, cloth: 33 },
  { rank: 8, name: '光', where: '第5章の雲の上の町ハネノ', sword: 72, cloth: 39 },
  { rank: 9, name: '竜', where: '第5章の影の城がうかんだあとのハネノ', sword: 85, cloth: 46 },
  { rank: 10, name: '伝説', where: '第6章の千年前のホシフルの里', sword: 100, cloth: 54 },
];
export const RANK_MAX = EQUIP_RANKS.length;

// そうび部位
export const SLOTS = ['weapon', 'armor', 'shield', 'head', 'acc'];
export const SLOT_NAMES = { weapon: '武器', armor: 'よろい', shield: 'たて', head: '頭', acc: 'アクセ' };
export const SLOT_OF_TYPE = { weapon: 'weapon', armor: 'armor', shield: 'shield', head: 'head', acc: 'acc' };

export const WEAPON_CAT_NAMES = {
  sword: '剣', dagger: '短剣', axe: 'オノ', staff: 'つえ', spear: 'やり', claw: 'ツメ', fan: 'おうぎ', whip: 'ムチ', bat: 'バット', boomerang: 'ブーメラン', none: '素手',
};

// きたえた 装備（'iron_sword+2'）の もとの 装備（みため・エフェクト・装備できる 職業は もとと おなじ）
export function baseItemId(id) {
  return (id && ITEMS[id]?.base) || id;
}
// 第117回 G1班: 見た目の もとの 品（ガチャ・まぼろしの 回ろうの 写し〈data/gacha-copy.js の orig〉は もとの 品の 見た目。強さには 使わない）
export function lookBaseId(id) {
  return (id && ITEMS[id]?.orig) || baseItemId(id);
}

// 第145回: 着た 絵を かく 時の id。写しの 品 → もとの 品（鍛えた 数 '+3' などは その まま）。
//   画面の うらの 係（client/render/hero-worker.js）は 写しの 品を 知らない ので、わたす 前に かならず 直す
export const wornId = (id) => (id && ITEMS[id]?.orig) || id;

export function sellPrice(id) {
  const it = ITEMS[id];
  if (!it || it.type === 'key') return 0;
  if (it.sell !== undefined) return it.sell;
  return Math.floor((it.price || 0) * 3 / 4);
}

// ───── 読みがな（道具の「あいうえお順」ならべかえ）─────
// 新しい 道具を 作ったら ここにも 読みを 足す（ない ときは 名前の カタカナを ひらがなに して ならべる）
export const ITEM_KANA = {
  herb: 'やくそう', antidote: 'どくけしそう', moonherb: 'まんげつそう', magic_water: 'まほうのせいすい', holy_water: 'せいすい',
  return_wing: 'かえりみちのはね', smoke_ball: 'けむりだま', revive_flower: 'よみがえりのはな', star_shard: 'ほしのかけら',
  seed_str: 'ちからのたね', seed_def: 'まもりのたね', seed_agi: 'すばやさのたね', seed_mag: 'かしこさのたね', seed_hp: 'いのちのきのみ',
  wood_sword: 'きのけん', bronze_sword: 'どうのけん', iron_sword: 'てつのけん', stardust_sword: 'ほしくずのけん',
  stone_axe: 'いしのおの', iron_axe: 'てつのおの', bronze_knife: 'どうのないふ', poison_knife: 'どくのないふ',
  wizard_staff: 'まどうしのつえ', bronze_spear: 'どうのやり', iron_spear: 'てつのやり', iron_claw: 'てつのつめ',
  leather_whip: 'かわのむち', thorn_whip: 'いばらのむち', flame_whip: 'ほのおのむち', feather_fan: 'はねのおうぎ', dancer_fan: 'おどりこのおうぎ',
  signal_flag: 'てばた', wood_bat: 'きのばっと', bamboo_bat: 'たけのばっと', metal_bat: 'きんぞくばっと', katana: 'かたな',
  wood_boomerang: 'きのぶーめらん', iron_boomerang: 'てつのぶーめらん', silver_boomerang: 'ぎんのぶーめらん', steel_boomerang: 'はがねのぶーめらん', gale_boomerang: 'はやてのぶーめらん',
  cloth: 'ぬののふく', travel_clothes: 'たびびとのふく', leather_armor: 'かわのよろい', wind_clothes: 'かぜのふく', iron_armor: 'てつのよろい',
  wizard_robe: 'まどうしのろーぶ', holy_robe: 'せいなるろーぶ', martial_gi: 'ぶどうぎ', dragon_gi: 'りゅうのどうぎ', star_mail: 'ほしのよろい',
  leather_shield: 'かわのたて', iron_shield: 'てつのたて', leather_hat: 'かわのぼうし', iron_helm: 'てつかぶと',
  power_ring: 'ちからのゆびわ', guard_ring: 'まもりのゆびわ', star_charm: 'ほしのおまもり', mage_earring: 'まほうのいやりんぐ',
  forest_necklace: 'もりのくびかざり', rock_bangle: 'いわのうでわ', star_flower: 'ほしのはな', spirit_wood: 'せいれいのき',
  cave_key: 'どうくつのかぎ', guardian_stone: 'まもりぼしのいし',
  silver_sword: 'ぎんのけん', pirate_axe: 'かいぞくのおの', silver_dagger: 'ぎんのないふ', wave_staff: 'なみのつえ', sea_fan: 'うみかぜのおうぎ',
  storm_whip: 'あらしのむち', thunder_sword: 'いかずちのけん', silver_mail: 'ぎんのよろい', sailor_clothes: 'ふなのりのふく', wave_gi: 'なみのどうぎ',
  silver_shield: 'ぎんのたて', shell_shield: 'かいのたて', silver_helm: 'ぎんのかぶと', captain_hat: 'せんちょうのぼうし',
  wind_ring: 'かぜのゆびわ', deep_ring: 'しんかいのゆびわ', storm_bangle: 'あらしのうでわ', sea_charm: 'うみのおまもり',
  light_orb: 'ひかりのたま', wind_star: 'かぜのまもりぼし', bottle_letter: 'びんのてがみ',
  kitchen_knife: 'ほうちょう', whisk: 'あわだてき', chinese_wok: 'ちゅうかなべ', gold_mic: 'きんのまいく', chef_knife: 'みつぼしのほうちょう',
  pillow: 'まくら', selfie_stick: 'じどりぼう', game_controller: 'げーむのこんとろーらー', battle_suit: 'さいやじんのせんとうふく', chuuni_bokken: 'ふういんのぼくとう',
  monkey_wrench: 'もんきーれんち', gaming_keyboard: 'げーみんぐきーぼーど', gold_button: 'きんのきねんたて', straw_hat: 'むぎわらぼうし', pipe_wrench: 'ぱいぷれんち',
  dark_feather_staff: 'くろいはねのつえ', slipper: 'すりっぱ', leopard_shirt: 'ひょうがらのふく',
  mushimegane: 'むしめがね', spy_glasses: 'すぱいのさんぐらす', kappa_sara: 'かっぱのおさら', neko_suzu: 'ねこのすず', nichirin: 'にちりんとう',
  kunai: 'くない', takecopter: 'たけこぷたー', sakabatou: 'さかばとう',
  tm_gold_bangle: 'おうごんのうでわ', tm_gem_ring: 'ほうせきのゆびわ', tm_dragon_scale: 'えんりゅうのうろこ', tm_dark_ring: 'やみのゆびわ', tm_ice_pendant: 'こおりのぺんだんと', tm_shadow_anklet: 'かげのあんくれっと',
};

Object.assign(ITEM_KANA, NIGHT_ITEM_KANA, SKY_ITEM_KANA);
Object.assign(ITEM_KANA, CH6_KEY_KANA);
Object.assign(ITEM_KANA, FORGE_KANA, RARE_ITEM_KANA);
Object.assign(ITEM_KANA, CASINO_KANA);
Object.assign(ITEM_KANA, ESCAPE_KANA);
Object.assign(ITEM_KANA, CH3_ITEM_KANA);
Object.assign(ITEM_KANA, CH4_ITEM_KANA, TEMPLE_ITEM_KANA, POWDER_KANA, LAB_ITEM_KANA);
Object.assign(ITEM_KANA, TOWER_ITEM_KANA);
Object.assign(ITEM_KANA, KUMOI_ITEM_KANA);
Object.assign(ITEM_KANA, HOSHIYOMI_ITEM_KANA);
Object.assign(ITEM_KANA, EARTH_ITEM_KANA);
Object.assign(ITEM_KANA, FINAL_ITEM_KANA);
Object.assign(ITEM_KANA, CASTLE_ITEM_KANA);
Object.assign(ITEM_KANA, PAST_ITEM_KANA);
Object.assign(ITEM_KANA, ROAD_ITEM_KANA);
Object.assign(ITEM_KANA, TOKEI_ITEM_KANA);
Object.assign(ITEM_KANA, TOKEI6_ITEM_KANA);
Object.assign(ITEM_KANA, C7_ITEM_KANA);
Object.assign(ITEM_KANA, C7S_ITEM_KANA);
Object.assign(ITEM_KANA, C7I_ITEM_KANA);
Object.assign(ITEM_KANA, C8A_ITEM_KANA);
Object.assign(ITEM_KANA, C8B_ITEM_KANA);
Object.assign(ITEM_KANA, C8C_ITEM_KANA);
Object.assign(ITEM_KANA, C8R_ITEM_KANA);
Object.assign(ITEM_KANA, C9A_ITEM_KANA);
Object.assign(ITEM_KANA, C9B_ITEM_KANA);
Object.assign(ITEM_KANA, C9C_ITEM_KANA);
Object.assign(ITEM_KANA, C9D_ITEM_KANA);
Object.assign(ITEM_KANA, C10A_ITEM_KANA);
Object.assign(ITEM_KANA, C10B_ITEM_KANA);
Object.assign(ITEM_KANA, C10C_ITEM_KANA);
Object.assign(ITEM_KANA, C10D_ITEM_KANA);
Object.assign(ITEM_KANA, C11A_ITEM_KANA);
Object.assign(ITEM_KANA, C11B_ITEM_KANA);
Object.assign(ITEM_KANA, C11C_ITEM_KANA);
Object.assign(ITEM_KANA, C11D_ITEM_KANA);
Object.assign(ITEM_KANA, C12A_ITEM_KANA);
Object.assign(ITEM_KANA, C12B_ITEM_KANA);
Object.assign(ITEM_KANA, C12C_ITEM_KANA);
Object.assign(ITEM_KANA, C12D_ITEM_KANA);
Object.assign(ITEM_KANA, C13A_ITEM_KANA);
Object.assign(ITEM_KANA, C12B_KEY_KANA);
Object.assign(ITEM_KANA, C12D_KEY_KANA);
Object.assign(ITEM_KANA, C13A_KEY_KANA);
Object.assign(ITEM_KANA, C13B_ITEM_KANA);
Object.assign(ITEM_KANA, C13C_ITEM_KANA);
Object.assign(ITEM_KANA, C13B_KEY_KANA);
Object.assign(ITEM_KANA, C13C_KEY_KANA);
Object.assign(ITEM_KANA, C13D_ITEM_KANA);
Object.assign(ITEM_KANA, C14A_ITEM_KANA);
Object.assign(ITEM_KANA, C14B_ITEM_KANA);
Object.assign(ITEM_KANA, C14D_ITEM_KANA);
Object.assign(ITEM_KANA, C15A_ITEM_KANA);
Object.assign(ITEM_KANA, C15B_ITEM_KANA);
Object.assign(ITEM_KANA, C15C_ITEM_KANA);
Object.assign(ITEM_KANA, C15D_ITEM_KANA);
Object.assign(ITEM_KANA, C16A_ITEM_KANA);
Object.assign(ITEM_KANA, C16BC_ITEM_KANA);
Object.assign(ITEM_KANA, C16D_ITEM_KANA);
Object.assign(ITEM_KANA, C17A_ITEM_KANA);
Object.assign(ITEM_KANA, C17B_ITEM_KANA);
Object.assign(ITEM_KANA, C17C_ITEM_KANA);
Object.assign(ITEM_KANA, C17D_ITEM_KANA);
Object.assign(ITEM_KANA, C18A_ITEM_KANA);
Object.assign(ITEM_KANA, C18B_ITEM_KANA);
Object.assign(ITEM_KANA, C18C_ITEM_KANA);
Object.assign(ITEM_KANA, C18D_ITEM_KANA);
Object.assign(ITEM_KANA, C19A_ITEM_KANA, C19B_ITEM_KANA);
Object.assign(ITEM_KANA, FD_ITEM_KANA);
Object.assign(ITEM_KANA, QV_ITEM_KANA);
Object.assign(ITEM_KANA, JQ_ITEM_KANA);
Object.assign(ITEM_KANA, ARENA_ITEM_KANA);
Object.assign(ITEM_KANA, FIELD27_KANA);
Object.assign(ITEM_KANA, R31_ITEM_KANA);
Object.assign(ITEM_KANA, RARE_GEAR_KANA);
Object.assign(ITEM_KANA, SD_POTION_KANA);
Object.assign(ITEM_KANA, ALCHEMY_KANA);
Object.assign(ITEM_KANA, R33_ITEM_KANA);
Object.assign(ITEM_KANA, FAMILY_ITEM_KANA);
Object.assign(ITEM_KANA, POKEMON_ITEM_KANA);
Object.assign(ITEM_KANA, NUSHI_ITEM_KANA);
Object.assign(ITEM_KANA, DQM_ITEM_KANA);
Object.assign(ITEM_KANA, MIX_ITEM_KANA);
Object.assign(ITEM_KANA, PRIZE_R50_KANA);
Object.assign(ITEM_KANA, CRAFT_R65_KANA);
Object.assign(ITEM_KANA, R81_ITEM_KANA);
Object.assign(ITEM_KANA, TM_MAT_KANA);
Object.assign(ITEM_KANA, R88_ITEM_KANA);
Object.assign(ITEM_KANA, R117_JOB5_KANA);

export function itemKana(id) {
  // きたえた 装備は もとの 装備の 読み ＋ 回数（鉄の剣 → 鉄の剣+1 の じゅん）
  const up = ITEMS[id];
  if (up?.base && ITEMS[up.base]) return `${itemKana(up.base)}+${up.plus}`;
  // 第117回 G1班: ガチャ・まぼろしの 回ろうの 写しは もとの 品の 読み
  if (up?.orig && ITEMS[up.orig]) return itemKana(up.orig);
  const k = ITEM_KANA[id];
  if (k) return k;
  // カタカナ → ひらがな（「ー」は そのまま）
  return String(ITEMS[id]?.name || id).replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

// 道具の 種類の じゅん（ならべかえ）: 回復 → 状態 → 生き返り → 種 → ほかの 道具 → 武器 → よろい → たて → かぶと → アクセサリー
const TYPE_ORDER = ['weapon', 'armor', 'shield', 'head', 'acc'];
const USE_ORDER = ['heal', 'mpHeal', 'cure', 'revive', 'seed'];
export function itemTypeRank(id) {
  const it = ITEMS[id];
  if (!it) return 999;
  if (it.type === 'use') {
    const u = USE_ORDER.indexOf(it.effect?.type);
    return u >= 0 ? u : USE_ORDER.length;
  }
  const t = TYPE_ORDER.indexOf(it.type);
  return t >= 0 ? 10 + t : 20;
}

// ならべかえ: 'got'（入手順。ids を shared/got-order.js の byGot で ならべてから わたす）/ 'kana'（あいうえお順）/ 'type'（種類順）
export const ITEM_SORTS = { got: '入手順', kana: 'あいうえお順', type: '種類順' };
const ITEM_POS = new Map(Object.keys(ITEMS).map((id, i) => [id, i]));
// きたえた 装備は もとの 装備の すぐ うしろ
const itemPos = (id) => (ITEMS[id]?.base ? (ITEM_POS.get(ITEMS[id].base) ?? 0) + ITEMS[id].plus / 10 : ITEM_POS.get(id) ?? 0);
export function sortItemIds(ids, mode) {
  const list = ids.slice();
  if (mode === 'kana') list.sort((a, b) => itemKana(a).localeCompare(itemKana(b), 'ja'));
  else if (mode === 'type') list.sort((a, b) => itemTypeRank(a) - itemTypeRank(b) || (ITEMS[a].rank || 0) - (ITEMS[b].rank || 0) || itemPos(a) - itemPos(b));
  return list;
}
