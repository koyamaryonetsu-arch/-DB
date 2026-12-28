// 第135回 F2: 経験値の「追いつき」の 境目（data/exp-slow.js の CATCH_FADE）の たしかめ
//   1) 章ごと（第3部〜第4部）: 前の ボスの レベルから、その 場所の ボスの レベルまで 上げるのに かかる 戦いの 回数
//      （追いつきの 間 ずっと 倍率なし〈第133回〉と くらべて、何回 よけいに かかるか）
//   2) 境目の 前後: 1つ 上がるまでの 戦いの 回数（第4部 第2章の 道・塔・ひみつのダンジョンの 階）
//   戦いの 中身は 回さない（出現表の 平均。きほんの 倍率〈経験値 0.6〉。ボス・帽子・設定の 経験値は 入れない）
//   つかいかた: node tools/exp-catchup.mjs [はば（なければ 今の CATCH_FADE）,…]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { ensureSdTable, sdEnemyLv, sdPower, registerSdVariants } from '../public/js/shared/data/secret.js';
import { scaleEnemy, scaledRewardBonus } from '../public/js/shared/data/treasure.js';
import { rewardExp } from '../public/js/shared/data/difficulty.js';
import { expForLevel } from '../public/js/shared/stats.js';
import { CATCH_FADE, STORY_MARGIN, storyTopLv, catchUpMult } from '../public/js/shared/data/exp-slow.js';

// 物語の ボスの レベル（tools/sim-ch9〜13 の 物さし）と、その 前の ボス
export const STORY_ACTS = [
  ['第3部 第1章 第1幕', 't9a_', 98], ['第3部 第1章 第2幕', 't9b_', 100], ['第3部 第1章 第3幕', 't9c_', 102], ['第3部 第1章 第4幕', 't9d_', 104],
  ['第3部 第2章 第1幕', 't10g_', 108], ['第3部 第2章 第2幕', 't10b_', 113], ['第3部 第2章 第4幕', 't10c_', 118],
  ['第3部 第3章 第1幕', 't11a_', 120], ['第3部 第3章 第2幕', 't11b_', 122], ['第3部 第3章 第3幕', 't11c_', 124], ['第3部 第3章 第4幕', 't11d_', 126],
  ['第4部 第1章 第1幕', 't12a_', 129], ['第4部 第1章 第2幕', 't12b_', 131], ['第4部 第1章 第3幕', 't12c_', 133], ['第4部 第1章 第4幕', 't12d_', 135],
  ['第4部 第2章 第1幕', 't13a_', 139], ['第4部 第2章 第2幕', 't13b_', 141], ['第4部 第2章 第3幕', 't13c_', 143], ['第4部 第2章 第4幕', 't13d_', 146], ['第4部 第3章 第1幕', 't14a_', 149], ['第4部 第3章 第2幕', 't14b_', 151], ['第4部 第3章 第3幕', 't14c_', 153], ['第4部 第3章 第4幕', 't14d_', 155], ['第5部 第1章 第1幕', 't15a_', 157], ['第5部 第1章 第2幕', 't15b_', 159], ['第5部 第1章 第3幕', 't15c_', 161], ['第5部 第1章 第4幕', 't15d_', 163], ['第5部 第2章 第1幕', 't16a_', 165], ['第5部 第2章 第2幕', 't16b_', 167], ['第5部 第2章 第3幕', 't16c_', 167], ['第5部 第2章 第4幕', 't16d_', 169], ['第5部 第3章 第1幕', 't17a_', 173], ['第5部 第3章 第2幕', 't17b_', 175], ['第5部 第3章 第3幕', 't17c_', 178], ['第5部 第3章 第4幕', 't17d_', 180], ['第6部 第1章 第1幕', 't18a_', 180], ['第6部 第1章 第2幕', 't18b_', 180], ['第6部 第1章 第3幕', 't18c_', 180],
];

const need = (L) => expForLevel(L + 1) - expForLevel(L);

