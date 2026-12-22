






const PART2_PREFIX = ['overworld_past', 'toki_shrine', 'toki_ruin', 'hoshimichi', 'tokei_', 'c7_', 'c7s_', 'c7i_', 'c8a_', 'c8b_', 'c8c_'];

PART2_PREFIX.push('c8r_');

export function isPart2Map(mapId, map = null) {
if (isPart3Map(mapId, map) || isPart4Map(mapId, map)) return false;
if (map && typeof map.past === 'boolean') return true;
const id = String(mapId || map?.id || '');
return PART2_PREFIX.some((p) => id.startsWith(p));
}



export const PART3_PREFIX = ['c9', 'c10', 'c11'];
export function isPart3Map(mapId, map = null) {
const id = String(mapId || map?.id || '');
return PART3_PREFIX.some((p) => id.startsWith(p));
}

export const isPart3Track = (id) => PART3_PREFIX.some((p) => String(id || '').startsWith(p));

export const PART3_BATTLE = 'battle3';





export const PART4_PREFIX = ['c12', 'c13', 'c14'];
export function isPart4Map(mapId, map = null) {
const id = String(mapId || map?.id || '');
return PART4_PREFIX.some((p) => id.startsWith(p));
}

export const isPart4Track = (id) => PART4_PREFIX.some((p) => String(id || '').startsWith(p));

export const PART4_BATTLE = 'battle4';



export function isStrongBattle({ mapId = '', boss = false, story = false, enemies = [], monsters = {} } = {}) {
if (boss) return false;
const id = String(mapId || '');
if (id.startsWith('tm_') || id.startsWith('sd_') || id === 'monarena') return true;
if (story) return true;
return enemies.some((e) => {
const m = monsters[e?.species];
return !!(m && (m.boss || m.tmBoss || m.phases));
});
}



export function battleBgm({ snapBgm = null, boss = false, story = false, mapId = '', map = null, enemies = [], monsters = {}, has = () => true } = {}) {
if (snapBgm && snapBgm !== 'battle') return snapBgm;
if (!snapBgm && boss) return 'boss';
if (isStrongBattle({ mapId, boss, story, enemies, monsters }) && has('battle_strong')) return 'battle_strong';

if (isPart4Map(mapId, map)) return has(PART4_BATTLE) ? PART4_BATTLE : 'battle';

if (isPart3Map(mapId, map)) return has(PART3_BATTLE) ? PART3_BATTLE : 'battle';
if (isPart2Map(mapId, map) && has('battle2')) return 'battle2';
return 'battle';
}



export const PINCH_ON = 0.25;
export const PINCH_OFF = 0.35;

export function hpRate(c) {
const hp = Number(c?.hp), max = Number(c?.maxHp);
if (!Number.isFinite(hp) || !Number.isFinite(max) || max <= 0) return null;
return Math.max(0, hp / max);
}


export const CLOCK_PINCH = 2;
export function clockPinch(list) {
return (list || []).some((c) => c && c.side === 'ally' && c.alive !== false && Number.isInteger(c.clock11) && c.clock11 <= CLOCK_PINCH);
}

export function forgetPinch(list) {
return (list || []).some((c) => c && c.side === 'enemy' && c.alive !== false && Number.isInteger(c.forget11b) && !c.c11bDown && (c.forgetMax11b || 3) - c.forget11b <= 1);
}
export function nextPinch(prev, allies) {
const rates = (allies || []).filter((c) => c && c.alive !== false && !c.dead && !c.fled).map(hpRate).filter((r) => r !== null);
if (!rates.length) return false;
if (rates.some((r) => r < PINCH_ON)) return true;
if (rates.every((r) => r >= PINCH_OFF)) return false;
return !!prev;
}




export const FORM_KEYS = ['slPhase', 'zen', 'c7form', 'c8form', 'c8hform', 'bwForm', 'kmForm', 'impForm'];
export function addFormKey(...keys) {
for (const k of keys) if (typeof k === 'string' && k && !FORM_KEYS.includes(k)) FORM_KEYS.push(k);
return FORM_KEYS;
}

addFormKey('gForm', 'slStage');


