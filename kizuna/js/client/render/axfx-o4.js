










import { AX_O4_KIT_FINE, finish } from './axfx-o4-kit.js?v=fa5bfdad8296';
import { AX_O4_RAIL } from './axfx-o4-rail.js?v=fa5bfdad8296';
import { AX_O4_BALL } from './axfx-o4-ball.js?v=fa5bfdad8296';
import { AX_O4_TOWN } from './axfx-o4-town.js?v=fa5bfdad8296';
import { AX_O4_HVAC } from './axfx-o4-hvac.js?v=fa5bfdad8296';
import { AX_O4_DUAL } from './axfx-o4-dual.js?v=fa5bfdad8296';

export const AX_O4 = Object.fromEntries(Object.entries({
...AX_O4_RAIL,
...AX_O4_BALL,
...AX_O4_TOWN,
...AX_O4_HVAC,
...AX_O4_DUAL,
}).map(([k, d]) => [k, finish(d)]));

export const AX_O4_FINE = {
...AX_O4_KIT_FINE,
};
