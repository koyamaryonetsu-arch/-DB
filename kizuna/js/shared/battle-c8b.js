






















import { MONSTERS } from './data/monsters.js?v=9507974a6014';
import { ABILITIES } from './data/abilities.js?v=9507974a6014';
import { C8_PAIN, C8_PANIC, C8_HADES, HADES_BLUE, HADES_RED, RED_ACTIONS } from './data/monsters-c8b.js?v=9507974a6014';
import { BUFF_ACTS } from './buff-acts.js?v=9507974a6014';

import { atbRate } from './battle.js?v=9507974a6014';
import { canUse } from './ai.js?v=9507974a6014';
import { AUTO_GUARD } from './battle-ch6.js?v=9507974a6014';

import { setupC8c, c8cTurnStart, c8cEffect, c8cPlan, c8cPub, c8cDamage, c8cKill } from './battle-c8c.js?v=9507974a6014';

export { C8_PAIN, C8_PANIC, C8_HADES };
export const FUSE = 'm8i_fuse';
export const QUARREL = 'm8i_quarrel';
export const PANIC = 'm8i_panic';
export const RAGE = 'm8i_rage';
export const SOLO = 'm8i_solo';
export const CONTRACT = 'm8h_contract';
export const SOUL = 'm8h_soul';
export const HOT = 'm8h_hot';
export const ANGER = 'm8h_anger';
export const ERUPT = 'm8h_erupt';
export const COOL = 'm8h_cool';
export const RED_NAME = 'おこったハデロス';
const FOES = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const post = (ev) => (ev.postLines = ev.postLines || []);

const confOf = (m) => MONSTERS[m?.species]?.c8b || null;
export function impsConf(m) {
const c = confOf(m)?.imps || {};
return {
every: 5, plot: 2, breakAt: 0.07, ...c,
fuse: { mult: 0.95, ignoreDef: 0.3, ...(c.fuse || {}) },
panic: { turns: 3, k: 1.5, ...(c.panic || {}) },
rage: { atk: 1.3, spd: 1.25, every: 3, mult: 0.85, ...(c.rage || {}) },
};
}
export function hadesConf(m) {
const c = confOf(m) || {};
return {
contract: { every: 4, turns: 2, drain: 0.12, heal: 0.008, soulHeal: 0.04, ...(c.contract || {}) },
p2At: c.p2At ?? 0.5,
red: { atk: 1.08, ...(c.red || {}) },
erupt: { every: 3, p3At: 0.2, p3Every: 2, base: [380, 410], chillAt: 1, ...(c.erupt || {}) },
};
}
const short = (m) => MONSTERS[m?.species]?.short || m?.name || '';
export const impsOf = (b) => b.enemies.filter((e) => e.c8imp);
const aliveImps = (b) => impsOf(b).filter((e) => e.alive);
export const bothUp = (b) => aliveImps(b).length >= 2;
const partnerOf = (b, c) => impsOf(b).find((e) => e !== c) || null;
const hadesOf = (b) => b.enemies.find((e) => e.c8hd && e.alive) || null;
export const formOfH = (m) => m?.c8hd?.form || 0;

export function plotting(b) {
const s = b.c8imps;
if (!s || !bothUp(b)) return false;
if (aliveImps(b).some((e) => e.c8imp.quarrel)) return false;
return s.left <= impsConf(aliveImps(b)[0]).plot;
}
const soloEvery = (c) => impsConf(c).rage.every;
const eruptEvery = (c) => {
const e = hadesConf(c).erupt;
return c.hp / c.maxHp < e.p3At ? e.p3Every : e.every;
};


export const eruptSoon = (h) => !!h?.c8hd && h.c8hd.form === 2 && !h.c8hd.cool && h.c8hd.left <= hadesConf(h).erupt.chillAt;

export function bound(b, h = hadesOf(b)) {
const id = h?.c8hd?.contract?.id;
const x = id ? b.get(id) : null;
return x?.alive ? x : null;
}


