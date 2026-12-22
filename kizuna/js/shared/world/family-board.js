













import { JOBS, TIER_NAMES, jobReqText, BODY_NAMES } from '../data/jobs.js?v=a8f9a6908581';
import { ABILITIES } from '../data/abilities.js?v=a8f9a6908581';
import { HIRAMEKI } from '../data/hirameki.js?v=a8f9a6908581';
import { DUAL_TECHS, dualSize } from '../data/dual.js?v=a8f9a6908581';
import { abilityLabel } from '../ability-label.js?v=a8f9a6908581';
import { jobLabel } from '../job-label.js?v=a8f9a6908581';
import { comboJobNames } from '../stats.js?v=a8f9a6908581';

export const BOARD_MAX = 200;

export const BOARD_SEND = BOARD_MAX;

const PHANTOM_NAME = TIER_NAMES[4] || 'まぼろしの職業';
export const BOARD_KINDS = {
job: '転職',
hirameki: 'ひらめき',
dual: '合体技',
phantom_reveal: PHANTOM_NAME,
phantom_get: PHANTOM_NAME,
};

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const num = (v) => (Number.isFinite(v) ? v : 0);


export function cleanEntry(e) {
if (!e || typeof e !== 'object') return null;
const title = str(e.title, 80) || str(e.text, 80);
const kind = str(e.kind, 24);
if (!title || !kind) return null;
const out = { id: str(e.id, 24), kind, by: str(e.by, 40), charId: str(e.charId, 40), title, detail: str(e.detail, 600), at: Math.max(0, num(e.at)) };
if (e.job) out.job = str(e.job, 40);
if (e.key) out.key = str(e.key, 40);
return out;
}


export function cleanFamilyBoard(list) {
if (!Array.isArray(list)) return [];
const out = list.map(cleanEntry).filter(Boolean).sort((a, b) => a.at - b.at).slice(-BOARD_MAX);

out.forEach((e, i) => { if (!e.id) e.id = `o${e.at.toString(36)}${i.toString(36)}`; });
return out;
}


export function cleanBoardSeen(c) {
if (!c || typeof c !== 'object') return;
if (c.boardSeen === undefined) return;
if (Number.isFinite(c.boardSeen) && c.boardSeen > 0) c.boardSeen = Math.floor(c.boardSeen);
else delete c.boardSeen;
}

export function boardOf(world) {
const d = world.data;
if (!Array.isArray(d.familyBoard)) d.familyBoard = [];
return d.familyBoard;
}


const sameKey = (e) => `${e.charId}|${e.kind}|${e.job || e.key || e.title}`;

let seq = 0;

export function boardPost(world, entry) {
const e = cleanEntry({ ...entry, at: num(entry?.at) || world.now() });
if (!e) return null;
const list = boardOf(world);
const k = sameKey(e);
if (list.some((x) => sameKey(x) === k)) return null;
e.id = `${e.at.toString(36)}${(seq++ % 1296).toString(36)}`;
list.push(e);
if (list.length > BOARD_MAX) list.splice(0, list.length - BOARD_MAX);
world.markDirty?.();
world.broadcast?.({ t: 'fboardNew', entry: e });
return e;
}


export function familyChar(world, c) {
return !!c && !c.species && typeof c.id === 'string' && world.data.characters?.[c.id] === c;
}



export function jobHowText(jobId, who = null) {
const j = JOBS[jobId];
if (!j) return '';
const jn = (r) => jobLabel(r, who);
const req = jobReqText(jobId, jn);
const body = j.body !== undefined ? `\n（${BODY_NAMES[j.body]}だけがなれる）` : '';
const tier = TIER_NAMES[j.tier || 0] || '';
if (!req) return `${jn(jobId)}は${tier}。最初からなれる。${body}\n神殿で転職できる。`;
return `${jn(jobId)}（${tier}）のなりかた：\n${req}${body}\n神殿で転職できる。`;
}


export function boardJobChange(world, c, jobId, first) {
const tier = JOBS[jobId]?.tier || 0;
if (!first || tier > 3 || !familyChar(world, c)) return null;
return world.boardPost({
kind: 'job', by: c.name, charId: c.id, job: jobId,
title: `${c.name}が${jobLabel(jobId, c)}になった！`, detail: jobHowText(jobId, c),
});
}



