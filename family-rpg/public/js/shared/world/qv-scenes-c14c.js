// 第147回 A役: 第4部 第3章 第3幕「四つのほしがり」の 遊び（しくみは qv-scenes.js・話は data/story-c14c.js・形は maps/c14c-rows.js）
// ※ ネタバレ注意（docs/plan-part4.md の 18）
//   国ごとに 場面が 1つ（id 'c14c_water' など）。どれも 遊び 3つ。できると しるし C14C_PART が 立って、先の 門が 開く。負け・失敗で もどる のは 少しだけ（終わらなく なる ことは ない）
//   ・水 … 上から 水が 追いかけて くる。先に 走って、石を おす・横穴を ふさぐ・もどる 板を 上げる。止められると あふれて 少し もどり、じゃまな 物も 少し へる。できると おけの 舟
//   ・実り … 足音の 目もり。板は 鳴る・わらは 鳴らない・ぎしぎし板は 大きく 鳴る。止まると しずまる。まん中は、ふくろを 積んで 荷車の かたむきを まっすぐに
//   ・明かり … 火は 持ち歩けない（持ち上げると 消える）。ランタンを 置くと、となりから 火が とんで くる。先へ 先へ 置き直して、次の 街灯まで。手が 空いて いれば こうもりが うしろの ランタンを 運ぶ
//   ・風 … 大うちわで あおいだ 方へ、凧が すべる（乗って いる 人も いっしょ）。ときどき 上から ため息。岩の うしろなら 流されない。さいごは 風鈴を 3つ 鳴らす
import { C14C, C14C_KEYS, C14C_HOSHI, PART4_C14C_OPEN } from '../maps/c14c-flags.js';
import { QV_MEET_C14C } from '../data/quests-v2-c14c.js';
import { qvFlag } from '../data/quests-v2.js';
import { a12End } from '../data/quests-v2-scripts.js';
import { C14C_MAP, C14C_PART, C14C_KEY_OF_MAP, C14C_TOWN } from '../maps/c14c-names.js';
import { WATER_POS, FLOW14C, BREAD_ROWS, BREAD_POS, LAMP_ROWS, LAMP_POS, WIND_ROWS, WIND_POS } from '../maps/c14c-rows.js';
import { PLAY_DONE, C14C_HOOKS } from '../data/story-c14c.js';
import { c14cBoon } from '../battle-c14c.js';
import { computeStats } from '../stats.js';
import { jobLine } from '../data/fq-common.js';
import { partyOf } from './party.js';
import { tellHurt } from './party-hurt.js';
import { addScenes, pick, arrowTo } from './qv-scenes.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nameOf = (s) => s.char.name;
const tile = (s) => [Math.floor(s.x), Math.floor(s.y)];
const inBox = ([x0, y0, x1, y1], s) => s.x >= x0 && s.y >= y0 && s.x < x1 + 1 && s.y < y1 + 1;
const AHEAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const has = (g, k, i) => !!g.os.char.flags?.[C14C_PART[k][i]];
const running = (k) => (c) => !!c.flags?.[C14C.start] && !c.flags?.[C14C_HOSHI[k]];
// さいごの 0.4びょうの 速さ（歩き 4.6・走り 6.2 マス/びょう）
function pace(st, s, t) {
  const h = (st.pace ||= new Map()), l = h.get(s.id) || [];
  l.push([t, s.x, s.y]);
  while (l.length > 2 && t - l[0][0] > 400) l.shift();
  h.set(s.id, l);
  const [t0, x0, y0] = l[0], dt = t - t0;
  return dt < 150 ? 0 : Math.min(9, Math.hypot(s.x - x0, s.y - y0) / (dt / 1000));
}
// 遊びが できた: 近くに いる 人で 話を 見て、しるしを 立てる（とちゅうで 切れたら、もう 一度）
function clear(g, k, key, i, near) {
  const st = g.st;
  if (has(g, key, i)) { st.end = null; return; }
  if (st.end?.i !== i) st.end = { i, t: g.t - 5000 };
  if (g.t - st.end.t < 4000 || g.people.some((s) => s.busy)) return;
  const list = [...k.parts].sort((a, b) => dist(a, near) - dist(b, near));
  const here = list.filter((s) => dist(s, list[0]) < 14);
  if (here.length && k.some([...PLAY_DONE[key][i](), ['flag', C14C_PART[key][i]], ['sync']], here)) st.end.t = g.t;
}

