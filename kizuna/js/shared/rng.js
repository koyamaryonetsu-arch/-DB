


export function makeRng(seed = Date.now()) {
let a = seed >>> 0;
const next = () => {
a = (a + 0x6D2B79F5) >>> 0;
let t = a;
t = Math.imul(t ^ (t >>> 15), t | 1);
t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rng = {
next,

int(min, max) { return min + Math.floor(next() * (max - min + 1)); },

float(min, max) { return min + next() * (max - min); },
chance(p) { return next() < p; },
pick(arr) { return arr[Math.floor(next() * arr.length)]; },

weighted(list, key = 'w') {
const total = list.reduce((s, e) => s + (e[key] ?? 1), 0);
let r = next() * total;
for (const e of list) {
r -= e[key] ?? 1;
if (r < 0) return e;
}
return list[list.length - 1];
},
shuffle(arr) {
const a = arr.slice();
for (let i = a.length - 1; i > 0; i--) {
const j = Math.floor(next() * (i + 1));
[a[i], a[j]] = [a[j], a[i]];
}
return a;
},
};
return rng;
}


export function hash2(x, y, seed = 0) {
let h = (x * 374761393 + y * 668265263 + seed * 2147483647) >>> 0;
h = Math.imul(h ^ (h >>> 13), 1274126177);
h = (h ^ (h >>> 16)) >>> 0;
return h / 4294967296;
}


export function valueNoise(x, y, seed = 0) {
const xi = Math.floor(x), yi = Math.floor(y);
const xf = x - xi, yf = y - yi;
const s = (t) => t * t * (3 - 2 * t);
const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed);
const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
const u = s(xf), v = s(yf);
return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x, y, seed = 0, octaves = 3) {
let sum = 0, amp = 1, freq = 1, norm = 0;
for (let i = 0; i < octaves; i++) {
sum += valueNoise(x * freq, y * freq, seed + i * 101) * amp;
norm += amp;
amp *= 0.5;
freq *= 2;
}
return sum / norm;
}
