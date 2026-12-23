



import { Painter } from './pixel.js?v=9cac4326539a';

export const C13A_NPC_LOOKS = {
c13a_king: { hair: 5, hairStyle: 'short', skin: 1, outfit: 'robe', robeMain: '#d8782a', robeTrim: '#f2c14e', beard: true, hat: 'crown' },
c13a_host: { hair: '#e89a2a', hairStyle: 'short', skin: 0, outfit: 'vest', cloth: '#e84a3a', hat: 'cap', hatColor: '#f0c040' },
};

const GR = { d: '#2a5a1a', b: '#4a8a2a', l: '#7ab84a', hl: '#a8e07a', eye: '#f0e040', pupil: '#1a1a0a', nose: '#3a6a1a' };

function paintGreen(f) {
const p = new Painter(36, 40);
const k = f % 2;
p.ellipse(18, 38, 13, 1.6, '#0a0e06');

p.rect(10, 31, 5, 6, GR.b); p.rect(21, 31, 5, 6, GR.b); p.hline(7, 15, 36, GR.d); p.hline(21, 29, 36, GR.d); p.set(7, 35, GR.d); p.set(29, 35, GR.d);

p.ellipse(18, 24 - k, 9, 9, GR.b); p.ellipse(18, 23 - k, 7, 7, GR.l);
for (const [x, y] of [[10, 20], [26, 21], [12, 29], [24, 29], [9, 25], [27, 26]]) p.set(x, y - k, GR.d);

p.rect(5, 19 - k, 4, 9, GR.b); p.rect(27, 19 - k, 4, 9, GR.b);
p.set(4, 28 - k, GR.d); p.set(6, 29 - k, GR.d); p.set(29, 29 - k, GR.d); p.set(31, 28 - k, GR.d);

p.ellipse(32, 14 - k, 4, 5, '#c89a5a'); p.hline(30, 34, 10 - k, '#8a6a3a'); p.set(31, 12 - k, '#e84a3a'); p.set(33, 15 - k, '#f0c040');

p.ellipse(18, 10 - k, 9, 8, GR.b); p.ellipse(18, 9 - k, 7, 6, GR.l);
p.rect(7, 4 - k, 3, 4, GR.b); p.rect(26, 4 - k, 3, 4, GR.b); p.set(8, 3 - k, GR.hl); p.set(27, 3 - k, GR.hl);
p.ellipse(14, 8 - k, 2.4, 1.6, GR.eye); p.ellipse(22, 8 - k, 2.4, 1.6, GR.eye);
p.set(14, 8 - k, GR.pupil); p.set(22, 8 - k, GR.pupil);
p.hline(12, 16, 6 - k, GR.d); p.hline(20, 24, 6 - k, GR.d); // まゆ
p.set(18, 10 - k, GR.nose);
p.hline(13, 23, 13 - k, '#6a1a1a'); p.set(12, 12 - k, '#6a1a1a'); p.set(24, 12 - k, '#6a1a1a'); p.hline(15, 21, 14 - k, '#f4f4e0');

p.rect(13, 0, 9, 3, '#d83a3a'); p.hline(12, 23, 3, '#f4f4f4'); p.set(22, 0, '#f4f4f4');
return { p, oc: '#0a1a06' };
}

function paintImps(f) {
const p = new Painter(44, 26);
const k = f % 2;
const imp = (x, body, food, bob) => {
const y = 6 + bob;
p.ellipse(x, 24, 5, 1, '#0a0806');
p.rect(x - 3, y + 12, 2, 5, body); p.rect(x + 1, y + 12, 2, 5, body);
p.ellipse(x, y + 9, 5, 5, body); p.ellipse(x, y + 3, 5, 4.5, body);
p.set(x - 3, y - 2, '#f4e8c0'); p.set(x + 3, y - 2, '#f4e8c0'); // つの
p.ellipse(x - 2, y + 2, 1.3, 1.3, '#ffffff'); p.ellipse(x + 2, y + 2, 1.3, 1.3, '#ffffff');
p.set(x - 2, y + 2, '#1a1a1a'); p.set(x + 2, y + 2, '#1a1a1a');
p.hline(x - 2, x + 2, y + 5, '#5a1a1a');
p.ellipse(x + 1, y + 9, 3, 2.4, food); // かかえた 食べ物
};
imp(8, '#a84ad8', '#e8b860', k); // パック（むらさき・パン）
imp(22, '#3a9ad8', '#e84a3a', 1 - k); // モグ（青・りんご）
imp(36, '#e87a3a', '#8a5ad8', k); // ペロ（だいだい・ぶどう）
return { p, oc: '#140a06' };
}

export function paintC13aSpecial(kind, dir, f) {
switch (kind) {
case 'c13a_grincho': return paintGreen(f);
case 'c13a_imps': return paintImps(f);
default: return null;
}
}
export const C13A_SPECIALS = ['c13a_grincho', 'c13a_imps'];
