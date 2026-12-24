// 第146回 A班: 第4部 第3章 第2幕の、50年前の 祭りの 遊び 4つ（しくみは qv-scenes.js・話は data/story-c14b-fair.js）
// ※ ネタバレ注意（docs/plan-part4.md の 17）
//   場面は 村に 1つ（id 'c14b_fair'）。中で 四つの 遊びが べつべつに 動く（家族が 分かれて 同時に できる）。始まって いる 遊びは しるし C14B_PLAY
//   ・水 … 井戸の 水がめを かかえて、大きな 水さしへ。走ると こぼれる・おどって いる 人に ぶつかると こぼれる。何回でも くめる（失敗は ない）
//   ・パン … かごから 取って、手を あげて いる 人の 近くで なげる。持ったままだと 熱くて はねる（落ちた パンは ネズミが もらう）。家族に さわると 手わたし
//   ・明かり … 種火や、もう ともった ちょうちんから 火を もらって、次の ちょうちんへ。風が ふく 間は 止まって 守る。火は 分けても へらない（家族に さわると 2つに ふえる）
//   ・風 … 4つの 風車を 回す。しばらくすると 止まる。4つ そろって 回ると 大きな 風
import { C14B, C14B_VERSE, PART4_C14B_OPEN } from '../maps/c14b-flags.js';
import { C14B_MAP, C14B_MARK, C14B_PLAY, C14B_ART } from '../maps/c14b-names.js';
import { TOWN_POS14B as P } from '../maps/c14b-rows.js';
import { FAIR_DONE, STALL_END } from '../data/story-c14b-fair.js';
import { a10End } from '../data/quests-v2-scripts.js';
import { QV_MEET_C14B } from '../data/quests-v2.js';
import { addScenes, pick, arrowTo } from './qv-scenes.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nameOf = (s) => s.char.name;
const KID = Object.fromEntries(Object.entries(P.kids).map(([k, p]) => [k, at(p)]));
const NEAR_END = 9; // おわりの 話を いっしょに 見る きょり

// 歩いて いるか 走って いるか（さいごの 0.5びょうの 動き。歩き 4.6・走り 6.2 マス/びょう）
export const RUN_LINE = 5.4;
function pace(st, s, t) {
  const h = (st.pace ||= new Map()), l = h.get(s.id) || [];
  l.push([t, s.x, s.y]);
  while (l.length > 2 && t - l[0][0] > 500) l.shift();
  h.set(s.id, l);
  const [t0, x0, y0] = l[0], dt = t - t0;
  return dt < 250 ? 0 : Math.min(9, Math.hypot(s.x - x0, s.y - y0) / (dt / 1000));
}

