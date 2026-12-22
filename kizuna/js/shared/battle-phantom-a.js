













import { JOBS } from './data/jobs.js?v=d0c8a3112ff6';
import { stackBuff } from './battle.js?v=d0c8a3112ff6';
import { BUFF_ACTS } from './buff-acts.js?v=d0c8a3112ff6';


import { KI_MAX } from './data/ki-r119.js?v=d0c8a3112ff6';
export { KI_MAX };
export const CLONE_MAX = 6;

export const OPT_STATS = ['atk', 'def', 'agi', 'mag'];
const STAT_NAMES = { atk: '攻撃力', def: '守備力', agi: '素早さ', mag: '魔力' };

const aliveAllies = (b, c) => b.sideOf(c, true).filter((x) => x.alive);

export const fallenAllies = (b, c) => b.sideOf(c, true).filter((x) => !x.alive && !x.fled).length;


export function phantomAPhys(b, c, a, cmd, ev, powMult, targets) {
const { crew, ki, dance, make, consume, will, ...rest } = a.effect;
const eff = { ...rest };
if (will) {
const n = fallenAllies(b, c);
if (n) {
eff.mult = (eff.mult || 1) * (1 + will * n);
ev.lines.push(`倒れた仲間${n}人の火の意志が、${c.name}に宿る！`);
}
ev.will = n;
}
if (crew) {
const n = aliveAllies(b, c).length;
eff.mult = (eff.mult || 1) * (1 + crew * Math.max(0, n - 1));
ev.lines.push(n >= 2 ? `仲間${n}人の力が、1つになった！` : '一人でも、王の心は折れない！');
ev.crew = n;
}
if (ki) {
const lv = Math.max(0, Math.min(KI_MAX, c.ki || 0));
eff.mult = (eff.mult || 1) * (1 + ki * lv);
if (lv) ev.lines.push(`ためた気を、${lv}だんかいぶん全て解き放つ！`);
c.ki = 0;
ev.ki = lv;
ev.upd.push(c);
}
if (dance) {
if (make && (c.clones?.n || 0) < make) makeClones(c, make, 1, ev);
const n = c.clones?.n || 0;
eff.hits = (eff.hits || 1) + dance * n;
if (n) ev.lines.push(`影分身${n}人も、一緒にまう！`);
ev.clones = n;
if (c.clones) {
c.clones.left--;
if (consume || c.clones.left <= 0) {
c.clones = null;
ev.postLines = (ev.postLines || []).concat(n ? ['分身たちは、火の粉になって消えた。'] : []);
} else if (n) ev.postLines = (ev.postLines || []).concat([`（影分身は、あと${c.clones.left}回一緒に戦える）`]); // 第134回 B1
}
ev.upd.push(c);
}
b.applyAbility(c, { ...a, effect: eff }, cmd, ev, powMult, targets);
}

function makeClones(c, n, uses, ev) {
const k = Math.max(1, Math.min(CLONE_MAX, n));
c.clones = { n: Math.max(k, c.clones?.n || 0), left: Math.max(uses, c.clones?.left || 0) };
ev.lines.push(`${c.name}の影分身が、${c.clones.n}人現れた！`);
ev.upd.push(c);
}


export function phantomAEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'kiCharge': {
const max = eff.max || KI_MAX;
const was = c.ki || 0;
c.ki = Math.min(max, was + (eff.add || 1));
ev.lines.push(c.ki > was ? `${c.name}の気が、${c.ki}だんかいまでたまった！` : `${c.name}の気は、もういっぱいだ！`);
ev.ki = c.ki;
ev.upd.push(c);
return true;
}
case 'clones': {
makeClones(c, eff.n || 4, eff.uses || 3, ev);
return true;
}
case 'autoBoost': {
c.autoBoost = { left: eff.acts || 4 };
ev.lines.push(`${c.name}は、自動最適化を全力モードにした！`);
ev.upd.push(c);
return true;
}
default: return false;
}
}


export function autoOptConf(c) {
const p = JOBS[c?.job]?.passive?.autoOpt;
if (!p || c.side !== 'ally') return null;
const boost = !!c.autoBoost;
return { base: boost ? p.boost || 1.25 : p.base || 1.15, heal: boost ? p.heal || 0.06 : 0, mp: boost ? p.mp || 2 : 0, boost };
}


export function phantomATurnStart(b, c, ev, cmd) {
if (!c.alive || cmd?.type === 'incapacitated') return;
const conf = autoOptConf(c);
if (!conf) return;
const st = OPT_STATS[(c.autoOptI || 0) % OPT_STATS.length];
c.autoOptI = (c.autoOptI || 0) + 1;
const allies = aliveAllies(b, c);
for (const t of allies) {
if (!t.buffs) t.buffs = {};
stackBuff(t.buffs, st, conf.base, BUFF_ACTS, 1);
if (conf.heal) {
const h = Math.min(t.maxHp - t.hp, Math.max(1, Math.round(t.maxHp * conf.heal)));
if (h > 0) t.hp += h;
}
if (conf.mp && t.maxMp) t.mp = Math.min(t.maxMp, t.mp + conf.mp);
ev.upd.push(t);
}
ev.lines.push(`AIが、仲間全員の${STAT_NAMES[st]}を自動で最適化した！${conf.boost ? '（HPとMPも少し回復）' : ''}`);
ev.autoOpt = { by: c.id, stat: st, boost: conf.boost, ids: allies.map((t) => t.id) };
if (c.autoBoost) {
c.autoBoost.left--;
if (c.autoBoost.left <= 0) c.autoBoost = null;
}
}
