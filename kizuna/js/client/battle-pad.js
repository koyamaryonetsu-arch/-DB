









import { el, ListMenu, toast } from './ui/dom.js?v=a8f9a6908581';
import { TACTICS } from '../shared/ai.js?v=a8f9a6908581';


export const TACTICS_CMD = Object.freeze({ label: '作戦', value: 'tactics', cls: 'k-tac', title: '作戦を変える（ターンは使わない）' });



export function tacticsToast(a, value, now) {
const name = TACTICS[value]?.name;
if (!a || !name || value !== now) return;
toast(`${a.name}の作戦は「${name}」のまま`, 2400);
}


function cmdOnTop(scene) {
const input = scene.game.input;
const top = input.stack[input.stack.length - 1];
const m = scene.menu;
return !!m && !!top && top === m.handler && m.items.includes(TACTICS_CMD);
}


export function battleStart(scene) {
if (scene.tac) return false;
const input = scene.game.input;
if (input.stack.length && !cmdOnTop(scene)) return false;
return battlePadMenu(scene);
}


export function bindBattlePad(scene) {
const input = scene.game.input;
const hot = (a) => (a === 'map' ? battlePadMenu(scene) : a === 'start' ? battleStart(scene) : false);
input.hot = hot;

const hint = el('button', {
class: 'b-padhint',
text: 'SELECT／START：作戦',
title: '戦いのメニュー（オート・作戦）',
onclick: (e) => {
e.stopPropagation();
battlePadMenu(scene);
},
});
hint.hidden = true;
const tick = () => {
const btn = scene.autoBtn;
if (!btn) return;
if (!hint.isConnected && btn.parentElement) btn.after(hint);
hint.hidden = !input.pad?.on || btn.hidden || !!scene.ended;
};
const timer = setInterval(tick, 400);
setTimeout(tick, 0);
return () => {
clearInterval(timer);
hint.remove();
if (input.hot === hot) input.hot = null;
};
}

export function battlePadMenu(scene) {
if (scene.destroyed || scene.ended || scene.closeResult || scene.favPop || scene.invite) return false;

if (scene.tac) {
scene.closeTactics();
return true;
}
const a = scene.primary;
const items = [];
if (a) items.push({ label: a.auto ? 'オートをやめる' : 'オートにする', value: { k: 'auto' } });
for (const x of scene.allies()) {
if (!scene.canTactics(x)) continue;
const now = TACTICS[x.tactics || 'balanced']?.name || '';
items.push({ label: `${x.name}の作戦`, right: now, value: { k: 'tac', id: x.id } });
}
const dualWait = [...scene.c.values()].find((x) => scene.mine.includes(x.id) && x.waitDual);
if (dualWait) items.push({ label: '合体技の予約をやめる', value: { k: 'dual', id: dualWait.id } });
if (!items.length) return false;
items.push({ label: '閉じる', value: null });
const m = new ListMenu(scene.game.input, {
items,
sound: (x) => scene.game.audio.sfx(x),
back: null,
onSelect: (it) => {
scene.closeTactics();
const v = it.value;
if (!v) return;
if (v.k === 'auto') scene.toggleAuto();
else if (v.k === 'tac') scene.tacticsMenu(v.id);
else if (v.k === 'dual') scene.game.net.send({ t: 'battle', actor: v.id, cmd: { type: 'dualCancel' } });
},
onCancel: () => scene.closeTactics(),
});
const box = el('div', { class: 'win b-tactics b-padmenu' }, el('div', { class: 'bt-t', text: '戦いのメニュー' }), m.root);
box.addEventListener('click', (e) => e.stopPropagation());
scene.root.append(box);
scene.menu?.blur();
m.focus();
scene.tac = { id: null, box, menu: m };
scene.game.audio.sfx('cursor');
return true;
}