// ═════════════ 水がめ ═════════════
export const W_WELL = at({ x: P.well.x, y: P.well.y }), W_JUG = at(P.jug);
export const W_LEAST = 0.4; // どんなに 走っても、この くらいは のこる（いつかは いっぱいに なる）
export const W_POUR = 0.5; // いっぱいの 水がめ 1つで 水さしの 半分
const DANCERS = [{ x: 17, y: 24, w: 1.6, p: 0 }, { x: 22, y: 23.6, w: 1.9, p: 2.1 }, { x: 27, y: 24, w: 1.6, p: 4.2 }];
const dancerAt = (d, t) => ({ x: d.x + Math.cos(t / 900 + d.p) * 0.5, y: d.y + Math.sin(t / 900 + d.p) * d.w });
const water = {
  init: () => ({ jug: 0, jars: [0, 1, 2].map((i) => ({ i, on: null, v: 1, lock: 0 })) }),
  tick(st, dt, k, g) {
    for (const j of st.jars) {
      j.lock = Math.max(0, j.lock - dt);
      if (!j.on) continue;
      const s = k.parts.find((q) => q.id === j.on);
      if (!s) { if (!g.people.some((q) => q.id === j.on)) Object.assign(j, { on: null, v: 1 }); continue; }
      const v = pace(st, s, g.t);
      if (v > RUN_LINE) { j.v = Math.max(W_LEAST, j.v - 0.32 * dt / 1000); if (!j.say) { j.say = 1600; k.sfx('splash'); k.pop(s.x, s.y, 'ちゃぷっ！', 900); } }
      j.say = Math.max(0, (j.say || 0) - dt);
      for (const d of DANCERS) if (!j.lock && dist(dancerAt(d, g.t), s) < 0.75) { j.lock = 1500; j.v = Math.max(W_LEAST, j.v - 0.2); k.sfx('splash'); k.pop(s.x, s.y, 'おっとっと！', 1000); }
      if (dist(s, W_JUG) < 1.7) {
        const add = j.v * W_POUR;
        Object.assign(j, { on: null, v: 1, lock: 500 });
        st.jug = Math.min(1, st.jug + add);
        k.sfx('splash');
        k.pop(W_JUG.x, W_JUG.y, add > 0.42 ? 'ざばーっ！' : add > 0.2 ? 'ざばっ' : 'ちょろっ', 1200);
        if (st.jug >= 0.98) return true;
        k.say(`水さし、${Math.round(st.jug * 100)}％！　もう一回、くんでこよう`);
      }
    }
    return false;
  },
  use(st, s, p, k) {
    if (st.jars.some((j) => j.on === s.id)) { k.pop(s.x, s.y, '重い…！', 700); return true; }
    if (!pick([W_WELL], s, p, 1.5)) return false;
    const j = st.jars.find((q) => !q.on);
    if (!j) return false;
    Object.assign(j, { on: s.id, v: 1, lock: 800 });
    k.sfx('splash'); k.pop(s.x, s.y, 'よいしょ！', 900);
    return true;
  },
  objs(st, g) {
    const out = DANCERS.map((d, i) => ({ id: `dn${i}`, s: `c14b_fair_${['12b', '2c', '7c'][i]}`, ...dancerAt(d, g.t), d: Math.cos(g.t / 900 + d.p) > 0 ? 'down' : 'up' }));
    const j = st.jars.find((q) => q.on), s = j && g.people.find((q) => q.id === j.on);
    for (const q of st.jars) { const h = q.on && g.people.find((o) => o.id === q.on); if (h) out.push({ id: `jar${q.i}`, s: `c14bx_jar_${q.v > 0.66 ? 2 : q.v > 0.3 ? 1 : 0}`, x: h.x, y: h.y, z: 0.85, on: h.id }); }
    // 小さな 子は、水がめの うしろを おさえて ついて くる
    const back = s && { up: [0, 0.8], down: [0, -0.7], left: [0.8, 0.05], right: [-0.8, 0.05] }[s.dir || 'down'];
    out.push({ id: 'kw', s: C14B_ART.king.water, x: s ? s.x + back[0] : KID.water.x, y: s ? s.y + back[1] : KID.water.y, d: s?.dir || 'down' });
    return out;
  },
  hud(st, s) {
    const j = st.jars.find((q) => q.on === s?.id), n = `水さし ${Math.round(st.jug * 100)}％`;
    if (j) return { t: '水がめ', n, g: j.v, c: j.v > 0.66 ? '#6ac0ff' : j.v > 0.3 ? '#ffd86a' : '#ff7a5a', s: `${arrowTo(s, W_JUG)}　大きな水さしへ。走ると、こぼれる！` };
    return { t: '水がめ運び', n, s: `${s ? arrowTo(s, W_WELL) : ''}　井戸で、水がめを持とう` };
  },
};

