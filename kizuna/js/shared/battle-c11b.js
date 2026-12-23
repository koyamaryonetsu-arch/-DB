




























import { MONSTERS } from './data/monsters.js?v=fa5bfdad8296';
import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { C11B_KEEPER, C11B_OBORO, C11B_TENNIN, KEEPER_SHORT, OBORO_SHORT } from './data/monsters-c11b.js?v=fa5bfdad8296';
import { YOBIKAKE } from './data/abilities-c11b.js?v=fa5bfdad8296';
import { C11B_B as C11B } from './maps/c11b-flags.js?v=fa5bfdad8296';
import { SONG } from './data/abilities-c9d.js?v=fa5bfdad8296';
import { TERU as TERU_ID } from './data/abilities-c9b.js?v=fa5bfdad8296';
import { TOKEI_NAGE as TOKEI_ID } from './data/abilities-c11a.js?v=fa5bfdad8296';
import { canUse } from './ai.js?v=fa5bfdad8296';
import { peopleOf10, someoneChooses } from './battle-c10a.js?v=fa5bfdad8296';

export { YOBIKAKE };
export const SWITCH = 'm11k_switch';
export const ROBE = 'm11o_robe';
export const FLASH = 'm11o_flash';
export const AUTO_EVERY = 3;
export const SPICA = 'spica';

export const CALL_HP = 0.3;

const KEEP = new Set([YOBIKAKE, SONG, TERU_ID, TOKEI_ID]);

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const flag = (b, f) => {
try {
return !!b.hooks?.leaderFlag?.(f);
} catch {
return false;
}
};
const few = (arr, b, d) => (Array.isArray(arr) ? arr[peopleOf10(b) - 1] ?? d : d);

export function bareOf(b) {
const al = (b?.allies || []).filter((a) => a.kind !== 'guest');
return al.length >= 2 && al.length <= 3 && al.every((a) => a.kind === 'player') ? al.length : 0;
}
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });


export function c11bConf(species, b = null) {
const c = MONSTERS[species]?.c11b || {};
const f = c.few || {};
const alone = b && b.allies.length === 1 ? c.solo || {} : {};
const n = bareOf(b);
const bare = n && c.bare ? Object.fromEntries(Object.entries(c.bare).map(([k, v]) => [k, Array.isArray(v) ? v[n - 2] : v]).filter(([, v]) => v !== undefined)) : {};
const pick = (k, d) => (alone[k] ?? bare[k] ?? (b ? few(f[k], b, d) : d));
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
const out = {
kind: c.kind, bare: n,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons), spd: pick('spd', 1),
};
if (c.kind === 'keeper') {
Object.assign(out, { every: pick('every', c.every ?? 3), cut: pick('cut', c.cut ?? 0.3), cutAuto: c.cutAuto ?? c.cut ?? 0.3, wave: { mult: 0.8, guardCut: 0.4, ...(c.wave || {}), mult: pick('wave', c.wave?.mult ?? 0.8) } });
}
if (c.kind === 'oboro') {
Object.assign(out, {
max: c.max ?? 3, lose: c.lose ?? true,
robe: { every: 4, first: 3, twice: 0.5, auto: 2, ...(c.robe || {}), every: pick('robe', c.robe?.every ?? 4) },
flash: { every: 5, first: 5, base: [520, 560], turns: 2, ...(c.flash || {}), every: pick('flash', c.flash?.every ?? 5) },
hard: pick('hard', c.hard ?? 0.4), autoK: c.autoK ?? 1, aoeK: c.aoeK ?? 1, aoeBoss: c.aoeBoss ?? 1, forgetK: pick('forgetK', c.forgetK ?? 1), back: pick('back', c.back ?? 8), tennin: pick('tennin', 2),
});
}
return out;
}
export const c11bState = (b) => b?.c11b || null;
export const keeperOf = (b) => (b?.c11b?.kind === 'keeper' ? b.get(b.c11b.id) : null);
export const oboroOf = (b) => (b?.c11b?.kind === 'oboro' ? b.get(b.c11b.id) : null);
export const tenninOf = (b) => (b?.c11b?.kind === 'oboro' ? b.c11b.tennin.map((id) => b.get(id)).filter(Boolean) : []);
export const tenninUp = (b) => tenninOf(b).filter((e) => e.alive);
const songOf = (b) => b.c9sp?.song || null;
const songReady = (b) => { const s = songOf(b); return !!s && s.charge >= s.max; };
const queued = (b, id, choice) => b.queue.some((q) => q.cmd?.id === id && (choice === undefined || (q.cmd.choice ?? SPICA) === choice));



