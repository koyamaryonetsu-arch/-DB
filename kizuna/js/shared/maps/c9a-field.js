






import { T } from '../tiles.js?v=bcf5f347c9f8';
import { npc } from './npc.js?v=bcf5f347c9f8';
import { PLACES } from './overworld.js?v=bcf5f347c9f8';
import { C9A, C9A_MAP, C9A_PREP, C9A_LAMPS, C9A_FLOWERS, C9A_KIDS, C9A_ROPE, C9A_TRACKS } from './c9a-flags.js?v=bcf5f347c9f8';
import { STAIRS9A, WELL9A, caveEntry } from './c9a-cave.js?v=bcf5f347c9f8';
import { SIGNPOST9A, FOREST_POS9A } from './c9a-forest.js?v=bcf5f347c9f8';


export const LAMPS9A = [{ x: 15, y: 97 }, { x: 40, y: 97 }, { x: 40, y: 111 }, { x: 15, y: 111 }];

export const FLOWERS9A = [{ x: 58, y: 81 }, { x: 61, y: 80 }, { x: 64, y: 81 }];

export const KIDS9A = [
{ x: 22, y: 100, sprite: 'boy', name: '村の子どもテト' },
{ x: 34, y: 102, sprite: 'girl', name: '村の子どもモモ' },
{ x: 26, y: 105, sprite: 'c9a_kid', name: '村の子どもラン' },
];

export const VILLAGE9A = PLACES.village;

export function attachC9aField(maps) {
const s = maps.overworld;
const at = (p) => s.tiles[p.y * s.w + p.x];

const V = VILLAGE9A;

const bgm0 = s.bgmAt;
const usual = (x, y, night, has) => {
if (bgm0) return bgm0(x, y, night, has);
const name = s.areaName?.(x, y);
for (const p of Object.values(PLACES)) if (p.name === name) return p.bgm;
return name === 'ささやきの森' ? 'forest' : s.bgm || 'field';
};
s.bgmAt = (x, y, night, has) => (x >= V.x && y >= V.y && x < V.x + V.w && y < V.y + V.h && has?.(C9A.festival) && !has?.(C9A.starfall)
? C9A_TRACKS.festival : usual(x, y, night, has));
s.triggers.push({ id: 'c9a_morning', x: V.x, y: V.y, w: V.w, h: V.h, script: 'c9a_morning', show: { all: ['c8_solitus'], not: [C9A.festival] } });

LAMPS9A.forEach((p, i) => {
const f = C9A_LAMPS[i];
s.gates.push({ x: p.x, y: p.y, closed: at(p), open: T.C9A_LANTERN_ON, levels: [[C9A_PREP.lamp, T.C9A_LANTERN_ON], [f, T.C9A_LANTERN_ON], [C9A.festival, T.C9A_LANTERN]] });
s.actions.push({ x: p.x, y: p.y, script: `c9a_lamp${i + 1}`, show: { all: [C9A.festival] } });
});

FLOWERS9A.forEach((p, i) => {
s.npcs.push(npc(`c9a_flower${i + 1}`, '星の花', [p.x, p.y], 'flower', `c9a_flower${i + 1}`, { show: { all: [C9A.festival], not: [C9A_FLOWERS[i], C9A_PREP.flower] }, solid: false }));
});

KIDS9A.forEach((p, i) => {
s.npcs.push(npc(`c9a_kid${i + 1}`, p.name, [p.x, p.y], p.sprite, `c9a_kid${i + 1}`, { show: { all: [C9A.festival], not: [C9A.starfall] }, dir: 'down' }));
});

const S = STAIRS9A;
const e1 = caveEntry(1);
s.gates.push({ x: S.x, y: S.y, closed: at(S), open: T.STAIRS_DOWN, flag: C9A.stairs });
s.warps.push({ x: S.x, y: S.y, to: { map: 'c9a_b1', x: e1.x, y: e1.y, dir: 'down' }, show: { all: [C9A.stairs] } });
(s.links = s.links || []).push({ x: S.x, y: S.y, to: 'c9a_b1' });

s.actions.push({ x: WELL9A.x, y: WELL9A.y, script: 'c9a_well', show: { all: [C9A_ROPE] } });

const G = SIGNPOST9A;
s.npcs.push(npc('c9a_signpost', '光る道しるべ', [G.x, G.y], 'c9a_signpost', 'c9a_signpost', { show: { all: [C9A.starfall] }, solid: false }));

(s.links = s.links || []).push({ x: G.x, y: G.y, to: C9A_MAP.forest, show: { all: [C9A.starfall] }, land: { x: FOREST_POS9A.arrive.x, y: FOREST_POS9A.arrive.y } });
s.gateAt = new Map((s.gates || []).map((g) => [g.y * s.w + g.x, g]));
}
