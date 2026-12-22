









import { G1_FINE } from './axfx-g1-lib.js?v=d0c8a3112ff6';
import { AX_G1_DBZ, G1_DBZ_FINE } from './axfx-g1-dbz.js?v=d0c8a3112ff6';
import { AX_G1_DORA, G1_DORA_FINE } from './axfx-g1-dora.js?v=d0c8a3112ff6';

function guard(def) {
const play = def.play;
return {
...def,
play(fx, c) {
const n0 = fx.parts.length;
play(fx, c);
const cap = c.len + (c.n > 1 ? c.stagger * (c.n - 1) : 0) + 40;
for (let i = n0; i < fx.parts.length; i++) {
const p = fx.parts[i];
const d = p.delay > 0 ? p.delay : 0;
if (d + p.life > cap) p.life = Math.max(16, cap - d);
}
},
};
}

export const AX_G1 = Object.fromEntries(Object.entries({ ...AX_G1_DBZ, ...AX_G1_DORA }).map(([k, d]) => [k, guard(d)]));

export const AX_G1_FINE = { ...G1_FINE, ...G1_DBZ_FINE, ...G1_DORA_FINE };
