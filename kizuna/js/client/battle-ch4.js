




import { ABILITIES } from '../shared/data/abilities.js?v=9cac4326539a';
import { ITEMS } from '../shared/data/items.js?v=9cac4326539a';
import { BW, BH } from './render/battlefx.js?v=9cac4326539a';

import { TEMPLE_SCREEN_ANIMS, TEMPLE_ALLY_FX, templePresent } from './battle-temple.js?v=9cac4326539a';

import { TOWER_SCREEN_ANIMS, TOWER_ALLY_FX, towerPresent } from './battle-ch5.js?v=9cac4326539a';

import { GAIA_SCREEN_ANIMS, GAIA_ALLY_FX } from './battle-gaia.js?v=9cac4326539a';

import { NOCTO_SCREEN_ANIMS, NOCTO_ALLY_FX } from './battle-nocto.js?v=9cac4326539a';

import { EARTH_SCREEN_ANIMS, EARTH_ALLY_FX } from './battle-earth.js?v=9cac4326539a';

import { FINAL_SCREEN_ANIMS, FINAL_ALLY_FX } from './battle-final.js?v=9cac4326539a';

import { PHANTOM_SCREEN_ANIMS, PHANTOM_ALLY_FX } from './battle-phantom.js?v=9cac4326539a';

import { CH6_SCREEN_ANIMS, CH6_ALLY_FX } from './battle-ch6.js?v=9cac4326539a';

import { ROAD_SCREEN_ANIMS, ROAD_ALLY_FX } from './battle-road.js?v=9cac4326539a';

import { TOKEI_SCREEN_ANIMS, TOKEI_ALLY_FX } from './battle-tokei.js?v=9cac4326539a';
import { TOKEI6_SCREEN_ANIMS, TOKEI6_ALLY_FX } from './battle-tokei6.js?v=9cac4326539a';

import { C7_SCREEN_ANIMS, C7_ALLY_FX } from './battle-c7.js?v=9cac4326539a';

import { C7S_SCREEN_ANIMS, C7S_ALLY_FX } from './battle-c7s.js?v=9cac4326539a';

import { C7I_SCREEN_ANIMS, C7I_ALLY_FX } from './battle-c7i.js?v=9cac4326539a';

import { C8A_SCREEN_ANIMS, C8A_ALLY_FX } from './battle-c8a.js?v=9cac4326539a';

import { C8B_SCREEN_ANIMS, C8B_ALLY_FX } from './battle-c8b.js?v=9cac4326539a';

import { C8C_SCREEN_ANIMS, C8C_ALLY_FX } from './battle-c8c.js?v=9cac4326539a';

import { C8R_SCREEN_ANIMS, C8R_ALLY_FX } from './battle-c8r.js?v=9cac4326539a';

import { C9A_SCREEN_ANIMS, C9A_ALLY_FX } from './battle-c9a.js?v=9cac4326539a';

import { C9B_SCREEN_ANIMS, C9B_ALLY_FX } from './battle-c9b.js?v=9cac4326539a';

import { C9C_SCREEN_ANIMS, C9C_ALLY_FX } from './battle-c9c.js?v=9cac4326539a';

import { C9D_SCREEN_ANIMS, C9D_ALLY_FX } from './battle-c9d.js?v=9cac4326539a';

import { C10A_SCREEN_ANIMS, C10A_ALLY_FX } from './battle-c10a.js?v=9cac4326539a';

import { C10B_SCREEN_ANIMS, C10B_ALLY_FX } from './battle-c10b.js?v=9cac4326539a';

import { C10C_SCREEN_ANIMS, C10C_ALLY_FX } from './battle-c10c.js?v=9cac4326539a';

import { C10D_SCREEN_ANIMS, C10D_ALLY_FX } from './battle-c10d.js?v=9cac4326539a';

import { C11A_SCREEN_ANIMS, C11A_ALLY_FX } from './battle-c11a.js?v=9cac4326539a';

import { C11B_SCREEN_ANIMS, C11B_ALLY_FX } from './battle-c11b.js?v=9cac4326539a';

