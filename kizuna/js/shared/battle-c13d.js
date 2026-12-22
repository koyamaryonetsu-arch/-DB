






























import { MONSTERS } from './data/monsters.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import { POCKET_NAME, MUSA_NAME, KOJI_NAME, NYANJI_NAME, SHADOW_NAME, C13D_TOOL_KINDS, C13D_SEALS } from './data/monsters-c13d.js?v=a8f9a6908581';
import { TOOL, USE, REACH, STEAL, FLINCH } from './data/abilities-c13d.js?v=a8f9a6908581';
import { pickPeople } from './battle-c9a.js?v=a8f9a6908581';
import { peopleOf10 } from './battle-c10a.js?v=a8f9a6908581';

export { TOOL, USE, REACH, STEAL, FLINCH };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);


export const TOOLS = {
bread: { name: '大きなパン', kingdom: '食べ物の国', show: '大きなパンを出した', aim: 'パンで、回復するつもりだ', use: '大きなパンを、むしゃむしゃ食べた' },
lamp: { name: 'ランプ', kingdom: '明かりの国', show: 'ランプを掲げた', aim: 'まぶしい光で、目くらましをするつもりだ', use: 'ランプを、ぴかーっと光らせた' },
mill: { name: '風車の羽', kingdom: '風の国', show: '風車の羽を回した', aim: '風の力で、素早くなるつもりだ', use: '風車の羽を、びゅんびゅん回した' },
flask: { name: '水筒', kingdom: '水の国', show: '水筒を振った', aim: '水のまくで、守りを固めるつもりだ', use: '水筒の水を、ぱしゃっとまいた' },
};

export const SEALS = {
water: { name: '水', power: '回復', line: '水のしるしの力で、影の体が、少しずつもどっていく！' },
harvest: { name: '実り', power: '攻撃', line: '実りのしるしの力で、影の攻撃が、強くなった！' },
light: { name: '明かり', power: '目くらまし', line: '明かりのしるしの力で、影が、まぶしい光を放つようになった！' },
wind: { name: '風', power: '素早さ', line: '風のしるしの力で、影が、素早くなった！' },
};


export function c13dConf(species, b = null) {
const c = MONSTERS[species]?.c13d || {};
const pick = pickPeople(c, b, peopleOf10);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
kind: c.kind, role: c.role,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
pow: pick('pow', 1),
tool: { first: 2, every: 3, wait: 260, drop: 0.25, heal: 0.2, blind: 0.55, agi: 1.5, def: 1.6, acts: 4, ...(c.tool || {}) },
seal: powSeal({ first: 2, every: 3, wait: 300, stop: 0.07, heal: 0.03, atk: 1.2, blind: 0.5, spd: 1.2, full: 0.06, ...(c.seal || {}) }, pick('pow', 1)),
};
}

function powSeal(s, pow) {
if (pow === 1) return s;
return { ...s, heal: s.heal * pow, full: s.full * pow, blind: s.blind * pow, atk: 1 + (s.atk - 1) * pow, spd: 1 + (s.spd - 1) * pow };
}
export const c13dState = (b) => b?.c13d || null;
export const trioOf = (b) => (b?.c13d?.kind === 'pocket' ? b.enemies.filter((e) => e.c13dp) : []);
export const trioUp = (b) => trioOf(b).filter((e) => e.alive && !e.c13dp.out);

export const holderOf = (b) => {
const st = b?.c13d;
if (st?.kind !== 'pocket' || st.won || !st.tool) return null;
const e = b.get(st.tool);
return e?.alive && !e.c13dp?.out ? e : null;
};
export const toolWarn = (b) => !!holderOf(b);
export const shadowOf = (b) => (b?.c13d?.kind === 'shadow' ? b.get(b.c13d.body) : null);

export const reachWarn = (b) => !!(b?.c13d?.kind === 'shadow' && !b.c13d.won && b.c13d.warn && shadowOf(b)?.alive);

