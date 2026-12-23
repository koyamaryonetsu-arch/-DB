






import { ABILITIES } from '../shared/data/abilities.js?v=fa5bfdad8296';
import { MONSTERS } from '../shared/data/monsters.js?v=fa5bfdad8296';
import { ATK_KEY, MARK_NAMES, skillMark, attackMark, wkSet, wkKnown } from '../shared/skill-identity.js?v=fa5bfdad8296';


const FOE_TARGETS = new Set(['enemy', 'group', 'enemies']);

export const WK_TAG_H = 9;

const WK_COLORS = {
superWeak: ['#3a0c06', '#ff6a4a'],
weak: ['#3a2406', '#ffd66b'],
resist: ['#0c1a2a', '#9ab8d8'],
superResist: ['#0a1430', '#7a9ac8'],
immune: ['#2a1a06', '#ffb347'],
};






export function wkMarkOf(b, e, skill) {
const a = b.myActor;
const me = b.game?.me;
const atk = skill === ATK_KEY;
const ab = atk ? null : ABILITIES[skill];
const mon = MONSTERS[e?.species];
if (!a || !me || !(ab || atk) || !mon) return null;
const ch = a.charId === me.id ? me : (me.companions || []).find((x) => x?.char?.id === a.charId)?.char;
const hits = wkSet(ch?.wkHit);
for (const tk of b.wkLocal?.get(a.id) || []) hits.add(tk);
const killedNow = b.enemies().some((x) => x.species === e.species && !x.alive && !x.fled);
if (!wkKnown(me.kills, hits, e.species, skill, killedNow)) return null;
const info = { resist: mon.resist || {}, race: mon.race, flying: !!mon.flying, boss: !!e.boss };
return atk ? attackMark(a.atkWk, info) : skillMark(ab.effect, info);
}


export function wkPreviewKey(value) {
if (value === 'attack') return ATK_KEY;
const ab = typeof value === 'string' ? ABILITIES[value] : null;
return ab && FOE_TARGETS.has(ab.target) ? value : null;
}


export function wkPreviewMarks(b, key) {
const out = new Map();
if (!key) return out;
for (const e of b.enemies()) {
if (!e.alive || e.burrow) continue;
const mk = b.weakMark(e, key);
if (mk) out.set(e.id, mk);
}
return out;
}



export function stageBlocks(scene, bw, bh) {
const out = [];
const cv = scene?.canvas;
if (!cv?.getBoundingClientRect || !scene.stage?.children) return out;
const cr = cv.getBoundingClientRect();
if (!cr.width || !cr.height) return out;
for (const el of scene.stage.children) {
if (el === cv || el === scene.floatEl || el.hidden) continue;
const r = el.getBoundingClientRect();
if (!r.width || !r.height) continue;
const b = { x0: (r.left - cr.left) / cr.width * bw, x1: (r.right - cr.left) / cr.width * bw, y0: (r.top - cr.top) / cr.height * bh, y1: (r.bottom - cr.top) / cr.height * bh };
if (b.x1 <= 0 || b.x0 >= bw || b.y1 <= 0 || b.y0 >= bh) continue;
out.push(b);
}
return out;
}


export function wkTagTop(m, w, bottom, blocks = []) {
const h = WK_TAG_H;
const px = Math.round(m.x + m.w / 2 - w / 2);
let py = Math.min(bottom - h, Math.round(m.y + m.h + 1.5));
for (let k = 0; k < 4; k++) {
const hit = blocks.find((b) => b.x0 < px + w && b.x1 > px && b.y0 < py + h && b.y1 > py);
if (!hit) break;
py = Math.floor(hit.y0 - h - 1);
}
return { px, py: Math.max(py, Math.round(m.y + m.h / 2)) };
}


export function drawWkTag(x, m, mark, bottom, blocks = []) {
const text = MARK_NAMES[mark];
if (!text) return;
const [bg, fg] = WK_COLORS[mark] || WK_COLORS.weak;
x.save();

x.globalCompositeOperation = 'source-over';
x.shadowBlur = 0;
x.shadowColor = 'transparent';
x.filter = 'none';
x.textAlign = 'left';
x.imageSmoothingEnabled = true;
x.font = 'bold 8px "M PLUS 1p", "KizunaDot", sans-serif';
x.textBaseline = 'middle';
const h = WK_TAG_H;
const w = Math.ceil(x.measureText(text).width) + 5;
const { px, py } = wkTagTop(m, w, bottom, blocks);
x.globalAlpha = 0.9;
x.fillStyle = bg;
x.fillRect(px, py, w, h);
x.globalAlpha = 1;
x.strokeStyle = fg;
x.lineWidth = 0.8;
x.strokeRect(px + 0.4, py + 0.4, w - 0.8, h - 0.8);
x.fillStyle = fg;
x.fillText(text, px + 2.5, py + h / 2 + 0.4);
x.restore();
}