// ═════════════ パン ═════════════
export const B_BASKET = at(P.oven);
export const B_GOAL = 6, B_HOT = 6500, B_REACH = 3.6;
// 落とす たびに、次の パンは 少しずつ さめて いる（1回に 1.5びょう・+7.5びょう まで。小さい 子でも 遠くの 人まで 歩いて 届く。風車と 同じ 考え）
export const bHot = (st) => B_HOT + Math.min(7500, (st.drop || 0) * 1500);
// 手を あげる 人（近く → 遠く。食卓の まわりの 通り道）
export const B_FOLK = [{ x: 18, y: 16 }, { x: 25, y: 16 }, { x: 28, y: 11 }, { x: 22, y: 23 }, { x: 13, y: 22 }, { x: 29, y: 22 }, { x: 20, y: 10 }, { x: 17, y: 24 }].map(at);
const bread = {
  init: (k) => ({ n: 0, hold: new Map(), fly: [], ask: [], bag: k.rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]), rat: null }),
  tick(st, dt, k, g) {
    const want = Math.min(3, Math.max(1, g.people.filter((s) => dist(s, B_BASKET) < 22).length), B_GOAL - st.n - st.fly.length);
    while (st.ask.length < want) { if (!st.bag.length) st.bag = k.rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !st.ask.some((a) => a.i === i))); st.ask.push({ i: st.bag.shift(), t: 0 }); }
    for (const a of st.ask) { a.t -= dt; if (a.t <= 0) { a.t = 1500; k.pop(B_FOLK[a.i].x, B_FOLK[a.i].y, k.rng.pick(['こっち、こっち！', 'はーい！', 'ここ！', 'ください！']), 1000); } }
    for (const [sid, h] of [...st.hold]) {
      const s = k.parts.find((q) => q.id === sid);
      if (!s) { if (!g.people.some((q) => q.id === sid)) st.hold.delete(sid); continue; }
      h.t -= dt; h.lock = Math.max(0, h.lock - dt);
      if (!h.lock) { // 家族に 手わたし（冷める）
        const to = k.parts.find((q) => q !== s && dist(q, s) < 0.8 && !st.hold.has(q.id));
        if (to) { st.hold.delete(sid); st.hold.set(to.id, { t: bHot(st), lock: 1500 }); k.sfx('item'); k.pop(to.x, to.y, `${nameOf(to)}、パス！`, 900); continue; }
      }
      if (h.t <= 0) {
        st.hold.delete(sid);
        st.drop = (st.drop || 0) + 1;
        st.rat = { x: s.x, y: s.y, t: 2200 };
        k.sfx('fire'); k.pop(s.x, s.y, 'あちちっ！', 1000);
        k.say('パンが、はねて落ちた！\n…ネズミが、おいしそうに、もらっていった');
      }
    }
    if (st.rat && (st.rat.t -= dt) <= 0) st.rat = null;
    for (const f of st.fly) {
      f.t += dt;
      if (f.t < 520) continue;
      f.done = true; st.n++;
      k.sfx('item'); k.pop(B_FOLK[f.to].x, B_FOLK[f.to].y, k.rng.pick(['ナイスパス！', 'あつあつ！', 'ありがとう！', 'うまい！']), 1100);
    }
    st.fly = st.fly.filter((f) => !f.done);
    return st.n >= B_GOAL;
  },
  use(st, s, p, k) {
    const h = st.hold.get(s.id);
    if (h) {
      const a = st.ask.map((q) => ({ q, d: dist(B_FOLK[q.i], s) })).sort((x, y) => x.d - y.d)[0];
      if (!a || a.d > B_REACH) { k.pop(s.x, s.y, 'まだ、遠い！', 700); return true; }
      st.hold.delete(s.id); st.ask = st.ask.filter((q) => q !== a.q);
      st.fly.push({ x: s.x, y: s.y, to: a.q.i, t: 0, id: (st.seq = (st.seq || 0) + 1) });
      k.sfx('step');
      return true;
    }
    if (!pick([B_BASKET], s, p, 1.6) || st.n + st.fly.length + st.hold.size >= B_GOAL + 2) return false;
    st.hold.set(s.id, { t: bHot(st), lock: 900 });
    k.sfx('item'); k.pop(s.x, s.y, 'あつっ！', 800);
    return true;
  },
  objs(st, g) {
    const out = [{ id: 'kb', s: C14B_ART.king.bread, ...KID.bread }, { id: 'bk', s: 'c14bx_basket', x: B_BASKET.x, y: B_BASKET.y }];
    for (const a of st.ask) out.push({ id: `af${a.i}`, s: `c14b_fair_${(a.i % 10) + 1}`, ...B_FOLK[a.i], z: a.t > 1150 ? 0.18 : 0 });
    for (const [sid] of st.hold) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `hb${sid}`, s: 'c14bx_bread', x: s.x, y: s.y, z: 1.3, on: sid }); }
    for (const f of st.fly) { const t = Math.min(1, f.t / 520), q = B_FOLK[f.to]; out.push({ id: `fb${f.id}`, s: 'c14bx_bread', x: f.x + (q.x - f.x) * t, y: f.y + (q.y - f.y) * t, z: 1 + Math.sin(t * Math.PI) * 1.6 }); }
    if (st.rat) out.push({ id: 'rt', s: 'c14ax_mz_bread', x: st.rat.x + (2200 - st.rat.t) / 700, y: st.rat.y, d: 'right' });
    return out;
  },
  hud(st, s) {
    const n = `${st.n}/${B_GOAL}`, h = st.hold.get(s?.id);
    if (h) { const a = st.ask.map((q) => B_FOLK[q.i]).sort((x, y) => dist(x, s) - dist(y, s))[0], d = a && dist(a, s); return { t: '熱々のパン', n, g: Math.min(1, h.t / bHot(st)), c: h.t < 2200 ? '#ff5a3a' : '#ffc04a', s: d <= B_REACH ? '今だ！　投げろ！' : `${a ? arrowTo(s, a) : ''}　手をあげている人の近くへ` }; }
    return { t: 'パンの、投げわたし', n, s: `${s ? arrowTo(s, B_BASKET) : ''}　かごから、パンを取ろう` };
  },
};

