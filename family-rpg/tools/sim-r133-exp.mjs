// 第133回 G1: Lv100 から 上の 経験値の 倍率（data/exp-slow.js）の たしかめ（docs/plan-r133-growth.md の 1章・G1 実装メモ）
//   その レベルの 魔物と 戦った 時、1つ 上がるまでの 戦いの 回数を 計算で 出す（戦いの 中身は 回さない。数だけ）
//     ・ひみつのダンジョン … その レベルの 魔物が 出る 階（階 = レベル − 3）。強くした 魔物の ぶん（scaledRewardBonus）も 入れる
//     ・物語の 場所 … 魔物の レベルが その レベルより 3 下の 出現表（追いつき〈＋3〉が 終わった 所。第4部の さいごの Lv146 ＋3 より 上は ない）
//     どちらも 1体の 数は 出現表の 平均・きほんの 倍率（経験値 0.6）。帽子・設定の 倍率は なし
//   つかいかた: node tools/sim-r133-exp.mjs [ステップ（5）]
const R = '../public/js/shared/';
const { MONSTERS } = await import(R + 'data/monsters.js');
const { ENCOUNTER_TABLES } = await import(R + 'data/encounters.js');
const S = await import(R + 'data/secret.js');
const { scaleEnemy, scaledRewardBonus } = await import(R + 'data/treasure.js');
const { rewardExp } = await import(R + 'data/difficulty.js');
const { expForLevel, MAX_LEVEL } = await import(R + 'stats.js');
const { levelExpMult, storyTopLv, STORY_MARGIN } = await import(R + 'data/exp-slow.js');

S.registerSdVariants?.();

// 出現表 1つの 戦い 1回の 経験値（平均）と 敵の いちばん 高い レベル（平均）
function tableExp(table, L = null, pow = 1, curve = false) {
  let W = 0, E = 0, LV = 0;
  for (const g of table) {
    let e = 0, top = 0;
    for (const [sp, a, b] of g.group) {
      const m0 = MONSTERS[sp];
      if (!m0) continue;
      let bonus = 0, lv = m0.lv;
      if (L) {
        const m = { ...m0, maxHp: m0.hp, maxMp: m0.mp, atk: m0.str, dfn: m0.def, healPow: m0.mag };
        scaleEnemy(m, L, pow, { curve });
        bonus = scaledRewardBonus({ combatants: [{ side: 'enemy', alive: false, species: sp, rewardK: m.rewardK, rewardExpK: m.rewardExpK }] }).exp;
        lv = m.lv;
      }
      e += ((a + b) / 2) * (m0.exp + bonus);
      top = Math.max(top, lv);
    }
    W += g.w; E += g.w * e; LV += g.w * top;
  }
  return W ? { exp: rewardExp(E / W), lv: LV / W } : null;
}

// 物語の 出現表（ひみつのダンジョン・宝の洞窟・闘技場は のぞく）
const story = [];
for (const [k, t] of Object.entries(ENCOUNTER_TABLES)) {
  if (!Array.isArray(t) || /^(sd|tm)\d/.test(k) || k.startsWith('arena')) continue;
  const r = tableExp(t);
  if (r && r.lv >= 90) story.push({ k, ...r });
}
const storyAt = (L) => story.filter((r) => Math.abs(r.lv - L) <= 1.5);

const step = Number(process.argv[2]) || 5;
const need = (L) => expForLevel(L + 1) - expForLevel(L);
console.log(`物語の 魔物の いちばん 高い レベル: ${storyTopLv()}`);
console.log(`Lv   倍率    1つに いる 経験値  ひみつのダンジョン（今→これから）  物語の 場所〈魔物が ${STORY_MARGIN} 下〉（今→これから）`);
let sumD = 0, sumS = 0;
const rows = [];
for (let L = 99; L < MAX_LEVEL; L++) {
  const f = L - 3;
  const sd = tableExp(ENCOUNTER_TABLES[S.ensureSdTable(f)], S.sdEnemyLv(f), S.sdPower(f), false);
  const m = levelExpMult(L);
  const nD = need(L) / sd.exp;
  sumD += nD / m;
  const st = storyAt(L - STORY_MARGIN);
  let nS = null;
  if (st.length) {
    nS = need(L) / (st.reduce((a, r) => a + r.exp, 0) / st.length);
    sumS += nS / m;
  }
  rows.push({ L, m, nD, nS });
  if ((L - 100) % step === 0 || L === 99 || L === MAX_LEVEL - 1) {
    const s = nS == null ? '（その レベルの 場所なし）' : `${nS.toFixed(1)} → ${(nS / m).toFixed(1)}回`;
    console.log(`${String(L).padEnd(4)} ${m.toFixed(3)}  ${String(need(L)).padStart(8)}         ${nD.toFixed(1)} → ${(nD / m).toFixed(1)}回             ${s}`);
  }
}
const from100 = rows.filter((r) => r.L >= 100);
const total = from100.reduce((a, r) => a + r.nD / r.m, 0);
const totalNow = from100.reduce((a, r) => a + r.nD, 0);
console.log(`\nLv100 → ${MAX_LEVEL}（ひみつのダンジョンで その レベルの 階）: 今 ${Math.round(totalNow)}回 → これから ${Math.round(total)}回`);
for (const per of [1, 1.5]) console.log(`  1回 ${per}分 なら 約${Math.round((total * per) / 60)}時間（今は 約${Math.round((totalNow * per) / 60)}時間）`);
