// おいかけっこの森 ★4「夜の遊園地」の 部屋 2つ（ちょうちんの夜道・止まれ！）と 主「クロマク」（qv-scenes-fd.js が よぶ。形は qv-scenes-fd-rooms.js と 同じ）
//   ・失敗（鬼に つかまる・時間切れ・主に おそわれる）で 家族の ハートが 1つ へる（fail）。なくなると 広間へ（qv-scenes-fd.js の over）
//   ・暗い 所（dark … 画面が 黒く ぬる 形。client/render/fd-dark.js）で 見えない 物は、画面へ 送らない（objs で けずる）
//   ・明かりを 持つ 人・ねらわれた 人が 切れたら、すぐ ほかの 人へ うつる。1人に なっても 続けられる
import { arrowTo } from './qv-scenes.js';
import { ownerGone } from './owner-state.js';
import { putAt, seatOf, fdRunOf } from './family-dungeon.js';
import { FD_ROOMS } from '../data/family-dungeon.js';
import { FD_KURO, FD_KURO_NAME, FD_YORU } from '../data/fd-night.js';
import { FD_ROOM } from '../maps/family-dungeon.js';
import { at, dist, here, able, awake, backSafe, bonk, mon, fail, wayStep, inRoom } from './qv-scenes-fd-rooms.js';

const rnd = (k, n) => Math.floor(k.rng.next() * n);
const near = (l, q) => l.slice().sort((a, b) => dist(a, q) - dist(b, q))[0];
const back = (g, k, s) => putAt(k.world, s, s.map, FD_ROOM[g.st.room], Math.max(0, seatOf(fdRunOf(k.world, s) || { ids: new Set() }, s))); // 入口へ もどす
// (w) へ まっすぐ v だけ すすむ（かべは すべる）
const go = (m, w, v, free) => { const q = dist(m, w) || 1, f = Math.min(1, v / q), nx = m.x + (w.x - m.x) * f, ny = m.y + (w.y - m.y) * f; if (free(Math.floor(nx), Math.floor(m.y))) m.x = nx; if (free(Math.floor(m.x), Math.floor(ny))) m.y = ny; if (Math.abs(w.x - m.x) > 0.1) m.d = w.x > m.x ? 'right' : 'left'; };

