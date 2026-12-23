











import { npc } from './npc.js?v=fa5bfdad8296';
import { openSpot } from './labyrinth.js?v=fa5bfdad8296';



export const WQ4_OPEN = 'c8_kingdom';
const OPEN = WQ4_OPEN;
export const WQ4 = {

spaStart: 'fq_spa_start', spaRock: 'fq_spa_rock', spaDone: 'fq_spa_done',

espStart: 'fq_esp_start', espDone: 'fq_esp_done',

digStart: 'fq_dig_start', digGuard: 'fq_dig_guard', digDone: 'fq_dig_done',
};

export const SPA_VOICES = ['fq_spa_v1', 'fq_spa_v2', 'fq_spa_v3']; // 子ザル・湯治の 旅人・れん金術師の 見習い
export const SPA_STEPS = ['fq_spa_s1', 'fq_spa_s2', 'fq_spa_s3']; // 材料・形・さいごの しあげ
export const ESP_VOICES = ['fq_esp_v1', 'fq_esp_v2', 'fq_esp_v3']; // ソヨの 友だち・島の はしの 見張り・雲つりの おじいさん
export const ESP_STEPS = ['fq_esp_s1', 'fq_esp_s2', 'fq_esp_s3']; // さがし方・取り方・返し方
export const DIG_VOICES = ['fq_dig_v1', 'fq_dig_v2', 'fq_dig_v3']; // けがを した はっくつ隊の 人・料理番・見習いの 子ども
export const DIG_STEPS = ['fq_dig_s1', 'fq_dig_s2', 'fq_dig_s3']; // まず する こと・立つ 所・魔物が 来たら


export const ROCK_SPOT = { x: 5, y: 7 };

export const DIG_SPOT = { x: 106, y: 102 };

const SHOWN = { all: [OPEN] };
const until = (done) => ({ all: [OPEN], not: [done] });

const WORK4_NPCS = [

['fq_spa_host', '温泉守りのイワオ', 'fq_spa_keeper', 'fq_spa_host', 'north', 11, 17, { show: SHOWN }],
['fq_spa_rock', '湯煙の白い岩', 'mon:fq_white_rock', 'fq_spa_rock', 'north', ROCK_SPOT.x, ROCK_SPOT.y, { show: until(WQ4.spaRock), fixed: true }],
['fq_spa_v1', '子ザルのモンタ', 'monkey', 'fq_spa_v1', 'north', 12, 12, { show: SHOWN }],
['fq_spa_v2', '湯治の旅人', 'caravan', 'fq_spa_v2', 'north', 5, 11, { show: SHOWN }],
['fq_spa_v3', '錬金術師見習いのアルト', 'fq_alch_kid', 'fq_spa_v3', 'north', 5, 20, { show: SHOWN }],

['fq_esp_host', 'ハネビトの女の子ソヨ', 'fq_soyo', 'fq_esp_host', 'kumoi', 56, 36, { show: SHOWN }],
['fq_esp_v1', 'ソヨの友達フワ', 'fq_fuwa', 'fq_esp_v1', 'kumoi', 50, 35, { show: SHOWN, wander: 1 }],
['fq_esp_v2', '島のはしの見張り', 'hanebito_guard', 'fq_esp_v2', 'kumoi', 62, 36, { show: SHOWN }],
['fq_esp_v3', '雲つりのおじいさん', 'fq_cloud_fisher', 'fq_esp_v3', 'kumoi', 54, 39, { show: SHOWN }],

['fq_dig_host', '発掘隊の隊長ザイナブ', 'fq_dig_boss', 'fq_dig_host', 'south', 98, 104, { show: SHOWN }],
['fq_dig_hole', 'はっくつのあな', 'mon:fq_dig_hole', 'fq_dig_hole', 'south', DIG_SPOT.x, DIG_SPOT.y, { show: SHOWN, fixed: true }],
['fq_dig_v1', 'けがをしたはっくつ隊の人', 'desert_elder', 'fq_dig_v1', 'south', 94, 101, { show: SHOWN }],
['fq_dig_v2', '発掘隊の料理番', 'fq_dig_cook', 'fq_dig_v2', 'south', 102, 103, { show: SHOWN }],
['fq_dig_v3', '見習いの子どもアミン', 'desert_kid', 'fq_dig_v3', 'south', 110, 99, { show: SHOWN, wander: 1 }],
];
export const WORK4_NPC_IDS = WORK4_NPCS.map((r) => r[0]);


export function attachWorkQuests4(maps) {
for (const [id, name, sprite, script, mid, dx, dy, o] of WORK4_NPCS) {
const m = maps[mid];
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