addFormKey('dawnStage');

export const C9A_CAVE_TRACK = 'c9a_cave';



addFormKey('pillarStage');

addFormKey('kingStage');
export const C9B_UNDER_TRACK = 'c9b_under';
export const C9B_PILLAR_FLAGS = ['c9_pillar1', 'c9_pillar2', 'c9_pillar3', 'c9_pillar4', 'c9_pillar5', 'c9_pillar6'];
export function pillarIntensity(stage) {
const n = Math.max(0, Math.min(C9B_PILLAR_FLAGS.length, Math.floor(Number(stage) || 0)));
return Math.round((DEPTH_MIN + ((1 - DEPTH_MIN) * n) / C9B_PILLAR_FLAGS.length) * 1000) / 1000;
}
export function pillarStageOf(game, hasFlag = () => false) {
for (const src of [game?.field, game]) {
let v = src?.pillarStage;
try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Math.max(0, Math.min(C9B_PILLAR_FLAGS.length, Math.floor(Number(v))));
}
let n = 0;
for (const f of C9B_PILLAR_FLAGS) {
try { if (hasFlag(f)) n++; } catch { /* */ }
}
return n;
}





addFormKey('flipStage');
export const C9C_PYRAMID_TRACK = 'c9c_pyramid';
export function flipStageOf(game) {
for (const src of [game?.field, game]) {
let v = src?.flipStage;
try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
if (v === true) return 1;
if (v === false) return 0;
if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Number(v) >= 1 ? 1 : 0;
}
return 0;
}




addFormKey('apartStage');


addFormKey('uzuraForm', 'eelForm');
export const C9D_LANE_TRACK = 'c9d_lane';
export function apartStageOf(game) {
for (const src of [game?.field, game]) {
let v = src?.apartStage;
try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
if (v === true) return 1;
if (v === false) return 0;
if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Number(v) >= 1 ? 1 : 0;
}
return 0;
}


export const C9D_SONG_TRACK = 'c9d_song';
export const SONG_STAGES = 7;
export function songStageOf(game) {
for (const src of [game?.field, game]) {
let v = src?.songStage;
try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
if (v !== null && v !== undefined && v !== false && Number.isFinite(Number(v))) return Math.max(1, Math.min(SONG_STAGES, Math.floor(Number(v))));
}
return 1;
}

export const FORM_KEYS0 = [];
export function addFormKey0(...keys) {
for (const k of keys) if (typeof k === 'string' && k && !FORM_KEYS0.includes(k)) FORM_KEYS0.push(k);
return FORM_KEYS0;
}
addFormKey0('muStage');





addFormKey0('lavaStage');
export const C10R_RUN_TRACK = 'c10r_run';
export const LAVA_STAGES = 4;
export function lavaStageOf(game) {
for (const src of [game?.field, game]) {
let v = src?.lavaStage;
try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
if (v === true) return LAVA_STAGES - 1;
if (v === false) return 0;
if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Math.max(0, Math.min(LAVA_STAGES - 1, Math.floor(Number(v))));
}
return 0;
}
export function lavaIntensity(stage) {
const n = Math.max(0, Math.min(LAVA_STAGES - 1, Math.floor(Number(stage) || 0)));
return Math.round((DEPTH_MIN + ((1 - DEPTH_MIN) * n) / (LAVA_STAGES - 1)) * 1000) / 1000;
}








addFormKey0('waterStage', 'alertStage');
export const C10B_BLUE_TRACK = 'c10b_blue';
export const C10B_WHITE_TRACK = 'c10b_white';
export const WATER_STAGES = 3;
export const ALERT_STAGES = 3;
function stageOf(game, key, n, dflt) {
for (const src of [game?.field, game]) {
let v = src?.[key];
try { if (typeof v === 'function') v = v.call(src); } catch { v = null; }
if (v === true) return n - 1;
if (v === false) return 0;
if (v !== null && v !== undefined && Number.isFinite(Number(v))) return Math.max(0, Math.min(n - 1, Math.floor(Number(v))));
}
return dflt;
}
export const waterStageOf = (game) => stageOf(game, 'waterStage', WATER_STAGES, 1);
export const alertStageOf = (game) => stageOf(game, 'alertStage', ALERT_STAGES, 0);
export function alertIntensity(stage) {
const n = Math.max(0, Math.min(ALERT_STAGES - 1, Math.floor(Number(stage) || 0)));
return [0.4, 0.7, 1][n];
}






