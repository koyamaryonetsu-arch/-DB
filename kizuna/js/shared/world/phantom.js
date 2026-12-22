





import { PHANTOM_TAGS, FEAT_STATS, PHANTOM_JOBS, newFeat, phantomSeen, phantomReady, phantomName, phantomCondText, phantomBook } from '../data/phantom.js?v=d0c8a3112ff6';
import { JOBS, PHANTOM_ORDER } from '../data/jobs.js?v=d0c8a3112ff6';

const CAP = 1e15;
const int = (v) => (Number.isFinite(v) && v > 0 ? Math.min(CAP, Math.floor(v)) : 0);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const bit = (id) => 2 ** PHANTOM_ORDER.indexOf(id);
const hasBit = (mask, id) => PHANTOM_ORDER.includes(id) && Math.floor(int(mask) / bit(id)) % 2 === 1;
const orBits = (x, y) => {
let out = 0;
for (const id of PHANTOM_ORDER) if (hasBit(x, id) || hasBit(y, id)) out += bit(id);
return out;
};

const TAG_RE = /^[A-Za-z][A-Za-z0-9_]{0,23}$/;
function cleanUse(u) {
const out = {};
if (!isObj(u)) return out;
for (const [k, v] of Object.entries(u)) {
if (TAG_RE.test(k) && int(v) && Object.keys(out).length < 40) out[k] = int(v);
}
return out;
}



export function packFeats(f) {
f = toFeats(f);
const head = [...FEAT_STATS.map((k) => int(f[k]).toString(36)), int(f.rv).toString(36), int(f.ok).toString(36)].join('.');
const use = Object.entries(f.use).map(([t, n]) => {
const i = PHANTOM_TAGS.indexOf(t);
return `${i >= 0 ? i.toString(36) : `_${t}`}:${n.toString(36)}`;
}).join(',');
return `${head}|${use}`;
}
export function unpackFeats(s) {
const out = newFeat();
if (typeof s !== 'string') return out;
const [head = '', use = ''] = s.split('|');
const nums = head.split('.').map((x) => parseInt(x, 36));
FEAT_STATS.forEach((k, i) => { out[k] = int(nums[i]); });
if (int(nums[FEAT_STATS.length])) out.rv = orBits(nums[FEAT_STATS.length], 0);
if (int(nums[FEAT_STATS.length + 1])) out.ok = orBits(nums[FEAT_STATS.length + 1], 0);
const raw = {};
for (const part of use.split(',')) {
const [k = '', n = ''] = part.split(':');
const t = k.startsWith('_') ? k.slice(1) : PHANTOM_TAGS[parseInt(k, 36)];
if (t) raw[t] = parseInt(n, 36);
}
out.use = cleanUse(raw);
return out;
}


export function toFeats(v) {
if (typeof v === 'string') return unpackFeats(v);
const out = newFeat();
if (!isObj(v)) return out;
for (const k of FEAT_STATS) out[k] = int(v[k]);
out.use = cleanUse(v.use);
if (int(v.rv)) out.rv = orBits(v.rv, 0);
if (int(v.ok)) out.ok = orBits(v.ok, 0);
return out;
}


export function repairFeats(c) {
if (!c || c.feats === undefined) return;
if (c.species) {
delete c.feats;
return;
}
c.feats = toFeats(c.feats);
}


export function addFeats(c, f) {
if (!c || c.species || !isObj(f)) return;
const cur = toFeats(c.feats);
for (const k of FEAT_STATS) cur[k] = Math.min(CAP, cur[k] + int(f[k]));
for (const [t, n] of Object.entries(cleanUse(f.use))) cur.use[t] = Math.min(CAP, (cur.use[t] || 0) + n);
c.feats = cur;
}


export function mergeFeats(b, a, t) {
if (a === undefined && t === undefined) return undefined;
const B = toFeats(b), A = toFeats(a), T = toFeats(t);
const sum = (x = 0, y = 0, z = 0) => Math.min(CAP, Math.max(y + z - x, y, z, 0));
const out = newFeat();
for (const k of FEAT_STATS) out[k] = sum(B[k], A[k], T[k]);
for (const tag of new Set([...Object.keys(A.use), ...Object.keys(T.use)])) {
const n = sum(B.use[tag], A.use[tag], T.use[tag]);
if (n) out.use[tag] = n;
}
const rv = orBits(A.rv, T.rv), ok = orBits(A.ok, T.ok);
if (rv) out.rv = rv;
if (ok) out.ok = ok;
return out;
}


function post(world, msg) {
try {
world?.boardPost?.(msg);
} catch { /* 掲示板が なくても 遊べる */ }
}



export function phantomAfterBattle(world, c) {
const notes = [];
if (!c || c.species || !c.jobs) return notes;
const f = c.feats = toFeats(c.feats);
for (const id of PHANTOM_ORDER) {
if (!PHANTOM_JOBS[id]) continue;
const name = phantomName(id, c);
if (phantomSeen(c, id) && !hasBit(f.rv, id)) {
f.rv = orBits(f.rv, bit(id));
notes.push(`☆ ${c.name}は、幻の職業「${name}」の条件を見つけた！（メニューの「幻の書」で見られる）`);
post(world, { kind: 'phantom_reveal', by: c.name, charId: c.id, job: id, text: `${c.name}が、幻の職業「${name}」の条件を見つけた！`, detail: phantomCondText(id, c) });
}

if (JOBS[id] && !c.jobs[id] && phantomReady(c, id) && !hasBit(f.ok, id)) {
f.ok = orBits(f.ok, bit(id));
notes.push(`★ ${c.name}は、幻の職業「${name}」になれるようになった！（ルミナの町の神殿で転職できる）`);
}
}
return notes;
}


export function phantomGot(world, c, id) {
if (!c || !PHANTOM_JOBS[id]) return;
const name = phantomName(id, c);
post(world, { kind: 'phantom_get', by: c.name, charId: c.id, job: id, text: `${c.name}が、幻の職業「${name}」になった！`, detail: phantomCondText(id, c) });
}





export function phantomPeople(world, s) {
const me = s?.char;
if (!me) return [];
const out = [];
const seen = new Set();
const add = (c, key, tag) => {
if (!c || c.species || seen.has(c)) return;
seen.add(c);
const jobs = {};
for (const [j, v] of Object.entries(c.jobs || {})) jobs[j] = { lv: v?.lv || 0 };
out.push({ key, name: c.name, tag, rows: phantomBook(c), jobs });
};
add(me, 'self', '自分');
const p = world?.parties?.get?.(s.partyId) || null;
for (const sid of p?.members || []) {
const o = world.sessions?.get(sid);
if (o && o !== s) add(o.char, `sid:${sid}`, '家族');
}
const real = (x) => (String(x.key || '').startsWith('fam:') ? world.data?.characters?.[x.key.slice(4)] || x.char : x.char);
for (const x of p?.supports || []) add(real(x), `${x.owner}|${x.key}`, x.kind === 'family' ? '家族' : '仲間');

if (!p) {
for (const k of me.partyKeys || []) {
if (String(k).startsWith('fam:')) add(world.data?.characters?.[k.slice(4)], k, '家族');
else add((me.companions || []).find((e) => e.key === k)?.char, k, '仲間');
}
}
return out;
}
