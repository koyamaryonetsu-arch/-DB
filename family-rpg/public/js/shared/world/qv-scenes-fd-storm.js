// おいかけっこの森 ★5「あらしの森」の 部屋 2つ（声の道案内・くずれる床）と 主「ライガとフウガ」（qv-scenes-fd.js が よぶ。形は qv-scenes-fd-night.js と 同じ）
//   ・grid（床の 板）は 1文字ずつの 文で 送る（gr。client/render/fd-dark.js の stormFloor が かく）: 0 ふつう・1 正しい 道（案内役の 画面だけ）・2 だれかが 通った 道・3 ひび・4 穴
//     → ほかの 人の 画面には 答えを 送らない
//   ・案内役が 切れたら ほかの 人へ。残りが 1人だけに なったら、その 人にも 道が 見える（取り残されない）
import { arrowTo } from './qv-scenes.js';
import { putAt, seatOf, fdRunOf } from './family-dungeon.js';
import { FD_RAI, FD_FU, FD_RAI_NAME, FD_FU_NAME } from '../data/fd-storm.js';
import { FD_ROOM } from '../maps/family-dungeon.js';
import { at, dist, here, able, bonk, mon, fail, inRoom } from './qv-scenes-fd-rooms.js';

const rnd = (k, n) => Math.floor(k.rng.next() * n), D4 = [[0, -1, 'up'], [-1, 0, 'left'], [1, 0, 'right'], [0, 1, 'down']];
const back = (g, k, s) => putAt(k.world, s, s.map, FD_ROOM[g.st.room], Math.max(0, seatOf(fdRunOf(k.world, s) || { ids: new Set() }, s)));
const near = (l, q) => l.slice().sort((a, b) => dist(a, q) - dist(b, q))[0];
// 板の わく: 人の いる 板（はしの 0.22マスは となりと みなして 見のがす）・板の まん中
const gridOf = (room) => { const R = FD_ROOM[room], [x, y, w, h] = R.grid; return { x: R.x + x, y: R.y + y, w, h }; };
export const cellOf = (G, s, m = 0.22) => { const a = (s.x - G.x) / 2, b = (s.y - G.y) / 2, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= G.w || j >= G.h) return -1; const e = m / 2; return a - i < e || a - i > 1 - e || b - j < e || b - j > 1 - e ? -1 : j * G.w + i; };
export const midOf = (G, c) => ({ x: G.x + (c % G.w) * 2 + 1, y: G.y + Math.floor(c / G.w) * 2 + 1.2 });
const nextTo = (G, c) => D4.map(([a, b]) => [c % G.w + a, Math.floor(c / G.w) + b]).filter(([i, j]) => i >= 0 && j >= 0 && i < G.w && j < G.h).map(([i, j]) => j * G.w + i);

