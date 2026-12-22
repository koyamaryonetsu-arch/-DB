







import { C13B_FRANKEN, C13B_DRACUL, C13B_DRACUL_HIDE, FRANKEN_NAME, DRACUL_NAME } from '../shared/data/monsters-c13b.js?v=d0c8a3112ff6';
import { DAWN } from '../shared/data/items-c13b.js?v=d0c8a3112ff6';
import { ITEMS } from '../shared/data/items.js?v=d0c8a3112ff6';
import { monsterCanvas } from './render/monsters.js?v=d0c8a3112ff6';

export const HIDE_ART = C13B_DRACUL_HIDE;

export const C13B_SCREEN_ANIMS = ['c13b_sonic', 'c13b_hoot', 'c13b_flame', 'c13b_eyes', 'c13b_breath', 'c13f_spark', 'c13f_roar', 'c13f_smash', 'c13d_wave', 'c13d_song', 'c13d_flock'];

export const C13B_ALLY_FX = {
c13b_bite: 'claw', c13b_sonic: 'wind', c13b_claw: 'claw', c13b_hoot: 'wind', c13b_drip: 'fire', c13b_flame: 'fire', c13b_scratch: 'claw', c13b_eyes: 'wind', c13b_slash: 'claw', c13b_dive: 'quake', c13b_breath: 'wind',
c13f_punch: 'quake', c13f_stomp: 'quake', c13f_spark: 'bolt', c13f_roar: 'quake', c13f_smash: 'down',
c13d_fang: 'claw', c13d_cape: 'claw', c13d_wave: 'wind', c13d_song: 'wind', c13d_suck: 'claw', c13d_flock: 'wind',
};

export const C13B_SFX = {
c13b_bite: 'hit', c13b_sonic: 'wind', c13b_claw: 'hit', c13b_hoot: 'wind', c13b_drip: 'fire', c13b_flame: 'fire', c13b_scratch: 'hit', c13b_eyes: 'wind', c13b_slash: 'hit', c13b_guard: 'buff', c13b_dive: 'smash', c13b_breath: 'wind',
c13f_punch: 'smash', c13f_stomp: 'smash', c13f_spark: 'thunder', c13f_roar: 'rumble', c13f_charge: 'warn', c13f_smash: 'rumble', c13f_stun: 'thunder',
c13d_fang: 'hit', c13d_cape: 'hit', c13d_wave: 'wind', c13d_song: 'wind', c13d_suck: 'hit', c13d_flock: 'wind',
c13d_cloak: 'warn', c13d_bats: 'wind', c13d_gather: 'wind', c13d_daze: 'sparkle', c13d_dawn: 'sparkle',
};
const isFr = (c) => c?.species === C13B_FRANKEN;
const isDr = (c) => c?.species === C13B_DRACUL;
const isBat = (c) => c?.c13bKind === 'bat';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;



export function c13bArtOf(c, frame) {
const f = frame ? 1 : 0;
if (isFr(c)) {
if (c.sit13b) {

c.dead = -1;
return { sp: C13B_FRANKEN, frame: 6 + f };
}
if (c.stun13b) return { sp: C13B_FRANKEN, frame: 4 + f };
if (c.charge13b) return { sp: C13B_FRANKEN, frame: 2 + f };
return null;
}
if (isDr(c)) {
if (c.hide13b) {

c.dead = -1;
return { sp: HIDE_ART, frame: f };
}
if (c.bats13b) return { sp: C13B_DRACUL, frame: 4 + f };
if (c.daze13b) return { sp: C13B_DRACUL, frame: 6 + f };
if (c.cloak13b) return { sp: C13B_DRACUL, frame: 2 + f };
}
return null;
}
export function c13bSprite(c, frame) {
const a = c13bArtOf(c, frame);
return a ? monsterCanvas(a.sp, a.frame) : null;
}

export const c13bBurrowArt = (c) => !!c?.bats13b;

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
export const CHARGE_TAG = '雷の技で、しびれさせろ！';
export const BATS_TAG = '全体攻撃で、まとめて！';
export const DAZE_TAG = 'ふらふら！今だ！';


