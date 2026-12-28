// 第6部 第1章 第3幕の 名前（人・土地・小さな 印・品・宝箱）。地図・台本・絵・戦いの 係が 使う ※ ネタバレ注意（docs/part6/plan-c18c.md・serifu-c18c.txt）
export const C18C_TOWN_NAME = '帆の下の町', C18C_EDGE_NAME = 'しおり場', C18C_SAIL_NAME = '帆の上', C18C_TOP_NAME = '一番高い所', C18C_HOLD_NAME = '綱倉の床下';
export const C18C_IN_NAME = { towa: 'おかみの家', guest: '客間', hall: '食堂', window: '窓の家' };
export const TOWA18 = 'トワ', HATOME18 = 'ハトメ', MADO18 = '窓の家の人', NARABI18 = '並んでいた男', HATSUSE18 = '戸の前の人ハツセ', NAMARI18 = '綱倉の人ナマリ', MOHEI18 = '食堂の主モヘイ';
export const FOLK18C = { nabe: '鍋を貸した人', kassha: '滑車番', hi: '灯の番の人', arai: '洗濯の人', tokei: '時計を直す人', nuno: '布屋', ichi: '市の人', ko: '町の子ども', ko2: 'もう一人の子ども', haha: '小さい子の母', homori: '年寄りの帆守り' };
// 船の 人（帰る 十一人。並びは 台本の 一覧）。数を 言う 文は、ここの 長さから（イサキを 足して 十二）
export const SHIP18C = { yohei: 'ヨヘイ', taizou: 'タイゾウ', kanna: 'カンナ', sawara: 'サワラ', haze: 'ハゼ', mebaru: 'メバル', kozue: 'コズエ', bungo: 'ブンゴ', inada: 'イナダ', kasago: 'カサゴ', yonaga: 'ヨナガ' };
export const PORT18C = { bento: '包みを二つ持った人', kasa: 'かさを持った人', shigure: 'かさを持った人シグレ', oyaji: '年寄りの船乗り', ude: '腕を組んだ人' };

// 幕の 中の 小さな 印（どこで 切れても 続きから・より道・調べた 物）。物語の 係が 足す。セーブは これが ふえるだけ
export const C18C_MARK = {
  came: 'c18c_m_came', // 0 町へ 入った（おかみの 前）
  room: 'c18c_m_room', blue: 'c18c_m_blue', shelf: 'c18c_m_shelf', floor: 'c18c_m_floor', // 2 客間・青い 帆の 二人・たな・床を ふく 人
  talk: 'c18c_m_talk', pot: 'c18c_m_pot', knot: 'c18c_m_knot', say: 'c18c_m_say', // 3 呼ぶ 声の 話・借りた 物・三日だけの 弟子・言えない 人
  went: 'c18c_m_went', // 4 返事（桟橋の 前）
  foot: 'c18c_m_foot', letter: 'c18c_m_letter', // 6 くつの 跡・7 窓の 家（次の 朝の 前）
  ask1: 'c18c_m_ask1', ask2: 'c18c_m_ask2', ask3: 'c18c_m_ask3', ask4: 'c18c_m_ask4', kane: 'c18c_m_kane', // 9 ハルカを さがす（3人に 聞くと kane。夜の 鐘）
  up: 'c18c_m_up', hill: 'c18c_m_hill', reel: 'c18c_m_reel', tsugi: 'c18c_m_tsugi', // 9 はしごを 通して もらった・白い 丘・巻き上げ機・2階の ツギ
  n1: 'c18c_m_n1', n2: 'c18c_m_n2', n3: 'c18c_m_n3', n4: 'c18c_m_n4', // 9-3 船の 名前（1回ずつ）
  try1: 'c18c_m_try1', won1: 'c18c_m_won1', // 中ボス
  hand: 'c18c_m_hand', try2: 'c18c_m_try2', // 10 両手を 見た・ボス（勝った 印は C18C.tear）
  ichi: 'c18c_m_ichi', // 町の 市で、初めて 買った
  ya: 'c18c_l_ya', y1: 'c18c_l_1', y2: 'c18c_l_2', y3: 'c18c_l_3', yend: 'c18c_l_end', // より道1 三つの 返事
  h1: 'c18c_h_1', h2: 'c18c_h_2', h3: 'c18c_h_3', h4: 'c18c_h_4', h5: 'c18c_h_5', // より道2 引っ越し屋（しかけの 係）
  yane: 'c18c_m_yane', // より道3 夜の 屋根番（初めて 全部 守れた）
};
export const C18C_GIFT = { akari: 'c18c_g_akari', eri: 'c18c_g_eri', mado: 'c18c_g_mado', gaitou: 'c18c_g_gaitou' }; // 見た目の 品（1人ずつ 1回。宝箱には 入れない: data/chest-swap.js が、装備の 入った 箱を ほかの 物に かえる）
export const C18C_ITEM = { cloth: 'c18a_cloth', iron: 'c18a_iron', thread: 'c18c_thread', akari: 'c18cf_akari', eri: 'c18cf_eri', mado: 'c18cf_mado', gaitou: 'c18cf_gaitou' }; // thread 白帆の糸（合わせの 素材）・c18cf_ 見た目 4つ（品の 係。まだ 無い 間は、箱は ゴールド・もらう 所は 何も 出ない）
export const C18C_CHESTS = { // 綱倉の 床下 2・帆の 上 1階 3・2階 3・3階 3（場所は c18c-rows.js の HOLD_CHESTS18C・SAIL_CHESTS18C）
  c18c_b1: { item: C18C_ITEM.cloth, n: 5 }, c18c_b2: { item: C18C_ITEM.iron, n: 5 },
  c18c_b3: { item: C18C_ITEM.thread, n: 3 }, c18c_b4: { gold: 52000 }, c18c_b5: { item: 'silver_shard', n: 28 },
  c18c_b6: { item: C18C_ITEM.thread, n: 3 }, c18c_b7: { item: 'land_shard', n: 26 }, c18c_b8: { item: 'star_sand', n: 26 },
  c18c_b9: { item: 'star_shard', n: 26 }, c18c_b10: { gold: 64000 }, c18c_b11: { item: C18C_ITEM.thread, n: 4 },
};
export const C18C_CHEST_IDS = Object.keys(C18C_CHESTS);