// ═════════════ 明かり ═════════════
export const L_TORCH = at(P.torch), L_LAMPS = P.lanterns.map(at);
export const L_FIRE = 6500, L_WARN = 1500, L_GUST = 1300, L_CALM = 7000;
const lamp = {
  init: () => ({ lit: L_LAMPS.map(() => false), fire: new Map(), wind: L_CALM }),
  tick(st, dt, k, g) {
    st.wind -= dt;
    if (st.wind <= -L_GUST) st.wind = L_CALM;
    const gust = st.wind <= 0, warn = st.wind > 0 && st.wind < L_WARN;
    if (warn && !st.w) { st.w = true; k.sfx('wind'); k.say('ひゅう…　風が、来る！　止まって、火を守ろう！', L_WARN + L_GUST); }
    if (!warn && !gust) st.w = false;
    for (const s of k.parts) {
      const v = pace(st, s, g.t);
      const f = st.fire.get(s.id);
      if (f) {
        f.t -= dt;
        // 風が ふいて から、少し 待って あげる（文を 読んで 止まるまで）
        if (gust && st.wind < -350 && v > 1.2) { st.fire.delete(s.id); k.sfx('miss'); k.pop(s.x, s.y, 'ふっ…', 900); k.say('火が、消えてしまった。\nともっている所から、もう一度、もらおう'); continue; }
        if (f.t <= 0) { st.fire.delete(s.id); k.pop(s.x, s.y, '燃えつきた…', 900); continue; }
      }
      const has = () => st.fire.has(s.id);
      const give = (t) => { if (!has()) { k.sfx('fire'); k.pop(s.x, s.y, 'ぽっ', 700); } st.fire.set(s.id, { t }); };
      if (dist(s, L_TORCH) < 1.5) give(L_FIRE);
      L_LAMPS.forEach((l, i) => {
        if (dist(s, l) > 1.5) return;
        if (st.lit[i]) give(L_FIRE);
        else if (has()) { st.lit[i] = true; give(L_FIRE); k.tone(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11][i] / 12), 0.5); k.pop(l.x, l.y - 0.8, 'ともった！', 1100); }
      });
      // 火は 分けても へらない: 家族に さわると 2つに ふえる
      if (has()) for (const q of k.parts) if (q !== s && !st.fire.has(q.id) && dist(q, s) < 0.8) { st.fire.set(q.id, { t: L_FIRE }); st.fire.set(s.id, { t: L_FIRE }); k.sfx('fire'); k.pop(q.x, q.y, '火が、二つに！', 1100); }
    }
    for (const id of [...st.fire.keys()]) if (!g.people.some((s) => s.id === id)) st.fire.delete(id);
    return st.lit.every(Boolean);
  },
  use: () => false,
  objs(st, g) {
    const out = [{ id: 'kl', s: C14B_ART.king.lamp, ...KID.lamp }, { id: 'tc', s: 'c14bx_torch', x: L_TORCH.x, y: L_TORCH.y }];
    st.lit.forEach((on, i) => { if (on) out.push({ id: `lf${i}`, s: 'c14bx_fire', x: L_LAMPS[i].x, y: L_LAMPS[i].y + 0.05, z: 1.1 }); });
    for (const [sid, f] of st.fire) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `hf${sid}`, s: 'c14bx_fire', x: s.x, y: s.y, z: 1.25, on: sid, k: 0.55 + 0.45 * Math.min(1, f.t / L_FIRE * 1.4) }); }
    return out;
  },
  hud(st, s) {
    const n = `${st.lit.filter(Boolean).length}/${L_LAMPS.length}`, f = st.fire.get(s?.id);
    const gust = st.wind <= 0, warn = st.wind > 0 && st.wind < L_WARN;
    if (f) { const to = L_LAMPS.filter((_, i) => !st.lit[i]).sort((a, b) => dist(a, s) - dist(b, s))[0]; return { t: '火のついた、ろうそく', n, g: f.t / L_FIRE, c: gust || warn ? '#8ad0ff' : '#ffb03a', s: gust || warn ? '風だ！　止まって、守ろう！' : `${to ? arrowTo(s, to) : ''}　次の、ちょうちんへ` }; }
    const from = [L_TORCH, ...L_LAMPS.filter((_, i) => st.lit[i])].sort((a, b) => (s ? dist(a, s) - dist(b, s) : 0))[0];
    return { t: 'ちょうちんに、火を', n, s: `${s ? arrowTo(s, from) : ''}　ともっている所で、火をもらおう` };
  },
};

