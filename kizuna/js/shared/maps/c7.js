



import { attachC7Field, C7_FIELD_MAPS } from './c7-field.js?v=d0c8a3112ff6';
import { buildC7TempleMaps, C7T_MAPS } from './c7-temple.js?v=d0c8a3112ff6';

import { attachC7sSea, C7S_SEA_MAPS } from './c7s-sea.js?v=d0c8a3112ff6';
import { buildC7sLightMaps, C7SL_MAPS } from './c7s-light.js?v=d0c8a3112ff6';

import { attachC7iSnow, C7I_SNOW_MAPS } from './c7i-snow.js?v=d0c8a3112ff6';
import { buildC7iCastleMaps, C7IC_MAPS } from './c7i-castle.js?v=d0c8a3112ff6';
import { attachC8dSide } from './c8d-side.js?v=d0c8a3112ff6';
import { attachC8bdSide } from './c8bd-side.js?v=d0c8a3112ff6';
import { attachC8cdSide } from './c8cd-side.js?v=d0c8a3112ff6';
import { attachC8rdSide } from './c8rd-side.js?v=d0c8a3112ff6';
import { attachC9adSide } from './c9ad-side.js?v=d0c8a3112ff6';


export const CH7_MAPS = [...C7_FIELD_MAPS, ...C7T_MAPS];

export const CH7S_MAPS = [...C7S_SEA_MAPS, ...C7SL_MAPS];

export const CH7I_MAPS = [...C7I_SNOW_MAPS, ...C7IC_MAPS];

export function attachCh7(maps) {
Object.assign(maps, buildC7TempleMaps());
attachC7Field(maps);

Object.assign(maps, buildC7sLightMaps());
attachC7sSea(maps);

Object.assign(maps, buildC7iCastleMaps());
attachC7iSnow(maps);

attachC8dSide(maps);

attachC8bdSide(maps);

attachC8cdSide(maps);

attachC8rdSide(maps);

attachC9adSide(maps);
}