export function setupC11b(b, lines) {

if (flag(b, C11B.act2)) b.c11rew = { ...(b.c11rew || {}), call: true };
const keeper = b.enemies.find((e) => e.species === C11B_KEEPER);
const oboro = b.enemies.find((e) => e.species === C11B_OBORO);
if (!keeper && !oboro) return false;
b.c9songOn = true;
b.mechBoss = true;

b.tellAll = true;
for (const a of b.allies) hide(a, '_b11b', b);
if (oboro) setupOboro(b, oboro, lines);
else setupKeeper(b, keeper, lines);
b.tell = c11bTell(b);
return true;
}
function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
if (cf.spd !== 1) e.speed = (e.speed || 1) * cf.spd;
}

function setupKeeper(b, k, lines) {
const cf = c11bConf(C11B_KEEPER, b);
scale(k, cf);
hide(k, '_b11b', b);
b.c11b = { kind: 'keeper', id: k.id, won: false, phase: 'light', left: cf.every, warn: false, acts: 0, switches: 0, waves: 0, waveGuards: 0, cutHits: 0, goodHits: 0 };
lines.push(
`${KEEPER_SHORT}「ここは、名前の塔。消された名前に、さわってはならぬ。」`,
`${KEEPER_SHORT}は、大きなランプを、高くかかげた！ランプが、まぶしく光っている…！`,

cf.cut < 1 ? '（ランプが明るい間は、物理が効きにくい。暗い間は、呪文が効きにくい…！）' : '（ランプの明かりが変わる時に、光の波が来る！ちらちらしたら「防御」で備えよう）',
);
}

function setupOboro(b, o, lines) {
const cf = c11bConf(C11B_OBORO, b);
scale(o, cf);
hide(o, '_b11b', b);
const ts = b.enemies.filter((e) => e.species === C11B_TENNIN);
const tcf = c11bConf(C11B_TENNIN, b);
b.c11b = {
kind: 'oboro', id: o.id, tennin: ts.map((e) => e.id), won: false, lost: false, forget: 0, max: cf.max,
robeLeft: cf.robe.first, robeReady: false, flashLeft: cf.flash.first, flashReady: false, acts: 0,
robes: 0, twice: 0, calls: 0, wasted: 0, cures: 0, autoCalls: 0, flashes: 0, flashGuards: 0, forgotHits: 0, songCures: 0, tKills: 0, tBacks: 0, peak: 0,
};
ts.forEach((e, i) => {
scale(e, { ...tcf, hp: cf.hp > 0 ? Math.min(1, cf.hp) : 1, atk: cf.atk });
hide(e, '_b11b', b);
e.c11t = { dead: false, left: 0, fresh: false, gone: i >= cf.tennin };

if (e.c11t.gone) Object.assign(e, { alive: false, hp: 0 });
});
for (const a of b.allies) {
if (!a.abilities.includes(YOBIKAKE)) a.abilities = [YOBIKAKE, ...a.abilities];
}
lines.push(
`${OBORO_SHORT}「ひめさま。おむかえにあがりました。」`,
`${OBORO_SHORT}「下の世界のことは、全て、おわすれください。」`,
cf.lose
? `（スピカの思い出が、全て消えると、スピカがつれていかれてしまう…！「呼びかける」で、スピカの名前をよぼう！）`
: `（忘れの衣が、スピカの思い出を隠してしまう…。「呼びかける」で、スピカの名前をよぶと、衣がはれて、攻撃がよく通る！）`,
);
}



export function c11bTell(b) {
const st = b?.c11b;
if (!st || st.won || st.lost) return null;
if (st.kind === 'keeper') return keeperOf(b)?.alive ? (st.warn ? 'lamp' : 'keeper') : null;
if (!oboroOf(b)?.alive) return null;
return st.robeReady ? 'robe' : st.flashReady ? 'flash' : 'oboro';
}


