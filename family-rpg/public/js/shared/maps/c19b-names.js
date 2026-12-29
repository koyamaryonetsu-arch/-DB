// 第6部 第2章 第2幕の 名前（人・土地・小さな 印・品）。地図・台本・絵の 係が 使う ※ ネタバレ注意（docs/part6/serifu-c19b.txt）
export const C19B_NAME = { o: '音の島', k: '夕けむりの島', o2: 'なあに', k2: 'おそまつさま' }; // o2・k2 … 島の 人が 付けた 名前（通した 後の 土地の 名前）
export const SAE19 = 'サエ', TOUJI19 = 'トウジ';
export const ISHI19 = '石に耳を当てる人', YADO19 = '宿の主人', SHIO19 = '塩をほる人', KAGO19 = 'かごの人', HADASHI19 = 'はだしの子'; // 名前を 聞く 前・名前の 無い 人

// 幕の 中の 小さな 印（どこで 切れても 続きから・調べた 物・より道）。セーブは これが ふえるだけ
export const C19B_MARK = {
  asa: 'c19b_m_asa', moya: 'c19b_m_moya', // 0 波の、次の 朝・1 もやの 海を 抜けた
  o1: 'c19b_m_o1', o2: 'c19b_m_o2', o3: 'c19b_m_o3', o4: 'c19b_m_o4', o5: 'c19b_m_o5', // 音の 島: 舟着き・印の 石・家・毎晩の 石・ボスの 前
  k1: 'c19b_m_k1', k2: 'c19b_m_k2', k3: 'c19b_m_k3', k4: 'c19b_m_k4', k5: 'c19b_m_k5', // 夕けむりの 島: 舟着き・ふいご・宿・夕飯・ボスの 前
  yuka: 'c19b_m_yuka', // うすい 床の 案内を 見た
  qo: 'c19b_m_qo', qk: 'c19b_m_qk', // 柱を 見た 後で、島の 人に 聞いた（1度だけ）
  mise: 'c19b_m_mise', koe: 'c19b_m_koe', // オクミの 新しい 店・声が 出た 後（1度だけ）
  ochi: 'c19b_m_ochi', // うすい 床で 初めて 落ちた（案内は 1度だけ）
  shizuka: 'c19b_m_shizuka', hare: 'c19b_m_hare', // 音が 帰った（4-3 から）・けむりが 晴れた（7-3 から）
  iki: 'c19b_m_iki', // 9 四つの 息
  po: 'c19b_mark_oto', pk: 'c19b_mark_kemuri', // 8 きざみの 柱
  t0: 'c19b_t_0', t1: 'c19b_t_1', t2: 'c19b_t_2', t3: 'c19b_t_3', tend: 'c19b_t_end', // より道1 手の、当て読み
  y0: 'c19b_y_0', y1: 'c19b_y_1', y2: 'c19b_y_2', y3: 'c19b_y_3', y4: 'c19b_y_4', yend: 'c19b_y_end', // より道2 夕飯の、後
  zwon: 'c19b_z_won', // より道3 鳴りやまない 結晶
};
export const C19B_ITEM = { shio: 'c19b_narushio', susu: 'c19b_yususu', hana: 'c19b_hana', renga: 'c19b_renga', mimi: 'c19bf_mimi', maekake: 'c19bf_maekake', gaitou: 'c19bf_gaitou', entotsu: 'c19bf_entotsu' }; // 鳴る塩・夕焼けのすす・塩の花・えんとつれんが・結晶の耳飾り・宿の前かけ・塩の外とう・えんとつ帽
export const C19B_GIFT = { mimi: 'c19b_g_mimi', maekake: 'c19b_g_maekake', gaitou: 'c19b_g_gaitou' }; // より道の ほうび（1人ずつ 1回）
// 宝箱（場所は c19b-rows.js の C19B_CHEST_SPOTS と 同じ じゅん。数は 戦いの 係が 直して よい）
export const C19B_CHESTS = {
  c19b_b1: { item: C19B_ITEM.shio, n: 3 }, c19b_b2: { item: 'star_sand', n: 32 }, // 音の 島1
  c19b_b3: { gold: 84000 }, c19b_b4: { item: 'silver_shard', n: 32 }, // 音の 島2
  c19b_b5: { item: C19B_ITEM.shio, n: 4 }, c19b_b6: { item: 'land_shard', n: 32 }, // 音の 島3
  c19b_b7: { item: C19B_ITEM.susu, n: 3 }, c19b_b8: { item: 'silver_shard', n: 34 }, // 夕けむりの 島1
  c19b_b9: { gold: 88000 }, c19b_b10: { item: 'star_shard', n: 32 }, // 夕けむりの 島2
  c19b_b11: { item: C19B_ITEM.susu, n: 4 }, c19b_b12: { item: 'land_shard', n: 32 }, // 夕けむりの 島3
};
export const C19B_CHEST_IDS = Object.keys(C19B_CHESTS);
