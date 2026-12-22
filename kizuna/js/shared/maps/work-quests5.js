











import { npc } from './npc.js?v=d0c8a3112ff6';
import { openSpot } from './labyrinth.js?v=d0c8a3112ff6';



export const WQ5_OPEN = 'c8_abyss';
const OPEN = WQ5_OPEN;
export const WQ5 = {

shdStart: 'fq_shd_start', shdGuard: 'fq_shd_guard', shdDone: 'fq_shd_done',

gangStart: 'fq_gang_start', gangFight: 'fq_gang_fight', gangSolved: 'fq_gang_solved', gangDone: 'fq_gang_done',

iceStart: 'fq_ice_start', iceRest: 'fq_ice_rest', iceDone: 'fq_ice_done',
};

export const SHD_VOICES = ['fq_shd_v1', 'fq_shd_v2', 'fq_shd_v3']; // かげを とられた 男の子・キャンプの 女の子・つりに 来た 漁師
export const SHD_STEPS = ['fq_shd_s1', 'fq_shd_s2', 'fq_shd_s3']; // 待つ 所・光の 剣・闇の 剣
export const GANG_VOICES = ['fq_gang_v1', 'fq_gang_v2', 'fq_gang_v3']; // しお作りの 手伝い・ハサミ団の ちびガニ・海辺の 子ども
export const GANG_STEPS = ['fq_gang_s1', 'fq_gang_s2', 'fq_gang_s3']; // 近づき方・名のり方・命令
export const ICE_VOICES = ['fq_ice_v1', 'fq_ice_v2', 'fq_ice_v3']; // 職人・親方の むすこ・むかしの 親方
export const ICE_STEPS = ['fq_ice_s1', 'fq_ice_s2', 'fq_ice_s3']; // まず 言う こと・仕事の 時間・仕事の 分け方


export const SHADE_SPOT = { x: 16, y: 62 };

export const DEN_SPOT = { x: 31, y: 9 };

export const STATUE_SPOT = { x: 9, y: 62 };

const SHOWN = { all: [OPEN] };
const until = (done) => ({ all: [OPEN], not: [done] });
const after = (done) => ({ all: [OPEN, done] });

const WORK5_NPCS = [

['fq_shd_cave', '洞窟の入り口の岩かげ', 'mon:fq_shade_rock', 'fq_shd_cave', 'sea', SHADE_SPOT.x, SHADE_SPOT.y, { show: SHOWN, fixed: true }],
['fq_shd_host', 'キャンプの先生ミサキ', 'fq_camp_teacher', 'fq_shd_host', 'sea', 13, 63, { show: SHOWN }],
['fq_shd_v1', '影をとられた男の子ソウ', 'boy', 'fq_shd_v1', 'sea', 15, 65, { show: SHOWN }],
['fq_shd_v2', 'キャンプの女の子ヒナ', 'girl', 'fq_shd_v2', 'sea', 20, 64, { show: SHOWN, wander: 1 }],
['fq_shd_v3', 'つりに来た漁師', 'fisher', 'fq_shd_v3', 'sea', 22, 62, { show: SHOWN }],

['fq_gang_den', 'ハサミ団のかくれ岩', 'mon:fq_crab_den', 'fq_gang_den', 'south', DEN_SPOT.x, DEN_SPOT.y, { show: SHOWN, fixed: true }],
['fq_gang_host', 'しお作りのムサ', 'fq_salt_maker', 'fq_gang_host', 'south', 20, 8, { show: SHOWN }],
['fq_gang_v1', 'しお作りの手伝いファティマ', 'desert_f', 'fq_gang_v1', 'south', 16, 9, { show: SHOWN }],
['fq_gang_v2', 'ハサミ団のちびガニ', 'mon:armor_crab', 'fq_gang_v2', 'south', 38, 7, { show: until(WQ5.gangSolved), wander: 1 }],
['fq_gang_v3', '海辺の子どもサミル', 'desert_kid', 'fq_gang_v3', 'south', 26, 6, { show: SHOWN, wander: 1 }],
['fq_gang_boss', 'しお作り団の団長チョッキン', 'mon:crab_star', 'fq_gang_boss', 'south', 23, 9, { show: after(WQ5.gangSolved) }],

['fq_ice_block', 'けずりかけの氷の像', 'mon:fq_ice_block', 'fq_ice_block', 'north', STATUE_SPOT.x, STATUE_SPOT.y, { show: until(WQ5.iceDone), fixed: true }],
['fq_ice_dragon', '氷の竜の像', 'mon:fq_ice_dragon', 'fq_ice_dragon', 'north', STATUE_SPOT.x, STATUE_SPOT.y, { show: after(WQ5.iceDone), fixed: true }],
['fq_ice_host', '氷の像づくりの見習いシズク', 'fq_ice_kid', 'fq_ice_host', 'north', 7, 60, { show: SHOWN }],
['fq_ice_boss', '氷の像の親方ゴウ', 'fq_ice_master', 'fq_ice_boss', 'north', 8, 64, { show: SHOWN }],
['fq_ice_v1', '職人のトマ', 'snow_m', 'fq_ice_v1', 'north', 11, 65, { show: SHOWN }],
['fq_ice_v2', '親方の息子リク', 'snow_kid', 'fq_ice_v2', 'north', 6, 62, { show: SHOWN, wander: 1 }],
['fq_ice_v3', '昔親方だったおじいさん', 'oldman', 'fq_ice_v3', 'north', 8, 57, { show: SHOWN }],
];
export const WORK5_NPC_IDS = WORK5_NPCS.map((r) => r[0]);


export function attachWorkQuests5(maps) {
for (const [id, name, sprite, script, mid, dx, dy, o] of WORK5_NPCS) {
const m = maps[mid];
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
