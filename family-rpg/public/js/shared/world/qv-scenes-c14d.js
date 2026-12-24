// 第148回 A役: 第4部 第3章 第4幕の 遊び（しくみは qv-scenes.js・数字と ことばは data/story-c14d-guests.js の GUEST_PLAY）
// ※ ネタバレ注意（docs/plan-part4.md の 19）
//   ・招待状の 12人の お願い: 場面は 1人に 1つ（id 'c14d_<人>'）。しるし C14D_GUEST_ON が ある 間だけ。家族で 分かれて 同時に できる
//     chase つかまえる・search さがす（音）・carry 運ぶ（走ると こぼれる／冷める）・fall 落ちて くる 物を 受ける・beat 光った 所を 順番に
//     失敗は ない（にがしても・こぼしても・受けそこねても、少し 長く なる だけ）
//   ・仕込みの 大なべ（id 'c14d_pot'）: 水・まき・野菜を 2つずつ 運んで、なべの 前で 6回 まぜる
import { C14D, C14D_GUEST, C14D_GUEST_ON, C14D_GUEST_KEYS } from '../maps/c14d-flags.js';
import { C14D_NOW, C14D_MARK } from '../maps/c14d-names.js';
import { PARTY_POS } from '../maps/c14d-rows.js';
import { GUEST_PLAY, guestDone, potDone } from '../data/story-c14d-guests.js';
import { addScenes, pick, arrowTo } from './qv-scenes.js';

const at = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const RUN_LINE = 5.4; // 歩き 4.6・走り 6.2 マス/びょう（qv-scenes-c14b.js と 同じ）
function pace(st, s, t) {
  const h = (st.pace ||= new Map()), l = h.get(s.id) || [];
  l.push([t, s.x, s.y]);
  while (l.length > 2 && t - l[0][0] > 500) l.shift();
  h.set(s.id, l);
  const [t0, x0, y0] = l[0], dt = t - t0;
  return dt < 250 ? 0 : Math.min(9, Math.hypot(s.x - x0, s.y - y0) / (dt / 1000));
}
// 物を 出して よい マス（まん中から 歩いて 行ける 所だけ。まわりに よゆうの ある 所を 先に）
const FIELDS = new Map();
function fieldOf(k, map, [cx, cy], r) {
  const key = `${map}|${cx}|${cy}|${r}`;
  if (FIELDS.has(key)) return FIELDS.get(key);
  const seen = new Set(), out = [];
  let q = [];
  for (let d = 0; d < 4 && !q.length; d++) for (let y = cy - d; y <= cy + d; y++) for (let x = cx - d; x <= cx + d; x++) if (!q.length && k.free(x, y)) q = [[x, y]];
  for (const [x, y] of q) seen.add(`${x},${y}`);
  while (q.length) {
    const [x, y] = q.shift();
    if (Math.hypot(x - cx, y - cy) <= r) out.push([x, y]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, id = `${X},${Y}`;
      if (seen.has(id) || Math.hypot(X - cx, Y - cy) > r + 2 || !k.free(X, Y)) continue;
      seen.add(id); q.push([X, Y]);
    }
  }
  const wide = out.filter(([x, y]) => k.free(x + 1, y) && k.free(x - 1, y) && k.free(x, y + 1));
  const res = wide.length >= 12 ? wide : out.length ? out : [[cx, cy]];
  FIELDS.set(key, res);
  return res;
}
// はなれた 所に n こ（gap … 間）
function spread(rng, cells, n, gap, from) {
  const l = rng.shuffle([...cells]), out = [];
  for (let g = gap; out.length < n && g >= 0; g -= 0.5) for (const c of l) {
    if (out.length >= n) break;
    if (out.every((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) >= Math.max(1, g)) && !(from && Math.hypot(from[0] - c[0], from[1] - c[1]) < 1)) out.push(c);
  }
  while (out.length < n) out.push(l[out.length % l.length]);
  return out;
}
// おわり: 近くの 人 みんなで 話を 見る。とちゅうで 切れたら、もう一度（しるしが 立つまで）
function close(g, k, steps, flag) {
  const st = g.st;
  if (k.char().flags?.[flag] || (st.ran && g.t - st.ran < 2500) || g.people.some((s) => s.busy || s.battleId) || !k.parts.length) return;
  if (k.some(steps(), k.parts)) st.ran = g.t;
}

