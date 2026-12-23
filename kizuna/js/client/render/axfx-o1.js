










import { O1_FINE, capLife } from './axfx-o1-kit.js?v=fa5bfdad8296';
import { AX_O1_KEN } from './axfx-o1-ken.js?v=fa5bfdad8296';
import { AX_O1_KEN2 } from './axfx-o1-ken2.js?v=fa5bfdad8296';
import { AX_O1_WA } from './axfx-o1-wa.js?v=fa5bfdad8296';
import { AX_O1_KAGE } from './axfx-o1-kage.js?v=fa5bfdad8296';
import { AX_O1_COMBO } from './axfx-o1-combo.js?v=fa5bfdad8296';


const guard = (defs) => Object.fromEntries(Object.entries(defs).map(([anim, d]) => [anim, {
...d,
play(fx, c) {
const spread = c.n > 1 ? Math.min(300, c.stagger * (c.n - 1)) : 0;
return capLife(fx, c.len + spread + 200, () => d.play(fx, c));
},
}]));

export const AX_O1 = guard({
...AX_O1_KEN,
...AX_O1_KEN2,
...AX_O1_WA,
...AX_O1_KAGE,
...AX_O1_COMBO,
});

export const AX_O1_FINE = {
...O1_FINE,
};
