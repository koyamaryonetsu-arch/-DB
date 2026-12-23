












import { buildC8aPalaceMaps, C8A_MAPS } from './c8a-palace.js?v=bcf5f347c9f8';
import { attachC8aField } from './c8a-field.js?v=bcf5f347c9f8';
import { buildC8bTempleMaps, C8B_MAPS } from './c8b-temple.js?v=bcf5f347c9f8';
import { attachC8bSea } from './c8b-sea.js?v=bcf5f347c9f8';
import { buildC8cFortMaps, C8C_MAPS } from './c8c-fort.js?v=bcf5f347c9f8';
import { attachC8cField } from './c8c-field.js?v=bcf5f347c9f8';

import { attachC8r, C8R_MAPS } from './c8r.js?v=bcf5f347c9f8';


export const CH8A_MAPS = [...C8A_MAPS];

export const CH8B_MAPS = [...C8B_MAPS];

export const CH8C_MAPS = [...C8C_MAPS];

export const CH8R_MAPS = [...C8R_MAPS];

export function attachCh8(maps) {

Object.assign(maps, buildC8aPalaceMaps());
attachC8aField(maps);

Object.assign(maps, buildC8bTempleMaps());
attachC8bSea(maps);

Object.assign(maps, buildC8cFortMaps());
attachC8cField(maps);

attachC8r(maps);
}