// ═════════════ つかまえる ═════════════
export const CHASE = { v: 3.7, run: 2300, rest: 2100, hold: 0.95, see: 6 };
const DIRS = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);
const chase = {
  init(g, k, D) {
    const cells = fieldOf(k, g.map, D.at, D.r);
    g.st = { run: spread(k.rng, cells, D.who.length, 4, D.at).map((c, i) => ({ i, ...at(c), left: D.times, t: 0, rest: 0, safe: 0, d: 'down' })) };
  },
  tick(g, dt, k, D) {
    const c = { x: D.at[0] + 0.5, y: D.at[1] + 0.5 };
    for (const o of g.st.run) {
      if (!o.left) continue;
      o.safe = Math.max(0, o.safe - dt);
      const s = [...k.parts].sort((a, b) => dist(a, o) - dist(b, o))[0], d = s ? dist(s, o) : 99;
      if (d < CHASE.hold && !o.safe) {
        o.left--;
        if (!o.left) { k.sfx('item'); k.pop(o.x, o.y, D.got, 1300); const n = g.st.run.filter((q) => q.left).length; if (n) k.say(`つかまえた！　あと${n}人`); continue; }
        Object.assign(o, { t: 0, rest: 0, safe: 900 });
        k.sfx('miss'); k.pop(o.x, o.y, D.slip, 900); k.say(D.slipLine, 1800);
      }
      if (o.rest > 0) { o.rest -= dt; if (o.rest <= 0) o.t = 0; continue; }
      if (d > CHASE.see) { o.t = Math.max(0, o.t - dt); continue; }
      o.t += dt;
      if (o.t > CHASE.run) { o.rest = CHASE.rest; k.pop(o.x, o.y, D.tired, 1500); continue; }
      // いちばん 近い 人から はなれる 方へ（わくの 外・かべへは 行かない）
      let best = null, bv = -99;
      for (const [dx, dy] of DIRS) {
        const x = o.x + dx * 0.7, y = o.y + dy * 0.7;
        if (!k.free(Math.floor(x), Math.floor(y)) || Math.hypot(x - c.x, y - c.y) > D.r) continue;
        const v = Math.hypot(x - s.x, y - s.y) + (o.dx === undefined ? 0 : (dx * o.dx + dy * o.dy) * 0.18) - Math.hypot(x - c.x, y - c.y) * 0.05;
        if (v > bv) { bv = v; best = [dx, dy]; }
      }
      if (!best) continue;
      [o.dx, o.dy] = best;
      const step = CHASE.v * (o.safe ? 1.35 : 1) * dt / 1000, x = o.x + o.dx * step, y = o.y + o.dy * step;
      if (k.free(Math.floor(x), Math.floor(y))) { o.x = x; o.y = y; }
      o.d = Math.abs(o.dx) > Math.abs(o.dy) ? (o.dx > 0 ? 'right' : 'left') : o.dy > 0 ? 'down' : 'up';
    }
    return g.st.run.every((o) => !o.left);
  },
  use(g, s, p) { return !!pick(g.st.run.filter((o) => o.left), s, p, 1); },
  objs(g, k, D) { return g.st.run.filter((o) => o.left).map((o) => ({ id: `r${o.i}`, s: D.who[o.i], x: o.x, y: o.y, d: o.d })); },
  hud(g, k, s, D) {
    const l = g.st.run.filter((o) => o.left), o = s && [...l].sort((a, b) => dist(a, s) - dist(b, s))[0];
    return { t: D.t, n: D.who.length > 1 ? `${D.who.length - l.length}/${D.who.length}` : `${(D.times || 1) - (l[0]?.left || 0)}/${D.times || 1}`, s: `${o ? arrowTo(s, o) : ''}　${o?.rest > 0 ? '息切れしている。今だ！' : D.how}` };
  },
};