// ═════════════ 風 ═════════════
export const M_MILLS = P.mills.map(at);
export const M_SPIN = 8500; // 1回で 回る 長さ（時間が たつと 少しずつ 長く なる … 小さい 子でも できる）
const NOTE = [523, 659, 784, 1047];
const wind = {
  init: () => ({ spin: M_MILLS.map(() => 0), t: 0 }),
  tick(st, dt) {
    st.t += dt;
    st.spin = st.spin.map((v) => Math.max(0, v - dt));
    return st.spin.every((v) => v > 0);
  },
  use(st, s, p, k) {
    const m = pick(M_MILLS, s, p, 1.35);
    if (!m) return false;
    const i = M_MILLS.indexOf(m);
    st.spin[i] = M_SPIN + Math.min(6000, Math.max(0, st.t - 30000) / 10);
    k.tone(NOTE[i], 0.6); k.pop(m.x, m.y - 0.6, 'くるくる！', 800);
    return true;
  },
  objs(st) {
    return [{ id: 'kz', s: C14B_ART.king.wind, ...KID.wind }, ...st.spin.flatMap((v, i) => (v > 0 ? [{ id: `ml${i}`, s: v > 2500 ? 'c14bx_whirl' : 'c14bx_whirl_slow', x: M_MILLS[i].x, y: M_MILLS[i].y + 0.05, z: 0.55 }] : []))];
  },
  hud(st, s) {
    const n = st.spin.filter((v) => v > 0).length;
    const to = s && M_MILLS.map((m, i) => ({ m, v: st.spin[i] })).sort((a, b) => a.v - b.v || dist(a.m, s) - dist(b.m, s))[0].m;
    const low = Math.min(...st.spin.filter((v) => v > 0), M_SPIN);
    return { t: '風車を、そろえて回す', n: `${n}/4`, ...(n ? { g: low / M_SPIN, c: low < 2500 ? '#ff7a5a' : '#6ad8b8' } : {}), s: `${to ? arrowTo(s, to) : ''}　止まる前に、次の風車へ！` };
  },
};