// ═════════════ 水 ═════════════
export const W_SPEED = 1.65, W_FILL = 6500, W_BACK = 9, W_OPEN = 7000;
const newFlow = () => FLOW14C.map((F) => ({ on: false, f: -1, lv: 0, sp: 1, wait: 0, end: false, obs: F.obs.map((o) => ({ ...o, hp: o.t === 'gate' ? 0 : o.t === 'hole' ? 2 : 3, up: 0 })) }));
const STAGE_OF = [0, 1, 2, 2]; // 水路 0〜3 → 遊びの 番号
const shut = (o) => (o.t === 'gate' ? o.up <= 0 && !o.free : o.hp > 0);
const water = {
  map: C14C_MAP.water, want: running('water'), perHud: true,
  init(g) { g.st = { w: newFlow() }; },
  liveFor: (g, s) => WATER_POS.rooms.every((r) => !inBox([r[0], r[1] - 1, r[2], r[3] + 1], s)),
  live(g, n) { return !has(g, 'water', STAGE_OF[n]); },
  tick(g, dt, k) {
    const st = g.st;
    for (const [n, w] of st.w.entries()) {
      if (!water.live(g, n) || !w.on || w.end) continue;
      const F = FLOW14C[n];
      for (const o of w.obs) if (o.up > 0) { o.up -= dt; if (o.up <= 0 && w.f < o.d) { k.sfx('click'); k.pop(o.x, o.y, 'ぱたん', 700); } }
      if (w.wait > 0) { w.wait -= dt; continue; }
      const stop = w.obs.find((o) => shut(o) && o.d > w.f - 0.5);
      const cap = stop ? stop.d - 1 : F.max;
      const people = Math.max(1, g.people.length);
      w.f = Math.min(cap, w.f + W_SPEED * w.sp * (1 + (people - 1) * 0.12) * dt / 1000);
      if (stop && w.f >= cap - 0.01) {
        w.lv += dt / W_FILL;
        if (!(w.say > 0)) { w.say = 1500; k.pop(stop.x, stop.y, stop.t === 'hole' ? 'しゅーっ…' : 'ごぼごぼ…', 1000); }
        w.say -= dt;
        if (w.lv >= 1) { // あふれる: 少し もどる。じゃまな 物も 少し へる（だれも さわらなくても、いつか 流れる）
          w.lv = 0; w.f = Math.max(-1, w.f - W_BACK); w.wait = 900; w.sp = Math.max(0.6, w.sp * 0.9);
          if (stop.t === 'gate') stop.free = true; else stop.hp--;
          k.sfx('splash'); k.pop(stop.x, stop.y, 'ざぶーん！！', 1400);
          k.say('水が、あふれた！　…でも、流れの力で\n少し通りやすくなったぞ', 2800);
        }
        continue;
      }
      w.lv = Math.max(0, w.lv - dt / 2000);
      if (w.f >= F.max) {
        w.end = true; k.sfx('splash');
        if (STAGE_OF[n] === 2 && st.w.filter((q, m) => STAGE_OF[m] === 2 && q.end).length < 2) k.say('片方の水が、広場に着いた！\nもう片方もつなごう！', 3600);
      }
    }
    for (const i of [0, 1, 2]) if (!has(g, 'water', i) && st.w.every((w, n) => STAGE_OF[n] !== i || w.end)) clear(g, k, 'water', i, at(WATER_POS.st[STAGE_OF.indexOf(i)].end));
  },
  // いま 近くの 水路（始まって いて、いちばん 近い 物）
  near(g, s) {
    let best = -1, bd = 1e9;
    g.st.w.forEach((w, n) => {
      if (!water.live(g, n) || (STAGE_OF[n] > 0 && !has(g, 'water', STAGE_OF[n] - 1)) || w.end) return;
      const P = WATER_POS.st[n];
      const d = w.on ? Math.min(...FLOW14C[n].cells.filter((_, i) => i % 6 === 0).map((c) => dist(at(c), s))) - 6 : dist(at(P.wheel), s);
      if (d < bd) { bd = d; best = n; }
    });
    return best;
  },
  use(g, s, p, k) {
    for (const [n, w] of g.st.w.entries()) {
      if (!water.live(g, n)) continue;
      const P = WATER_POS.st[n];
      if (!w.on && pick([at(P.wheel)], s, p, 1.4)) {
        w.on = true; w.wait = 2200; w.f = -1;
        k.sfx('rumble'); k.say('ギギギ…！　水門が開いた！\n水より先に、走れ！', 2600);
        return true;
      }
      if (!w.on) continue;
      const o = w.obs.filter((q) => shut(q)).sort((a, b) => dist(a, s) - dist(b, s))[0];
      if (!o || Math.min(dist(o, s), dist(o, p)) > 1.9) continue;
      if (o.t === 'gate') { o.up = W_OPEN; k.sfx('door'); k.pop(o.x, o.y, 'がこん！　板が、上がった！', 1000); return true; }
      o.hp--;
      k.sfx(o.t === 'hole' ? 'step' : 'hammer');
      k.pop(o.x, o.y, o.t === 'hole' ? ['ふさがった！', 'ぎゅっ！'][o.hp] : ['ごろごろ…どかーん！', 'もう少し！', 'よいしょ！'][o.hp], 900);
      return true;
    }
    return false;
  },
  block(g) {
    const out = [];
    g.st.w.forEach((w, n) => {
      if (!water.live(g, n)) return;
      if (!w.on) for (const p of WATER_POS.st[n].src) out.push([p.x, p.y]);
      for (const o of w.obs) if (o.t !== 'hole' && shut(o)) out.push(...o.cells);
    });
    return out;
  },
  objs(g) {
    const out = [];
    g.st.w.forEach((w, n) => {
      if (!water.live(g, n)) return;
      const P = WATER_POS.st[n];
      out.push({ id: `wh${n}`, s: 'c14cx_wheel', ...at(P.wheel) });
      if (!w.on) out.push({ id: `gr${n}`, s: 'c14cx_grate', x: P.src[1].x, y: P.src[0].y + 0.5 });
      w.obs.forEach((o, i) => {
        const id = `o${n}_${i}`;
        if (o.t === 'hole') out.push({ id, s: o.hp > 0 ? (w.lv > 0 && w.f >= o.d - 1.1 ? 'c14cx_hole_jet' : 'c14cx_hole') : 'c14cx_plug', x: o.x, y: o.y - 0.6 });
        else if (o.t === 'gate') out.push({ id, s: o.up > 0 || o.free ? 'c14cx_board_on' : 'c14cx_board', x: o.x + (o.up > 0 && o.up < 1800 ? Math.sin(g.t / 35) * 0.05 : 0), y: o.y });
        else if (o.hp > 0) out.push({ id, s: `c14cx_stone${o.hp}`, x: o.x, y: o.y });
      });
    });
    return out;
  },
  flow: (g) => { const l = g.st.w.map((w, n) => (water.live(g, n) && w.on && w.f >= 0 ? [n, Math.round(w.f * 10) / 10, Math.round(w.lv * 10) / 10] : null)).filter(Boolean); return l.length ? l : null; },
  hud(g, k, s) {
    const n = s ? water.near(g, s) : -1;
    if (n < 0) return {};
    const w = g.st.w[n], P = WATER_POS.st[n], both = STAGE_OF[n] === 2;
    const t = both ? '二本の水路をつなぐ' : '水の道をつなぐ', c = both ? `${g.st.w.filter((q, m) => STAGE_OF[m] === 2 && q.end).length}/2` : '';
    if (!w.on) return dist(at(P.wheel), s) > 14 ? {} : { t, n: c, s: `${arrowTo(s, at(P.wheel))}　ハンドルを回すと、水が出る` };
    const o = w.obs.find((q) => shut(q) && q.d > w.f - 0.5);
    if (!o) return { t, n: c, s: '邪魔な物は、もうない！　そのまま流れろ！' };
    const gap = Math.max(0, o.d - w.f);
    return { t, n: c, g: w.lv > 0 ? w.lv : Math.max(0, 1 - gap / 22), c: w.lv > 0 ? '#ff7a5a' : '#5ab4f0', s: `${arrowTo(s, o)}　${{ stone: '石がある！　3回おそう', hole: '横穴だ！　2回ふさごう', gate: '板を上げよう。すぐもどるぞ' }[o.t]}` };
  },
};

