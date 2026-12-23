






import { AX_O8_TANTEI } from './axfx-o8-tantei.js?v=920969a41edb';
import { AX_O8_GINGA } from './axfx-o8-ginga.js?v=920969a41edb';
import { AX_O8_MADOU } from './axfx-o8-madou.js?v=920969a41edb';
import { AX_O8_KENSEI } from './axfx-o8-kensei.js?v=920969a41edb';
import { AX_O8_FINE as FINE, withBalance } from './axfx-o8-kit.js?v=920969a41edb';

export const AX_O8 = withBalance({ ...AX_O8_TANTEI, ...AX_O8_GINGA, ...AX_O8_MADOU, ...AX_O8_KENSEI });

export const AX_O8_FINE = { ...FINE };