import { C11C_SCREEN_ANIMS, C11C_ALLY_FX } from './battle-c11c.js?v=9cac4326539a';

import { C11D_SCREEN_ANIMS, C11D_ALLY_FX } from './battle-c11d.js?v=9cac4326539a';

import { C12A_SCREEN_ANIMS, C12A_ALLY_FX } from './battle-c12a.js?v=9cac4326539a';

import { C12B_SCREEN_ANIMS, C12B_ALLY_FX } from './battle-c12b.js?v=9cac4326539a';

import { C12C_SCREEN_ANIMS, C12C_ALLY_FX } from './battle-c12c.js?v=9cac4326539a';

import { C12D_SCREEN_ANIMS, C12D_ALLY_FX } from './battle-c12d.js?v=9cac4326539a';

import { C13A_SCREEN_ANIMS, C13A_ALLY_FX } from './battle-c13a.js?v=9cac4326539a';

import { C13B_SCREEN_ANIMS, C13B_ALLY_FX, c13bItemEntries, c13bItemPick, DAWN_ID, DAWN_INFO } from './battle-c13b.js?v=9cac4326539a';

import { C13C_SCREEN_ANIMS, C13C_ALLY_FX, c13cItemEntries, c13cItemPick, BOOTS_ID, BOOTS_INFO } from './battle-c13c.js?v=9cac4326539a';

import { C13D_SCREEN_ANIMS, C13D_ALLY_FX } from './battle-c13d.js?v=9cac4326539a';

export const MIRROR_ID = 'moon_mirror';
const MIRROR_INFO = '月の光で、まぼろしの分身を全て消す。本物は、まぶしくて1回動けなくなる。\n使うと、光がもどるまで少し時間がかかる。';


const SCREEN_ANIMS = new Set(['sandstorm', 'sand_vortex', 'sand_spray', 'whale_jump', ...TEMPLE_SCREEN_ANIMS, ...TOWER_SCREEN_ANIMS, ...GAIA_SCREEN_ANIMS, ...NOCTO_SCREEN_ANIMS, ...EARTH_SCREEN_ANIMS, ...FINAL_SCREEN_ANIMS, ...PHANTOM_SCREEN_ANIMS, ...CH6_SCREEN_ANIMS, ...ROAD_SCREEN_ANIMS, ...TOKEI_SCREEN_ANIMS, ...TOKEI6_SCREEN_ANIMS, ...C7_SCREEN_ANIMS, ...C7S_SCREEN_ANIMS, ...C7I_SCREEN_ANIMS, ...C8A_SCREEN_ANIMS, ...C8B_SCREEN_ANIMS, ...C8C_SCREEN_ANIMS, ...C8R_SCREEN_ANIMS, ...C9A_SCREEN_ANIMS, ...C9B_SCREEN_ANIMS, ...C9C_SCREEN_ANIMS, ...C9D_SCREEN_ANIMS, ...C10A_SCREEN_ANIMS, ...C10B_SCREEN_ANIMS, ...C10C_SCREEN_ANIMS, ...C10D_SCREEN_ANIMS, ...C11A_SCREEN_ANIMS, ...C11B_SCREEN_ANIMS, ...C11C_SCREEN_ANIMS, ...C11D_SCREEN_ANIMS, ...C12A_SCREEN_ANIMS, ...C12B_SCREEN_ANIMS, ...C12C_SCREEN_ANIMS, ...C12D_SCREEN_ANIMS, ...C13A_SCREEN_ANIMS, ...C13B_SCREEN_ANIMS, ...C13C_SCREEN_ANIMS, ...C13D_SCREEN_ANIMS]);