export function setupC8b(b) {
const lines = [];
let imps = 0;
for (const e of b.enemies) {
const conf = confOf(e);
if (!conf) continue;
if (conf.kind === 'imps') {
e.c8imp = { role: conf.role, quarrel: false, panic: 0, rage: false, left: 0 };
imps++;
}
if (conf.kind === 'hades') {
e.c8hd = { form: 1, left: hadesConf(e).contract.every, contract: null, hot: false, cool: false, flicker: false, contracts: 0, burns: 0, souls: 0, erupts: 0, cools: 0 };
lines.push(`${e.name}「やあやあ、ようこそ、よみの国へ！ゆっくりしていきなよ。…ずーっとね！」`, '（ハデロスの髪の毛は、青い炎…！青い炎のときは、氷がよく効きそうだ…！）');
}
}
if (imps) {
const any = impsOf(b)[0];
const ic = impsConf(any);
b.c8imps = { left: ic.every, every: ic.every, plotAt: ic.plot, both: bothUp(b), quarrel: false, fuses: 0, quarrels: 0, panics: 0, rages: 0, solos: 0 };

for (const e of impsOf(b)) e.c8imp.s = b.c8imps;
lines.push('ペイニック「いくぞ、パニクル！」', 'パニクル「お、おう、ペイニック！」', '（2ひきが、ひそひそ相談を始めたら、強い一撃で邪魔をしよう…！）');
}
if (lines.length) b.emit({ t: 'msg', lines, dur: 1300 });

setupC8c(b);
}



export function c8bTurnStart(b, c, ev, stuck) {

c8cTurnStart(b, c, ev, stuck);
if (c.c8imp) impTurn(b, c, ev, stuck);
else if (c.c8hd) hadesTurn(b, c, ev, stuck);
}

function impTurn(b, c, ev, stuck) {
const me = c.c8imp;
const s = b.c8imps;
const ic = impsConf(c);
if (c.telegraph || !s) return;

if (me.quarrel) {
me.quarrel = false;
s.quarrel = aliveImps(b).some((e) => e.c8imp.quarrel);
if (!stuck) c.telegraph = QUARREL;
ev.upd.push(c);
return;
}
if (bothUp(b)) {
if (s.left <= 1) {
if (!stuck) c.telegraph = FUSE;
ev.upd.push(...aliveImps(b));
return;
}
s.left--;
if (s.left === ic.plot) ev.lines.push('ペイニックとパニクルが、ひそひそ相談を始めた…', '（今、どちらかに強い一撃を当てれば、作戦を邪魔できそうだ…！）');
if (s.left === 1) ev.lines.push('2ひきが、目を合わせて、にやりと笑った…！', '（次にどちらかが動くと、ばけばけ大がったい…！邪魔するか、身を守れ！）');
ev.c8bImpLeft = { id: c.id, left: s.left, every: s.every, plot: s.left <= ic.plot };
ev.upd.push(...aliveImps(b));
return;
}

if (me.panic > 0) {
me.panic--;
if (!stuck) c.telegraph = PANIC;
if (me.panic === 0) post(ev).push(`（${c.name}が、だんだん顔を赤くしてきた…！次は、カンカンにおこるぞ！）`);
ev.c8bPanicLeft = { id: c.id, left: me.panic };
ev.upd.push(c);
return;
}
if (!me.rage) {
if (!stuck) c.telegraph = RAGE;
ev.upd.push(c);
return;
}
me.left = Math.min(me.left || soloEvery(c), soloEvery(c));
if (me.left <= 1) {
if (!stuck) c.telegraph = SOLO;
} else {
me.left--;
if (me.left === 1) ev.lines.push(`${c.name}が、ぷくーっと大きくふくらみ始めた…！`, `（次に${c.name}が動くと、一人ばけばけ…！身を守れ！）`);
ev.c8bSoloLeft = { id: c.id, left: me.left, every: soloEvery(c) };
}
ev.upd.push(c);
}