// ═════════════ 実り ═════════════
export const B_WALK = 0.3, B_RUN = 1.0, B_CREAK = 0.42, B_CALM = 0.6, B_WEIGHT = [3, 2, 2, 1, 1, 3], B_MICE = [9000, 3400];
const HUSH = [0, 2]; // 遊び 1 と 3 が 足音
const floorOf = (s) => BREAD_ROWS[Math.floor(s.y)]?.[Math.floor(s.x)];
const SIDE = { l: { x: BREAD_POS.cart.x - 1.4, y: BREAD_POS.cart.y + 0.8 }, r: { x: BREAD_POS.cart.x + 2.4, y: BREAD_POS.cart.y + 0.8 } };
const CART_MID = { x: BREAD_POS.cart.x + 0.5, y: BREAD_POS.cart.y + 0.6 };
const bread = {
  map: C14C_MAP.bread, want: running('bread'), perHud: true,
  init(g) { g.st = { n: new Map(), mat: new Map(), was: new Map(), miss: 0, sack: BREAD_POS.sacks.map((p, i) => ({ i, w: B_WEIGHT[i], on: null, side: null })), seq: 0 }; },
  liveFor: (g, s) => BREAD_POS.rooms.every((r) => !inBox([r[0], r[1], r[2], r[3] + 1], s)),
  hushOf(g, s) { return HUSH.findIndex((i, n) => !has(g, 'bread', i) && inBox(BREAD_POS.hush[n].box, s)); },
  mice: (g) => { const c = B_MICE[0] + B_MICE[1]; return (g.t % c) > B_MICE[0]; },
  tick(g, dt, k) {
    const st = g.st;
    for (const s of k.parts) {
      const n = bread.hushOf(g, s);
      const v = pace(st, s, g.t), f = floorOf(s), key = tile(s).join();
      if (n < 0) { st.n.set(s.id, 0); st.was.set(s.id, key); if (f === ',') st.mat.set(s.id, null); continue; }
      const H = BREAD_POS.hush[n], mask = n === 1 && bread.mice(g) ? 0.12 : 1, kind = (st.miss > 3 ? 0.7 : 1) * mask;
      let q = st.n.get(s.id) || 0;
      if (f === '!' && st.was.get(s.id) !== key) { q += B_CREAK * kind; k.sfx('buzz'); k.pop(s.x, s.y, 'ぎしっ', 700); }
      st.was.set(s.id, key);
      if (v < 0.6) q -= B_CALM * dt / 1000;
      else if (f === ',') { st.mat.set(s.id, [s.x, s.y]); q -= 0.35 * dt / 1000; } else q += (v > 5.4 ? B_RUN : B_WALK) * kind * dt / 1000;
      q = Math.max(0, q);
      if (q > 0.6 && !(st.hey > g.t)) { st.hey = g.t + 1600; k.pop(at(H.at).x, at(H.at).y, '…？', 900); }
      if (q >= 1) {
        q = 0; st.miss++;
        k.sfx('miss'); k.pop(at(H.at).x, at(H.at).y, 'だれ！？　…見ないで！', 1500);
        const m = st.mat.get(s.id), ok = m && inBox(H.box, { x: m[0], y: m[1] });
        k.put(s, ok ? m[0] : H.back.x + 0.5, ok ? m[1] : H.back.y + 0.5, 'up');
        st.pace?.delete(s.id);
        k.pop(s.x, s.y, 'しーっ！', 900);
      }
      st.n.set(s.id, q);
      if (dist(s, at(H.at)) < 1.9 && st.end?.i !== HUSH[n]) st.got = HUSH[n];
    }
    for (const sk of st.sack) if (sk.on && !g.people.some((s) => s.id === sk.on)) sk.on = null; // 抜けた 人の ふくろは もとの 所へ
    if (st.got !== undefined && st.got !== null) { const i = st.got; if (has(g, 'bread', i)) st.got = null; else clear(g, k, 'bread', i, at(BREAD_POS.hush[HUSH.indexOf(i)].at)); }
    if (!has(g, 'bread', 1) && st.sack.every((q) => q.side) && !bread.tilt(st)) clear(g, k, 'bread', 1, CART_MID);
  },
  tilt: (st) => st.sack.reduce((a, q) => a + (q.side === 'r' ? q.w : q.side === 'l' ? -q.w : 0), 0),
  use(g, s, p, k) {
    const st = g.st;
    if (has(g, 'bread', 1) || !inBox([22, 2, 35, 12], s) || (st.sack.every((q) => q.side) && !bread.tilt(st))) return false;
    const mine = st.sack.find((q) => q.on === s.id);
    const side = dist(s, SIDE.l) < 1.9 || dist(p, SIDE.l) < 1.5 ? 'l' : dist(s, SIDE.r) < 1.9 || dist(p, SIDE.r) < 1.5 ? 'r' : null;
    if (mine) {
      if (!side) { k.pop(s.x, s.y, '荷車の右か左へ', 800); return true; }
      Object.assign(mine, { on: null, side, seq: ++st.seq });
      k.sfx('step'); k.pop(SIDE[side].x, SIDE[side].y - 0.6, 'どさっ', 700);
      const t = bread.tilt(st);
      if (Math.abs(t) >= 5) { // かたむきすぎ: さいごの 1つが 転がり落ちる
        const last = st.sack.filter((q) => q.side === (t > 0 ? 'r' : 'l')).sort((a, b) => b.seq - a.seq)[0];
        last.side = null; k.sfx('rumble'); k.pop(CART_MID.x, CART_MID.y, 'ごろごろごろ…', 1300); k.say('かたむきすぎて、転がり落ちた！\n反対にも積んでみよう', 2600);
      }
      return true;
    }
    const o = pick(st.sack.filter((q) => !q.on && !q.side).map((q) => ({ q, ...at(BREAD_POS.sacks[q.i]) })), s, p, 1.2);
    if (o) { o.q.on = s.id; k.sfx('item'); k.pop(s.x, s.y, { 1: '軽い！', 2: 'よいしょ', 3: 'お、重い…！' }[o.q.w], 900); return true; }
    if (side) {
      const last = st.sack.filter((q) => q.side === side).sort((a, b) => b.seq - a.seq)[0];
      if (last) { Object.assign(last, { side: null, on: s.id }); k.sfx('item'); k.pop(s.x, s.y, '下ろした', 700); return true; }
    }
    return false;
  },
  block: (g) => (has(g, 'bread', 1) ? [] : [-1, 0, 1].map((d) => [BREAD_POS.cart.x + d, BREAD_POS.cart.y])),
  objs(g) {
    const st = g.st, out = [];
    HUSH.forEach((i, n) => {
      if (has(g, 'bread', i) || (n === 1 && !has(g, 'bread', 1))) return;
      const H = BREAD_POS.hush[n], loud = Math.max(0, ...[...st.n.values()]);
      out.push({ id: `v${n}`, s: 'c14bx_voice_2', ...at(H.at), x: at(H.at).x + (loud > 0.6 ? Math.sin(g.t / 40) * 0.06 : 0), z: 0.2 + Math.sin(g.t / 500) * 0.08 });
      if (n === 1 && bread.mice(g)) { const u = (g.t % (B_MICE[0] + B_MICE[1]) - B_MICE[0]) / B_MICE[1]; for (let j = 0; j < 5; j++) out.push({ id: `m${j}`, s: 'c14ax_mz_bread', x: 43 - u * 24 + j * 1.3, y: 28.5 + (j % 2) * 0.5, d: 'left' }); }
    });
    if (!has(g, 'bread', 1)) {
      const t = bread.tilt(st), lean = t === 0 ? '0' : t < 0 ? (t < -2 ? 'l2' : 'l1') : t > 2 ? 'r2' : 'r1';
      out.push({ id: 'cart', s: `c14cx_cart_${lean}`, x: CART_MID.x, y: BREAD_POS.cart.y + 0.8 });
      const cnt = { l: 0, r: 0 };
      for (const q of [...st.sack].sort((a, b) => (a.seq || 0) - (b.seq || 0))) {
        const s = `c14cx_sack${q.w}`;
        if (q.on) { const h = g.people.find((o) => o.id === q.on); if (h) out.push({ id: `sk${q.i}`, s, x: h.x, y: h.y, z: 1.3, on: h.id }); } else if (q.side) { const c = cnt[q.side]++; out.push({ id: `sk${q.i}`, s, x: CART_MID.x + (q.side === 'l' ? -0.75 : 0.75) + (c % 2) * 0.3 * (q.side === 'l' ? 1 : -1), y: BREAD_POS.cart.y + 0.82, z: 0.75 + c * 0.32 + (q.side === 'r' ? -1 : 1) * t * 0.045 }); } else out.push({ id: `sk${q.i}`, s, ...at(BREAD_POS.sacks[q.i]) });
      }
    }
    return out;
  },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, n = bread.hushOf(g, s);
    if (n >= 0) {
      const q = st.n.get(s.id) || 0, H = BREAD_POS.hush[n];
      return { t: '足音を、たてないで', n: arrowTo(s, at(H.at)), g: q, c: q > 0.65 ? '#ff5a3a' : q > 0.35 ? '#ffc04a' : '#7ad86a', s: n === 1 && bread.mice(g) ? 'ネズミの運動会だ！\n今なら、足音がまぎれる！' : q > 0.65 ? '止まって！　しーっ…' : n === 1 ? '走らない。鳴る板をよける。\nネズミがさわぐのを待つ手もある' : '走らない。わらの上で、一休み。\nそった板は、大きく鳴る' };
    }
    if (!has(g, 'bread', 1) && has(g, 'bread', 0) && inBox([20, 2, 35, 12], s)) {
      const t = bread.tilt(st), m = st.sack.some((q) => q.on === s.id), left = st.sack.filter((q) => !q.side).length;
      return { t: '荷車を、まっすぐに', n: left ? `あと${left}袋` : '全部乗った', g: 0.5 + t / 12, c: t ? '#ffb04a' : '#7ad86a', b: [0.46, 0.54], s: m ? '荷車の右か左で、下ろそう' : left ? '袋を持ち上げよう。\n大きいほど、重い' : t ? '右と左が、ちがう。\n下ろして、積み直そう' : 'まっすぐだ！' };
    }
    return {};
  },
};

