



















import { MONSTERS } from './data/monsters.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import {
C12B_NURURI, C12B_NYURURI, C12B_UZURA, C12B_NECK, NURURI_NAME, NYURURI_NAME, UZURA_NAME, NECK_NAME, UZURA_BIG_ACTIONS,
} from './data/monsters-c12b.js?v=a8f9a6908581';
import { STEAL, GLOW } from './data/abilities-c12b.js?v=a8f9a6908581';
import { pickPeople } from './battle-c9a.js?v=a8f9a6908581';
import { peopleOf10 } from './battle-c10a.js?v=a8f9a6908581';

export { STEAL, GLOW };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { nururi: NURURI_NAME, nyururi: NYURURI_NAME };
const rate = (e) => (e?.maxHp > 0 ? Math.max(0, e.hp) / e.maxHp : 0);


export function c12bConf(species, b = null) {
const c = MONSTERS[species]?.c12b || {};
const pick = pickPeople(c, b, peopleOf10);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
kind: c.kind, role: c.role,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
mad: { atk: 1.6, spd: 1.35, ...(c.mad || {}) }, warnGap: c.warnGap ?? 0.3, warnLow: c.warnLow ?? 0.65,
steal: { first: 2, every: 4, ...(c.steal || {}) }, regrow: c.regrow ?? 4, bigAt: c.bigAt ?? 0.5,
};
}
export const c12bState = (b) => b?.c12b || null;
export const eelsOf = (b) => (b?.c12b?.kind === 'eels' ? b.enemies.filter((e) => e.c12w) : []);
export const eelOf = (b, role) => eelsOf(b).find((e) => e.c12w.role === role) || null;
export const uzuraOf = (b) => (b?.c12b?.kind === 'uzura' ? b.get(b.c12b.body) : null);
export const neckOf = (b) => (b?.c12b?.kind === 'uzura' ? b.get(b.c12b.neck) : null);

export const voicesOf = (b) => (b?.c12b?.kind === 'uzura' ? b.c12b.voices.map((id) => b.get(id)).filter((a) => a?.alive && a.status?.silence) : []);

export const neckWanted = (b, know = false) => {
const st = b?.c12b;
if (!st || st.kind !== 'uzura' || st.won || !neckOf(b)?.alive) return false;
return voicesOf(b).length > 0 || (know && st.warn);
};

function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
hide(e, '_atk12b', e.dmgRate > 0 ? e.dmgRate : 1);
}



export function setupC12b(b, lines) {
const eels = b.enemies.filter((e) => MONSTERS[e.species]?.c12b?.kind === 'eels');
const uz = b.enemies.filter((e) => MONSTERS[e.species]?.c12b?.kind === 'uzura');
if (!eels.length && !uz.length) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
if (eels.length) setupEels(b, eels, lines);
else setupUzura(b, uz, lines);
b.tell = c12bTell(b);
return true;
}

function setupEels(b, eels, lines) {
for (const e of eels) {
const cf = c12bConf(e.species, b);
scale(e, cf);
hide(e, '_b12b', b);
e.c12w = { role: cf.role, mad: false, dead: false };
}
b.c12b = { kind: 'eels', won: false, mad: null, warned: false, downs: [], madActs: 0, gapMax: 0, warnAt: null };
lines.push(
`${NURURI_NAME}「ヒッヒッヒ…魔女さまの館に、何のご用かな？」`,
`${NYURURI_NAME}「ここから先へは、通さないよ…ヒッヒッヒ。」`,
`（2ひきは、いつも一緒。1ぴきだけ先に倒すと、残った方がおこるぞ！）`,
);
}

function setupUzura(b, parts, lines) {
const body = parts.find((e) => e.species === C12B_UZURA);
const neck = parts.find((e) => e.species === C12B_NECK);
for (const e of parts) {
scale(e, c12bConf(e.species, b));
hide(e, '_b12b', b);
}
if (neck) neck.c12n = { dead: false };
const cf = c12bConf(C12B_UZURA, b);
b.c12b = {
kind: 'uzura', won: false, body: body?.id || null, neck: neck?.id || null, acts: 0, next: cf.steal.first, warn: false,
voices: [], steals: 0, warns: 0, fails: 0, breaks: 0, regrow: 0, regrows: 0, big: false, neckHits: 0, mute: 0, bodyHits: 0,
};
lines.push(
`${UZURA_NAME}「おや、まあ。人魚の声を、取り戻しに来たのかい？」`,
`${UZURA_NAME}「海は、あたしのもの。この声も、ぜーんぶ、あたしのものさ！」`,
`（胸の${NECK_NAME}に、気をつけろ！）`,
);
}



