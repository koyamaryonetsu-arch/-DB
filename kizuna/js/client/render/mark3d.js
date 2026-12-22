









import { T } from '../../shared/tiles.js?v=a8f9a6908581';
import { Painter } from './pixel.js?v=a8f9a6908581';


export const TOUCH_LOOK = {
move: { solid: true }, // 階段・くさり・縄ばしご
chest: { solid: false }, // 宝箱（立てた 絵）
door: { solid: false }, // とびら（かべ・立てた 絵）
gimmick: { solid: false }, // しかけ（立てた 絵）
};


const CHAIN_LINE = '#1b1330';

export const CHAIN_GHOST = '#bfefff';
export const CHAIN_STRETCH = 0.8;



export const CUT_H = [0.3, 0.85];
export function stairCuts(w, h, idAt, blockH) {
const cuts = new Map();
for (let y = 0; y < h; y++) {
for (let x = 0; x < w; x++) {
const id = idAt(x, y);
if (id !== T.STAIRS_UP && id !== T.STAIRS_DOWN) continue;
for (let k = 1; k <= CUT_H.length; k++) {
const yy = y + k;
if (yy >= h) break;
const bh = blockH(x, yy);
if (bh === null || bh === undefined) break; // かべで ない（ゆか・水）なら その 先は 見える
const lim = CUT_H[k - 1];
if (bh > lim) {
const key = yy * w + x;
cuts.set(key, Math.min(cuts.get(key) ?? Infinity, lim));
}
}
}
}
return cuts;
}


export function hiddenBehind(topAt, base = 0) {
for (let k = 1; k <= 3; k++) {
const hh = topAt(k);
if (hh !== null && hh !== undefined && hh - base > 1.43 * (k - 0.5)) return true;
}
return false;
}


let chainC = null;
export function chainCanvas3d() {
if (chainC) return chainC;
const W = 14, H = 46;
const p = new Painter(W, H);
const D = '#55607a', B = '#b4bdd2', L = '#eef2fa', HL = '#ffffff';
for (let y = 0, i = 0; y < H - 5; y += 4, i++) {
if (i % 2) {

p.ellipse(7, y + 2, 3.6, 2.2, B);
p.ellipse(7, y + 2, 1.6, 0.8, D);
p.set(5, y + 1, L); p.set(6, y + 1, L);
} else {

p.rect(6, y, 3, 5, B);
p.vline(6, y, y + 4, L);
p.vline(8, y + 1, y + 3, D);
}
if (i % 4 === 1) p.set(5, y + 1, HL);
}
p.ellipse(7, H - 3, 6, 2.2, '#3a5a2a');
p.ellipse(7, H - 3, 4, 1.4, '#5a8a3a');
p.rect(6, H - 6, 3, 3, B);
p.outline(CHAIN_LINE);
chainC = p.toCanvas();
return chainC;
}