addFormKey0('bridgeStage');
export const C10C_ISLES_TRACK = 'c10c_isles';
export const BRIDGE_STAGES = 6;
export const bridgeStageOf = (game) => stageOf(game, 'bridgeStage', BRIDGE_STAGES, 0);
export function bridgeIntensity(stage) {
const n = Math.max(0, Math.min(BRIDGE_STAGES - 1, Math.floor(Number(stage) || 0)));
return Math.round((n / (BRIDGE_STAGES - 1)) * 1000) / 1000;
}







addFormKey0('gateStage');
export const C10D_STAIRS_TRACK = 'c10d_stairs';
export const GATE_STAGES = 5;
export const gateStageOf = (game) => stageOf(game, 'gateStage', GATE_STAGES, 0);
export function gateIntensity(stage) {
const n = Math.max(0, Math.min(GATE_STAGES - 1, Math.floor(Number(stage) || 0)));
return Math.round((n / (GATE_STAGES - 1)) * 1000) / 1000;
}






addFormKey0('conStage');
export const C11A_ISLE_TRACK = 'c11a_isle';
export const CON_STAGES = 3;
export const conStageOf = (game) => stageOf(game, 'conStage', CON_STAGES, 0);
export function conIntensity(stage) {
const n = Math.max(0, Math.min(CON_STAGES - 1, Math.floor(Number(stage) || 0)));
return Math.round((n / (CON_STAGES - 1)) * 1000) / 1000;
}







addFormKey0('sideStage');
export const C11B_TOWER_TRACK = 'c11b_tower';
export const SIDE_STAGES = 2;
export const sideStageOf = (game) => stageOf(game, 'sideStage', SIDE_STAGES, 0);







addFormKey0('pairStage');
export const C11C_HALL_TRACK = 'c11c_hall';
export const PAIR_STAGES = 2;
export const pairStageOf = (game) => stageOf(game, 'pairStage', PAIR_STAGES, 0);
export function pairIntensity(stage) {
const n = Math.max(0, Math.min(PAIR_STAGES - 1, Math.floor(Number(stage) || 0)));
return Math.round((n / (PAIR_STAGES - 1)) * 1000) / 1000;
}







addFormKey0('towerStage');
export const C11D_TOWER_TRACK = 'c11d_tower';
export const TOWER_STAGES = 5;
export const towerStageOf = (game) => stageOf(game, 'towerStage', TOWER_STAGES, 0);
export function towerIntensity(stage) {
const n = Math.max(0, Math.min(TOWER_STAGES - 1, Math.floor(Number(stage) || 0)));
return Math.round((n / (TOWER_STAGES - 1)) * 1000) / 1000;
}



addFormKey('waidamForm');



addFormKey0('drinkStage');





export const SWARM_KEYS = ['batForm'];
export const SWARM_PHASE = 4;
const swarmFlag = (v) => v === true || (typeof v === 'number' && v >= 1) || (typeof v === 'string' && v !== '' && v !== '0' && v !== 'false');
export function swarmOn(enemies = []) {
return (enemies || []).some((e) => e && e.side !== 'ally' && SWARM_KEYS.some((k) => swarmFlag(e[k])));
}




export const WHIRL_KEYS = ['whirl'];
export function whirlOn(enemies = []) {
return (enemies || []).some((e) => e && e.side !== 'ally' && WHIRL_KEYS.some((k) => swarmFlag(e[k])));
}
export function swarmPhase(phase, on) {
const n = Math.max(0, Math.min(3, Math.floor(Number(phase) || 0)));
return on ? SWARM_PHASE + n : Math.max(0, Math.floor(Number(phase) || 0));
}




export const SEAL_KEYS = ['stolenSeals'];
export const SEAL_MAX = 4;