// ═════════════ さがす ═════════════
export const SEARCH = { show: 2.6, take: 1.5, hear: 9 };
const search = {
  init(g, k, D) { g.st = { l: spread(k.rng, fieldOf(k, g.map, D.at, D.r), D.what.length, 5, D.at).map((c, i) => ({ i, ...at(c), got: false })), beep: 0 }; },
  tick(g, dt, k) {
    const st = g.st;
    st.beep -= dt;
    let m = 99;
    for (const o of st.l) if (!o.got) for (const s of k.parts) m = Math.min(m, dist(o, s));
    if (m < SEARCH.hear && st.beep <= 0) { st.beep = 320 + m * 150; k.tone(1320 - m * 85, 0.18); }
    return st.l.every((o) => o.got);
  },
  use(g, s, p, k, D) {
    const o = pick(g.st.l.filter((q) => !q.got), s, p, SEARCH.take);
    if (!o) return false;
    o.got = true;
    const [name, line] = D.what[g.st.l.filter((q) => q.got).length - 1];
    k.sfx('item'); k.pop(o.x, o.y, `${name}！`, 1300); k.say(line, 3200);
    return true;
  },
  objs(g, k) { return g.st.l.filter((o) => !o.got && k.parts.some((s) => dist(o, s) < SEARCH.show)).map((o) => ({ id: `s${o.i}`, s: 'c14dx_kira', x: o.x, y: o.y })); },
  hud(g, k, s, D) {
    const l = g.st.l.filter((o) => !o.got), d = s && l.length ? Math.min(...l.map((o) => dist(o, s))) : 99;
    return { t: D.t, n: `${g.st.l.length - l.length}/${g.st.l.length}`, g: Math.max(0.04, 1 - d / SEARCH.hear), c: d < SEARCH.show ? '#ffd86a' : d < 5 ? '#ff9a6a' : '#7ab8f0', s: d < SEARCH.show ? '光った！　そばで、調べてみよう' : d < 5 ? 'とても近い！　音が、高くなった' : D.how };
  },
};

// ═════════════ 運ぶ ═════════════
export const CARRY = { least: 0.4, spill: 0.34, cool: 0.075, reach: 1.7, unit: 0.36 };
const carry = {
  init(g) { g.st = { sum: 0, on: new Map() }; },
  tick(g, dt, k, D) {
    const st = g.st, to = at(D.to);
    for (const [id, o] of [...st.on]) {
      const s = k.parts.find((q) => q.id === id);
      if (!s) { if (!g.people.some((q) => q.id === id)) st.on.delete(id); continue; }
      const v = pace(st, s, g.t);
      o.say = Math.max(0, (o.say || 0) - dt);
      if (D.mode === 'cool') o.v = Math.max(CARRY.least, o.v - CARRY.cool * dt / 1000);
      else if (v > RUN_LINE) { o.v = Math.max(CARRY.least, o.v - CARRY.spill * dt / 1000); if (!o.say) { o.say = 1600; k.sfx(D.sfx || 'splash'); k.pop(s.x, s.y, D.oops, 900); } }
      if (dist(s, to) > CARRY.reach) continue;
      st.on.delete(id);
      st.sum = Math.min(1, st.sum + o.v * CARRY.unit);
      k.sfx(D.sfx || 'splash'); k.pop(to.x, to.y - 0.6, o.v > 0.75 ? D.full : D.some, 1300);
      if (st.sum < 0.98) k.say(`${Math.round(st.sum * 100)}％！　もう一回、運ぼう`);
    }
    return st.sum >= 0.98;
  },
  use(g, s, p, k, D) {
    if (g.st.on.has(s.id)) { k.pop(s.x, s.y, D.hold, 800); return true; }
    if (!pick([at(D.from)], s, p, CARRY.reach)) return false;
    g.st.on.set(s.id, { v: 1 });
    k.sfx(D.sfx || 'splash'); k.pop(s.x, s.y, 'よいしょ！', 900);
    return true;
  },
  objs(g, k, D) {
    const out = [{ id: 'from', s: D.fromArt, ...at(D.from) }, { id: 'to', s: D.toArt, ...at(D.to) }];
    for (const [id] of g.st.on) { const s = g.people.find((q) => q.id === id); if (s) out.push({ id: `h${id}`, s: D.art, x: s.x, y: s.y, z: 1, on: id }); }
    return out;
  },
  hud(g, k, s, D) {
    const o = g.st.on.get(s?.id), n = `${Math.round(g.st.sum * 100)}％`;
    if (o) return { t: D.t, n, g: o.v, c: o.v > 0.75 ? D.color || '#6ac0ff' : o.v > 0.55 ? '#ffd86a' : '#9aa4b8', s: `${arrowTo(s, at(D.to))}　${D.go}` };
    return { t: D.t, n, s: `${s ? arrowTo(s, at(D.from)) : ''}　${D.how}` };
  },
};

