






import { el, toast } from './dom.js?v=a8f9a6908581';
import { JOIN_COOLDOWN_MS } from '../../shared/join-rule.js?v=a8f9a6908581';

const CSS = `
.hud-btn.hud-join { color: #ffe9a8; border-color: #e0a040; background: rgba(90, 40, 10, 0.88); font-weight: bold; }
`;


export function joinTarget(g) {
if (g.state !== 'field' || !g.party || (g.party.members?.length || 0) < 2) return null;
const list = Array.isArray(g.party.fights) ? g.party.fights : [];
return list.find((f) => f && f.sid && f.sid !== g.sid && !(f.sids || []).includes(g.sid)) || null;
}
export const joinLabel = (f) => `⚔ ${f.name}の戦いに入る`;

export class JoinButton {
constructor(game) {
this.game = game;
if (!document.getElementById('join-btn-css')) document.head.append(el('style', { id: 'join-btn-css', text: CSS }));
this.btn = el('button', { class: 'win hud-btn hud-join', text: '', onclick: () => this.press() });
this.btn.hidden = true;
this.at = 0;
game.hud.btns.append(this.btn); // いちばん 前は メニューの ボタン（hud.js が 知らせの ● を つける）
}


update() {
const f = joinTarget(this.game);
if (f) {
const label = joinLabel(f);
if (this.btn.textContent !== label) this.btn.textContent = label;
}
if (this.btn.hidden === !!f) this.btn.hidden = !f;
}

press() {
const g = this.game;
const f = joinTarget(g);
if (!f) return;

if (g.busy || g.menuOpen || g.input?.busy) {
g.audio?.sfx?.('buzz');
toast('今は入れない。\n会話などが終わったら、もう一度おしてね');
return;
}
const now = performance.now();
if (now - this.at < JOIN_COOLDOWN_MS) return;
this.at = now;
g.audio?.sfx?.('confirm');
g.net.send({ t: 'joinBattle', sid: f.sid, remote: true });
}
}