export function sealsOf(enemies = []) {
let n = null;
for (const e of enemies || []) {
if (!e || e.side === 'ally') continue;
for (const k of SEAL_KEYS) {
if (e[k] === null || e[k] === undefined || e[k] === '') continue;
const v = Number(e[k]);
if (Number.isFinite(v)) n = Math.max(n ?? 0, Math.max(0, Math.min(SEAL_MAX, Math.floor(v))));
}
}
return n;
}
export function sealPhase(phase, seals) {
const n = Math.max(0, Math.floor(Number(phase) || 0));
return seals === null || seals === undefined ? n : Math.min(7, Math.min(3, n) + seals);
}


function formStage(c) {
let n = null;
for (const k of FORM_KEYS) {
const v = Number(c[k]);
if (Number.isFinite(v) && v >= 1) n = Math.max(n ?? 0, v - 1);
}
for (const k of FORM_KEYS0) {
if (c[k] === null || c[k] === undefined || c[k] === '') continue;
const v = Number(c[k]);
if (Number.isFinite(v) && v >= 0) n = Math.max(n ?? 0, Math.floor(v));
}
if (c.p2) n = Math.max(n ?? 0, 1);
return n;
}


export function bossStage(c, monsters = {}) {
if (!c) return 0;
const form = formStage(c);
const r = hpRate(c);
const phases = monsters[c.species]?.phases;
let hp = 0;
if (r !== null) {
if (Array.isArray(phases) && phases.length) hp = phases.filter((p) => Number.isFinite(p?.hpBelow) && r < p.hpBelow).length;
else if (form === null) hp = r < 0.5 ? 1 : 0;
}
return Math.max(0, Math.min(3, Math.max(form ?? 0, hp)));
}



export function battlePhase({ boss = false, enemies = [], monsters = {}, prev = 0 } = {}) {
if (!boss) return 0;
const live = enemies.filter((e) => e && e.side !== 'ally' && e.alive !== false);
let list = live.filter((e) => e.boss || monsters[e.species]?.boss);
if (!list.length && live.length) list = [live.reduce((a, b) => ((Number(b.maxHp) || 0) > (Number(a.maxHp) || 0) ? b : a))];
let n = 0;
for (const e of list) n = Math.max(n, bossStage(e, monsters));
return Math.max(prev || 0, n);
}




export function floorKey(id) {
const s = String(id || '').replace(/_(now|past)$/, '');
let m = /^(.*?)_(top|boss)$/.exec(s);
if (m) return { group: m[1], n: Infinity };
m = /^(.*?)_?b?(\d+)f?$/.exec(s);
if (m && m[1]) return { group: m[1].replace(/_$/, ''), n: Number(m[2]) };
return null;
}



export function buildFloorIndex(maps) {
const groups = new Map();
for (const m of maps || []) {
if (!m || m.kind !== 'dungeon') continue;
const k = floorKey(m.id);
if (!k) continue;
const g = `${k.group}|${m.past === true ? 'past' : 'now'}`;
if (!groups.has(g)) groups.set(g, []);
groups.get(g).push({ id: m.id, n: k.n });
}
const out = new Map();
for (const list of groups.values()) {
const ns = [...new Set(list.map((x) => x.n))].sort((a, b) => a - b);
for (const x of list) out.set(x.id, { floor: ns.indexOf(x.n) + 1, floors: ns.length });
}
return out;
}



export const DEPTH_MIN = 0.4;
export function depthIntensity(floor, floors) {
const f = Number(floor), n = Number(floors);
if (!Number.isFinite(f) || !Number.isFinite(n) || n <= 2 || f < 1) return 1;
const v = DEPTH_MIN + ((1 - DEPTH_MIN) * (Math.min(f, n) - 1)) / (n - 1);
return Math.round(v * 1000) / 1000;
}



export const HALL_TRACK = 'c8r_hall';
export const HALL_WING_FLAGS = ['c8w_moon', 'c8w_fire', 'c8w_iron', 'c8w_ice'];
export function hallIntensity(hasFlag = () => false) {
let n = 0;
for (const f of HALL_WING_FLAGS) {
try { if (hasFlag(f)) n++; } catch { /* */ }
}
return Math.round((DEPTH_MIN + ((1 - DEPTH_MIN) * n) / HALL_WING_FLAGS.length) * 1000) / 1000;
}


