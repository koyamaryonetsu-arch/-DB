// 第110回 M班: しくみを へらした ボス（docs/plan-r110-power.md の 4）の テストの 手つだい
//   しくみの コード（よみがえる・時計が 2つ・わすれで 負け など）は のこして、魔物の 表の 数で 外して いる。
//   前の しくみを ためす テストは、その 間だけ 表を もとの 数に もどして 動かす（withOld）。新しい 形は べつの テストで 見る
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
// 第110回 T班: 前の しくみを ためす 間は、T班が 新しい 物さしで 合わせた ボスの 数（data/boss-r110.js）も もとに もどす
//   （前の しくみと 前の 数で、前の テストを そのまま 動かす）
import { setBossR110 } from '../public/js/shared/data/boss-r110.js';

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(dst, src) {
  for (const [k, v] of Object.entries(src)) {
    if (isObj(v) && isObj(dst[k])) merge(dst[k], v);
    else dst[k] = structuredClone(v);
  }
}
// patches … [[魔物の id, 表の キー（'c11a' など）, もどす 数], …]。fn の 間だけ もどす（async も よい）
// 第110回 T班: 前の しくみを ためして いる 間か（本当の 流れの テストの 装備を えらぶ … 前は ★装備・新しい 物さしは 店の 品）
let depth = 0;
export const inOld = () => depth > 0;
export function withOld(patches, fn) {
  depth++;
  setBossR110(false, MONSTERS, ABILITIES);
  const saved = patches.map(([sp, key]) => [sp, key, structuredClone(MONSTERS[sp][key])]);
  for (const [sp, key, p] of patches) merge(MONSTERS[sp][key], p);
  const back = () => {
    for (const [sp, key, old] of saved) {
      const o = MONSTERS[sp][key];
      for (const k of Object.keys(o)) delete o[k];
      Object.assign(o, old);
    }
    setBossR110(true, MONSTERS, ABILITIES);
    depth--;
  };
  let r;
  try {
    r = fn();
  } catch (e) {
    back();
    throw e;
  }
  if (r && typeof r.then === 'function') return r.finally(back);
  back();
  return r;
}

