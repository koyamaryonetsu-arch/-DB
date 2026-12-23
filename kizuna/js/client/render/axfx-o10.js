







import { AX_O10_SKY } from './axfx-o10-sky.js?v=9cac4326539a';
import { AX_O10_STORM } from './axfx-o10-storm.js?v=9cac4326539a';
import { AX_O10_FINE as FINE } from './axfx-o10-fine.js?v=9cac4326539a';
import { withBalance } from './axfx-o10-kit.js?v=9cac4326539a';

export const AX_O10 = withBalance({ ...AX_O10_SKY, ...AX_O10_STORM });

export const AX_O10_FINE = { ...FINE };