export function floorOf(mapId, map, index) {
if (map?.tm && Number.isFinite(map.tm.floor) && Number.isFinite(map.tm.floors)) return { floor: map.tm.floor, floors: map.tm.floors };
return index?.get(mapId) || null;
}



export function timeOfDayFor({ inBattle = false, kind = 'field', indoor = false, night = false, hasNightTrack = false } = {}) {
if (inBattle || kind !== 'field' || indoor || hasNightTrack) return 'day';
return night ? 'night' : 'day';
}


export function underRoof(map, x, y) {
for (const r of map?.roofs || []) {
if (x >= r.x + 1 && x < r.x + r.w - 1 && y >= r.y + 1 && y < r.y + r.h) return true;
}
return false;
}



export const AMBIENCE_BY_AREA = {

'カモメ港': 'waves', 'ナギの村': 'waves',

'ルミナの町': 'market', '王都サファラ': 'market', '緑の王国': 'market',

'竜守りの村': 'wind', '温泉の里ユノハ': 'wind', '鉱山の町カナトコ': 'wind', '白雪の里': 'wind',
'ハネノの町': 'wind', '星読みの里': 'wind', '砂の港ドゥナ': 'wind',
};


export const AMBIENCE_BY_MAP = {

peak3: 'fire',
sea: 'waves', c7s_sea: 'waves', sea_cave: 'waves',
north: 'wind', c7i_snow: 'wind', kumoi: 'wind', hanono: 'wind', hoshiyomi: 'wind',
peak1: 'wind', peak5: 'wind', peak_top: 'wind',
};


const DRIP_BGM = new Set(['cave', 'mine']);
const DRIP_MAPS = new Set(['north_well', 'ice_cave1', 'ice_cave2', 'peak2', 'peak4']);


export function ambienceFor({ mapId = '', map = null, area = '', weather = null } = {}) {
if (area && Object.prototype.hasOwnProperty.call(AMBIENCE_BY_AREA, area)) return AMBIENCE_BY_AREA[area];
if (weather === 'rain') return 'rain';
if (Object.prototype.hasOwnProperty.call(AMBIENCE_BY_MAP, mapId)) return AMBIENCE_BY_MAP[mapId];
if (weather === 'blizzard' || weather === 'sandstorm') return 'wind';
if (map?.kind === 'dungeon' && !map.indoor && (DRIP_MAPS.has(mapId) || (DRIP_BGM.has(map.bgm) && !String(mapId).startsWith('fq_')))) return 'cave_drip';
return null;
}