export function c11bAfter(b, c, ev) {
const st = b.c11b;
if (!st || st.won || st.lost || !c || b.pendingEnd || b.over) return;
if (st.kind !== 'oboro') return;

if (ev.c9dSong) {
const fixed = b.allies.filter((a) => a.c11f);
for (const a of fixed) remember(b, a, ev, true);
if (fixed.length) {
st.songCures += fixed.length;
post(ev).push(`スピカの歌で、${fixed.map((x) => x.name).join('と')}は、忘れていたことを思い出した！`);
ev.c11bSong = { cured: fixed.map((x) => x.id) };
}
}

if (c.side === 'ally' && c.c11f) {
c.c11f.left--;
if (c.c11f.left <= 0) remember(b, c, ev);
}

for (const e of tenninOf(b)) {
const s = e.c11t;
if (s.gone || e.alive || s.dead) continue;
s.dead = true;
s.left = c11bConf(C11B_OBORO, b).back;
st.tKills++;
const hard = c11bConf(C11B_OBORO, b).hard < 1;
post(ev).push(`${e.name}は、雲の中へ、すうっと消えた…。${tenninUp(b).length || !hard ? '' : `（今なら、${OBORO_SHORT}に攻撃が通る！）`}`);
ev.c11bOut = { id: e.id, left: tenninUp(b).length };
}
}

