



import { paintHero, heroRoomy, heroLookKey } from './hero.js?v=bcf5f347c9f8';
import { MARGIN } from './hero-motion.js?v=bcf5f347c9f8';
import { rgbaCanvas } from './hero-raster.js?v=bcf5f347c9f8';
import { HeroPace, motionAt } from './hero-pace.js?v=bcf5f347c9f8';

export const PREVIEW_W = (32 + MARGIN.l * 2) * 4, PREVIEW_H = (42 + MARGIN.t + MARGIN.b) * 4;
export const PREVIEW_AT = { x: MARGIN.l * 4, y: MARGIN.t * 4 }; // わくの 左上


const stills = new Map();
export function heroStill(look, job, eq, dir = 'down', f = 0) {
const k = `${heroLookKey(look)}|${job}|${typeof eq === 'string' ? eq : JSON.stringify(eq ?? null)}|${dir}${f}`;
let c = stills.get(k);
if (c) stills.delete(k);
else {
c = heroRoomy(look, job, eq, dir, f);
if (stills.size >= 24) stills.delete(stills.keys().next().value);
}
stills.set(k, c);
return c;
}

export function heroPreview(max = 48) {
const pace = new HeroPace();
const m = new Map(); // あたらしく つかった じゅん
const sheet = (look, job, eq, dir, act, i, res) => {
const k = `${heroLookKey(look)}|${job}|${typeof eq === 'string' ? eq : JSON.stringify(eq ?? null)}|${dir}|${act}${i}|${res}`;
let c = m.get(k);
if (c) m.delete(k);
else {
const img = paintHero(look, job, eq, dir, 0, res, motionAt(act, i));
c = rgbaCanvas(img);
c.mg = img.mg;
if (m.size >= max) m.delete(m.keys().next().value);
}
m.set(k, c);
return c;
};
return {

draw(ctx, { look, job, eq, dir = 'down', moving = false, res = 8, key = 'pv', time = performance.now(), x = PREVIEW_AT.x, y = PREVIEW_AT.y, k = 1 }) {
const p = pace.step(key, moving, time);
const c = sheet(look, job, eq, dir, p.act, dir === 'up' && p.i >= 8 && p.act === 'idle' ? 0 : p.i, res);
const u = (res / 2) * k;
ctx.drawImage(c, x - c.mg.l * u, y - c.mg.t * u, c.width * k, c.height * k);
},
};
}


export function heroFace(look, job, eq) {
const c = heroRoomy(look, job, eq, 'down', 0);
const { l, t } = c.mg, k = 4;
const px = c.getContext('2d').getImageData(0, 0, c.width, t * k).data;
let top = t * k;
for (let i = 3; i < px.length; i += 4) if (px[i]) { top = Math.floor((i >> 2) / c.width); break; }
const o = document.createElement('canvas');
o.width = 32 * k;
o.height = 42 * k + (t * k - top);
o.getContext('2d').drawImage(c, -l * k, -top);
return o;
}
