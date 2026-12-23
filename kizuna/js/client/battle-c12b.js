




import { C12B_NURURI, C12B_NYURURI, C12B_UZURA, C12B_NECK, UZURA_NAME, EELS_NAME } from '../shared/data/monsters-c12b.js?v=fa5bfdad8296';
import { monsterCanvas } from './render/monsters.js?v=fa5bfdad8296';


export const UZURA_BIG_ART = 'c12b_uzura_big';

export const C12B_SCREEN_ANIMS = ['c12b_spin', 'c12b_wave', 'c12b_flash', 'c12b_song', 'c12w_glare', 'c12u_dark', 'c12u_wave', 'c12u_whirl'];

export const C12B_ALLY_FX = {
c12b_sting: 'bolt', c12b_spin: 'bolt', c12b_grab: 'claw', c12b_ink: 'down', c12b_spear: 'claw', c12b_wave: 'down', c12b_roll: 'quake', c12b_punch: 'quake', c12b_flash: 'bolt', c12b_bubble: 'down',
c12w_bite: 'claw', c12w_coil: 'claw', c12w_tail: 'quake', c12w_glare: 'down',
c12u_whip: 'claw', c12u_dark: 'down', c12u_bubble: 'down', c12u_slam: 'quake', c12u_wave: 'down', c12u_whirl: 'down', c12u_steal: 'down',
};

export const C12B_SFX = {
c12b_sting: 'hit', c12b_spin: 'sparkle', c12b_grab: 'smash', c12b_ink: 'debuff', c12b_spear: 'hit', c12b_wave: 'hit',
c12b_roll: 'smash', c12b_shell: 'buff', c12b_punch: 'smash', c12b_flash: 'sparkle', c12b_bubble: 'hit', c12b_song: 'sleep',
c12w_bite: 'hit', c12w_coil: 'debuff', c12w_tail: 'smash', c12w_glare: 'void',
c12u_whip: 'hit', c12u_dark: 'void', c12u_bubble: 'hit', c12u_slam: 'smash', c12u_wave: 'blast', c12u_whirl: 'debuff', c12u_steal: 'warn', c12u_glow: 'sparkle',
};
const isEel = (c) => c?.species === C12B_NURURI || c?.species === C12B_NYURURI;
const isUzura = (c) => c?.species === C12B_UZURA;
const isNeck = (c) => c?.species === C12B_NECK;
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;


export function c12bSprite(c, frame) {
const f = frame ? 1 : 0;
if (isEel(c) && c.mad12b && c.alive) return monsterCanvas(`${c.species}_mad`, f);
if (!isUzura(c)) return null;
if (c.uDown12b) {

c.dead = -1;
return monsterCanvas(C12B_UZURA, 4 + f);
}
if (c.big12b) {

return monsterCanvas(UZURA_BIG_ART, (c.neck12b ? 0 : 2) + f);
}
if (c.neck12b === 0) return monsterCanvas(C12B_UZURA, 2 + f);
return null;
}

function tag(x, tx, ty, text, base, bg, fg, wd = 30) {
x.globalAlpha = base * 0.9;
x.fillStyle = bg;
x.fillRect(Math.round(tx - wd / 2), Math.round(ty - 5), wd, 10);
x.globalAlpha = base;
x.fillStyle = fg;
x.font = 'bold 7px sans-serif';
x.textAlign = 'center';
x.textBaseline = 'middle';
x.fillText(text, tx, ty + 0.5);
x.textAlign = 'start';
x.textBaseline = 'alphabetic';
}


export function c12bDraw(scene, x, m, c, px, py, w, h, base) {
void m;
if (!c?.alive || (!isEel(c) && !isUzura(c) && !isNeck(c))) return;
const T = scene?.time || 0;
const ty = portrait() ? py + h * 0.62 : py + h + 4;
if (isEel(c)) {
if (c.mad12b) {

for (let k = 0; k < 3; k++) {
x.globalAlpha = base * (0.5 + Math.sin(T / 110 + k * 2) * 0.3);
x.fillStyle = '#ff5a4a';
x.fillRect(Math.round(px + w * (0.3 + k * 0.2)), Math.round(py + h * 0.1 - ((T / 12 + k * 9) % 10)), 2, 3);
}
tag(x, px + w / 2, ty, 'おこった！攻撃↑', base, '#4a0a0a', '#ffb0a0', 62);
} else if (c.eelWarn12b) tag(x, px + w / 2, ty, 'おこりそう…！', base, '#3a1a00', '#ffd060', 54);
} else if (isNeck(c)) {

for (let k = 0; k < (c.voices12b || 0); k++) {
const a = T / 300 + k * 2.1;
x.globalAlpha = base * 0.85;
x.fillStyle = k % 2 ? '#fff0a0' : '#a0f0ff';
x.fillRect(Math.round(px + w / 2 + Math.cos(a) * w * 0.18) - 1, Math.round(py + h * 0.5 + Math.sin(a) * h * 0.14) - 1, 3, 3);
}
if (c.voices12b) {
const who = String(c.voiceNames12b || '');
const text = who && who.length <= 8 ? `${who}の声` : '声が入っている';
tag(x, px + w / 2, ty, text, base, '#0a2a3a', '#b0f0ff', Math.max(46, text.length * 7 + 6));

if (!portrait()) tag(x, px + w / 2, ty + 11, '今だ、こわせ！', base, '#0a2a1a', '#b0ffd8', 54);
} else if (c.steal12b) tag(x, px + w / 2, ty, '今だ、こわせ！', base, '#0a2a1a', '#b0ffd8', 54);
} else if (isUzura(c) && c.steal12b) {
tag(x, px + w / 2, ty, '声をうばう！', base, '#3a1a00', '#ffd060', 50);
}
x.globalAlpha = base;
}


export function c12bPresent(scene, ev) {
const g = scene?.game;
if (!g || typeof scene.banner !== 'function') return;
const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
const say = [
ev.c12bWarn && [warn, '！声をうばわれる！首飾りをこわそう！'],
ev.c12bSteal && [warn, '声がうばわれた！首飾りをねらおう！'],
ev.c12bBreak && [good, ev.c12bBreak.back?.length ? '首飾りをこわした！声がもどった！' : '首飾りをこわした！'],
ev.c12bRegrow && [warn, `${UZURA_NAME}が、新しい首飾りをつけた！`],
ev.c12bBig && [warn, `${UZURA_NAME}が、大きくなった！`],
ev.c12bEelWarn && [warn, '1ぴきだけ倒すと、もう1ぴきがおこるぞ！'],
ev.c12bMad && [warn, '残った1ぴきが、おこった！'],
].find((s) => s && s[1]);
if (say && !ev.c12bDown) say[0](say[1]);
if (ev.c12bBig || ev.c12bMad) scene.shake?.(500, 4);
if (ev.c12bBreak) scene.shake?.(250, 2);
if (ev.c12bDown) {
scene.shake?.(500, 4);
good(ev.c12bDown.kind === 'uzura' ? `${UZURA_NAME}が、もとの大きさにしぼんだ！` : ev.c12bDown.both ? `${EELS_NAME}を、一緒に倒した！` : `${EELS_NAME}を倒した！`);
}
}