export const CH4_ALLY_FX = { sandstorm: 'wind', sand_vortex: 'quake', sand_spray: 'wind', whale_jump: 'quake', ...TEMPLE_ALLY_FX, ...TOWER_ALLY_FX, ...GAIA_ALLY_FX, ...NOCTO_ALLY_FX, ...EARTH_ALLY_FX, ...FINAL_ALLY_FX, ...PHANTOM_ALLY_FX, ...CH6_ALLY_FX, ...ROAD_ALLY_FX, ...TOKEI_ALLY_FX, ...TOKEI6_ALLY_FX, ...C7_ALLY_FX, ...C7S_ALLY_FX, ...C7I_ALLY_FX, ...C8A_ALLY_FX, ...C8B_ALLY_FX, ...C8C_ALLY_FX, ...C8R_ALLY_FX, ...C9A_ALLY_FX, ...C9B_ALLY_FX, ...C9C_ALLY_FX, ...C9D_ALLY_FX, ...C10A_ALLY_FX, ...C10B_ALLY_FX, ...C10C_ALLY_FX, ...C10D_ALLY_FX, ...C11A_ALLY_FX, ...C11B_ALLY_FX, ...C11C_ALLY_FX, ...C11D_ALLY_FX, ...C12A_ALLY_FX, ...C12B_ALLY_FX, ...C12C_ALLY_FX, ...C12D_ALLY_FX, ...C13A_ALLY_FX, ...C13B_ALLY_FX, ...C13C_ALLY_FX, ...C13D_ALLY_FX };


const USE_INFO = new Map();


export function ch4ItemEntries(scene, a) {
const out = [];
const m = scene.mirror;
if (m) out.push({ label: ITEMS[MIRROR_ID].name, right: m.cd > 0 ? `あと${m.cd}` : '', value: MIRROR_ID, disabled: m.cd > 0 });

out.push(...c13bItemEntries(scene, a));

out.push(...c13cItemEntries(scene, a));
const acc = a?.acc && ITEMS[a.acc]?.equipUse ? a.acc : null;
if (acc) out.push({ label: ITEMS[acc].name, right: a.accUsed ? '使った' : '装備中', value: acc, disabled: !!a.accUsed });


for (const u of a?.gearUses || []) {
const ab = ABILITIES[u.ability];
if (!u.once) {
out.push({ label: `${ITEMS[u.id]?.name || '装備'}（${ab?.name || ''}）`, right: '装備中', value: `gear:${u.slot}` });
continue;
}

const wx = u.weather ? weatherUseInfo(u) : '';
USE_INFO.set(`gear:${u.slot}`, `${ITEMS[u.id]?.name || '装備'}の作品の力：${wx || ab?.desc || ''}\n1つの戦いで1回だけ。MPはいらない。${u.used ? '（この戦いでは、もう使った）' : ''}`);
out.push({ label: u.weather ? `${ITEMS[u.id]?.name || '装備'}（天気）` : ab?.name || ITEMS[u.id]?.name || '装備', right: u.used ? '使った' : '1回', value: `gear:${u.slot}`, disabled: !!u.used });
}
return out;
}


function weatherUseInfo(u) {
const nm = (id) => ABILITIES[id]?.name || '';
const w = u.weather || {};
return [w.sun && `晴れ：${nm(w.sun)}`, w.rain && `雨：${nm(w.rain)}`, `雷・普通の空：${nm(w.thunder || u.ability)}`].filter(Boolean).join('／') + '\n今の天気で、使う技が変わる。';
}


export function ch4ItemPick(scene, id) {
if (c13bItemPick(scene, id)) return true;
if (c13cItemPick(scene, id)) return true;
if (id !== MIRROR_ID && !ITEMS[id]?.equipUse && !String(id).startsWith('gear:')) return false;
scene.send({ type: 'item', id });
return true;
}


export function ch4ItemInfo(id) {
if (String(id).startsWith('gear:use_')) return USE_INFO.get(id) || '装備の作品の力を使う。1つの戦いで1回だけ。MPはいらない。'; // 第88回
if (String(id).startsWith('gear:')) return '装備にこめた力を使う。何回でも使える。MPはいらない。\n（使うと、1回の行動になる）';
if (id === DAWN_ID) return DAWN_INFO;
if (id === BOOTS_ID) return BOOTS_INFO;
return id === MIRROR_ID ? MIRROR_INFO : ITEMS[id]?.desc || '';
}


