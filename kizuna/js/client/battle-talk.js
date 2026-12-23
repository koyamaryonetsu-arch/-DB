










import { el } from './ui/dom.js?v=fa5bfdad8296';
import { talkLinesOf, talkLineMs } from '../shared/battle-talk.js?v=fa5bfdad8296';


const TAP_GUARD_MS = 180;

const OTHERS_DELAY_MS = 450;
export const TALK_WAIT_TEXT = 'ほかの人が読み終わるのを待っています…';


export function talkManual(scene) {
if (!scene.talkWait) return false;
return scene.mine.some((id) => {
const c = scene.c.get(id);
return c && !c.auto && !c.fled;
});
}


export function talkBusy(scene) {
return !!scene.talk || (scene.talkPend || 0) > (scene.talkDone || 0);
}


export function talkBind(scene) {
scene.talk = null;
scene.talkPend = 0;
scene.talkDone = 0;
scene.talkHandler = { onNav: (a) => { if (a === 'a' || a === 'b') talkTap(scene); } };

scene.onTalkClick = (e) => {
if (!scene.talk || !talkManual(scene)) return;
if (e.target?.closest?.('.b-tools, .b-mem, .b-tactics, .dual-invite, .b-padhint, .b-result')) return;
e.stopPropagation();
e.preventDefault();
talkTap(scene);
};
scene.root.addEventListener('click', scene.onTalkClick, true);
}

export function talkUnbind(scene) {
scene.root?.removeEventListener('click', scene.onTalkClick, true);
talkUi(scene, false);
scene.talk = null;
}


export function talkSnap(scene, snap) {
const seq = snap?.talkSeq || 0;
if (seq && scene.talkWait) scene.game.net.send({ t: 'battle', talk: seq });
}


export function talkDoneEv(scene, ev) {
scene.talkDone = Math.max(scene.talkDone || 0, ev.seq || 0);
}


export function talkStart(scene, ev) {
const lines = talkLinesOf(ev).filter((l) => typeof l === 'string');
const t = { ev, seq: ev.talk, lines, i: -1, wait: 0, shownAt: 0, ctl: scene.talkScene || null };
scene.talkScene = null;
scene.talk = t;
scene.msgEl.innerHTML = '';
scene.msgEl.classList.remove('info');
scene.msgEl.classList.add('talk');
talkUi(scene, true);
talkNextLine(scene);
}

function talkNextLine(scene) {
const t = scene.talk;
if (!t) return;
t.i++;
scene.msgEl.querySelector('.talk-mark')?.remove();
if (t.i >= t.lines.length) return talkFinish(scene);
const line = t.lines[t.i];

t.ctl?.show?.(t.i);
scene.msgEl.querySelectorAll('.ln.now').forEach((x) => x.classList.remove('now'));
scene.msgEl.append(el('div', { class: 'ln now', text: line }));
while (scene.msgEl.querySelectorAll('.ln').length > 7) scene.msgEl.querySelector('.ln')?.remove();
scene.msgEl.append(el('div', { class: 'talk-mark', text: '▼' }));
t.shownAt = performance.now();
t.wait = talkLineMs(t.ev, scene.textSpeed);
scene.msgEl.classList.toggle('talk-auto', !talkManual(scene));
}


export function talkTap(scene) {
const t = scene.talk;
if (!t || !talkManual(scene)) return false;
if (performance.now() - t.shownAt < TAP_GUARD_MS) return true;
scene.game.audio?.sfx?.('cursor');
talkNextLine(scene);
return true;
}

function talkFinish(scene) {
const t = scene.talk;
scene.talk = null;
scene.msgEl.classList.remove('talk-auto');
t.ctl?.end?.();
if (scene.talkWait && t.seq) {
scene.game.net.send({ t: 'battle', talk: t.seq });
scene.talkPend = Math.max(scene.talkPend || 0, t.seq);
scene.talkPendAt = performance.now();
}

scene.showing = null;
}


export function talkUpdate(scene, dt) {
const t = scene.talk;
if (t && !talkManual(scene)) {
scene.msgEl.classList.add('talk-auto');
t.wait -= dt;
if (t.wait <= 0) talkNextLine(scene);
} else if (t) scene.msgEl.classList.remove('talk-auto');

const others = !scene.talk && (scene.talkPend || 0) > (scene.talkDone || 0);
let w = scene.msgEl.querySelector('.talk-wait');
if (others && performance.now() - (scene.talkPendAt || 0) >= OTHERS_DELAY_MS && !w && !scene.queue.length) {
w = el('div', { class: 'ln talk-wait', text: TALK_WAIT_TEXT });
scene.msgEl.append(w);
} else if (!others && w) w.remove();
if (scene.talkUiOn && !talkBusy(scene)) talkUi(scene, false);
}


function talkUi(scene, on) {
if (!!scene.talkUiOn === on) return;
scene.talkUiOn = on;
scene.root?.classList.toggle('b-talking', on);
const input = scene.game.input;
if (on) {
scene.menu?.blur();

const top = scene.tac?.menu?.handler || scene.invite?.menu?.handler;
const i = top ? input.stack.lastIndexOf(top) : -1;
if (i >= 0) {
input.stack.splice(i, 0, scene.talkHandler);
input.onStack?.();
} else input.push(scene.talkHandler);
return;
}
input.pop(scene.talkHandler);
scene.msgEl?.classList.remove('talk');
scene.msgEl?.querySelector('.talk-wait')?.remove();
if (scene.destroyed || scene.ended) return;

if (!scene.tac && !scene.invite) scene.menu?.focus();
if (!scene.cur && scene.readyQ.length) scene.nextCommand();
}
