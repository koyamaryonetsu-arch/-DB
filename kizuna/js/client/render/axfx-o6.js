










import { AX_O6_FINE_KIT } from './axfx-o6-kit.js?v=bcf5f347c9f8';
import { AX_O6_STAGE } from './axfx-o6-stage.js?v=bcf5f347c9f8';
import { AX_O6_NET } from './axfx-o6-net.js?v=bcf5f347c9f8';
import { AX_O6_MAGIC } from './axfx-o6-magic.js?v=bcf5f347c9f8';
import { AX_O6_DUAL } from './axfx-o6-dual.js?v=bcf5f347c9f8';

export const AX_O6 = { ...AX_O6_STAGE, ...AX_O6_NET, ...AX_O6_MAGIC, ...AX_O6_DUAL };

export const AX_O6_FINE = { ...AX_O6_FINE_KIT };