function hadesTurn(b, c, ev, stuck) {
const h = c.c8hd;
const hc = hadesConf(c);
if (c.telegraph) return;

if (h.hot) {
h.hot = false;
if (!stuck) c.telegraph = HOT;
ev.upd.push(c);
return;
}
if (h.cool) {
h.cool = false;
if (!stuck) c.telegraph = COOL;
ev.upd.push(c);
return;
}
if (h.form === 1) {
if (c.hp / c.maxHp < hc.p2At) {
if (!stuck) c.telegraph = ANGER;
ev.upd.push(c);
return;
}

if (h.contract) {
const x = bound(b, c);
if (!x) h.contract = null;
else if (h.contract.left <= 0) {
if (!stuck) c.telegraph = SOUL;
ev.upd.push(c);
return;
} else {
drain(b, c, x, ev);
ev.upd.push(c);
return;
}
}
if (h.left <= 1) {
if (!stuck) c.telegraph = CONTRACT;
} else {
h.left--;
if (h.left === 1) ev.lines.push(`${c.name}が、ふところから、巻物を取り出した…`, '（次にハデロスが動くと、魂の契約…！契約書は、炎で燃えるはずだ！）');
ev.c8bContractLeft = { id: c.id, left: h.left, every: hc.contract.every };
}
ev.upd.push(c);
return;
}

h.left = Math.min(h.left, eruptEvery(c));
if (h.left <= 1) {
if (!stuck) c.telegraph = ERUPT;
} else {
h.left--;
const ca = hadesConf(c).erupt.chillAt;
if (h.left === ca && ca > 1) ev.lines.push(`${c.name}の髪の毛が、ぐんぐん高くなってきた…！`, '（もうすぐ、よみの大噴火…！今のうちに、氷で頭を冷やせ！）');
if (h.left === 1) ev.lines.push(`${c.name}の髪の毛が、ごうごうと、高くもえ上がった…！`, '（次にハデロスが動くと、よみの大噴火…！氷で頭を冷やすか、身を守れ！）');
ev.c8bEruptLeft = { id: c.id, left: h.left, every: eruptEvery(c) };
}
ev.upd.push(c);
}


function drain(b, c, x, ev) {
const h = c.c8hd;
const hc = hadesConf(c).contract;
const amt = Math.max(1, Math.round(x.maxHp * hc.drain));
ev.lines.push(`契約書が、あやしく光った…！${x.name}の魂が、吸い取られていく…`);
const d = Math.min(amt, Math.max(0, x.hp - 1));
if (d > 0) b.damage(c, x, d, ev, { element: 'dark' });
const heal = Math.round(c.maxHp * hc.heal);
c.hp = Math.min(c.maxHp, c.hp + heal);
h.contract.left--;
h.contract.drains++;
if (h.contract.left <= 0) post(ev).push(`（次にハデロスが動くと、${x.name}の魂が、とられてしまう…！炎で、契約書を燃やせ！）`);
ev.c8bDrain = { id: c.id, who: x.id, left: h.contract.left, dmg: d };
ev.upd.push(x);
}


export function c8bEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c8bFuse': fuse(b, c, ev); return true;
case 'c8bQuarrel': ev.c8bQuarrelAct = { id: c.id }; return true;
case 'c8bPanic': ev.c8bPanicAct = { id: c.id, left: c.c8imp?.panic || 0 }; return true;
case 'c8bRage': rage(b, c, ev); return true;
case 'c8bSolo': solo(b, c, ev); return true;
case 'c8bContract': contract(b, c, ev); return true;
case 'c8bSoul': soul(b, c, ev); return true;
case 'c8bHot': ev.c8bHot = { id: c.id }; return true;
case 'c8bAnger': anger(b, c, ev); return true;
case 'c8bErupt': erupt(b, c, ev); return true;
case 'c8bCool': ev.c8bCoolAct = { id: c.id }; return true;

default: return c8cEffect(b, c, a, eff, ev);
}
}


function physAll(b, c, mult, ignoreDef, ev) {
const targets = b.aliveAllies();
for (const t of targets) b.physHit(c, t, { mult, ignoreDef, acc: 1.2 }, ev, 'phys');
return targets;
}


function fuse(b, c, ev) {
const s = b.c8imps;
const ic = impsConf(c);
const p = partnerOf(b, c);
if (s) {
s.left = s.every;
s.fuses++;
}
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'b8i_fuse', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
if (!p?.alive) {
ev.lines.push('しかし、あいぼうがいない！');
return;
}
ev.lines.push(`${short(c)}と${short(p)}が、ボワンとけむりに包まれて、大きな大きなおばけにばけた！`);
physAll(b, c, ic.fuse.mult, ic.fuse.ignoreDef, ev);
post(ev).push('2ひきは、もとのすがたにもどった。');
ev.c8bFuse = { id: c.id, partner: p.id };
ev.warn = true;
ev.upd.push(c, p);
}