export function retakeGauge(b) {
const st = b?.c13d;
const body = shadowOf(b);
if (!st || st.kind !== 'shadow' || !body || !st.warn) return 0;
return Math.min(1, st.warnDmg / stopNeed(b, body));
}
const stopNeed = (b, body) => Math.max(1, Math.round(body.maxHp * c13dConf(body.species, b).seal.stop));

export const stolenOf = (b) => (b?.c13d?.kind === 'shadow' ? b.c13d.seals.length : 0);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);

function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
hide(e, '_atk13d', e.dmgRate > 0 ? e.dmgRate : 1);
hide(e, '_spd13d', e.speed > 0 ? e.speed : 1);
}



export function setupC13d(b, lines) {
const trio = b.enemies.filter((e) => MONSTERS[e.species]?.c13d?.kind === 'pocket');
const body = b.enemies.find((e) => MONSTERS[e.species]?.c13d?.kind === 'shadow');
if (!trio.length && !body) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
if (trio.length) setupPocket(b, trio, lines);
else setupShadow(b, body, lines);
b.tell = c13dTell(b);
return true;
}

function setupPocket(b, trio, lines) {
const cf0 = c13dConf(trio[0].species, b);
b.c13d = { kind: 'pocket', won: false, acts: 0, next: cf0.tool.first, tool: null, item: null, last: null, dealt: 0, outs: [], tools: 0, uses: 0, drops: 0, autoAim: 0, used: {} };
for (const e of trio) {
const cf = c13dConf(e.species, b);
scale(e, cf);
hide(e, '_b13d', b);
e.c13dp = { role: cf.role, out: false };
}
lines.push(
`${MUSA_NAME}「ちょっと、ちょっと！ここで会ったが、百年目よ！」`,
`${KOJI_NAME}「4つの国で集めた、とっておきの道具を、見せてやる！」`,
`${NYANJI_NAME}「四つのしるしは、ニャーたちが、いただくニャ！」`,
'（道具を出した人を、すぐにねらおう！たくさんへらせば、道具を落とすかも！）',
);
}

function setupShadow(b, body, lines) {
const cf = c13dConf(body.species, b);
scale(body, cf);
hide(body, '_b13d', b);
b.c13d = {
kind: 'shadow', won: false, body: body.id, acts: 0, next: cf.seal.first, warn: false, warnDmg: 0, target: null, flinch: false, special: false,
seals: [], reaches: 0, steals: 0, stops: 0, retakes: 0, healed: 0, blinds: 0, autoFocus: 0, maxSeals: 0,
};
lines.push(
`${SHADOW_NAME}「ほしい…その、きらきらした、しるし…」`,
`${SHADOW_NAME}「分け合う、なんて…いやだ…全部、ほしい…！」`,
'（影がしるしに手を伸ばしたら、みんなで攻撃を集めよう！）',
);
}



export function c13dTell(b) {
const st = b?.c13d;
if (!st || st.won) return null;
if (st.kind === 'pocket') {
if (!trioUp(b).length) return null;
return holderOf(b) ? 'tool' : 'pocket';
}
if (!shadowOf(b)?.alive) return null;
return st.warn ? 'reach' : 'shadow';
}


export function c13dAfter(b, c, ev) {
const st = b.c13d;
if (!st || st.won || !c || b.pendingEnd || b.over) return;
if (st.kind === 'pocket') {
for (const e of trioOf(b)) if (e.alive && e.c13dp.out) retreat(b, e, ev);
return;
}

if (c.id !== st.body || !c.alive) return;
if (st.special) {
st.special = false;
return;
}
if (!ev) return;
const cf = c13dConf(c.species, b);
if (st.seals.includes('water') && c.hp < c.maxHp) {
const h = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.seal.heal));
c.hp += h;
st.healed += h;
post(ev).push(`${SHADOW_NAME}は、水のしるしの力で、HPが${h}もどった！`);
ev.c13dPower = { kind: 'water', heal: h };
ev.upd.push(c);
}
if (st.seals.includes('light')) {
const pool = freeAllies(b).filter((a) => !a.status?.blind);
if (pool.length && b.rng.chance(cf.seal.blind)) {
const t = b.rng.pick(pool);
post(ev).push(`${SHADOW_NAME}の明かりのしるしが、ぎらりと光った！`);
const tmp = { lines: post(ev), upd: ev.upd };
if (b.tryStatus(c, t, { status: 'blind', chance: 1, turns: [2, 3], quiet: true }, tmp)) st.blinds++;
ev.c13dPower = { kind: 'light', who: t.id };
}
}
}


