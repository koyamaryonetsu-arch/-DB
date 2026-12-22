












import { npc } from './npc.js?v=9507974a6014';
import { openSpot } from './labyrinth.js?v=9507974a6014';



export const WQ7_OPEN = 'c8_hall';
const OPEN = WQ7_OPEN;
export const WQ7 = {

oasStart: 'fq_oas_start', oasFight: 'fq_oas_fight', oasFree: 'fq_oas_free', oasDone: 'fq_oas_done',

dojoStart: 'fq_dojo_start', dojoJoin: 'fq_dojo_join', dojoDone: 'fq_dojo_done',

pipeStart: 'fq_pipe_start', pipeFight: 'fq_pipe_fight', pipeFlow: 'fq_pipe_flow', pipeDone: 'fq_pipe_done',
};

export const OAS_VOICES = ['fq_oas_v1', 'fq_oas_v2', 'fq_oas_v3']; // 旅の 子ども・年よりの キャラバン・水売りの おにいさん
export const OAS_STEPS = ['fq_oas_s1', 'fq_oas_s2', 'fq_oas_s3']; // こまりごとの 集め方・名のり方・おだいかんの さばき方
export const DOJO_VOICES = ['fq_dojo_v1', 'fq_dojo_v2', 'fq_dojo_v3']; // 弟子の 男の子・羊かいの おばさん・となりの おじいさん
export const DOJO_STEPS = ['fq_dojo_s1', 'fq_dojo_s2', 'fq_dojo_s3']; // 木刀の 受け方・道場やぶりへの ことば・入門の ごはん
export const PIPE_VOICES = ['fq_pipe_v1', 'fq_pipe_v2', 'fq_pipe_v3']; // 湯の 見習い・石工の おじさん・土管あそびの 子ども
export const PIPE_STEPS = ['fq_pipe_s1', 'fq_pipe_s2', 'fq_pipe_s3']; // 中の しらべ方・パックンたちの ひっこし・つなぎ目の 直し方


export const FENCE_SPOT = { x: 110, y: 31 };

export const DOJO_SPOT = { x: 150, y: 26 };

export const PIPE_SPOT = { x: 119, y: 86 };

const SHOWN = { all: [OPEN] };
const until = (done) => ({ all: [OPEN], not: [done] });
const after = (done) => ({ all: [OPEN, done] });

const WORK7_NPCS = [

['fq_oas_fence', 'オアシスの水のさく', 'mon:fq_oasis_fence', 'fq_oas_fence', 'south', FENCE_SPOT.x, FENCE_SPOT.y, { show: until(WQ7.oasFree), fixed: true }],
['fq_oas_daikan', 'いばりんぼうおだいかん', 'fq_daikan', 'fq_oas_daikan', 'south', 112, 31, { show: SHOWN }],
['fq_oas_host', 'ラクダひきのおかみさんザラ', 'fq_camel_wife', 'fq_oas_host', 'south', 101, 25, { show: SHOWN }],
['fq_oas_v1', '旅の子どもリタ', 'fq_desert_kid', 'fq_oas_v1', 'south', 100, 35, { show: SHOWN, wander: 1 }],
['fq_oas_v2', '年寄りのキャラバン', 'fq_old_caravan', 'fq_oas_v2', 'south', 114, 25, { show: SHOWN }],
['fq_oas_v3', '水売りのおにいさん', 'fq_water_seller', 'fq_oas_v3', 'south', 115, 36, { show: SHOWN }],

['fq_dojo_hall', '小さな剣術道場', 'mon:fq_dojo_hall', 'fq_dojo_hall', 'overworld', DOJO_SPOT.x, DOJO_SPOT.y, { show: SHOWN, fixed: true }],
['fq_dojo_host', '道場の若い先生ミヤコ', 'fq_dojo_master', 'fq_dojo_host', 'overworld', 147, 28, { show: SHOWN }],
['fq_dojo_rival', '道場破りのゴンゾウ', 'fq_dojo_rival', 'fq_dojo_rival', 'overworld', 153, 29, { show: SHOWN }],
['fq_dojo_v1', '弟子の男の子ヤヒコ', 'fq_dojo_kid', 'fq_dojo_v1', 'overworld', 146, 31, { show: SHOWN, wander: 1 }],
['fq_dojo_v2', '羊かいのおばさん', 'fq_shepherd', 'fq_dojo_v2', 'overworld', 156, 26, { show: SHOWN }],
['fq_dojo_v3', 'となりのおじいさん', 'oldman', 'fq_dojo_v3', 'overworld', 151, 32, { show: SHOWN }],

['fq_pipe_pipe', 'お湯の土管', 'mon:fq_hot_pipe', 'fq_pipe_pipe', 'north', PIPE_SPOT.x, PIPE_SPOT.y, { show: SHOWN, fixed: true }],
['fq_pipe_host', 'ユノハの湯の番頭ゴロウ', 'fq_bath_master', 'fq_pipe_host', 'north', 117, 84, { show: SHOWN }],
['fq_pipe_v1', '湯の見習いのモモ', 'fq_bath_girl', 'fq_pipe_v1', 'north', 116, 87, { show: SHOWN }],
['fq_pipe_v2', '石工のおじさん', 'fq_mason', 'fq_pipe_v2', 'north', 122, 84, { show: SHOWN }],
['fq_pipe_v3', '土管遊びの子ども', 'fq_pipe_kid', 'fq_pipe_v3', 'north', 125, 85, { show: SHOWN, wander: 1 }],
['fq_pipe_plant', 'ひっこしたパックンフラワー', 'mon:pakkun', 'fq_pipe_plant', 'north', 121, 87, { show: after(WQ7.pipeDone) }],
];
export const WORK7_NPC_IDS = WORK7_NPCS.map((r) => r[0]);


export function attachWorkQuests7(maps) {
for (const [id, name, sprite, script, mid, dx, dy, o] of WORK7_NPCS) {
const m = maps[mid];
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