function tenninBack(b, ev) {
const st = b.c11b;
for (const e of tenninOf(b)) {
const s = e.c11t;

if (s.gone || e.alive || !s.dead || !(s.left > 0)) continue;
s.left--;
if (s.left === 1) {
ev.lines.push('雲の中に、天人の姿が、また見えはじめた…。');
ev.c11bBackSoon = { id: e.id };
continue;
}
if (s.left > 0) continue;
Object.assign(e, { alive: true, hp: e.maxHp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
s.dead = false;
s.left = 0;
st.tBacks++;

const i = b.killed.lastIndexOf(e.species);
if (i >= 0) b.killed.splice(i, 1);
ev.lines.push(`${e.name}が、雲の中から、もどってきた！（${OBORO_SHORT}が、また、守られている…）`);
ev.c11bBack = { id: e.id };
ev.warn = true;
ev.upd.push(e);
}
}


function remember(b, a, ev, quiet = false) {
const f = a.c11f;
if (!f) return;
const have = new Set(a.abilities);
a.abilities = [...a.abilities, ...f.stash.filter((id) => !have.has(id))];
delete a.c11f;
if (!quiet) post(ev).push(`${a.name}は、忘れていた${f.kind === 'spell' ? '呪文' : '特技'}を、思い出した！`);
ev.upd.push(a);
}

function forgettable(a, kind) {
return (a.abilities || []).filter((id) => {
const ab = ABILITIES[id];
if (!ab || KEEP.has(id) || ab.cmdOnly) return false;
const spell = ab.kind === 'spell' || !!ab.spellLike;
return kind === 'spell' ? spell : !spell && ['skill', 'monster', 'combo'].includes(ab.kind);
});
}
function forget(b, a, turns) {
if (a.c11f) return a.c11f.kind;
const sp = forgettable(a, 'spell');
const sk = forgettable(a, 'skill');
const kind = sp.length >= sk.length ? 'spell' : 'skill';
const stash = kind === 'spell' ? sp : sk;
if (!stash.length) return null;
const out = new Set(stash);
a.abilities = a.abilities.filter((id) => !out.has(id));
a.c11f = { kind, left: turns, stash };
return kind;
}


export function c11bTurnStart(b, c, ev, stuck) {
const st = b.c11b;
if (!st || c.side === 'ally' || st.won || st.lost || c.telegraph) return;
if (c.id !== st.id) return;
if (st.kind === 'keeper') return keeperTurn(b, c, ev, stuck);
return oboroTurn(b, c, ev, stuck);
}
function keeperTurn(b, c, ev, stuck) {
const st = b.c11b;
const cf = c11bConf(C11B_KEEPER, b);
st.acts++;
ev.upd.push(c);
if (st.warn) {
c.telegraph = SWITCH;
return;
}
if (stuck) return;
st.left--;
if (st.left > 0) return;
st.warn = true;
const next = st.phase === 'light' ? '暗く' : '明るく';
ev.lines.push(`${KEEPER_SHORT}のランプが、ちらちらと、またたきはじめた…！`, `（次に、ランプが${next}なる！変わる時に、光の波が来る。「防御」で備えよう！）`);
ev.c11bWarn = { id: c.id, next: st.phase === 'light' ? 'dark' : 'light' };
ev.warn = true;
void cf;
}
function oboroTurn(b, c, ev, stuck) {
const st = b.c11b;
const cf = c11bConf(C11B_OBORO, b);
st.acts++;
ev.upd.push(c);
tenninBack(b, ev);
if (stuck) return;
if (st.robeReady) {
c.telegraph = ROBE;
return;
}
if (st.flashReady) {
c.telegraph = FLASH;
return;
}
st.robeLeft--;
st.flashLeft--;
if (st.robeLeft <= 0) {

st.robeLeft = someoneChooses(b) ? cf.robe.every : Math.min(cf.robe.every, cf.robe.auto ?? cf.robe.every);
robeUp(b, c, ev);
return;
}
if (st.flashLeft <= 0) {
st.flashLeft = cf.flash.every;
st.flashReady = true;
ev.lines.push(`${OBORO_SHORT}の衣が、ぼうっと白く光りはじめた…！`, cf.flash.forget === false ? '（次に「忘れの光」が来る！みんなに光のダメージ。「防御」で備えよう！）' : '（次に「忘れの光」が来る！当たると、呪文か特技を忘れてしまう。「防御」で防げる！）');
ev.c11bFlashUp = { id: c.id };
ev.warn = true;
}
}
function robeUp(b, c, ev, again = false) {
const st = b.c11b;
st.robeReady = true;
const left = st.max - st.forget;
const cf = c11bConf(C11B_OBORO, b);
ev.lines.push(
again ? `${OBORO_SHORT}は、もう一度、忘れの衣を、ふわりと広げた…！` : `${OBORO_SHORT}が、うすい衣を、ふわりと広げた…！`,
cf.lose
? `（次に、スピカに「忘れの衣」がかかる！思い出が、あと${left - 1}になる…。${left <= 2 ? '今すぐ「呼びかける」で、スピカの名前をよぼう！' : '「呼びかける」で、スピカの名前をよぼう！'}）`
: '（次に、スピカに「忘れの衣」がかかる！「呼びかける」で、スピカの名前をよぼう！）',
);
ev.c11bRobeUp = { id: c.id, forget: st.forget, again };
ev.warn = true;
}


export function c11bEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c11bSwitch': lampSwitch(b, c, ev); return true;
case 'c11bRobe': robe(b, c, ev); return true;
case 'c11bFlash': flash(b, c, ev); return true;
case 'c11bCall': call(b, c, ev); return true;
case 'c11bDrop': drop(b, c, ev); return true;
case 'c11bBow': {
ev.lines.push(`${OBORO_SHORT}「…どうか、おとなしく、ひめさまをおわたしください。」`);
ev.c11bBow = { id: c.id };
return true;
}
default: return false;
}
}

function lampSwitch(b, c, ev) {
const st = b.c11b;
const cf = c11bConf(C11B_KEEPER, b);
if (!st || st.kind !== 'keeper') return;
st.warn = false;
st.left = cf.every;
st.phase = st.phase === 'light' ? 'dark' : 'light';
st.switches++;
st.waves++;
ev.fx = { type: 'ability', anim: st.phase === 'dark' ? 'c11k_dark' : 'c11k_light', actor: c.id, targets: b.aliveAllies().map((x) => x.id), side: 'enemy' };
ev.lines.push(st.phase === 'dark' ? 'ランプの光が、ふっと消えた！辺りが、暗くなった…！' : 'ランプが、ぱあっと、まぶしく光った！');
for (const t of b.aliveAllies()) {
const guard = !!t.defending;
if (guard) st.waveGuards++;
b.physHit(c, t, { mult: cf.wave.mult * (guard ? cf.wave.guardCut : 1), acc: 9 }, ev, 'phys');
}
if (cf.cut < 1) post(ev).push(st.phase === 'dark' ? '（暗い間は、呪文が効きにくい！物理で攻撃しよう！）' : '（明るい間は、物理が効きにくい！呪文で攻撃しよう！）');
ev.c11bSwitch = { id: c.id, phase: st.phase };
ev.warn = true;
ev.upd.push(c);
}

