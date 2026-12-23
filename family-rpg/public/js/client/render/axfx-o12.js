// 第137回 G（o12）: 伝説の職業（22）の いちばん 強い 技の え。render/axfx.js が useAxGroup('o12', …) で とうろく する
// ・時間と 技の つなぎは shared/data/ax-time-o12.js、道具箱は axfx-o12-kit.js、音は client/sfx-ax-o12.js
import { finish } from './axfx-o4-kit.js';
import { AX_O12_KIT_FINE, guarded } from './axfx-o12-kit.js';
import { AX_O12_A } from './axfx-o12-a.js';
import { AX_O12_B } from './axfx-o12-b.js';
import { AX_O12_C } from './axfx-o12-c.js';
import { AX_O12_D } from './axfx-o12-d.js';
import { AX_O12_E } from './axfx-o12-e.js';
import { AX_O12_F } from './axfx-o12-f.js';

// calm: true の 技（構えだけで 敵に 当たらない）は、命中の 火花を 足さない
export const AX_O12 = Object.fromEntries(Object.entries({ ...AX_O12_A, ...AX_O12_B, ...AX_O12_C, ...AX_O12_D, ...AX_O12_E, ...AX_O12_F }).map(([k, d]) => { const g = { ...d, play: (fx, c) => guarded(fx, c, d.play) }; return [k, d.calm ? g : finish(g)]; }));
export const AX_O12_FINE = { ...AX_O12_KIT_FINE };
