








import { AX_G5_FINE_KIT } from './axfx-g5-kit.js?v=9cac4326539a';
import { AX_G5_MOON, AX_G5_FINE_MOON } from './axfx-g5-moon.js?v=9cac4326539a';
import { AX_G5_ICE, AX_G5_FINE_ICE } from './axfx-g5-ice.js?v=9cac4326539a';
import { AX_G5_IDOL, AX_G5_FINE_IDOL } from './axfx-g5-idol.js?v=9cac4326539a';

export const AX_G5 = { ...AX_G5_MOON, ...AX_G5_ICE, ...AX_G5_IDOL };

export const AX_G5_FINE = { ...AX_G5_FINE_KIT, ...AX_G5_FINE_MOON, ...AX_G5_FINE_ICE, ...AX_G5_FINE_IDOL };