// ═════════════ 明かり ═════════════
export const L_HOP = 5.2, L_LIVE = 16000, L_HEAT = 420, L_BAT = 1100;
const L_BLOWS = 3; // 暗闇の 手が 火を 消すのは、1つの 通りで 3回まで（いつか かならず 終わる）
const solidL = (x, y) => '#wLGx<'.includes(LAMP_ROWS[y]?.[x] ?? '#');
// 火が とどくか（近くて、間に かべが ない）
export function sees(a, b) {
  const d = dist(a, b);
  if (d > L_HOP) return false;
  const n = Math.ceil(d * 3);
  for (let i = 1; i < n; i++) { const x = Math.floor(a.x + (b.x - a.x) * i / n), y = Math.floor(a.y + (b.y - a.y) * i / n); if ('#w'.includes(LAMP_ROWS[y]?.[x] ?? '#')) return false; }
  return true;
}
// 次の 街灯までの 道のり（こうもりが いちばん うしろの ランタンを 見つける・矢印）
const FAR = LAMP_POS.st.map((S) => {
  const W = LAMP_ROWS[0].length, d = new Map(), q = [];
  for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = S.to.x + a, y = S.to.y + b; if (!solidL(x, y)) { d.set(y * W + x, 1); q.push([x, y]); } }
  for (let n = 0; n < q.length; n++) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = q[n][0] + a, y = q[n][1] + b; if (solidL(x, y) || d.has(y * W + x)) continue; d.set(y * W + x, d.get(q[n][1] * W + q[n][0]) + 1); q.push([x, y]); }
  return (p) => d.get(Math.floor(p.y) * W + Math.floor(p.x)) ?? 999;
});
// そこに 置いたら 火が 届くか（街灯・ともって いる ランタンから）
const reaches = (Q, p) => sees(p, at(LAMP_POS.st[Q.i].from)) || Q.l.some((q) => q.lit && !q.on && !q.bat && sees(p, q));
// 置く 所: 向いて いる マス。そこが かべ・ほかの ランタンの 所・火の 届かない かげなら、足もと
function putAt(Q, s) {
  const [dx, dy] = AHEAD[s.dir] || [0, 0], a = [Math.floor(s.x + dx * 0.9), Math.floor(s.y + dy * 0.9)], me = tile(s);
  const ok = !solidL(...a) && !Q.l.some((l) => !l.on && Math.floor(l.x) === a[0] && Math.floor(l.y) === a[1]);
  const c = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 });
  return ok && (reaches(Q, c(a)) || !reaches(Q, c(me))) ? c(a) : c(me);
}
const lampSet = (i, people) => ({ i, l: Array.from({ length: 3 + Math.min(2, Math.max(0, people - 1)) }, (_, n) => ({ n, x: LAMP_POS.st[i].start.x + 0.5 + (n % 3), y: LAMP_POS.st[i].start.y + 0.5 + Math.floor(n / 3), on: null, lit: false, t: 0, heat: 0, bat: null })), hand: Array.from({ length: people > 1 ? LAMP_POS.st[i].hands : Math.min(1, LAMP_POS.st[i].hands) }, (_, n) => ({ n, x: 0, y: 0, rest: 6000 + n * 4000, blow: 0 })) });
const lamp = {
  map: C14C_MAP.lamp, want: running('lamp'), perHud: true,
  init(g) { g.st = {}; },
  liveFor: (g, s) => LAMP_POS.rooms.every((r) => !inBox(r, s)),
  stage: (g) => [0, 1, 2].find((i) => !has(g, 'lamp', i)) ?? -1,
  tick(g, dt, k) {
    const st = g.st, i = lamp.stage(g);
    if (i < 0) { st.set = null; return; }
    if (st.set?.i !== i) st.set = lampSet(i, g.people.length);
    const Q = st.set, S = LAMP_POS.st[i], from = at(S.from), to = at(S.to);
    for (const l of Q.l) {
      if (l.on) { const s = g.people.find((q) => q.id === l.on); if (!s) l.on = null; else { l.x = s.x; l.y = s.y; } continue; }
      if (l.bat) { // こうもりが 運んで いる
        const s = g.people.find((q) => q.id === l.bat.sid);
        l.bat.t += dt;
        if (!s) l.bat = null;
        else if (l.bat.t >= L_BAT) { l.bat = null; if (Q.l.some((q) => q.on === s.id)) { l.x = s.x; l.y = s.y; } else l.on = s.id; k.sfx('item'); k.pop(s.x, s.y, '…どうぞ（ぱたぱた）', 1000); }
        continue;
      }
      if (l.lit) {
        // 街灯から つながって いる 間は 消えない
        const link = (a, seen) => sees(a, from) || Q.l.some((q) => q !== a && !seen.has(q) && q.lit && !q.on && !q.bat && sees(a, q) && link(q, seen.add(q)));
        l.t = link(l, new Set([l])) ? L_LIVE : l.t - dt;
        if (l.t <= 0) { l.lit = false; l.heat = 0; k.pop(l.x, l.y, 'ふっ…', 900); }
        if (sees(l, to) && st.end?.i !== i) st.got = i;
        continue;
      }
      const src = sees(l, from) ? from : Q.l.find((q) => q !== l && q.lit && !q.on && !q.bat && sees(l, q));
      if (!src) { l.heat = 0; continue; }
      l.heat += dt;
      l.src = { x: src.x, y: src.y };
      if (l.heat >= L_HEAT) { l.lit = true; l.t = L_LIVE; l.heat = 0; k.sfx('fire'); k.tone(660, 0.3); k.pop(l.x, l.y, 'ぽっ！', 900); }
    }
    // くらやみの 手: 人の いない ランタンを 消しに くる。人が 近づくと にげる
    //   通りの 中に だれも いない 間と、3回 消した あとは 出て こない
    if (!g.people.some((s) => inBox(S.box, s)) || (Q.blows || 0) >= L_BLOWS) { for (const h of Q.hand) h.rest = Math.max(h.rest, 1500); } else for (const h of Q.hand) {
      if (h.rest > 0) {
        h.rest -= dt;
        if (h.rest <= 0) { const t = Q.l.filter((l) => l.lit && !l.on && !l.bat && !g.people.some((s) => dist(s, l) < 5)).sort((a, b) => a.t - b.t)[0]; if (!t) h.rest = 1500; else { const a = k.rng.next() * 6.28; Object.assign(h, { x: t.x + Math.cos(a) * 4.5, y: t.y + Math.sin(a) * 3.5, to: t.n, blow: 0 }); } }
        continue;
      }
      if (k.parts.some((s) => dist(s, h) < 2.3)) { h.rest = 6000; k.sfx('dark'); k.pop(h.x, h.y, 'ひゃっ', 900); continue; }
      const t = Q.l[h.to];
      if (!t?.lit || t.on || t.bat) { h.rest = 2500; continue; }
      const d = dist(h, t);
      if (d > 0.7) { const v = Math.min(d, 1.5 * dt / 1000); h.x += (t.x - h.x) / d * v; h.y += (t.y - h.y) / d * v; continue; }
      h.blow += dt;
      if (h.blow > 1500) { t.lit = false; t.heat = -2500; h.rest = 8000; Q.blows = (Q.blows || 0) + 1; k.sfx('dark'); k.pop(t.x, t.y, 'ふうっ…', 1000); k.say('暗闇の手が、火を消した！\nそばに人がいれば、近よらない', 3000); }
    }
    if (st.got === i) { st.arrive = to; clear(g, k, 'lamp', i, to); } else st.arrive = null;
    if (has(g, 'lamp', i)) st.got = null;
  },
  use(g, s, p, k) {
    const st = g.st, Q = st.set;
    if (!Q || st.got === Q.i) return false;
    const S = LAMP_POS.st[Q.i];
    if (!inBox(S.box, s)) return false;
    const mine = Q.l.find((l) => l.on === s.id);
    if (mine) {
      const t = putAt(Q, s), near = reaches(Q, t);
      Object.assign(mine, { on: null, ...t, lit: false, heat: 0 });
      k.sfx('step');
      k.pop(mine.x, mine.y, near ? 'ことん' : '…遠すぎる', 800);
      return true;
    }
    // いちばん 先で ともって いる ランタンは 持ち上げない（置いた あとの 連打で 消えない ように。こうもりを よぶ）
    const top = Q.l.filter((l) => l.lit && !l.on && !l.bat).sort((a, b) => FAR[Q.i](a) - FAR[Q.i](b))[0];
    const o = pick(Q.l.filter((l) => !l.on && !l.bat && l !== top), s, p, 1.25);
    if (o) { const was = o.lit; Object.assign(o, { on: s.id, lit: false, heat: 0 }); k.sfx('item'); k.pop(s.x, s.y, was ? 'ふっ…（動かすと、消える）' : 'よいしょ', 900); return true; }
    // 手ぶら: いちばん うしろの、もう いらない ランタンを こうもりが 運んで くる
    if (Q.l.some((l) => l.bat?.sid === s.id)) return true;
    const far = FAR[Q.i], lit = Q.l.filter((l) => l.lit && !l.on && !l.bat);
    const back = Q.l.filter((l) => !l.on && !l.bat && dist(l, s) > 2 && (!l.lit || lit.length > 1)).sort((a, b) => far(b) - far(a))[0];
    if (!back) return false;
    back.bat = { sid: s.id, t: 0, x: back.x, y: back.y }; back.lit = false; back.heat = 0;
    k.sfx('wind'); k.pop(s.x, s.y, 'こうもりさーん！', 900);
    return true;
  },
  objs(g) {
    const Q = g.st.set, out = [];
    if (!Q) return out;
    for (const l of Q.l) {
      const id = `l${l.n}`;
      if (l.on) out.push({ id, s: 'c14cx_lan_off', x: l.x, y: l.y, z: 1.2, on: l.on });
      else if (l.bat) { const s = g.people.find((q) => q.id === l.bat.sid), u = Math.min(1, l.bat.t / L_BAT), x = l.bat.x + ((s?.x ?? l.bat.x) - l.bat.x) * u, y = l.bat.y + ((s?.y ?? l.bat.y) - l.bat.y) * u; out.push({ id, s: 'c14cx_lan_off', x, y, z: 1.1 + Math.sin(u * 3.14) }, { id: `b${l.n}`, s: 'c14cx_bat', x, y, z: 2 + Math.sin(u * 3.14) }); } else {
        out.push({ id, s: l.lit ? (l.t < 5000 ? 'c14cx_lan_low' : 'c14cx_lan_on') : 'c14cx_lan_off', x: l.x, y: l.y });
        if (l.heat > 0 && l.src) { const u = l.heat / L_HEAT; out.push({ id: `sp${l.n}`, s: 'c14cx_spark', x: l.src.x + (l.x - l.src.x) * u, y: l.src.y + (l.y - l.src.y) * u, z: 0.8 + Math.sin(u * 3.14) * 1.4 }); }
      }
    }
    for (const h of Q.hand) if (h.rest <= 0) out.push({ id: `h${h.n}`, s: 'c14cx_hand', x: h.x, y: h.y + 0.02, z: 0.1 + Math.abs(Math.sin(g.t / 260)) * 0.2 });
    return out;
  },
  hud(g, k, s) {
    const Q = g.st.set;
    if (!Q || !s) return {};
    const S = LAMP_POS.st[Q.i];
    if (!inBox(S.box, s)) return {};
    const mine = Q.l.some((l) => l.on === s.id), lit = Q.l.filter((l) => l.lit), loose = lit.filter((l) => l.t < L_LIVE), n = `街灯 ${[0, 1, 2].filter((i) => has(g, 'lamp', i)).length}/3`;
    const front = [...lit, { x: S.from.x + 0.5, y: S.from.y + 0.5, d: FAR[Q.i](S.start) }].sort((a, b) => (a.d ?? FAR[Q.i](a)) - (b.d ?? FAR[Q.i](b)))[0];
    const bar = loose.length ? { g: Math.min(...loose.map((l) => l.t)) / L_LIVE, c: '#ffb03a' } : {};
    return { t: '火を、次の街灯へ', n, ...bar, s: mine ? (reaches(Q, putAt(Q, s)) ? 'ここなら、火が届く。Aで置こう' : dist(front, s) < 4.6 ? '壁のかげで、火が届かない。\n火の見える所まで、もどろう' : `火から遠すぎる。${arrowTo(s, front)}　5歩くらいまで`) : `街灯は ${arrowTo(s, at(S.to))}　ランタンを持って、先に置こう。\n手ぶらでAなら、こうもりが運んでくれる` };
  },
};

