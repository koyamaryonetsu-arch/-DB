// 第6部 第1章 第2幕の 名前（人・土地・小さな 印）。地図・台本・絵の 係が 使う ※ ネタバレ注意（docs/part6/plan-c18b.md）
export const C18B_ROPE_NAME = '宙づりの船団', C18B_KUGA_NAME = '札の家', C18B_BOTTLE_NAME = 'びんの山', C18B_SHELF_NAME = '上のたな';
export const KUGA18 = 'クガ', SETO18 = 'セト', MEBARU18 = 'メバル', ISAKI18 = 'イサキ', ISAKI18_0 = '足を折った男', HATA18 = '旗を持った子', HAHA18 = '旗を持った子の母', TSUGI18 = '帆守りの若い者ツギ', FAR18 = '遠くの声'; // ISAKI18_0 … 名のる 前
// 幕の 中の 小さな 印（どこで 切れても 続きから・より道・調べた 物）。物語の 係が 足す。セーブは これが ふえるだけ
export const C18B_MARK = {
  ship: 'c18b_m_ship', basket: 'c18b_m_basket', drop: 'c18b_m_drop', wash: 'c18b_m_wash', won1: 'c18b_m_won1', try1: 'c18b_m_try1', // 1 船団: 着いた・つり合い・落ちる 荷・洗濯物・中ボス
  met: 'c18b_m_met', dusk: 'c18b_m_dusk', sent: 'c18b_m_sent', // 2 クガに 会った・4 夕方の 桟橋で 話した・丘で 呼んだ（朝の 前）
  flown: 'c18b_m_flown', // 5 凧を 上げた（札の 家へ もどる 前）
  window: 'c18b_m_window', // 6 窓の 凧
  moon: 'c18b_m_moon', norun: 'c18b_m_norun', yama: 'c18b_m_yama', sleep: 'c18b_m_sleep', roll: 'c18b_m_roll', blue: 'c18b_m_blue', big: 'c18b_m_big', murmur: 'c18b_m_murmur', // 7 月・走るな・歩きながらの ひとこと（norun から 先は data/story-c18b-play.js）
  won2: 'c18b_m_won2', try2: 'c18b_m_try2', book: 'c18b_m_book', // 8 ボス・9 帳面を 見た
  shelf: 'c18b_m_shelf', tsugi: 'c18b_m_tsugi', // 9・10 上の たなを 見た
  pack: 'c18b_l_pack', l1: 'c18b_l_1', l2: 'c18b_l_2', l3: 'c18b_l_3', lend: 'c18b_l_end', // より道1: 三本を 預かった・返事 3つ・クガへ 渡した
  o1: 'c18b_o_1', o2: 'c18b_o_2', o3: 'c18b_o_3', r1: 'c18b_o_1b', r2: 'c18b_o_2b', r3: 'c18b_o_3b', t1: 'c18b_o_t1', t2: 'c18b_o_t2', t3: 'c18b_o_t3', // より道2（1 かさ・2 球・3 ちょうちん）: 預かった・返した・クガの 札が 1枚・2枚・3枚 へった
  door: 'c18b_m_door', // 7つ目の ドアを 初めて 通った
};
export const C18B_GIFT = { obi: 'c18b_g_obi', megane: 'c18b_g_megane', maekake: 'c18b_g_maekake', kanzashi: 'c18b_g_kanzashi' }; // 見た目の 品（1人ずつ 1回。宝箱には 入れない: data/chest-swap.js が、装備の 入った 箱を ほかの 物に かえる）
export const C18B_ITEM = { cloth: 'c18a_cloth', iron: 'c18a_iron', glass: 'c18b_glass', obi: 'c18bf_obi', megane: 'c18bf_megane', maekake: 'c18bf_maekake', kanzashi: 'c18bf_kanzashi' }; // glass 海みがきのガラス（合わせの 素材）・c18bf_ 見た目 4つ（品の 係。まだ 無い 間は、箱は ゴールド・もらう 所は 何も 出ない）
export const C18B_CHESTS = { // 船団 1階 2・2階 2・3階 2・びんの 山 1階 2・2階 2・3階 2（場所は c18b-rows.js の ROPE_CHESTS18B・BOTTLE_CHESTS18B）
  c18b_b1: { item: C18B_ITEM.cloth, n: 4 }, c18b_b2: { item: C18B_ITEM.iron, n: 4 }, c18b_b3: { item: 'star_sand', n: 24 }, c18b_b4: { gold: 48000 }, c18b_b5: { item: 'silver_shard', n: 26 }, c18b_b6: { item: C18B_ITEM.iron, n: 3 },
  c18b_b7: { item: 'star_shard', n: 24 }, c18b_b8: { item: C18B_ITEM.glass, n: 4 }, c18b_b9: { item: 'land_shard', n: 24 }, c18b_b10: { item: 'star_sand', n: 24 }, c18b_b11: { gold: 60000 }, c18b_b12: { item: C18B_ITEM.glass, n: 3 },
};
export const C18B_CHEST_IDS = Object.keys(C18B_CHESTS);
