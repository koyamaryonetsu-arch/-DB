

















import { MONSTERS } from './data/monsters.js?v=bcf5f347c9f8';
import { ABILITIES } from './data/abilities.js?v=bcf5f347c9f8';
import { SONG } from './data/abilities-c9d.js?v=bcf5f347c9f8';
import { C9D_MU, C9D_MUMU } from './data/monsters-c9d.js?v=bcf5f347c9f8';
import { C9D } from './maps/c9d-flags.js?v=bcf5f347c9f8';
import { canUse } from './ai.js?v=bcf5f347c9f8';

import { pickPeople } from './battle-c9a.js?v=bcf5f347c9f8';
import { someoneChooses } from './battle-c10a.js?v=bcf5f347c9f8';

export { SONG };
export const SPLIT = 'm9m_split';
export const WAKE = 'm9m_wake';
export const BEAMUP = 'm9m_beamup';
export const BEAM = 'm9m_beam';
export const DOONUP = 'm9m_doonup';
export const DOON = 'm9m_doon';
export const SONG_MAX = 5;
export const SONG_HEAL = 0.1;
export const AUTO_EVERY = 3;

export const BAD_STATUS = ['poison', 'sleep', 'confuse', 'paralyze', 'blind', 'silence', 'okashi'];
export const OKASHI = 'okashi';

const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const post = (ev) => (ev.postLines = ev.postLines || []);
const confOf = (m) => MONSTERS[m?.species]?.c9d || null;


export function peopleOf9d(b) {
if (b?.c9dPeople) return b.c9dPeople;
const al = b?.allies || [];
const p = al.filter((a) => a.kind === 'player').length;
const n = p ? Math.floor(p + al.filter((a) => a.kind === 'monster').length * 0.5) : 0;
return Math.max(1, Math.min(5, n || 4));
}
export function muConf(m, b = null) {
const c = MONSTERS[C9D_MU].c9d;
void m;

const pick = pickPeople(c, b, peopleOf9d);
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
return {
tired: pick('tired', c.tired ?? 0.15),
spd: pick('spd', 1),
wakeOn: c.wakeOn ?? true, split: c.split ?? 0.75, part: c.part ?? 0.6, wake: pick('wake', c.wake ?? 0.4), wakeUp: pick('wakeUp', c.wakeUp ?? 0.2), apart: c.apart ?? 0.25, angry: c.angry ?? 1.5,
beam: { every: 4, wait: 1, turns: 2, taken: 1.5, ...(c.beam || {}), every: pick('beamEvery', c.beam?.every ?? 4), wait: pick('beamWait', c.beam?.wait ?? 1) },
doon: { every: 4, wait: 1, mult: 1.3, guardCut: 0.45, ...(c.doon || {}), every: pick('doonEvery', c.doon?.every ?? 4), wait: pick('doonWait', c.doon?.wait ?? 1), mult: (c.doon?.mult ?? 1.3) * pick('doonK', 1) },
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
};
}
export const muState = (b) => b?.c9mu || null;
export const muOf = (b) => (b?.c9mu ? b.get(b.c9mu.mu) : null);
export const mumuOf = (b) => (b?.c9mu ? b.get(b.c9mu.mumu) : null);
export const musOf = (b) => [muOf(b), mumuOf(b)].filter(Boolean);
export const partnerOf = (b, c) => (c?.species === C9D_MU ? mumuOf(b) : c?.species === C9D_MUMU ? muOf(b) : null);
export const songOf = (b) => b?.c9sp?.song || null;
export const songReady = (b) => { const s = songOf(b); return !!s && s.charge >= s.max; };
export const okashiOf = (c) => !!c?.status?.[OKASHI];



export function setupC9d(b, lines) {
let on = false;
try {
if (b.hooks?.leaderFlag?.(C9D.song1)) b.c9songOn = true;
} catch { /* */ }
const mu = b.enemies.find((e) => e.species === C9D_MU);
if (mu) {
setupMu(b, mu, lines);
b.c9songOn = true;
on = true;
}
return on;
}

export function addSong(b) {
const s = b.c9sp;
if (!s || s.song) return s?.song || null;

s.song = { charge: 0, max: b.c10rew?.songMax || SONG_MAX, uses: 0 };
for (const a of b.allies) if (!a.abilities.includes(SONG)) a.abilities = [SONG, ...a.abilities];
return s.song;
}
export function songPub(b) {
const s = songOf(b);
return s ? { charge: s.charge, max: s.max } : null;
}

