





const LAKE = ['#2a6ab0', '#9ad0ff', '#ffffff'];
const DUSK = ['#c87a3a', '#ffd8a0', '#fff8e8'];
const STONE = ['#4a4a56', '#9a9aa8', '#e8e8f0'];
const LAMP = ['#a8802a', '#fff0a0', '#ffffff'];
const FLAME = ['#c83a1a', '#ff9a40', '#fff0a0'];
const BOLT = ['#6a5aa8', '#c8b8ff', '#ffffff'];
const SHADE = ['#1a1026', '#4a2a62', '#a88ac8'];
const GOLD = ['#a8802a', '#ffd860', '#fffbe0'];

const TOOL = { bread: ['#8a5a2a', '#e0a860', '#fff0c8'], lamp: LAMP, mill: ['#8a6a4a', '#f4ecdc', '#ffffff'], flask: LAKE };

const SEAL = { water: LAKE, harvest: ['#7ab048', '#e0b040', '#fff0a0'], light: LAMP, wind: ['#2a8a5a', '#4ac08a', '#c0f8d8'] };

function hitEach(fx, targets, cols, opts = {}) {
for (const [i, t] of targets.entries()) {
const d = (opts.delay || 0) + i * (opts.step ?? 50);
fx.burst(t.x, t.y - 6, cols, opts.n || 10, opts.spread || 40, { delay: d });
fx.impact(t.x, t.y, { r: opts.r || 16, color: cols[1], delay: d });
}
if (opts.stop) fx.hitStop(opts.stop, opts.delay || 0, 1.6);
}
function swirlAll(fx, targets, cols, tint) {
fx.tintAt(tint, 900);
for (const [i, t] of targets.entries()) {
fx.swirl(t.x, t.y - 6, cols, { n: 12, rad: 16, h: 14, life: 760, size: 3, delay: i * 60 });
fx.burst(t.x, t.y - 4, cols, 10, 34, { delay: 260 + i * 60 });
}
}
function ringsAll(fx, targets, color, tint) {
fx.tintAt(tint, 900);
for (const [i, t] of targets.entries()) for (let k = 0; k < 2; k++) fx.shock(t.x, t.y - 8, { r0: 4, r1: 22 + k * 8, color, w: 1, delay: i * 60 + k * 120, life: 600 });
}
function slashEach(fx, targets, color, cols, n = 1) {
for (const t of targets) {
for (let k = 0; k < n; k++) fx.slash(t.x + (k - (n - 1) / 2) * 4, t.y - 6, color, 2);
fx.impact(t.x, t.y, { r: 14, color: cols[1], delay: 60 });
}
}

