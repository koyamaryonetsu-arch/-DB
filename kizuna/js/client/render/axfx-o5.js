







import { AX_O5_SCHOOL } from './axfx-o5-school.js?v=d0c8a3112ff6';
import { AX_O5_COOK } from './axfx-o5-cook.js?v=d0c8a3112ff6';
import { AX_O5_HOME } from './axfx-o5-home.js?v=d0c8a3112ff6';
import { AX_O5_FINE as FINE } from './axfx-o5-fine.js?v=d0c8a3112ff6';
import { withBalance } from './axfx-o5-kit.js?v=d0c8a3112ff6';

export const AX_O5 = withBalance({ ...AX_O5_SCHOOL, ...AX_O5_COOK, ...AX_O5_HOME });

export const AX_O5_FINE = { ...FINE };