function setupMu(b, m, lines) {
const mc = muConf(m, b);
if (mc.hp !== 1) m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * mc.hp));
if (mc.atk !== 1) m.atk = Math.max(1, Math.round(m.atk * mc.atk));
const mm = b.enemies.find((e) => e.species === C9D_MUMU);

if (mc.spd !== 1) for (const e of [m, mm].filter(Boolean)) e.speed = (e.speed || 1) * mc.spd;
b.c9mu = { mu: m.id, mumu: mm?.id || null, split: false, won: false, H0: null, atk0: null, power: 1, wakes: 0, pair: 0, splits: 0, kos: 0, angers: 0, beams: 0, blocked: 0, okashi: 0, doons: 0, doonGuards: 0 };


Object.defineProperty(b.c9mu, 'tele', { enumerable: false, get: () => c9dTele(b) });
for (const e of [m, mm].filter(Boolean)) {
Object.defineProperty(e, '_b9', { value: b, enumerable: false, configurable: true, writable: true });
e.c9m = { acts: 0, beamLeft: mc.beam.every + (e === mm ? 2 : 0), beamAim: null, beamWait: 0, doon: false, doonWait: 0, angry: false, ko: false, sit: false };
}

if (mm) {
Object.assign(mm, { alive: false, hp: 0, atk: m.atk });
mm.c9m.hidden = true;
}
lines.push(
`${m.name}「遊ぼう！遊ぼう！」`,
`${m.name}「ここの星たち、ずーっとねてるんだもん。つまんないの。」`,
'（ムウが2体になったら、同じくらいにけずって、2体一緒に倒そう…！）',
);
}


export function c9dTele(b) {
const st = b?.c9mu;
if (!st || st.won) return null;
const up = musOf(b).filter((x) => x.alive && x.c9m);
if (up.some((x) => x.c9m.beamAim)) return 'beam';
if (up.some((x) => x.c9m.doon)) return 'doon';
return null;
}


export function c9dGlow(b, out, lines) {
const s = songOf(b);
if (!s || s.charge >= s.max) return;
s.charge++;
if (s.charge >= s.max) {
lines.push('スピカ「歌えるよ！星の歌！」');
out.songReady = true;
}
}


export function c9dTurnStart(b, c, ev, stuck) {
if (c.side === 'ally' || !c.c9m || !b.c9mu) return;
const st = b.c9mu;
const k = c.c9m;
const mc = muConf(c, b);
if (c.telegraph || st.won) return;
k.acts++;
ev.upd.push(c);

if (st.atk0 == null) st.atk0 = muOf(b)?.atk || c.atk;
if (st.H0 == null) st.H0 = muOf(b)?.maxHp || c.maxHp;
angryCheck(b, ev);
if (stuck) return;
const p = partnerOf(b, c);
if (!st.split) {
if (c.hp <= c.maxHp * mc.split) {
c.telegraph = SPLIT;
return;
}
} else if (p && !p.alive) {

k.doon = false;
if (!k.tiredSaid) {
k.tiredSaid = true;
ev.lines.push(`${c.name}「…起きてよぉ…。でも、もう、へとへと…」`);
}
}

if (k.beamAim) {
if (k.beamWait > 0) {
k.beamWait--;
ev.c9mBeamLeft = { id: c.id, aim: k.beamAim, left: k.beamWait };
ev.lines.push(`（${b.get(k.beamAim)?.name || ''}が、ねらわれている…！「防御」で身を守ろう！）`);
return;
}
c.telegraph = BEAM;
return;
}

if (k.doon) {
if (k.doonWait > 0) {
k.doonWait--;
ev.c9mDoonLeft = { id: c.id, left: k.doonWait };
ev.lines.push('（ムウとムウムウが、手をつないで、力をためている…！「防御」で備えよう！）');
return;
}
c.telegraph = DOON;
return;
}
k.beamLeft--;
if (k.beamLeft <= 0) {
c.telegraph = BEAMUP;
return;
}
if (st.split && p?.alive && !p.c9m?.doon) {
st.pair++;
if (st.pair >= mc.doon.every) {
st.pair = 0;
c.telegraph = DOONUP;
}
}
}


