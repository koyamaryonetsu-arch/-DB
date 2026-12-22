








export const QV_ITEM = {
jobSeed: 'qv_job_seed',
antler: 'qv_gold_antler',
plume: 'qv_blue_plume',
rainOrb: 'qv_rain_orb',
shell: 'qv_rainbow_shell',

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

[QV_ITEM.antler5]: mat5('幻の黄金の角', '幻の強さの大ジカが落とした、金色に光る角。'),
[QV_ITEM.plume5]: mat5('幻の青い火の羽', '幻の強さの火の鳥の羽。白い火が、消えずにゆれている。'),
[QV_ITEM.rainOrb5]: mat5('幻の雨よびの玉', '幻の強さの大ガエルの玉。中で、小さな雷が光っている。'),
[QV_ITEM.shell5]: mat5('幻の七色のこうら', '幻の強さの大ガニのこうら。七色の光が、波のように動く。'),
};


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


export const QV_FX_MATS = {
[QV_ITEM.antler]: { weapon: 'crit', armor: 'def', plus: 1, n: 1 },
[QV_ITEM.plume]: { weapon: 'el_fire', armor: 'res_fire', plus: 1, n: 1 },
[QV_ITEM.rainOrb]: { weapon: 'el_bolt', armor: 'regen', plus: 1, n: 1 },
[QV_ITEM.shell]: { weapon: 'el_light', armor: 'evade', plus: 1, n: 1 },

[QV_ITEM.antler5]: { weapon: 'crit', armor: 'def', plus: 3, n: 1 },
[QV_ITEM.plume5]: { weapon: 'el_fire', armor: 'res_fire', plus: 3, n: 1 },
[QV_ITEM.rainOrb5]: { weapon: 'el_bolt', armor: 'regen', plus: 3, n: 1 },
[QV_ITEM.shell5]: { weapon: 'el_light', armor: 'evade', plus: 3, n: 1 },
};


export const QV_VEHICLES = {
qv_lamp_car: { name: '灯台のランプカー', price: 9000, jobs: [], gift: true, desc: 'カモメ港の灯台守の孫がくれた、小さな灯台の形の車。てっぺんのランプが、くるくる回る。' },
qv_family_bike: { name: '家族の三人乗り自転車', price: 8000, jobs: [], gift: true, desc: '水の都の家族自慢大会のごほうび。前と真ん中と後ろに、3人で乗れる自転車。' },
};
