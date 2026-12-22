




export const HANDS = ['right', 'left', 'oneR', 'oneL'];
export const HAND_NAMES = { right: '右手用', left: '左手用', oneR: '片手（右手）', oneL: '片手（左手）' };
const KEY = 'kizuna_hand';

export function handPref() {
try {
const v = localStorage.getItem(KEY);
return HANDS.includes(v) ? v : 'right';
} catch {
return 'right';
}
}

export function applyHand(v = handPref()) {
if (typeof document === 'undefined' || !document.body) return;
document.body.dataset.hand = HANDS.includes(v) ? v : 'right';
}


export function nextHand() {
const v = HANDS[(HANDS.indexOf(handPref()) + 1) % HANDS.length];
try { localStorage.setItem(KEY, v); } catch { /* */ }
applyHand(v);
return v;
}



export function inStickZone(x, y, w, h, hand = 'right') {
const tate = h > w;
if (!tate || hand === 'right') return x < w * 0.6;
if (hand === 'left') return x > w * 0.4;

if (y < h * 0.45) return false;
return hand === 'oneR' ? x > w * 0.2 : x < w * 0.8;
}
