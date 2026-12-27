// 横から見る 冒険の ★4・★5 の サーバー（world/famact.js から 読む）: ボスの 考え・落雷が 敵に 当たる・宝箱
//   数は data/famact-high.js・動きの 計算は famact-high.js
import { BOLT, NEB, GAR, SKY } from '../data/famact-high.js';
import { boltsAt, nebDur, nebAt, layAt, softAt, garAt, garDur, garAir } from '../famact-high.js';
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
    // かみつく: 人の いる 所を ねらう。半分からは 2〜3回 つづく。5人なら もう 1回（頭が 乗るのは 最後だけ）
    const k = (late ? 2 + (r() < 0.45 ? 1 : 0) : 1 + (n > 2 ? 1 : 0)) + (n > 4 ? 1 : 0), who = up.slice().sort(() => r() - 0.5), pts = Array.from({ length: k }, (_, i) => { const p = who[i % who.length]; return in_(p.x + p.vx * 0.25 + (r() - 0.5) * 1.6); });
    const lay = NEB.lay[late ? 1 : 0] * NEB.layN[n - 1] + (B.rest || 0), q = pts[k - 1], mid = (s.a + s.b) / 2;
    go({ m, pts, d: q < mid - 5 ? -1 : q > mid + 5 ? 1 : pick([-1, 1], r), lay: Math.round(lay), ...(B.rest ? { z: 1 } : null) }); B.rest = 0;
  },
  // はじき返した・足止めの 技: 頭が 乗って いる 時間が のびる（今 乗って いるなら すぐ・そうで なければ 次に）
  longer(st, now, ms) {
    const B = st.boss, s = B.seg, l = layAt(s);
    if (l && now - s.t < l[1]) { B.seg = { ...s, lay: s.lay + ms, dur: s.dur + ms, z: 1 }; st.out.b = true; } else B.rest = Math.min(NEB.most, (B.rest || 0) + ms);
  },
  // 絆技の 間: 頭が 橋に 乗った まま（かみついた 後の 所から はじめる）
  still(st, now, ms) {
    const B = st.boss, s = B.seg, x = r2(Math.max(s.a + 2.6, Math.min(s.b - 2.6, nebAt(s, now).x))), mid = (s.a + s.b) / 2;
    B.seg = { w: 'neb', m: 'bite', t: 0, x, y: s.y, d: layAt(s) && now - s.t > layAt(s)[0] ? s.d : x < mid ? 1 : -1, a: s.a, b: s.b, pts: [x], lay: ms, z: 1 }; B.seg.t = Math.round(now - layAt(B.seg)[0] - 40); B.seg.dur = nebDur(B.seg);
  },
  parry(st, now) { neb.longer(st, now, NEB.par); },
  soft: (st, now) => (softAt(st.boss.seg, now) || softAt(st.boss.seg, now - 350) ? NEB.soft : 1), // 画面からは 少し おくれて とどく
  at: (s, now) => { const o = nebAt(s, now); return { x: o.x, d: o.d }; },
};

