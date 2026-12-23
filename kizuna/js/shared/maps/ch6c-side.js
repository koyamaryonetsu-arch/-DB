




import { npc } from './npc.js?v=920969a41edb';
import { PLACES } from './overworld.js?v=920969a41edb';


export const ORN = {
start: 'c6_orn_start', // トキネに たのまれた
got: (i) => `c6_orn${i}`, // i ばんめの かざりを 拾った
half: 'c6_orn_half', // 6こ そろって ごほうびを もらった
done: 'c6_orn_done', // 12こ そろって 砂時計が きれいに なった
};
export const ORN_NEED = 6;

export const ORN_SPOTS = [
{ map: 'overworld', x: 64, y: 90 }, // 今の ほしみの丘の 南
{ map: 'overworld_past', x: 30, y: 86 }, // 千年前の ホシフルの里の 北
{ map: 'toki_shrine_2f', x: 5, y: 14 }, // 時のほこら 地下2階
{ map: 'overworld_past', x: 56, y: 52 }, // 千年前の 泉の里の 南
{ map: 'toki_ruin_3f', x: 5, y: 22 }, // 今の 時のいせき 3階
{ map: 'toki_ruin_4f_past', x: 28, y: 6 }, // 千年前の 時の神殿 4階
{ map: 'hoshimichi_2f_past', x: 36, y: 22 }, // 千年前の 星めぐりの古道 2階
{ map: 'hoshimichi_5f', x: 36, y: 7 }, // 今の 星めぐりの古道 5階
{ map: 'star_tower_2f', x: 38, y: 16 }, // 今の 星の塔 2階
{ map: 'tokei_1f', x: 31, y: 22 }, // 止まった時計塔 1階
{ map: 'tokei_2f', x: 27, y: 11 }, // 止まった時計塔 2階
{ map: 'tokei_4f', x: 18, y: 14 }, // 止まった時計塔 4階
];

export const TOKINE_SPOT = { x: PLACES.shrine.x + 1, y: PLACES.shrine.y + 6 };

export function attachCh6cSide(maps) {
maps.overworld.npcs.push(npc('tokine_c6', 'トキネ', [TOKINE_SPOT.x, TOKINE_SPOT.y], 'tokine', 'c6_tokine', { show: { all: ['c6_kanata'] } }));
ORN_SPOTS.forEach((p, i) => {
maps[p.map].npcs.push(npc(`orn_${i + 1}`, '砂時計のかざり', [p.x, p.y], 'toki_orn', `c6_orn_${i + 1}`, { solid: false, show: { all: [ORN.start], not: [ORN.got(i + 1)] } }));
});
}