const OUT_SAY = {
musa: [`${MUSA_NAME}「きゃーっ！目が、回る〜…！」`, `${MUSA_NAME}は、目を回して、ぺたんと座りこんだ！`],
koji: [`${KOJI_NAME}「ぐはっ…！今日も、美しく、ない…！」`, `${KOJI_NAME}は、目を回して、ぺたんと座りこんだ！`],
nyanji: [`${NYANJI_NAME}「ニャ、ニャンと〜…！」`, `${NYANJI_NAME}は、目を回して、ぺたんと座りこんだ！`],
};
function retreat(b, t, ev) {
const st = b.c13d;
const role = t.c13dp.role;
if (st.tool === t.id) dropTool(b, t, ev, 'out');
Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
b.queue = b.queue.filter((q) => q.id !== t.id);
b.killed.push(t.species);
st.outs.push(role);
if (!ev) return;
ev.upd.push(t);
const left = trioUp(b);
post(ev).push(...(OUT_SAY[role] || [`${t.name}は、目を回して、座りこんだ！`]));
ev.c13dOut = { id: t.id, role, left: left.length };
ev.warn = true;
if (!left.length) pocketDown(b, ev);
}

function pocketDown(b, ev) {
const st = b.c13d;
st.won = true;
st.tool = null;
if (ev) {
post(ev).push(
`${MUSA_NAME}「…まいったわ。降参よ、降参！」`,
`${KOJI_NAME}「4つの国の道具を使っても、かなわないなんてな…」`,
`${NYANJI_NAME}「にげる元気も、もう、ないニャ…」`,
`${POCKET_NAME}の3人は、ぺたんと座りこんで、白いハンカチを、ふった。`,
);
ev.c13dDown = { kind: 'pocket' };
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}

function dropTool(b, t, ev, how) {
const st = b.c13d;
const item = st.item;
if (t?.telegraph === USE) t.telegraph = null;
st.tool = null;
st.item = null;
st.dealt = 0;
st.drops++;
if (!ev) return;
const nm = TOOLS[item]?.name || '道具';
post(ev).push(`${t?.name || POCKET_NAME}は、あわてて、${nm}を落とした！`, '（道具を、使わせずに、すんだ！）');
ev.c13dDrop = { id: t?.id || null, item, how };
ev.warn = true;
if (t) ev.upd.push(t);
}


function shadowDown(b, body, ev) {
const st = b.c13d;
st.won = true;
st.warn = false;
st.flinch = false;
st.seals = [];
body.telegraph = null;
b.killed.push(body.species);
if (ev) {
post(ev).push(
`${SHADOW_NAME}「う、うう…しるしが…手から、滑り落ちる…！」`,
'うばわれていたしるしが、ころころと、ゆかに転がった！',
`${SHADOW_NAME}は、すうっと細くなって、窓の外の湖へ、にげていった…！`,
);
ev.c13dDown = { kind: 'shadow', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c13dTurnStart(b, c, ev, stuck) {
const st = b.c13d;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind === 'pocket') {
if (!c.c13dp || c.c13dp.out) return;

if (st.tool === c.id) {
c.telegraph = USE;
return;
}
if (stuck) return;

if (!st.tool && st.acts >= st.next) {
st.acts = 0;
st.next = c13dConf(c.species, b).tool.every;
c.telegraph = TOOL;
return;
}
st.acts++;
return;
}
if (c.id !== st.body) return;

if (st.flinch) {
st.flinch = false;
c.telegraph = FLINCH;
return;
}

if (st.warn) {
c.telegraph = STEAL;
return;
}
if (stuck) return;
if (st.acts >= st.next) {
st.acts = 0;
st.next = c13dConf(c.species, b).seal.every;
c.telegraph = REACH;
return;
}
st.acts++;
}


export function c13dEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c13dTool': showTool(b, c, ev); return true;
case 'c13dUse': useTool(b, c, ev); return true;
case 'c13dReach': reach(b, c, ev); return true;
case 'c13dSteal': steal(b, c, ev); return true;
case 'c13dFlinch': flinch(b, c, ev); return true;
default: return false;
}
}
function showTool(b, c, ev) {
const st = b.c13d;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13p_tool', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'pocket' || st.won || !c.c13dp || st.tool) {
ev.lines.push(`${c.name}は、袋の中を、ごそごそさがしている。`);
return;
}

const pool = C13D_TOOL_KINDS.filter((k) => k !== st.last);
const item = pool[b.rng.int(0, pool.length - 1)];
const T = TOOLS[item];
st.tool = c.id;
st.item = item;
st.last = item;
st.dealt = 0;
st.tools++;
ev.name = `${T.kingdom}の${T.name}`;

ev.fx.anim = `c13p_tool_${item}`;
ev.lines.push(`${c.name}が、${T.kingdom}の、${T.show}！`, `（${T.aim}！${c.name}をねらえ！たくさんへらせば、道具を落とすかも！）`);
ev.c13dTool = { id: c.id, item };
ev.warn = true;

ev.atbAfter = -c13dConf(c.species, b).tool.wait;
ev.upd.push(c);
}
function useTool(b, c, ev) {
const st = b.c13d;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13p_use', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'pocket' || st.tool !== c.id || !st.item) {
ev.lines.push(`${c.name}は、空っぽの手を、ぶんぶんふった。`);
return;
}
const cf = c13dConf(c.species, b);
const item = st.item;
const T = TOOLS[item];
st.tool = null;
st.item = null;
st.dealt = 0;
st.uses++;
st.used[item] = (st.used[item] || 0) + 1;
ev.name = T.name;
ev.fx.anim = `c13p_use_${item}`;
ev.lines.push(`${c.name}は、${T.use}！`);
const up = trioUp(b);
if (item === 'bread') {
for (const e of up) {
const h = Math.min(e.maxHp - e.hp, Math.round(e.maxHp * cf.tool.heal));
if (h <= 0) continue;
e.hp += h;
ev.lines.push(`${e.name}のHPが、${h}回復した！`);
}
ev.fx.targets = up.map((e) => e.id);
} else if (item === 'lamp') {
const ts = freeAllies(b);
ev.fx = { type: 'ability', anim: `c13p_use_${item}`, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
for (const t of ts) b.tryStatus(c, t, { status: 'blind', chance: cf.tool.blind, turns: [2, 3] }, ev);
} else if (item === 'mill') {
for (const e of up) e.buffs.agi = { mult: cf.tool.agi, left: cf.tool.acts };
ev.lines.push(`${POCKET_NAME}の3人の素早さが、ぐんと上がった！`);
ev.fx.targets = up.map((e) => e.id);
} else {
for (const e of up) e.buffs.def = { mult: cf.tool.def, left: cf.tool.acts };
ev.lines.push(`${POCKET_NAME}の3人の守りが、ぐんと上がった！`);
ev.fx.targets = up.map((e) => e.id);
}
ev.c13dUse = { id: c.id, item };
ev.warn = true;
ev.upd.push(c, ...up);
}
function reach(b, c, ev) {
const st = b.c13d;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13h_reach', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'shadow' || st.won) {
ev.lines.push(`${c.name}は、ゆらゆらと、ゆれている。`);
return;
}
st.special = true;
st.warn = true;
st.warnDmg = 0;
st.target = C13D_SEALS.find((k) => !st.seals.includes(k)) || null;
st.reaches++;
ev.lines.push(
`${SHADOW_NAME}が、約束のしるしに、手を伸ばした…！`,
st.target ? `（${SEALS[st.target].name}のしるしを、ねらっている！その前に、みんなで攻撃を集めよう！）` : '（うばったしるしの力を、吸い込もうとしている！みんなで攻撃を集めよう！）',
);
ev.c13dReach = { id: c.id, seal: st.target };
ev.warn = true;

