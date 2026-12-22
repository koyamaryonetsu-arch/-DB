










export const DAY_MS = 20 * 60 * 1000;
export const DUSK_FROM = 0.6;
export const NIGHT_FROM = 0.7;
export const NIGHT_TO = 0.95;
export const DAY_FROM = 0.05;

export const REST_TO = { morning: 0.02, night: 0.72, noon: 0.23 };

export const PHASE_NAMES = { dawn: '明け方', day: '昼', dusk: '夕方', night: '夜' };

const mod = (a, n) => ((a % n) + n) % n;

export function dayFrac(now, shift = 0) {
return mod(now + (Number(shift) || 0), DAY_MS) / DAY_MS;
}

export function phaseOf(frac) {
if (frac < DAY_FROM || frac >= NIGHT_TO) return 'dawn';
if (frac < DUSK_FROM) return 'day';
if (frac < NIGHT_FROM) return 'dusk';
return 'night';
}


export function isNightFrac(frac) {
return frac >= NIGHT_FROM && frac < NIGHT_TO;
}



export const NOON_FROM = 5 / 24;
export const NOON_TO = 7 / 24;
export function isNoonFrac(frac) {
return frac >= NOON_FROM && frac < NOON_TO;
}

export function sunSide(frac) {
if (frac < DAY_FROM || frac >= DUSK_FROM) return null;
if (frac < NOON_FROM) return 'am';
if (frac < NOON_TO) return 'noon';
return 'pm';
}


export function timeFlag(f, frac) {
if (f === '@night') return isNightFrac(frac);
if (f === '@noon' || f === '@am' || f === '@pm') return sunSide(frac) === f.slice(1);

if (f === '@fireA' || f === '@fireB') return firePhase(frac) === (f === '@fireA' ? 0 : 1);
return false;
}

export const FIRE_HALF = 2400;
export function firePhase(frac) {
return Math.floor((mod(frac, 1) * DAY_MS) / FIRE_HALF + 1e-6) % 2;
}


export function darkness(frac) {
if (frac >= DAY_FROM && frac < DUSK_FROM) return 0;
if (frac >= DUSK_FROM && frac < NIGHT_FROM) return (frac - DUSK_FROM) / (NIGHT_FROM - DUSK_FROM);
if (frac >= NIGHT_FROM && frac < NIGHT_TO) return 1;

const t = frac >= NIGHT_TO ? frac - NIGHT_TO : frac + (1 - NIGHT_TO);
return Math.max(0, 1 - t / (1 - NIGHT_TO + DAY_FROM));
}


export function clockHour(frac) {
return Math.floor(mod(6 + frac * 24, 24));
}


export function restShift(now, shift, until) {
const target = REST_TO[until] ?? REST_TO.morning;
const cur = dayFrac(now, shift);
let step = mod(target - cur, 1);
if (step < 0.01) step += 1; // もう その 時間なら つぎの 日の その 時間
return Math.round(mod((Number(shift) || 0) + step * DAY_MS, DAY_MS));
}



export function clockOwner(world, s) {
return world.hostOf?.(s) || s;
}

export function clockShiftOf(world, s) {
return Number(clockOwner(world, s)?.char?.timeShift) || 0;
}

export function fracFor(world, s) {
return dayFrac(world.now(), clockShiftOf(world, s));
}


export function isNightFor(world, s) {
return isNightFrac(fracFor(world, s));
}


export function isNoonFor(world, s) {
return isNoonFrac(fracFor(world, s));
}


export function advanceClock(world, s, until) {
const owner = clockOwner(world, s);
if (!owner?.char) return 0;
const shift = restShift(world.now(), owner.char.timeShift, until);
owner.char.timeShift = shift;
world.markDirty?.();
return shift;
}