function quarrel(b, t, by, ev) {
const s = b.c8imps;
ev.c8bQuarrel = { id: t.id, by: by.id };
s.left = s.every;
s.quarrels++;
s.quarrel = true;
const imps = aliveImps(b);
for (const e of imps) {
e.c8imp.quarrel = true;
if (e.telegraph === FUSE) e.telegraph = null;
}
const p = partnerOf(b, t);
post(ev).push(
`${short(t)}「いてててっ！おい、${short(p)}！ちゃんと見張ってろって言っただろ！」`,
`${short(p)}「ええっ！？ぼくのせいじゃないよ！」`,
'2ひきは、けんかを始めた！（次の番は、2ひきとも動けない！）',
);
ev.upd.push(...imps);
}


function rage(b, c, ev) {
const me = c.c8imp;
const rc = impsConf(c).rage;
if (!me || me.rage) return;
me.rage = true;
me.left = rc.every;
c.atk = Math.round(c.atk * rc.atk);
c.speed = (c.speed || 1) * rc.spd;
if (b.c8imps) b.c8imps.rages++;
ev.fx = { type: 'ability', anim: 'b8i_rage', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push(`${c.name}は、顔を真っ赤にして、カンカンにおこった！（攻撃力と素早さが上がった！）`);
ev.c8bRage = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}


function solo(b, c, ev) {
const me = c.c8imp;
const rc = impsConf(c).rage;
if (me) me.left = rc.every;
if (b.c8imps) b.c8imps.solos++;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'b8i_solo', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
ev.lines.push(`${c.name}は、大きなおばけにばけて、飛びかかってきた！`);
physAll(b, c, rc.mult, 0.3, ev);
ev.c8bSolo = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}


function contract(b, c, ev) {
const h = c.c8hd;
const hc = hadesConf(c);
if (h) h.left = hc.contract.every;
const pool = b.aliveAllies();
const x = pool.length ? pool[b.rng.int(0, pool.length - 1)] : null;
ev.fx = { type: 'ability', anim: 'b8h_contract', actor: c.id, targets: x ? [x.id] : [], side: 'enemy' };
if (!x || !h) return;
h.contract = { id: x.id, left: hc.contract.turns, drains: 0 };
h.contracts++;
ev.lines.push(`${x.name}の前に、巻物の契約書が、ふわりとうかんだ…！`, `契約書が、${x.name}にぴたりとはりついた！`);
post(ev).push(`（ハデロスが動くたびに、${x.name}のHPが吸い取られる…！ハデロスに炎を当てれば、契約書が燃えるはずだ！）`);
ev.c8bContract = { id: c.id, who: x.id, turns: hc.contract.turns };
ev.warn = true;
ev.upd.push(c, x);
}


function soul(b, c, ev) {
const h = c.c8hd;
const hc = hadesConf(c).contract;
const x = h ? bound(b, c) : null;
if (h) {
h.contract = null;
h.left = hc.every;
}
ev.fx = { type: 'ability', anim: 'b8h_soul', actor: c.id, targets: x ? [x.id] : [], side: 'enemy' };
if (!x) {
ev.lines.push('しかし、契約した人は、もういない！');
return;
}
const dmg = x.hp;
x.hp = 0;
ev.results = ev.results || [];
ev.results.push({ id: x.id, dmg, element: 'dark' });
ev.lines.push(`契約書が、${x.name}の魂を、吸い込んでしまった！`, ...b.kill(x, 'dark', ev));
c.hp = Math.min(c.maxHp, c.hp + Math.round(c.maxHp * hc.soulHeal));
post(ev).push(`${c.name}「ごちそうさま！いやー、いいたましいだ」（ハデロスのHPが、少し回復した…）`);
h.souls++;
ev.c8bSoul = { id: c.id, who: x.id };
ev.warn = true;
ev.upd.push(c, x);
}


function anger(b, c, ev) {
const h = c.c8hd;
const hc = hadesConf(c);
if (!h || h.form !== 1) return;
h.form = 2;
h.left = eruptEvery(c);
h.hot = false;
h.flicker = false;
c.name = RED_NAME;
c.actions = RED_ACTIONS.map((x) => ({ ...x }));
c.atk = Math.round(c.atk * (hc.red.atk ?? 1));
Object.assign(c.resist, HADES_RED);
ev.fx = { type: 'ability', anim: 'b8h_anger', actor: c.id, targets: [c.id], side: 'enemy' };
ev.lines.push('ハデロスの髪の毛が、ボッ！と、真っ赤な炎になって、もえ上がった！', 'ハデロスは、カンカンにおこった！');
const x = bound(b, c);
if (h.contract) {
h.contract = null;
if (x) ev.lines.push(`赤い炎で、${x.name}の契約書が、燃えてしまった！`);
}
post(ev).push('（赤い炎のハデロスは、氷があまり効かない…！今度は、炎がよく効きそうだ！）');
ev.c8bAnger = { id: c.id, freed: x?.id || null };
ev.warn = true;
ev.upd.push(c);
}


function erupt(b, c, ev) {
const h = c.c8hd;
if (h) {
h.left = eruptEvery(c);
h.erupts++;
}
const base = hadesConf(c).erupt.base;
const targets = b.aliveAllies();
ev.fx = { type: 'ability', anim: 'b8h_erupt', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy', element: 'fire' };
for (const t of targets) {
const r = b.calcMagic(c, t, { base, thr: 99, element: 'fire' }, 1);
let dmg = r.dmg;
if (t.defending) dmg = Math.round(dmg * 0.67);
if (r.resisted || dmg <= 0) {
ev.lines.push(`${t.name}はダメージを受けない！`);
continue;
}
b.damage(c, t, dmg, ev, { element: 'fire' });
}
ev.c8bErupt = { id: c.id };
ev.warn = true;
ev.upd.push(c);
}




export function c8bDamage(b, c, t, dmg, info, ev) {

dmg = c8cDamage(b, c, t, dmg, info, ev);
if (!(dmg > 0) || c?.side !== 'ally') return dmg;
if (t.c8imp) {
const ic = impsConf(t);
if (t.c8imp.panic > 0) dmg = Math.round(dmg * ic.panic.k);
if (plotting(b) && !ev.c8bQuarrel) {
ev.c8bHit = ev.c8bHit || {};
ev.c8bHit[t.id] = (ev.c8bHit[t.id] || 0) + dmg;
if (ev.c8bHit[t.id] >= t.maxHp * ic.breakAt) quarrel(b, t, c, ev);
}
return dmg;
}
const h = t.c8hd;
if (!h) return dmg;
const hc = hadesConf(t);
const el = info.element;
if (h.form === 1 && h.contract && el === 'fire' && !ev.c8bBurn) burn(b, t, c, ev);
if (h.form === 2 && el === 'ice' && !ev.c8bChill && eruptSoon(t)) chill(b, t, c, ev);
if (h.form === 1) {
const floor = Math.ceil(t.maxHp * hc.p2At - 1e-6) - 1;
if (t.hp - dmg < floor) dmg = Math.max(0, t.hp - floor);

if (!h.flicker && (t.hp - dmg) / t.maxHp < hc.p2At + 0.08) {
h.flicker = true;
post(ev).push(`${t.name}の髪の毛の炎が、ちらちらと赤くなってきた…！（もうすぐ、おこりそうだ…！）`);
ev.c8bFlicker = { id: t.id };
ev.upd.push(t);
}
}
return dmg;
}


function burn(b, h, c, ev) {
ev.c8bBurn = true;
const x = bound(b, h);
const hd = h.c8hd;
hd.contract = null;
hd.left = hadesConf(h).contract.every;
hd.hot = true;
hd.burns++;
post(ev).push(`${c.name}の炎が、契約書に、燃え移った！`, x ? `${x.name}の契約書が、燃えてなくなった！` : 'けいやくしょが、もえてなくなった！', `${h.name}「あちちちっ！」（ハデロスは、あわてている！）`);
ev.c8bBurnt = { id: h.id, who: x?.id || null, by: c.id };
ev.upd.push(h);
if (x) ev.upd.push(x);
}


function chill(b, h, c, ev) {
ev.c8bChill = true;
const hd = h.c8hd;
hd.left = eruptEvery(h);
hd.cool = true;
hd.cools++;
if (h.telegraph === ERUPT) h.telegraph = null;
post(ev).push(`${c.name}の氷で、${h.name}の頭が、ひえひえになった！`, 'よみの大噴火が、しゅうっとしぼんだ！（次の番は動けない！）');
ev.c8bCool = { id: h.id, by: c.id };
ev.upd.push(h);
}



export function c8bKill(b, t, ev) {

c8cKill(b, t, ev);
if (!t?.c8imp) return;
const p = partnerOf(b, t);
if (!p?.alive || p.c8imp.panic > 0 || p.c8imp.rage) return;
const ic = impsConf(p);
p.c8imp.panic = ic.panic.turns;
p.c8imp.quarrel = false;
if (p.telegraph === FUSE) p.telegraph = null;
if (b.c8imps) {
b.c8imps.panics++;
b.c8imps.both = false;
b.c8imps.quarrel = false;
}
if (!ev) return;
post(ev).push(`${short(p)}「あ、相棒ーっ！うわわわ、どうしよう、どうしよう！」`, `（${short(p)}は、あわてている！今なら、ダメージが${ic.panic.k}倍！${ic.panic.turns}回動くまでに、倒せ！）`);
ev.c8bPanic = { id: p.id, down: t.id, turns: ic.panic.turns, k: ic.panic.k };
ev.upd.push(p);
}



function actsBefore(b, c, e) {
if (!e?.alive) return 0;
const re = atbRate(e);
if (!(re > 0)) return 0;
const mine = 100 / atbRate(c);
const t0 = e.ready || e.queued ? 0 : (100 - e.atb) / re;
if (t0 > mine) return 0;
return 1 + Math.floor((mine - t0) / (100 / re));
}

export function impBigBefore(b, c) {
const s = b.c8imps;
const imps = aliveImps(b);
if (!s || !imps.length) return false;
if (imps.some((e) => e.telegraph === FUSE || e.telegraph === SOLO)) return true;
if (imps.length >= 2) {
if (imps.some((e) => e.c8imp.quarrel)) return false;
return imps.reduce((n, e) => n + actsBefore(b, c, e), 0) >= s.left;
}
const e = imps[0];
if (!e.c8imp.rage) return false;
return actsBefore(b, c, e) >= (e.c8imp.left || soloEvery(e));
}

export function hadesBigBefore(b, c, h = hadesOf(b)) {
const hd = h?.c8hd;
if (!hd || hd.hot || hd.cool) return false;
if (hd.form === 1) return !!hd.contract && hd.contract.id === c.id && hd.contract.left <= 0 && actsBefore(b, c, h) >= 1;
if (h.telegraph === ERUPT) return true;
return actsBefore(b, c, h) >= hd.left;
}


function bestHit(b, c, t, el = null) {
let best = { cmd: null, dmg: 0 };
if (!el) {
const r0 = b.calcPhys(c, t, { mult: 1 }, 1, 'phys', true);
best = { cmd: { type: 'attack', target: t.id }, dmg: r0.dmg * r0.hit };
}
for (const id of c.abilities || []) {
const a = ABILITIES[id];
if (!a || !FOES.has(a.target) || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
const e = prim(a);
if (el && e.element !== el) continue;
let dmg = 0;
if (e.type === 'phys') {
const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true);
dmg = r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
} else if (e.type === 'magic') dmg = b.calcMagic(c, t, e, 1, true).dmg;
else continue;
if (dmg > best.dmg) best = { cmd: { type: 'ability', id, target: t.id }, dmg };
}
return best;
}

function single(cmd) {
if (!cmd) return false;
if (cmd.type === 'attack') return true;
if (cmd.type !== 'ability') return false;
const a = ABILITIES[cmd.id];
return a?.target === 'enemy' && ['phys', 'magic'].includes(prim(a).type);
}



export function c8bPlan(b, c, decide) {
if (c.side !== 'ally' || b.c8bInner || c.status?.rift) return null;

const cp = c8cPlan(b, c, decide);
if (cp) return cp;
const imps = aliveImps(b);
const h = hadesOf(b);
if (!imps.length && !h) return null;
const soon = imps.length ? impBigBefore(b, c) : hadesBigBefore(b, c, h);

if (!b.knowsCh6) {
if (b.c6Naive || !soon) return null;
return c.hp / c.maxHp < AUTO_GUARD.hp && b.rng.chance(AUTO_GUARD.chance) ? { type: 'defend' } : null;
}
let base;
b.c8bInner = true;
try {
base = decide(b, c);
} finally {
b.c8bInner = false;
}
const a = base?.type === 'ability' ? ABILITIES[base.id] : null;
const saving = a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.35));
if (saving) return base;
if (imps.length) return impPlan(b, c, base, a, imps, soon);
return hadesPlan(b, c, base, a, h, soon);
}