// ═════════════ 屋台（まとあて・早食い・太鼓）═════════════
//   1人ずつ・何度でも。屋台の 前で A（しらべる）を 押す だけ。はなれると やめる。はじめて できた 時・よく できた 時に 景品（1人 1つずつ）
export const STALLS = {
  mato: { t: 'まとあて', n: 6, at: at({ x: 39, y: 29 }) }, // 動く 光が まん中に 来た 時に 押す
  kui: { t: '早食い', n: 24, at: at({ x: 32, y: 29 }) }, // 10びょうの 間、何回も 押す
  taiko: { t: '太鼓', n: 10, at: at({ x: 12, y: 18 }) }, // どん の 時に 押す
};
const BEAT = 900;
const swing = (t, i) => (Math.sin(t / (620 - i * 45)) + 1) / 2;
const stall = {
  start(g, s, kind) { (g.st.stalls ||= new Map()).set(s.id, { kind, t: 0, i: 0, pt: 0, on: -1 }); },
  tick(g, dt, k) {
    for (const [sid, q] of g.st.stalls || []) {
      const s = g.people.find((p) => p.id === sid), D = STALLS[q.kind];
      if (!s || dist(s, D.at) > 3.2) { g.st.stalls.delete(sid); continue; }
      if (s.busy || s.away) continue;
      q.t += dt;
      if (q.kind === 'taiko' && Math.floor((q.t - 1200) / BEAT) !== q.b) { q.b = Math.floor((q.t - 1200) / BEAT); if (q.b >= 0 && q.b < D.n) k.sfx('tone:131:0.25'); }
      const end = q.kind === 'mato' ? q.i >= D.n : q.kind === 'kui' ? q.t >= 10000 : q.t >= 1200 + BEAT * D.n + 300;
      if (end) { g.st.stalls.delete(sid); k.run(STALL_END(q.kind, q.pt), s); }
    }
  },
  use(g, s, k) {
    const q = g.st.stalls?.get(s.id);
    if (!q) return false;
    if (q.kind === 'mato') {
      if (q.t < 350) return true;
      const v = Math.abs(swing(q.t, q.i) - 0.5), pt = v < 0.07 ? 2 : v < 0.18 ? 1 : 0;
      q.pt += pt; q.i++; q.t = 0;
      k.sfx(pt ? 'item' : 'miss'); k.pop(STALLS.mato.at.x, STALLS.mato.at.y - 0.8, pt === 2 ? 'ど真ん中！！' : pt ? 'あたり！' : 'すかっ', 800);
    } else if (q.kind === 'kui') {
      q.pt++;
      if (q.pt % 4 === 0) k.pop(s.x, s.y, ['もぐ！', 'もぐもぐ！', 'ごくん！'][(q.pt / 4) % 3], 500);
      if (q.pt % 6 === 0) k.sfx('step');
    } else {
      const x = (q.t - 1200) / BEAT, b = Math.round(x), off = Math.abs(x - b);
      if (b < 0 || b >= STALLS.taiko.n || b === q.on) return true;
      q.on = b;
      const pt = off < 0.14 ? 2 : off < 0.3 ? 1 : 0;
      q.pt += pt;
      if (pt) k.sfx('hit');
      k.pop(STALLS.taiko.at.x, STALLS.taiko.at.y - 1, pt === 2 ? 'どんっ！！' : pt ? 'どん' : '…ぽこ', 600);
    }
    return true;
  },
  hud(g, s) {
    const q = g.st.stalls?.get(s?.id);
    if (!q) return null;
    const D = STALLS[q.kind];
    if (q.kind === 'mato') return { t: D.t, n: `${q.pt}点　あと${D.n - q.i}`, g: swing(q.t, q.i), c: '#ffd86a', b: [0.32, 0.68], s: '真ん中に来たら、Aボタン！' };
    if (q.kind === 'kui') return { t: D.t, n: `${q.pt}口`, g: Math.min(1, q.pt / 40), c: q.pt >= D.n ? '#7ad86a' : '#ffb06a', s: `Aボタンを、連打！　残り${Math.max(0, Math.ceil((10000 - q.t) / 1000))}秒` };
    const x = (q.t - 1200) / BEAT, f = x < -0.5 ? 0 : (x + 0.5) % 1;
    return { t: D.t, n: `${q.pt}点`, g: f, c: '#ff8a6a', b: [0.36, 0.64], s: x < -0.5 ? '真ん中で、Aボタン！　よーい…' : 'どん！　どん！' };
  },
};