// ───── 黒翼の将 ガルザード ─────
//   空（うつる → 槍）と 地上（斧・なぎはらい → ひと休み）を くりかえす。槍を はじき返す・技・急降下で とび上がって 当てる と、落ちて 目を 回す
const gar = {
  hp: (n) => GAR.hp[n - 1],
  first: (Z, y, now) => ({ w: 'gar', m: 'roar', t: now, x: r2((Z.x0 + Z.x1) / 2 + 3), y, d: -1, a: Z.x0 + 0.5, b: Z.x1 - 0.5, dur: GAR.roar }),
  think(st, now, up, r) {
    const B = st.boss, s = B.seg;
    if (st.over) return;
    if (B.late) gar.sky(st, now, r);
    if (now < s.t + s.dur - LEAD) return;
    const t = Math.max(now, s.t + s.dur), n = Math.max(1, Math.min(5, st.n)), at = garAt(s, t), in_ = (v, e = 2.4) => r2(Math.max(s.a + e, Math.min(s.b - e, v)));
    const go = (o) => { B.seg = { w: 'gar', t, x: r2(at.x), y: s.y, d: s.d, a: s.a, b: s.b, ...o }; B.seg.dur = Math.round(o.dur ?? garDur(B.seg)); st.out.b = true; };
    if (!B.late && B.hp <= B.max / 2) { B.late = true; B.way = Math.floor(r() * GAR.ways.length); B.hzAt = now + 1500; st.out.e.push(['Y', B.way]); }
    const W = B.late ? GAR.ways[B.way] : null, near = up.slice().sort((a, b) => Math.abs(a.x - at.x) - Math.abs(b.x - at.x))[0], one = () => pick(up, r), face = (x) => (x < at.x ? -1 : 1);
    const axe = (air, k = 0) => { const p = one(), to = in_(Math.max(at.x - 13, Math.min(at.x + 13, p.x + p.vx * 0.25))); go({ m: 'axe', to, d: face(to), ...(air ? { up: 1 } : null), ...(k ? { n: k } : null) }); };
    const mow = () => { const d = face(near.x), gap = Math.abs(near.x - at.x); go({ m: 'mow', ...(n < 3 ? { c: GAR.mow.few } : null), d, from: r2(at.x), x: in_(gap > 3.4 ? near.x - d * 3 : at.x, 1.6) }); };
    const rest = () => { go({ m: 'rest', dur: GAR.rest[B.late ? 1 : 0] * (W?.rest ?? 1) * (n > 3 ? 0.8 : 1) + (B.rest || 0), ...(B.rest ? { z: 1 } : null) }); B.rest = 0; B.plan = null; };
    if (!up.length) { if (garAir(s)) go({ m: 'hover', to: in_(at.x), dur: 1200 }); else go({ m: 'rest', dur: 1200 }); return; }
    if (s.m === 'roar' || s.m === 'rise' || (s.m === 'spear' && B.vol < GAR.volley[n - 1])) { if (s.m !== 'spear') B.vol = 0; const p = one(), side = p.x < s.a + 6 ? 1 : p.x > s.b - 6 ? -1 : r() < 0.5 ? -1 : 1, to = in_(p.x + side * (3.4 + r() * 1.4)); go({ m: 'hover', to, d: face(p.x) }); return; }
    if (s.m === 'hover') { const k = GAR.spears[n - 1] + (B.late ? 1 + (W.more || 0) : 0), l = up.slice().sort(() => r() - 0.5); B.vol = (B.vol || 0) + 1; const pts = Array.from({ length: Math.min(6, k) }, (_, i) => { const p = l[i % l.length]; return in_(p.x + p.vx * 0.2, 0.8); }); go({ m: 'spear', pts, d: face(pts[0]) }); return; }
    if (s.m === 'spear') { axe(true); B.plan = ['mow']; return; } // 落とされなくても、自分から おりて 来る
    if (s.m === 'rest') { go({ m: 'rise' }); return; }
    if (s.m === 'fall') B.plan = r() < 0.5 ? ['axe', 'mow'] : ['mow', 'axe'];
    if (s.m === 'axe' && W?.axe > 1 && !s.n) { axe(false, 1); return; }
    const m = B.plan?.shift(); if (m === 'axe') axe(false); else if (m === 'mow') mow(); else rest();
  },
  // 半分から: かたむき・急降下
  sky(st, now, r) {
    const B = st.boss, W = GAR.ways[B.way]; if (now < B.hzAt) return;
    B.hz = { k: r() < W.tilt ? 'tilt' : 'dive', d: r() < 0.5 ? -1 : 1, t: Math.round(now + SKY.warn + 250) };
    B.hzAt = B.hz.t + SKY[B.hz.k].on + (GAR.hz[0] + r() * GAR.hz[1]) * W.wait; st.out.b = true;
  },
  // 空に いる 時に 当たった: 落ちる
  drop(st, now, more = 0) {
    const B = st.boss, s = B.seg; if (!B.hp || !garAir(s) || now < s.t + 60 && s.m !== 'spear') return false;
    const o = garAt(s, now), n = Math.max(1, Math.min(5, st.n)); if (s.m === 'axe' && o.y > s.y - 1.2) return false;
    B.seg = { w: 'gar', m: 'fall', t: now + 120, x: r2(o.x), y0: r2(o.y), y: s.y, d: s.d, a: s.a, b: s.b, lay: Math.round(GAR.lay[B.late ? 1 : 0] * GAR.layN[n - 1] + more + (B.rest || 0)) }; B.seg.dur = garDur(B.seg); B.rest = 0; st.out.b = true;
    st.out.e.push(['D']); return true;
  },
  longer(st, now, ms) { // 足止めの 技
    const B = st.boss, s = B.seg; if (gar.drop(st, now, ms * 0.5)) return;
    if (s.m === 'fall' || s.m === 'rest') { B.seg = { ...s, ...(s.lay ? { lay: s.lay + ms } : null), dur: s.dur + ms, z: 1 }; st.out.b = true; } else B.rest = Math.min(GAR.most, (B.rest || 0) + ms);
  },
  hurt: (st, now) => gar.drop(st, now),
  // 絆技の 間: 地面で 目を 回して いる（空に いたら 落ちる）。竜の かたむき・急降下も お休み
  still(st, now, ms) {
    const B = st.boss, s = B.seg, o = garAt(s, now), x = r2(Math.max(s.a + 2.4, Math.min(s.b - 2.4, o.x))), up = o.y < s.y - 0.3;
    B.seg = { w: 'gar', m: 'fall', t: up ? now : Math.round(now - GAR.fall), x, y0: up ? r2(o.y) : s.y, y: s.y, d: s.d, a: s.a, b: s.b, lay: ms, z: 1 }; B.seg.dur = garDur(B.seg);
    B.hz = null; if (B.late) B.hzAt = Math.max(B.hzAt || 0, now + ms + 800);
  },
  parry(st, now) { if (!gar.drop(st, now, GAR.par)) st.boss.rest = Math.min(GAR.most, (st.boss.rest || 0) + GAR.par); },
  soft: () => 1,
  at: (s, now) => { const o = garAt(s, now); return { x: r2(o.x), d: o.d, y0: r2(o.y) }; },
};
export const BOSS_HIGH = { neb, gar };
