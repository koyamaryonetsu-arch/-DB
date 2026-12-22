







export const POW_SPAN = 150; // めやすから ＋150 で 2倍
export const OVER_RATE = 1 / 3; // 頭打ちの あとの のびの 速さ
export const OVER_MAX = 1; // 頭打ちの あとに 足す 分の 上限


export const growsAfterCap = (c) => !!c && c.side === 'ally' && !c.flip;


export function powScaleOf(pow, e, grow = false) {
const x = ((pow || 0) - (e?.thr ?? 20)) / POW_SPAN;
const cap = e?.scaleCap ?? 1;
let k = 1 + Math.max(0, Math.min(cap, x));
if (grow && e?.scaleCap == null) k += Math.min(OVER_MAX, Math.max(0, x - cap) * OVER_RATE);
return k;
}



export const powScaleDual = (pow, e) => powScaleOf(pow, e, false);


export const powScaleFor = (c, pow, e) => (e?.dualEst ? powScaleDual(pow, e) : powScaleOf(pow, e, growsAfterCap(c)));