// ───── 声の道案内 ─────  案内役 1人だけに 正しい 床が 見える。案内役が 向いた 方は、先頭の 人の 足もとに 矢印で 出る（声が なくても 伝わる）
export const MI = { limit: 85000, slips: 3 };
export const MICHI = {
  start(g, k) {
    const G = gridOf('michi'), way = [], n = here(g).length;
    let i = rnd(k, G.w);
    for (let j = G.h - 1; j >= 0; j--) { // 下から 上へ。段ごとに 横へ 0〜3まい
      way.push(j * G.w + i);
      if (!j || (j === G.h - 1)) continue;
      let to = rnd(k, G.w); if (Math.abs(to - i) > 3) to = i + Math.sign(to - i) * 3;
      while (i !== to) { i += Math.sign(to - i); way.push(j * G.w + i); }
    }
    g.st.mi = { way, on: [], hole: [], slip: 0, out: {}, left: MI.limit, who: null, solo: n < 2, safe: {} };
    if (n > 1) this.guide(g, k, here(g)[rnd(k, n)]);
    k.sfx('bell');
  },
  guide(g, k, s) { const o = g.st.mi, q = at('michi', FD_ROOM.michi.tower); o.who = s.id; k.world.placeSession(s, s.map, q.x, q.y, 'left', true); k.sfx('confirm'); k.say(`案内役は、${s.char.name}！`, 2400); },
  lead(g) { const o = g.st.mi; return able(g).filter((s) => s.id !== o.who && !o.out[s.id]).sort((a, b) => a.y - b.y)[0]; },
  tick(g, dt, k) {
    const o = g.st.mi, G = gridOf('michi'), all = here(g), walk = all.filter((s) => s.id !== o.who);
    for (const id of Object.keys(o.safe)) if ((o.safe[id] -= dt) <= 0) delete o.safe[id];
    // 案内役が 切れた → まだ 渡って いない 人へ。1人だけ 残ったら、その 人にも 道が 見える
    if (o.who && !all.some((s) => s.id === o.who)) { const l = all.filter((s) => !o.out[s.id]); o.who = null; if (l.length > 1) this.guide(g, k, l[l.length - 1]); else if (l.length) { o.solo = true; k.say('道が見えるようになった！', 2400); } }
    if (o.who && !walk.length) { const s = all.find((q) => q.id === o.who); o.who = null; o.solo = true; if (s) back(g, k, s); k.say('道が見えるようになった！', 2400); }
    if (all.length && all.every((s) => o.out[s.id] || s.id === o.who)) return Math.max(0.4, 1 - 0.1 * o.slip);
    // 矢印: 案内役が 動いた・向きを かえた 時に 出る。先頭の 人が 1まい 進むと 消える
    { const h = all.find((s) => s.id === o.who), sig = h ? `${h.dir}${Math.round(h.x * 5)}_${Math.round(h.y * 5)}` : ''; if (sig !== o.sig) { if (o.sig) o.ar = 1800; o.sig = sig; } else o.ar = Math.max(0, (o.ar || 0) - dt); }
    o.left -= dt;
    if (o.left <= 0) { o.left = MI.limit; fail(g, k, '時間切れだ！'); if (g.st.ph !== 'play') return; }
    for (const s of able(g)) {
      if (s.id === o.who || o.out[s.id]) continue;
      if (s.y < G.y - 0.1) { o.out[s.id] = 1; k.sfx('item'); k.pop(s.x, s.y - 1.9, '渡った！', 1000); continue; }
      const c = cellOf(G, s); if (c < 0 || o.safe[s.id]) continue;
      if (o.way.includes(c)) { if (!o.on.includes(c)) { o.on.push(c); o.ar = 0; k.sfx('click'); } continue; }
      if (!o.hole.includes(c)) o.hole.push(c);
      o.slip++; o.safe[s.id] = 1500; k.sfx('smash'); k.pop(s.x, s.y - 1.9, '落ちた！', 1200); bonk(g, k, s, 900, 0.05); back(g, k, s);
      if (o.slip % MI.slips === 0) { fail(g, k, `${MI.slips}回落ちた！`); if (g.st.ph !== 'play') return; }
    }
  },
  hud(g, k, s) {
    const o = g.st.mi, me = s && s.id === o.who, b = { g: o.left / MI.limit, c: o.left < 15000 ? '#ff5a4a' : '#ffd86a', n: `落下 ${o.slip % MI.slips}/${MI.slips}` };
    if (me) return { ...b, s: '光る道を伝えろ！　向くと矢印が出る' };
    if (s && o.out[s.id]) return { ...b, s: '渡った！　みんなを待とう' };
    if (o.solo) return { ...b, s: '光る床だけを踏んで進め！' };
    const h = here(g).find((q) => q.id === o.who); return { ...b, s: `${h ? h.char.name : '案内役'}の声を聞いて進め！` };
  },
  objs(g) { // 案内役の 矢印（全員に 見える）
    const o = g.st.mi, h = here(g).find((s) => s.id === o.who), q = h && this.lead(g), d = h && D4.find((v) => v[2] === h.dir), G = at('michi', [7, 0.95]);
    return [{ id: 'gate', s: 'fd_dk_gate_0', x: G.x, y: G.y, k: 1.05 }, ...(q && d && o.ar > 0 ? [{ id: `ar${h.dir}`, s: `fd_l_sar_${h.dir}`, x: q.x + d[0] * 1.35, y: q.y + d[1] * 1.35 - 0.1 }] : []), ...(h ? [{ id: 'lamp', s: 'fd_n_light', x: h.x, y: h.y, z: 0.75, on: h.id, ox: 0.62, oy: 0.02, k: 0.8 }] : [])];
  },
  grid(g, s) { const o = g.st.mi, G = gridOf('michi'), see = o.solo || (s && s.id === o.who); return [G.x, G.y, G.w, Array.from({ length: G.w * G.h }, (_, c) => (o.hole.includes(c) ? 4 : o.on.includes(c) ? 2 : see && o.way.includes(c) ? 1 : 0)).join('')]; },
  // 案内役の カメラは 先頭の 人を 見る
  look(g, s) { const o = g.st.mi, q = s && s.id === o.who && this.lead(g); return q ? { x: q.x, y: q.y - 1.5, abs: 1 } : null; },
  dark: () => ({ a: 0.42, me: 3.4, ot: 2.6, l: [] }),
};

