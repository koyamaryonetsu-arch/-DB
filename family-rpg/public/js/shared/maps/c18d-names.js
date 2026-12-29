// 第6部 第1章 第4幕の 名前（人・土地・小さな 印・品・宝箱）。地図・台本・絵の 係が 使う ※ ネタバレ注意（docs/part6/plan-c18d.md・serifu-c18d.txt）
export const C18D_NAME = { n: 'からの巣の森', t: '幹の中', top: 'うろ' };
export const ZENJI18 = 'ゼンジ', ASAGI18 = 'アサギ', TOMATTA18 = '止まった時計の人', DOTE18 = '土手の家の人', FAR_N18 = '遠くの声';

// 幕の 中の 小さな 印（どこで 切れても 続きから・より道・調べた 物）。物語の 係が 足す。セーブは これが ふえるだけ
export const C18D_MARK = {
  bowl: 'c18d_m_bowl', // 0 おかみの 家の 飯（こげ飯を 直した 時は meshi も）
  meshi: 'c18d_m_meshi', // 0-2 飯を 直した（台所の 書き付け）
  sew: 'c18d_m_sew', // 0-2 が 済んだ（日が かたむく）→ 1 かご
  ha: 'c18d_m_ha', hb: 'c18d_m_hb', hc: 'c18d_m_hc', // 2 三軒の 戸（a 時計・b 布屋・c 灯の番）: 済んだ
  la: 'c18d_m_la', lb: 'c18d_m_lb', lc: 'c18d_m_lc', // 2 戸口の 灯を つけた
  walk: 'c18d_m_walk', // 2-4 四十軒が 済んだ（場面3 から）
  shut: 'c18d_m_shut', // 4 が 済んだ（5-1 から）
  out: 'c18d_m_out', // 5-1 が 済んだ（町の 外れ 5-2 から）
  mori: 'c18d_m_mori', perch: 'c18d_m_perch', two: 'c18d_m_two', eda: 'c18d_m_eda', hit: 'c18d_m_hit', raft: 'c18d_m_raft', seat: 'c18d_m_seat', // 6 森の 顔・初めての 止まり木・二種類の 枝・きしむ 枝・当たった・水の 上の 巣・休み所
  b1: 'c18d_m_b1', b3: 'c18d_m_b3', b5: 'c18d_m_b5', b6: 'c18d_m_b6', // 下がった 黒い 枝（もう もどらない。番号は C18D の BRANCH18D）
  try1: 'c18d_m_try1', won1: 'c18d_m_won1', // 6-5 借り巣に いどんだ・勝った（戦いの すぐ 後。場面を 見終えた 印は C18D.kari）
  eight: 'c18d_m_eight', ha1: 'c18d_m_leaf', words: 'c18d_m_words', tsugi: 'c18d_m_tsugi', twig: 'c18d_m_twig', // 8 八つ・葉の 船・かべ・ツギの 店・落ちていた 枝
  try2: 'c18d_m_try2', won2: 'c18d_m_won2', // 9 息づまりに いどんだ・勝った（同じ。見終えた 印は C18D.iki）
  uro: 'c18d_m_uro', // 10 の 終わり（しおり）
  hari: 'c18d_m_hari', // 11 の 終わり（12 から）
  shima: 'c18d_m_shima', // 12 の 終わり（13 から）
  oruka: 'c18d_m_oruka', // 題の 後の オルカ
  yoru: 'c18d_m_yoru', tonari: 'c18d_m_tonari', // 題の 後の 初めての 夜（ハルカ）・ただいま号の「お隣の方」
  s0: 'c18d_s_0', // より道1 落ちた 巣（s1〜s7 は 番号。もどした 巣）
  s1: 'c18d_s_1', s2: 'c18d_s_2', s3: 'c18d_s_3', s4: 'c18d_s_4', s5: 'c18d_s_5', s6: 'c18d_s_6', s7: 'c18d_s_7', sall: 'c18d_s_all', snext: 'c18d_s_next',
  ta: 'c18d_t_a', tb: 'c18d_t_b', tc: 'c18d_t_c', tport: 'c18d_t_port', tcall: 'c18d_t_call', tdone: 'c18d_t_done', // より道2 旅じたく
  t0: 'c18d_t_0', tb0: 'c18d_t_b0', tao: 'c18d_t_ao', tc0: 'c18d_t_c0', tch: 'c18d_t_ch', tte: 'c18d_t_te', // より道2 の とちゅう（用を 聞いた・布屋の 話・青い 布・灯の番の 話・花の 名前・土手の 家の 手形）
  oo: 'c18d_m_oo', // より道3 大息づまりに 初めて 勝った
};
export const C18D_GIFT = { su: 'c18d_g_su', maekake: 'c18d_g_maekake', erimaki: 'c18d_g_erimaki', tsue: 'c18d_g_tsue' }; // 見た目の 品（1人ずつ 1回。宝箱には 入れない）
export const C18D_ITEM = { kawa: 'c18d_kawa', iki: 'c18d_iki_ha', su: 'c18df_su', maekake: 'c18df_maekake', erimaki: 'c18df_erimaki', tsue: 'c18df_tsue' };
export const C18D_CHESTS = { // 森 1階 2・2階 3・3階 2・幹 1階 2・2階 3（場所は c18d-rows.js の NEST_CHESTS18D・TRUNK_CHESTS18D）
  c18d_b1: { item: C18D_ITEM.kawa, n: 3 }, c18d_b2: { item: 'star_sand', n: 28 },
  c18d_b3: { item: C18D_ITEM.kawa, n: 3 }, c18d_b4: { gold: 66000 }, c18d_b5: { item: 'silver_shard', n: 30 },
  c18d_b6: { item: 'land_shard', n: 28 }, c18d_b7: { item: C18D_ITEM.kawa, n: 4 },
  c18d_b8: { item: C18D_ITEM.iki, n: 3 }, c18d_b9: { gold: 72000 },
  c18d_b10: { item: C18D_ITEM.iki, n: 4 }, c18d_b11: { item: 'star_shard', n: 28 }, c18d_b12: { item: 'land_shard', n: 28 },
};
export const C18D_CHEST_IDS = Object.keys(C18D_CHESTS);
