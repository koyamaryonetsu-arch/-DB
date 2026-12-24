// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の ここでしか もらえない 品（items.js・forge-fx.js・vehicles.js で まぜる）
// ほかの データを import しない（じゅんかんを さける）
//
// ・職業の種 … 使うと 今の 職業の 修行が 10回分 すすむ（その 職業の ボーナスが 少し。world/prizes-r50.js の jobBook と 同じ しくみ）
// ・★5の 素材 4つ … 手配書の「幻」の 段を はじめて クリアした 時の ごほうび（H 係。値 +3）
// ・めずらしい 素材 4つ … 手配の 魔物が かならず 落とす（qv-monsters.js の drops.bonus）。鍛冶屋の 効果の わくに 1こで 入れられる（値 +1。data/forge-fx.js の addFxMaterials）
// ・乗り物 2つ … 出会いクエストの ごほうび（乗り物屋では 売らない。gift: true。絵は client/render/qv-art.js）
// ・装備は 入れない（第117回の きまり）

export const QV_ITEM = {
  jobSeed: 'qv_job_seed',
  antler: 'qv_gold_antler',
  plume: 'qv_blue_plume',
  rainOrb: 'qv_rain_orb',
  shell: 'qv_rainbow_shell',
  // 手配の 魔物の「幻」の 段の ごほうび（★5の 素材。H 係）
  antler5: 'qv_gold_antler5',
  plume5: 'qv_blue_plume5',
  rainOrb5: 'qv_rain_orb5',
  shell5: 'qv_rainbow_shell5',
};

const mat5 = (name, desc) => ({ name, type: 'mat', price: 0, sell: 2000, desc: `★5の素材。${desc}鍛冶屋で、鍛えた装備のわくに入れると、とても強い効果になる。` });
const mat = (name, desc) => ({ name, type: 'mat', price: 0, sell: 400, desc: `${desc}鍛冶屋で、鍛えた装備のわくに入れられる。` });

export const ITEMS_QV = {
  [QV_ITEM.jobSeed]: { name: '職業の種', type: 'use', price: 0, sell: 0, target: 'ally', battle: false, field: true, effect: { type: 'jobBook', n: 10 }, desc: '食べると、今の職業の修行が10回分進む。寄り道でしか手に入らない、不思議な種。' },
  [QV_ITEM.antler]: mat('黄金の角', '黄金の角の大ジカが落とした、金色の角のかけら。'),
  [QV_ITEM.plume]: mat('青い火の羽', '青い火の鳥の羽。夜になると、青くほんのり光る。'),
  [QV_ITEM.rainOrb]: mat('雨よびの玉', '雨よびの大ガエルが大事にしていた、透き通った玉。'),
  [QV_ITEM.shell]: mat('七色のこうら', '七色こうらの大ガニのこうらのかけら。見る向きで、色が変わる。'),
  // ★5の 素材（手配書の「幻」の 段の ごほうび。1こで 入れられて、効果の 値が 3 上がる … 下の QV_FX_MATS）
  [QV_ITEM.antler5]: mat5('幻の黄金の角', '幻の強さの大ジカが落とした、金色に光る角。'),
  [QV_ITEM.plume5]: mat5('幻の青い火の羽', '幻の強さの火の鳥の羽。白い火が、消えずにゆれている。'),
  [QV_ITEM.rainOrb5]: mat5('幻の雨よびの玉', '幻の強さの大ガエルの玉。中で、小さな雷が光っている。'),
  [QV_ITEM.shell5]: mat5('幻の七色のこうら', '幻の強さの大ガニのこうら。七色の光が、波のように動く。'),
};

