







import { G3_FINE, capLife } from './axfx-g3-kit.js?v=9507974a6014';
import { AX_G3_KIMETSU } from './axfx-g3-kimetsu.js?v=9507974a6014';
import { AX_G3_RUROUNI } from './axfx-g3-rurouni.js?v=9507974a6014';
import { AX_G3_SHOGUN } from './axfx-g3-shogun.js?v=9507974a6014';


const guard = (defs) => Object.fromEntries(Object.entries(defs).map(([anim, d]) => [anim, {
...d,
play(fx, c) {
const spread = c.n > 1 ? Math.min(300, c.stagger * (c.n - 1)) : 0;
return capLife(fx, c.len + spread + 200, () => d.play(fx, c));
},
}]));

export const AX_G3 = guard({
...AX_G3_KIMETSU,
...AX_G3_RUROUNI,
...AX_G3_SHOGUN,
});

export const AX_G3_FINE = {
...G3_FINE,
};
