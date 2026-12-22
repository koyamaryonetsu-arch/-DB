










import { finish } from './axfx-o4-kit.js?v=d0c8a3112ff6';
import { AX_O9_KIT_FINE } from './axfx-o9-kit.js?v=d0c8a3112ff6';
import { AX_O9_OKAN } from './axfx-o9-okan.js?v=d0c8a3112ff6';
import { AX_O9_CHAOS } from './axfx-o9-chaos.js?v=d0c8a3112ff6';
import { AX_O9_STADIUM } from './axfx-o9-stadium.js?v=d0c8a3112ff6';
import { AX_O9_WEATHER } from './axfx-o9-weather.js?v=d0c8a3112ff6';

export const AX_O9 = Object.fromEntries(Object.entries({
...AX_O9_OKAN,
...AX_O9_CHAOS,
...AX_O9_STADIUM,
...AX_O9_WEATHER,
}).map(([k, d]) => [k, finish(d)]));

export const AX_O9_FINE = {
...AX_O9_KIT_FINE,
};
