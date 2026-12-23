








import { attachPast, PAST_MAPS, PAST_POS, PAST_ID } from './past.js?v=fa5bfdad8296';
import { buildShrineMaps, SHRINE_MAPS } from './toki-shrine.js?v=fa5bfdad8296';
import { buildRuinMaps, RUIN_MAPS } from './toki-ruin.js?v=fa5bfdad8296';
import { buildHoshimichiMaps, HM_MAPS, attachShaPast, attachShaNow } from './hoshimichi.js?v=fa5bfdad8296';
import { attachCh6Side } from './ch6-side.js?v=fa5bfdad8296';
import { buildTokeiMaps, TK_MAPS, attachTokeiPast, attachTokeiNow } from './tokei.js?v=fa5bfdad8296';
import { attachCh6cSide } from './ch6c-side.js?v=fa5bfdad8296';
import { buildTokeiHighMaps, TH_MAPS, attachTokeiHigh } from './tokei-high.js?v=fa5bfdad8296';

import { attachCh7 } from './c7.js?v=fa5bfdad8296';

import { attachCh8 } from './c8.js?v=fa5bfdad8296';


export const CH6_MAPS = [...PAST_MAPS, ...SHRINE_MAPS, ...RUIN_MAPS];

export const CH6B_MAPS = [...HM_MAPS];

export const CH6C_MAPS = [...TK_MAPS];

export const CH6D_MAPS = [...TH_MAPS];

export function attachCh6(maps) {
attachPast(maps);
Object.assign(maps, buildShrineMaps(PAST_POS.shrineOut));
Object.assign(maps, buildRuinMaps());

attachShaPast(maps[PAST_ID]);
attachShaNow(maps.overworld);
Object.assign(maps, buildHoshimichiMaps());
attachCh6Side(maps);

Object.assign(maps, buildTokeiMaps());
attachTokeiPast(maps[PAST_ID]);
attachTokeiNow(maps);
attachCh6cSide(maps);

Object.assign(maps, buildTokeiHighMaps());
attachTokeiHigh(maps);

attachCh7(maps);

attachCh8(maps);
}
