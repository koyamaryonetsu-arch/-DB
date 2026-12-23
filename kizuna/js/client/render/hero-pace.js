







export const FRAMES = { walk: 8, run: 8, idle: 8, pose: 2 };
export const CYCLE_MS = { walk: 500, run: 370, idle: 3400 };

export const NEUTRAL = { walk: [0.3, 0.8], run: [0.2, 0.7] };
const SETTLE = 1.5; // 止まる ときの さいごの 1歩は すこし 速く
export const BLINK_HALF = 8, BLINK_SHUT = 9; // 立つ コマの つづき: はんぶん・とじる
const BLINK_AT = 70, BLINK_MS = [50, 90, 50]; // 息を はいた コマの 中で

function hash(s) {
let h = 2166136261;
for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
return h >>> 0;
}
const rnd = (seed, n) => (hash(`${seed}:${n}`) % 1000) / 1000;

export class HeroPace {
constructor() { this.m = new Map(); }



step(key, moving, time) {
let s = this.m.get(key);
const gap = s ? time - s.at : 0;
if (!s || gap < 0 || gap > 600) {
if (!s && this.m.size > 80) this.sweep(time);
const seed = hash(key);
s = { seed, act: 'idle', ph: 0, at: time, t0: time - rnd(seed, 0) * CYCLE_MS.idle, rate: 0.96 + rnd(seed, 1) * 0.08, side: seed & 1, breath: 0.9 + rnd(seed, 2) * 0.25, settle: false };
this.m.set(key, s);
}
const dt = Math.min(100, Math.max(0, time - s.at));
s.at = time;
if (moving) {
const act = moving === 'run' ? 'run' : 'walk';
if (s.act === 'idle') s.ph = NEUTRAL[act][s.side];
s.act = act;
s.settle = false;
s.ph = (s.ph + (dt / CYCLE_MS[act]) * s.rate) % 1;
} else if (s.act !== 'idle') {
const d = (dt / CYCLE_MS[s.act]) * s.rate * SETTLE;
const to = NEUTRAL[s.act].map((n) => (n - s.ph + 1) % 1);
if (Math.min(...to) <= d + 0.02 || Math.min(...to) > 0.48) {
s.act = 'idle';
s.t0 = time;
} else {
s.settle = true;
s.ph = (s.ph + d) % 1;
}
}
if (s.act !== 'idle') return { act: s.act, i: Math.floor(s.ph * FRAMES[s.act] + 1e-6) % FRAMES[s.act] };
const cyc = CYCLE_MS.idle * s.breath;
const el = Math.max(0, time - s.t0);
const n = Math.floor(el / cyc), u = el - n * cyc;
const i = Math.min(FRAMES.idle - 1, Math.floor((u / cyc) * FRAMES.idle));
if (i === 0 && n > 0 && rnd(s.seed, n + 10) < 0.8) {
let b = u - BLINK_AT - rnd(s.seed, n + 500) * 120;
if (b >= 0) {
if (b < BLINK_MS[0]) return { act: 'idle', i: BLINK_HALF };
b -= BLINK_MS[0];
if (b < BLINK_MS[1]) return { act: 'idle', i: BLINK_SHUT };
b -= BLINK_MS[1];
if (b < BLINK_MS[2]) return { act: 'idle', i: BLINK_HALF };
}
}
return { act: 'idle', i };
}

sweep(time) { for (const [k, s] of this.m) if (Math.abs(time - s.at) > 5000) this.m.delete(k); }
}


export function motionAt(act, i) {
if (act === 'idle' && i >= FRAMES.idle) return { act, t: 0, blink: i === BLINK_SHUT ? 2 : 1 };
return { act, t: i / FRAMES[act], blink: 0 };
}

export const frameCount = (act, dir) => FRAMES[act] + (act === 'idle' && dir !== 'up' ? 2 : 0);