// ───── ちょうちんの夜道 ─────  明かりは 1つ（さわると 渡せる）。鍵は 明かりの 中の 物だけ 拾える。鬼は 明かりに 気づいて 追って くる
export const LAMP = 4.6;
const YO = { walk: 2.5, run: 4.3, see: 5, hear: 2.2, wind: 750, chase: 6500, laugh: 1800, tired: 100000, hold: 5000, quiet: 11500, calm: 8000 }; // hold … 始めは 動かない・quiet … 始めは 気づかない・calm … つかまえた 後、入口から はなれて いる 間
const YK = [[2, 2], [21, 2], [8, 1.8], [15, 1.8], [2, 7], [21, 7], [2, 12], [21, 12], [8, 7], [15, 7], [8, 12], [15, 12], [2, 17], [21, 17], [5, 6.8], [18, 6.8], [5, 12], [18, 12]];
const YW = [2, 8, 15, 21].flatMap((x) => [2, 7, 12, 17].map((y) => [x, y]));
const lampOf = (g) => { const y = g.st.yo, h = here(g).find((s) => s.id === y.who); return h || { x: y.x, y: y.y }; };
const lit = (g, q, r = LAMP) => dist(q, lampOf(g)) < r;
const gateAt = () => at('yoru', FD_ROOM.yoru.gate);
export const YORU = {
  start(g, k) {
    const n = Math.max(1, here(g).length), l = YK.map((p) => at('yoru', p)), s0 = at('yoru', FD_ROOM.yoru.start), keys = [], side = rnd(k, 2), h = here(g)[rnd(k, n)] || g.people[0];
    while (keys.length < n + 5) { const q = l.map((p) => [p, Math.min(9, dist(p, s0), ...keys.map((o) => dist(p, o))) + k.rng.next() * 3]).sort((a, b) => b[1] - a[1])[0][0]; l.splice(l.indexOf(q), 1); keys.push({ id: `k${keys.length}`, ...q, got: false }); }
    g.st.yo = { who: h?.id, x: s0.x, y: s0.y, cool: 1500, apart: {}, k: keys, hit: 0, out: {}, first: 0, safe: {}, l: Array.from({ length: n > 3 ? 2 : 1 }, (_, i) => ({ id: `o${i}`, ...at('yoru', (side + i) % 2 ? [21, 2] : [2, 2]), d: (side + i) % 2 ? 'left' : 'right', st: 'walk', t: 0, hold: YO.hold, calm: YO.quiet - YO.hold })), quiet: YO.quiet }; // 鬼は 左右の おくから
    k.sfx('bell');
  },
  tick(g, dt, k) {
    const st = g.st, o = st.yo, G = gateAt(), ps = able(g).filter((s) => !o.out[s.id]), all = here(g).filter((s) => !o.out[s.id]);
    for (const id of Object.keys(o.safe)) if ((o.safe[id] -= dt) <= 0) delete o.safe[id];
    backSafe(g, k, o);
    // 明かりの 人（切れた・外へ 出た 時は、いちばん 近い 人へ）
    let h = all.find((s) => s.id === o.who);
    if (!h && all.length) { h = near(all, o); o.who = h.id; o.cool = 1200; o.apart = {}; k.sfx('item'); k.say(`明かりは、${h.char.name}が持った！`, 2000); }
    if (h) { o.x = h.x; o.y = h.y; }
    o.cool -= dt; o.quiet = Math.max(0, (o.quiet || 0) - dt);
    for (const p of ps) if (h && p !== h) { const d = dist(p, h); if (d > 1.5) o.apart[p.id] = 1; else if (d < 0.95 && o.apart[p.id] && o.cool <= 0) { o.who = p.id; o.apart = {}; o.cool = 1200; k.sfx('item'); k.pop(p.x, p.y - 1.9, '明かりを受け取った！', 1100); break; } }
    // 鍵（人が へったら、のこりも へらす）
    let left = o.k.filter((q) => !q.got); const most = Math.max(1, all.length) + 5;
    if (left.length > most) { left[0].got = true; left = left.slice(1); }
    for (const q of left) if (lit(g, q) && ps.some((s) => dist(s, q) < 0.95)) { q.got = true; k.sfx('key'); k.pop(q.x, q.y - 1.2, '鍵を取った！', 900); }
    if (!o.open && o.k.every((q) => q.got)) { o.open = true; k.sfx('door'); k.say('出口が開いた！　走れ！', 2600); }
    if (o.open) {
      for (const s of ps) if (dist(s, G) < 1.9) { o.out[s.id] = 1; k.sfx('confirm'); }
      const inn = here(g).filter((s) => !o.out[s.id]), some = here(g).some((s) => o.out[s.id]);
      o.first = some ? o.first + dt : 0;
      if (some && (!inn.length || o.first > 15000)) return Math.max(0.4, 1 - 0.2 * o.hit);
    }
    // 鬼: 見回る → 気づく → 追う（明かりを 渡されると、少しの 間 見うしなう）
    const free = inRoom(k, FD_ROOM.yoru), up = awake(g, k), foes = o.quiet > 0 ? [] : ps.filter((s) => !o.safe[s.id] && up.includes(s)), slow = st.t > YO.tired ? 0.7 : 1;
    for (const m of o.l) {
      if (m.hold > 0) { m.hold -= dt; continue; }
      m.t -= dt; m.calm = Math.max(0, (m.calm || 0) - dt);
      if (m.st === 'laugh' || m.st === 'lost') { if (m.t <= 0) { m.st = 'walk'; m.way = m.to = null; } continue; }
      if (m.st === 'walk' && m.t <= 0) {
        const see = near(foes.filter((s) => dist(s, m) < (s === h ? YO.see : YO.hear)), m);
        if (see) { m.st = 'see'; m.t = YO.wind; m.who = see.id; m.was = see === h; m.d = see.x > m.x ? 'right' : 'left'; k.sfx('warn'); k.pop(m.x, m.y - 2.6, '！', 800); continue; }
        if (!m.to || dist(m, m.to) < 0.7) { const s0 = at('yoru', FD_ROOM.yoru.start), l = YW.map((p) => at('yoru', p)).filter((p) => dist(p, m) > 3 && (!m.calm || dist(p, s0) > 9)); m.to = !m.calm && k.rng.next() < 0.5 && h ? near(l, h) : l[rnd(k, l.length)]; m.way = null; }
      }
      if (m.st === 'see') { if (m.t <= 0) { m.st = 'run'; m.t = YO.chase; m.way = null; } continue; }
      let to = m.to, v = YO.walk;
      if (m.st === 'run') {
        to = foes.find((s) => s.id === m.who); v = YO.run;
        if (!to || m.t <= 0 || (m.was && to !== h)) { m.st = 'lost'; m.t = to ? 1300 : 700; m.who = null; if (to) k.pop(m.x, m.y - 2.6, '？', 900); continue; }
      }
      const d = dist(to, m);
      if (!m.way || dist(m, m.way) < 0.12 || (m.think = (m.think || 0) - dt) <= 0) { m.think = 500; m.way = d < 1.3 ? to : wayStep(k, m, to, FD_ROOM.yoru); }
      go(m, d < 1.3 ? to : m.way, v * slow * dt / 1000, free);
      const got = near(foes, m);
      if (got && dist(got, m) < 0.85) { o.hit++; m.st = 'laugh'; m.t = YO.laugh; for (const q of o.l) { q.calm = YO.laugh + YO.calm; if (q.st === 'walk') q.to = q.way = null; } o.safe[got.id] = 5000; const n = got.char.name; if (got === h && all.length > 1) { h = near(all.filter((s) => s !== got), got); o.who = h.id; o.apart = {}; o.cool = 1200; } bonk(g, k, got, 1200); back(g, k, got); if (got === h) { o.x = got.x; o.y = got.y; } fail(g, k, `${n}がつかまった！`); if (st.ph !== 'play') return; }
    }
  },
  hud(g, k, s) {
    const o = g.st.yo, left = o.k.filter((q) => !q.got), G = gateAt(), me = s && o.who === s.id, n = `鍵あと${left.length}本`;
    if (s && g.st.diz?.[s.id] > 0) return { n, s: '入口にもどされた…' };
    if (s && o.l.some((m) => (m.st === 'run' || m.st === 'see') && m.who === s.id)) return { n, s: me && here(g).length > 1 ? '鬼が来る！　仲間に明かりを渡せ！' : '鬼が来る！　逃げろ！' };
    if (o.open) return { n: '出口が開いた！', s: s && o.out[s.id] ? 'みんなを待とう' : `${s ? arrowTo(s, G) : ''}　出口へ走れ！` };
    const q = s && near(left, s);
    if (q && !lit(g, q) && dist(q, s) < 1.7) return { n, s: '近くに鍵がある。明かりを呼べ！' };
    return { n, s: `${q ? `${arrowTo(s, q)}　` : ''}${FD_ROOMS.yoru.s}` };
  },
  objs(g, s) {
    const o = g.st.yo, G = gateAt(), h = lampOf(g);
    return [{ id: 'gate', s: `fd_dk_gate_${o.open ? 0 : 1}`, x: G.x, y: G.y - 0.35, k: 1.1 },
      ...o.k.filter((q) => !q.got && lit(g, q, LAMP + 0.3)).map((q) => ({ id: q.id, s: 'fd_key', x: q.x, y: q.y })),
      { id: 'lamp', s: 'fd_n_light', x: h.x, y: h.y, z: 0.75, ...(h.id ? { on: h.id, ox: 0.62, oy: 0.02 } : {}), k: 0.8 },
      ...o.l.flatMap((m) => (lit(g, m, LAMP + 0.6) ? [mon(m, FD_YORU, m.st === 'run' || m.st === 'laugh' ? 'run' : '', 1.15)] : []))];
  },
  // 暗さ: [自分, ほかの人] の まわり・明かり l [x, y, 広さ, 高さ, だれの 所か]・暗がりの 赤い 目 e [x, y, 追って いるか, id]
  dark(g, s) {
    const o = g.st.yo, h = lampOf(g), G = gateAt();
    return { a: 0.94, me: 1.5, ot: 0.9, l: [[h.x, h.y, LAMP, 0.5, h.id || 0], ...(o.open ? [[G.x, G.y, 2.6, 0.8, 0]] : [])], e: s ? o.l.filter((m) => !lit(g, m, LAMP + 0.6) && dist(m, s) < 9).map((m) => [m.x, m.y, m.st === 'run' || m.st === 'see' ? 1 : 0, m.id]) : [] };
  },
};

