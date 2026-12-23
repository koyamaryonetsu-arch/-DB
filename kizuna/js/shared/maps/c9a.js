





import { buildC9aCaves, C9A_CAVE_IDS } from './c9a-cave.js?v=fa5bfdad8296';
import { buildC9aForest, buildC9aCrater } from './c9a-forest.js?v=fa5bfdad8296';
import { attachC9aField } from './c9a-field.js?v=fa5bfdad8296';
import { C9A, C9A_MAP, C9A_MAP_IDS } from './c9a-flags.js?v=fa5bfdad8296';
import { CRATER, CRATER_POS } from './c9a-rows.js?v=fa5bfdad8296';
import { SEA_PLACES } from './ch2.js?v=fa5bfdad8296';


export const CH9A_MAPS = [...C9A_MAP_IDS];
export { C9A_CAVE_IDS };


export const RURA_CRATER9A = 'c9a_crater';
export function attachC9a(maps) {
maps[C9A_MAP.forest] = buildC9aForest(maps.overworld);
maps[C9A_MAP.crater] = buildC9aCrater();
Object.assign(maps, buildC9aCaves());
attachC9aField(maps);


const E = CRATER_POS.enter;
SEA_PLACES[RURA_CRATER9A] = { name: '流れ星の窪地', map: C9A_MAP.crater, x: E.x, y: E.y, rect: [0, 0, CRATER[0].length, CRATER.length], cast: true, need: C9A.act1 };
}
