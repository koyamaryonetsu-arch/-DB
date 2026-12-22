










import { MONSTERS } from './data/monsters.js?v=d0c8a3112ff6';
import { GAIA, GAIA_BODY, GAIA_TAIL } from './data/monsters-kumoi.js?v=d0c8a3112ff6';

import { atbRate } from './battle.js?v=d0c8a3112ff6';

export { GAIA, GAIA_BODY, GAIA_TAIL };

export const GAIA_BIG = ['m_gaia_devour', 'm_gaia_quake', 'm_gaia_needles'];

export const GAIA_ORDER = [GAIA_TAIL, GAIA_BODY, GAIA];

export const PART_NAMES = { tail: 'しっぽ', body: '体', head: '頭' };

export const NOTE_MAX = 2;
const confOf = (m) => MONSTERS[m?.species]?.gaia || null;
const partOf = (b, sp) => b.enemies.find((e) => e.species === sp && e.alive) || null;



export function setupGaia(b) {
const head = b.enemies.find((e) => e.species === GAIA);
if (!head) return;
head.baseName = head.name = 'ガイアイーターの頭';
const lines = [];
if (partOf(b, GAIA_BODY)) lines.push('ガイアイーターの頭は、かたい体に守られている…！');
if (partOf(b, GAIA_TAIL)) lines.push('しっぽが、体に島の土を運んでいる…！');
if (lines.length) b.emit({ t: 'msg', lines, fx: { type: 'gaia_start' }, dur: 1800 });
}


export function gaiaState(b, m) {
const conf = confOf(m);
if (!conf || !m.alive) return null;
return {
part: conf.part,
guarded: conf.part === 'head' && !!partOf(b, GAIA_BODY),
shell: conf.part === 'body',
fed: conf.part === 'body' && !!partOf(b, GAIA_TAIL),
};
}


export function gaiaFocus(b) {
for (const sp of GAIA_ORDER) {
const p = partOf(b, sp);
if (p) return p;
}
return null;
}



export function gaiaDamage(b, c, t, dmg, info, ev) {
if (!c || dmg <= 0 || c.side === t.side) return dmg;
const conf = confOf(t);
if (!conf) return dmg;
let k = 1;

const say = (key, line, post = false) => {
b.gaiaSaid = b.gaiaSaid || {};
if ((b.gaiaSaid[key] || 0) >= NOTE_MAX) return;
b.gaiaSaid[key] = (b.gaiaSaid[key] || 0) + 1;
if (post) (ev.postLines = ev.postLines || []).push(line);
else ev.lines.push(line);
};
if (conf.part === 'head' && partOf(b, GAIA_BODY)) {
k = conf.guard ?? 0.4;
if (!ev.gaiaGuard) {
ev.gaiaGuard = t.id;
say('guard', '（かたい体に守られて、頭にダメージが届きにくい…！）');
}
} else if (conf.part === 'body' && !ev.dual && info?.element !== 'blast') {
k = conf.shell ?? 0.5;
if (!ev.gaiaShell) {
ev.gaiaShell = t.id;
say('shell', '（かたいこうらで、ダメージが半分になった！）');
}
} else if (conf.part === 'body' && !ev.gaiaCrack) {

ev.gaiaCrack = t.id;
say(ev.dual ? 'dual' : 'blast', ev.dual ? '合体技が、かたいこうらをつらぬいた！' : '爆発が、かたいこうらをつらぬいた！', true);
}
return k === 1 ? dmg : Math.max(1, Math.round(dmg * k));
}



export function gaiaEffect(b, c, a, eff, ev) {
if (eff.type !== 'gaiaFeed' && eff.type !== 'gaiaEat') return false;
const list = eff.type === 'gaiaEat' ? [c] : [partOf(b, GAIA_BODY), partOf(b, GAIA)].filter(Boolean);
const hit = [];
for (const t of list) {
const amt = Math.min(t.maxHp - t.hp, Math.round(t.maxHp * (eff.pct || 0.05)));
if (amt <= 0) continue;
t.hp += amt;
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal: amt });
ev.lines.push(`${t.name}のキズが、土でふさがっていく…！（HP${amt}回復）`);
ev.upd.push(t);
hit.push(t.id);
}
if (!hit.length) ev.lines.push('しかし、ふさぐキズはなかった。');
ev.fx = { type: 'gaiaFeed', anim: a.anim, actor: c.id, targets: hit, side: 'enemy' };
return true;
}



export function gaiaCond(b, m, cond) {
if (cond === 'gaiaFeed') return [partOf(b, GAIA_BODY), partOf(b, GAIA)].some((p) => p && p.hp < p.maxHp * 0.92);
if (cond === 'gaiaHurt') return m.hp < m.maxHp * 0.85;
return null;
}



export function gaiaKill(b, t, ev) {
const conf = confOf(t);
if (!conf || t.side !== 'enemy' || conf.part === 'head') return;
if (!partOf(b, GAIA)) return;
const lines = conf.part === 'tail'
? ['しっぽがちぎれた！', 'もう、体に土を運べない！']
: ['頭を守っていた体が、くずれおちた！', '頭がむき出しになった！'];
if (ev) {
(ev.postLines = ev.postLines || []).push(...lines);
ev.gaiaPart = { part: conf.part };
}
}




export function gaiaPlan(b, c, decide) {
if (c.side !== 'ally' || !b.knowsGaia || b.gaiaInner) return null;
const focus = gaiaFocus(b);
if (!focus) return null;
const mine = 100 / atbRate(c);

for (const e of b.gaiaNoGuard ? [] : b.aliveEnemies()) {
if (GAIA_BIG.includes(e.telegraph) && (100 - e.atb) / atbRate(e) <= mine) return { type: 'defend' };
}
if (b.gaiaNoOrder) return null;
let cmd;
b.gaiaInner = true;
try {
cmd = decide(b, c);
} finally {
b.gaiaInner = false;
}
const t = cmd?.target ? b.get(cmd.target) : null;
if (t && t.side === 'enemy' && t !== focus && ['attack', 'ability', 'mahouken'].includes(cmd.type)) return { ...cmd, target: focus.id };
return cmd;
}


export function gaiaPub(c) {
const conf = c.side === 'enemy' ? confOf(c) : null;
return conf ? { gaiaPart: conf.part } : {};
}