function impPlan(b, c, base, a, imps, soon) {

const pan = imps.find((e) => e.c8imp.panic > 0);
if (pan) {
if (a?.target === 'enemies' || a?.target === 'group') return base;
const h = bestHit(b, c, pan);
return h.dmg > 0 ? h.cmd : base;
}

if (plotting(b) && !b.c8bNoPlot) {
let best = null;
for (const e of imps) {
const h = bestHit(b, c, e);
if (h.dmg >= e.maxHp * impsConf(e).breakAt * 0.9 && (!best || h.dmg / e.maxHp > best.dmg / best.e.maxHp)) best = { ...h, e };
}
if (best) return best.cmd;
}

const warned = imps.length >= 2 ? b.c8imps.left <= 1 : (imps[0].c8imp.left || 9) <= 1;
if (soon && warned && !b.c6NoGuard) return { type: 'defend' };

if (!b.c8bNoOrder && imps.length >= 2 && single(base)) {
const r = (e) => e.hp / e.maxHp + (e.c8imp.role === 'panic' ? 0.05 : 0);
const focus = imps.slice().sort((x, y) => r(y) - r(x))[0];
if (base.target !== focus.id) {
const h = bestHit(b, c, focus);
if (h.cmd) return h.cmd;
}
}
return base;
}

