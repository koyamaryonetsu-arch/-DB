











import { raceMult } from './skill-identity.js?v=bcf5f347c9f8';

export const GENKI = { rate: 0.1, foeCap: 0.4 };


export function genkiShare(hp, rate = GENKI.rate) {
const h = Math.floor(Number(hp) || 0);
if (h < 2) return 0;
return Math.min(h - 1, Math.max(1, Math.floor(h * rate)));
}


export const genkiTotal = (hps, rate = GENKI.rate) => (hps || []).reduce((s, h) => s + genkiShare(h, rate), 0);


export function genkiDamage(b, c, t, eff, got, powMult = 1, estimate = false) {
let d = got * (eff.mult || 1) * powMult * (estimate ? 1 : b.rng.float(0.95, 1.05));
const r = eff.element ? (t.resist?.[eff.element] ?? 1) : 1;
d *= r;

if (eff.idn?.scene === 'race' && c.side === 'ally' && b.idnOff == null) d *= raceMult(eff.idn, t);
if (t.defending) d *= 0.75;
if (!estimate) d *= b.comboMult(c);
if (c.side === 'enemy' && t.side === 'ally') d = Math.min(d, (t.maxHp || 1) * GENKI.foeCap);
return { dmg: Math.max(0, Math.round(d)), resisted: r === 0 };
}


export function genkiAct(b, c, eff, ev, powMult, targets, mirageHit = () => false) {
const rate = eff.rate ?? GENKI.rate;
let got = 0;
const give = [];
for (const x of b.sideOf(c, true)) {
if (!x.alive) continue;
const n = genkiShare(x.hp, rate);
if (n <= 0) continue;
x.hp -= n;
got += n;
give.push({ id: x.id, hp: n });
ev.upd.push(x);
}
if (!got) {
ev.lines.push('しかし、元気が集まらなかった…');
return;
}

ev.genki = give;
ev.lines.push(`みんなから元気が集まった！（HP${got}）`);
for (const t of targets) {
if (!t.alive || mirageHit(b, c, t, ev)) continue;
const res = genkiDamage(b, c, t, eff, got, powMult);
if (res.resisted || res.dmg <= 0) {
ev.lines.push(t.side === 'enemy' ? `しかし${t.name}には効かなかった！` : `${t.name}はダメージを受けない！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, miss: true, element: eff.element, aff: b.noteTried(t, eff.element) || undefined });
continue;
}
b.damage(c, t, res.dmg, ev, { element: eff.element });
}
b.afterDamage(c, ev, eff.element);
}