export class SceneAudio {
constructor(audio, { tracks = {}, maps = null, monsters = {} } = {}) {
this.audio = audio;
this.tracks = tracks;
this.maps = maps;
this.monsters = monsters;
this.floorIndex = null;
this.music = undefined;
this.sent = {};
this.amb = undefined;
this.pinch = false;
this.phase = 0;
this.nextField = 0;
}

has(id) { return !!this.tracks?.[id]; }

floors() {
if (!this.floorIndex) this.floorIndex = buildFloorIndex(this.maps ? Object.values(this.maps) : []);
return this.floorIndex;
}


watchTrack() {
const m = this.audio.music || null;
if (m === this.music) return false;
this.music = m;
this.sent = {};
return true;
}

send(key, value, call) {
if (this.sent[key] === value) return;
this.sent[key] = value;
call(value);
}

setAmbience(id) {
const v = id || null;
if (this.amb === v) return;
this.amb = v;
if (v) this.audio.playAmbience(v);
else this.audio.stopAmbience();
}


battleTrack({ snap = {}, boss = false, story = false, mapId = '', map = null } = {}) {
return battleBgm({ snapBgm: snap.bgm || null, boss, story, mapId, map, enemies: (snap.combatants || []).filter((c) => c.side === 'enemy'), monsters: this.monsters, has: (id) => this.has(id) });
}


battleStart() {
this.pinch = false;
this.phase = 0;
this.watchTrack();
this.setAmbience(null);
this.send('tod', 'day', (v) => this.audio.setTimeOfDay(v));
}


battleTick({ combatants = [], boss = false, ended = false } = {}) {
this.watchTrack();
if (ended) return this.battleEnd();
const list = [...combatants];
this.pinch = nextPinch(this.pinch, list.filter((c) => c.side === 'ally'));


const hot = clockPinch(list) || forgetPinch(list);
this.phase = battlePhase({ boss, enemies: list.filter((c) => c.side === 'enemy'), monsters: this.monsters, prev: this.phase });
this.send('pinch', this.pinch || hot, (v) => this.audio.setPinch(v));

const foes = list.filter((c) => c.side === 'enemy');

const seals = sealsOf(foes);
const sent = seals !== null ? sealPhase(this.phase, seals) : swarmPhase(this.phase, swarmOn(foes) || whirlOn(foes));
if (boss) this.send('phase', sent, (v) => this.audio.setPhase(v));
}

battleEnd() {
this.pinch = false;
this.send('pinch', false, (v) => this.audio.setPinch(v));
}



fieldApply(st) {
this.watchTrack();
const id = this.audio.music?.id || null;

if (id && id === st.areaTrack) this.send('intensity', st.intensity, (v) => this.audio.setIntensity(v));

else if (id === C10R_RUN_TRACK && st.lavaIntensity !== null && st.lavaIntensity !== undefined) this.send('intensity', st.lavaIntensity, (v) => this.audio.setIntensity(v));

else if (id === C10B_WHITE_TRACK && st.alertIntensity !== null && st.alertIntensity !== undefined) this.send('intensity', st.alertIntensity, (v) => this.audio.setIntensity(v));

else if (id === C10C_ISLES_TRACK && st.bridgeIntensity !== null && st.bridgeIntensity !== undefined) this.send('intensity', st.bridgeIntensity, (v) => this.audio.setIntensity(v));

else if (id === C10D_STAIRS_TRACK && st.gateIntensity !== null && st.gateIntensity !== undefined) this.send('intensity', st.gateIntensity, (v) => this.audio.setIntensity(v));

else if (id === C11A_ISLE_TRACK && st.conIntensity !== null && st.conIntensity !== undefined) this.send('intensity', st.conIntensity, (v) => this.audio.setIntensity(v));

else if (id === C11C_HALL_TRACK && st.pairIntensity !== null && st.pairIntensity !== undefined) this.send('intensity', st.pairIntensity, (v) => this.audio.setIntensity(v));

else if (id === C11D_TOWER_TRACK && st.towerIntensity !== null && st.towerIntensity !== undefined) this.send('intensity', st.towerIntensity, (v) => this.audio.setIntensity(v));

if (id && id === st.areaTrack && st.phase !== null && st.phase !== undefined) this.send('phase', st.phase, (v) => this.audio.setPhase(v));

else if (id === C9D_SONG_TRACK && st.songPhase !== null && st.songPhase !== undefined) this.send('phase', st.songPhase, (v) => this.audio.setPhase(v));
else if (id === C10R_RUN_TRACK && st.lavaPhase !== null && st.lavaPhase !== undefined) this.send('phase', st.lavaPhase, (v) => this.audio.setPhase(v));

else if (id === C10B_BLUE_TRACK && st.waterPhase !== null && st.waterPhase !== undefined) this.send('phase', st.waterPhase, (v) => this.audio.setPhase(v));
else if (id === C10B_WHITE_TRACK && st.alertPhase !== null && st.alertPhase !== undefined) this.send('phase', st.alertPhase, (v) => this.audio.setPhase(v));

else if (id === C10D_STAIRS_TRACK && st.gatePhase !== null && st.gatePhase !== undefined) this.send('phase', st.gatePhase, (v) => this.audio.setPhase(v));

else if (id === C11B_TOWER_TRACK && st.sidePhase !== null && st.sidePhase !== undefined) this.send('phase', st.sidePhase, (v) => this.audio.setPhase(v));
this.send('tod', st.tod, (v) => this.audio.setTimeOfDay(v));

this.setAmbience(id && id === st.areaTrack ? st.ambience : null);
}


fieldState(game) {
const f = game.field;
const map = f.map;
const mapId = f.mapId;
const x = Math.floor(f.me.x), y = Math.floor(f.me.y);
const hasFlag = (fl) => f.hasFlag(fl);
const areaTrack = f.areaBgm();
const sky = game.sky;
const night = f.nightOverride !== null && f.nightOverride !== undefined ? !!f.nightOverride : !!sky?.isNight?.();
let hasNightTrack = false;
if (map.bgmAt) {
try { hasNightTrack = map.bgmAt(x, y, true, hasFlag) !== map.bgmAt(x, y, false, hasFlag); } catch { /* */ }
}
let intensity = 1;
if (areaTrack === HALL_TRACK) intensity = hallIntensity(hasFlag);
else if (areaTrack === C9B_UNDER_TRACK) intensity = pillarIntensity(pillarStageOf(game, hasFlag));
else if (areaTrack === C10R_RUN_TRACK) intensity = lavaIntensity(lavaStageOf(game));
else if (areaTrack === C10B_WHITE_TRACK) intensity = alertIntensity(alertStageOf(game));
else if (areaTrack === C10C_ISLES_TRACK) intensity = bridgeIntensity(bridgeStageOf(game));
else if (areaTrack === C10D_STAIRS_TRACK) intensity = gateIntensity(gateStageOf(game));
else if (areaTrack === C11A_ISLE_TRACK) intensity = conIntensity(conStageOf(game));

else if (areaTrack === C11B_TOWER_TRACK) intensity = 1;

else if (areaTrack === C11C_HALL_TRACK) intensity = pairIntensity(pairStageOf(game));

else if (areaTrack === C11D_TOWER_TRACK) intensity = towerIntensity(towerStageOf(game));
else if (map.kind === 'dungeon' && areaTrack === map.bgm) {
const fl = floorOf(mapId, map, this.floors());
if (fl) intensity = depthIntensity(fl.floor, fl.floors);
}

let phase = areaTrack === C9C_PYRAMID_TRACK ? flipStageOf(game) : null;

if (areaTrack === C9D_LANE_TRACK) phase = apartStageOf(game);
else if (areaTrack === C9D_SONG_TRACK) phase = songStageOf(game) - 1;
else if (areaTrack === C10R_RUN_TRACK) phase = lavaStageOf(game);
else if (areaTrack === C10B_BLUE_TRACK) phase = waterStageOf(game);
else if (areaTrack === C10B_WHITE_TRACK) phase = alertStageOf(game);
else if (areaTrack === C10D_STAIRS_TRACK) phase = gateStageOf(game);
else if (areaTrack === C11B_TOWER_TRACK) phase = sideStageOf(game);
const songPhase = songStageOf(game) - 1;

const lavaPhase = lavaStageOf(game);

const waterPhase = waterStageOf(game);
const alertPhase = alertStageOf(game);

const bridgePhase = bridgeStageOf(game);

const gatePhase = gateStageOf(game);
let area = '';
try { area = f.areaName(); } catch { /* */ }
let weather = null;
try { weather = f.weatherKind(); } catch { /* */ }
const indoor = !!map.indoor || (!sky?.flying && underRoof(map, f.me.x, f.me.y));
return {
areaTrack,
intensity,
phase,
songPhase,
lavaPhase,
lavaIntensity: lavaIntensity(lavaPhase),
waterPhase,
alertPhase,
alertIntensity: alertIntensity(alertPhase),
bridgeIntensity: bridgeIntensity(bridgePhase),
gatePhase,
gateIntensity: gateIntensity(gatePhase),

conIntensity: conIntensity(conStageOf(game)),

sidePhase: sideStageOf(game),

pairIntensity: pairIntensity(pairStageOf(game)),

towerIntensity: towerIntensity(towerStageOf(game)),
tod: timeOfDayFor({ kind: map.kind, indoor, night, hasNightTrack }),
ambience: ambienceFor({ mapId, map, area, weather }),
};
}


syncField(game, now = 0, force = false) {
const changed = (this.audio.music || null) !== this.music;
if (!force && !changed && now < this.nextField) return;
this.nextField = now + 250;
this.fieldApply(this.fieldState(game));
}
}
