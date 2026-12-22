



import { CHANT_COLOR } from './battle-r85a.js?v=d0c8a3112ff6';

export const REI_COLOR = '#8ad8ff';


export function r86bPresent(view, ev, hitDelay = 0) {
for (const id of ev.r86bReiBack || []) view.glowStatus(id, REI_COLOR);
for (const id of ev.r86bChantAll || []) view.glowStatus(id, CHANT_COLOR);
if (ev.r86bGiga) view.banner(`太極・ギガ・スレイブ！（MP${ev.r86bGiga.used}）`, 'combo');
const R = ev.r86bReiHiryu;
if (R) {

view.fx.at((hitDelay || 0) + 460, () => {
if (view.destroyed) return;
const pts = (R.targets || []).map((id) => view.c.get(id)).filter(Boolean).map((c) => view.center(c)).filter(Boolean);
if (pts.length) view.fx.play('r86b_reitornado', pts, 'wind', { fromAlly: true, rei: R.shots });
});
}
}
