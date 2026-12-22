



import { MAPS } from '../maps/index.js?v=a8f9a6908581';


export const CURSE_SPAWN = 2;
export const CURSE_SPAWN_MS = 350;
export const CURSE_CHASE = 7;

export const isPyramidMap = (id) => !!MAPS[id]?.pyramid;
export const noEscapeMap = (id) => !!MAPS[id]?.noEscape;
export const noSpellsMap = (id) => !!MAPS[id]?.noSpells;


export function cursedOn(mapId, players) {
return isPyramidMap(mapId) && players.some((p) => p.char?.pyrCurse);
}


export function notePyramidMove(world, s, toMap) {
if (!s?.char?.pyrCurse || isPyramidMap(toMap)) return;
delete s.char.pyrCurse;
world.send?.(s, { t: 'toast', text: '外の光を浴びると、黒いもやが消えていった…。\n（呪いが解けた！）' });
}