function angryCheck(b, ev) {
const st = b.c9mu;
const mc = muConf(null, b);
const two = musOf(b);
const both = st.split && two.length === 2 && two.every((x) => x.alive);
for (const x of two) {
const p = partnerOf(b, x);
const mad = both && x.hp - p.hp > x.maxHp * mc.apart;
if (mad && !x.c9m.angry) {
st.angers++;
ev.lines.push(`${x.name}「仲間外れは、いやだ！」`, `${x.name}は、ぷんぷんおこっている！（HPを、同じくらいにけずろう！）`);
ev.c9mAngry = { id: x.id };
ev.warn = true;
ev.upd.push(x);
}
x.c9m.angry = mad;
x.atk = Math.max(1, Math.round(st.atk0 * st.power * (mad ? mc.angry : 1)));
}
}


export function c9dEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c9mSplit': split(b, c, ev); return true;
case 'c9mWake': wake(b, c, ev); return true;
case 'c9mBeamUp': beamUp(b, c, ev); return true;
case 'c9mBeam': beam(b, c, ev); return true;
case 'c9mDoonUp': doonUp(b, c, ev); return true;
case 'c9mDoon': doon(b, c, ev); return true;
case 'c9dSong': song(b, c, ev); return true;
default: return false;
}
}

function split(b, c, ev) {
const st = b.c9mu;
const mm = mumuOf(b);
if (!st || st.split) return;
const mc = muConf(c, b);
st.split = true;
st.splits++;
const hp = Math.max(1, Math.round((st.H0 || c.maxHp) * mc.part));
c.maxHp = c.hp = hp;
ev.lines.push('…ぽんっ！！', `${c.name}が、二つに分かれた！`);
if (mm) {
Object.assign(mm, { alive: true, hp, maxHp: hp, status: {}, buffs: {}, debuffs: {}, atb: 30, ready: false, queued: false, telegraph: null, defending: false });
mm.atk = c.atk;
mm.c9m.hidden = false;
ev.lines.push(`${mm.name}「やっほー！一緒に遊ぼ！」`, `${c.name}「わーい！二人なら、楽しいね！」`);
ev.upd.push(mm);
}
ev.lines.push(muConf(c, b).wakeOn ? '（片方だけたおしても、起こされてしまう…！2体を同じくらいにけずろう！）' : '（ムウが、二人になった！2体とも、倒そう！）');
ev.fx = { type: 'ability', anim: 'c9m_split', actor: c.id, targets: [c.id, ...(mm ? [mm.id] : [])], side: 'enemy' };
ev.c9mSplit = { id: c.id, other: mm?.id || null, wake: !!muConf(c, b).wakeOn };
ev.warn = true;
ev.upd.push(c);
}

function wake(b, c, ev) {
const st = b.c9mu;
const p = partnerOf(b, c);
if (!st || !p || p.alive) {
ev.lines.push(`${c.name}は、楽しそうに、くるくる回っている。`);
return;
}
const mc = muConf(c, b);
Object.assign(p, { alive: true, hp: Math.max(1, Math.round(p.maxHp * mc.wake)), status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null, defending: false });
Object.assign(p.c9m, { ko: false, beamAim: null, beamWait: 0, doon: false, doonWait: 0 });

const k = b.killed.lastIndexOf(p.species);
if (k >= 0) b.killed.splice(k, 1);
st.wakes++;
st.power = Math.round((st.power + mc.wakeUp) * 100) / 100;
for (const x of musOf(b)) x.atk = Math.max(1, Math.round(st.atk0 * st.power * (x.c9m.angry ? mc.angry : 1)));
ev.lines.push(`${p.name}「…ふぁ？」`, `${p.name}は、目をさました！`, `${c.name}「よーし、もっと遊ぼう！」（2体とも、攻撃力が上がった！）`);
ev.fx = { type: 'ability', anim: 'c9m_wake', actor: c.id, targets: [p.id], side: 'enemy' };
ev.c9mWake = { id: c.id, to: p.id, wakes: st.wakes };
ev.warn = true;
ev.upd.push(c, p);
}

function beamUp(b, c, ev) {
const k = c.c9m;
if (!k) return;
const mc = muConf(c, b);
k.beamLeft = mc.beam.every;

const aimed = musOf(b).map((x) => x.c9m?.beamAim).filter(Boolean);
const all = b.aliveAllies();
const pool = all.filter((x) => !okashiOf(x) && !aimed.includes(x.id));

if (!pool.length) {
ev.lines.push(`${c.name}「…みんな、もう、ねらわれてるや。」`);
return;
}
const t = pool[b.rng.int(0, pool.length - 1)];
k.beamAim = t.id;
k.beamWait = mc.beam.wait;
ev.lines.push(`${c.name}が、${t.name}を、じーっと見ている…！`, `${c.name}「ねえ、おかしになってよ〜」`, `（ねらいは${t.name}…！「防御」で身を守ろう！）`);
ev.c9mBeamUp = { id: c.id, aim: t.id };
ev.warn = true;
ev.upd.push(c);
}

