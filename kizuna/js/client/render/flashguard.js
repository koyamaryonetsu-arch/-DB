







export const FLASH_GAP = 640;

export const FLASH_JOIN = 40;

export const SOFT_A = 0.07;
const SOFT_IN = 90, SOFT_OUT = 260;

export class FlashGuard {
constructor() {
this.now = 0;
this.last = -1e9;
this.soft = null;
}


tick(dt) {
this.now += dt;
const s = this.soft;
if (s && (s.age += dt) > SOFT_IN + s.hold + SOFT_OUT) this.soft = null;
}


free(at = this.now) { return at - this.last >= FLASH_GAP || at - this.last < FLASH_JOIN; }


ask(color = '#ffffff', ms = 120) {
if (this.take()) return true;
this.soften(color, ms);
return false;
}


take() {
if (!this.free()) return false;
if (this.now - this.last >= FLASH_GAP) this.last = this.now;
return true;
}


soften(color, ms = 120) {
const hold = Math.min(200, ms);
const s = this.soft;
if (s) {
if (s.age > SOFT_IN && s.age <= SOFT_IN + s.hold) s.hold = Math.min(600, s.age - SOFT_IN + hold);
return;
}
this.soft = { color, age: 0, hold };
}

get softA() {
const s = this.soft;
if (!s) return 0;
if (s.age < SOFT_IN) return SOFT_A * (s.age / SOFT_IN);
return SOFT_A * Math.min(1, 1 - (s.age - SOFT_IN - s.hold) / SOFT_OUT);
}
}



export function skyLit(p, fx, want) {
if (want && !p.litWant) p.lit = fx?.guard ? fx.guard.take() : true;
p.litWant = want;
return want && !!p.lit;
}


const TINT_IN = 100, TINT_OUT = 300;
export function tintStep(now, to, dt) {
if (!to) {
if (!now) return null;
const a = now[3] - (dt / TINT_OUT) * Math.max(0.3, now[4] ?? now[3]);
return a > 0.004 ? [now[0], now[1], now[2], a, now[4] ?? now[3]] : null;
}
if (!now) now = [to[0], to[1], to[2], 0];
const k = Math.min(1, dt / TINT_IN * 1.6);
return [0, 1, 2, 3].map((i) => now[i] + (to[i] - now[i]) * k).concat(to[3]);
}




export const BLINK_AREA = 0.1; // 画面の この わりあいより 大きければ「大きな 敵」
const PULSE_MS = 190;


export function hitWhite(guard, c, calm) {
if (!(c.flash > 0)) { c.flash0 = 0; return 0; }
if (!calm) return Math.floor(c.flash / 60) % 2 === 0 ? 1 : 0;
if (c.flash > (c.flash0 || 0)) {

const full = guard.take();
if (full || !(guard.now - (c.pulseAt ?? -1e9) < PULSE_MS)) { c.pulseAt = guard.now; c.pulseA = full ? 0.85 : 0.14; }
}
c.flash0 = c.flash;
return Math.max(0, c.pulseA * (1 - (guard.now - c.pulseAt) / PULSE_MS));
}