export function c13bDraw(scene, x, m, c, px, py, w, h, base) {
void m;
if (!c?.alive) return;
const ty = portrait() ? py + h * 0.62 : py + h + 4;
if (isFr(c) && !c.sit13b && c.charge13b) tag(x, px + w / 2, ty, CHARGE_TAG, base, '#2a2a08', '#ffe860', 88);

else if (isDr(c) && !c.hide13b && c.daze13b && !c.bats13b) tag(x, px + w / 2, portrait() ? ty : ty - 14, DAZE_TAG, base, '#3a0a1a', '#ffd0e0', 64);
else if (isBat(c)) {

const bats = (scene?.enemies?.() || []).filter((e) => isBat(e) && e.alive);
if (bats[Math.floor(bats.length / 2)]?.id === c.id) tag(x, px + w / 2, ty, BATS_TAG, base, '#1a0a2a', '#e0c0ff', 78);
}
x.globalAlpha = base;
}


export function c13bPresent(scene, ev) {
const g = scene?.game;
if (!g || typeof scene.banner !== 'function') return;
const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
const say = [
ev.c13bOver && [good, 'ためすぎて、しびれた！'],
ev.c13bCharge && [warn, '雷をためている！雷の技を当てろ！'],
ev.c13bSmash && [warn, '稲妻ハンマーが来た！'],
ev.c13bDawn && [good, '朝日のかけらが、まぶしく光った！'],
ev.c13bBack?.how === 'wide' && [good, 'まとめてたおした！伯爵がふらついた！'],
ev.c13bCloak && [warn, 'マントを広げた…！こうもりに化けるぞ！'],
ev.c13bBats && [warn, 'こうもりの群れだ！全体攻撃で、まとめてたおそう！'],
ev.c13bGather && [warn, 'こうもりが、また集まった…！'],
].find((s) => s && s[1]);
if (say && !ev.c13bDown) say[0](say[1]);
if (ev.c13bSmash) scene.shake?.(500, 4);
if (ev.c13bOver) scene.shake?.(300, 2);
if (ev.c13bDawn) scene.fx?.flashAt?.(0, 'rgba(255,240,190,0.6)', 500);
if (ev.c13bDown) {
scene.shake?.(400, 3);
good(ev.c13bDown.kind === 'franken' ? `${FRANKEN_NAME}は、座りこんで、門を開けた！` : `${DRACUL_NAME}は、マントで顔を隠した！`);
}
}





export const DAWN_ID = DAWN;
export function dawnNow(scene) {
const en = scene?.enemies?.() || [];

return en.some((e) => isBat(e) && e.alive) || en.some((e) => isDr(e) && e.alive && e.bats13b);
}
export function c13bItemEntries(scene, a) {
void a;
const d = (scene?.enemies?.() || []).find((e) => isDr(e));
const have = d?.dawn13b || 0;
if (!have || !ITEMS[DAWN]) return [];
const nm = ITEMS[DAWN].name;
if (have === 1 || scene.dawnUsed13b) return [{ label: nm, right: '使った', value: DAWN, disabled: true }];
if (!dawnNow(scene)) return [{ label: nm, right: 'こうもりの時', value: DAWN, disabled: true }];
return [{ html: `<span class="dual-cmd">${nm}</span><span class="tag">今だ！</span>`, label: nm, value: DAWN, cls: 'k-dual' }];
}

export function c13bItemPick(scene, id) {
if (id !== DAWN) return false;
scene.send({ type: 'item', id });
return true;
}
export const DAWN_INFO = '朝日の光を閉じ込めたかけら。夜の伯爵のまくをはらう。\n伯爵がこうもりの群れに化けた時に使うと、すぐ元の体にもどして、ふらつかせる。1つの戦いで1回だけ（使ってもなくならない）。';

export function c13bNoteDawn(scene, ev) {
if (ev?.c13bDawn) scene.dawnUsed13b = true;
}