function robe(b, c, ev) {
const st = b.c11b;
const cf = c11bConf(C11B_OBORO, b);
if (!st || st.kind !== 'oboro') return;
st.robeReady = false;
st.robes++;
st.forget = Math.min(st.max, st.forget + 1);
st.peak = Math.max(st.peak, st.forget);
ev.fx = { type: 'ability', anim: 'c11o_robe', actor: c.id, targets: [c.id], side: 'enemy' };
const left = st.max - st.forget;
ev.lines.push('うすい衣が、スピカに、ふわりとかかった…。');
ev.c11bRobe = { id: c.id, forget: st.forget, left };
ev.warn = true;
ev.upd.push(c);

if (left <= 0 && !cf.lose) {
ev.lines.push('スピカ「……。」');
post(ev).push('スピカは、ぼんやりと、空を見上げている…。（「呼びかける」で、思い出がもどる！）');
return;
}
if (left <= 0) {
st.lost = true;
post(ev).push(
'スピカ「……。」',
'スピカは、何も言わずに、雲の車のほうへ、歩いていく…。',
`${OBORO_SHORT}「ひめさま。まいりましょう。」`,
'スピカは、雲の車に、つれていかれてしまった…。',
);
ev.c11bTaken = { id: c.id };
b.pendingEnd = { outcome: 'lose' };
b.queue = [];
return;
}
ev.lines.push(left === 1 ? 'スピカ「…あなたたち、だあれ…？　…ううん、知ってる…はず…」' : 'スピカ「…あれ？　わたし、どうして、ここに…？」');
post(ev).push(`（スピカの思い出　あと${left}）`);

if (c.hp <= c.maxHp * 0.5 && b.rng.chance(cf.robe.twice)) {
st.twice++;
robeUp(b, c, { ...ev, lines: post(ev) }, true);
ev.c11bRobeUp = { id: c.id, forget: st.forget, again: true };
}
}

function flash(b, c, ev) {
const st = b.c11b;
const cf = c11bConf(C11B_OBORO, b);
if (!st || st.kind !== 'oboro') return;
st.flashReady = false;
st.flashes++;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'c11o_flash', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy', element: 'light' };
const hit = [];
const kept = [];
for (const t of targets) {
const r = b.calcMagic(c, t, { base: cf.flash.base, thr: 99, element: 'light' }, 1);
if (r.dmg > 0 && !r.resisted) b.damage(c, t, Math.round(r.dmg), ev, { element: 'light' });
if (!t.alive) continue;
if (t.defending) {
kept.push(t.id);
st.flashGuards++;
continue;
}

if (cf.flash.forget === false) continue;
const k = forget(b, t, cf.flash.turns);
if (!k) continue;
hit.push(t.id);
st.forgotHits++;
post(ev).push(`${t.name}は、${k === 'spell' ? '呪文' : '特技'}を、忘れてしまった！`);
ev.upd.push(t);
}
if (kept.length && cf.flash.forget !== false) post(ev).push(`${kept.map((id) => b.get(id)?.name).join('と')}は、身を守って、光を防いだ！`);
if (hit.length) post(ev).push('（ほかの人が「呼びかける」と、すぐ思い出す。スピカの「星の歌」でも治る！）');
ev.c11bFlash = { id: c.id, hit, kept };
ev.warn = true;
ev.upd.push(c);
}

function drop(b, c, ev) {
const o = oboroOf(b);
if (!o?.alive || o.hp >= o.maxHp) {
ev.lines.push('しかし、何も起こらなかった。');
return;
}
const h = Math.min(o.maxHp - o.hp, Math.max(1, Math.round(o.maxHp * 0.02)));
o.hp += h;
ev.results = ev.results || [];
ev.results.push({ id: o.id, heal: h });
ev.lines.push(`${o.name}のHPが${h}回復した！`);
ev.c11bDrop = { id: c.id, heal: h };
ev.upd.push(o);
}