export function hiraHowText(id, who = null) {
const h = HIRAMEKI[id], a = ABILITIES[id];
if (!h || !a) return '';
const uses = Object.entries(h.from).map(([k, n]) => `${k === '@atk' ? '普通の攻撃' : `「${abilityLabel(k, who)}」`}を${n}回`).join('、');
let where = '';
if (a.kind === 'combo') where = `掛け合わせ技。${comboJobNames(id, who).join('・')}（その先の超級職も）で、`;
else if (a.job && JOBS[a.job]) where = `${jobLabel(a.job, who)}（そこから進んだ職業も）で、`;
const lv = Object.entries(a.reqJobLv || {}).map(([j, n]) => `${jobLabel(j, who)}のレベル${n}`).join('と');
return `${where}${uses}使うと、戦いの中でひらめくことがある。${lv ? `\n（${lv}以上が必要）` : ''}`;
}

export function boardHirameki(world, c, ids) {
if (!familyChar(world, c)) return [];
const out = [];
for (const id of ids || []) {
if (!HIRAMEKI[id] || !ABILITIES[id]) continue;
const kind = ABILITIES[id].kind === 'combo' ? '掛け合わせ技' : 'ひらめき技';
const e = world.boardPost({
kind: 'hirameki', by: c.name, charId: c.id, key: id,
title: `${c.name}が${kind}『${abilityLabel(id, c)}』を覚えた！`, detail: hiraHowText(id, c),
});
if (e) out.push(e);
}
return out;
}


export function dualHowText(id, who = null) {
const t = DUAL_TECHS[id];
if (!t) return '';

return `${dualSize(id)}人で一緒に出す合体技。\n出せるかは、今ついている職業で決まる。だれと出せるかは、メニューの「呪文・技」の「合体技」で見られる。戦いで自分のゲージがたまった時に「合体技」から選ぶ。`;
}


export function boardDual(world, chars, id) {
const fam = (chars || []).filter((c) => familyChar(world, c));
const t = DUAL_TECHS[id];
if (!fam.length || !t) return null;
const names = fam.map((c) => c.name).join('と');
return world.boardPost({
kind: 'dual', by: names, charId: fam[0].id, key: id,
title: `${names}が合体技『${t.name}』を覚えた！`, detail: dualHowText(id, fam[0]),
});
}



export function boardLastFor(world, charId) {
let last = 0;
for (const e of boardOf(world)) if (e.charId !== charId && e.at > last) last = e.at;
return last;
}



export function boardMessage(world, s, msg) {
const c = s.char;
if (!c) return;
switch (msg?.action) {
case 'list': {
const list = boardOf(world).slice(-BOARD_SEND).reverse();
world.send(s, { t: 'fboardList', list, last: boardLastFor(world, c.id) });
return;
}
case 'seen': {
const at = Math.min(num(msg.at), world.now());
if (at > num(c.boardSeen)) {
c.boardSeen = Math.floor(at);
world.sendSelf(s);
world.markDirty();
}
return;
}
case 'peek':
world.send(s, { t: 'fboardLast', last: boardLastFor(world, c.id) });
return;
default:
}
}




export function boardRows(list, opened, me) {
const seen = num(me?.boardSeen);
return (list || []).map((e) => {
const open = !!opened?.has(e.id);
return {
id: e.id, kind: e.kind, tag: BOARD_KINDS[e.kind] || 'お知らせ', title: e.title, at: e.at,
mine: e.charId === me?.id, unread: e.charId !== me?.id && e.at > seen,
open, detail: open ? e.detail || '詳しいことは書いていない。' : null,
};
});
}


export function boardUnread(last, me) {
return num(last) > num(me?.boardSeen);
}


export function boardWhen(at) {
const d = new Date(num(at));
const p = (n) => String(n).padStart(2, '0');
return `${d.getMonth() + 1}月${d.getDate()}日 ${p(d.getHours())}:${p(d.getMinutes())}`;
}
