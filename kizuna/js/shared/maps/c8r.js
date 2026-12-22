





import { buildC8rFloors, C8R_WING_MAPS, C8R_LAST_MAPS } from './c8r-wings.js?v=a8f9a6908581';
import { buildHall, buildCore } from './c8r-hall.js?v=a8f9a6908581';
import { attachC8rField, RIFT8R_OUT } from './c8r-field.js?v=a8f9a6908581';
import { HALL_ID, CORE_ID } from './c8r-flags.js?v=a8f9a6908581';


export const C8R_MAPS = [HALL_ID, ...C8R_WING_MAPS, ...C8R_LAST_MAPS, CORE_ID];

export function attachC8r(maps) {
Object.assign(maps, buildC8rFloors());
maps[HALL_ID] = buildHall(RIFT8R_OUT);
maps[CORE_ID] = buildCore();
attachC8rField(maps);
}