// ───── もとの 数（第110回 M班の 前） ─────
// 第3章 第1幕: 星座のけもの（よみがえる・光の 線）・いかり船長（時計 2つ・味方を 大きく かむ・ふだん かたい）
const OLD_BEAST = { revive: 5, reviveUp: 0.35, linkK: 0.55, linkAuto: 0.12, few: { revive: [7, 6, 5, 4, 4], linkK: [0.55, 0.55, 0.55, 0.5, 0.4], reviveUp: [0.35, 0.35, 0.35, 0.8, 0.35] }, bare: { revive: [6, 5], linkK: [0.55, 0.55] }, solo: { revive: 8 } };
export const OLD11A = [
  ...['c11a_beast_head', 'c11a_beast_chest', 'c11a_beast_tail'].map((sp) => [sp, 'c11a', OLD_BEAST]),
  ['c11a_captain', 'c11a', { clock: { two: 0.5 }, bite: { ally: 0.9 }, hard: 0.3 }],
];
// 第2幕: ランプの番人（明かりで 効きにくい）・オボロ（わすれ 3 で 負け・わすれの 光・天人で かたい・天人が もどる ほか）
export const OLD11B = [
  ['c11b_keeper', 'c11b', { cut: 0.3, cutAuto: 0.12, solo: { cut: 0.6 } }],
  ['c11b_oboro', 'c11b', { lose: true, robe: { twice: 0.5, auto: 1 }, flash: { forget: true }, hard: 0.5, autoK: 0.5, aoeK: 0.3, aoeBoss: 0.6, forgetK: 0.5, back: 5, few: { back: [5, 4, 5, 4, 3] }, solo: { back: 8 } }],
];
// 第3幕: バラバラン3号（あたまが かたい・直す・完全オートの 足し物）・近衛の隊長エース（へいたいで カードが ふえる・へいたいが もどる・月で ねむる ほか）
const OLD_MECHA = { hard: 0.5, autoHard: 0.5, autoHeal: 0.08, fix: 3, autoFix: 1, few: { fix: [3, 3, 3, 3, 3] }, solo: { fix: 5 } };
export const OLD11C = [
  ...['c11c_mhead', 'c11c_marm', 'c11c_mleg'].map((sp) => [sp, 'c11c', OLD_MECHA]),
  ['c11c_ace', 'c11c', { plus: 1, moon: { sleep: true }, two: 0.5, back: 5, aoeK: 0.3, aoeBoss: 0.6, autoK: 0.3, few: { back: [5, 5, 5, 5, 4] }, bare: { autoK: [0.18, 0.3] }, solo: { back: 8, two: 0.15 } }],
];
// 第4幕: 鏡と月の使い（色の まく・わすれの 衣・うしろが かたい）・かがやきの女王（ながされる・かがやきが 重い・八つの音の ほどけない 輪）
const OLD_DUO = { mech: true, backK: 0.3, veilK: 0.2, forgetK: 0.25, autoK: 0.4 };
export const OLD11D = [
  ['c11d_mirror', 'c11d', OLD_DUO], ['c11d_moon', 'c11d', OLD_DUO],
  ['c11d_queen', 'c11d', { measure: { sweep: true }, shine: { loose: 1.6 }, eight: { lock: 4, hit: 0 }, autoK: 0.3 }],
];
// 第3部 第1章: 3人組（すいこむ）・ためし（まっくらで 負け・消えると 半分）・大王（まっ暗・食べると 強い）・ナゾカケ（なぞの 守り・時間切れ・さかさま）・
//   ヒックリカエール2号（大ばくはつが 重い・まだ早いの 反げき）・ムウ（起こす・おこる）
export const OLD9 = [
  ['c9a_suitoru', 'c9a', { aim: 3, solo: { aim: 4 } }],
  ['c9a_hoshimori', 'c9a', { half: 0.5, lose: true }],
  ['c9b_dededon', 'c9b', { dark: true, meat: { up: 1.5, max: 4 }, cake: 0.35 }],
  ['c9c_nazokake', 'c9c', { guard: 0.3, wrong: 2, timeout: { mult: 0.95 } }],
  ['c9c_hikkuri', 'c9c', { counter: { mult: 1.5 }, few: { boom: [3.5, 3.5, 2, 2, 2] }, bare: { boom: [3, 2.5] }, solo: { boom: 4 } }],
  ['c9d_mu', 'c9d', { wakeOn: true, angry: 1.5 }],
];
// 第3部 第2章: タマゴン（味方の あつさ）・モルド（カビの きり・かべ）・ゲッコー（水の めもり）・シロフクロウ（本物を 見きわめる・からかいの羽）・
//   たいさ（うつる・せまい・石を くずす）・アルゴル（光を 食べて 強く なる・とばりで 半分）・門の 番人（色の まく）・ミラーレ（まく 2わり・うつし身）
export const OLD10 = [
  ['c10r_tamagon', 'c10', { heat: { on: true } }],
  ['c10g_mold', 'c10', { mist: { on: true }, wall: 0.5, few: { wall: [0.5, 0.5, 0.5, 0.6, 0.6] }, solo: { wall: 0.05 } }],
  ['c10b_gecko', 'c10b', { water: { on: true } }],
  ['c10b_owl', 'c10b', { seeAll: false, aoe: 0.5, tease: { dmg: 0.3, delay: 100 } }],
  ['c10c_muscari', 'c10c', { move: true, bolt: { mult: 0.7 }, tight: 3, crack: { every: 3 } }],
  ['c10c_algol', 'c10c', { eat: { heal: 0.04, atkUp: 0.08 }, veil: { k: 0.5 } }],
  ...['c10d_shard', 'c10d_shard_w', 'c10d_shard_m', 'c10d_shard_s'].map((sp) => [sp, 'c10d', { veil: true }]),
  ['c10d_mirare', 'c10d', { veilK: 0.2, copy: { at: 0.5 } }],
];