function beam(b, c, ev) {
const st = b.c9mu;
const k = c.c9m;
if (!k) return;
const mc = muConf(c, b);
const t = b.get(k.beamAim);
k.beamAim = null;
k.beamWait = 0;
st.beams++;
if (!t?.alive) {
ev.lines.push('おかしビームは、だれにも当たらなかった。');
return;
}
ev.fx = { type: 'ability', anim: 'c9m_beam', actor: c.id, targets: [t.id], side: 'enemy' };
if (t.defending) {
st.blocked++;
ev.lines.push(`${t.name}は、身を守って、おかしビームを跳ね返した！`, `${c.name}「ちぇ〜っ。」`);
ev.c9mBeam = { id: c.id, to: t.id, blocked: true };
ev.upd.push(t);
return;
}
st.okashi++;
setOkashi(b, t, mc.beam.turns, ev);
ev.lines.push(`${t.name}は、ぽんっと、大きなおかしになってしまった！`, '（おかしの間は、動けない！スピカの「星の歌」でなおそう！）');
ev.c9mBeam = { id: c.id, to: t.id, blocked: false };
ev.warn = true;
}

export function setOkashi(b, t, turns, ev = null) {
t.status[OKASHI] = { turns: turns + (t.ready || t.queued ? 0 : 0) };

if (t.ready) t.ready = false;
b.queue = b.queue.filter((q) => q.id !== t.id);
t.queued = false;
t.atb = 0;
if (ev) ev.upd.push(t);
}

function doonUp(b, c, ev) {
const k = c.c9m;
const p = partnerOf(b, c);
if (!k || !p?.alive) return;
const mc = muConf(c, b);
k.doon = true;
k.doonWait = mc.doon.wait;
ev.lines.push(`${c.name}と${p.name}が、手をつないだ！`, `${p.name}「いいよ〜！せーの、で、いくよ！」`, '（次に、いっしょにドーンが来る…！「防御」で備えよう！）');
ev.c9mDoonUp = { id: c.id, with: p.id };
ev.warn = true;
ev.upd.push(c, p);
}

function doon(b, c, ev) {
const st = b.c9mu;
const k = c.c9m;
if (!k) return;
k.doon = false;
const p = partnerOf(b, c);
if (!p?.alive) {
ev.lines.push(`${c.name}「…あれ？ひとりじゃ、できないや。」`);
return;
}
const mc = muConf(c, b);
st.doons++;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'c9m_doon', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
let guarded = 0;
for (const t of targets) {
if (t.defending) guarded++;
b.physHit(c, t, { mult: mc.doon.mult * (t.defending ? mc.doon.guardCut : 1), acc: 9 }, ev, 'phys');
}
st.doonGuards += guarded;
if (guarded) ev.lines.push(guarded === targets.length ? 'みんな、身を守って、こらえた！' : '身を守った人は、こらえた！');
ev.c9mDoon = { id: c.id, with: p.id, guarded };
ev.warn = true;
ev.upd.push(c, p);
}


function song(b, c, ev) {
const s = songOf(b);
if (!s) {
ev.lines.push('しかし、何も起こらなかった。');
return;
}
if (s.charge < s.max) {
ev.lines.push('しかし、スピカの歌は、まだたまっていない…。');
return;
}
s.charge = 0;
s.uses++;
ev.lines.push('スピカが、星の歌を歌った♪', '暖かい歌声が、みんなを包み込む…');
ev.fx = { type: 'ability', anim: 'c9d_song', actor: c.id, targets: b.aliveAllies().map((x) => x.id), side: 'ally' };
ev.results = ev.results || [];
const cured = [];
for (const t of b.aliveAllies()) {
const bad = BAD_STATUS.filter((k) => t.status?.[k]);
if (bad.length) {
for (const k of bad) delete t.status[k];
cured.push(t);

if (bad.some((k) => ['sleep', 'paralyze', OKASHI].includes(k)) && !t.queued && !t.ready) t.atb = Math.max(t.atb, 60);
}
const heal = Math.min(t.maxHp - t.hp, Math.max(1, Math.round(t.maxHp * SONG_HEAL)));
if (heal > 0) {
t.hp += heal;
ev.results.push({ id: t.id, heal });
}
ev.upd.push(t);
}
if (cured.length) ev.lines.push(`${cured.map((x) => x.name).join('と')}は、元にもどった！`);
ev.lines.push('みんなのHPが、少し回復した！');
ev.c9dSong = { by: c.id, cured: cured.map((x) => x.id) };
ev.c9Spica = { light: b.c9sp.light, max: b.c9sp.max, song: songPub(b) };
ev.upd.push(c);
}





