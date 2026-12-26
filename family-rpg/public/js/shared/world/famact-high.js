// 横から見る 冒険の ★4・★5 の サーバー（world/famact.js から 読む）: ボスの 頭・落雷が 敵に 当たる・宝箱
//   数は data/famact-high.js・動きの 計算は famact-high.js
import { BOLT, NEB } from '../data/famact-high.js';
import { boltsAt, nebDur, nebAt, layAt, softAt } from '../famact-high.js';
import { foePos } from '../famact-phys.js';

const r2 = (v) => Math.round(v * 100) / 100;
const pick = (l, r) => l[Math.floor(r() * l.length)];
const LEAD = 260;

// 落雷: 近くに 人が いる 所だけ、輪の 中の 敵に 当たる（さそって 当てる）
export function zap(st, now, up, hurt) {
  for (const z of st.L.bolts) {
    if (!up.some((p) => p.x > z.x0 - 7 && p.x < z.x1 + 7)) continue;
    for (const o of boltsAt(z, now)) {
      const id = `${z.key}.${o.x}`;
      if (!o.on || (st.zaps ||= new Map()).get(id) === o.n) continue;
      st.zaps.set(id, o.n);
      if (!up.some((p) => Math.abs(p.x - o.x) < 10)) continue;
      for (const f of st.foes.values()) if (f.hp > 0) { const q = foePos(f.kind, f.seg, now); if (Math.abs(q.x - o.x) < BOLT.r + 0.35 && q.y < o.y + 0.2) hurt(f, q.x < o.x ? -1 : 1, BOLT.foe); }
    }
  }
}

// ───── 海竜 ネブラス ─────
const neb = {
  hp: (n) => NEB.hp[n - 1],
  first: (Z, y, now) => ({ w: 'neb', m: 'roar', t: now, x: r2((Z.x0 + Z.x1) / 2 + 3), y, d: -1, a: Z.x0 + 0.5, b: Z.x1 - 0.5, dur: NEB.roar }),
  // 次の 動き。l … おきて いる 人
  think(st, now, up, r) {
    const B = st.boss, s = B.seg;
    if (st.over || now < s.t + s.dur - LEAD) return;
    const t = Math.max(now, s.t + s.dur), late = B.hp <= B.max / 2, n = Math.max(1, Math.min(5, st.n)), in_ = (v, e = 2.6) => r2(Math.max(s.a + e, Math.min(s.b - e, v)));
    const x = s.m === 'dive' ? s.to : s.m === 'bite' ? s.pts[s.pts.length - 1] : s.x, seg = { w: 'neb', t, x: r2(x), y: s.y, d: s.d, a: s.a, b: s.b };
    const go = (o) => { B.seg = Object.assign(seg, o); B.seg.dur = o.dur ?? nebDur(B.seg); st.out.b = true; };
    if (late && !B.late) { B.late = true; B.order = 0; }
    if (s.m !== 'dive' || !up.length) { go({ m: 'dive', to: in_(s.a + 3 + r() * (s.b - s.a - 6)), dur: NEB.dive[late ? 1 : 0] * (0.8 + r() * 0.5) }); return; }
    const l = late ? ['bite', 'sweep', 'bite', 'bite', 'sweep'] : ['bite', 'bite', 'sweep'], m = l[B.order++ % l.length];
    if (m === 'sweep') { go({ m, d: r() < 0.5 ? -1 : 1, n: late ? 2 : 1 }); return; }
    // かみつく: 人の いる 所を ねらう。半分からは 2〜3回 つづく（頭が 乗るのは 最後だけ）
    const k = late ? 2 + (r() < 0.45 ? 1 : 0) : 1 + (n > 2 ? 1 : 0), who = up.slice().sort(() => r() - 0.5), pts = Array.from({ length: k }, (_, i) => { const p = who[i % who.length]; return in_(p.x + p.vx * 0.25 + (r() - 0.5) * 1.6); });
    const lay = NEB.lay[late ? 1 : 0] * NEB.layN[n - 1] + (B.rest || 0), q = pts[k - 1], mid = (s.a + s.b) / 2;
    go({ m, pts, d: q < mid - 5 ? -1 : q > mid + 5 ? 1 : pick([-1, 1], r), lay: Math.round(lay), ...(B.rest ? { z: 1 } : null) }); B.rest = 0;
  },
  // はじき返した・足止めの 技: 頭が 乗って いる 時間が のびる（今 乗って いるなら すぐ・そうで なければ 次に）
  longer(st, now, ms) {
    const B = st.boss, s = B.seg, l = layAt(s);
    if (l && now - s.t < l[1]) { B.seg = { ...s, lay: s.lay + ms, dur: s.dur + ms, z: 1 }; st.out.b = true; } else B.rest = Math.min(NEB.most, (B.rest || 0) + ms);
  },
  parry(st, now) { neb.longer(st, now, NEB.par); },
  soft: (st, now) => (softAt(st.boss.seg, now) || softAt(st.boss.seg, now - 350) ? NEB.soft : 1), // 画面からは 少し おくれて とどく
  at: (s, now) => { const o = nebAt(s, now); return { x: o.x, d: o.d }; },
};
export const BOSS_HIGH = { neb };