// ═════════════ 風 ═════════════
export const F_SLIDE = 4, F_SPEED = 8, F_WARN = 1500, F_SIGH = 3, F_HOME = 7000;
const kiteCells = (q) => { const o = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) o.push([q.x + x, q.y + y]); return o; };
const onKite = (q, s) => s.x >= q.x && s.y >= q.y && s.x < q.x + 3 && s.y < q.y + 3;
export function freeSky(box, x, y, others = []) {
  if (x < box[0] || y < box[1] || x + 2 > box[2] || y + 2 > box[3]) return false;
  for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) if (WIND_ROWS[y + b][x + a] !== 'v') return false;
  return !others.some((o) => Math.abs(o.x - x) < 3 && Math.abs(o.y - y) < 3);
}
export const sheltered = (q) => { for (let b = 1; b <= 4; b++) for (let a = 0; a < 3; a++) if ('ob'.includes(WIND_ROWS[q.y - b]?.[q.x + a])) return true; return false; };
const wind = {
  map: C14C_MAP.wind, want: running('wind'), perHud: true,
  init(g) { g.st = { k: WIND_POS.st.map((S) => S.kites.map((p, n) => ({ n, ...p, hx: p.x, hy: p.y, idle: 0 }))), bell: new Set(), t: WIND_POS.st.map((S) => S.sigh), warn: false, cool: new Map() }; },
  liveFor: (g, s) => WIND_POS.rooms.every((r) => !inBox([r[0], r[1], r[2], r[3] + 1], s)),
  kites: (g) => WIND_POS.st.flatMap((_, i) => (has(g, 'wind', i) ? [] : g.st.k[i].map((q) => ({ q, i })))),
  open(g) { return wind.kites(g).flatMap(({ q }) => kiteCells(q)); },
  slide(g, k, i, q, dx, dy, max) {
    const others = g.st.k[i].filter((o) => o !== q), box = WIND_POS.st[i].box;
    let n = 0;
    while (n < max && freeSky(box, q.x + dx * (n + 1), q.y + dy * (n + 1), others)) n++;
    if (!n) return 0;
    const riders = g.people.filter((s) => onKite(q, s));
    q.x += dx * n; q.y += dy * n; q.idle = 0;
    for (const s of riders) {
      const x = s.x + dx * n, y = s.y + dy * n;
      if (s.busy || !k.run([['ride', [[x, y]], F_SPEED], ['sync'], ['call', async (run) => { if (run.init.map === g.map) run.world.placeSession(run.init, g.map, x, y, run.init.dir, true); }]], s)) k.put(s, x, y, s.dir);
    }
    // 風鈴
    if (WIND_POS.st[i].bells) WIND_POS.st[i].bells.forEach((b, n2) => { if (!g.st.bell.has(n2) && b.x >= q.x - 1 && b.x <= q.x + 3 && b.y >= q.y - 1 && b.y <= q.y + 3) { g.st.bell.add(n2); k.tone([784, 988, 1175][n2], 1.2); k.pop(b.x + 0.5, b.y, 'ちりーん…', 1500); k.say(g.st.bell.size < 3 ? `風鈴が鳴った！（${g.st.bell.size}/3）` : '三つとも鳴った！　上のがけへ！', 2600); } });
    return n;
  },
  tick(g, dt, k) {
    const st = g.st;
    WIND_POS.st.forEach((S, i) => {
      if (has(g, 'wind', i)) { // 橋が かかった 時に 空の 上に いた 人は、上の がけへ
        for (const s of k.parts) if (inBox(S.box, s) && WIND_ROWS[Math.floor(s.y)]?.[Math.floor(s.x)] === 'v' && !S.bridge.includes(Math.floor(s.x))) k.put(s, S.back.x + 0.5, S.goal - 0.5, 'up');
        return;
      }
      const here = g.people.some((s) => inBox([S.box[0], S.goal - 3, S.box[2], S.box[3] + 3], s));
      for (const q of st.k[i]) {
        const on = g.people.some((s) => onKite(q, s));
        q.idle = on || (q.x === q.hx && q.y === q.hy) ? 0 : q.idle + dt;
        if (q.idle > F_HOME && freeSky(S.box, q.hx, q.hy, st.k[i].filter((o) => o !== q))) { Object.assign(q, { x: q.hx, y: q.hy, idle: 0 }); k.pop(q.x + 1.5, q.y + 1.5, 'するする…', 900); }
      }
      // ため息
      if (S.sigh && here) {
        st.t[i] -= dt;
        if (st.t[i] < F_WARN && !st.warn) { st.warn = true; k.sfx('wind'); k.say('「はあ…」　上から、ため息が来る！\n岩の後ろなら、流されない', F_WARN + 900); }
        if (st.t[i] <= 0) {
          st.t[i] = S.sigh; st.warn = false; k.sfx('wind');
          for (const q of [...st.k[i]].sort((a, b) => b.y - a.y)) { if (q.x === q.hx && q.y === q.hy) continue; if (sheltered(q)) k.pop(q.x + 1.5, q.y + 1.5, 'セーフ！', 900); else if (wind.slide(g, k, i, q, 0, 1, F_SIGH)) k.pop(q.x + 1.5, q.y, 'うわあ！', 900); }
        }
      }
      // 空の 上に とりのこされた 人は がけへ
      for (const s of k.parts) {
        if (!inBox(S.box, s) || st.k[i].some((q) => onKite(q, s)) || WIND_ROWS[Math.floor(s.y)]?.[Math.floor(s.x)] !== 'v') continue;
        k.put(s, S.back.x + 0.5, S.back.y + 0.5, 'up');
      }
      if (st.end?.i === i || (k.parts.some((s) => s.y < S.goal + 1 && s.y > S.goal - 3 && s.x > 6 && s.x < 38) && (!S.bells || st.bell.size >= 3))) clear(g, k, 'wind', i, { x: 21, y: S.goal });
      else if (S.bells && k.parts.some((s) => s.y < S.goal + 1) && !(st.tell > g.t)) { st.tell = g.t + 6000; k.say(`風鈴が、まだねむっている（${st.bell.size}/3）\n凧で、そばを通ってみよう`, 3200); }
    });
  },
  use(g, s, p, k) {
    const st = g.st;
    if ((st.cool.get(s.id) || 0) > g.t) return true;
    const [dx, dy] = AHEAD[s.dir] || [0, 0], l = wind.kites(g);
    let e = l.find(({ q }) => onKite(q, s));
    if (!e) { // がけの 上から、前に ある 凧を あおぐ
      e = l.filter(({ q }) => { const cx = q.x + 1.5 - s.x, cy = q.y + 1.5 - s.y, f = cx * dx + cy * dy, side = Math.abs(cx * dy) + Math.abs(cy * dx); return f > 0 && f < 8 && side < 1.8; }).sort((a, b) => dist({ x: a.q.x + 1.5, y: a.q.y + 1.5 }, s) - dist({ x: b.q.x + 1.5, y: b.q.y + 1.5 }, s))[0];
      if (!e) return false;
    }
    st.cool.set(s.id, g.t + 300);
    const n = wind.slide(g, k, e.i, e.q, dx, dy, F_SLIDE);
    k.sfx(n ? 'wind' : 'miss');
    k.pop(s.x, s.y, n ? 'ぶわっ！' : '引っかかった…', 700);
    return true;
  },
  objs(g) {
    const out = [];
    for (const { q, i } of wind.kites(g)) {
      const r = g.people.find((s) => onKite(q, s)), x = q.x + 1.5, y = q.y + 1.5;
      out.push({ id: `k${i}_${q.n}`, s: `c14cx_f_kite${q.n + 1}`, x, y, ...(r && r.busy === 'script' ? { on: r.id, ox: x - r.x, oy: y - r.y } : {}) });
    }
    g.st.bell.forEach((n) => { const b = WIND_POS.st[2].bells[n]; out.push({ id: `bl${n}`, s: 'mon:qv_f_ring', x: b.x + 0.5, y: b.y + 0.9 }); });
    return out;
  },
  hud(g, k, s) {
    if (!s) return {};
    const i = WIND_POS.st.findIndex((S, n) => !has(g, 'wind', n) && inBox([S.box[0], S.goal - 1, S.box[2], S.box[3] + 5], s));
    if (i < 0) return {};
    const S = WIND_POS.st[i], on = g.st.k[i].some((q) => onKite(q, s));
    const near = g.st.k[i].slice().sort((a, b) => dist({ x: a.x + 1.5, y: a.y + 1.5 }, s) - dist({ x: b.x + 1.5, y: b.y + 1.5 }, s))[0];
    const bell = S.bells && g.st.bell.size < 3 ? S.bells.filter((_, n) => !g.st.bell.has(n)).sort((a, b) => dist(a, s) - dist(b, s))[0] : null;
    const bar = S.sigh ? { g: 1 - g.st.t[i] / S.sigh, c: g.st.t[i] < F_WARN ? '#ff7a5a' : '#9ad0f8' } : {};
    return { t: '凧で、谷を渡る', n: S.bells ? `風鈴 ${g.st.bell.size}/3` : '', ...bar, s: on ? `${bell ? `風鈴は ${arrowTo(s, at(bell))}　` : ''}向いた方へAで、うちわ！\n凧が、そっちへすべる` : `${arrowTo(s, { x: near.x + 1.5, y: near.y + 1.5 })}　凧に乗ってみよう` };
  },
};

