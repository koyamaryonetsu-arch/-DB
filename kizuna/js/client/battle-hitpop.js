



const CSS = `
.dmg.mh { font-size: calc(var(--fs) * 1.25); animation-duration: 0.8s; }
.dmg.mh.crit { font-size: calc(var(--fs) * 1.6); }
.dmg.total { color: #ffe066; font-size: calc(var(--fs) * 1.3); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r134-hitpop-css')) {
const s = document.createElement('style');
s.id = 'r134-hitpop-css';
s.textContent = CSS;
document.head.append(s);
}

export const HIT_POP_GAP = 200;



export function hitPops(results, only = null) {
const nth = new Map();
const by = new Map();
for (const r of results || []) {
if (only && r.id !== only) continue;
if (r.vanish || !(r.dmg > 0 || r.miss || r.dmg === 0)) continue;
const s = by.get(r.id) || { id: r.id, n: 0, sum: 0, hit: 0 };
nth.set(r, s.n);
s.n++;
if (r.dmg > 0) { s.sum += r.dmg; s.hit++; }
by.set(r.id, s);
}
const totals = [...by.values()].filter((s) => s.n >= 2 && s.hit >= 1).map(({ id, n, sum }) => ({ id, n, sum }));
const multi = new Set([...by.values()].filter((s) => s.n >= 2).map((s) => s.id));
const count = new Map([...by.values()].map((s) => [s.id, s.n]));
return { nth, totals, multi, count };
}




export function hitPopOffset(k = 0, side = 'enemy') {
const lr = k % 2 ? 1 : -1;
if (side === 'ally') return [lr * 22, (Math.floor(k / 2) % 2) * 14 - 7];
return [lr * 28, (Math.floor(k / 2) % 3) * 22 - 22];
}

export function totalPopOffset(side = 'enemy') {
return side === 'ally' ? [0, 16] : [0, 48];
}



export const POP_SHOW = 1000;
export function nextPopOffset(t, now, text = '') {
t.popN = now - (t.popAt ?? -1e9) < POP_SHOW ? ((t.popN || 0) + 1) % 3 : 0;
t.popAt = now;
const w = Math.min(t.side === 'ally' ? 26 : 40, 16 + String(text).length * 7);
return [[0, 0], [w, 12], [-w, 12]][t.popN];
}





export function clearPop(live, box, now, o = {}) {
for (let i = live.length - 1; i >= 0; i--) if (live[i].until <= now) live.splice(i, 1);

const hit = (dy, sum) => live.some((b) => (sum ? b.sum : o.own || b.id !== box.id) && Math.abs(b.x - box.x) < (b.w + box.w) / 2 && Math.abs(b.y - (box.y + dy)) < (b.h + box.h) / 2);
const top = o.top ?? -Infinity, bottom = o.bottom ?? Infinity;
const free = (sum) => [0, 1, -1, 2, -2, 3, -3].map((k) => k * box.h).find((d) => {
const y = box.y + d;
return !(d && (y - box.h / 2 < top || y + box.h / 2 > bottom)) && !hit(d, sum);
});
const dy = free(false) ?? (o.own ? free(true) : undefined) ?? 0;
live.push({ ...box, y: box.y + dy, sum: !!o.own, until: now + POP_SHOW });
return dy;
}
