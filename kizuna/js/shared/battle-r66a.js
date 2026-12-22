




export const MONPAL_MAX = 3;


export function monPalsOf(b, c) {
if (!b || c?.side !== 'ally') return 0;
return b.sideOf(c, true).filter((x) => x !== c && x.alive && !x.fled && x.mon).length;
}


export function monPalMult(b, c, per) {
if (!(per > 0)) return 1;
return 1 + per * Math.min(MONPAL_MAX, monPalsOf(b, c));
}

export function r66aMonPal(b, c, a, cmd, ev, powMult, targets) {
const { monPal, ...rest } = a.effect;
const n = Math.min(MONPAL_MAX, monPalsOf(b, c));
const eff = { ...rest };
if (n > 0) {
eff.mult = (eff.mult || 1) * monPalMult(b, c, monPal);
ev.lines.push(`仲間の魔物${n}体も、一緒に攻撃！`);
ev.monPal = n;
}
b.applyAbility(c, { ...a, effect: eff }, cmd, ev, powMult, targets);
}
