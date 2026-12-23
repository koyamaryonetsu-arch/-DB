







import { partyPt } from './battle-partyfx.js?v=9cac4326539a';
import { RYU } from '../shared/data/abilities-r85b.js?v=9cac4326539a';
import { ABILITIES } from '../shared/data/abilities.js?v=9cac4326539a';
import { ryuSetOf, ryuMp } from '../shared/battle-r85b.js?v=9cac4326539a';
import { BW, BH } from './render/battlefx.js?v=9cac4326539a';

const CSS = `
.menu .ryu-dot { display: inline-block; width: 0.85em; height: 0.85em; border-radius: 50% 50% 50% 0; margin-right: 0.35em; vertical-align: -0.05em; border: 2px solid var(--ryu2, #fff); transform: rotate(-45deg); }
.menu .ryu-tag { font-size: 0.78em; opacity: 0.85; margin-left: 0.4em; white-space: nowrap; }
`;
if (typeof document !== 'undefined' && !document.getElementById('r85b-ryu-css')) {
const s = document.createElement('style');
s.id = 'r85b-ryu-css';
s.textContent = CSS;
document.head.append(s);
}


export function r85bMarks(a) {
const out = [];
if (!a?.alive) return out;
if (a.r85bMadoka) out.push({ text: `結界${a.r85bMadoka}`, cls: 'up' });
if (a.r85bRui) out.push({ text: `かげろう${a.r85bRui}`, cls: 'up' });
return out;
}


export function ryuItems(a, id) {
const set = ryuSetOf(id);
const pc = a?.pc || { job: a?.job, jobs: {} };
const twin = !!ABILITIES[id]?.effect?.twin;
return set.map((k) => {
const r = RYU[k];
const mp = ryuMp(pc, id, k);
return {
html: `<span class="ryu-dot" style="background:${r.color};--ryu2:${r.color2}"></span>${r.name}<span class="ryu-tag">${r.tag}</span>`,
right: twin ? '' : `MP${mp}`,
value: k,
mp,
disabled: !twin && (a?.mp ?? 0) < mp,
};
});
}


export function ryuMenu(view, a, id, back) {
const items = ryuItems(a, id);
if (!items.length) return view.send({ type: 'ability', id });
const twin = !!ABILITIES[id]?.effect?.twin;
const again = () => ryuMenu(view, a, id, back);
const start = Math.max(0, items.findIndex((it) => !it.disabled));
view.showMenu(items, (it) => pickRyuTarget(view, id, it.value, again), back, twin ? 'どの火竜をよぶ？（もう1ぴきは運しだい）' : 'どの火竜をよぶ？', (it) => {
if (!it) return;
const r = RYU[it.value];
view.info(`${r.name}：${r.short}。${twin ? 'もう1ぴきは、4ひきの中からやってくる。' : `MP${it.mp}${it.disabled ? '（MPが足りない）' : ''}`}`);
}, start);
}


function pickRyuTarget(view, id, k, back) {
const r = RYU[k];
const send = (tid) => view.send({ type: 'ability', id, ryu: k, target: tid });
if (r.target === 'enemy' || r.target === 'group') return view.pickFoe(r.target, send, `${r.name}：だれをねらう？`, 'fire', back);

if (r.target === 'deadAlly' && view.allies().some((x) => !x.alive)) return view.pickAlly(send, true, `${r.name}：だれを生き返らせる？`, back);
return send(undefined);
}


export function r85bPresent(view, ev, hitDelay = 0) {
for (const u of ev.upd || []) {
if (u?.r85bMadoka && ev.r85bRyu?.includes('madoka')) view.glowStatus(u.id, RYU.madoka.color);
if (u?.r85bRui && ev.r85bRyu?.includes('rui')) view.glowStatus(u.id, RYU.rui.color);
}

if (ev.r85bRyu?.length) {
const twin = !!ABILITIES[ev.ability]?.effect?.twin;
const me = view.c.get(ev.id);
view.fx.play(twin ? 'enjutsushi_sig' : 'r85b_call', [me?.side === 'ally' ? partyPt(view, me) : { x: BW / 2, y: BH - 22 }], 'fire', { fromAlly: true });
}
const fx2 = ev.r85bTwin;
if (!fx2?.anim) return;
const ids = fx2.targets || [];
const foes = ids.map((id) => view.c.get(id)).filter((c) => c && c.side === 'enemy');
view.fx.at(Math.max(260, (hitDelay || 0) - 120), () => {
if (view.destroyed) return;
const pts = foes.map((c) => view.center(c)).filter(Boolean);
view.fx.play(fx2.anim, pts.length ? pts : view.allies().map((t) => partyPt(view, t)), 'fire', { fromAlly: true });
view.banner(`${RYU[ev.r85bRyu?.[1]]?.name || '火竜'}もやってきた！`, 'combo');
view.game.audio.sfx('fire');
});
}
