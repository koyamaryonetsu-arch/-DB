// 第6部 第1章 第1幕の 名前（人・土地・小さな 印）。地図・台本・絵の 係が 使う ※ ネタバレ注意（docs/plan-part6.md）
export const C18A_DRIFT_NAME = '吹きだまりの浜', C18A_WRECK_NAME = '船の山', C18A_TOP_NAME = '船の山の頂';
export const HARUKA18 = 'ハルカ';
// 幕の 中の 小さな 印（どこで 切れても 続きから・より道・調べた 物）。セーブは これが ふえるだけ
export const C18A_MARK = {
  bird: 'c18a_m_bird', pier: 'c18a_m_pier', cloth: 'c18a_m_cloth', flown: 'c18a_m_flown', voice: 'c18a_m_voice', gust: 'c18a_m_gust', rope: 'c18a_m_rope', dish: 'c18a_m_dish', room: 'c18a_m_room', sails: 'c18a_m_sails', won1: 'c18a_m_won1', won2: 'c18a_m_won2', // 場面の 間
  shikaku: 'c18a_n_shikaku', nigo: 'c18a_n_nigo', // 切れ端の 名前（どちらも ない ＝ ハギレ）
  hats: 'c18a_z_hats', doors: 'c18a_z_doors', letters: 'c18a_z_letters', masts: 'c18a_z_masts', // 浜の 四つの 所（1人ずつ）
  r1: 'c18a_rope1', r2: 'c18a_rope2', r3: 'c18a_rope3', r4: 'c18a_rope4', r5: 'c18a_rope5', // 帆の 綱（引くたびに かわる。土地の 係の ROPES18A・SAILS18A・WIND18A と 同じ 名前）
  hat1: 'c18a_hat1', hat2: 'c18a_hat2', hat3: 'c18a_hat3', back1: 'c18a_hat1b', back2: 'c18a_hat2b', back3: 'c18a_hat3b', // ぼうし: ひろった・返した
  kite0: 'c18a_kite0', kite1: 'c18a_kite1', kite2: 'c18a_kite2', blue: 'c18a_blue', told: 'c18a_blue2', // ピピの 凧（見送った・ひろった・届けた）・青い 帆の 船（見た・話した）
  d1: 'c18a_d1', d2: 'c18a_d2', d3: 'c18a_d3', d4: 'c18a_d4', d5: 'c18a_d5', d6: 'c18a_d6', d7: 'c18a_d7', // ドアだけの 原
};
export const C18A_GIFT = { coat: 'c18a_g_coat', mimi: 'c18a_g_mimi', glove: 'c18a_g_glove', hane: 'c18a_g_hane' }; // 見た目の 品（1人ずつ 1回。宝箱には 入れない: data/chest-swap.js が、装備の 入った 箱を お金・素材などに かえる）
export const C18A_CHESTS = { // 浜 3・船の 山 1階 2・2階 2・4階 3
  c18a_b1: { item: 'c18a_cloth', n: 3 }, c18a_b2: { item: 'star_shard', n: 20 }, c18a_b3: { item: 'silver_shard', n: 24 },
  c18a_b4: { item: 'c18a_iron', n: 3 }, c18a_b5: { gold: 42000 }, c18a_b6: { item: 'land_shard', n: 22 }, c18a_b7: { item: 'star_sand', n: 22 }, c18a_b8: { item: 'silver_shard', n: 24 }, c18a_b9: { item: 'c18a_cloth', n: 4 }, c18a_b10: { item: 'c18a_iron', n: 4 },
};
export const C18A_CHEST_IDS = Object.keys(C18A_CHESTS);
