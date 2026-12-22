// 第117回 S班: 技の 見直し 第2だん ― 伝説・幻・きずなの 職業の ダメージの 技の 型・場面・数（docs/plan-r117-now.md の S・docs/plan-skill-identity.md の 8.）
//   作り方は 第114回の マスター技（data/master-r114.js）と 同じ。ここに ある 数は 技の 表に かさねる（master-r114.js の applyMasterR114）
//   ・k … 今の 数に かける 倍（ない 時は 1.2 ＝ 今より 2割 強く）。段の 順（超級職の マスター技 ＜ 伝説 ＜ 幻・きずな）を 合わせる 技だけ 大きく
//   ・ref … その 職業の 物さしの 人（Lv126・職業Lv10・系統マスター・第3部 第3章 第4幕 までの 店の いちばん よい 品）の 型の もとの 値
//     （tools/sim-r114.mjs ref117 で 出した 数。物さしの 人で 型が ちょうど 1.0倍）。refs … 物理と 呪文が まざる 技（部分ごと）
//   ・type … 型・scene … 場面（計算の ある 物。skill-identity.js）・word … 説明の 場面の ことば（scene と ちがう 時。今の しくみの 場面）
//   ・races … 種族の 場面の 相手（sky … 空を とぶ 敵・ground … 地面の 敵・fireFoe … 炎の 敵）・typeWord … ゲージの 技の「何で 強く なるか」
//   ・g … L 伝説・P 幻・K きずな（道具と テスト用）
//   ・desc … 説明を 書きなおす 技だけ（ない 時は 今の 説明の うしろに 1行）
//   setSkillsR117(false) で もとの 技に もどせる（master-r114.js）
//   入れて いない 技（今の しくみの まま）: はかい・めいどうざんげつは（消す 技）・ギガ・スレイブ・太極・ギガ・スレイブ（のこりの MP ぜんぶ）・
//     気まぐれ・百きをよぶ・大王の大パッカーン（ランダムで 技を えらぶ）

// 作品の 職業（原作の ある 職業。作る 順と 道具の まとめ用）
export const WORK_JOBS = new Set([
  'loto_hero', 'ss3', 'nika', 'maou', 'hinokami', 'hokage', 'abarenbo_shogun', 'hiten', 'fifth_spirit', 'ryumajin', 'neo_queen', 'poke_master',
  'sennen_mage', 'ano_kata', 'gekka', 'nobu_dora', 'kappa_king', 'truth_gate', 'rosetta', 'triple_face', 'saiki', 'bakuryuha', 'ryujin_samurai',
  'jigoku_sensei', 'hoshin_gunshi', 'hiryu_master', 'makai_prince', 'rekka', 'doramata',
  'pirate_king', 'super_hero', 'detective_king', 'grand_magus', 'sword_saint', 'chaos_gunshi', 'ryujin_kenshi',
  'kuuchou_master', 'hachiryu_hokage', 'hyakki_taishou', 'tenka_kengou', 'kuni_saishou', 'pta_kaichou', 'motoyan_keiji', 'otenki_shihan', 'touka_madoushi',
]);

const EVIL = ['undead', 'demon'];
const ONI = ['spirit', 'undead', 'demon'];