// ═════════════ まとめ ═════════════
const GAMES = { water, bread, lamp, wind };
export const FAIR_GAMES = Object.keys(GAMES);
const onNow = (c, k) => !!c.flags?.[C14B_PLAY[k]] && !c.flags?.[C14B_VERSE[k]] && !(k === 'wind' && c.flags?.c14b_w1);
// その 人が して いる 遊び: 持って いる 物 → いちばん 近い 遊びの 場所
const PLACE = { water: [W_WELL, W_JUG], bread: [B_BASKET, ...B_FOLK], lamp: [L_TORCH, ...L_LAMPS], wind: M_MILLS };
function gameOf(g, s) {
  const live = FAIR_GAMES.filter((k) => g.st[k]);
  if (live.length < 2 || !s) return live[0] || null;
  if (g.st.water?.jars.some((j) => j.on === s.id)) return 'water';
  if (g.st.bread?.hold.has(s.id)) return 'bread';
  if (g.st.lamp?.fire.has(s.id)) return 'lamp';
  const last = g.st.last?.get(s.id);
  const d = (k) => Math.min(...PLACE[k].map((p) => dist(p, s))) - (last === k ? 3 : 0);
  return live.sort((a, b) => d(a) - d(b))[0];
}
const fair = {
  map: C14B_MAP.town,
  want: (c) => !!c.flags?.[C14B.fair] && !c.flags?.[C14B_MARK.dusk],
  perHud: true,
  init(g) { g.st = { last: new Map(), ends: [] }; },
  cmd(g, name, run) { if (STALLS[name]) stall.start(g, run.init, name); },
  tick(g, dt, k) {
    const c = k.char();
    stall.tick(g, dt, k);
    for (const id of FAIR_GAMES) {
      if (!onNow(c, id)) { if (!g.st.ends.some((e) => e.id === id)) delete g.st[id]; continue; }
      g.st[id] ||= GAMES[id].init(k, g);
      if (g.st.ends.some((e) => e.id === id)) continue;
      if (GAMES[id].tick(g.st[id], dt, k, g)) g.st.ends.push({ id, t: 0 });
    }
    // できた 遊びの 話: その 近くに いる 人で 見る（1つずつ）
    const e = g.st.ends[0];
    if (!e) return;
    e.t += dt;
    if (e.t < 500) return;
    if (e.run) { if (k.char().flags?.[C14B_VERSE[e.id]] || !onNow(k.char(), e.id) || e.t > 60000) g.st.ends.shift(); else if (!g.people.some((s) => s.busy || s.battleId) && e.t - e.run > 3000) e.run = 0; return; }
    const spot = KID[e.id];
    const list = [...k.parts].sort((a, b) => dist(a, spot) - dist(b, spot));
    if (!list.length) return;
    const near = list.filter((s) => gameOf(g, s) === e.id || dist(s, list[0]) < NEAR_END);
    const look = [['look', spot.x, spot.y]];
    if (k.some([...look, ...FAIR_DONE[e.id](), ['look']], near.length ? near : [list[0]])) e.run = e.t;
  },
  objs(g) { return FAIR_GAMES.flatMap((k) => (g.st[k] ? GAMES[k].objs(g.st[k], g) : [])); },
  hud(g, k, s) { const w = stall.hud(g, s); if (w) return w; const id = gameOf(g, s); return id ? GAMES[id].hud(g.st[id], s) : {}; },
  use(g, s, p, k) {
    if (stall.use(g, s, k)) return true;
    const ids = FAIR_GAMES.filter((q) => g.st[q] && !g.st.ends.some((e) => e.id === q)).sort((a) => (a === gameOf(g, s) ? -1 : 1));
    for (const id of ids) if (GAMES[id].use(g.st[id], s, p, k)) { g.st.last.set(s.id, id); return true; }
    return false;
  },
  // 遊んで いる 間、その 国の 子は 場面の 絵に かわる
  hide: (g) => FAIR_GAMES.filter((k) => g.st[k]).map((k) => `c14b_kid_${k}`),
};

