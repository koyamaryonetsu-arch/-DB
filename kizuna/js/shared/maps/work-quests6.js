












import { npc } from './npc.js?v=bcf5f347c9f8';
import { openSpot } from './labyrinth.js?v=bcf5f347c9f8';



export const WQ6_OPEN = 'c8_spring';
const OPEN = WQ6_OPEN;
export const WQ6 = {

thdStart: 'fq_thd_start', thdGuard: 'fq_thd_guard', thdDone: 'fq_thd_done',

drgStart: 'fq_drg_start', drgFight: 'fq_drg_fight', drgHome: 'fq_drg_home', drgDone: 'fq_drg_done',

rmnStart: 'fq_rmn_start', rmnRush: 'fq_rmn_rush', rmnDone: 'fq_rmn_done',
};

export const THD_VOICES = ['fq_thd_v1', 'fq_thd_v2', 'fq_thd_v3']; // 漁師の 男の子・年よりの 漁師・天気見の おばあさん
export const THD_STEPS = ['fq_thd_s1', 'fq_thd_s2', 'fq_thd_s3']; // 近づき方・つかまえ方・なかよく なり方
export const DRG_VOICES = ['fq_drg_v1', 'fq_drg_v2', 'fq_drg_v3']; // 竜守りの おばあさん・旅の かりゅうど・竜守りの 村の 子ども
export const DRG_STEPS = ['fq_drg_s1', 'fq_drg_s2', 'fq_drg_s3']; // ほのおの ふせぎ方・安心させ方・お母さんの よび方
export const RMN_VOICES = ['fq_rmn_v1', 'fq_rmn_v2', 'fq_rmn_v3']; // むすめ・常連の 船乗り・忍者ごっこの 男の子
export const RMN_STEPS = ['fq_rmn_s1', 'fq_rmn_s2', 'fq_rmn_s3']; // 人手・分身の まとめ方・さいごの しあげ


export const CLOUD_SPOT = { x: 81, y: 51 };

export const BABY_SPOT = { x: 55, y: 36 };

export const STALL_SPOT = { x: 56, y: 95 };

const SHOWN = { all: [OPEN] };
const until = (done) => ({ all: [OPEN], not: [done] });
const after = (done) => ({ all: [OPEN, done] });

const WORK6_NPCS = [

['fq_thd_cloud', 'ゴロゴロ雷雲', 'mon:fq_thunder_cloud', 'fq_thd_cloud', 'sea', CLOUD_SPOT.x, CLOUD_SPOT.y, { show: until(WQ6.thdGuard), fixed: true }],
['fq_thd_smile', 'にこにこ雲', 'mon:fq_smile_cloud', 'fq_thd_smile', 'sea', CLOUD_SPOT.x, CLOUD_SPOT.y, { show: after(WQ6.thdGuard), fixed: true }],
['fq_thd_host', '漁師のおかみさんシオ', 'fq_fisher_wife', 'fq_thd_host', 'sea', 73, 54, { show: SHOWN }],
['fq_thd_v1', '漁師の男の子タク', 'fq_fisher_boy', 'fq_thd_v1', 'sea', 70, 51, { show: SHOWN, wander: 1 }],
['fq_thd_v2', '年寄りの漁師', 'fisher', 'fq_thd_v2', 'sea', 78, 55, { show: SHOWN }],
['fq_thd_v3', '天気見のおばあさん', 'fq_weather_granny', 'fq_thd_v3', 'sea', 83, 54, { show: SHOWN }],

['fq_drg_baby', '迷子のちび竜', 'mon:chibi_dragon', 'fq_drg_baby', 'north', BABY_SPOT.x, BABY_SPOT.y, { show: until(WQ6.drgHome), fixed: true }],
['fq_drg_host', '竜守りの見習いアオイ', 'fq_dragon_girl', 'fq_drg_host', 'north', 50, 35, { show: SHOWN }],
['fq_drg_v1', '竜守りのおばあさん', 'fq_dragon_granny', 'fq_drg_v1', 'north', 47, 35, { show: SHOWN }],
['fq_drg_v2', '旅の狩人', 'fq_hunter', 'fq_drg_v2', 'north', 58, 33, { show: SHOWN }],
['fq_drg_v3', '竜守りの村の子どもヒナタ', 'snow_kid', 'fq_drg_v3', 'north', 52, 38, { show: SHOWN, wander: 1 }],

['fq_rmn_stall', 'ラーメンの屋台', 'mon:fq_ramen_stall', 'fq_rmn_stall', 'north', STALL_SPOT.x, STALL_SPOT.y, { show: SHOWN, fixed: true }],
['fq_rmn_host', 'ラーメン屋台のテツおやじ', 'fq_ramen_master', 'fq_rmn_host', 'north', 53, 97, { show: SHOWN }],
['fq_rmn_v1', '屋台のむすめユズ', 'fq_ramen_girl', 'fq_rmn_v1', 'north', 59, 97, { show: SHOWN }],
['fq_rmn_v2', '常連の船乗り', 'fq_sailor', 'fq_rmn_v2', 'north', 55, 100, { show: SHOWN }],
['fq_rmn_v3', '忍者ごっこの男の子', 'fq_ninja_kid', 'fq_rmn_v3', 'north', 51, 94, { show: SHOWN, wander: 1 }],
['fq_rmn_guest', 'ラーメンを食べるお客さん', 'snow_m', 'fq_rmn_guest', 'north', 58, 99, { show: after(WQ6.rmnDone) }],
];
export const WORK6_NPC_IDS = WORK6_NPCS.map((r) => r[0]);


export function attachWorkQuests6(maps) {
for (const [id, name, sprite, script, mid, dx, dy, o] of WORK6_NPCS) {
const m = maps[mid];
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
