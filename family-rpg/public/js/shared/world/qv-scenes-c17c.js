// 第5部 第3章 第3幕「名前が消える朝」（第159回 物語の 係）: 友だちの 背中を 走る 所（しくみは qv-scenes.js）※ ネタバレ注意
//   首長の 首 → 大あごの王 → ドロドン → モフ大王 → ツマミーアの 手 → 船の ふち。はしへ 行くと、となりの 友だちへ 自分で とぶ
//   ・落ちる 所は ない・時間切れも ない・小さい 子の ペースで よい。家族を 待たせない: 先に 着いた 人が 進むと、おくれた 人は 場面で いっしょに 運ばれる
import { addScenes, arrowTo } from './qv-scenes.js';
import { C17C, C17C_MAP } from '../maps/c17c-flags.js';
import { BACK_POS17C as P } from '../maps/c17c-rows.js';
import { C17C_ROAD as R } from '../data/story-c17c.js';

export const HOP17 = 2; // はしから この マスの 中に 来たら とぶ
const START = P.arrive.y, END = P.stand.y;
const seg = (y) => { const i = P.hops.findIndex((h) => y >= h.y); return i < 0 ? P.hops.length : i; }; // いま どの 友だちの 上か（0 首長 … 4 つめの 手）
const NAME = ['首長の首', '大あごの王の頭', 'ドロドンの背中', 'モフ大王の背中', 'ツマミーアの手'];
addScenes({
  c17c_road: {
    map: C17C_MAP.back, perHud: true,
    want: (c) => !!c.flags?.[C17C.float] && !c.flags?.[C17C.act3],
    init(g) { g.live = true; g.st = { did: new Set(), air: new Map(), q: [], qt: 600 }; g.st.q.push([R.neck, 2600]); },
    tick(g, dt, k) {
      const st = g.st, say = (id, text, t = 1700) => { if (!st.did.has(id)) { st.did.add(id); st.q.push([text, t]); } };
      if ((st.qt -= dt) <= 0 && st.q.length) { const [t, ms] = st.q.shift(); st.qt = ms; k.say(t, ms + 200); }
      for (const [id, t] of st.air) if (t - dt <= 0) st.air.delete(id); else st.air.set(id, t - dt);
      for (const s of k.parts) {
        const h = P.hops[seg(s.y)]; if (h && st.air.has(s.id) === false && s.y < h.y + HOP17) { // とぶ。つづけて 2回 とばない
          st.air.set(s.id, 700); k.pop(s.x, s.y - 1.4, 'ぴょん！', 900); k.put(s, h.to.x + 0.5, h.to.y + 0.5, 'up'); k.sfx('c15_stomp'); if (h.k === 'mofu') k.sfx('c15b_rustle'); if (!st.did.has(h.k)) { st.q = []; st.qt = 0; } say(h.k, R[h.k], h.k === 'hand' ? 2600 : 1500); // 新しい 友だちの 文を、すぐに
          if (h.k === 'mofu') say('high', `${s.char.name}「${R.high}」`, 1200); if (h.k === 'doro') say('wave', R.wave, 2000);
        }
      }
    },
    use: () => false,
    objs: () => [],
    hud(g, k, s) { const h = { t: '船まで、登ろう！' }; if (!s) return h; const i = seg(s.y), to = P.hops[i] ? { x: P.hops[i].to.x + 0.5, y: P.hops[i].y } : { x: P.stand.x + 0.5, y: END }; return { ...h, n: NAME[i], g: Math.max(0, Math.min(1, (START - s.y) / (START - END))), c: '#ffd86a', s: `${arrowTo(s, to)}　${i ? '友達の背中を、走れ！' : '首の上を、走れ！'}` }; },
  },
});