function call(b, c, ev) {
const st = b.c11b;
ev.lines.length = 0;

const ob = oboroOf(b);
if (ob) ev.upd.push(ob);
const ch = b.curCmd?.choice ?? SPICA;
ev.fx = { type: 'ability', anim: 'c11b_call', actor: c.id, targets: [c.id], side: 'ally' };
if (!st || st.kind !== 'oboro' || st.won || st.lost) {
ev.lines.push(`${c.name}は、大きな声で呼びかけた！`, 'しかし、何も起こらなかった。');
ev.c11bCall = { id: c.id, to: ch, ok: false };
return;
}
if (ch === SPICA) {
ev.lines.push(`${c.name}は、スピカの名前を、大きな声でよんだ！「スピカ！」`);
if (st.forget > 0) {
st.forget--;
st.calls++;
const left = st.max - st.forget;
ev.lines.push(`スピカ「…${c.name}…？　…うん、覚えてる！」`, `スピカの思い出が、1つもどった！（スピカの思い出　あと${left}）`);
ev.c11bCall = { id: c.id, to: SPICA, ok: true, forget: st.forget, left };
} else {
st.wasted++;
ev.lines.push('スピカは、にっこりわらった。（思い出は、まだ消えていない）');
ev.c11bCall = { id: c.id, to: SPICA, ok: false, forget: st.forget, left: st.max - st.forget };
}
return;
}
const t = b.get(ch);
if (!t || t.side !== 'ally' || !t.alive) {
ev.lines.push(`${c.name}は、大きな声で呼びかけた！`, 'しかし、へんじがない…。');
ev.c11bCall = { id: c.id, to: ch, ok: false };
return;
}
ev.lines.push(`${c.name}は、${t.name}の名前を、大きな声でよんだ！`);
if (t === c) {
ev.lines.push('しかし、自分の名前をよんでも、思い出せない…。');
ev.c11bCall = { id: c.id, to: t.id, ok: false };
return;
}
if (t.c11f) {
st.cures++;
remember(b, t, ev, true);
ev.lines.push(`${t.name}は、はっと思い出した！（忘れていた技が、また使える！）`);
ev.c11bCall = { id: c.id, to: t.id, ok: true, cured: true };
return;
}
st.wasted++;
ev.lines.push(`${t.name}は、げんきに、返事をした。`);
ev.c11bCall = { id: c.id, to: t.id, ok: false };
}


export function c11bDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c11b;
if (!st || st.won || st.lost) return dmg;

if (st.kind === 'oboro' && t.c11t && (ev?.fx?.targets?.length || 0) > 1) {
const ac = c11bConf(C11B_OBORO, b).aoeK;
if (ac < 1) {
dmg = Math.max(1, Math.round(dmg * ac));
if (ev && !ev.c11bAoe) {
ev.c11bAoe = true;
post(ev).push('（天人は、ひらりとそでをひるがえした…！1体ずつねらおう）');
}
}
return dmg;
}
if (t.id !== st.id) return dmg;

if (st.kind === 'oboro' && (ev?.fx?.targets?.length || 0) > 1) {
const ab = c11bConf(C11B_OBORO, b).aoeBoss;
if (ab < 1) dmg = Math.max(1, Math.round(dmg * ab));
}
if (st.kind === 'keeper') {
const cf = c11bConf(C11B_KEEPER, b);
const phys = !!info?.phys;
const weak = st.phase === 'light' ? phys : !phys;
if (weak) {
st.cutHits++;

dmg = Math.max(1, Math.round(dmg * (someoneChooses(b) ? cf.cut : cf.cutAuto)));
if (ev && !ev.c11bCut) {
ev.c11bCut = true;
post(ev).push(st.phase === 'light' ? '（まぶしいランプの光で、物理がはじかれた…！）' : '（暗闇に、呪文が吸い込まれた…！）');
}
} else st.goodHits++;
return dmg;
}

const cf = c11bConf(C11B_OBORO, b);

if (!someoneChooses(b)) dmg = Math.max(1, Math.round(dmg * cf.autoK));
if (tenninUp(b).length && cf.hard < 1) {
dmg = Math.max(1, Math.round(dmg * cf.hard));
if (ev && !ev.c11bHard) {
ev.c11bHard = true;
post(ev).push(`（天人が、${OBORO_SHORT}を守っている…！）`);
}
}