// ───── 止まれ！ ─────  像が むこうを 向いて いる 間だけ、荷車を 押す
const TM = { limit: 80000, turn: 650, grace: 450, move: 0.18, speed: 0.8 };
export const TOMARE = {
  start(g, k) { const c = at('tomare', FD_ROOM.tomare.cart); g.st.tm = { x: c.x, y: c.y, ph: 'b', t: 3200, left: TM.limit, seen: 0, pos: {}, safe: {}, c: 0 }; k.sfx('bell'); },
  tick(g, dt, k) {
    const o = g.st.tm, R = FD_ROOM.tomare, ps = able(g), n = Math.max(1, here(g).length), S = at('tomare', R.statue);
    if (o.done > 0) { o.done -= dt; return o.done <= 0 ? Math.max(0.4, 1 - 0.1 * o.seen) : undefined; }
    for (const id of Object.keys(o.safe)) if ((o.safe[id] -= dt) <= 0) delete o.safe[id];
    o.t -= dt; o.left -= dt;
    if (o.left <= 0) { o.left = TM.limit; fail(g, k, '時間切れだ！'); if (g.st.ph !== 'play') return; }
    if (o.ph === 'b') {
      const by = ps.filter((s) => Math.abs(s.x - o.x) < 2.2 && s.y - o.y > 0.1 && s.y - o.y < 2.1), wall = here(g).some((s) => !ownerGone(k.world, s) && Math.abs(s.x - o.x) < 1.8 && o.y - s.y > 0.3 && o.y - s.y < 1.9); // 切れた・画面を 閉じた 人は じゃまに ならない
    for (const s of g.people) if (ownerGone(k.world, s)) (o.off ||= {})[s.id] = 1; else if (o.off?.[s.id]) { delete o.off[s.id]; if (this.block(g).some(([x, y]) => Math.floor(s.x) === x && Math.floor(s.y) === y)) back(g, k, s); } // もどったら 荷車の 中だった 人は 入口へ
      o.c = by.length; o.wall = wall && by.length > 0;
      if (by.length && !wall) { o.y -= TM.speed * (0.25 + 0.75 * by.length / n) * dt / 1000; o.roll = (o.roll || 0) + dt; if (o.roll > 700) { o.roll = 0; k.sfx('steps'); } }
      if (o.y <= R.y + R.goal) { o.done = 1900; k.sfx('smash'); k.sfx('shake:420'); k.pop(S.x, S.y - 3, 'グオオ…！', 1500); k.say('像をこわした！', 2000); return; }
      if (o.t <= 0) { o.ph = 't'; o.t = TM.turn; k.sfx('door'); }
    } else if (o.ph === 't') { if (o.t <= 0) { o.ph = 'w'; o.t = 1500 + k.rng.next() * 1300; o.g = TM.grace; o.pos = {}; k.sfx('warn'); } } else {
      o.g -= dt;
      if (o.g <= 0) for (const s of ps) {
        if (o.safe[s.id] || s.y > R.y + R.h - 3.6) { delete o.pos[s.id]; continue; } // 入口の 線の 手前は 見えない
        const p = (o.pos[s.id] ||= { x: s.x, y: s.y });
        if (dist(p, s) > TM.move) { o.seen++; o.safe[s.id] = 1500; delete o.pos[s.id]; k.sfx('miss'); k.pop(s.x, s.y - 1.9, '見られた！', 1300); bonk(g, k, s, 900, 0.05); back(g, k, s); }
      }
      if (o.t <= 0) { o.ph = 'b'; o.t = 1900 + k.rng.next() * 2600; }
    }
  },
  hud(g, k, s) {
    const o = g.st.tm, b = { g: o.left / TM.limit, c: o.left < 15000 ? '#ff5a4a' : '#ffd86a', n: `あと${Math.ceil(Math.max(0, o.y - FD_ROOM.tomare.y - FD_ROOM.tomare.goal))}歩` };
    if (o.done > 0) return { n: '', s: '先へ進め！' };
    if (o.ph === 'w') return { ...b, s: '見ている！　動くな！' };
    if (o.ph === 't') return { ...b, s: '振り返る！　止まれ！' };
    if (o.wall) return { ...b, s: '荷車の前から、どけ！' };
    const c = { x: o.x, y: o.y + 1 }; return { ...b, s: s && dist(s, c) > 2.4 ? `${arrowTo(s, c)}　荷車の後ろへ！` : '今だ！　みんなで押せ！' };
  },
  objs(g, s) {
    const o = g.st.tm, S = at('tomare', FD_ROOM.tomare.statue), G = at('tomare', [7.5, 0.95]), d = o.done > 0;
    return [{ id: 'gate', s: `fd_dk_gate_${d ? 0 : 1}`, x: G.x, y: G.y, k: 1.05 }, { id: 'st', s: d ? 'fd_n_rock_3' : `fd_n_st_${o.ph}`, x: S.x + (d && o.done > 1200 ? Math.sin(o.done / 25) * 0.1 : 0), y: S.y, k: d ? 0.8 : 1.15 }, { id: 'cart', s: 'fd_n_cart', x: o.x, y: o.y, k: 1.05 },
      ...(s && (o.ph === 'w' || o.ph === 't') && !d ? [{ id: 'eye', s: 'fd_n_aim', x: s.x, y: s.y, z: 1.75, k: o.ph === 'w' ? 1 : 0.6, on: s.id }] : [])];
  },
  block(g) { const o = g.st.tm; if (o.done > 0) return []; const y = Math.floor(o.y - 0.15); return [-1, 0, 1].map((i) => [Math.floor(o.x) + i, y]); },
  // 見て いる 間は、明かりが 消えて 像の 目だけ 光る
  dark(g) { const o = g.st.tm, S = at('tomare', FD_ROOM.tomare.statue); return o.ph === 'w' && !(o.done > 0) ? { a: 0.72, me: 3, ot: 2.6, l: [[S.x, S.y, 3.4, 2.6, 0], [o.x, o.y, 2, 0.6, 0]] } : null; },
};