export function playC13dFx(fx, anim, targets, element, opts = {}, W = 256, H = 144) {
const first = targets[0];
const mid = { x: W / 2, y: H * 0.4 };

const m = /^(c13p_tool|c13p_use|c13h_steal)_(\w+)$/.exec(anim || '');
if (m) {
anim = m[1];
opts = { ...opts, item: m[2], seal: m[2] };
}
switch (anim) {

case 'c13q_dive': for (const t of targets) fx.proj(t.x, t.y - 8, LAKE, { size: 3, travel: 160, from: { x: t.x + 20, y: 0 } }); hitEach(fx, targets, LAKE, { r: 18, stop: 110, delay: 160 }); return true;
case 'c13q_call': ringsAll(fx, targets, '#e8f0ff', 'rgba(200,220,255,0.25)'); return true;
case 'c13q_sting': hitEach(fx, targets, LAKE, { r: 18, stop: 100 }); return true;
case 'c13q_glow': fx.flashAt(0, 'rgba(200,240,255,0.35)', 260); swirlAll(fx, targets, LAKE, 'rgba(180,230,255,0.25)'); return true;
case 'c13q_coil': for (const t of targets) fx.swirl(t.x, t.y - 6, ['#1a4a3a', '#4a8a6a', '#a8e0c0'], { n: 10, rad: 14, h: 18, life: 600, size: 3 }); hitEach(fx, targets, ['#1a4a3a', '#4a8a6a', '#a8e0c0'], { r: 18, stop: 120, delay: 200 }); return true;
case 'c13q_wave': swirlAll(fx, targets, LAKE, 'rgba(120,180,240,0.35)'); return true;
case 'c13q_flame': for (const t of targets) fx.proj(t.x, t.y - 8, FLAME, { size: 3, travel: 200 }); hitEach(fx, targets, FLAME, { r: 16, delay: 200 }); return true;
case 'c13q_flash': fx.flashAt(0, 'rgba(255,250,200,0.45)', 300); ringsAll(fx, targets, '#fff0a0', 'rgba(255,240,160,0.3)'); return true;
case 'c13q_claw': slashEach(fx, targets, '#e8e8f0', STONE, 3); return true;
case 'c13q_stone': { const c = first || mid; for (let k = 0; k < 3; k++) fx.shock(c.x, c.y - 8, { r0: 6, r1: 22 + k * 8, color: '#9a9aa8', w: 1, delay: k * 120, life: 600 }); return true; }
case 'c13q_slash': slashEach(fx, targets, '#ffffff', BOLT, 1); fx.hitStop(110, 60, 1.5); return true;
case 'c13q_rally': ringsAll(fx, targets, '#c8b8ff', 'rgba(120,100,200,0.3)'); return true;

case 'c13p_tool': {

const c = first || mid;
const cols = TOOL[opts.item] || GOLD;
fx.burst(c.x, c.y - 24, cols, 14, 30);
for (let k = 0; k < 4; k++) fx.twinkle(c.x + (k - 1.5) * 8, c.y - 30, { color: cols[2], size: 3, life: 700, delay: k * 90, spin: 1 });
return true;
}
case 'c13p_use': {
const cols = TOOL[opts.item] || GOLD;
if (opts.item === 'lamp') {

fx.flashAt(0, 'rgba(255,250,200,0.6)', 420);
fx.tintAt('rgba(255,240,160,0.3)', 800);
for (const [i, t] of targets.entries()) fx.shock(t.x, t.y - 8, { r0: 4, r1: 20, color: '#fff0a0', w: 2, delay: i * 60, life: 500 });
return true;
}

for (const [i, t] of targets.entries()) {
fx.swirl(t.x, t.y - 10, cols, { n: 10, rad: 14, h: 18, life: 700, size: 3, delay: i * 70 });
fx.shock(t.x, t.y - 8, { r0: 4, r1: 18, color: cols[1], w: 1, delay: 120 + i * 70, life: 500 });
}
return true;
}

case 'c13h_claw': slashEach(fx, targets, '#a88ac8', SHADE, 3); return true;
case 'c13h_hand': for (const t of targets) fx.proj(t.x, t.y - 8, SHADE, { size: 4, travel: 220 }); hitEach(fx, targets, SHADE, { r: 20, stop: 120, delay: 200 }); return true;
case 'c13h_swirl': swirlAll(fx, targets, SHADE, 'rgba(30,10,50,0.4)'); return true;
case 'c13h_voice': ringsAll(fx, targets, '#a88ac8', 'rgba(40,10,60,0.35)'); return true;
case 'c13h_reach': {

const c = first || mid;
fx.tintAt('rgba(30,10,50,0.35)', 900);
fx.proj(c.x + 60, c.y + 10, SHADE, { size: 4, travel: 400, from: { x: c.x, y: c.y - 20 } });
for (let k = 0; k < 2; k++) fx.twinkle(c.x + (k ? 6 : -6), c.y - 34, { color: '#ffd860', size: 3, life: 800, delay: k * 60 });
return true;
}
case 'c13h_steal': {

const c = first || mid;
const cols = SEAL[opts.seal] || GOLD;
fx.proj(c.x, c.y - 20, cols, { size: 4, travel: 500, from: { x: W / 2, y: H * 0.85 } });
fx.swirl(c.x, c.y - 20, cols, { n: 16, rad: 22, h: 12, life: 900, size: 3, delay: 400 });
fx.tintAt('rgba(40,10,60,0.4)', 1000);
return true;
}
case 'c13h_flinch': {

const c = first || mid;
for (let k = 0; k < 4; k++) fx.twinkle(c.x + (k - 1.5) * 10, c.y - 32, { color: '#ffd860', size: 3, life: 800, delay: k * 110, spin: 1 });
return true;
}
default: void DUSK; void element; return false;
}
}
