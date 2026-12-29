// 第6部 第2章 第1幕の 名前（人・土地・小さな 印・品）。地図・台本・絵の 係が 使う ※ ネタバレ注意（docs/part6/serifu-c19a.txt）
export const C19A_NAME = { dock: '船着き場', sea: '根の海', t: '種の島', a: '雨の島', ship: 'さかさの船', t2: '抜き残し', a2: 'あまやどり' }; // t2・a2 … 島の 人が 付けた 名前（通した 後の 土地の 名前）
export const HAKOBE19 = 'ハコベ', TOYO19 = 'トヨ', TSUYU19 = 'ツユ', OKUMI19 = 'オクミ';
export const KUSA19 = '草を抜く人', OBAA19 = 'おばあさん', NEMU19 = 'ねむらない子'; // 名前を 聞く 前

// 幕の 中の 小さな 印（どこで 切れても 続きから・調べた 物・より道）。セーブは これが ふえるだけ
export const C19A_MARK = {
  neta: 'c19a_m_neta', // 0 二日 ねた 人
  umi: 'c19a_m_umi', moya: 'c19a_m_moya', // 2 四つの 色・もやで 向きが もどった（1回だけの 一言）
  t1: 'c19a_m_t1', t2: 'c19a_m_t2', t3: 'c19a_m_t3', t4: 'c19a_m_t4', t5: 'c19a_m_t5', t6: 'c19a_m_t6', // 種の 島: 浜・一つめの 土・ふうせん草・花壇・今日の 分・ボスの 前
  a1: 'c19a_m_a1', a2: 'c19a_m_a2', a3: 'c19a_m_a3', a4: 'c19a_m_a4', a5: 'c19a_m_a5', // 雨の 島: 舟着き・葉の 舟・船の 腹の 下・日って 何・ボスの 前
  tmai: 'c19a_m_tmai', amai: 'c19a_m_amai', // 種が 舞った（3-9 から）・一段ずつ やんだ（4-9 から）
  nami: 'c19a_m_sazanami', // 6-1 さざ波
  pt: 'c19a_mark_tane', pa: 'c19a_mark_ame', // 5 きざみの 柱
  ht: 'c19a_m_ht', ha: 'c19a_m_ha', // 5-3 柱の 人の 事を 聞いた
  mise: 'c19a_m_mise', // 店の 初めて
  f0: 'c19a_f_0', f1: 'c19a_f_1', f2: 'c19a_f_2', f3: 'c19a_f_3', f4: 'c19a_f_4', fend: 'c19a_f_end', // より道1 花壇の 札
  g0: 'c19a_g_0', g1: 'c19a_g_1', g2: 'c19a_g_2', g3: 'c19a_g_3', gend: 'c19a_g_end', // より道2 雨の 楽器
};
export const C19A_ITEM = { hige: 'c19a_hige', ito: 'c19a_ito', kanmuri: 'c19af_kanmuri', ooba: 'c19af_ooba', akari: 'c19af_akari', maekake: 'c19af_maekake' }; // 根のひげ・雨の糸・草かんむり・雨よけの大葉・水明かりのランタン・種まきの前かけ
export const C19A_GIFT = { kanmuri: 'c19a_g_kanmuri', akari: 'c19a_g_akari' }; // より道の ほうび（1人ずつ 1回）
// 宝箱（場所は c19a-rows.js の C19A_CHEST_SPOTS と 同じ じゅん。数は 戦いの 係が 直して よい）
export const C19A_CHESTS = {
  c19a_b1: { item: C19A_ITEM.hige, n: 3 }, c19a_b2: { item: 'star_sand', n: 30 }, // 種の 島1
  c19a_b3: { item: C19A_ITEM.hige, n: 3 }, c19a_b4: { gold: 76000 }, c19a_b5: { item: 'land_shard', n: 30 }, c19a_b6: { item: C19A_ITEM.hige, n: 4 }, // 種の 島2・3
  c19a_b7: { item: C19A_ITEM.ito, n: 3 }, c19a_b8: { item: 'silver_shard', n: 32 }, // 雨の 島1
  c19a_b9: { gold: 80000 }, c19a_b10: { item: 'star_shard', n: 30 }, c19a_b11: { item: C19A_ITEM.ito, n: 4 }, c19a_b12: { item: 'land_shard', n: 30 }, // 雨の 島2・3
};
export const C19A_CHEST_IDS = Object.keys(C19A_CHESTS);