ev.atbAfter = -c13dConf(c.species, b).seal.wait;
ev.upd.push(c);
}
function steal(b, c, ev) {
const st = b.c13d;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13h_steal', actor: c.id, targets: [c.id], side: 'enemy' };
if (st?.kind !== 'shadow' || !st.warn) {
ev.lines.push(`${c.name}は、空をつかんだ。`);
return;
}
st.special = true;
const cf = c13dConf(c.species, b);
st.warn = false;
st.warnDmg = 0;
const seal = st.target;
st.target = null;
if (seal && !st.seals.includes(seal)) {
st.seals.push(seal);
st.steals++;
st.maxSeals = Math.max(st.maxSeals, st.seals.length);
applySeals(b, c);
ev.fx.anim = `c13h_steal_${seal}`;
ev.lines.push(`${SHADOW_NAME}は、${SEALS[seal].name}のしるしを、うばってしまった！`, SEALS[seal].line);
ev.c13dSteal = { id: c.id, seal, n: st.seals.length };
} else {
const h = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.seal.full));
c.hp += Math.max(0, h);
st.healed += Math.max(0, h);
ev.lines.push(`${SHADOW_NAME}は、4つのしるしの力を、ぐんぐんすいこんだ！`, h > 0 ? `${SHADOW_NAME}のHPが、${h}回復した！` : `${SHADOW_NAME}は、黒く、ふくらんだ！`);
ev.c13dSteal = { id: c.id, seal: null, n: st.seals.length, heal: h };
}
ev.warn = true;
ev.upd.push(c);
}
function flinch(b, c, ev) {
const st = b.c13d;
if (st) st.special = true;
ev.lines.length = 0;
ev.fx = { type: 'ability', anim: 'c13h_flinch', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push(`${c.name}は、はらわれた手を、ふるふるさせて、ひるんでいる…！`);
ev.c13dFlinch = { id: c.id };
ev.upd.push(c);
}

function applySeals(b, body) {
const st = b.c13d;
const cf = c13dConf(body.species, b);
body.dmgRate = (body._atk13d || 1) * (st.seals.includes('harvest') ? cf.seal.atk : 1);
body.speed = (body._spd13d || 1) * (st.seals.includes('wind') ? cf.seal.spd : 1);
}


export function c13dDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c13d;
if (!st || st.won) return dmg;
void info;
if (st.kind === 'pocket') {
if (!t.c13dp) return dmg;
if (t.c13dp.out) return 0;
const out = dmg >= t.hp;

if (st.tool === t.id) {
st.dealt += Math.min(dmg, t.hp);
if (!out && st.dealt >= t.maxHp * c13dConf(t.species, b).tool.drop) dropTool(b, t, ev, 'hit');
}

if (out) {
dmg = Math.max(0, t.hp - 1);
t.c13dp.out = true;
}
return dmg;
}
if (t.id !== st.body) return dmg;

if (st.warn) {
st.warnDmg += dmg;
if (st.warnDmg >= stopNeed(b, t)) retake(b, t, ev);
}

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
shadowDown(b, t, ev);
}
return dmg;
}
function retake(b, t, ev) {
const st = b.c13d;
st.warn = false;
st.warnDmg = 0;
st.target = null;
st.flinch = true;
st.stops++;
if (t.telegraph === STEAL) t.telegraph = null;
const back = st.seals.length ? st.seals.pop() : null;
if (back) {
st.retakes++;
applySeals(b, t);
}
if (!ev) return;
post(ev).push(`${SHADOW_NAME}の手を、はらいのけた！（しるしは、うばわれなかった！）`);
if (back) post(ev).push(`うばわれていた${SEALS[back].name}のしるしも、取り戻した！（${SEALS[back].power}の力が、消えた！）`);
ev.c13dRetake = { id: t.id, back, n: st.seals.length };
ev.warn = true;
ev.upd.push(t);
}



