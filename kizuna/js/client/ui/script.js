
import { el } from './dom.js?v=920969a41edb';
import { paintRare } from './rarity.js?v=920969a41edb';
import { ListMenu, askText } from './dom.js?v=920969a41edb';
import { backAction } from '../../shared/choice-back.js?v=920969a41edb';
import { openServiceUI } from './services.js?v=920969a41edb';
import { monsterCanvas } from '../render/monsters.js?v=920969a41edb';
import { npcSprite } from '../field.js?v=920969a41edb';
import { reportError } from '../errlog.js?v=920969a41edb';

import { paperPop } from './paper-pop.js?v=920969a41edb';

import { rivalPop } from './rivals-r88.js?v=920969a41edb';

import { timeShiftFx, clearTimeShift } from '../time-shift.js?v=920969a41edb';

import { eggCanvas } from './eggs.js?v=920969a41edb';

import { ensureVariantId } from '../../shared/data/variants.js?v=920969a41edb';

import { setWide10a } from '../c10a-view.js?v=920969a41edb';

const TYPE_MS = 28;

export class ScriptPlayer {
constructor(game) {
this.game = game;
this.queue = [];
this.running = false;
this.gen = 0;
}

enqueue(msg) {
this.queue.push(msg);
if (!this.running) this.run();
}

async run() {
const gen = this.gen;
this.running = true;
this.game.busy = true;
try {
while (this.queue.length) {
const msg = this.queue.shift();
this.now = msg;

const skip = msg.spectator ? new Promise((r) => { this.skipNow = r; }) : null;
let choice;
for (const step of msg.steps) {
let r;
try {
if (msg.skip) this.fastStep(step, msg);
else r = await (skip ? Promise.race([this.step(step, msg), skip]) : this.step(step, msg));
} catch (e) {

reportError(this.game, e, `script:${step?.[0]}`);
this.closeDialog();
}
if (gen !== this.gen) return; // とちゅうで リセットされた

if (step[0] === 'choice' || step[0] === 'askText') choice = r;
}
if (!msg.spectator) this.game.net.send({ t: 'ack', runId: msg.runId, choice });
}
} finally {
if (gen === this.gen) {
this.running = false;
this.now = null;
this.skipNow = null;
this.closeDialog();
if (this.game.scriptEnded) this.game.endScript();
}
}
}





skipForBattle() {
const list = [this.now, ...this.queue].filter((m) => m?.spectator);
this.game.field?.finishMoves();
if (!this.running || !list.length) return;
for (const m of list) m.skip = true;
if (!this.now?.spectator) return;
this.popClose?.();
this.sayClose?.();
this.rolling = false;
document.querySelectorAll('#fx .roll, #fx .chapter, #fx .crest-fx').forEach((x) => x.remove());
clearTimeShift();
document.getElementById('curtain')?.classList.remove('on', 'flash');
this.closeDialog();
this.skipNow?.();
}


fastStep(st, msg) {
const g = this.game;
const [op, ...a] = st;
switch (op) {
case 'actor': case 'face': case 'remove': case 'hideNpc': case 'guestHide': case 'hideMe': case 'stage': case 'night': case 'weather': case 'objective': case 'teleport': case 'clock':
this.step(st, msg);
return;
case 'move':
g.field.moveActor(a[0], a[1], a[2]);
g.field.finishMoves();
return;
case 'ride':
g.field.ride(a[0], a[1]);
g.field.finishMoves();
return;
case 'look':
g.field.lookAt = a.length >= 2 ? { x: a[0], y: a[1] } : null;
return;
case 'c10Wide':
setWide10a(g.field, !!a[0]);
return;
case 'bgm': // 戦いの 曲は 止めない。戦いの あとの 曲だけ おぼえる
g.scriptBgm = a[0];
return;
default:
}
}


reset() {
this.gen += 1;
this.rolling = false;
document.querySelectorAll('#fx .roll').forEach((x) => x.remove());
clearTimeShift();

this.popClose?.();
this.queue = [];
this.running = false;
this.now = null;
this.skipNow = null;
this.advance = null;
this.closeDialog();
}

fill(text, msg) {
return String(text).replaceAll('{name}', msg.who || this.game.me?.name || '');
}

async step(st, msg) {
const g = this.game;
const [op, ...a] = st;
switch (op) {
case 'say': return this.say(a[0] ? this.fill(a[0], msg) : null, this.fill(a[1], msg), msg.spectator);
case 'choice':

if (a[3]?.kind === 'rival') return rivalPop(this, a[3], a[1], msg.spectator, msg.who);
if (a[3] && typeof a[3] === 'object') return paperPop(this, a[3], a[1], msg.spectator, msg.who);
return this.choice(this.fill(a[0], msg), a[1], msg.spectator, msg.who, a[2]);

case 'askText':
if (msg.spectator) return null;
this.closeDialog();
return askText(g.input, { title: a[0], max: a[1]?.max || 8, placeholder: a[1]?.placeholder || '' }).then((v) => v ?? '');
case 'fade': return g.fade(a[0] === 'out');
case 'flash': return g.flash();
case 'shake':
g.field.shakeT = 700;
g.audio.sfx('rumble');
return wait(500);
case 'night':

g.field.nightOverride = a[0] === 'day' ? false : a[0] ? true : null;
return null;
case 'clock':

g.sky?.scriptClock(a[0]);
return null;
case 'bgm':
if (a[0] === null) g.audio.stop(0.4);
else if (a[0] === 'resume') g.audio.play(g.field.areaBgm());
else g.audio.play(a[0]);
g.scriptBgm = a[0];
return null;
case 'sfx':
g.audio.sfx(a[0]);
return null;
case 'wait': return wait(a[0]);
case 'actor':
g.field.spawnActor(a[0], a[1]);
return null;

case 'move': {
const p = g.field.moveActor(a[0], a[1], a[2]);
return a[2]?.nowait ? null : p;
}
case 'face':
g.field.faceActor(a[0], a[1]);
return null;
case 'remove':
g.field.removeActor(a[0]);
return null;
case 'chapter': return this.chapter(a[0], a[1]);

case 'roll': return this.roll(a[0] || {}, msg);

case 'timeShift': return timeShiftFx(g, a[0], a[1], a[2]);
case 'teleport': {
g.field.lookAt = null;
const mine = (a[4] || []).find((e) => e[0] === g.sid);
if (mine) g.applyPos(a[0], mine[1], mine[2], a[3], mine[3]);
return null;
}
case 'objective':

if (msg.spectator) {
if (g.party) g.party.objective = a[0];
g.refreshObjective();
} else g.setObjective(a[0]);
return null;
case 'guestHide':
g.field.hideGuests = !!a[0];
return null;
case 'hideNpc':

if (a[1] === false) g.field.scriptHidden.delete(a[0]);
else g.field.scriptHidden.add(a[0]);
return null;
case 'chestOpen':
return null;
case 'showMon':
this.showMon(a[0]);
return null;
case 'crest':
return this.crest();

case 'showEgg':
this.showEgg(a[0]);
return null;
case 'ui':
if (msg.spectator) return null;
this.closeDialog();
return openServiceUI(g, a[0], a[1]);

case 'ride':
this.closeDialog();
g.audio.sfx('train');
return g.field.ride(a[0], a[1]);
case 'hideMe':
g.field.hideMe = !!a[0];
return null;

case 'stage':
g.field.stageView = a.length >= 4 ? { box: a.slice(0, 4), keep: a[4] || null, by: msg.by || null } : null;
return null;
case 'weather':
g.field.weatherOverride = a[0] === undefined ? null : a[0];
return null;


case 'c10Wide':
setWide10a(g.field, !!a[0]);
return wait(a[0] ? 400 : 100);
case 'look':
g.field.lookAt = a.length >= 2 ? { x: a[0], y: a[1] } : null;
return wait(a.length >= 2 ? 650 : 250);
default:
return null;
}
}


ensureDialog() {
if (!this.dlg) {
this.dlg = el('div', { class: 'win dialog', role: 'dialog', 'aria-live': 'polite' });
this.dlgSpeaker = el('div', { class: 'speaker' });
this.dlgText = el('div', { class: 'text' });
this.dlgMore = el('div', { class: 'more', text: '▼' });
this.dlg.append(this.dlgSpeaker, this.dlgText, this.dlgMore);
this.dlg.addEventListener('click', () => this.advance?.());

this.catcher = el('div', { class: 'talk-catcher', onclick: () => this.advance?.() });
document.getElementById('ui').append(this.catcher, this.dlg);
document.body.classList.add('talking');
}
return this.dlg;
}


showMon(sp) {
this.monBox?.remove();
this.monBox = null;
if (!sp) return;
ensureVariantId(sp); // 第117回: 色ちがい（'v_gold_…'）は ここで 作る
const src = sp.startsWith('npc:') ? npcSprite(sp.slice(4), 'down', 0) : monsterCanvas(sp, 0);
if (!src) return;
const c = document.createElement('canvas');
c.width = src.width;
c.height = src.height;
c.getContext('2d').drawImage(src, 0, 0);

const r = src.res || 1, w = src.width / r, h = src.height / r;
const k = Math.max(2, Math.min(5, Math.floor(160 / Math.max(w, h))));
c.style.width = `${w * k}px`;
c.style.height = `${h * k}px`;
this.monBox = el('div', { class: 'win mon-pop' }, c);
document.getElementById('ui').append(this.monBox);
}


showEgg(egg) {
this.eggBox?.remove();
this.eggBox = null;
if (!egg) return;
const c = eggCanvas(egg, 4);
c.classList.add('egg-pop-pic');
if (egg.hatching) c.classList.add('egg-shake');
this.eggBox = el('div', { class: 'win mon-pop egg-pop' }, c);
document.getElementById('ui').append(this.eggBox);
}


crest() {
const fx = document.getElementById('fx');
const cv = document.createElement('canvas');
cv.width = 64;
cv.height = 64;
const x = cv.getContext('2d');
x.imageSmoothingEnabled = false;
const star = (r1, r2, col) => {
x.fillStyle = col;
x.beginPath();
for (let i = 0; i < 10; i++) {
const r = i % 2 ? r2 : r1;
const a = -Math.PI / 2 + i * Math.PI / 5;
x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
}
x.closePath();
x.fill();
};
x.strokeStyle = '#ffd66b';
x.lineWidth = 3;
x.beginPath(); x.arc(32, 32, 27, 0, Math.PI * 2); x.stroke();
x.strokeStyle = '#fff6d0';
x.lineWidth = 1;
x.beginPath(); x.arc(32, 32, 23, 0, Math.PI * 2); x.stroke();
star(20, 8, '#ffd66b');
star(12, 5, '#ffffff');
const box = el('div', { class: 'crest-fx' }, cv);
fx.append(box);
return new Promise((resolve) => setTimeout(() => { box.remove(); resolve(); }, 1800));
}

closeDialog() {
this.monBox?.remove();
this.monBox = null;
this.eggBox?.remove();
this.eggBox = null;
this.dlg?.remove();
this.catcher?.remove();
this.dlg = null;
this.catcher = null;
document.body.classList.remove('talking');
}

say(speaker, text, spectator) {
const g = this.game;
const d = this.ensureDialog();
d.classList.toggle('spectator', !!spectator);
this.dlgSpeaker.hidden = !speaker;
this.dlgSpeaker.textContent = speaker || '';
this.dlgText.textContent = '';
this.dlgMore.hidden = true;
return new Promise((resolve) => {
let i = 0;
let done = false;
const chars = [...text];
let timer = null;
const finishType = () => {
clearInterval(timer);
paintRare(this.dlgText, text); // レア装備の 名前に 色と ★（ui/rarity.js）
done = true;
this.dlgMore.hidden = false;
if (spectator) autoTimer = setTimeout(close, 1200 + chars.length * 45);
};
const close = () => {
clearTimeout(autoTimer);
g.input.pop(h);
if (this.dlgMore) this.dlgMore.hidden = true; // 読み終わった 文を のこした まま 場面が 動く 間に「▼」を 出さない（おしても 進まない）
this.advance = null;
this.sayClose = null;
resolve();
};
let autoTimer = null;
this.sayClose = () => { if (!done) finishType(); close(); };
this.advance = () => {
if (!done) finishType();
else {
g.audio.sfx('cursor');
close();
}
};
const h = { onNav: (act) => { if (act === 'a' || act === 'b') this.advance(); } };
g.input.push(h);
timer = setInterval(() => {
i += 1;
paintRare(this.dlgText, chars.slice(0, i).join(''));

if (i % 3 === 0 && chars[i - 1] !== ' ') {
if (speaker) g.audio.blip(speaker);
else g.audio.sfx('talk');
}
if (i >= chars.length) finishType();
}, TYPE_MS);
});
}



choice(question, options, spectator, who, info = null) {
const g = this.game;
if (spectator) {
return this.say(null, `（${who}が選んでいます…）\n${question}`, true).then(() => 0);
}
return new Promise((resolve) => {
const hasInfo = Array.isArray(info) && info.some(Boolean);
const box = el('div', { class: `win choice${hasInfo ? ' has-info' : ''}` });
if (question) box.append(el('div', { class: 'q', text: question }));
const infoBox = hasInfo ? el('div', { class: 'choice-info' }) : null;
const showInfo = (i) => {
if (!infoBox) return;
const t = String(info[i] || '');
infoBox.textContent = t;
infoBox.classList.toggle('empty', !t);
};

const menu = new ListMenu(g.input, {
items: options.map((o, i) => (hasInfo && !info[i] && typeof o === 'string' ? { label: o, value: i, cls: 'ch-nav' } : o && typeof o === 'object' ? { label: String(o.label ?? ''), right: o.right ? String(o.right) : undefined, disabled: !!o.off, value: i } : { label: o, value: i })),
sound: (s) => g.audio.sfx(s),
back: null,
onSelect: (it) => finish(it.value),

onCancel: () => {
const b = backAction(question, options);
if (b.pick >= 0) { finish(b.pick); return; }
if (b.move >= 0 && menu.idx !== b.move) {
menu.idx = b.move;
menu.updateSel();
showInfo(b.move);
return;
}

if (!box.querySelector('.choice-must')) box.prepend(el('div', { class: 'choice-must', text: '一つ選んで、決定してね' }));
},
onMove: (it, i) => showInfo(it?.value ?? i),
});
box.append(menu.root);
if (infoBox) { box.append(infoBox); showInfo(menu.idx || 0); }
document.getElementById('ui').append(box);

if (hasInfo) document.body.classList.add('big-choice');
menu.focus();
const finish = (v) => {
menu.blur();
box.remove();
if (hasInfo) document.body.classList.remove('big-choice');
resolve(v);
};
});
}

chapter(title, sub) {
const g = this.game;
this.closeDialog();
g.audio.play('chapter');
const fx = document.getElementById('fx');
const card = el('div', { class: 'chapter' }, el('div', { class: 'c1', text: title }), el('div', { class: 'c2', text: sub }));
fx.append(card);
return new Promise((resolve) => setTimeout(() => { card.remove(); resolve(); }, 4200));
}
}