// ───── くずれる床 ─────  踏んだ 床は すぐ 消える。鬼火を さわるか、行き止まりへ 追いつめる
export const KZ = { crack: 900, limit: 60000, speed: 5, see: 5.5, touch: 1.05 };
const PREY = (n) => (n > 2 ? 4 : 3);
export const KUZURE = {
  start(g, k) { g.st.kz = { no: 0, all: PREY(here(g).length), left: KZ.limit, safe: {}, wait: 0 }; this.lay(g, k); k.sfx('bell'); },
  lay(g, k) { const o = g.st.kz, G = gridOf('kuzure'), c = (1 + rnd(k, G.h - 3)) * G.w + 1 + rnd(k, G.w - 2); Object.assign(o, { f: Array.from({ length: G.w * G.h }, () => 0), q: { id: `q${o.no}`, ...midOf(G, c), c, to: null, d: 'left', face: '' }, wait: 1300, look: 0 }); },
  tick(g, dt, k) {
    const o = g.st.kz, G = gridOf('kuzure'), ps = able(g), q = o.q;
    for (const id of Object.keys(o.safe)) if ((o.safe[id] -= dt) <= 0) delete o.safe[id];
    if (o.wait > 0) { o.wait -= dt; if (o.next && o.wait <= 0) { o.next = false; this.lay(g, k); } return; }
    o.left -= dt;
    if (o.left <= 0) { o.left = KZ.limit; fail(g, k, '時間切れだ！'); if (g.st.ph !== 'play') return; this.lay(g, k); return; }
    // 床: 0 ふつう → 踏む → ひび（のこり ms）→ -1 穴
    o.f.forEach((v, c) => { if (v > 0 && (o.f[c] = v - dt) <= 0) { o.f[c] = -1; k.sfx('step'); } });
    for (const s of ps) {
      const c = cellOf(G, s, 0.1); if (c < 0) continue;
      if (!o.f[c]) o.f[c] = KZ.crack;
      else if (o.f[c] < 0 && !o.safe[s.id] && cellOf(G, s, 0.5) >= 0) { o.safe[s.id] = 1500; o.fell = (o.fell || 0) + 1; k.sfx('smash'); k.pop(s.x, s.y - 1.9, '落ちた！', 1200); bonk(g, k, s, 1300, 0.05); back(g, k, s); }
    }
    const got = (text) => { o.no++; k.sfx('dual'); k.pop(q.x, q.y - 1.6, text, 1300); q.got = true; if (o.no >= o.all) return true; o.wait = 1600; o.next = true; o.left = Math.max(o.left, KZ.limit * 0.75); return false; };
    if (ps.some((s) => dist(s, q) < KZ.touch)) return got('つかまえた！') ? Math.max(0.4, 1 - 0.05 * (o.fell || 0)) : undefined;
    // 鬼火: 残って いる 床だけを わたって にげる
    const ok = (c) => o.f[c] === 0 || o.f[c] > 450, ex = nextTo(G, q.c).filter(ok);
    if (!q.to) {
      if (!ex.length) return got('行き止まり！') ? Math.max(0.4, 1 - 0.05 * (o.fell || 0)) : undefined;
      const h = near(ps, q), gone = o.f[q.c] !== 0;
      if ((h && dist(h, q) < KZ.see) || gone) {
        const sc = (c, n) => { const m = midOf(G, c), d = Math.min(9, ...ps.map((s) => dist(s, m))), l = nextTo(G, c).filter((e) => ok(e) && e !== q.c); return d + Math.min(2, l.length) * 0.7 + (n && l.length ? 0.5 * Math.max(...l.map((e) => sc(e, n - 1))) : 0); };
        const stay = gone ? -99 : sc(q.c, 1), l = ex.map((c) => [c, sc(c, 1) + k.rng.next() * 0.4]).sort((a, b) => b[1] - a[1])[0];
        if (l[1] > stay || gone) q.to = l[0];
        q.face = 'panic';
      } else q.face = '';
    }
    if (q.to !== null && q.to !== undefined) { const m = midOf(G, q.to), d = dist(m, q) || 1, v = KZ.speed * dt / 1000; if (Math.abs(m.x - q.x) > 0.1) q.d = m.x > q.x ? 'right' : 'left'; if (d <= v) { q.x = m.x; q.y = m.y; q.c = q.to; q.to = null; } else { q.x += (m.x - q.x) / d * v; q.y += (m.y - q.y) / d * v; } }
    // もう だれも とどかない: 床が もどる（時間は そのまま）
    if ((o.look -= dt) <= 0) {
      o.look = 700; const seen = new Set(), l = []; o.f.forEach((v, c) => { const i = c % G.w, j = Math.floor(c / G.w); if (v >= 0 && (!i || !j || i === G.w - 1 || j === G.h - 1)) { seen.add(c); l.push(c); } });
      for (const s of ps) { const c = cellOf(G, s, 0); if (c >= 0 && o.f[c] >= 0 && !seen.has(c)) { seen.add(c); l.push(c); } }
      while (l.length) for (const e of nextTo(G, l.pop())) if (o.f[e] >= 0 && !seen.has(e)) { seen.add(e); l.push(e); }
      if (!seen.has(q.c)) { k.say('もう届かない…　床がもどった！', 2400); k.sfx('miss'); this.lay(g, k); }
    }
  },
  hud(g, k, s) { const o = g.st.kz; return { g: o.left / KZ.limit, c: o.left < 12000 ? '#ff5a4a' : '#ffd86a', n: `あと${Math.max(0, o.all - o.no)}ひき`, s: s && g.st.diz?.[s.id] > 0 ? '落ちた…' : o.q.got ? 'つかまえた！' : '踏んだ床は消える。追い詰めろ！' }; },
  objs(g) { const o = g.st.kz, q = o.q, G = at('kuzure', [8.5, 0.95]); return [{ id: 'gate', s: `fd_dk_gate_${o.no >= o.all ? 0 : 1}`, x: G.x, y: G.y, k: 1.05 }, ...(q.got ? [] : [{ id: q.id, s: q.face ? 'fd_n_firep' : 'fd_n_fire', x: q.x, y: q.y, z: 0.35, k: 1.15 }])]; },
  grid(g) { const G = gridOf('kuzure'); return [G.x, G.y, G.w, g.st.kz.f.map((v) => (v < 0 ? 4 : v > 0 ? 3 : 0)).join('')]; },
  look: () => { const G = gridOf('kuzure'); return { x: G.x + G.w, y: G.y + G.h, w: 1 }; },
  dark: () => ({ a: 0.34, me: 4, ot: 3, l: [] }),
};

