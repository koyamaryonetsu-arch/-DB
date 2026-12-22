



import { Painter } from './pixel.js?v=d0c8a3112ff6';

export const C13D_NPC_LOOKS = {};


function paintShadow(dir, f) {
const p = new Painter(36, 44);
const k = f % 2;
const D = '#1a1024', M = '#2e1c40', L = '#4a2e66';
p.ellipse(18, 42, 13, 1.6, '#08060a');

for (let x = 6; x <= 29; x++) {
const h = 34 + ((x + k * 2) % 4 === 0 ? 5 : (x + k) % 3 === 0 ? 3 : 1);
p.vline(x, 18, h, x % 3 === 0 ? M : D);
}

p.ellipse(18, 20, 11, 13, D);
p.ellipse(18, 18, 9, 10, M);
p.ellipse(16, 14, 4, 4, L);

for (let i = 0; i < 7; i++) {
p.set(6 - i + (k ? 0 : 1), 22 - Math.round(i * 0.6), D); p.set(6 - i + (k ? 0 : 1), 23 - Math.round(i * 0.6), M);
p.set(29 + i - (k ? 0 : 1), 22 - Math.round(i * 0.6) + k, D); p.set(29 + i - (k ? 0 : 1), 23 - Math.round(i * 0.6) + k, M);
}
for (const [x, y] of [[0, 17], [1, 16], [35, 17], [34, 16]]) p.set(x, y + k, D); // ゆび
if (dir === 'up') {
p.ellipse(18, 16, 6, 5, D);
} else {

p.ellipse(14, 16, 2, 1.4, '#ffd860'); p.ellipse(22, 16, 2, 1.4, '#ffd860'); // B班の 戦いの え と 同じ 金色の 目
p.set(14, 16, '#ffffff'); p.set(22, 16, '#ffffff');
p.hline(15, 21, 22, '#0a0610'); p.set(16, 23, '#0a0610'); p.set(20, 23, '#0a0610');
}

if (k) for (const [x, y, c] of [[9, 8, '#4a9ae0'], [27, 8, '#e0a83a'], [8, 30, '#f8e070'], [28, 30, '#6ad8b8']]) p.set(x, y, c);
return { p, oc: '#06040a' };
}

export function paintC13dSpecial(kind, dir, f) {
switch (kind) {
case 'c13d_shadow': return paintShadow(dir, f);
default: return null;
}
}
export const C13D_SPECIALS = ['c13d_shadow'];