export function c12bTell(b) {
const st = b?.c12b;
if (!st || st.won) return null;
if (st.kind === 'eels') return eelsOf(b).some((e) => e.alive) ? 'eels' : null;
if (!uzuraOf(b)?.alive) return null;
if (st.warn && neckOf(b)?.alive) return 'steal';
return voicesOf(b).length ? 'voice' : 'uzura';
}


export function c12bAfter(b, c, ev) {
const st = b.c12b;
if (!st || st.won || !c || b.pendingEnd || b.over) return;
if (st.kind === 'eels') return eelsAfter(b, c, ev);
return uzuraAfter(b, c, ev);
}


function eelsAfter(b, c, ev) {
const st = b.c12b;
const eels = eelsOf(b);
if (st.mad && b.get(st.mad)?.alive && c.id === st.mad) st.madActs++;
const fresh = eels.filter((e) => !e.alive && !e.c12w.dead);
for (const e of fresh) {
e.c12w.dead = true;
st.downs.push(e.c12w.role);
}
if (fresh.length && !eels.some((e) => e.alive)) {
st.won = true;
post(ev).push(`${NURURI_NAME}と${NYURURI_NAME}は、からみあったまま、ぐったりと動かなくなった…！`);
ev.c12bDown = { kind: 'eels', both: !st.mad };
return;
}
for (const e of fresh) {
const other = eels.find((x) => x !== e && x.alive);
if (!other || other.c12w.mad) continue;

const cf = c12bConf(other.species, b);
other.c12w.mad = true;
st.mad = other.id;
other.dmgRate = (other._atk12b || 1) * cf.mad.atk;
other.speed = (other.speed || 1) * cf.mad.spd;
post(ev).push(
`${other.name}「よくも、${e.name}を…！許さない、許さないぞーっ！」`,
`${other.name}は、真っ赤になって、おこりだした！（攻撃が、強く、速くなった！）`,
);
ev.c12bMad = { id: other.id, from: e.id };
ev.warn = true;
ev.upd.push(other);
}

const up = eels.filter((e) => e.alive);
if (up.length !== 2) return;
const [lo, hi] = up.slice().sort((x, y) => rate(x) - rate(y));
const gap = rate(hi) - rate(lo);
st.gapMax = Math.max(st.gapMax, gap);
const cf = c12bConf(lo.species, b);
if (st.warned || gap < cf.warnGap || rate(lo) > cf.warnLow) return;
st.warned = true;
st.warnAt = lo.id;
post(ev).push(
`${hi.name}が、弱った${lo.name}を見て、ぎろりと目をつり上げた…！`,
`（${lo.name}だけ先に倒すと、${hi.name}がおこるぞ！2ひきを同じくらいに減らそう）`,
);
ev.c12bEelWarn = { id: hi.id, low: lo.id };
ev.warn = true;
ev.upd.push(hi, lo);
}


function uzuraAfter(b, c, ev) {
const st = b.c12b;
const neck = neckOf(b);
const body = uzuraOf(b);

if (c.side === 'ally' && st.voices.includes(c.id) && c.status?.silence) st.mute++;

if (neck && !neck.alive && !neck.c12n.dead) {
neck.c12n.dead = true;
st.breaks++;
st.regrow = c12bConf(C12B_UZURA, b).regrow;
const back = releaseVoices(b, ev);
const stopped = st.warn;
st.warn = false;
post(ev).push(`${NECK_NAME}が、パリーンと、われた！`);
if (back.length) post(ev).push(`${back.map((a) => a.name).join('と')}の声が、もどった！（また、呪文が使える！）`);
else if (stopped) post(ev).push('（これで、声はうばえない！）');
post(ev).push(`${UZURA_NAME}「あたしの首飾りが…！ええい、すぐに、新しいのを作ってやる！」`);
ev.c12bBreak = { id: neck.id, back: back.map((a) => a.id) };
ev.warn = true;
if (body) ev.upd.push(body);
}

for (const id of [...st.voices]) {
const a = b.get(id);
if (a?.alive && a.status?.silence) continue;
st.voices = st.voices.filter((x) => x !== id);
if (a?.alive) post(ev).push(`（${a.name}の声が、もどった！）`);
}

if (body?.alive && !st.big && body.hp <= body.maxHp * c12bConf(C12B_UZURA, b).bigAt) {
st.big = true;
body.actions = UZURA_BIG_ACTIONS.map((a) => ({ ...a }));
body.recent = [];
post(ev).push(
`${UZURA_NAME}「ちょこざいな…！こうなったら、本気を見せてやるよ！」`,
`${UZURA_NAME}の体が、ぐんぐん、ぐんぐん大きくなっていく…！`,
`${UZURA_NAME}は、見上げるほど大きくなった！（攻撃の種類が、変わった！）`,
);
ev.c12bBig = { id: body.id };
ev.warn = true;
ev.upd.push(body);
if (neck) ev.upd.push(neck);
}
}