if (st.forget > 0 && cf.forgetK < 1) {
dmg = Math.max(1, Math.round(dmg * cf.forgetK));
if (ev && !ev.c11bVeil) {
ev.c11bVeil = true;
post(ev).push(`（忘れの衣が、${OBORO_SHORT}を包んでいる…！スピカの名前をよぼう）`);
}
}

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
oboroDown(b, t, ev);
}
return dmg;
}
function oboroDown(b, c, ev) {
const st = b.c11b;
st.won = true;
st.robeReady = false;
st.flashReady = false;
c.telegraph = null;
b.killed.push(c.species);
for (const e of tenninUp(b)) e.telegraph = null;
if (ev) {
post(ev).push(
`${OBORO_SHORT}「……。」`,
`${OBORO_SHORT}は、静かに、衣をたたんだ。`,
`${OBORO_SHORT}「…今日のところは、引きましょう。」`,
`${OBORO_SHORT}と天人たちは、雲の車に乗って、空の上へ、引いていった…。`,
);
ev.c11bDown = { id: c.id };
ev.upd.push(c);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}


export function c11bGlowCall(b, ev) {
if (!b?.c11rew?.call || !b.c9sp || b.pendingEnd || b.over || b.c9sp.called) return null;
const t = b.allies.find((a) => !a.alive && !a.fled && a.kind !== 'guest');
if (!t) return null;
b.c9sp.called = t.id;
Object.assign(t, { alive: true, hp: Math.max(1, Math.round(t.maxHp * CALL_HP)), atb: 0, status: {} });
const lines = post(ev);
lines.push(`スピカ「${t.name}！」`, `スピカの、名前をよぶ声が届いて…${t.name}が、生き返った！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal: t.hp });
ev.upd.push(t);
ev.c11bName = { to: t.id, hp: t.hp };
return ev.c11bName;
}



export function c11bPlan(b, c, decide, bestHit) {
const st = b.c11b;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || st.won || st.lost) return null;
const mode = c.knows9 ?? b.knowsCh9;
if (st.kind === 'keeper') return keeperOf(b)?.alive ? keeperPlan(b, c, decide, mode) : null;
return oboroPlan(b, c, decide, bestHit, mode);
}

export function phaseBest(b, c, t) {
const st = b.c11b;
const cf = c11bConf(C11B_KEEPER, b);
const k = (phys) => ((st.phase === 'light' ? phys : !phys) ? cf.cut : 1);
const r0 = b.calcPhys(c, t, { mult: 1 }, 1, 'phys', true);
let best = { cmd: { type: 'attack', target: t.id }, dmg: r0.dmg * r0.hit * k(true) };
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || !['enemy', 'enemies', 'group'].includes(a.target) || a.kind === 'combo' || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
let dmg = 0;
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true);
dmg = r.dmg * r.hit * (e.random ? 1 : e.hits || 1) * k(true);
} else if (e.type === 'magic') dmg = b.calcMagic(c, t, e, 1, true).dmg * k(false);
else continue;
if (dmg > best.dmg) best = { cmd: a.target === 'enemies' ? { type: 'ability', id } : { type: 'ability', id, target: t.id }, dmg };
}
return best.dmg > 0 ? best.cmd : null;
}
function keeperPlan(b, c, decide, mode) {
const st = b.c11b;
if (mode !== 'know' && mode !== 'blind') {

if (c.kind === 'player' || !st.warn || c.defending || !someoneChooses(b)) return null;
b.c11bKAuto = (b.c11bKAuto || 0) + 1;
return b.c11bKAuto % 2 ? { type: 'defend' } : null;
}
if (mode === 'blind') {
if (st.warn && !c.defending && b.rng.chance(0.15)) return { type: 'defend' };
return null;
}

if (st.warn && !c.defending) return { type: 'defend' };
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type)) return cmd;
const k = keeperOf(b);
if (!k?.alive) return cmd;
return phaseBest(b, c, k) || cmd;
}


function needSpica(b) {
const st = b.c11b;
return st.forget >= 1;
}
function oboroPlan(b, c, decide, bestHit, mode) {
const st = b.c11b;
const canCall = canUse(b, c, YOBIKAKE);
if (mode !== 'know' && mode !== 'blind') {

if (c.kind === 'player' || !canCall || !someoneChooses(b) || st.forget < 2 || queued(b, YOBIKAKE, SPICA)) return null;
b.c11bAuto = (b.c11bAuto || 0) + 1;
if (b.c11bAuto % AUTO_EVERY) return null;
st.autoCalls++;
return { type: 'ability', id: YOBIKAKE, choice: SPICA };
}
if (mode === 'blind') {

if (canCall && st.forget >= st.max - 1 && !queued(b, YOBIKAKE, SPICA) && b.rng.chance(0.25)) return { type: 'ability', id: YOBIKAKE, choice: SPICA };
if (st.flashReady && !c.defending && b.rng.chance(0.15)) return { type: 'defend' };
return null;
}

if (canCall && needSpica(b) && !queued(b, YOBIKAKE, SPICA)) return { type: 'ability', id: YOBIKAKE, choice: SPICA };
if (st.flashReady && !c.defending && !c.c11f) return { type: 'defend' };

const lost = b.aliveAllies().filter((x) => x.c11f);
if (lost.length >= 2 && songReady(b) && canUse(b, c, SONG) && !queued(b, SONG)) return { type: 'ability', id: SONG };

const healer = lost.find((x) => x !== c && x.c11f.kind === 'spell' && x.c11f.stash.some((id) => ['heal', 'revive', 'reviveAll'].includes(prim(ABILITIES[id]).type)) && !queued(b, YOBIKAKE, x.id));
if (canCall && healer) return { type: 'ability', id: YOBIKAKE, choice: healer.id };
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type)) return cmd;
if (cmd?.type === 'defend' || cmd?.type === 'item') return cmd;

const up = tenninUp(b).sort((x, y) => x.hp - y.hp);
const o = oboroOf(b);
const t = up[0] || (o?.alive ? o : null);
if (!t) return cmd;
if (cmd?.type === 'attack') return { type: 'attack', target: t.id };
if (a && a.target === 'enemy') return bestHit(b, c, t) || { ...cmd, target: t.id };
if (a && ['enemies', 'group'].includes(a.target)) return cmd;
return bestHit(b, c, t) || cmd;
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}

export function c11bBusy(b) {
const st = b.c11b;
if (!st || st.won || st.lost) return false;
if (st.kind === 'keeper') return st.warn && !!keeperOf(b)?.alive;
return st.robeReady || st.flashReady || st.forget >= st.max - 1 || tenninUp(b).length > 0;
}






export function c11bPub(c, b = c?._b11b) {
const o = {};
const st = b?.c11b;
if (!st) return o;
if (st.kind === 'keeper' && c.id === st.id) {
o.c11bKind = 'keeper';
o.lamp11b = st.phase;
o.lampWarn11b = st.warn ? 1 : 0;
o.lampLeft11b = st.left;
o.keeperStage = st.won || !c.alive ? 4 : st.warn ? 3 : st.phase === 'dark' ? 2 : 1;
return o;
}
if (st.kind !== 'oboro') return o;
if (c.id === st.id) {
o.c11bKind = 'oboro';
o.forget11b = st.forget;
o.forgetMax11b = st.max;
o.robe11b = st.robeReady ? 1 : 0;
o.flash11b = st.flashReady ? 1 : 0;
o.tennin11b = tenninUp(b).length;
o.c11bDown = st.won ? 1 : 0;
o.c11bTaken = st.lost ? 1 : 0;
o.oboroStage = st.won ? 4 : st.max - st.forget <= 1 ? 3 : st.robeReady || st.flashReady ? 2 : 1;
return o;
}
if (c.c11t) {
o.c11bKind = 'tennin';
o.back11b = !c.alive && c.c11t.dead && !c.c11t.gone ? c.c11t.left : 0;
o.gone11b = c.c11t.gone ? 1 : 0;
}
return o;
}

export function c11bAllyPub(c, b = c?._b11b) {
const o = {};
const st = b?.c11b;
if (!st || st.kind !== 'oboro') return o;
o.call11b = 1;

o.forgot11b = c.c11f ? c.c11f.kind : null;
o.forgotLeft11b = c.c11f ? c.c11f.left : null;
return o;
}