// 出現表 1つの 戦い [{ w（わりあい）, exp, catchLv }]
export function tableFights(id, floor = 0) {
  return ENCOUNTER_TABLES[id].map((g) => {
    let exp = 0, top = 0;
    for (const [sp, a, b] of g.group) {
      const m0 = MONSTERS[sp];
      let bonus = 0, lv = m0.lv + STORY_MARGIN;
      if (floor) {
        const m = { ...m0, maxHp: m0.hp, maxMp: m0.mp, atk: m0.str, dfn: m0.def, healPow: m0.mag };
        scaleEnemy(m, sdEnemyLv(floor), sdPower(floor));
        bonus = scaledRewardBonus({ combatants: [{ side: 'enemy', alive: false, species: sp, rewardK: m.rewardK }] }).exp;
        lv = Math.min(m.lv, storyTopLv());
      }
      exp += ((a + b) / 2) * (m0.exp + bonus);
      top = Math.max(top, lv);
    }
    return { w: g.w, exp: rewardExp(exp), catchLv: top };
  });
}

// Lv L の 時、1つ 上がるまでの 戦いの 回数（fights … 出現表の 戦い・fade … 境目の はば）
export function fightsFor(L, fights, fade = CATCH_FADE) {
  let W = 0, E = 0;
  for (const f of fights) { W += f.w; E += f.w * f.exp * catchUpMult(L, f.catchLv, fade); }
  return need(L) / (E / W);
}

// 章ごと: from → to に かかる 回数（場所の 出現表 ぜんぶの 平均。どの 場所も 同じだけ 歩く と する）
export function actFights(pre, from, to, fade = CATCH_FADE) {
  const ids = Object.keys(ENCOUNTER_TABLES).filter((k) => k.startsWith(pre) && Array.isArray(ENCOUNTER_TABLES[k]));
  const all = ids.flatMap((k) => { const f = tableFights(k); const W = f.reduce((a, x) => a + x.w, 0); return f.map((x) => ({ ...x, w: x.w / W })); });
  let n = 0;
  for (let L = from; L < to; L++) n += fightsFor(L, all, fade);
  return n;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  registerSdVariants();
  const fades = process.argv[2] ? process.argv[2].split(',').map(Number) : [CATCH_FADE];
  console.log(`章ごと（前の ボスの レベル → この ボスの レベル）。前＝第133回（境目 なし）。はば ${fades.join('・')}`);
  let prev = 96;
  for (const [name, pre, boss] of STORY_ACTS) {
    const was = actFights(pre, prev, boss, 0);
    const lvs = Object.keys(ENCOUNTER_TABLES).filter((k) => k.startsWith(pre) && Array.isArray(ENCOUNTER_TABLES[k])).flatMap((k) => ENCOUNTER_TABLES[k].flatMap((g) => g.group.map(([sp]) => MONSTERS[sp].lv)));
    console.log(`${name} 魔物Lv${Math.min(...lvs)}〜${Math.max(...lvs)} Lv${prev}→${boss}: 前 ${was.toFixed(0)}回${fades.map((f) => { const n = actFights(pre, prev, boss, f); return ` / はば${f} ${n.toFixed(0)}回（＋${(n - was).toFixed(0)}）`; }).join('')}`);
    prev = boss;
  }
  const line = (label, Ls, fights) => { for (const L of Ls) console.log(`${label} Lv${L}: 前 ${fightsFor(L, fights, 0).toFixed(1)}回${fades.map((f) => ` / はば${f} ${fightsFor(L, fights, f).toFixed(1)}回`).join('')}`); };
  for (const [t, a, b] of [['t13a_road', 132, 143], ['t13d_tower', 139, 151]]) line(t, Array.from({ length: b - a + 1 }, (_, i) => a + i), tableFights(t));
  for (const L of [125, 137, 145]) for (let f = L - 4; f <= L + 4; f++) line(`ひみつの${f}階（敵Lv${f + 3}）`, [L], tableFights(ensureSdTable(f), f));
}