export const SKILLS_R117 = {
  // ───────── 伝説の職業 ─────────
  // ロトの勇者
  lt_ken: { g: 'L', type: 'magsword', ref: 0.8917, scene: 'race', races: EVIL, add: 'アンデッドや悪魔に、よく効く。' },
  lt_gigacross: { g: 'L', type: 'magsword', ref: 0.8917 },
  lt_minadein: { g: 'L', k: 1.3, type: 'crew' },
  // スーパーサイヤ人3
  s3_ryuuken: { g: 'L', type: 'power', scene: 'big' },
  s3_kame: { g: 'L', type: 'power', scene: 'charge', add: '気や力をためた後で撃つと、もっと強い。' },
  s3_shunkan: { g: 'L', type: 'spd', ref: 1.1901 },
  s3_rengeki: { g: 'L', type: 'spd', ref: 1.1901 },
  s3_genki: { g: 'L', type: 'gauge', typeWord: 'みんなのHPが多いほど強くなる。', scene: 'race', races: ['demon'], add: '悪い心の敵（悪魔）に、とてもよく効く。' },
  // ニカ
  nk_kaminari: { g: 'L', type: 'body', ref: 1.08 },
  nk_taiyou: { g: 'L', type: 'body', ref: 1.08, scene: 'big' },
  nk_kaihou: { g: 'L', k: 1.72, type: 'spd', ref: 1.172, scene: 'buffs' },
  // 魔王
  mo_kokuen: { g: 'L', type: 'magmax', ref: 3.74 },
  mo_tsume: { g: 'L', type: 'power', scene: 'weak' },
  mo_hametsu: { g: 'L', type: 'mag', scene: 'swarm' },
  // 天才しせつ管理者
  fg_hirameki: { g: 'L', type: 'mag', scene: 'weakel', add: '弱点の属性で当てると、もっと強い。' },
  fg_saiteki: { g: 'L', type: 'sage', ref: 1.1782, scene: 'omen', add: '敵の大技の前触れを見たら、先に手を打って大きく効く。' },
  // 破壊神
  hk_hakaidama: { g: 'L', type: 'mag', scene: 'luck', add: '運がよいと、大当たり。' },
  // 日の呼吸の使い手
  hn_kasha: { g: 'L', type: 'spd', ref: 0.9524, scene: 'race', races: ['sky'], add: '空を飛ぶ敵に、よく効く。' },
  hn_koukyou: { g: 'L', type: 'spd', ref: 0.9524, scene: 'swarm' },
  hn_hirin: { g: 'L', type: 'spd', ref: 0.9524 },
  hinokami_sig: { g: 'L', type: 'body', ref: 0.9075, scene: 'long' },
  // 七代目火影
  hg_oodama: { g: 'L', type: 'mp', ref: 1.0548, scene: 'big' },
  hg_bijuu: { g: 'L', type: 'mp', ref: 1.5691, scene: 'swarm' },
  hokage_sig: { g: 'L', type: 'mp', ref: 1.0264, scene: 'alone', add: '仲間が少ないほど、影分身が増えて強くなる。' },
  // 暴れん坊将軍
  ab_mineuchi: { g: 'L', type: 'guard', ref: 1.9482 },
  ab_hakuba: { g: 'L', type: 'spd', ref: 0.8974, scene: 'first' },
  abarenbo_shogun_sig: { g: 'L', type: 'power', scene: 'race', races: ['human', 'demon'], add: '人間や悪魔の敵に、よく効く。' },
  // 飛天御剣流継承者
  ht_shinsoku: { g: 'L', type: 'spd', ref: 0.9706, word: 'crit' },
  ht_ootatsu: { g: 'L', type: 'spd', ref: 0.9706, scene: 'swarm' },
  hiten_sig: { g: 'L', type: 'spd', ref: 0.9706, scene: 'first' },
  // 3年B組の担任
  h3_chalk: { g: 'L', type: 'power', scene: 'weak' },
  h3_taiiku: { g: 'L', type: 'crew', scene: 'swarm' },
  homeroom_3b_sig: { g: 'L', type: 'sage', ref: 1.166, scene: 'long' },
  // 第5の精霊
  fs_kaze: { g: 'L', type: 'magspd', ref: 1.0704, scene: 'swarm' },
  fs_hi: { g: 'L', type: 'mag', scene: 'first' },
  fs_daichi: { g: 'L', type: 'mag' },
  fifth_spirit_sig: { g: 'L', type: 'sage', ref: 1.0732, scene: 'long' },
  // 竜魔人
  rm_mahouken: { g: 'L', type: 'magsword', ref: 0.8475, word: 'crit' },
  rm_honoo: { g: 'L', type: 'mag', scene: 'swarm' },
  ryumajin_sig: { g: 'L', type: 'magsword', ref: 2.6392, scene: 'duel', add: '敵が1体だけの時は、もっと強い。' },
  // ネオ・クイーン・セレニティ
  nq_hikari: { g: 'L', type: 'holy', ref: 0.8678, scene: 'race', races: EVIL, add: 'アンデッドや悪魔に、よく効く。' },
  nq_shizume: { g: 'L', type: 'holy', ref: 0.8678 },
  neo_queen_sig: { g: 'L', type: 'holy', ref: 0.8678, scene: 'chain' },
  // 京急の社長
  kqp_tokkyu: { g: 'L', type: 'spd', ref: 0.8936, scene: 'first' },
  kqp_renketsu: { g: 'L', type: 'body', ref: 0.9415 },
  keikyu_president_sig: { g: 'L', type: 'spd', ref: 0.8936, scene: 'buffs' },
  // 野球界の殿堂入り
  hof_makyu: { g: 'L', type: 'spd', ref: 1.1272, word: 'crit' },
  hof_sanshin: { g: 'L', type: 'spd', ref: 1.1272 },
  hof_allstar: { g: 'L', type: 'crew' },
  hall_of_fame_sig: { g: 'L', type: 'power', scene: 'protect' },
  // 守りの神
  gg_seinaru: { g: 'L', type: 'shield', ref: 3.9961 },
  gg_ten: { g: 'L', type: 'holy', ref: 1.3026, scene: 'race', races: EVIL, add: 'アンデッドや悪魔に、よく効く。' },
  guard_god_sig: { g: 'L', type: 'shield', ref: 3.9961, scene: 'protect' },
  // 光と闇の剣神
  ks_hikari: { g: 'L', type: 'power', scene: 'race', races: EVIL },
  ks_yami: { g: 'L', type: 'power' },
  ks_ame: { g: 'L', type: 'spd', ref: 0.8953 },
  ks_yaminami: { g: 'L', type: 'magsword', ref: 0.7785 },
  ks_juuji: { g: 'L', type: 'power', scene: 'pierce' },
  kenshin_sig: { g: 'L', type: 'magsword', ref: 0.7785, scene: 'weakel', add: '弱点の属性で当てると、もっと強い。' },
  // ポケモンマスター
  pk_ball: { g: 'L', type: 'spd', ref: 0.9149 },
  pk_10man: { g: 'L', type: 'crew' },
  pk_issho: { g: 'L', type: 'crew' },
  pk_masterball: { g: 'L', type: 'power', word: 'crit' },
  poke_master_sig: { g: 'L', type: 'crew' },
  // 千年の大魔法使い
  sm_kougeki: { g: 'L', type: 'mag', scene: 'race', races: ['demon'], add: '魔族（悪魔）に、とてもよく効く。' },
  sm_kaminari: { g: 'L', type: 'magspd', ref: 1.0395, scene: 'swarm' },
  sm_koori: { g: 'L', type: 'mag' },
  sennen_mage_sig: { g: 'L', type: 'mp', ref: 1.3927, scene: 'long' },
  // ニューカワイイ
  nk_heart: { g: 'L', type: 'magspd', ref: 1.1797, scene: 'first' },
  nk_mitore: { g: 'L', type: 'magspd', ref: 1.1797 },
  nk_ribbon: { g: 'L', type: 'holy', ref: 0.9279, scene: 'swarm' },
  new_kawaii_sig: { g: 'L', type: 'magspd', ref: 1.1797, scene: 'buffs' },
  // SMAP
  sm_inazuma: { g: 'L', type: 'magspd', ref: 1.1861, scene: 'first' },
  sm_yozora: { g: 'L', type: 'mag', scene: 'long' },
  smap_sig: { g: 'L', type: 'crew', scene: 'party', add: '仲間の職業がばらばらなほど強い。' },
  // 大御所
  og_hitokoto: { g: 'L', type: 'mag' },
  og_boke: { g: 'L', type: 'magspd', ref: 1.192 },
  og_harisen: { g: 'L', type: 'power', scene: 'dispel' },
  oogosho_sig: { g: 'L', type: 'crew', scene: 'long' },
  // 五つ星シェフ
  fc_houchou: { g: 'L', type: 'spd', ref: 1.1624, word: 'crit' },
  fc_flambe: { g: 'L', type: 'mag', scene: 'swarm' },
  five_star_chef_sig: { g: 'L', type: 'sage', ref: 1.2039 },
  // 総理大臣
  sor_touben: { g: 'L', type: 'mag' },
  sor_kaisan: { g: 'L', type: 'mag', scene: 'dispel' },
  souri_sig: { g: 'L', type: 'sage', ref: 1.1634, scene: 'chain' },
  // 会長
  kch_hanko: { g: 'L', type: 'power' },
  kch_satsutaba: { g: 'L', type: 'gauge', typeWord: 'まいたお金で強くなる。' },
  kch_group: { g: 'L', type: 'crew' },
  kaichou_sig: { g: 'L', type: 'power', scene: 'pierce' },
  // 働き方改革の星
  hwk_teiji: { g: 'L', type: 'power', scene: 'first' },
  hwk_buntan: { g: 'L', type: 'crew' },
  hatarakikata_sig: { g: 'L', type: 'body', ref: 0.9384 },
  // あの方
  ano_karasu: { g: 'L', type: 'spd', ref: 0.9424, scene: 'swarm' },
  ano_kage: { g: 'L', type: 'spd', ref: 0.9424 },
  ano_kata_sig: { g: 'L', type: 'spd', ref: 0.9424, scene: 'weak' },
  // 月下の奇術師
  gx_ace: { g: 'L', type: 'spd', ref: 1.1214, word: 'crit' },
  gx_hanafubuki: { g: 'L', type: 'spd', ref: 1.1214 },
  gx_ushiro: { g: 'L', type: 'spd', ref: 1.1214 },
  gekka_sig: { g: 'L', type: 'spd', ref: 1.1214, scene: 'luck', add: '運がよいと、大当たり。' },
  // のぶドラ
  nd_dokodemo: { g: 'L', type: 'power' },
  nd_shock: { g: 'L', type: 'magspd', ref: 1.0866 },
  nobu_dora_sig: { g: 'L', k: 1.72, type: 'sage', refs: { magic: 1.1477, phys: 1.2115, add: '運がよいと、大当たり。' }, scene: 'luck' },
  // かっぱの大王
  kd_harite: { g: 'L', type: 'body', ref: 0.9256, scene: 'big' },
  kd_osara: { g: 'L', type: 'ki', ref: 0.9256, scene: 'swarm' },
  kd_shiko: { g: 'L', type: 'body', ref: 0.9256 },
  // 真理のとびらを開く者
  tg_ude: { g: 'L', type: 'guard', ref: 1.9629, scene: 'pierce' },
  tg_chikei: { g: 'L', type: 'magsword', ref: 0.813 },
  tg_yari: { g: 'L', type: 'magsword', ref: 0.813 },
  truth_gate_sig: { g: 'L', type: 'magsword', ref: 0.813, scene: 'big' },
  // ロゼッタ
  rz_ryusei: { g: 'L', type: 'mag', scene: 'luck', add: '運がよいと、大当たり。' },
  rz_spin: { g: 'L', type: 'spd', ref: 1.3176 },
  rz_henshin: { g: 'L', type: 'crew' },
  rosetta_sig: { g: 'L', type: 'crew', scene: 'long' },
  // トリプルフェイス
  tf_jab: { g: 'L', type: 'spd', ref: 0.9823, word: 'crit' },
  tf_drive: { g: 'L', type: 'spd', ref: 0.9823, scene: 'first' },
  triple_face_sig: { g: 'L', type: 'spd', ref: 0.9823 },
  // 火消しの神
  hg_jet: { g: 'L', type: 'body', ref: 0.9671, scene: 'race', races: ['fireFoe'] },
  hg_suiryu: { g: 'L', type: 'body', ref: 0.9671, scene: 'swarm' },
  hikeshi_god_sig: { g: 'L', type: 'body', ref: 0.9671, scene: 'protect' },
  // 世界一の配信者
  ws_honyaku: { g: 'L', type: 'magspd', ref: 1.1343, scene: 'swarm' },
  ws_trend: { g: 'L', type: 'mag', scene: 'first' },
  world_streamer_sig: { g: 'L', type: 'crew', scene: 'buffs' },
  // ゲームの神
  gg_renda: { g: 'L', type: 'spd', ref: 0.9527, scene: 'combo' },
  gg_combo: { g: 'L', type: 'spd', ref: 0.9527 },
  gg_pico: { g: 'L', type: 'power', scene: 'swarm' },
  game_god_sig: { g: 'L', type: 'spd', ref: 0.9527, scene: 'unhurt', add: 'まだ1回もダメージを受けていない時は、もっと強い。' },
  // 楽天ブラックカードマン
  bcm_card: { g: 'L', type: 'gauge', typeWord: '楽天ポイントで強くなる。' },
  bcm_arashi: { g: 'L', type: 'gauge', typeWord: '楽天ポイントで強くなる。' },
  black_cardman_sig: { g: 'L', type: 'gauge', typeWord: '楽天ポイントで強くなる。' },
  // 斉木楠雄
  ksu_nenriki: { g: 'L', type: 'mag' },
  ksu_telepathy: { g: 'L', type: 'magspd', ref: 1.0703 },
  ksu_arashi: { g: 'L', type: 'mag', scene: 'luck', add: '運がよいと、大当たり。' },
  saiki_sig: { g: 'L', type: 'mp', ref: 1.3796, scene: 'recoil', recoil: 'slow', add: 'とても強いが、使ったあと次の番が遅くなる。' },
  // ばくりゅうはの大よう
  bry_ryurin: { g: 'L', type: 'power' },
  bry_kongou: { g: 'L', type: 'power', scene: 'pierce' },
  bakuryuha_sig: { g: 'L', type: 'foe' },
  // 竜神けんのサムライ
  ry_tachi: { g: 'L', type: 'power', scene: 'race', races: ['demon', 'dragon'], add: '悪魔やドラゴンに、よく効く。' },
  ry_tatsumaki: { g: 'L', type: 'spd', ref: 0.9565 },
  ry_ikari: { g: 'L', type: 'magsword', ref: 0.7596 },
  ryujin_samurai_sig: { g: 'L', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt' },
  // 鬼の手の地獄先生
  js_renda: { g: 'L', type: 'holyfist', ref: 1.0275, scene: 'race', races: ONI },
  js_fubuki: { g: 'L', type: 'crew', scene: 'swarm' },
  jigoku_sensei_sig: { g: 'L', type: 'holyfist', ref: 1.0275, scene: 'protect' },
  // 封神の大軍師
  hg_ten: { g: 'L', type: 'magspd', ref: 1.1425, scene: 'first' },
  hg_hoshin: { g: 'L', type: 'gauge', typeWord: '魔力で強くなる。', word: 'finish' },
  // 飛竜昇天破の達人
  hr_kidan: { g: 'L', type: 'gauge', typeWord: '今のHPが多いほど強くなる。' },
  hr_senju: { g: 'L', type: 'spd', ref: 1.2718 },
  hiryu_master_sig: { g: 'L', type: 'power', word: 'dispel' },
  // 魔界の王の子
  mk_youga: { g: 'L', type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  mk_sandan: { g: 'L', type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  makai_prince_sig: { g: 'L', type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  // 八竜の炎術士・烈火
  rk_kiba: { g: 'L', type: 'power', scene: 'weak' },
  rk_renpatsu: { g: 'L', type: 'spd', ref: 1.0568 },
  rekka_sig: { g: 'L', k: 1.27, type: 'power', scene: 'long' },
  // ドラまた
  dr_zelas: { g: 'L', type: 'magspd', ref: 1.0634 },
  dr_ragna: { g: 'L', type: 'mag', word: 'pierce' },

  // ───────── 幻の職業 ─────────
  // 海賊王
  pk_gatling: { g: 'P', type: 'body', ref: 0.9449 },
  pk_ichimi: { g: 'P', type: 'power', typeWord: '生きている仲間が多いほど強くなる。', scene: 'swarm' },
  pk_jiyuu: { g: 'P', k: 1.65, type: 'spd', ref: 0.9119 },
  pk_taiyou: { g: 'P', type: 'body', ref: 0.9449, scene: 'first' },
  pirate_king_sig: { g: 'P', type: 'power', typeWord: '生きている仲間が多いほど強くなる。', scene: 'buffs' },
  // 伝説の超勇者
  sh_ken: { g: 'P', type: 'magsword', ref: 0.8738, scene: 'pierce' },
  sh_gigaslash: { g: 'P', type: 'magsword', ref: 0.8738, scene: 'swarm' },
  sh_gigadein: { g: 'P', type: 'magsword', ref: 2.4534, scene: 'race', races: ['demon'], add: '悪魔に、よく効く。' },
  sh_rengeki: { g: 'P', type: 'spd', ref: 0.9182 },
  super_hero_sig: { g: 'P', k: 1.33, type: 'gauge', typeWord: 'ためた気で強くなる。', word: 'charge' },
  // 日の火影
  sk_kasha: { g: 'P', k: 1.25, type: 'gauge', typeWord: '分身が多いほど強くなる。' },
  sk_rasen: { g: 'P', type: 'mp', ref: 0.96, scene: 'race', races: EVIL, add: '鬼（アンデッドや悪魔）に、よく効く。' },
  sk_hirin: { g: 'P', type: 'gauge', typeWord: '分身が多いほど強くなる。' },
  sk_bijuu: { g: 'P', type: 'mp', ref: 1.5945, scene: 'swarm' },
  sun_hokage_sig: { g: 'P', type: 'gauge', typeWord: '分身が多いほど強くなる。' },
  // 天才しせつ管理者AI
  fa_drone: { g: 'P', type: 'spd', ref: 1.2707 },
  fa_hirameki: { g: 'P', type: 'mag', scene: 'weakel', add: '弱点の属性で当てると、もっと強い。' },
  facility_ai_sig: { g: 'P', type: 'sage', ref: 1.2057, scene: 'omen', add: '敵の大技の前触れを見たら、先に手を打って大きく効く。' },
  // 宇宙一のおかん
  co_kora: { g: 'P', type: 'mag' },
  co_slipper: { g: 'P', type: 'spd', ref: 1.1388, scene: 'finish' },
  cosmic_okan_sig: { g: 'P', type: 'sage', ref: 1.2453, scene: 'chain' },
  // 破壊と創造の神
  cc_kesu: { g: 'P', type: 'power', word: 'finish' },
  cc_kowashite: { g: 'P', type: 'power', scene: 'buffs' },
  cc_mu: { g: 'P', type: 'mag', scene: 'swarm' },
  cc_dama: { g: 'P', type: 'mag', scene: 'luck', add: '運がよいと、大当たり。' },
  chaos_creator_sig: { g: 'P', type: 'magmax', ref: 3.43, word: 'finish' },
  // 夢のスタジアム鉄道
  ds_manin: { g: 'P', type: 'gauge', typeWord: '観客が多いほど強くなる。' },
  ds_kaisoku: { g: 'P', type: 'gauge', typeWord: '観客が多いほど強くなる。', word: 'crit' },
  ds_chokutsu: { g: 'P', type: 'gauge', typeWord: '観客が多いほど強くなる。' },
  ds_makyu: { g: 'P', type: 'gauge', typeWord: '観客が多いほど強くなる。' },
  dream_stadium_sig: { g: 'P', type: 'gauge', typeWord: '観客が多いほど強くなる。' },
  // 天候の神
  wg_kaminari: { g: 'P', type: 'magspd', ref: 1.0423, scene: 'weather' },
  wg_manatsu: { g: 'P', type: 'mag', scene: 'weather' },
  wg_gouu: { g: 'P', type: 'sage', ref: 1.0487, scene: 'weather' },
  wg_raitei: { g: 'P', type: 'magspd', ref: 1.0423, scene: 'big' },
  weather_god_sig: { g: 'P', type: 'mag', scene: 'long' },
  // 名探偵王
  tk_suiri: { g: 'P', type: 'magspd', ref: 1.1659, word: 'weakpt' },
  tk_yomi: { g: 'P', type: 'magspd', ref: 1.1659, scene: 'first' },
  tk_trick: { g: 'P', type: 'mag', scene: 'dispel' },
  tk_shoot: { g: 'P', type: 'magsword', ref: 1.0594 },
  detective_king_sig: { g: 'P', type: 'magspd', ref: 1.1659, scene: 'long' },
  // 銀河の女王
  gq_hoshi: { g: 'P', type: 'holy', ref: 0.835, scene: 'finish' },
  gq_nagare: { g: 'P', type: 'holy', ref: 0.835 },
  galaxy_queen_sig: { g: 'P', type: 'sage', ref: 1.1057, scene: 'protect' },
  // 大魔導王
  gm_hyouka: { g: 'P', type: 'mag', scene: 'weakel', add: '弱点の属性で当てると、もっと強い。' },
  gm_buki: { g: 'P', type: 'mag' },
  gm_raifuu: { g: 'P', type: 'magspd', ref: 1.0205, scene: 'swarm' },
  gm_medroa: { g: 'P', type: 'mag', scene: 'big' },
  grand_magus_sig: { g: 'P', type: 'mag', scene: 'dispel' },
  // 天下無双の剣聖
  ks_issen: { g: 'P', type: 'spd', ref: 0.9943, scene: 'first' },
  ks_tsubame: { g: 'P', type: 'spd', ref: 0.9943 },
  ks_hyakka: { g: 'P', type: 'spd', ref: 0.9943, scene: 'swarm' },
  ks_kiwami: { g: 'P', type: 'spd', ref: 0.9943, word: 'crit' },
  ks_seibai: { g: 'P', type: 'power', scene: 'pierce' },
  sword_saint_sig: { g: 'P', type: 'spd', ref: 0.9943, scene: 'duel', add: '敵が1体だけの時は、もっと強い。' },
  // 天下一の格闘王
  tkk_reigan: { g: 'P', type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  tkk_amaguri: { g: 'P', type: 'spd', ref: 1.2195 },
  tkk_sandan: { g: 'P', type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  tenkaichi_king_sig: { g: 'P', type: 'foe', word: 'dispel' },
  // 混沌の大軍師
  kon_dashin: { g: 'P', type: 'magspd', ref: 1.1, scene: 'swarm' },
  kon_ragna: { g: 'P', k: 1.26, type: 'mag', word: 'pierce' },
  kon_dragslave: { g: 'P', type: 'mag', scene: 'race', races: ['dragon'], add: 'ドラゴンも、またいで通る。' },
  // 人と妖怪の架け橋
  kb_kaze: { g: 'P', type: 'shield', ref: 1.0159, word: 'dispel' },
  kb_onizume: { g: 'P', type: 'holyfist', ref: 0.8103, scene: 'race', races: ONI },
  kb_rengeki: { g: 'P', type: 'power', scene: 'combo' },
  kb_kaeshi: { g: 'P', type: 'shield', ref: 1.0159 },
  yokai_bridge_sig: { g: 'P', type: 'foe' },
  // 竜神の剣士
  rs_futae: { g: 'P', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt' },
  rs_senpu: { g: 'P', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt' },
  rs_raien: { g: 'P', type: 'magsword', ref: 0.7129 },
  rs_rengeki: { g: 'P', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'crit' },
  ryujin_kenshi_sig: { g: 'P', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt' },

  // ───────── きずなの職業 ─────────
  // 熱と風の空調マスター
  km_kiba: { g: 'K', type: 'power', scene: 'weakel', add: '弱点の属性で当てると、もっと強い。' },
  km_reibou: { g: 'K', type: 'mag', scene: 'swarm' },
  km_netpuu: { g: 'K', type: 'spd', ref: 0.8895 },
  kuuchou_master_sig: { g: 'K', type: 'sage', refs: { phys: 0.9054, magic: 1.0599 }, scene: 'long' },
  // 八竜の火影
  hh_rasen: { g: 'K', type: 'mp', ref: 1.0999, scene: 'big' },
  hh_rendan: { g: 'K', type: 'gauge', typeWord: '分身が多いほど強くなる。', word: 'protect' },
  hh_hanabi: { g: 'K', type: 'spd', ref: 1.0566 },
  hachiryu_hokage_sig: { g: 'K', k: 1.26, type: 'gauge', typeWord: '分身が多いほど強くなる。', word: 'protect' }, // 第135回: 本当の 店の 品で はかり直すと 下の 段の 技と 逆だった ので 少し 強く
  // 百鬼の大将
  hyk_kaze: { g: 'K', type: 'power', word: 'dispel' },
  hyk_harite: { g: 'K', k: 1.3, type: 'guard', ref: 1.8655, scene: 'big' }, // 第135回: 本当の 店の 品で はかり直すと 下の 段の 技と 逆だった ので 少し 強く
  hyk_ryurin: { g: 'K', type: 'power' },
  hyk_osara: { g: 'K', type: 'ki', ref: 0.9883, scene: 'swarm' },
  hyk_bakuryu: { g: 'K', k: 1.4, type: 'foe' },
  hyakki_taishou_sig: { g: 'K', k: 1.5, type: 'crew' },
  // 天下無双の剣豪
  kg_shinsoku: { g: 'K', k: 1.3, type: 'gauge', typeWord: '玉の力で強くなる。', word: 'crit' }, // 第135回: 本当の 店の 品で はかり直すと 下の 段の 技と 逆だった ので 少し 強く
  kg_futatachi: { g: 'K', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt' },
  kg_tatsumaki: { g: 'K', k: 1.44, type: 'gauge', typeWord: '玉の力で強くなる。' }, // 第135回: 本当の 店の 品で はかり直すと 下の 段の 技と 逆だった ので 少し 強く
  kg_ikari: { g: 'K', k: 1.26, type: 'gauge', typeWord: '玉の力で強くなる。' },
  kg_kuzuryu: { g: 'K', type: 'gauge', typeWord: '玉の力で強くなる。' },
  tenka_kengou_sig: { g: 'K', type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt' },
  // 国を動かす名宰相
  msj_ten: { g: 'K', k: 1.26, type: 'magspd', ref: 1.1411, scene: 'first' },
  msj_kaigi: { g: 'K', type: 'mag', scene: 'long' },
  kuni_saishou_sig: { g: 'K', type: 'sage', ref: 1.1578, scene: 'chain' },
  // 伝説のPTA会長
  ptk_genkotsu: { g: 'K', type: 'holyfist', ref: 0.8701, scene: 'race', races: ONI },
  ptk_kaminari: { g: 'K', type: 'mag' },
  pta_kaichou_sig: { g: 'K', type: 'holyfist', ref: 0.8701, scene: 'chain' },
  // 元ヤンの刑事
  ky_reigan: { g: 'K', type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  ky_jab: { g: 'K', k: 1.75, type: 'spd', ref: 1.1714, word: 'crit' },
  ky_kakuho: { g: 'K', type: 'power' },
  ky_siren: { g: 'K', k: 1.4, type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  motoyan_keiji_sig: { g: 'K', k: 1.3, type: 'gauge', typeWord: '霊丸の力で強くなる。' },
  // おてんき格闘流の師範
  ot_amatsubu: { g: 'K', type: 'spd', ref: 1.2809 },
  ot_inazuma: { g: 'K', type: 'spd', ref: 1.2809, scene: 'first' },
  ot_hiryu: { g: 'K', type: 'foe', word: 'dispel' },
  ot_taifuu: { g: 'K', type: 'spd', ref: 1.2809, scene: 'swarm' },
  otenki_shihan_sig: { g: 'K', k: 1.38, type: 'power', word: 'dispel' },
  // 等価交換の大魔道士
  tk_flare: { g: 'K', type: 'mag', word: 'charge' },
  tk_yari: { g: 'K', type: 'mag', scene: 'swarm' },
  tk_blade: { g: 'K', type: 'mag', word: 'pierce' },
  touka_madoushi_sig: { g: 'K', type: 'grit', word: 'charge' },
};