// ═════════════ より道 a12 ころころ、どんぐり大行進（小学生の 出番）═════════════
//   坂の 上（北）から どんぐりが 転がって くる。走って さわると 受け止める。いがぐりに さわると 3つ 落とす。大どんぐりは はやくて 3つぶん
//   小学生の 系統の 人は 手が 広く、いがぐりを 平気で つかむ。下まで 転がった 物は また 上から 来る（負けは ない）
export const A12 = { x0: 15.5, x1: 22.5, y0: 21.4, y1: 30.4, need: 18, more: 5 };
const a12 = {
  map: QV_MEET_C14C[1].map,
  want: (c, os) => !!c.flags?.[qvFlag.on('a12')] || os.qvAgain === 'a12',
  init(g) { g.st = { ph: 'idle', l: [], n: 0, got: 0, next: 0 }; },
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph === 'go') return;
    g.st = { ph: 'go', l: [], n: 0, got: 0, next: 1200, need: A12.need + A12.more * (Math.max(1, g.people.length) - 1), dizzy: new Map(), pro: k.line('schoolkid')?.name };
    k.sfx('horn'); k.say('坂の上から、来るよー！', 2000);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph !== 'go') return;
    st.next -= dt;
    if (st.next <= 0 && st.l.length < 12) {
      const r = k.rng.next(), t = r < 0.22 ? 'iga' : r < 0.32 ? 'big' : 'don';
      st.next = 850 / Math.sqrt(Math.max(1, g.people.length));
      st.l.push({ n: ++st.n, t, x: A12.x0 + k.rng.next() * (A12.x1 - A12.x0), y: A12.y0, v: t === 'big' ? 3.6 : 1.9 + k.rng.next() * 1.1, w: k.rng.next() * 6 });
    }
    const kid = (s) => jobLine(['schoolkid']).has(s.char.job);
    st.l = st.l.filter((o) => {
      o.y += o.v * dt / 1000;
      if (o.t === 'big') o.x = Math.max(A12.x0, Math.min(A12.x1, o.x + Math.sin(g.t / 260 + o.w) * 3.4 * dt / 1000));
      const s = k.parts.find((q) => !(st.dizzy.get(q.id) > g.t) && Math.hypot(q.x - o.x, q.y - o.y) < (kid(q) ? 1.05 : 0.8));
      if (s) {
        if (o.t === 'iga' && !kid(s)) { st.got = Math.max(0, st.got - 3); st.dizzy.set(s.id, g.t + 1100); k.sfx('miss'); k.pop(s.x, s.y, 'いてててっ！', 1000); return false; }
        const v = o.t === 'big' ? 3 : 1;
        st.got += v; k.tone([523, 587, 659, 784, 880][st.got % 5], 0.2); k.pop(s.x, s.y, o.t === 'iga' ? '平気、平気！' : o.t === 'big' ? '大どんぐり！' : `${st.got}`, 700);
        return false;
      }
      return o.y < A12.y1;
    });
    if (st.got >= st.need) { st.ph = 'end'; st.l = []; k.finish(a12End(st.pro)); }
  },
  objs: (g) => g.st.l.map((o) => ({ id: `d${o.n}`, s: { don: 'c14cx_don', big: 'c14cx_bigdon', iga: 'c14cx_iga' }[o.t], x: o.x, y: o.y, z: 0.05 + Math.abs(Math.sin(o.y * 2.6 + o.w)) * 0.35 })),
  hud(g) { const st = g.st; return st.ph !== 'go' ? {} : { t: 'どんぐり大行進', n: `${Math.min(st.got, st.need)}/${st.need}`, g: Math.min(1, st.got / st.need), c: '#d8a04a', s: 'どんぐりに、体でさわろう！\n緑のいがぐりは、よけよう' }; },
};

