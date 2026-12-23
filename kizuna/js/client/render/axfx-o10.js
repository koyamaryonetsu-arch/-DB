







import { AX_O10_SKY } from './axfx-o10-sky.js?v=bcf5f347c9f8';
import { AX_O10_STORM } from './axfx-o10-storm.js?v=bcf5f347c9f8';
import { AX_O10_FINE as FINE } from './axfx-o10-fine.js?v=bcf5f347c9f8';
import { withBalance } from './axfx-o10-kit.js?v=bcf5f347c9f8';

export const AX_O10 = withBalance({ ...AX_O10_SKY, ...AX_O10_STORM });

export const AX_O10_FINE = { ...FINE };
