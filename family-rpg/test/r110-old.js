// 第110回 M班: しくみを へらした ボス（docs/plan-r110-power.md の 4）の テストの 手つだい
//   しくみの コード（よみがえる・時計が 2つ・わすれで 負け など）は のこして、魔物の 表の 数で 外して いる。
//   前の しくみを ためす テストは、その 間だけ 表を もとの 数に もどして 動かす（withOld）。新しい 形は べつの テストで 見る
import { MONSTERS } from '../public/js/shared/data/monsters.js';

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(dst, src) {
  for (const [k, v] of Object.entries(src)) {
    if (isObj(v) && isObj(dst[k])) merge(dst[k], v);
    else dst[k] = structuredClone(v);
  }
}
// patches … [[魔物の id, 表の キー（'c11a' など）, もどす 数], …]。fn の 間だけ もどす（async も よい）
export function withOld(patches, fn) {
  const saved = patches.map(([sp, key]) => [sp, key, structuredClone(MONSTERS[sp][key])]);
  for (const [sp, key, p] of patches) merge(MONSTERS[sp][key], p);
  const back = () => {
    for (const [sp, key, old] of saved) {
      const o = MONSTERS[sp][key];
      for (const k of Object.keys(o)) delete o[k];
      Object.assign(o, old);
    }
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