export function c13dPlan(b, c, decide, bestHit) {
const st = b.c13d;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
const know = (c.knows9 ?? b.knowsCh9) === 'know';
if (st.kind === 'shadow') {
if (!reachWarn(b)) return null;
const body = shadowOf(b);
const cmd = base(b, c, decide);
const out = focusPlan(b, c, cmd, body, bestHit);
if (out !== cmd) st.autoFocus++;
return out;
}
const h = holderOf(b);
if (h) {
const cmd = base(b, c, decide);
const out = focusPlan(b, c, cmd, h, bestHit);
if (out !== cmd) st.autoAim++;
return out;
}
if (!know) return null;
const t = knowTarget(b);
if (!t) return null;
return aimAt(b, c, base(b, c, decide), t, bestHit);
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);

const hurts = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));

const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && !a.status?.rift && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};

function focusPlan(b, c, cmd, g, bestHit) {
if (!g?.alive) return cmd;
if (careCmd(b, cmd)) return cmd;
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (hurts(cmd)) {
if (cmd.type === 'attack') return cmd.target === g.id ? cmd : { type: 'attack', target: g.id };
if (cmd.type === 'ability' && a?.target === 'enemy') return cmd.target === g.id ? cmd : { ...cmd, target: g.id };

if (cmd.type === 'ability' && a?.target === 'enemies') return cmd;
if (cmd.type === 'dual') return cmd;

if (cmd.type === 'ability' && a?.target === 'group' && (cmd.target === g.id || b.get(cmd.target)?.species === g.species)) return cmd;
}
return (bestHit && bestHit(b, c, g)) || { type: 'attack', target: g.id };
}

