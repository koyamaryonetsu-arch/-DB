







import { AX_O2_FIST } from './axfx-o2-fist.js?v=a8f9a6908581';
import { AX_O2_BEAST } from './axfx-o2-beast.js?v=a8f9a6908581';
import { AX_O2_DARK } from './axfx-o2-dark.js?v=a8f9a6908581';
import { AX_O2_DUAL } from './axfx-o2-dual.js?v=a8f9a6908581';
import { AX_O2_FINE as FINE } from './axfx-o2-fine.js?v=a8f9a6908581';
import { withBalance } from './axfx-o2-kit.js?v=a8f9a6908581';

export const AX_O2 = withBalance({ ...AX_O2_FIST, ...AX_O2_BEAST, ...AX_O2_DARK, ...AX_O2_DUAL });

export const AX_O2_FINE = { ...FINE };