// ═════════════ 受ける ═════════════
export const FALL = { ms: 3400, z: 6, r: 1.15, every: 1500 };
const fall = {
  init(g, k, D) { g.st = { cells: fieldOf(k, g.map, D.at, D.r), l: [], n: 0, t: 400, seq: 0, goal: D.goal }; },
  tick(g, dt, k, D) {
    const st = g.st, want = Math.min(4, 1 + g.people.length);
    st.t -= dt;
    if (st.t <= 0 && st.l.length < want) {
      st.t = FALL.every;
      // 人から 遠すぎない 所へ（歩いて まにあう）
      const s = k.rng.pick(k.parts), near = st.cells.filter(([x, y]) => { const d = Math.hypot(x + 0.5 - s.x, y + 0.5 - s.y); return d > 1.5 && d < 6.5; });
      st.l.push({ id: ++st.seq, ...at(k.rng.pick(near.length ? near : st.cells)), t: 0 });
    }
    for (const o of st.l) {
      o.t += dt;
      if (o.t < FALL.ms) continue;
      o.done = true;
      if (k.near(o.x, o.y, FALL.r)) { st.n++; k.sfx('item'); k.pop(o.x, o.y, D.got, 900); } else { k.sfx('miss'); k.pop(o.x, o.y, D.miss, 800); }
    }
    st.l = st.l.filter((o) => !o.done);
    return st.n >= st.goal;
  },
  use: () => false,
  objs(g, k, D) {
    return g.st.l.flatMap((o) => { const q = 1 - o.t / FALL.ms; return [{ id: `f${o.id}`, s: 'c14dx_ring', x: o.x, y: o.y }, { id: `o${o.id}`, s: D.art, x: o.x + Math.sin(o.t / 420 + o.id) * D.sway * q, y: o.y, z: FALL.z * q + 0.1 }]; });
  },
  hud(g, k, s, D) { const o = s && [...g.st.l].sort((a, b) => dist(a, s) - dist(b, s))[0]; return { t: D.t, n: `${g.st.n}/${g.st.goal}`, s: `${o && dist(o, s) > FALL.r ? arrowTo(s, o) : ''}　${o && dist(o, s) <= FALL.r ? 'そのまま、待って…' : D.how}` }; },
};

// ═════════════ 音を 鳴らす ═════════════
// わけあう日の 歌の、はじめの ふし（さいごの 1行の ふしは 使わない）
export const BEAT_NOTES = [392, 440, 494, 587, 494, 440, 392, 440, 494, 392];
const beat = {
  init(g, k, D) { const l = spread(k.rng, fieldOf(k, g.map, D.at, D.r), D.pads, 2.5, D.at); g.st = { l: l.map(at), n: 0, now: 0 }; },
  tick(g, dt, k, D) {
    const st = g.st, p = st.l[st.now];
    if (!k.near(p.x, p.y, 1)) return false;
    k.tone(BEAT_NOTES[st.n % BEAT_NOTES.length], 0.7); k.pop(p.x, p.y, D.say[st.n % D.say.length], 900);
    st.n++;
    st.now = (st.now + k.rng.int(1, st.l.length - 1)) % st.l.length;
    return st.n >= D.goal;
  },
  use: () => false,
  objs(g, k, D) { return g.st.l.flatMap((p, i) => { const on = i === g.st.now; return [...(on ? [{ id: 'on', s: 'c14dx_ring', x: p.x, y: p.y }] : []), { id: `b${i}`, s: D.art(on), x: p.x, y: p.y }]; }); },
  hud(g, k, s, D) { const p = g.st.l[g.st.now]; return { t: D.t, n: `${g.st.n}/${D.goal}`, s: `${s && p ? arrowTo(s, p) : ''}　${D.how}` }; },
};

// ═════════════ まとめ ═════════════
const KINDS = { chase, search, carry, fall, beat };
const scenes = {};
for (const key of C14D_GUEST_KEYS) {
  const D = GUEST_PLAY[key], K = KINDS[D.kind], [x0, y0, x1, y1] = D.box;
  scenes[`c14d_${key}`] = {
    map: D.map, perHud: true, area: [x0, y0, x1 - x0, y1 - y0],
    want: (c) => !!c.flags?.[C14D.start] && !!c.flags?.[C14D_GUEST_ON[key]] && !c.flags?.[C14D_GUEST[key]],
    init(g, k) { K.init(g, k, D); },
    tick(g, dt, k) {
      if (g.st.end) return close(g, k, () => guestDone(key), C14D_GUEST[key]);
      if (K.tick(g, dt, k, D)) g.st.end = true;
      return undefined;
    },
    use: (g, s, p, k) => !g.st.end && K.use(g, s, p, k, D),
    objs: (g, k) => (g.st.end ? (D.kind === 'carry' ? K.objs(g, k, D) : []) : K.objs(g, k, D)),
    hud: (g, k, s) => (g.st.end ? {} : K.hud(g, k, s, D)),
    hide: () => D.hide || [],
  };
}

