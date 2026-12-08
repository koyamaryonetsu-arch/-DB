// 第117回 T班: 宝の洞窟の 新しい 主（monsters-tm2.js）の ならし（TM_BOSS_ADJ）を さがす
// つかいかた: node tools/sim-tm-adj.mjs [回数] [主,主,…]
//   めやす（第40回・第65回と おなじ）: 主の レベル＋3 の 4人（その ころの 店の 装備・職業Lv10・完全オート）
//   ・ふつうの 主 … 地図 Lv8・20・36・46 の 平均の 勝率が 前の 6しゅの 平均（TARGET。8わり半 くらい）に 近い ADJ
//   ・金の 地図の 主 … 金の 地図の 強さ（TM_GOLD_POW・TM_GOLD_LV）で 勝率 TARGET_GOLD（7わり くらい）に 近い ADJ
//   2つに 分けて さがす（ADJ 0.5〜1.4）。出た 数を data/treasure.js の TM_BOSS_ADJ に 書く
import { tmRun, tmBossLv } from './sim-boss.mjs';
import { MONSTERS_TM } from '../public/js/shared/data/monsters-tm.js';
import { MONSTERS_TM2 } from '../public/js/shared/data/monsters-tm2.js';
import { tmBossPow } from '../public/js/shared/data/treasure.js';
import { MAX_LEVEL } from '../public/js/shared/stats.js';

const N = Number(process.argv[2] || 10);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const LVS = [8, 20, 36, 46];
const TARGET = 0.85, TARGET_GOLD = 0.7;
const seedOf = (i) => 777 + i * 7919;

function rate(sp, adj, gold) {
  let w = 0, t = 0;
  for (const L of LVS) {
    const plv = Math.min(MAX_LEVEL, Math.round(tmBossLv(L)) + 3);
    // tmBossPow は ADJ を かけた 数なので、ADJ を はずして かけなおす
    const base = tmBossPow(L, '__none__');
    for (let i = 0; i < N; i++) {
      const r = tmRun(L, sp, plv, 'shopT', seedOf(i), Math.round(base * adj * 100) / 100, gold);
      if (r.outcome === 'win') w++;
      t++;
    }
  }
  return w / t;
}

// 前の 6しゅの 平均（くらべる ため）
if (!only) {
  const old = Object.keys(MONSTERS_TM).filter((sp) => !MONSTERS_TM2[sp]);
  let s = 0;
  for (const sp of old) s += rate(sp, ({ tm_golem: 0.85, tm_dragon: 0.9, tm_king: 0.97, tm_knight: 0.97, tm_serpent: 1.06, tm_panther: 1.06 })[sp], false);
  console.log(`前の 6しゅの 平均 ${(s / old.length * 100).toFixed(0)}%`);
}
const out = {};
for (const sp of Object.keys(MONSTERS_TM2).filter((x) => !only || only.includes(x))) {
  const gold = !!MONSTERS_TM2[sp].tmGold;
  const target = gold ? TARGET_GOLD : TARGET;
  let lo = 0.5, hi = 1.4;
  for (let k = 0; k < 6; k++) {
    const mid = (lo + hi) / 2;
    if (rate(sp, mid, gold) > target) lo = mid;
    else hi = mid;
  }
  const adj = Math.round(((lo + hi) / 2) * 100) / 100;
  out[sp] = adj;
  console.log(`${sp} ${MONSTERS_TM2[sp].name}${gold ? '（金）' : ''} ADJ ${adj} 勝率 ${(rate(sp, adj, gold) * 100).toFixed(0)}%`);
}
console.log(JSON.stringify(out));
