



export const C8R = {
rift: 'c8_rift', // 今の ほしみの丘の トキネの 話（砂時計が どこでもない 所で 鳴る）
hall: 'c8_hall', // 時の広間に 着いた・4人 そろう
wings1: 'c8_wings1', // つばさ 1つ・門番 1回目の あと
wings2: 'c8_wings2',
wings3: 'c8_wings3', // 門番 2回目の あと
wings4: 'c8_wings4',
gatekeeper: 'c8_gatekeeper', // 時の門番フリーゾンを たおした（Step 7 の さいご）
corridor: 'c8_corridor', // 最後の 回廊へ
gather: 'c8_gather', // 第1部の 仲間が かけつけた
solitus: 'c8_solitus', // 第8章 クリア・第2部 完
};


export const WINGS = ['moon', 'fire', 'iron', 'ice'];
export const WING_MARK = { moon: 'c8w_moon', fire: 'c8w_fire', iron: 'c8w_iron', ice: 'c8w_ice' };
export const WING_NAME = { moon: '月の翼', fire: '青火の翼', iron: 'くろがねのつばさ', ice: '氷の翼' };

export const WING_HERO = { moon: 'karim', fire: 'kai', iron: 'minamo', ice: 'rion' };
export const HERO_NAME = { karim: 'カリム', kai: 'カイ', minamo: 'ミナモ', rion: 'リオン' };
export const HERO_GUEST = { karim: 'karim8r', kai: 'kai8', minamo: 'minamo8', rion: 'rion8' };
export const wingCount = (has) => WINGS.filter((w) => has(WING_MARK[w])).length;


export const ARRIVE8R = 'c8r_arrive'; // 第4幕で はじめて 時の広間に 来た（章の 字を 見た。冒険のしおりの 幕の 名前）
export const GATE_DUE8R = 'c8r_gate_due'; // つばさの しるしが ふえた（広間に もどると 門番の 場面）
export const WIN_GATE8R = 'c8r_gate_win'; // 門番に 勝った（さいごの 場面の とちゅうで 切れた ときの 続き）
export const CORE8R = 'c8r_core_in'; // さいごの 場所に 着いた
export const WIN_SOL8R = 'c8r_sol_win'; // ソリトゥスに 勝った（エンディングの とちゅうで 切れた ときの 続き）
export const SEAL8R = 'c8r_sealed'; // 千年前の ふういんの 場面を 見おえた（のこりは 今の ほしみの丘）

export const TRIAL_SEEN8R = (w) => `c8r_t_${w}`;

export const FLOOR_SEEN8R = (fk) => `c8r_f_${fk}`;



export const MIR8R = (fk, k) => `c8r_${fk}_m${k}`; // 鏡を 回した（月の 鏡。どちらの 時代でも 回せる）
export const FIRE8R = (fk, k) => `c8r_${fk}_f${k}`; // 青い 火が ともっている（歩くと 消える）
export const DEV8R = (fk, k) => `c8r_${fk}_d${k}`; // くろがねの しかけを 動かした（千年前だけ 動かせる）

export const CHASE8R = (j) => `c8r_chase_${j}`;

export const STAR8R = (k) => `c8r_star_${k}`;
export const MISS8R = (n) => `c8r_miss${n}`;


export const HALL_ID = 'c8r_hall';
export const CORE_ID = 'c8r_core';
export const NOW_FIELD_ID = 'overworld'; // 今の ミドリナ地方（ほしみの丘の 時の さけめ）
export const wingMapId = (w, n, now = false) => `c8r_${w}_${n}${now ? '_now' : ''}`;
export const lastMapId = (n, now = false) => `c8r_last_${n}${now ? '_now' : ''}`;
export const WING_FLOORS = 2;
export const LAST_FLOORS = 3;

export const floorKey = (w, n) => `${w}${n}`;
