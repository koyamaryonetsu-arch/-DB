
















const COUNTABLE = {
'会心の一撃！': (k) => `会心の一撃が${k}回！`,
'つうこんの一撃！': (k) => `つうこんの一撃が${k}回！`,
'魔力が暴走した！': (k) => `魔力が${k}回暴走した！`,
};


export function hitMark(ev, m) {
if (!ev || !Array.isArray(ev.lines) || !Number.isInteger(m.main) || !ev.lines[m.main]) return;
(ev.hitMarks || (ev.hitMarks = [])).push({ ...m, text: ev.lines[m.main] });
}


export function shiftHits(ev, at, n = 1) {
for (const m of ev?.hitMarks || []) {
if (m.from >= at) m.from += n;
if (m.main >= at) m.main += n;
if (m.to > at) m.to += n; // to は その 次の 行（at と 同じ なら 入れた 行は しるしの 外）
}
if (Number.isInteger(ev?.hitLead) && ev.hitLead >= at) ev.hitLead += n;
}


export function hitLead(ev) {
if (ev && Array.isArray(ev.lines)) ev.hitLead = ev.lines.length;
}
export function takeHitLead(ev) {
const v = ev?.hitLead;
if (ev) delete ev.hitLead;
return Number.isInteger(v) && v <= ev.lines.length ? v : ev?.lines?.length ?? 0;
}


export function hitSummary({ name, side, n, hit, sum }) {
const ally = side === 'ally';
if (hit <= 0) return ally ? `${name}は${n}回ともひらりと身をかわした！` : `ミス！${name}は${n}回とも素早く身をかわした！`;
const cnt = hit === n ? `${n}回` : `${n}回中${hit}回`;
if (sum <= 0) return ally ? `${name}は${cnt}攻撃を受けたが、ダメージはない！` : `${name}に${cnt}当たったが、ダメージを与えられない！`;
return ally ? `${name}は${cnt}攻撃を受けて、合計${sum}のダメージ！` : `${name}に${cnt}当たって、合計${sum}のダメージ！`;
}

const countLine = (line, k) => (k > 1 && COUNTABLE[line] ? COUNTABLE[line](k) : line);


function mergeTarget(ms, lines) {
const pre = new Map(), post = [];
for (const m of ms) {
for (let i = m.from; i < m.main; i++) pre.set(lines[i], (pre.get(lines[i]) || 0) + 1);
for (let i = m.main + 1; i < m.to; i++) if (!post.includes(lines[i])) post.push(lines[i]);
}
const n = ms.length;
const hit = ms.filter((m) => !m.miss && m.dmg > 0).length;
const sum = ms.reduce((s, m) => s + (m.miss ? 0 : m.dmg || 0), 0);
const tried = ms.filter((m) => !m.miss).length;
const head = ms[0];

const out = [...[...pre].map(([l, k]) => countLine(l, k))];
out.push(hit > 0 || tried === 0 ? hitSummary({ name: head.name, side: head.side, n, hit, sum }) : hitSummary({ name: head.name, side: head.side, n, hit: tried, sum: 0 }));
out.push(...post);
return out;
}


export function mergeHits(ev) {
const marks = ev?.hitMarks;
if (ev) {
delete ev.hitMarks;
delete ev.hitLead;
}
if (!marks || marks.length < 2 || !Array.isArray(ev.lines)) return false;
const lines = ev.lines;

for (const m of marks) {
if (!(m.from <= m.main && m.main < m.to && m.to <= lines.length) || lines[m.main] !== m.text) return false;
}
const ms = [...marks].sort((a, b) => a.from - b.from);

for (let i = 1; i < ms.length; i++) if (ms[i].from < ms[i - 1].to) return false;

const runs = [];
for (const m of ms) {
const r = runs[runs.length - 1];
if (r && r[r.length - 1].to === m.from) r.push(m);
else runs.push([m]);
}
let changed = false;
const out = [];
let at = 0;
for (const r of runs) {
const by = new Map();
for (const m of r) {
if (!by.has(m.id)) by.set(m.id, []);
by.get(m.id).push(m);
}
if (![...by.values()].some((x) => x.length >= 2)) continue;
const from = r[0].from, to = r[r.length - 1].to;
for (let i = at; i < from; i++) out.push(lines[i]);
for (const list of by.values()) {
if (list.length === 1) for (let i = list[0].from; i < list[0].to; i++) out.push(lines[i]);
else out.push(...mergeTarget(list, lines));
}
at = to;
changed = true;
}
if (!changed) return false;
for (let i = at; i < lines.length; i++) out.push(lines[i]);
ev.lines = out;
return true;
}
