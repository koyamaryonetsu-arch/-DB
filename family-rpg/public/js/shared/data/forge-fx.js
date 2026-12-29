// 第117回 G1班: 鍛える と 効果の わく（家族が 決めた。docs/plan-r117-now.md の「G の 決まり」2。錬金がまの 効果を ここへ）
//
//   ・鍛冶屋で +3 まで 鍛えると わくが 1つ、+5 で もう 1つ（2わく。FX_SLOT_PLUS）
//   ・わくに 素材を 入れると 効果が つく。**素材で 効果が 決まる**（ランダム なし。FX_BY_MAT）
//       同じ 素材でも 武器に 入れる 時と 防具（よろい・たて・頭）に 入れる 時で 効果が ちがう 物が ある
//   ・効果の 強さ（+の 値）は 装備の ★で 決まる（FX_V_BY_STAR）。鍛えると 少し 上がる（+3 ごとに 1。data/gear-fx.js の fxValue）
//   ・何度でも つけかえられる（素材と ゴールドは へる。fxSlotCost）。同じ 装備の 2つの わくに 同じ 効果は 入れられない
//   ・効果は 今までと 同じ 所に 入る（char.gearFx[もとの 装備の id] = [{ k, v }]。0ばんめ ＝ わく1・1ばんめ ＝ わく2）。
//     前の 錬金で ついた 効果は その まま（わくに 入って いる あつかい。わくの 数が 足りない 時も 消さない ＝ fxSlotCount）
//   ・前の 限界突破の 品（★1〜）は 前と 同じく 2わく
//   ・あとから 素材を 足す 口: addFxMaterials（{ 素材の id: { weapon: 効果, armor: 効果, plus?: 値に 足す, n?: いる 数 } }）
//   ・宝の地図 2.0（T班）の テーマの 素材 10しゅ（data/items-tm2.js。主の 宝箱・主が 落とす）: 1こ で 入れられて、効果の 値が +2（TM_MAT_PLUS）
import { ITEMS } from './items.js';
import { GEAR_FX, fxBlock, fxStars, baseOf } from './gear-fx.js';
import { UPGRADE_TYPES } from './items-forge.js';
// 第4部 第1章 第1幕 B班: ボスの 素材「大ダコのすみ」（items-c12a.js。1こ で 入れられて 値 +1）
import { C12A_FX_MATS } from './items-c12a.js';
// 第4部 第1章 第2幕 B班: ボスの 素材「ウズーラの貝がら」（items-c12b.js。1こ で 入れられて 値 +1）
import { C12B_FX_MATS } from './items-c12b.js';
// 第4部 第1章 第3幕 B班: ボスの 素材「ワイダムの歯車」（items-c12c.js。1こ で 入れられて 値 +1）
import { C12C_FX_MATS } from './items-c12c.js';
// 第4部 第1章 第4幕 B班: ボスの 素材「みなもとのしずく」（items-c12d.js。1こ で 入れられて 値 +1）
import { C12D_FX_MATS } from './items-c12d.js';
// 第4部 第2章 第1幕 B班: ボスの 素材「グリンチョのごちそう袋」（items-c13a.js。1こ で 入れられて 値 +1）
import { C13A_FX_MATS } from './items-c13a.js';
// 第4部 第2章 第2幕 B班: ボスの 素材「伯爵の黒いマント地」（items-c13b.js。1こ で 入れられて 値 +1）
import { C13B_FX_MATS } from './items-c13b.js';
// 第4部 第2章 第3幕 B班: ボスの 素材「魔女のほうきの柄」（items-c13c.js。1こ で 入れられて 値 +1）
import { C13C_FX_MATS } from './items-c13c.js';
// 第4部 第2章 第4幕 B班: ボスの 素材「ほしがりの影のかけら」（items-c13d.js。1こ で 入れられて 値 +1）
import { C13D_FX_MATS } from './items-c13d.js';
// 第4部 第3章 第1幕 B班: ボスの 素材「笛のかけら」（items-c14a.js。1こ で 入れられて 値 +1）
import { C14A_FX_MATS } from './items-c14a.js';
// 第4部 第3章 第2幕 B班: 金の卵（武器 会心 ／ 防具 MPのいずみ）・大きなボタン（武器 物質に強い ／ 防具 HP）
import { C14B_FX_MATS } from './items-c14b.js';
// 第5部 第1章 第1幕: 大きな真珠・主の巻き貝のかけら（items-c15a.js）
import { C15A_FX_MATS } from './items-c15a.js';
import { C15B_FX_MATS } from './items-c15b.js';
import { C15C_FX_MATS } from './items-c15c.js';
import { C15D_FX_MATS } from './items-c15d.js';
import { C16A_FX_MATS } from './items-c16a.js';
import { C16B_FX_MATS, C16C_FX_MATS } from './items-c16bc.js';
import { C16D_FX_MATS } from './items-c16d.js';
import { C17A_FX_MATS } from './items-c17a.js';
import { C17B_FX_MATS } from './items-c17b.js';
import { C17C_FX_MATS } from './items-c17c.js';
import { C17D_FX_MATS } from './items-c17d.js';
import { C18A_FX_MATS } from './items-c18a.js';
import { C18B_FX_MATS } from './items-c18b.js';
import { C18C_FX_MATS } from './items-c18c.js';
import { C18D_FX_MATS } from './items-c18d.js';
import { C19A_FX_MATS } from './items-c19a.js';
import { C19B_FX_MATS } from './items-c19b.js';
// より道 2.0: めずらしい 素材 5つ（qv-items.js。1こ で 入れられて 値 +1）
import { QV_FX_MATS } from './qv-items.js';

