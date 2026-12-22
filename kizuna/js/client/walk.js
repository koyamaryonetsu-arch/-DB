










export const NUDGE_SLANT = 0.58;

export const NUDGE_MINOR = 0.3;




export function nudgeStep(boxFree, axis, me, dirSign, sp, pref = 0) {
const order = pref < 0 ? [-1, 1] : [1, -1];


const look = dirSign * Math.max(0.1, sp);
for (const off of [0.2, 0.35]) {
for (const s of order) {
if (axis === 'y') {
if (boxFree(me.x + look, me.y + s * off)) {
const step = Math.min(sp, off) * s;
if (boxFree(me.x, me.y + step)) { me.y += step; return true; }
}
} else if (boxFree(me.x + s * off, me.y + look)) {
const step = Math.min(sp, off) * s;
if (boxFree(me.x + step, me.y)) { me.x += step; return true; }
}
}
}
return false;
}


export function nudgeOk(major, minor) {
return Math.abs(minor) < NUDGE_MINOR || Math.abs(minor) <= Math.abs(major) * NUDGE_SLANT;
}



export function walkStep(boxFree, me, ix, iy, sp) {
const len = Math.hypot(ix, iy) || 1;
const dx = (ix / len) * sp, dy = (iy / len) * sp;
let moved = false;
if (boxFree(me.x + dx, me.y)) { me.x += dx; moved = true; }
else if (nudgeOk(ix, iy)) moved = nudgeStep(boxFree, 'y', me, ix > 0 ? 1 : -1, sp, Math.sign(iy)) || moved;
if (boxFree(me.x, me.y + dy)) { me.y += dy; moved = true; }
else if (nudgeOk(iy, ix)) moved = nudgeStep(boxFree, 'x', me, iy > 0 ? 1 : -1, sp, Math.sign(ix)) || moved;
return moved;
}
