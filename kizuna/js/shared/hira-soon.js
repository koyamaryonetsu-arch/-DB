





import { HIRAMEKI, hiraRatio } from './data/hirameki.js?v=fa5bfdad8296';
import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { hiraAllowed, weaponOk } from './stats.js?v=fa5bfdad8296';

export const HIRA_SOON_TEXT = 'もうすぐひらめきそう！';


export function hiraSoonList(c) {
if (!c || !c.use || c.mon || !c.penChar?.job) return [];
const known = new Set(c.abilities || []);
const out = [];
for (const [id, h] of Object.entries(HIRAMEKI)) {
if (known.has(id)) continue;
const a = ABILITIES[id];
if (!a || !hiraAllowed(c.penChar, id)) continue;
if (a.weapon && !weaponOk(a, c.weaponCat)) continue;
if (!(hiraRatio(c.use, h.from) >= 1)) continue;
out.push({ id, req: Object.entries(h.from).map(([k, n]) => [k, Math.min(c.use[k] || 0, n), n]) });
}
return out;
}


export function hiraSoonOf(c) {
if (!c || c.side !== 'ally') return [];
const key = `${c.useN || 0}|${(c.abilities || []).length}|${c.penChar?.job || ''}|${c.weaponCat || ''}|${c.mon ? 1 : 0}|${c.use ? 1 : 0}`;
if (c._hs?.key !== key) c._hs = { key, list: hiraSoonList(c) };
return c._hs.list;
}


export function hiraSoonKeys(list) {
const s = new Set();
for (const x of list || []) for (const [k] of x.req || []) s.add(k);
return s;
}



export function hiraSoonLine(list, key, nameOf = (k) => ABILITIES[k]?.name) {
const hit = (list || []).filter((x) => (x.req || []).some(([k]) => k === key));
if (!hit.length) return '';
const q = hit.map((x) => x.req.map(([k, have, need]) => `${k === '@atk' ? '普通の攻撃' : nameOf(k) || '？？？'} ${have}/${need}回`).join('・')).join('／');
return `${HIRA_SOON_TEXT}（${q}）`;
}