// ───── 主「クロマク」─────  暗がりに かくれる → 次に ねらう 人に 印 → とびかかる。ねらわれた 人が おとりに なり、ほかの 人が さわって つかまえる
const KU = { hide: 1500, mark: 2300, rush: 3400, speed: 6.1, speed2: 5.6, touch: 1.25, hold: 1.8, tired: 2600, need: 3 };
const NEED = (n) => (n >= 4 ? 2 : 1); // 1回に さわる 人の 数
export const KURO = {
  open(g, k) { const q = at('kuro', FD_ROOM.kuro.foe); g.st.ku = { id: 'boss', ph: 'hide', t: KU.hide + 900, x: q.x, y: q.y, d: 'left', hit: 0, miss: 0, by: {}, last: null }; },
  // つかまえ きったら true
  tick(g, dt, k) {
    const o = g.st.ku, ps = able(g), all = here(g), R = FD_ROOM.kuro, free = inRoom(k, R), hide = (ms = KU.hide) => { o.ph = 'hide'; o.t = ms; o.who = null; o.by = {}; };
    o.t -= dt;
    const on = awake(g, k); let to = on.find((s) => s.id === o.who); // on … 画面を 開いて いる 人
    if (o.ph === 'hide') {
      if (o.t > 0 || !ps.length) return;
      const up = ps.filter((s) => on.includes(s)); if (!up.length) return hide(700); // 画面を 閉じて いる 人は ねらわない。みんな 閉じて いる 間は 暗がりで 待つ
      const l = up.length > 1 ? up.filter((s) => s.id !== o.last) : up; to = l[rnd(k, l.length)]; // 起きて いる 人が 2人から: 同じ 人を つづけて ねらわない
      Object.assign(o, { ph: 'mark', t: KU.mark, who: to.id, last: to.id, by: {} }); k.sfx('warn'); k.pop(to.x, to.y - 2.3, 'ねらわれた！', 1300); return;
    }
    if (o.ph === 'mark') {
      if (!to) return hide(700); // 切れた・画面を 閉じた → ほかの 人を ねらい直す
      if (o.t > 0) return;
      let best = null; // ねらう 人から 5マスほどの 暗がり（明かりの 外）
      for (let i = 0; i < 24; i++) { const a = k.rng.next() * 6.28, r = 4.8 + k.rng.next() * 1.2, x = to.x + Math.cos(a) * r, y = to.y + Math.sin(a) * r * 0.85; if (!free(Math.floor(x), Math.floor(y)) || !free(Math.floor(x), Math.floor(y - 0.6))) continue; const v = Math.min(...all.map((s) => Math.hypot(s.x - x, s.y - y))) + k.rng.next(); if (!best || v > best.v) best = { x, y, v }; }
      Object.assign(o, best ? { x: best.x, y: best.y } : at('kuro', R.foe), { ph: 'rush', t: KU.rush }); o.d = to.x > o.x ? 'right' : 'left'; k.sfx('horn'); return;
    }
    // さわった 人（1.8マスより はなれるまで おさえて いる）
    const n = on.length, can = o.ph === 'tired' ? ps : ps.filter((s) => s.id !== o.who), hold = KU.hold;
    for (const s of can) if (dist(s, o) < KU.touch && !o.by[s.id]) { o.by[s.id] = 1; if (Object.keys(o.by).length < NEED(n)) { k.sfx('bat'); k.pop(o.x, o.y - 2.9, 'あと1人！', 900); } }
    for (const id of Object.keys(o.by)) { const s = can.find((p) => p.id === id); if (!s || dist(s, o) > hold) delete o.by[id]; }
    const held = Object.keys(o.by).length;
    if (held >= Math.min(NEED(n), Math.max(1, can.length))) {
      o.hit++; o.miss = 0; k.sfx('hit'); k.sfx('shake:260');
      if (o.hit >= KU.need) { k.sfx('dual'); return true; }
      k.pop(o.x, o.y - 2.8, 'つかまえた！', 1300); k.say(`手応えあり！　あと${KU.need - o.hit}回！`, 2200); return hide(2200);
    }
    if (o.ph === 'tired') { if (o.t <= 0) hide(); return; }
    if (!to) return hide(700);
    go(o, to, (n < 3 ? KU.speed2 : KU.speed) * (held ? 0.45 : 1) * dt / 1000, free);
    if (dist(o, to) < 0.8 && able(g).includes(to)) { const name = to.char.name; bonk(g, k, to, 1500, 0.15); k.pop(to.x, to.y - 1.9, 'やられた！', 1300); hide(2400); fail(g, k, `${name}がおそわれた！`); return; }
    if (o.t <= 0) { o.miss++; k.sfx('miss'); if (n < 2 || o.miss % 3 === 0) { o.ph = 'tired'; o.t = KU.tired; o.by = {}; k.say('息が切れている！　今だ！', 2200); } else { k.pop(o.x, o.y - 2.8, 'スカッ', 800); hide(); } }
  },
  hud(g, k, s) {
    const o = g.st.ku, t = `${FD_KURO_NAME}をつかまえろ！`, n = '●'.repeat(o.hit) + '○'.repeat(Math.max(0, KU.need - o.hit)), to = here(g).find((p) => p.id === o.who), me = to && s && to.id === s.id;
    if (o.ph === 'tired') return { t, n, s: '今だ！　さわれ！' };
    if (o.ph === 'hide' || !to) return { t, n, s: '暗がりにかくれた…' };
    if (me && awake(g, k).length < 2) return { t, n, s: 'ねらわれている！　逃げ切れ！' };
    if (me) return { t, n, s: 'ねらわれている！　仲間の方へ引きつけろ！' };
    return { t, n, s: `${s && dist(s, to) > 3 ? `${arrowTo(s, to)}　` : ''}ねらいは${to.char.name}！　来たら、さわれ！` };
  },
  objs(g) {
    const o = g.st.ku, to = here(g).find((p) => p.id === o.who), out = [];
    if (to && (o.ph === 'mark' || o.ph === 'rush')) out.push({ id: 'aim', s: 'fd_l_naim', x: to.x, y: to.y, on: to.id }, { id: 'eye', s: 'fd_n_aim', x: to.x, y: to.y, z: 2.45, on: to.id });
    if (o.ph === 'rush' || o.ph === 'tired') out.push(mon(o, FD_KURO, o.ph === 'tired' ? 'tired' : Object.keys(o.by).length ? 'panic' : 'run', 1.1));
    return out;
  },
  dark(g) { const o = g.st.ku, f = g.st.ph === 'fight', to = !f && here(g).find((p) => p.id === o.who); return { a: 0.9, me: 3.2, ot: 2.4, l: [...(f || o.ph === 'rush' || o.ph === 'tired' ? [[o.x, o.y, 3, 1.2, 'boss']] : []), ...(to ? [[to.x, to.y, 2.6, 1.6, to.id]] : [])] }; },
};