// わくが 開く 鍛えた 回数（+3 で 1つめ・+5 で 2つめ）
export const FX_SLOT_PLUS = [3, 5];
export const FX_SLOT_MAX = FX_SLOT_PLUS.length;
// ★ → 効果の 値（前の 錬金の 出る 値の はばの 上と 同じ）
export const FX_V_BY_STAR = { 1: 2, 2: 3, 3: 5, 4: 7, 5: 10 };
// 1回 入れるのに いる 物（その 素材 FX_MAT_N こ ＋ 星のかけら 1こ ＋ ゴールド ★×FX_GOLD_STAR）
export const FX_MAT_N = 3;
export const FX_STAR_N = 1;
export const FX_GOLD_STAR = 100;

// 素材 → 効果（weapon … 武器に 入れた 時 / armor … よろい・たて・頭に 入れた 時。ない 方は 入れられない）
export const FX_BY_MAT = {
  iron_shard: { weapon: 'atk', armor: 'def' },
  beast_fang: { weapon: 'slay_beast', armor: 'counter' },
  magic_powder: { weapon: 'mana', armor: 'mpregen' },
  wind_feather: { weapon: 'el_wind', armor: 'agi' },
  pretty_shell: { weapon: 'slay_slime', armor: 'evade' },
  silver_shard: { weapon: 'slay_undead', armor: 'res_dark' },
  dragon_scale: { weapon: 'slay_dragon', armor: 'hp' },
  ice_crystal: { weapon: 'el_ice', armor: 'res_ice' },
  flame_stone: { weapon: 'el_fire', armor: 'res_fire' },
  star_iron: { weapon: 'crit', armor: 'def' },
  white_snowball: { weapon: 'sleep', armor: 'guard_sleep' },
  cloud_cotton: { weapon: 'el_bolt', armor: 'res_bolt' },
  land_shard: { weapon: 'slay_plant', armor: 'guard_paralyze' },
  star_sand: { weapon: 'el_light', armor: 'guard_confuse' },
  shade_drop: { weapon: 'drain', armor: 'evade' },
  earth_root: { weapon: 'poison', armor: 'regen' },
  earth_stone: { weapon: 'useIo', armor: 'hp' },
  cs_wind_feather: { weapon: 'chase', armor: 'agi' },
  cs_ember_stone: { weapon: 'slay_demon', armor: 'res_fire' },
  cs_black_pearl: { weapon: 'el_dark', armor: 'guard_poison' },
  p6_time_sand: { weapon: 'paralyze', armor: 'regen' },
  p6_old_gear: { weapon: 'slay_material', armor: 'counter' },
  p6z_phantom_sand: { weapon: 'slay_spirit', armor: 'mpregen' },
};
// 宝の地図 2.0 の テーマの 素材（めずらしい ので 1こ で 入れられ、値が TM_MAT_PLUS 上がる）
export const TM_MAT_PLUS = 2;
const TM = (weapon, armor) => ({ weapon, armor, plus: TM_MAT_PLUS, n: 1 });
Object.assign(FX_BY_MAT, {
  tm_mat_fire: TM('el_fire', 'res_fire'),
  tm_mat_ice: TM('el_ice', 'res_ice'),
  tm_mat_earth: TM('slay_material', 'def'),
  tm_mat_bolt: TM('el_bolt', 'res_bolt'),
  tm_mat_water: TM('slay_slime', 'guard_sleep'),
  tm_mat_wind: TM('el_wind', 'agi'),
  tm_mat_dark: TM('el_dark', 'res_dark'),
  tm_mat_forest: TM('poison', 'regen'),
  tm_mat_light: TM('el_light', 'guard_confuse'),
  tm_mat_machine: TM('chase', 'counter'),
});

