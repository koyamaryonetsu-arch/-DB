









export const isBunshinName = (name) => /分身/.test(String(name || ''));


export function stateR134Pub(c) {
const eva = c?.buffs?.eva;
const o = {
bunshin: eva?.bunshin ? (Number.isFinite(eva.left) ? Math.max(1, eva.left) : 9) : 0,
barrierN: c?.barrier > 0 ? Math.round(c.barrier) : 0,
kenkiN: c?.kenki > 0 ? c.kenki : 0,
twinN: c?.twinCast?.left > 0 ? c.twinCast.left : 0,
yomiOn: !!c?.yomi,
};
if (c?.side === 'ally') o.clones = c.clones?.n > 0 ? { n: c.clones.n, left: c.clones.left } : null;

else o.chargeX = c?.charge > 1 ? Math.round(c.charge * 10) / 10 : 0;
return o;
}

const fmt = (x) => String(Math.round(x * 10) / 10);



export function chargeLine(c, was, ev, mult = Infinity) {
if (!c || !ev || !(mult > 1)) return;

if ((c.charge || 1) > (was || 1)) ev.lines.push(`${c.name}の次の一撃の力が${fmt(c.charge)}倍になる！`);
else ev.lines.push(`${c.name}の力は、もうたまっている！`);
}


export const chantIsSpell = (a) => a?.kind === 'spell' || !!a?.spellLike || /呪文/.test(a?.name || '');
export const chantWord = (spell) => (spell ? '呪文' : '技');


const usedOn = new WeakMap();
export function chargeUsedLine(c, ev) {
if (!c || !ev) return;
const who = usedOn.get(ev) || new Set();
if (who.has(c)) return;
usedOn.set(ev, who.add(c));
ev.lines.push(`${c.name}は、ためた力を解き放った！`);
}



export function calcPhysCharge(b, c, t, eff, ev, powMult, element) {
const was = c.charge > 1;
const res = b.calcPhys(c, t, eff, powMult, element);
if (was && !(c.charge > 1)) {
chargeUsedLine(c, ev);
if (!ev.upd.includes(c)) ev.upd.push(c);
}
return res;
}