function releaseVoices(b, ev) {
const st = b.c12b;
const back = [];
for (const id of st.voices) {
const a = b.get(id);
if (a?.status?.silence) {
delete a.status.silence;
if (a.alive) back.push(a);
ev.upd.push(a);
}
}
st.voices = [];
return back;
}
function regrowNeck(b, ev) {
const st = b.c12b;
const neck = neckOf(b);
if (!neck) return;
Object.assign(neck, { alive: true, hp: neck.maxHp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
neck.c12n.dead = false;
st.regrows++;

const i = b.killed.lastIndexOf(neck.species);
if (i >= 0) b.killed.splice(i, 1);
ev.lines.push(`${UZURA_NAME}が、海の底の貝殻を拾って、新しい${NECK_NAME}をつけた！`, '（また、声をうばわれるかもしれない！）');
ev.c12bRegrow = { id: neck.id };
ev.warn = true;
ev.upd.push(neck);
}
function uzuraDown(b, body, ev) {
const st = b.c12b;
st.won = true;
st.warn = false;
body.telegraph = null;
b.killed.push(body.species);
const neck = neckOf(b);
const back = ev ? releaseVoices(b, ev) : [];
if (neck?.alive) {
Object.assign(neck, { alive: false, hp: 0, ready: false, queued: false, telegraph: null });
if (ev) ev.upd.push(neck);
}
if (ev) {
post(ev).push(
`${UZURA_NAME}「そ、そんな…！あたしが、こんな子たちに…！」`,
`${UZURA_NAME}の体が、しゅるしゅると、もとの大きさにしぼんでいった…！`,
);
if (back.length) post(ev).push(`${back.map((a) => a.name).join('と')}の声が、もどった！`);
ev.c12bDown = { kind: 'uzura', id: body.id };
ev.upd.push(body);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c12bTurnStart(b, c, ev, stuck) {
const st = b.c12b;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind !== 'uzura' || c.id !== st.body) return;
const cf = c12bConf(C12B_UZURA, b);

if (!neckOf(b)?.alive) {
st.regrow--;
if (st.regrow <= 0) {
regrowNeck(b, ev);
st.acts = 0;
st.next = cf.steal.every;
}
return;
}
if (stuck) return;

if (st.warn) {
st.warn = false;
c.telegraph = STEAL;
return;
}
st.acts++;
if (st.acts < st.next || !stealPick(b)) return;
st.acts = 0;
st.next = cf.steal.every;
st.warn = true;
st.warns++;
ev.lines.push(`${UZURA_NAME}が、${NECK_NAME}を、くちびるにあてた…！「さあ、だれの声を、もらおうかねえ…」`, `（声をうばわれる！その前に、${NECK_NAME}をこわそう！）`);
ev.c12bWarn = { id: c.id };
ev.warn = true;
ev.upd.push(c);
const neck = neckOf(b);
if (neck) ev.upd.push(neck);
}

export function stealPick(b) {
const st = b.c12b;
const list = b.allies.filter((a) => a.alive && a.kind !== 'guest' && !st.voices.includes(a.id) && !a.status?.silence);
if (!list.length) return null;
const spells = (a) => (a.abilities || []).filter((id) => ABILITIES[id]?.kind === 'spell').length;
const top = Math.max(...list.map(spells));
const pool = list.filter((a) => spells(a) === top);
return pool[b.rng ? b.rng.int(0, pool.length - 1) : 0];
}


export function c12bEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c12bSteal': steal(b, c, ev); return true;
case 'c12bGlow': glow(b, c, ev); return true;
default: return false;
}
}
function steal(b, c, ev) {
const st = b.c12b;
ev.lines.length = 0;
const neck = neckOf(b);
if (!st || st.kind !== 'uzura' || !neck?.alive) {
st && st.fails++;
ev.lines.push(`${UZURA_NAME}「…あれ？首飾りが、ないじゃないか！」`);
return;
}
const t = stealPick(b);
if (!t) {
ev.lines.push(`${UZURA_NAME}は、${NECK_NAME}を、くちびるにあてた。…でも、何も起こらなかった。`);
return;
}
t.status.silence = { turns: 9999 };
st.voices.push(t.id);
st.steals++;
ev.fx = { type: 'ability', anim: 'c12u_steal', actor: c.id, targets: [t.id], side: 'enemy' };
ev.lines.push(
`${UZURA_NAME}「その声、あたしがもらったよ！」`,
`${t.name}の声が、光の玉になって、${NECK_NAME}に吸い込まれた！`,
`（${t.name}は、呪文が使えない！${NECK_NAME}をこわせば、声がもどる！）`,
);
ev.c12bSteal = { id: t.id, by: c.id };
ev.warn = true;
ev.upd.push(t, neck);
}
function glow(b, c, ev) {
ev.lines.length = 0;
const v = voicesOf(b);
ev.fx = { type: 'ability', anim: 'c12u_glow', actor: c.id, targets: [c.id], side: 'enemy' };
if (v.length) ev.lines.push(`${NECK_NAME}の中から、${v.map((a) => a.name).join('と')}の声が、かすかに聞こえる…。`);
else ev.lines.push(`${NECK_NAME}が、あやしく光っている…。`);
}


export function c12bDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c12b;
if (!st || st.won || st.kind !== 'uzura') return dmg;
if (t.id === st.neck) {
st.neckHits++;
return dmg;
}
if (t.id !== st.body) return dmg;
st.bodyHits++;

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
uzuraDown(b, t, ev);
}
return dmg;
}