function hadesPlan(b, c, base, a, h, soon) {
const hd = h.c8hd;

if (hd.form === 1 && hd.contract && !b.c8bNoBurn) {
const f = bestHit(b, c, h, 'fire');
if (f.dmg > 0) return f.cmd;
}

if (eruptSoon(h) && !b.c8bNoChill) {
const i = bestHit(b, c, h, 'ice');
if (i.dmg > 0) return i.cmd;
}
if (soon && !b.c6NoGuard) return { type: 'defend' };
return base;
}




export function c8bPub(c, o) {


c8cPub(c, o);
if (c.c8imp) {
const me = c.c8imp;
const s = me.s;
const show = !!s?.both && !(me.panic > 0) && !me.rage;
o.impLeft = show ? s.left : 0;
o.impEvery = show ? s.every : 0;
o.plot = show && !s.quarrel && s.left <= s.plotAt ? 1 : 0;
o.quarrel = me.quarrel ? 1 : 0;
o.panicLeft = me.panic > 0 ? me.panic : 0;
o.panicK = impsConf(c).panic.k;
o.rage = me.rage ? 1 : 0;
o.soloLeft = me.rage ? me.left : 0;
o.soloEvery = me.rage ? soloEvery(c) : 0;
o.impForm = me.panic > 0 || me.rage ? 2 : 1;
}
if (c.c8hd) {
const h = c.c8hd;
const blue = h.form === 1;
o.c8hform = h.form;
o.bound = blue && h.contract ? h.contract.id : null;
o.soulLeft = blue && h.contract ? h.contract.left : 0;
o.contractLeft = blue && !h.contract ? h.left : 0;
o.contractEvery = blue && !h.contract ? hadesConf(c).contract.every : 0;
o.flicker = blue && h.flicker ? 1 : 0;
o.eruptLeft = blue ? 0 : h.left;
o.eruptEvery = blue ? 0 : eruptEvery(c);
o.hot = h.hot ? 1 : 0;
o.cool = h.cool ? 1 : 0;
}
}
void C8_HADES; void HADES_BLUE; void BUFF_ACTS;