// 素材を 足す（T班の テーマの 素材 など）。もう ある 素材は うわ書き。効果が GEAR_FX に ない 物は 入れない
export function addFxMaterials(table) {
  for (const [mat, v] of Object.entries(table || {})) {
    const e = {};
    for (const part of ['weapon', 'armor']) if (v?.[part] && GEAR_FX[v[part]]) e[part] = v[part];
    if (!Object.keys(e).length) continue;
    if (Number.isInteger(v.plus) && v.plus > 0) e.plus = v.plus;
    if (Number.isInteger(v.n) && v.n > 0) e.n = v.n;
    FX_BY_MAT[mat] = e;
  }
}
// 第4部 第1章 第1幕 B班: 大ダコのすみ（武器 闇の力 ／ 防具 みかわし）
addFxMaterials(C12A_FX_MATS);
// 第4部 第1章 第2幕 B班: ウズーラの貝がら（武器 MP吸収 ／ 防具 MPのいずみ）
addFxMaterials(C12B_FX_MATS);
// 第4部 第1章 第3幕 B班: ワイダムの歯車（武器 追撃 ／ 防具 守備力アップ）
addFxMaterials(C12C_FX_MATS);
// 第4部 第1章 第4幕 B班: みなもとのしずく（武器 HP吸収 ／ 防具 いやし）
addFxMaterials(C12D_FX_MATS);
// 第4部 第2章 第1幕 B班: グリンチョのごちそう袋（武器 悪魔に強い ／ 防具 HPアップ）
addFxMaterials(C13A_FX_MATS);
addFxMaterials(C13B_FX_MATS);
// 第4部 第2章 第3幕 B班: 魔女のほうきの柄（武器 風の力 ／ 防具 すばやさ）
addFxMaterials(C13C_FX_MATS);
addFxMaterials(C13D_FX_MATS);
addFxMaterials(C14A_FX_MATS);
addFxMaterials(C14B_FX_MATS);
addFxMaterials(C15A_FX_MATS);
addFxMaterials(C15B_FX_MATS); // 第5部 第1章 第2幕
addFxMaterials(C15C_FX_MATS); // 第5部 第1章 第3幕
addFxMaterials(C15D_FX_MATS); // 第5部 第1章 第4幕
addFxMaterials(C16A_FX_MATS); // 第5部 第2章 第1幕
addFxMaterials(C16B_FX_MATS); addFxMaterials(C16C_FX_MATS); // 第2幕・第3幕
addFxMaterials(C16D_FX_MATS); // 第4幕
addFxMaterials(C17A_FX_MATS); // 第3章
addFxMaterials(C17B_FX_MATS); // 第3章
addFxMaterials(C17C_FX_MATS); // 第3章
addFxMaterials(C17D_FX_MATS); // 第3章
addFxMaterials(C18A_FX_MATS); // 第6部
addFxMaterials(C18B_FX_MATS); // 第6部
addFxMaterials(C18C_FX_MATS); // 第6部
addFxMaterials(C18D_FX_MATS); // 第6部
addFxMaterials(C19A_FX_MATS); // 第6部 第2章
addFxMaterials(C19B_FX_MATS);
// より道 2.0: 黄金の角・青い火の羽・雨よびの玉・七色のこうら・星の子のきらきら粉
addFxMaterials(QV_FX_MATS);