export function c12bPlan(b, c, decide, bestHit) {
const st = b.c12b;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || st.won) return null;
const know = (c.knows9 ?? b.knowsCh9) === 'know';
if (st.kind === 'uzura') {
if (neckWanted(b, know)) {
st.autoNeck = (st.autoNeck || 0) + 1;
return aimAt(b, c, base(b, c, decide), neckOf(b), bestHit);
}
if (!know) return null;
return aimAt(b, c, base(b, c, decide), uzuraOf(b), bestHit);
}
if (!know) return null;
const t = knowTarget(b);
return t ? aimAt(b, c, base(b, c, decide), t, bestHit) : null;
}

export function knowTarget(b) {
const st = b.c12b;
if (!st || st.won) return null;
if (st.kind === 'uzura') return neckWanted(b, true) ? neckOf(b) : uzuraOf(b)?.alive ? uzuraOf(b) : null;
const up = eelsOf(b).filter((e) => e.alive);
if (!up.length) return null;
const mad = up.find((e) => e.c12w.mad);
if (mad) return mad;
return up.slice().sort((x, y) => rate(y) - rate(x))[0];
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

export function c12bBusy(b) {
void b;
return false;
}






export function c12bPub(c, b = c?._b12b) {
const o = {};
const st = b?.c12b;
if (!st) return o;
if (st.kind === 'eels' && c.c12w) {
o.c12bKind = 'eels';
o.role12b = c.c12w.role;
o.mad12b = c.c12w.mad ? 1 : 0;
const up = eelsOf(b).filter((e) => e.alive);
const other = up.find((e) => e !== c);
o.eelWarn12b = c.alive && other && !c.c12w.mad && rate(c) - rate(other) >= c12bConf(c.species, b).warnGap ? 1 : 0;

o.eelForm = c.c12w.mad ? 2 : 1;
return o;
}
if (st.kind !== 'uzura') return o;
const v = voicesOf(b);
if (c.id === st.body) {
o.c12bKind = 'uzura';
o.big12b = st.big ? 1 : 0;
o.steal12b = st.warn && !st.won ? 1 : 0;
o.voices12b = v.length;
o.neck12b = neckOf(b)?.alive ? 1 : 0;
o.uDown12b = st.won ? 1 : 0;
o.uzuraStage = st.won ? 4 : st.big ? 3 : v.length ? 2 : 1;

o.uzuraForm = st.big ? 2 : 1;
} else if (c.id === st.neck) {
o.c12bKind = 'neck';
o.voices12b = v.length;
o.voiceNames12b = v.map((a) => a.name).join('・');
o.steal12b = st.warn && !st.won ? 1 : 0;
o.uzuraForm = st.big ? 2 : 1;
}
return o;
}
void NAME_OF;