// ═════════════ 仕込みの 大なべ ═════════════
const POT = at([PARTY_POS.pot.x, PARTY_POS.pot.y]);
export const POT_FROM = { water: { ...at([13, 26]), n: '水', s: 'c14dx_oke', say: 'ざばーっ！' }, wood: { ...at([28, 24]), n: 'まき', s: 'c14dx_maki', say: 'ぱちぱち！' }, veg: { ...at([24, 27]), n: '野菜', s: 'c14dx_yasai', say: 'ぽちゃん！' } };
export const POT_NEED = 2, POT_STIR = 6;
scenes.c14d_pot = {
  map: C14D_NOW, perHud: true, area: [9, 9, 26, 22],
  want: (c) => !!c.flags?.[C14D.invite] && !c.flags?.[C14D.prep] && !c.flags?.[C14D_MARK.pot],
  init(g) { g.st = { got: { water: 0, wood: 0, veg: 0 }, on: new Map(), stir: 0 }; },
  left: (st) => Object.keys(POT_FROM).filter((k) => st.got[k] < POT_NEED),
  tick(g, dt, k) {
    const st = g.st;
    if (st.end) return close(g, k, potDone, C14D_MARK.pot);
    for (const [id, key] of [...st.on]) {
      const s = k.parts.find((q) => q.id === id);
      if (!s) { if (!g.people.some((q) => q.id === id)) st.on.delete(id); continue; }
      if (dist(s, POT) > 2.4) continue; // なべの 前の 敷物の 手前でも とどく
      st.on.delete(id); st.got[key] = Math.min(POT_NEED, st.got[key] + 1);
      k.sfx(key === 'wood' ? 'fire' : 'splash'); k.pop(POT.x, POT.y - 1, POT_FROM[key].say, 1200);
      if (!this.left(st).length) k.say('材料が、そろった！　なべの前で、\nぐるぐる、まぜよう', 3200);
    }
    return undefined;
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.end) return false;
    if (st.on.has(s.id)) { k.pop(s.x, s.y, 'なべへ、運ぼう！', 800); return true; }
    for (const key of this.left(st)) if (pick([POT_FROM[key]], s, p, 1.7)) { st.on.set(s.id, key); k.sfx('item'); k.pop(s.x, s.y, `${POT_FROM[key].n}だ！`, 900); return true; }
    if (!pick([POT], s, p, 2)) return false;
    if (this.left(st).length) { k.pop(POT.x, POT.y - 1, `まだ、${this.left(st).map((q) => POT_FROM[q].n).join('と')}がいる`, 1300); return true; }
    st.stir++; k.tone(BEAT_NOTES[st.stir % 4], 0.4); k.pop(POT.x, POT.y - 1, ['ぐるぐる', 'ぐるぐるぐる', 'くんくん…', 'いいにおい！'][st.stir % 4], 700);
    if (st.stir >= POT_STIR) st.end = true;
    return true;
  },
  objs(g) {
    const out = [];
    if (!g.st.end) for (const key of this.left(g.st)) out.push({ id: `q${key}`, s: POT_FROM[key].s, x: POT_FROM[key].x, y: POT_FROM[key].y });
    for (const [id, key] of g.st.on) { const s = g.people.find((q) => q.id === id); if (s) out.push({ id: `h${id}`, s: POT_FROM[key].s, x: s.x, y: s.y, z: 1, on: id }); }
    return out;
  },
  hud(g, k, s) {
    const st = g.st, left = this.left(st), n = `${Object.values(st.got).reduce((a, b) => a + b, 0)}/${POT_NEED * 3}`;
    if (st.end) return {};
    if (!left.length) return { t: '仕込みの大なべ', n: `${st.stir}/${POT_STIR}`, g: st.stir / POT_STIR, c: '#ffb06a', s: `${s && dist(s, POT) > 2 ? arrowTo(s, POT) : ''}　なべの前で、Aボタン！　ぐるぐる、まぜよう` };
    const on = st.on.get(s?.id), next = s && left.map((q) => POT_FROM[q]).sort((a, b) => dist(a, s) - dist(b, s))[0];
    if (on) return { t: '仕込みの大なべ', n, s: `${arrowTo(s, POT)}　${POT_FROM[on].n}を、大なべへ` };
    return { t: '仕込みの大なべ', n, s: `${next ? arrowTo(s, next) : ''}　${next ? `${next.n}を、取りに行こう` : '水と、まきと、野菜を運ぼう'}` };
  },
};
addScenes(scenes);
