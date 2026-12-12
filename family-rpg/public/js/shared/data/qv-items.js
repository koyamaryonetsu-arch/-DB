// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の ここでしか もらえない 品（items.js・forge-fx.js・vehicles.js で まぜる）
// ほかの データを import しない（じゅんかんを さける）
//
// ・職業の種 … 使うと 今の 職業の 修行が 10回分 すすむ（その 職業の ボーナスが 少し。world/prizes-r50.js の jobBook と 同じ しくみ）
// ・めずらしい 素材 5つ … 鍛冶屋の 効果の わくに 1こで 入れられる（値 +1。data/forge-fx.js の addFxMaterials）
// ・乗り物 2つ … 出会いクエストの ごほうび（乗り物屋では 売らない。gift: true。絵は client/render/qv-art.js）
// ・装備は 入れない（第117回の きまり）

export const QV_ITEM = {
  jobSeed: 'qv_job_seed',
  antler: 'qv_gold_antler',
  plume: 'qv_blue_plume',
  rainOrb: 'qv_rain_orb',
  shell: 'qv_rainbow_shell',
  starPowder: 'qv_star_powder',
};

const mat = (name, desc) => ({ name, type: 'mat', price: 0, sell: 400, desc: `${desc}鍛冶屋で、鍛えた装備のわくに入れられる。` });

export const ITEMS_QV = {
  [QV_ITEM.jobSeed]: { name: '職業の種', type: 'use', price: 0, sell: 0, target: 'ally', battle: false, field: true, effect: { type: 'jobBook', n: 10 }, desc: '食べると、今の職業の修行が10回分進む。寄り道でしか手に入らない、不思議な種。' },
  [QV_ITEM.antler]: mat('黄金の角', '黄金の角の大ジカが落とした、金色の角のかけら。'),
  [QV_ITEM.plume]: mat('青い火の羽', '青い火の鳥の羽。夜になると、青くほんのり光る。'),
  [QV_ITEM.rainOrb]: mat('雨よびの玉', '雨よびの大ガエルが大事にしていた、透き通った玉。'),
  [QV_ITEM.shell]: mat('七色のこうら', '七色こうらの大ガニのこうらのかけら。見る向きで、色が変わる。'),
  [QV_ITEM.starPowder]: mat('星の子のきらきら粉', '止まり木の島の星の子がくれた、きらきら光る粉。'),
};

// 読みがな（あいうえお順の ならびかえ）
export const QV_ITEM_KANA = {
  [QV_ITEM.jobSeed]: 'しょくぎょうのたね',
  [QV_ITEM.antler]: 'おうごんのつの',
  [QV_ITEM.plume]: 'あおいひのはね',
  [QV_ITEM.rainOrb]: 'あめよびのたま',
  [QV_ITEM.shell]: 'なないろのこうら',
  [QV_ITEM.starPowder]: 'ほしのこのきらきらこ',
};

// 鍛冶屋の 効果（めずらしい ので 1こ で 入れられて 値が 1 上がる）
export const QV_FX_MATS = {
  [QV_ITEM.antler]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 },
  [QV_ITEM.plume]: { weapon: 'el_fire', armor: 'res_fire', plus: 1, n: 1 },
  [QV_ITEM.rainOrb]: { weapon: 'el_bolt', armor: 'regen', plus: 1, n: 1 },
  [QV_ITEM.shell]: { weapon: 'el_light', armor: 'evade', plus: 1, n: 1 },
  [QV_ITEM.starPowder]: { weapon: 'mana', armor: 'mpregen', plus: 1, n: 1 },
};

// 乗り物（data/vehicles.js で まぜる。乗り物屋では 売らない … jobs: []・gift: true）
export const QV_VEHICLES = {
  qv_lamp_car: { name: '灯台のランプカー', price: 9000, jobs: [], gift: true, desc: 'カモメ港の灯台守の孫がくれた、小さな灯台の形の車。てっぺんのランプが、くるくる回る。' },
  qv_family_bike: { name: '家族の三人乗り自転車', price: 8000, jobs: [], gift: true, desc: '水の都の家族自慢大会のごほうび。前と真ん中と後ろに、3人で乗れる自転車。' },
};
