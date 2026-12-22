







import { AX_O5_SCHOOL } from './axfx-o5-school.js?v=a8f9a6908581';
import { AX_O5_COOK } from './axfx-o5-cook.js?v=a8f9a6908581';
import { AX_O5_HOME } from './axfx-o5-home.js?v=a8f9a6908581';
import { AX_O5_FINE as FINE } from './axfx-o5-fine.js?v=a8f9a6908581';
import { withBalance } from './axfx-o5-kit.js?v=a8f9a6908581';

export const AX_O5 = withBalance({ ...AX_O5_SCHOOL, ...AX_O5_COOK, ...AX_O5_HOME });

export const AX_O5_FINE = { ...FINE };
