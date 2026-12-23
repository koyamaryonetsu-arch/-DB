






import { AX_O8_TANTEI } from './axfx-o8-tantei.js?v=bcf5f347c9f8';
import { AX_O8_GINGA } from './axfx-o8-ginga.js?v=bcf5f347c9f8';
import { AX_O8_MADOU } from './axfx-o8-madou.js?v=bcf5f347c9f8';
import { AX_O8_KENSEI } from './axfx-o8-kensei.js?v=bcf5f347c9f8';
import { AX_O8_FINE as FINE, withBalance } from './axfx-o8-kit.js?v=bcf5f347c9f8';

export const AX_O8 = withBalance({ ...AX_O8_TANTEI, ...AX_O8_GINGA, ...AX_O8_MADOU, ...AX_O8_KENSEI });

export const AX_O8_FINE = { ...FINE };
