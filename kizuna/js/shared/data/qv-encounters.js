





import { QV_TIER_TOP, tierEnc, tierMon } from './qv-tiers.js?v=920969a41edb';

export const FIXED_QV = {
qv_w1: { group: [['qv_w_deer', 1, 1]], bg: 'snowforest', bgm: 'boss', canFlee: true, boss: true },
qv_w2: { group: [['qv_w_bird', 1, 1]], bg: 'desert', bgm: 'boss', canFlee: true, boss: true },
qv_w3: { group: [['qv_w_frog', 1, 1]], bg: 'c12c_valley', bgm: 'boss', canFlee: true, boss: true },
qv_w4: { group: [['qv_w_crab', 1, 1]], bg: 'c12d_lake', bgm: 'boss', canFlee: true, boss: true },
qv_a1_bug: { group: [['gear_beetle', 2, 2]], bg: 'beach', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
};


for (const id of ['qv_w1', 'qv_w2', 'qv_w3', 'qv_w4']) {
const e = FIXED_QV[id];
for (let t = 1; t <= QV_TIER_TOP; t++) FIXED_QV[tierEnc(id, t)] = { ...e, group: e.group.map(([sp, a, b]) => [tierMon(sp, t), a, b]) };
}
