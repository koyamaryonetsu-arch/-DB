











export const TALK_LINE_MS = 1500;


export const SCENE_KEYS = ['c11dEight'];


const SPEECH = /^[^\s「」（）()！？!?。、…]{0,16}「[\s\S]*」$/;
export function isSpeechLine(line) {
return typeof line === 'string' && SPEECH.test(line.trim());
}


const RESULT_LINE = /ダメージ|回復|倒した|死んでしまった|生き返った|ミス|効いていない|かわした/;


export function talkScene(ev) {
for (const k of SCENE_KEYS) {
const s = ev?.[k];
if (s && Array.isArray(s.lines) && s.lines.length) return { key: k, lines: s.lines, ms: s.ms || TALK_LINE_MS };
}
return null;
}


function hasEffect(ev) {
if ((ev.results || []).length) return true;
if (ev.fx?.type === 'poison' || ev.fx?.type === 'attack' || ev.fx?.type === 'flee' || ev.fx?.type === 'wagon') return true;
return !!(ev.regenHeal?.length || ev.genki?.length || ev.counter?.length || ev.dual || ev.swap);
}


function trailingSpeech(lines) {
let last = -1;
lines.forEach((l, i) => { if (typeof l === 'string' && !isSpeechLine(l) && RESULT_LINE.test(l)) last = i; });
return lines.slice(last + 1).filter(isSpeechLine).length;
}










export function isTalkEvent(ev, b = null) {
if (!ev || (ev.t !== 'act' && ev.t !== 'msg')) return false;
if (ev.talk === true) return true;
if (ev.talk === false) return false;
if (talkScene(ev)) return true;
const lines = (ev.lines || []).filter((l) => typeof l === 'string');
const speech = lines.filter(isSpeechLine).length;
if (!speech) return false;
if (!hasEffect(ev)) return ev.t === 'msg' ? speech >= 1 : speech >= 2;
const tail = trailingSpeech(lines);
if (tail >= 2) return true;
if (tail >= 1 && b) {

if (b.pendingEnd?.outcome === 'win') return true;
const bossDown = (ev.results || []).some((r) => {
const t = b.get?.(r.id);
return t && t.side === 'enemy' && t.boss && !t.alive;
});
if (bossDown) return true;
}
return false;
}


export function talkLinesOf(ev) {
const s = talkScene(ev);
return s ? s.lines : (ev.lines || []);
}


export function talkLineMs(ev, textSpeed = 1) {
const base = TALK_LINE_MS / (textSpeed || 1);
const s = talkScene(ev);
return s ? Math.max(s.ms, base) : base;
}


export function talkAutoMs(ev, textSpeed = 1) {
return Math.round(talkLinesOf(ev).length * talkLineMs(ev, textSpeed));
}



export function talkBegin(b, ev) {
b.talkSeq = (b.talkSeq || 0) + 1;
ev.talk = b.talkSeq;
if (!b.talkWait) return;
const autoMs = talkAutoMs(ev, b.textSpeed);
if (b.talk) {
b.talk.seq = ev.talk;
b.talk.autoMs += autoMs;
b.talk.after = false;
} else b.talk = { seq: ev.talk, autoMs, after: false };
}


export function talkAfter(b) {
if (b.talk) b.talk.after = true;
}


export function talkReaders(b) {
const out = new Set();
for (const a of b.allies) if (a.controller && !a.auto) out.add(a.controller);
return out;
}


export function talkRead(b, who, seq) {
if (!who || !Number.isFinite(seq)) return;
b.talkAck = b.talkAck || new Map();
if ((b.talkAck.get(who) || 0) < seq) b.talkAck.set(who, seq);
}


export function talkJoin(b, who) {
if (b.talk && who) talkRead(b, who, b.talk.seq);
}


export function talkHold(b) {
const t = b.talk;
if (!t) return false;
const need = talkReaders(b);
const ack = b.talkAck || new Map();
if ([...need].some((who) => (ack.get(who) || 0) < t.seq)) return true;
b.talk = null;
if (!need.size) {

b.lock = Math.max(b.lock, t.autoMs);
} else if (!t.after) {

b.lock = 0;
}
b.emit({ t: 'talkDone', seq: t.seq });
return false;
}