export function knowTarget(b) {
const st = b.c13d;
if (!st || st.won) return null;
if (st.kind === 'shadow') return shadowOf(b)?.alive ? shadowOf(b) : null;
const h = holderOf(b);
if (h) return h;
const up = trioUp(b);
return up.length ? up.slice().sort((x, y) => x.hp - y.hp)[0] : null;
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}
const isCare = (a) => a && ['heal', 'revive', 'reviveAll', 'buff', 'buffAll', 'cure'].includes(prim(a).type);

function aimAt(b, c, cmd, t, bestHit) {
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (!t || isCare(a) || cmd?.type === 'defend' || cmd?.type === 'item') return cmd;
if (cmd?.type === 'attack') return { type: 'attack', target: t.id };
if (a && a.target === 'enemy') return { ...cmd, target: t.id };
if (a && ['enemies', 'group'].includes(a.target)) return cmd;
return (bestHit && bestHit(b, c, t)) || cmd;
}

export function c13dBusy(b) {
void b;
return false;
}






export function c13dPub(c, b = c?._b13d) {
const o = {};
const st = b?.c13d;
if (!st) return o;
if (st.kind === 'pocket') {
if (!c.c13dp) return o;
o.c13dKind = 'pocket';
o.role13d = c.c13dp.role;
o.tool13d = st.tool === c.id && c.alive && !st.won ? st.item || '' : '';
o.out13d = c.c13dp.out || !c.alive ? 1 : 0;
return o;
}
if (c.id !== st.body) return o;
o.c13dKind = 'shadow';
o.reach13d = st.warn && !st.won ? 1 : 0;
o.gauge13d = o.reach13d ? Math.round(retakeGauge(b) * 100) / 100 : 0;
o.seal13d = o.reach13d ? st.target || '' : '';
o.seals13d = st.won ? '' : st.seals.join(',');
o.flinch13d = (st.flinch || c.telegraph === FLINCH) && !st.won ? 1 : 0;
o.flee13d = st.won ? 1 : 0;
o.stolenSeals = st.won ? 0 : st.seals.length;
return o;
}
