// 前からの たのまれごとの「受けて いる とちゅう」の 印（c18d-side.mjs の before が、この 幕の 一言と 一緒に 立てる）
import { C8RD_OPEN, LAST9, LAST9_KIDS } from '../public/js/shared/maps/c8rd-side.js';
export const FLAGS_BEFORE = { c8rd_last_host: [[], [C8RD_OPEN], [C8RD_OPEN, LAST9.start], [C8RD_OPEN, LAST9.start, ...LAST9_KIDS], [C8RD_OPEN, LAST9.start, ...LAST9_KIDS, LAST9.done]] };