// 読みがな（あいうえお順の ならびかえ）
export const QV_ITEM_KANA = {
  [QV_ITEM.jobSeed]: 'しょくぎょうのたね',
  [QV_ITEM.antler]: 'おうごんのつの',
  [QV_ITEM.plume]: 'あおいひのはね',
  [QV_ITEM.rainOrb]: 'あめよびのたま',
  [QV_ITEM.shell]: 'なないろのこうら',
  [QV_ITEM.antler5]: 'まぼろしのおうごんのつの',
  [QV_ITEM.plume5]: 'まぼろしのあおいひのはね',
  [QV_ITEM.rainOrb5]: 'まぼろしのあめよびのたま',
  [QV_ITEM.shell5]: 'まぼろしのなないろのこうら',
};

// 鍛冶屋の 効果（めずらしい ので 1こ で 入れられて 値が 1 上がる）
export const QV_FX_MATS = {
  [QV_ITEM.antler]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 },
  [QV_ITEM.plume]: { weapon: 'el_fire', armor: 'res_fire', plus: 1, n: 1 },
  [QV_ITEM.rainOrb]: { weapon: 'el_bolt', armor: 'regen', plus: 1, n: 1 },
  [QV_ITEM.shell]: { weapon: 'el_light', armor: 'evade', plus: 1, n: 1 },
  // ★5の 素材（幻の 段）: 同じ 効果で 値が 3 上がる（宝の地図の テーマの 素材は 2）
  [QV_ITEM.antler5]: { weapon: 'crit', armor: 'def', plus: 3, n: 1 },
  [QV_ITEM.plume5]: { weapon: 'el_fire', armor: 'res_fire', plus: 3, n: 1 },
  [QV_ITEM.rainOrb5]: { weapon: 'el_bolt', armor: 'regen', plus: 3, n: 1 },
  [QV_ITEM.shell5]: { weapon: 'el_light', armor: 'evade', plus: 3, n: 1 },
};

// 乗り物（data/vehicles.js で まぜる。乗り物屋では 売らない … jobs: []・gift: true）
export const QV_VEHICLES = {
  qv_lamp_car: { name: '灯台のランプカー', price: 9000, jobs: [], gift: true, desc: 'カモメ港の灯台守の孫がくれた、小さな灯台の形の車。てっぺんのランプが、くるくる回る。' },
  qv_family_bike: { name: '家族の三人乗り自転車', price: 8000, jobs: [], gift: true, desc: '水の都の家族自慢大会のごほうび。前と真ん中と後ろに、3人で乗れる自転車。' },
  // 第140回 A班: お皿の 持ち主さがし（第4部 第3章 第1幕）
  // 第142回 Q: 町や 洞窟に 入ると 始まる サブクエスト（data/quests-b.js）
  qv_kinoko_car: { name: 'きのこの合唱カー', price: 9000, jobs: [], gift: true, desc: 'きのこ合唱団の団長がくれた、赤いかさの車。走ると、かさの上で、音ぷがはねる。' },
  qv_drill_sled: { name: 'モグラのドリルそり', price: 9000, jobs: [], gift: true, desc: 'モグラ盗賊ホリゾウがくれた、先にドリルの付いたそり。何もほらずに、くるくる回る。' },
  qv_star_sled: { name: '流れ星のそり', price: 9000, jobs: [], gift: true, desc: 'つかまえた流れ星が引っ張ってくれる、夜の色のそり。星は、今日もごきげん。' },
  qv_mini_cart: { name: 'ちびトロッコ', price: 9000, jobs: [], gift: true, desc: 'カナトコの見習い鉱夫リクが、止め方を習ったトロッコ。わらが、少し残っている。' },
  // 第146回 A班: 忘れ物は、五十年前（第4部 第3章 第2幕）
  qv_big_spoon: { name: '大男のおさじ', price: 9000, jobs: [], gift: true, desc: '雲の上のガリガンがくれた、大きなおさじ。すくう所に座ると、ふわりとうかんで進む。' },
  qv_dish_sled: { name: '大なべのふたのそり', price: 9000, jobs: [], gift: true, desc: 'お皿の持ち主を探したお礼に、ニャンジがくれた、ぴかぴかのそり。後ろの大きなおたまに、ランプがゆれる。' },
};