const ROLL_PX_PER_S = 34;
ScriptPlayer.prototype.roll = function roll(o, msg) {
const g = this.game;
this.closeDialog();
const fx = document.getElementById('fx');
const box = el('div', { class: 'roll' });
const sky = el('div', { class: 'roll-sky' });
for (let i = 0; i < 46; i++) {
const st = el('i', { class: 'roll-star' });
st.style.left = `${(i * 37) % 100}%`;
st.style.top = `${(i * 53) % 100}%`;
st.style.animationDelay = `${(i % 7) * 0.4}s`;
sky.append(st);
}
const col = el('div', { class: 'roll-col' });
for (const [kind, text] of o.lines || []) {
if (kind === 's') col.append(el('div', { class: 'roll-gap' }));
else col.append(el('div', { class: kind === 'h' ? 'roll-h' : 'roll-t', text: this.fill(text || '', msg) }));
}
const end = el('div', { class: 'roll-end' }, el('div', { class: 'e1', text: this.fill(o.end || '', msg) }), el('div', { class: 'e2', text: this.fill(o.sub || '', msg) }));
box.append(sky, col, end);
fx.append(box);
let speed = 1;
const fast = () => { speed = 3; };
box.addEventListener('click', fast);
const h = { onNav: (act) => { if (act === 'a' || act === 'b') fast(); } };
g.input.push(h);
this.rolling = true;
return new Promise((resolve) => {
let y = box.clientHeight || 600;
let last = performance.now();
const stop = col.offsetHeight || 1200;
col.style.transform = `translateY(${Math.round(y)}px)`;
const tick = (now) => {

if (!box.isConnected) { g.input.pop(h); resolve(); return; }

const dt = Math.min(0.5, Math.max(0, (now - last) / 1000));
last = now;
y -= ROLL_PX_PER_S * speed * dt;
col.style.transform = `translateY(${Math.round(y)}px)`;
if (y > -stop) { requestAnimationFrame(tick); return; }
col.remove();
end.classList.add('show');
setTimeout(() => {
box.classList.add('out');
setTimeout(() => { g.input.pop(h); box.remove(); this.rolling = false; resolve(); }, 1200);
}, speed > 1 ? 2600 : 4200);
};
requestAnimationFrame(tick);
});
};

export function wait(ms) {
return new Promise((r) => setTimeout(r, ms));
}
