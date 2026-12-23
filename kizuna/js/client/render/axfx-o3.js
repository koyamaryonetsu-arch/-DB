







import { AX_O3_FINE as FINE, withBalance } from './axfx-o3-lib.js?v=9cac4326539a';
import { AX_O3_KAISHA } from './axfx-o3-kaisha.js?v=9cac4326539a';
import { AX_O3_JOUSHI } from './axfx-o3-joushi.js?v=9cac4326539a';
import { AX_O3_SHACHOU } from './axfx-o3-shachou.js?v=9cac4326539a';

export const AX_O3 = withBalance({ ...AX_O3_KAISHA, ...AX_O3_JOUSHI, ...AX_O3_SHACHOU });

export const AX_O3_FINE = { ...FINE };