// ═════════════ a10 ハーベスタの、暴れなべ ═════════════
//   3つの 大なべの 熱が 上がって いく。近くで かき混ぜる（しらべる）と 下がる。ふきこぼれると 時間が のびる（失敗は ない）。45びょう
export const A10_MS = 45000;
const POT = (() => { const [x, y] = QV_MEET_C14B[1].spot; return [{ x: x - 3, y: y + 1 }, { x: x + 3, y: y + 1 }, { x, y: y + 4 }].map(at); })();
export const A10_POTS = POT;
const a10 = {
  map: QV_MEET_C14B[1].map,
  want: (c, os) => !!c.flags?.qa10s || os.qvAgain === 'a10',
  init(g) { g.st = { ph: 'idle', h: [0.2, 0.2, 0.2] }; },
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph === 'go') return;
    g.st = { ph: 'go', t: 0, bonus: 0, h: [0.35, 0.2, 0.05], pop: [0, 0, 0], v: [1, 1, 1], pro: k.line('cook')?.name };
    k.sfx('horn'); k.say('大なべを、かき混ぜに走れ！', 2200);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph !== 'go') return;
    st.t += dt;
    const n = Math.min(4, g.people.length), up = (0.1 + st.t / A10_MS * 0.07) * (0.75 + n * 0.25) * (k.nowLine('cook') ? 0.85 : 1);
    st.h = st.h.map((h, i) => {
      st.pop[i] = Math.max(0, st.pop[i] - dt);
      const v = h + up * st.v[i] * dt / 1000;
      if (v > 0.7 && !st.pop[i]) { st.pop[i] = 1200; k.pop(POT[i].x, POT[i].y - 0.8, v > 0.88 ? 'ふきこぼれるー！' : 'カタカタ…', 900); if (v > 0.88) k.sfx('buzz'); }
      if (v < 1) return v;
      st.bonus = Math.min(20000, st.bonus + 4000);
      k.sfx('splash'); k.pop(POT[i].x, POT[i].y, 'ぶしゅーっ！！', 1200); k.say('ふきこぼれた！　…少し、時間が長くなった');
      return 0.45;
    });
    if (Math.floor(st.t / 6000) !== st.turn) { st.turn = Math.floor(st.t / 6000); const hot = k.rng.int(0, 2); st.v = st.v.map((_, i) => (i === hot ? 1.7 : 0.8)); }
    if (st.t >= A10_MS + st.bonus) { st.ph = 'end'; k.finish(a10End(st.pro)); }
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'go') return false;
    const o = pick(POT, s, p, 1.5);
    if (!o) return false;
    const i = POT.indexOf(o);
    st.h[i] = Math.max(0, st.h[i] - 0.28);
    k.sfx('step'); k.pop(o.x, o.y, st.h[i] < 0.15 ? 'いい子、いい子' : 'ぐるぐる！', 500);
    return true;
  },
  objs(g) { return POT.map((p, i) => ({ id: `pot${i}`, s: g.st.ph === 'go' && g.st.h[i] > 0.7 ? 'c14bx_pot_hot' : 'c14bx_pot', x: p.x + (g.st.h[i] > 0.7 ? Math.sin(g.t / 30) * 0.05 : 0), y: p.y })); },
  hud(g) {
    const st = g.st;
    if (st.ph !== 'go') return {};
    const top = Math.max(...st.h), i = st.h.indexOf(top);
    return { t: '暴れなべ', n: `残り${Math.max(0, Math.ceil((A10_MS + st.bonus - st.t) / 1000))}秒`, g: top, c: top > 0.7 ? '#ff5a3a' : '#ffb04a', s: `${['左', '右', '手前'][i]}のなべが、熱い！　かき混ぜよう` };
  },
};
addScenes({ c14b_fair: fair, ...(PART4_C14B_OPEN ? { a10 } : {}) });