export function c9dDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || !t?.c9m || !b.c9mu) return dmg;
const st = b.c9mu;
if (!st.split && t.species === C9D_MU) return Math.max(0, Math.min(dmg, t.hp - 1));

if (st.split && !st.won && dmg >= t.hp && muConf(t, b).wakeOn) {
const p = partnerOf(b, t);
if (p?.alive && !tiredOf(p, b)) {
wakeNow(b, t, p, ev);

t.hp += dmg;
void c; void info;
return dmg;
}
}
return dmg;
}

export const tiredOf = (x, b) => !!x?.alive && !!b?.c9mu?.split && x.hp <= x.maxHp * muConf(x, b).tired;
function wakeNow(b, t, p, ev) {
const st = b.c9mu;
const mc = muConf(t, b);
t.hp = Math.max(1, Math.round(t.maxHp * mc.wake));
t.status = {};
t.telegraph = null;
Object.assign(t.c9m, { beamAim: null, beamWait: 0, doon: false, doonWait: 0 });
if (p.c9m?.doon) p.c9m.doon = false;
st.kos++;
st.wakes++;
st.power = Math.round((st.power + mc.wakeUp) * 100) / 100;
for (const x of musOf(b)) x.atk = Math.max(1, Math.round(st.atk0 * st.power * (x.c9m.angry ? mc.angry : 1)));
if (ev) {
post(ev).push(`${t.name}「ばたんきゅう〜…」`, `${p.name}「起きて、起きて！」`, `${t.name}は、すぐに目をさました！（2体とも、攻撃力が上がった！）`,
`（${p.name}が元気なうちは、すぐ起こされる…！2体とも、へとへとにしてから、倒そう！）`);
ev.c9mWake = { id: p.id, to: t.id, wakes: st.wakes, now: true };
ev.warn = true;
ev.upd.push(t, p);
}
}

export function c9dTaken(b, c, t, dmg, ev) {
if (!(dmg > 0) || t?.side !== 'ally' || !okashiOf(t)) return dmg;
const mu = muOf(b);
const k = mu ? muConf(mu, b).beam.taken : 1.5;
if (ev && !ev.c9dSoft) {
ev.c9dSoft = true;
post(ev).push(`（${t.name}は、おかしなので、やわらかい…！大ダメージ！）`);
}
return Math.round(dmg * k);
}

export function c9dIncap(b, c, ev) {
const s = c.status[OKASHI];
if (!s) return false;
s.turns--;
ev.name = 'おかし';
if (s.turns <= 0) {
delete c.status[OKASHI];
ev.lines.push(`${c.name}は、ぽんっと、元の姿にもどった！`);
ev.atbAfter = 60;
} else ev.lines.push(`${c.name}は、おかしになっていて、動けない…`);
ev.c9dOkashi = { id: c.id, left: Math.max(0, s.turns) };
ev.upd.push(c);
return true;
}


export function c9dKill(b, t, ev) {
const st = b.c9mu;
if (!st || !t?.c9m || t.side !== 'enemy') return;
const p = partnerOf(b, t);
Object.assign(t.c9m, { beamAim: null, beamWait: 0, doon: false, doonWait: 0 });
if (p?.alive && st.split) {

t.c9m.ko = true;
st.kos++;
if (p.c9m) p.c9m.doon = false;
if (p.telegraph === DOON || p.telegraph === DOONUP) p.telegraph = null;
if (ev) {
post(ev).push(`${t.name}「ばたんきゅう〜…」`, `${p.name}「お、起きて…。…へとへとで、起こせないよぉ…」`, `（今のうちに、${p.name}も倒そう！）`);
ev.c9mKO = { id: t.id, by: p.id };
ev.warn = true;
ev.upd.push(p);
}
return;
}

st.won = true;
for (const x of musOf(b)) Object.assign(x.c9m, { ko: false, sit: true });
if (ev) {
const two = musOf(b).filter((x) => !x.c9m.hidden);
post(ev).push(
`${two.map((x) => x.name).join('と')}は、ならんで、ぺたんと座りこんだ。`,
`${MONSTERS[C9D_MU].short}「…はあ、はあ。楽しかったぁ〜。」`,
...(two.length > 1 ? [`${MONSTERS[C9D_MUMU].short}「こんなに遊んだの、初めて！」`] : []),
);
ev.c9mWin = { ids: two.map((x) => x.id) };
ev.upd.push(...two);
}
}



