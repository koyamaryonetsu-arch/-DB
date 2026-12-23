



import { npc } from './npc.js?v=920969a41edb';
import { PLACES } from './overworld.js?v=920969a41edb';
import { ORB_PLACES, orbChestId, HOKORA } from '../data/gacha-r88.js?v=920969a41edb';

import { DB_PLACES, dbChestId, dbChestScript, SHENRON } from '../data/shenron-r88.js?v=920969a41edb';

import { GRAIL_ALTAR } from '../data/items-r88-sailormoon.js?v=920969a41edb';

import { FIFTH_ALTAR } from '../data/items-r88-frozen.js?v=920969a41edb';

const TW = (x, y) => [PLACES.town.x + x, PLACES.town.y + y];

export const GACHA_SPOTS = [
{ map: 'overworld', machine: TW(32, 5), keeper: TW(33, 5), name: 'ガチャガチャ屋のポン', sprite: 'merchant', town: 'ルミナの町' },
{ map: 'south', machine: [52, 93], keeper: [53, 93], name: 'ガチャガチャ屋のピン', sprite: 'desert_merchant', town: '王都サファラ' },
];

export function attachGachaR88(maps) {
GACHA_SPOTS.forEach((g, i) => {
const m = maps[g.map];
if (!m) return;
m.npcs.push(npc(`r88_gacha_${i}`, 'ガチャガチャ', g.machine, 'r88_gacha', 'r88_gacha', { dir: 'down' }));
m.npcs.push(npc(`r88_gacha_keeper_${i}`, g.name, g.keeper, g.sprite, 'r88_gacha_keeper', { dir: 'down' }));
});
for (const p of ORB_PLACES) {
const m = maps[p.map];
if (m) m.chests.push({ id: orbChestId(p), x: p.x, y: p.y, item: p.item });
}
const top = maps[HOKORA.map];
if (top) top.npcs.push(npc('r88_hokora', '竜神のほこら', [HOKORA.x, HOKORA.y], 'r88_hokora', 'r88_hokora', { dir: 'down' }));
attachShenron(maps); // G9班: ドラゴンボールの 宝箱・神龍の さいだん
attachGrail(maps); // G12班: 聖はいの 水しょうの台
attachFifth(maps); // G14班: 第5のせいれいのドレスの 氷の石の台
return maps;
}


function attachShenron(maps) {
for (const p of DB_PLACES) {
const m = maps[p.map];
if (m) m.chests.push({ id: dbChestId(p), x: p.x, y: p.y, item: p.item, script: dbChestScript(p) });
}
const ow = maps[SHENRON.map];
if (ow) ow.npcs.push(npc('r88_shenron_altar', 'シェンロンのさいだん', [SHENRON.x, SHENRON.y], 'r88_shenron_altar', 'r88_shenron', { dir: 'down' }));
}


function attachGrail(maps) {
const m = maps[GRAIL_ALTAR.map];
if (m) m.npcs.push(npc('r88_grail_altar', '水晶の台', [GRAIL_ALTAR.x, GRAIL_ALTAR.y], 'r88_grail_altar', 'r88_grail', { dir: 'down' }));
}


function attachFifth(maps) {
const m = maps[FIFTH_ALTAR.map];
if (m) m.npcs.push(npc('r88_fifth_altar', '氷の石の台', [FIFTH_ALTAR.x, FIFTH_ALTAR.y], 'r88_fifth_altar', 'r88_fifth', { dir: 'down' }));
}