addScenes(Object.fromEntries(Object.entries({ water, bread, lamp, wind }).map(([k, d]) => [`c14c_${k}`, d])));
if (PART4_C14C_OPEN) addScenes({ a12 });
export const PLAYS14C = { water, bread, lamp, wind };

// ───── どこで だれが 何を して いるか（四つの 国の 道・町に いる 人へ。world.js の snap → client/c14c-view.js）─────
//   [[できたか, [名前], 戦って いるか], ×4]。1人で 遊んで いる 時・幕の 外では 出さない
const PLACE = new Map(C14C_KEYS.flatMap((k) => [[C14C_MAP[k], k], [C14C_TOWN[k], k]]));
export function c14cBoard(world, s) {
  if (!PLACE.has(s.map) && s.map !== 'c14a_town') return null;
  const F = world.worldFlags(s);
  if (!F[C14C.start] || F[C14C.act3]) return null;
  const p = partyOf(world, s);
  if (!p || p.members.length < 2) return null;
  return C14C_KEYS.map((k) => {
    const l = p.members.map((id) => world.sessions.get(id)).filter((m) => m?.inWorld && PLACE.get(m.map) === k);
    return [F[C14C_HOSHI[k]] ? 1 : 0, l.map((m) => m.char.name), l.some((m) => m.battleId) ? 1 : 0];
  });
}
// ───── ほかの 組へ とどく いい事（その 国の ほしがりが 終わった 時。data/story-c14c.js の 場面から）─────
C14C_HOOKS.share = shareGift14c;
const healSome = (c) => { const m = computeStats(c).maxHp; if (c.hp > 0) c.hp = Math.min(m, c.hp + Math.round(m * 0.5)); };
export function shareGift14c(world, owner, key, text, heal) {
  const p = partyOf(world, owner), ids = p ? p.members : [owner.id];
  for (const id of ids) {
    const m = world.sessions.get(id);
    if (!m?.inWorld || !C14C_KEY_OF_MAP[m.map] || C14C_KEY_OF_MAP[m.map] === key) continue;
    const fight = m.battleId && world.battles.get(m.battleId)?.battle;
    if (fight) c14cBoon(fight, key); // ほしがりと 戦って いる とちゅうの 組（ほかの 戦いでは 何も しない・同じ 国は 1回）
    if (heal && !m.battleId) { healSome(m.char); tellHurt(world, m); }
    world.send(m, { t: 'toast', sfx: 'heal', text });
  }
}
