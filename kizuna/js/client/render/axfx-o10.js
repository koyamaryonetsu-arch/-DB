







import { AX_O10_SKY } from './axfx-o10-sky.js?v=fa5bfdad8296';
import { AX_O10_STORM } from './axfx-o10-storm.js?v=fa5bfdad8296';
import { AX_O10_FINE as FINE } from './axfx-o10-fine.js?v=fa5bfdad8296';
import { withBalance } from './axfx-o10-kit.js?v=fa5bfdad8296';

export const AX_O10 = withBalance({ ...AX_O10_SKY, ...AX_O10_STORM });

export const AX_O10_FINE = { ...FINE };