// ───── 主「ライガとフウガ」─────  2ひきは はなれて 走る。1ぴき つかまえたら、12秒以内に もう 1ぴきも
export const FT = { hold: 12000, solo: 24000, run: 6.45, more4: 0.35, tired: 90000, dash: 4800, more: 1800, rest: 900, far: 4.4, late: 3500, leap: 420, fly: 11, after: 1900, cool: 5300, see: 8, touch: 1.15 };
const NEED = (n) => (n >= 4 ? 2 : 1);
export const FUTA = {
  open(g) { const q = at('futa', FD_ROOM.futa.foe), w = (id, sp, dx) => ({ id, sp, x: q.x + dx, y: q.y, d: dx < 0 ? 'left' : 'right', a: dx < 0 ? 3.14 : 0, ph: 'walk', t: dx < 0 ? 600 : 1500, held: false, by: {}, think: 0 }); g.st.ku = { t: 0, left: 0, l: [w('rai', FD_RAI, -4), w('fuu', FD_FU, 4)] }; },
  tick(g, dt, k) {
    const o = g.st.ku, ps = able(g), all = here(g), free = inRoom(k, FD_ROOM.futa), open = (x, y) => free(Math.floor(x - 0.4), Math.floor(y)) && free(Math.floor(x + 0.4), Math.floor(y)) && free(Math.floor(x), Math.floor(y - 0.35)), one = o.l.find((w) => w.held);
    if (one) {
      o.left -= dt; const sec = Math.ceil(o.left / 1000); if (sec !== o.sec && sec < 6 && sec > 0) k.sfx('click'); o.sec = sec;
      if (o.left <= 0) { one.held = false; one.by = {}; one.ph = 'run'; one.t = FT.dash; k.sfx('horn'); const nm = one.sp === FD_RAI ? FD_RAI_NAME : FD_FU_NAME; k.pop(one.x, one.y - 2.6, 'ガウッ！', 1200); fail(g, k, `間に合わない！　${nm}がにげた！`); if (g.st.ph !== 'chase') return; }
    }
    for (const w of o.l) {
      if (w.held) continue;
      const mate = o.l.find((q) => q !== w), rest = w.ph === 'rest', h = near(ps, w), seen = h && dist(h, w) < FT.see;
      // さわる
      w.cool = Math.max(0, (w.cool || 0) - dt);
      if (w.ph !== 'leap' && !w.cool && !Object.keys(w.by).length && h && dist(h, w) < FT.touch + 0.75) { w.ph = 'leap'; w.t = FT.leap; w.cool = FT.cool; w.think = 0; k.sfx('jump'); k.pop(w.x, w.y - 2.3, 'とびのいた！', 700); } // さわられる 前に 1回だけ 大きく とびのく（つぎまで 5.3秒）
      if (w.ph !== 'leap') for (const s of ps) if (dist(s, w) < FT.touch && !w.by[s.id]) { w.by[s.id] = 1; if (Object.keys(w.by).length < NEED(all.length)) { k.sfx('bat'); k.pop(w.x, w.y - 2.3, 'あと1人！', 800); w.t = Math.max(w.t, 500); } }
      for (const id of Object.keys(w.by)) { const s = ps.find((q) => q.id === id); if (!s || dist(s, w) > 1.9) delete w.by[id]; }
      if (Object.keys(w.by).length >= Math.min(NEED(all.length), Math.max(1, ps.length))) {
        w.held = true; w.by = {}; k.sfx('hit'); k.sfx('shake:240');
        if (mate.held) { k.sfx('dual'); return true; }
        o.left = all.length < 2 ? FT.solo : FT.hold; o.sec = 0; k.pop(w.x, w.y - 2.5, 'つかまえた！', 1200); k.say(`${Math.round(o.left / 1000)}秒以内に、もう1ぴきも！`, 2400); continue;
      }
      // 走る → 息を つく（ここが ねらい目）→ 走る
      w.t -= dt;
      if (w.ph === 'walk') { if (seen) { w.ph = 'run'; w.t = FT.dash; k.sfx('warn'); } } else if (w.t <= 0) { if (w.ph === 'leap') { w.ph = 'run'; w.t = FT.after + k.rng.next() * 1500; } else if (rest) { w.ph = seen ? 'run' : 'walk'; w.t = FT.dash + k.rng.next() * FT.more; } else if (!h || dist(h, w) > FT.far || w.t < -FT.late) { w.ph = 'rest'; w.t = FT.rest; } } // 近くに 人が いる 間は 休まない（長くても late まで）
      if (w.ph === 'rest') continue;
      if ((w.think -= dt) <= 0) {
        w.think = 140; let bs = -99;
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a); if (!open(w.x + cx * 0.5, w.y + cy * 0.5)) continue;
          let far = 0.5; while (far < 3 && open(w.x + cx * (far + 0.5), w.y + cy * (far + 0.5))) far += 0.5;
          const e = { x: w.x + cx * Math.min(far, 2), y: w.y + cy * Math.min(far, 2) }, ds = ps.map((s) => dist(s, e)).sort((m, n) => m - n), sc = Math.min(8, ds[0] ?? 8) + 0.2 * Math.min(6, ds[1] ?? 6) + (mate.held ? -0.3 * Math.max(0, dist(mate, e) - 3) : 0.18 * Math.min(12, dist(mate, e))) + far * 0.5 + Math.cos(a - w.a) * 0.4;
          if (sc > bs) { bs = sc; w.a = a; }
        }
      }
      const v = (w.ph === 'walk' ? 1.6 : w.ph === 'leap' ? FT.fly : (FT.run + (here(g).length > 3 ? FT.more4 : here(g).length > 2 ? 0.1 : 0)) * (g.st.t > FT.tired ? 0.8 : 1)) * (Object.keys(w.by).length ? 0.35 : 1) * dt / 1000, nx = w.x + Math.cos(w.a) * v, ny = w.y + Math.sin(w.a) * v;
      if (open(nx, w.y)) w.x = nx; else w.think = 0; if (open(w.x, ny)) w.y = ny; else w.think = 0;
      if (Math.abs(Math.cos(w.a)) > 0.2) w.d = Math.cos(w.a) > 0 ? 'right' : 'left';
    }
  },
  hud(g, k, s) {
    const o = g.st.ku, one = o.l.find((w) => w.held), t = `${FD_RAI_NAME}と${FD_FU_NAME}`, to = one && o.l.find((w) => !w.held), q = s && near(o.l.filter((w) => !w.held), s);
    if (to) return { t, n: `${Math.max(0, Math.ceil(o.left / 1000))}秒`, g: o.left / (here(g).length < 2 ? FT.solo : FT.hold), c: o.left < 5000 ? '#ff5a4a' : '#ffd86a', s: `${s ? `${arrowTo(s, to)}　` : ''}${to.sp === FD_RAI ? FD_RAI_NAME : FD_FU_NAME}もつかまえろ！` };
    return { t, n: '○○', s: `${q && dist(q, s) > 7 ? `${arrowTo(s, q)}　` : ''}二手に分かれて、両方つかまえろ！` };
  },
  objs: (g) => g.st.ku.l.map((w) => mon(w, w.sp, g.st.ph === 'fight' || w.held ? 'dizzy' : w.ph === 'rest' ? 'tired' : w.ph === 'run' || w.ph === 'leap' ? 'run' : '', 1.1)),
  dark(g) { return { a: 0.55, me: 3.6, ot: 2.8, l: g.st.ku.l.map((w) => [w.x, w.y, w.held ? 3 : 2, 0.8, w.id]) }; },
};