export function c9dPlan(b, c, decide, bestHit) {
const st = b.c9mu;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || st.won) return null;
const mode = c.knows9 ?? b.knowsCh9;
const up = musOf(b).filter((x) => x.alive);
if (!up.length) return null;
const high = up.slice().sort((x, y) => y.hp / y.maxHp - x.hp / x.maxHp || y.hp - x.hp)[0];
void FINISH;
if (mode !== 'know' && mode !== 'blind') {


if (c.kind === 'player' || c.kind === 'monster' || up.length < 2 || !someoneChooses(b)) return null;
b.c9mAuto = (b.c9mAuto || 0) + 1;
if (b.c9mAuto % AUTO_EVERY) return null;
return bestHit(b, c, high);
}


const soon = (w) => !(w > 0) || b.allies.length > 1;
const aimed = up.some((x) => x.c9m?.beamAim === c.id && soon(x.c9m.beamWait));
const doonSoon = up.some((x) => x.c9m?.doon && soon(x.c9m.doonWait));
const stuckMates = b.aliveAllies().filter((x) => okashiOf(x) || x.status?.sleep || x.status?.paralyze);
const canSong = songReady(b) && canUse(b, c, SONG) && !b.queue.some((q) => q.cmd?.id === SONG);
if (mode === 'blind') {
if ((aimed || doonSoon) && !c.defending && b.rng.chance(0.15)) return { type: 'defend' };
if (stuckMates.length && canSong && b.rng.chance(0.15)) return { type: 'ability', id: SONG };
return null;
}

if (aimed && !c.defending) return { type: 'defend' };
if (stuckMates.length && canSong) return { type: 'ability', id: SONG };

if (doonSoon && !c.defending && !b.allies.some((x) => !x.fled && !x.alive)) return { type: 'defend' };
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.4))) return cmd;

if (st.split && up.length === 1) return bestHit(b, c, up[0]) || cmd;

if (up.length === 2 && up.every((x) => tiredOf(x, b))) {
const all = bestAll(b, c, up);
if (all) return all;
}
const isMu = (id) => !!b.get(id)?.c9m;
if (cmd?.type === 'attack' && isMu(cmd.target)) return { type: 'attack', target: high.id };
if (a?.target === 'enemy' && isMu(cmd.target)) return { ...cmd, target: high.id };
return cmd;
}

export const FINISH = 0.3;

function bestAll(b, c, ts) {
let best = null;
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || a.target !== 'enemies' || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
let dmg = 0;
for (const t of ts) {
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true);
dmg += r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
} else if (e.type === 'magic') dmg += b.calcMagic(c, t, e, 1, true).dmg;
}
if (dmg > 0 && (!best || dmg > best.dmg)) best = { cmd: { type: 'ability', id }, dmg };
}
return best?.cmd || null;
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}

export function c9dBusy(b) {
const st = b.c9mu;
if (!st || st.won) return false;
const up = musOf(b).filter((x) => x.alive);
if (up.some((x) => x.c9m?.beamAim || x.c9m?.doon)) return true;
if (b.aliveAllies().some((x) => okashiOf(x)) && songReady(b)) return true;
return false;
}




export function c9dPub(c, b = c?._b9) {
const o = {};
if (!c?.c9m || !b?.c9mu) return o;
const st = b.c9mu;
const k = c.c9m;
o.muStage = st.split ? 1 : 0;
o.muHide = k.hidden ? 1 : 0;
o.muKO = !c.alive && k.ko && !st.won ? 1 : 0;
o.muSit = st.won && !k.hidden ? 1 : 0;
o.muAngry = c.alive && k.angry ? 1 : 0;
o.muBeamAim = c.alive ? k.beamAim || null : null;
o.muBeamLeft = k.beamAim ? k.beamWait : null;
o.muDoon = c.alive && k.doon ? 1 : 0;
o.muDoonLeft = k.doon ? k.doonWait : null;
o.muWakes = st.wakes;
o.muPower = st.power;
o.muTele = c9dTele(b);

o.muWake = muConf(c, b).wakeOn ? 1 : 0;
o.muTired = o.muWake && tiredOf(c, b) ? 1 : 0;
return o;
}
void C9D_MUMU;
