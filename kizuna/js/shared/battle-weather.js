

















export const WEATHER_UP = 1.3;
export const WEATHER_DOWN = 0.7;

export const WEATHER_TURNS = 10;
export const WEATHER_KINDS = {
sun: { name: '晴れ', up: ['fire', 'light'], down: ['water', 'ice'], line: '空が、からりと晴れ渡った！' },
rain: { name: '雨', up: ['water'], down: ['fire'], heal: 1.25, line: '空が雲におおわれ、ざあざあと雨が降り出した！' },
thunder: { name: 'かみなり', up: ['bolt', 'wind'], down: [], line: '空に黒い雲がうずまき、ゴロゴロと雷が鳴りだした！' },
};

export const WEATHER_CYCLE = ['sun', 'rain', 'thunder'];
const EL_NAMES = { fire: '炎', ice: '氷', water: '水', wind: '風', blast: '爆発', bolt: '雷', light: '光', dark: '闇' };
const SIDE_NAMES = { ally: '味方', enemy: '敵' };
const other = (side) => (side === 'enemy' ? 'ally' : 'enemy');


export function setWeather(battle, kind, turns = WEATHER_TURNS, side = 'ally', by = null) {
if (!battle || !WEATHER_KINDS[kind]) return null;
const left = Math.max(1, Math.round(Number.isFinite(turns) ? turns : WEATHER_TURNS));
battle.weather = { kind, side: side === 'enemy' ? 'enemy' : 'ally', left, by };
return battle.weather;
}

export function clearWeather(battle) {
if (battle) battle.weather = null;
}


export function weatherMult(battle, side, element) {
const w = battle?.weather;
if (!w || !element || element === 'phys') return 1;
const k = WEATHER_KINDS[w.kind];
if (!k) return 1;
const mine = side === w.side;
if (element === 'heal') return mine && k.heal ? k.heal : 1;
if (k.up.includes(element)) return mine ? WEATHER_UP : WEATHER_DOWN;
if (k.down.includes(element)) return mine ? 1 : WEATHER_DOWN;
return 1;
}


export function weatherSnap(battle) {
const w = battle?.weather;
return w ? { kind: w.kind, side: w.side, left: w.left } : null;
}


export function weatherLines(kind, side) {
const k = WEATHER_KINDS[kind];
if (!k) return [];
const own = SIDE_NAMES[side] || '味方', opp = SIDE_NAMES[other(side)];
const names = (list) => list.map((el) => EL_NAMES[el] || el).join('と');
const weak = [...k.up, ...k.down];
const out = [k.line, `${own}の${names(k.up)}の力が強くなり、${opp}の${names(weak)}の力が弱くなった！`];
if (k.heal) out.push(`${own}の回復の力も上がった！`);
return out;
}


export function weatherTick(battle, c, ev) {
const w = battle?.weather;
if (!w || !c || c.side !== w.side) return;
w.left--;
if (w.left > 0) return;
battle.weather = null;
ev?.lines?.push(`${WEATHER_KINDS[w.kind]?.name || '天気'}がおさまり、空が元にもどった。`);
if (ev) ev.weather = null;
}


export function weatherDamage(battle, c, t, dmg, info = {}) {
if (!(dmg > 0) || !c) return dmg;
const m = weatherMult(battle, c.side, info.element);
return m === 1 ? dmg : Math.max(1, Math.round(dmg * m));
}


export function changeWeather(b, c, kind, turns, ev) {
const w = b.weather;
if (w && w.kind === kind && w.side === c.side) {
w.left = Math.max(w.left, Math.round(turns ?? WEATHER_TURNS));
ev.lines.push(`${WEATHER_KINDS[kind].name}の天気が、もっと長く続くようになった！`);
} else {
setWeather(b, kind, turns ?? WEATHER_TURNS, c.side, c.id);
ev.lines.push(...weatherLines(kind, c.side));
}
ev.weather = weatherSnap(b);
}


export function nextWeather(b, c, first = 'thunder') {
const w = b?.weather;
if (!w) return first;
if (w.side !== c.side) return w.kind;
return WEATHER_CYCLE[(WEATHER_CYCLE.indexOf(w.kind) + 1) % WEATHER_CYCLE.length];
}


export const SKILL_WEATHER_TURNS = 6;
export function skillWeather(b, c, a, ev) {
if (!a?.setWeather || !WEATHER_KINDS[a.setWeather] || !c?.alive) return;
changeWeather(b, c, a.setWeather, SKILL_WEATHER_TURNS, ev);
}


export function weatherEffect(b, c, a, eff, ev, targets = [], powMult = 1) {
switch (eff.type) {
case 'weather': {
if (!WEATHER_KINDS[eff.kind]) return true;
changeWeather(b, c, eff.kind, eff.turns, ev);
return true;
}
case 'weatherStrike': {
const stolen = b.weather && b.weather.side !== c.side;
const kind = nextWeather(b, c, eff.first);
if (stolen) ev.lines.push(`${SIDE_NAMES[other(c.side)]}の${WEATHER_KINDS[kind].name}を、${c.name}がうばいとった！`);
changeWeather(b, c, kind, eff.turns, ev);
const element = WEATHER_KINDS[kind].up[0];
for (const t of targets) if (t.alive) b.magicHit(c, t, { ...eff, type: 'magic', element }, ev, powMult);
b.afterDamage(c, ev, element);
if (ev.fx) ev.fx.element = element;
return true;
}
default: return false;
}
}
