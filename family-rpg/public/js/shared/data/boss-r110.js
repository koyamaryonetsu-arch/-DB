// 第110回 T班: 第3部の ボス 25戦の 数字（新しい 物さし。docs/plan-r110-power.md の 3 と「T班の 実装メモ」）
//   物さし … 超級職 4人（勇者・大神官・大賢者・ゴッドハンド）・職業Lv10・系統マスター・その ころの 店の いちばん よい 品・新しい 強さの しくみ
//   （tools/sim-ch9.mjs の KIT=shop・tools/sim-r110.mjs）
//   攻撃の 上限（物さしの 4人に。会心・弱点 なし の 平均）: 単体 … いちばん HP の 少ない 人の 最大HPの 45% まで・全体 … 1人 30% まで
//   ここに ある 数は 魔物・技の 表（monsters-c9a.js 〜 monsters-c11d.js・abilities-c9a.js 〜 abilities-c11d.js）に かさねる（monsters.js・abilities.js の さいご）
//     dmgK … その ボスの ダメージの 倍率（味方への ダメージ ぜんぶ。shared/battle.js の damage）
//     hp・speed … HP と 行動ゲージの 速さ（もとの 数は 魔物の 表に のこす）
//     c9a・c10 … など … しくみの 数（大技の 倍率・人数の 表 few・bare・solo）。配列は おきかえ
//   ab … 技の 数（呪文の base・物理の mult など）
export const BOSS_R110 = {
  mon: {
    // trio
    c9a_suitoru: { dmgK: { k: 0.1761, few: [1, 1, 1, 1, 1], bare: [0.709, 0.892], solo: 0.879 }, hp: 32340, speed: 3.333, spdK: { solo: 0.45 }, c9a: { few: { atk: [1.4, 0.85, 1.25, 1.4, 1.65], hp: [0.848, 0.6, 0.55, 0.4, 0.4] }, bare: { atk: [1.4, 1.4] }, solo: { atk: 1.4, hp: 0.336 } } },
    c9a_suikomi: { dmgK: { k: 0.1761, few: [1, 1, 1, 1, 1], bare: [0.709, 0.892], solo: 0.879 }, hp: 4730 },
    // trial
    c9a_hoshimori: { dmgK: { k: 0.1612, few: [1, 1, 1, 1, 1], bare: [1, 1], solo: 0.818 }, c9a: { breath: [752, 806], few: { dawn: [9, 11, 13, 27, 11], atk: [1.6, 1.1, 1.2, 1.6, 3.2] }, darkEvery: 2, solo: { dawn: 14, atk: 1.6 }, bare: { atk: [1.6, 1.6] } }, speed: 1.815, spdK: { solo: 0.455 } },
    // king
    c9b_dededon: { dmgK: { k: 0.1344, few: [0.892, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.767 }, c9b: { jumpMult: 0.846, few: { atk: [1.9, 1.2, 1.5, 1.9, 2.15] }, bare: { atk: [1.9, 1.9] }, solo: { atk: 1.9, hp: 0.404 } }, hp: 24180, speed: 4.915, spdK: { solo: 0.305 } },
    c9b_dish_meat: { dmgK: { k: 0.1344, few: [0.892, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.767 }, hp: 1000 },
    c9b_dish_cake: { dmgK: { k: 0.1344, few: [0.892, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.767 }, hp: 1000 },
    c9b_dish_soup: { dmgK: { k: 0.1344, few: [0.892, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.767 }, hp: 1000 },
    // riddle
    c9c_nazokake: { dmgK: { k: 0.1208, few: [0.842, 1, 1, 1, 1], bare: [0.449, 0.615], solo: 0.4 }, c9c: { few: { limit: [13, 13, 13, 13, 13], atk: [1.95, 1.8, 1.85, 1.95, 2.2], hp: [0.636, 0.42, 0.4, 0.33, 0.35] }, solo: { limit: 3, rest: 1, atk: 1.95, hp: 0.646 }, rest: 2, every: 5, bare: { atk: [1.95, 1.95] } }, hp: 42180, speed: 6.331, spdK: { solo: 0.237 } },
    // trio2
    c9c_hikkuri: { c9c: { pochi: { mult: 1.495 }, boom: { mult: 1.063 }, few: { atk: [1.55, 1.3, 1.4, 1.55, 1.7] }, bare: { atk: [1.55, 1.55] }, solo: { atk: 1.55, hp: 0.259 } }, dmgK: { k: 0.1139, few: [0.944, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.558 }, hp: 60390, speed: 4.555, spdK: { solo: 0.329 } },
    // mu
    c9d_mu: { c9d: { doon: { mult: 0.834 }, few: { atk: [1.25, 0.8, 0.85, 1.25, 1.25] }, bare: { atk: [1.25, 1.25] }, solo: { atk: 1.25, hp: 0.37 } }, dmgK: { k: 0.1423, few: [1, 1, 1, 1, 1], bare: [0.632, 0.944], solo: 0.927 }, hp: 13680, speed: 2.19, spdK: { solo: 0.411 } },
    c9d_mumu: { dmgK: { k: 0.1423, few: [1, 1, 1, 1, 1], bare: [0.632, 0.944], solo: 0.927 }, hp: 8210, speed: 2.19, spdK: { solo: 0.411 } },
    // tamagon
    c10r_tamagon: { c10: { drill: { mult: 0.839 }, few: { atk: [1, 1.05, 0.9, 1, 1.25] }, bare: { atk: [1, 1] }, solo: { atk: 1, hp: 0.424 } }, dmgK: { k: 0.0981, few: [1, 1, 1, 1, 1], bare: [0.892, 1], solo: 0.632 }, hp: 35730, speed: 3.584, spdK: { solo: 0.419 } },
    // mold
    c10g_mold: { dmgK: { k: 0.1065, few: [1, 1, 1, 1, 1], bare: [0.73, 0.795], solo: 1 }, c10: { bomb: { mult: 0.704 }, few: { atk: [1.4, 1.3, 0.85, 1.4, 2.5] }, bare: { atk: [1.4, 1.4], hp: [0.384, 2.018] }, solo: { atk: 1.4, hp: 0.268 } }, hp: 29820, speed: 4.753, spdK: { solo: 0.252 } },
    // gecko
    c10b_gecko: { dmgK: { k: 0.0881, few: [1, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.55 }, hp: 24250, speed: 5.254, spdK: { solo: 0.257 }, c10b: { few: { atk: [1.12, 0.62, 0.8, 1.12, 1.4], hp: [1.1, 0.75, 0.75, 0.65, 0.6] }, bare: { atk: [1.12, 1.12] }, solo: { atk: 1.12, hp: 0.404 } } },
    // owl
    c10b_owl: { dmgK: { k: 0.0868, few: [1, 1, 1, 1, 1], bare: [0.632, 0.892], solo: 1 }, hp: 5220, speed: 9.634, spdK: { solo: 0.432 }, c10b: { few: { atk: [1.06, 1, 0.85, 1.06, 0.97], hp: [2.2, 0.8, 0.9, 0.71, 0.9] }, bare: { atk: [1.06, 1.06] }, solo: { atk: 1.06, hp: 0.3 } } },
    c10b_owl_fake: { dmgK: { k: 0.0868, few: [1, 1, 1, 1, 1], bare: [0.632, 0.892], solo: 1 }, hp: 5220, speed: 9.634, spdK: { solo: 0.432 } },
    // colonel
    c10c_muscari: { dmgK: { k: 0.0973, few: [1, 1, 1, 1, 1], bare: [0.632, 0.892], solo: 0.503 }, c10c: { bolt: { mult: 0.845 }, few: { atk: [1.05, 0.76, 0.85, 1.05, 1.1] }, bare: { atk: [1.05, 1.05] }, solo: { atk: 1.05, hp: 0.424 } }, hp: 20350, speed: 4.253, spdK: { solo: 0.466 } },
    // algol
    c10c_algol: { dmgK: { k: 0.0862, few: [1, 1, 1, 1, 1], bare: [0.67, 0.709], solo: 1 }, c10c: { ring: { mult: 0.807 }, few: { atk: [1.03, 0.77, 0.8, 1.03, 1.15], hp: [1.546, 0.73, 0.7, 0.65, 0.55] }, bare: { atk: [1.03, 1.03] }, solo: { atk: 1.03, hp: 0.375 } }, hp: 34160, speed: 7.578, spdK: { solo: 0.264 } },
    // gate1
    c10d_shard: { dmgK: { k: 0.1802, few: [0.892, 1, 1, 1, 1], bare: [0.475, 0.632], solo: 0.705 }, hp: 17120, speed: 6.5, spdK: { solo: 0.231 }, c10d: { few: { atk: [1, 0.9, 1, 1, 1], hp: [1.98, 0.8, 1, 1, 1.1] }, bare: { atk: [1, 1] }, solo: { atk: 1, hp: 0.509 } } },
    // gate2
    c10d_shard_w: { dmgK: { k: 0.2312, few: [1, 1, 1, 1, 1], bare: [0.651, 0.795], solo: 0.597 }, hp: 14410, speed: 2.376, spdK: { solo: 0.505 }, c10d: { few: { atk: [1, 0.9, 1, 1, 1], hp: [0.99, 0.8, 1, 1, 1.1] }, bare: { atk: [1, 1] }, solo: { atk: 1, hp: 0.404 } } },
    // gate3
    c10d_shard_m: { dmgK: { k: 0.2444, few: [0.892, 1, 1, 1, 1], bare: [0.581, 0.795], solo: 0.503 }, hp: 10860, speed: 2.766, spdK: { solo: 0.434 }, c10d: { few: { atk: [1, 0.9, 1, 1, 1], hp: [2.568, 0.8, 1, 1, 1.1] }, bare: { atk: [1, 1] }, solo: { atk: 1, hp: 0.44 } } },
    // gate4
    c10d_shard_s: { dmgK: { k: 0.3127, few: [1, 1, 1, 1, 1], bare: [0.751, 0.795], solo: 0.503 }, hp: 11190, speed: 1.225, spdK: { solo: 0.857 }, c10d: { few: { atk: [1, 0.85, 1, 1, 1], hp: [1.4, 0.8, 1, 1, 1.1] }, bare: { atk: [1, 1] }, solo: { atk: 1, hp: 0.34 } } },
    // mirror
    c10d_mirare: { c10d: { measure: { mult: 1.221 }, few: { atk: [1, 0.66, 0.8, 1, 1.1], hp: [2.319, 0.62, 0.65, 0.6, 0.32] }, bare: { atk: [1, 1], hp: [0.162, 0.52] }, solo: { atk: 1 } }, dmgK: { k: 0.0817, few: [1, 1, 1, 1, 1], bare: [0.564, 0.709], solo: 0.892 }, hp: 3470, speed: 5.054, spdK: { solo: 0.356 } },
    c10d_copy: { dmgK: { k: 0.0817, few: [1, 1, 1, 1, 1], bare: [0.564, 0.709], solo: 0.892 }, hp: 370 },
    // beast
    c11a_beast_head: { c11a: { roar: { mult: 1.097 }, few: { atk: [1.05, 0.85, 1, 1.05, 1.1], hp: [1.5, 0.8, 1, 0.7, 0.85] }, bare: { atk: [1.05, 1.05] }, solo: { atk: 1.05, hp: 0.905 } }, dmgK: { k: 0.3556, few: [1, 1, 1, 1, 1], bare: [0.67, 0.709], solo: 0.842 }, hp: 3140, speed: 1.496, spdK: { solo: 0.652 } },
    c11a_beast_chest: { dmgK: { k: 0.3556, few: [1, 1, 1, 1, 1], bare: [0.67, 0.709], solo: 0.842 }, hp: 3140, speed: 1.427, spdK: { solo: 0.652 }, c11a: { few: { atk: [1.05, 0.85, 1, 1.05, 1.1], hp: [1.5, 0.8, 1, 0.7, 0.85] }, bare: { atk: [1.05, 1.05] }, solo: { atk: 1.05, hp: 0.905 } } },
    c11a_beast_tail: { dmgK: { k: 0.3556, few: [1, 1, 1, 1, 1], bare: [0.67, 0.709], solo: 0.842 }, hp: 3140, speed: 1.496, spdK: { solo: 0.652 }, c11a: { few: { atk: [1.05, 0.85, 1, 1.05, 1.1], hp: [1.5, 0.8, 1, 0.7, 0.85] }, bare: { atk: [1.05, 1.05] }, solo: { atk: 1.05, hp: 0.905 } } },
    // pirate
    c11a_captain: { dmgK: { k: 0.0751, few: [1, 1, 1, 1, 1], bare: [1, 0.632], solo: 1 }, c11a: { anchor: { mult: 0.43 }, few: { atk: [1.12, 0.78, 1, 1.12, 1.15], hp: [1.202, 0.75, 1, 0.68, 0.65] }, bare: { atk: [1.12, 1.12], hp: [0.75, 1] }, solo: { atk: 1.12 } }, hp: 26010, speed: 4.209, spdK: { bare: [0.6, 1], solo: 0.435 } },
    // keeper
    c11b_keeper: { c11b: { wave: { mult: 0.955 }, few: { atk: [1.05, 0.9, 0.95, 1.05, 1.05], hp: [1.7, 0.95, 0.95, 1.1, 1.25] }, bare: { atk: [1.05, 1.05] }, solo: { atk: 1.05, hp: 1.5 } }, dmgK: { k: 0.2277, few: [1, 1, 1, 1, 1], bare: [0.651, 0.795], solo: 1 }, hp: 18750, speed: 3.968, spdK: { solo: 0.551 } },
    // oboro
    c11b_tennin: { dmgK: { k: 0.2261, few: [1, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.813 }, hp: 2060, speed: 2.524, spdK: { solo: 0.565 } },
    c11b_oboro: { dmgK: { k: 0.2261, few: [1, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 0.813 }, hp: 15410, speed: 2.657, spdK: { solo: 0.565 }, c11b: { few: { atk: [1, 0.92, 0.95, 1, 1.08], hp: [1.6, 0.97, 0.95, 1, 1.25] }, bare: { atk: [1, 1] }, solo: { atk: 1 } } },
    // mecha
    c11c_marm: { c11c: { rocket: { mult: 0.957 }, few: { atk: [1.23, 0.85, 0.9, 1.23, 1.25] }, bare: { atk: [1.23, 1.23] }, solo: { atk: 1.23, hp: 1.45 } }, dmgK: { k: 0.2821, few: [1, 1, 1, 1, 1], bare: [0.632, 0.842], solo: 0.62 }, hp: 9070, speed: 1.515, spdK: { solo: 0.654 } },
    c11c_mhead: { dmgK: { k: 0.2821, few: [1, 1, 1, 1, 1], bare: [0.632, 0.842], solo: 0.62 }, hp: 10970, speed: 1.423, spdK: { solo: 0.654 }, c11c: { few: { atk: [1.23, 0.85, 0.9, 1.23, 1.25] }, bare: { atk: [1.23, 1.23] }, solo: { atk: 1.23, hp: 1.45 } } },
    c11c_mleg: { dmgK: { k: 0.2821, few: [1, 1, 1, 1, 1], bare: [0.632, 0.842], solo: 0.62 }, hp: 9070, speed: 1.377, spdK: { solo: 0.654 }, c11c: { few: { atk: [1.23, 0.85, 0.9, 1.23, 1.25] }, bare: { atk: [1.23, 1.23] }, solo: { atk: 1.23, hp: 1.45 } } },
    // ace
    c11c_guard: { dmgK: { k: 0.4269, few: [0.892, 1, 1, 1, 1], bare: [0.503, 0.67], solo: 0.42 }, hp: 1930, speed: 1.927, spdK: { solo: 0.701 } },
    c11c_ace: { c11c: { star: { base: [446, 470] }, moon: { base: [407, 470] }, comet: { mult: 0.988 }, few: { atk: [0.88, 0.74, 0.95, 0.88, 0.92] }, bare: { atk: [0.88, 0.88] }, solo: { atk: 0.88, hp: 0.78 } }, dmgK: { k: 0.4269, few: [0.892, 1, 1, 1, 1], bare: [0.503, 0.67], solo: 0.42 }, hp: 15410, speed: 2.141, spdK: { solo: 0.701 } },
    // duo
    c11d_mirror: { dmgK: { k: 0.1856, few: [1, 1, 1, 1, 1], bare: [0.564, 0.73], solo: 0.632 }, hp: 9950, speed: 2.906, spdK: { solo: 0.568 }, c11d: { few: { atk: [1.3, 0.85, 0.92, 1.3, 1.3] }, bare: { atk: [1.3, 1.3] }, solo: { atk: 1.3, hp: 1.932 } } },
    c11d_moon: { dmgK: { k: 0.1856, few: [1, 1, 1, 1, 1], bare: [0.564, 0.73], solo: 0.632 }, hp: 9950, speed: 2.906, spdK: { solo: 0.568 }, c11d: { few: { atk: [1.3, 0.85, 0.92, 1.3, 1.3] }, bare: { atk: [1.3, 1.3] }, solo: { atk: 1.3, hp: 1.932 } } },
    // queen
    c11d_queen: { dmgK: { k: 0.1865, few: [0.75, 1, 1, 1, 1], bare: [0.632, 0.795], solo: 1 }, c11d: { shine: { loose: 0.97, held: 0.62 }, few: { atk: [1.2, 0.85, 0.92, 1.2, 1.25], hp: [1.6, 0.85, 0.9, 0.75, 0.95] }, bare: { atk: [1.2, 1.2] }, solo: { atk: 1.2 } }, hp: 17940, speed: 2.981, spdK: { solo: 0.654 } },
  },
  ab: {
    m9t_pochi: { effect: { base: [984, 1060] } },
    m9t_hose: { effect: { mult: 0.862 } },
    m9t_bomb: { effect: { base: [660, 720] } },
    m9h_hoot: { effect: { base: [754, 796] } },
    m9k_spin: { effect: { mult: 0.831 } },
    m9k_belly: { effect: { mult: 0.883 } },
    m9z_tail: { effect: { mult: 0.866 } },
    m9z_roar: { effect: { base: [1040, 1123] } },
    m9s_punch: { effect: { mult: 1.566 } },
    m9s_sandgun: { effect: { mult: 1.046 } },
    m9m_pat: { effect: { mult: 1.149 } },
    m9m_bounce: { effect: { mult: 0.8 } },
    m9m_spin: { effect: { base: [872, 941] } },
    m10t_flame: { effect: { base: [2049, 2220] } },
    m10t_steam: { effect: { base: [1358, 1501] } },
    m10m_cane: { effect: { mult: 1.237 } },
    m10m_prop: { effect: { base: [1267, 1400] } },
    m10x_cane: { effect: { mult: 1.281 } },
    m10x_sand: { effect: { base: [1415, 1572] } },
    m10o_moon: { effect: { base: [2384, 2531] } },
    m10o_wing: { effect: { base: [1565, 1690] } },
    m10k_flash: { effect: { base: [2132, 2279] } },
    m10k_spark: { effect: { base: [1415, 1519] } },
    m10y_cold: { effect: { base: [2505, 2666] } },
    m10y_shard: { effect: { base: [1670, 1787] } },
    m10d_sd_flash: { effect: { base: [975, 1067] } },
    m10d_sw_cross: { effect: { mult: 0.84 } },
    m10d_sd_slash: { effect: { mult: 1.131 } },
    m10d_sm_wave: { effect: { base: [492, 542] } },
    m10d_ss_rain: { effect: { base: [395, 427] } },
    m10d_mr_glare: { effect: { base: [2793, 2953] } },
    m10d_mr_hands: { effect: { base: [1888, 2011] } },
    m11b_claw: { effect: { mult: 1.07 } },
    m11b_pulse: { effect: { base: [604, 647] } },
    m11b_dust: { effect: { base: [410, 442] } },
    m11b_sweep: { effect: { mult: 0.81 } },
    m11p_saber: { effect: { mult: 0.97 } },
    m11p_cannon: { effect: { base: [1833, 1967] } },
    m11k_beam: { effect: { base: [976, 1049] } },
    m11k_bash: { effect: { mult: 1.342 } },
    m11t_sleeve: { effect: { mult: 1.244 } },
    m11o_whip: { effect: { mult: 1.41 } },
    m11r_punch: { effect: { mult: 0.97 } },
    m11r_grab: { effect: { mult: 1.037 } },
    m11l_kick: { effect: { mult: 1.084 } },
    m11h_horn: { effect: { base: [444, 486] } },
    m11l_stomp: { effect: { mult: 0.753 } },
    m11u_glare: { effect: { mult: 1.375 } },
    m11u_whip: { effect: { mult: 1.459 } },
    m11u_back_o: { effect: { mult: 1.401 } },
    m11u_back_m: { effect: { mult: 1.45 } },
    m11q_strike: { effect: { mult: 1.473 } },
    m10x_tail: { effect: { mult: 1.166 } },
  },
};

function merge(t, p) {
  for (const [k, v] of Object.entries(p)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object') merge(t[k], v);
    else t[k] = v;
  }
}
// かさねる 前の 数（もどす ため。テストの test/r110-old.js が 前の しくみを ためす 間だけ もどす）
const clone = (v) => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);
function snap(t, p) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) o[k] = snap(t[k], v);
    else o[k] = { old: clone(t[k]), had: k in t };
  }
  return o;
}
function unsnap(t, o) {
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object' && !('had' in v)) unsnap(t[k], v);
    else if (v.had) t[k] = clone(v.old);
    else delete t[k];
  }
}
const ORIG = { mon: {}, ab: {} };
export function applyBossR110Monsters(MONSTERS) {
  for (const [sp, v] of Object.entries(BOSS_R110.mon)) {
    if (!MONSTERS[sp]) continue;
    ORIG.mon[sp] = snap(MONSTERS[sp], v);
    merge(MONSTERS[sp], clone(v));
  }
}
export function applyBossR110Abilities(ABILITIES) {
  for (const [id, v] of Object.entries(BOSS_R110.ab)) {
    if (!ABILITIES[id]) continue;
    ORIG.ab[id] = snap(ABILITIES[id], v);
    merge(ABILITIES[id], clone(v));
  }
}
// on … false で かさねる 前の 数に もどす・true で また かさねる（テスト用）
export function setBossR110(on, MONSTERS, ABILITIES) {
  for (const [sp, o] of Object.entries(ORIG.mon)) if (MONSTERS[sp]) (on ? merge(MONSTERS[sp], clone(BOSS_R110.mon[sp])) : unsnap(MONSTERS[sp], o));
  for (const [id, o] of Object.entries(ORIG.ab)) if (ABILITIES[id]) (on ? merge(ABILITIES[id], clone(BOSS_R110.ab[id])) : unsnap(ABILITIES[id], o));
}
