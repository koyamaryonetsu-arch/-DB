



import { atbRate } from './battle.js?v=9cac4326539a';

export const LAB_BIG = 'm_old_flare';

export function labPlan(b, c) {
if (c.side !== 'ally' || !b.knowsLab) return null;
const mine = 100 / atbRate(c);
const big = b.aliveEnemies().find((e) => e.telegraph === LAB_BIG);
if (big && (100 - big.atb) / atbRate(big) <= mine) return { type: 'defend' };
return null;
}


export function labIgnored(b, f) {
return !!b.labNaive && f.telegraph === LAB_BIG;
}