export function ch4Present(scene, ev, fx, anim, actor, lead) {
if (ev.mirror !== undefined && scene.mirror) scene.mirror.cd = ev.mirror;
const g = scene.game;
if (fx.type === 'mirror') {
const pts = (fx.targets || []).map((id) => scene.c.get(id)).filter(Boolean).map((t) => scene.center(t)).filter(Boolean);
scene.fx.play('moon_mirror', pts.length ? pts : [{ x: BW / 2, y: BH * 0.55 }]);
g.audio.sfx('sparkle');
scene.banner('月の鏡！まぼろしが消えた！', 'combo');
}
if (fx.mirage) {
g.audio.sfx('warn');
scene.banner('！まぼろしの分身が現れた！', 'danger');
}

if (fx.burrow) {
g.audio.sfx('rumble');
scene.banner('！砂の中にもぐった！攻撃が届かない', 'danger');
}
if (fx.type === 'burrowRise') {
const t = scene.c.get(fx.actor);
const pt = t && scene.center(t);
if (pt) scene.fx.play('burrow_rise', [pt]);
scene.shake(420, 3);
g.audio.sfx('warn');
scene.banner('！砂がもり上がった！身を守れ！', 'danger');
}
if (fx.type === 'burrowMiss') g.audio.sfx('miss');
if (actor?.side === 'enemy' && SCREEN_ANIMS.has(anim)) {
const go = () => { if (!scene.destroyed) scene.fx.play(anim, [{ x: BW / 2, y: BH * 0.62 }], null, { fromAlly: false, actorPt: scene.center(actor), ally: scene.allies().map((t) => scene.allyPt(t)) }); };
if (lead) scene.fx.at(lead, go);
else go();
}

templePresent(scene, ev, fx, anim, actor);

towerPresent(scene, ev, fx, anim, actor);
}


export function vanishFx(scene, t) {
t.vanished = true;
scene.floatNum(t, 'まぼろし！', 'miss');
const pt = scene.center(t);
if (pt) scene.fx.burst(pt.x, pt.y, ['#d8b0ff', '#8a4ac8', '#ffffff'], 16, 45, { vy: -20 });
}


export function drawShade(x, m, alpha) {
x.globalAlpha = alpha * 0.8;
x.fillStyle = '#0a0414';
x.beginPath();
x.ellipse(m.x + m.w / 2, m.y + m.h + 0.5, m.w * 0.3, 3.2, 0, 0, Math.PI * 2);
x.fill();
x.globalAlpha = alpha;
}



export function drawBurrow(x, m, time, rising, alpha) {
const cx = m.x + m.w / 2, by = m.y + m.h;
const k = rising ? 1 + Math.sin(time / 70) * 0.06 : 1;
const jig = rising ? Math.round(Math.sin(time / 45) * 1.5) : 0;
const rx = Math.max(14, m.w * 0.42) * k, ry = (rising ? 13 : 7) * k;
x.globalAlpha = alpha;
x.fillStyle = '#7a5a30';
x.beginPath(); x.ellipse(cx + jig, by - 1, rx + 3, ry * 0.55 + 2, 0, 0, Math.PI * 2); x.fill();
x.fillStyle = '#c89a58';
x.beginPath(); x.ellipse(cx + jig, by - ry * 0.35, rx, ry, 0, Math.PI, 0); x.fill();
x.fillStyle = '#e8c486';
x.beginPath(); x.ellipse(cx + jig - rx * 0.25, by - ry * 0.75, rx * 0.4, ry * 0.3, 0, 0, Math.PI * 2); x.fill();

x.strokeStyle = 'rgba(255,236,190,0.7)';
x.lineWidth = 1;
for (let i = 0; i < 3; i++) {
const a = time / (rising ? 160 : 420) + i * 2.1;
x.beginPath(); x.ellipse(cx + jig, by - 1, rx * (0.5 + i * 0.22), ry * 0.3 + i, 0, a, a + 1.6); x.stroke();
}

if (rising) {
x.fillStyle = '#f2d49a';
for (let i = 0; i < 8; i++) {
const ph = (time / 260 + i * 0.37) % 1;
const px = cx + Math.cos(i * 2.4) * rx * 0.8, py = by - ry - ph * 18 + ph * ph * 22;
x.fillRect(Math.round(px), Math.round(py), 2, 2);
}
}
x.globalAlpha = 1;
}
