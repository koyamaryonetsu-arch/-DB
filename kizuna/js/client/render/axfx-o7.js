





import { AX_O7_PIRATE } from './axfx-o7-pirate.js?v=d0c8a3112ff6';
import { AX_O7_HERO } from './axfx-o7-hero.js?v=d0c8a3112ff6';
import { AX_O7_HOKAGE } from './axfx-o7-hokage.js?v=d0c8a3112ff6';
import { AX_O7_AI } from './axfx-o7-ai.js?v=d0c8a3112ff6';
import { AX_O7_FINE as FINE, withBalance } from './axfx-o7-kit.js?v=d0c8a3112ff6';

export const AX_O7 = withBalance({ ...AX_O7_PIRATE, ...AX_O7_HERO, ...AX_O7_HOKAGE, ...AX_O7_AI });

export const AX_O7_FINE = { ...FINE };