// 部位 → 'weapon' | 'armor'（わくが ない 部位は null）
export const fxPart = (id) => {
  const t = ITEMS[id]?.type;
  return t === 'weapon' ? 'weapon' : UPGRADE_TYPES.includes(t) ? 'armor' : null;
};
// その 素材を その 装備に 入れた 時の 効果（入れられない 時は null）
export function fxOfMat(mat, id) {
  const part = fxPart(id);
  const k = part ? FX_BY_MAT[mat]?.[part] : null;
  return k && GEAR_FX[k]?.slots.includes(ITEMS[id]?.type) ? k : null;
}
// その 装備に 入れられる 素材（[{ mat, k }]。表の じゅん）
export const fxMatsFor = (id) => Object.keys(FX_BY_MAT).filter((m) => ITEMS[m] && fxOfMat(m, id)).map((mat) => ({ mat, k: fxOfMat(mat, id) }));

// 鍛えた 回数で 開いて いる わくの 数（0〜2）。前の 限界突破の 品（★1〜）は 2
export function fxSlotsOpen(id) {
  const it = ITEMS[id];
  if (!it || fxBlock(id) || !UPGRADE_TYPES.includes(it.type)) return 0;
  if ((it.lb || 0) >= 1) return FX_SLOT_MAX;
  const plus = it.plus || 0;
  return FX_SLOT_PLUS.filter((p) => plus >= p).length;
}
// わくの 数（開いて いる わく と 前から ついて いる 効果の 数の 多い 方。前の 効果は 消さない）
export function fxSlotCount(char, id) {
  const now = char?.gearFx?.[baseOf(id)];
  const had = Array.isArray(now) ? Math.min(FX_SLOT_MAX, now.length) : 0;
  return Math.max(fxSlotsOpen(id), had);
}
// 次の わくが 開く 回数（ぜんぶ 開いて いれば null）
export function fxNextSlotPlus(id) {
  const n = fxSlotsOpen(id);
  return n < FX_SLOT_MAX && !fxBlock(id) && UPGRADE_TYPES.includes(ITEMS[id]?.type) ? FX_SLOT_PLUS[n] : null;
}
// 効果の 値（★で 決まる）
//   mat … 入れる 素材（テーマの 素材は plus だけ 上がる）
export const fxSlotV = (id, mat = null) => (FX_V_BY_STAR[fxStars(id)] || FX_V_BY_STAR[2]) + (FX_BY_MAT[mat]?.plus || 0);
// 1回 入れるのに いる 物（{ gold, mats: [[id, n]] }）
export function fxSlotCost(id, mat) {
  return { gold: fxStars(id) * FX_GOLD_STAR, mats: [[mat, FX_BY_MAT[mat]?.n || FX_MAT_N], ['star_shard', FX_STAR_N]] };
}

// わく i に 素材を 入れて よいか（だめな 時は わけの 文。よい 時は null）
//   list … 今の 効果（fxListOf ではなく char.gearFx の 中み そのまま）
export function fxSlotBlock(char, id, i, mat) {
  const block = fxBlock(id);
  if (block) return block;
  if (!UPGRADE_TYPES.includes(ITEMS[id]?.type)) return 'その装備には、効果のわくがない。';
  const count = fxSlotCount(char, id);
  if (!count) return `+${FX_SLOT_PLUS[0]}まで鍛えると、効果のわくが開く。`;
  if (!Number.isInteger(i) || i < 0 || i >= count) return 'そのわくは、まだ開いていない。';
  const k = fxOfMat(mat, id);
  if (!k) return `${ITEMS[mat]?.name || 'その素材'}は、${fxPart(id) === 'weapon' ? '武器' : '防具'}のわくには入れられない。`;
  const list = Array.isArray(char?.gearFx?.[baseOf(id)]) ? char.gearFx[baseOf(id)] : [];
  if (list.some((x, j) => j !== i && x?.k === k)) return `${GEAR_FX[k].name}は、もう別のわくに入っている。`;
  return null;
}

// わく i に 効果を 入れた あとの 一覧（list … 今の 一覧。わくの 数より 先の 番号は つめる）
export function setFxSlot(list, i, fx) {
  const out = (Array.isArray(list) ? list : []).slice(0, FX_SLOT_MAX).map((x) => ({ ...x }));
  if (i < out.length) out[i] = { ...fx };
  else out.push({ ...fx });
  return out;
}

// わくの 説明（遊ぶ 人の 画面）
export const FX_SLOT_HELP = `+${FX_SLOT_PLUS[0]}と+${FX_SLOT_PLUS[1]}まで鍛えると、効果のわくが1つずつ開く。\nわくに素材を入れると、その素材で決まった効果がつく。\n強さは装備の★で決まり、何度でもつけかえられる。（素材はへる）`;
