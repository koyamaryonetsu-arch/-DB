



export function rivalSigEffect(b, c, a, eff, ev, targets) {
for (const t of targets) {
if (!t.alive) continue;
const k = t.defending ? (eff.guard ?? 0.45) : (eff.hit ?? 1.15);
const res = eff.element ? (t.resist?.[eff.element] ?? 1) : 1;
let dmg = t.maxHp * k * res * b.rng.float(0.94, 1.06);
if (c?.dmgRate > 0) dmg /= c.dmgRate;
b.damage(c, t, Math.max(1, Math.round(dmg)), ev, { element: eff.element || 'phys' });
}
b.afterDamage(c, ev, eff.element || 'phys');
}
