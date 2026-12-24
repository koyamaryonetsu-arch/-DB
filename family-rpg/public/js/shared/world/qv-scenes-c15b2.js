// 第5部 第1章 第2幕の 攻めの クエストの 遊び 3つ（第151回 物語の 係。表は data/quests-c15b.js・話は quests-c15b-scripts.js・しくみは qv-scenes.js）
//   a21 首長の子と水遊び … ほっぺが ふくらむ → 光の 輪に 水が 飛ぶ（出れば ぬれない）→ ぷはーの 間に 水ぎわで お返し。3だん（子ども → 母さんも → 群れも）
//   a22 スタコラドリとかけっこ … 草の 海を 4周。1周目は 草で おそい・2周目からは 自分の 道で 速い。負けるたびに 相手が 少し ゆっくりに
//   a23 夜の草の灯り … 光る 虫は 走ると にげる・歩くと ついて くる。3つの 花へ 4ひきずつ
import { addScenes, arrowTo, pick } from './qv-scenes.js';
import { C15B_MAP } from '../maps/c15b-flags.js';
import { SEA_POS15B as P } from '../maps/c15b-rows.js';
import { END_C15B } from '../data/quests-c15b-scripts.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const want = (id) => (c, os) => !!c.flags?.[`q${id}s`] || os.qvAgain === id;
const ring = (c, r, id, s) => ({ id, s, x: c.x, y: c.y + 0.9, k: r / 1.9 }); // 地面の 輪（絵の まん中が c に）

// ═════════════ a21 水遊び ═════════════
export const BABY21 = { x: P.baby.x + 5.4, y: P.baby.y + 1.8 };
const MUM21 = { x: P.baby.x + 8, y: P.baby.y - 1 };
export const N21 = 6; // 1だんの 数
const ROUND21 = [{ n: 1, r: 1.5, aim: 1300, rest: 2300, say: '首長の子が、ほっぺを、ふくらませた！' }, { n: 2, r: 1.8, aim: 1300, rest: 2300, say: '母さん首長も、まざってきた！' }, { n: 3, r: 1.8, aim: 1400, rest: 2600, say: '群れのみんなも、ほっぺを、ふくらませた！' }];
const a21 = {
  map: C15B_MAP.sea, area: [BABY21.x - 13, BABY21.y - 11, 26, 24], want: want('a21'), perHud: true,
  init(g) { g.st = { ph: 'idle' }; },
  cmd(g, c, run, k) { if (c !== 'start' || g.st.ph === 'go') return; g.live = true; g.st = { ph: 'go', step: 'rest', t: 1200, n: 0, r: 0, aims: [], soak: new Map(), hit: new Set(), wet: 0 }; k.say(ROUND21[0].say, 2400); k.sfx('horn'); },
  tick(g, dt, k) {
    const st = g.st; if (st.ph !== 'go') return;
    const R = ROUND21[st.r], near = k.parts.filter((s) => dist(s, BABY21) < 11);
    for (const [id, t] of st.soak) { if (t - dt <= 0) st.soak.delete(id); else st.soak.set(id, t - dt); }
    st.t -= dt;
    if (st.t > 0) return;
    if (st.step === 'rest') {
      if (!near.length) { st.t = 500; return; }
      st.step = 'aim'; st.t = R.aim; st.hit.clear();
      st.aims = Array.from({ length: R.n }, (_, i) => { const s = near[(i + (st.turn = (st.turn || 0) + 1)) % near.length], a = k.rng.next() * 6.28, d = i < near.length ? 0 : 2.6; return { x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d }; });
      k.sfx('step'); k.pop(BABY21.x + 1.6, BABY21.y - 2.6, 'ぷくーっ', R.aim);
    } else if (st.step === 'aim') {
      st.step = 'rest'; st.t = R.rest; k.sfx('splash'); k.sfx('shake:120');
      for (const a of st.aims) { k.pop(a.x, a.y, 'ばしゃーっ！', 900); for (const s of near) if (Math.hypot(s.x - a.x, (s.y - a.y) / 0.72) < R.r) { st.soak.set(s.id, 1200); st.wet++; k.pop(s.x, s.y - 1, 'びしょびしょ！', 1100); } }
      st.aims = []; k.pop(BABY21.x + 1.6, BABY21.y - 2.6, 'ぷはー', 1300);
    }
  },
  use(g, s, p, k) {
    const st = g.st; if (st.ph !== 'go' || dist(s, BABY21) > 5.2) return false;
    if (st.step !== 'rest' || st.hit.has(s.id)) { k.pop(s.x, s.y - 0.9, st.step === 'aim' ? 'にげろ！' : '…', 400); return true; }
    if (st.soak.has(s.id)) { k.pop(s.x, s.y - 0.9, 'ぶるぶるっ', 500); return true; }
    st.hit.add(s.id); st.n++;
    k.sfx('splash'); k.pop(BABY21.x + 0.6, BABY21.y - 1.8, ['ばしゃっ！', 'ぴいっ！', 'ざぶん！', 'ぴいぴい！'][st.n % 4], 900);
    if (st.n < N21 * (st.r + 1)) return true;
    st.r++;
    if (st.r < ROUND21.length) { st.step = 'rest'; st.t = 2200; k.sfx('sparkle'); k.say(ROUND21[st.r].say, 2600); if (st.r === 1) k.pop(MUM21.x, MUM21.y - 3, 'ぷくーっ', 1600); return true; }
    st.ph = 'end'; k.finish(END_C15B.a21()); return true;
  },
  objs: (g) => [{ id: 'pd', s: 'c15bx_puddle', x: BABY21.x + 0.3, y: BABY21.y + 1.1 }, ...(g.st.ph === 'go' ? g.st.aims.map((a, i) => ring(a, ROUND21[g.st.r].r, `rg${i}`, 'c15bx_ring')) : [])],
  hud(g, k, s) {
    const st = g.st; if (st.ph !== 'go') return {};
    const n = `${st.n}/${N21 * ROUND21.length}`, a = s && st.aims.find((q) => dist(q, s) < ROUND21[st.r].r + 0.4);
    if (s && dist(s, BABY21) > 11) return { t: '水遊び', n, s: `${arrowTo(s, BABY21)}　首長の子の所へ行こう` };
    if (st.step === 'aim') return { t: 'ぷくーっ', n, g: st.t / ROUND21[st.r].aim, c: '#58c4ff', s: a ? 'ねらわれてる！　輪から出よう' : '水が、来るぞ！' };
    return { t: 'ぷはー', n, g: Math.min(1, st.t / ROUND21[st.r].rest), c: '#ffd23a', s: s && st.hit.has(s.id) ? 'いい一発！　次に備えよう' : s && dist(s, BABY21) > 5.2 ? `${arrowTo(s, BABY21)}　すぐそばへ走れ！` : '今だ！　水をかけ返そう' };
  },
};

// ═════════════ a22 かけっこ ═════════════
//   南の 空き地から、まん中の 深い 草を まわって もどる。目じるしの 輪を じゅんに 通る（だれか 1人が 通れば よい）。4周で 早かった ほうの 勝ち
export const COURSE22 = [{ x: 60, y: 72.5 }, { x: 60.5, y: 57 }, { x: 49.5, y: 51 }, { x: 43, y: 60 }, { x: 47.5, y: 74.5 }];
export const LAPS22 = 4;
const NEXT = COURSE22.length, GOAL22 = NEXT * LAPS22, NEAR22 = 2.4;
const speed22 = (st) => 5.5 - Math.min(3, st.lose) * 0.55; // 負けるたびに、相手が 少し ゆっくりに
const home22 = COURSE22[NEXT - 1];
const a22 = {
  map: C15B_MAP.sea, area: [38, 46, 28, 32], want: want('a22'), perHud: true,
  init(g) { g.st = { ph: 'idle', lose: 0 }; },
  cmd(g, c, run, k) {
    if (c !== 'start' || g.st.ph === 'go' || g.st.ph === 'ready') return;
    g.live = true; const lose = g.st.lose || 0;
    g.st = { ph: 'ready', t: 3000, cnt: 4, lose, n: 0, r: { x: home22.x + 1.4, y: home22.y - 1, n: 0 } };
    k.say('輪を、順番に通って、四周だ！\n…よーい', 2800);
  },
  tick(g, dt, k) {
    const st = g.st;
    if (st.ph === 'ready') {
      st.t -= dt; const c = Math.ceil(st.t / 1000);
      if (c < st.cnt && c > 0) { st.cnt = c; k.tone(440, 0.2); k.pop(st.r.x, st.r.y - 1.6, String(c), 800); }
      if (st.t <= 0) { st.ph = 'go'; st.t = 0; k.sfx('horn'); k.pop(st.r.x, st.r.y - 1.6, 'クエーッ！', 1000); }
      return;
    }
    if (st.ph !== 'go') return;
    st.t += dt;
    const to = COURSE22[st.n % NEXT];
    if (k.near(to.x, to.y, NEAR22)) { st.n++; k.tone(523 * 2 ** (((st.n - 1) % NEXT) * 2 / 12), 0.25); if (st.n % NEXT === 0 && st.n < GOAL22) { k.sfx('sparkle'); k.say(st.n === NEXT ? '一周！　次は、自分の道を走ろう' : st.n === GOAL22 - NEXT ? '最後の一周だ！' : `${['', '一', '二', '三'][st.n / NEXT]}周！`, 2000); } }
    // 相手: 1周目は 草を かき分けるので 少し おそい・はなれすぎると ふり返って 待つ
    const r = st.r, q = COURSE22[r.n % NEXT], d = dist(r, q), v = speed22(st) * (r.n < NEXT ? 0.8 : 1) * (r.n - st.n >= 3 ? 0.6 : 1) * dt / 1000;
    r.d = q.x < r.x ? 'left' : 'right';
    if (d <= v) { r.x = q.x; r.y = q.y; r.n++; } else { r.x += (q.x - r.x) / d * v; r.y += (q.y - r.y) / d * v; }
    if (st.n >= GOAL22) { st.ph = 'end'; k.finish(END_C15B.a22()); return; }
    if (r.n >= GOAL22) { g.st = { ph: 'idle', lose: st.lose + 1 }; g.live = false; k.sfx('miss'); k.say('先に、線をふまれた！\n…道はのこっている。もう一度、話しかけよう', 4200); }
  },
  hide: (g) => (g.st.ph === 'idle' ? [] : ['qv_a22_host']),
  objs(g) {
    const st = g.st; if (st.ph === 'idle') return [];
    const l = [{ id: 'rv', s: 'mon:c15b_ostrich', x: st.r.x, y: st.r.y, d: st.r.d || 'right' }];
    if (st.ph !== 'end') l.push(ring(COURSE22[st.n % NEXT], 1.9, `gl${st.n % NEXT}`, 'c15bx_goal'));
    return l;
  },
  hud(g, k, s) {
    const st = g.st; if (!s || (st.ph !== 'go' && st.ph !== 'ready')) return {};
    const lap = Math.min(LAPS22, Math.floor(st.n / NEXT) + 1), gap = st.n - st.r.n, to = COURSE22[st.n % NEXT];
    if (st.ph === 'ready') return { t: 'かけっこ', n: `${LAPS22}周`, s: `${arrowTo(s, to)}　よーい…` };
    return { t: 'かけっこ', n: `${lap}/${LAPS22}周`, g: st.n / GOAL22, c: gap >= 0 ? '#7ae06a' : '#ffb04a', s: `${arrowTo(s, to)}　${gap > 0 ? '勝ってる！　その調子！' : gap === 0 ? '並んでる！　走れ！' : '自分の道を走ると、速いぞ！'}` };
  },
};

// ═════════════ a23 夜の 灯り ═════════════
const L1 = at(P.looks[0]);
export const FLOWER23 = [{ x: L1.x - 5.6, y: L1.y + 1.5 }, { x: L1.x + 5.6, y: L1.y + 0.5 }, { x: L1.x + 1, y: L1.y + 4.4 }];
const HOMES = [[-10, -6], [-4, -8], [4, -8], [10, -5], [12, 2], [10, 8], [3, 10], [-5, 9], [-11, 6], [-13, 0], [7, -3], [-8, 3], [0, -11], [14, -3], [-2, 12]];
const NEED23 = 4, HOLD23 = 2;
const a23 = {
  map: C15B_MAP.sea, area: [L1.x - 17, L1.y - 13, 34, 28], want: want('a23'), perHud: true,
  init(g) { g.st = { ph: 'idle' }; },
  cmd(g, c, run, k) { if (c !== 'start' || g.st.ph === 'go') return; g.live = true; g.st = { ph: 'go', lt: 0.6, f: [0, 0, 0], bugs: HOMES.map(([x, y], i) => ({ i, hx: L1.x + x, hy: L1.y + y, x: L1.x + x, y: L1.y + y, a: i * 1.3, on: null, off: 0 })) }; k.say('日が、しずんでいく。\n走らずに、そっと歩こう', 3600); },
  tick(g, dt, k) {
    const st = g.st; if (st.ph !== 'go') return;
    st.lt = Math.min(0.8, st.lt + dt / 26000);
    const tail = new Map();
    for (const b of st.bugs) {
      if (b.done) continue;
      b.a += dt / 900; b.off = Math.max(0, b.off - dt);
      if (b.on) {
        const s = k.parts.find((q) => q.id === b.on), n = (tail.get(b.on) || 0) + 1; tail.set(b.on, n);
        if (!s) { if (!g.people.some((q) => q.id === b.on)) { b.on = null; b.off = 2000; } continue; }
        if (s.running) { b.on = null; b.off = 2600; b.hx = s.x + Math.cos(b.a * 3) * 5; b.hy = s.y + Math.sin(b.a * 3) * 4; k.pop(b.x, b.y - 0.6, 'ふっ…', 700); k.sfx('step'); continue; }
        b.x += (s.x + Math.cos(b.a * 2 + b.i) * 0.8 - b.x) * Math.min(1, dt / 260); b.y += (s.y - 0.2 + Math.sin(b.a * 2 + b.i) * 0.5 - b.y) * Math.min(1, dt / 260);
        const f = FLOWER23.findIndex((q, i) => st.f[i] < NEED23 && dist(q, s) < 1.7);
        if (f >= 0) { b.done = f + 1; st.f[f]++; k.tone(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][st.f.reduce((x, y) => x + y, 0) - 1] / 12), 0.6); k.pop(FLOWER23[f].x, FLOWER23[f].y - 1, st.f[f] >= NEED23 ? 'ぱあっ！' : 'ぽうっ', 900); if (st.f.every((n2) => n2 >= NEED23)) { st.ph = 'end'; k.finish(END_C15B.a23()); return; } }
        continue;
      }
      b.x += (b.hx + Math.cos(b.a) * 1.1 - b.x) * Math.min(1, dt / 700); b.y += (b.hy + Math.sin(b.a * 1.4) * 0.7 - b.y) * Math.min(1, dt / 700);
      const s = k.near(b.x, b.y, 3.4); if (!s) continue;
      if (s.running) { if (!b.off) { k.pop(b.x, b.y - 0.6, 'ふっ…', 600); } b.off = 2600; }
      else if (!b.off && dist(s, b) < 1.15) { const has = st.bugs.filter((q) => q.on === s.id && !q.done).length; if (has < HOLD23) { b.on = s.id; k.sfx('sparkle'); k.pop(s.x, s.y - 1, 'ついてきた', 700); } }
    }
  },
  light: (g) => (g.st.ph === 'go' || g.st.ph === 'end' ? g.st.lt : null),
  glow(g) { const st = g.st; if (!st.bugs) return []; return [...st.bugs.filter((b) => !b.off && !b.done).map((b) => [b.x, b.y, 1.15]), ...FLOWER23.map((p, i) => [p.x, p.y, st.f[i] ? 1.2 + st.f[i] * 0.9 : 0]).filter((q) => q[2])]; },
  objs(g) { const st = g.st, out = FLOWER23.map((p, i) => ({ id: `fl${i}`, s: `c15ax_flower${i + 1}`, ...p })); for (const b of st.bugs || []) if (!b.done) out.push({ id: `lb${b.i}`, s: b.off ? 'c15ax_bug1' : 'mon:c9ad_glint', x: b.x, y: b.y, z: 0.7, k: b.off ? 0.5 : 0.8 }); return st.ph === 'idle' ? [] : out; },
  hud(g, k, s) {
    const st = g.st; if (st.ph !== 'go' || !s) return {};
    const n = `${st.f.reduce((a, b) => a + b, 0)}/${NEED23 * 3}`, has = st.bugs.filter((b) => b.on === s.id && !b.done).length, by = (l) => l.slice().sort((a, b) => dist(a, s) - dist(b, s))[0];
    const fl = by(FLOWER23.filter((_, i) => st.f[i] < NEED23)), bug = by(st.bugs.filter((b) => !b.done && !b.on));
    if (has && (has >= HOLD23 || !bug || dist(fl, s) < 6)) return { t: `光る虫　${has}びき`, n, s: `${fl ? arrowTo(s, fl) : ''}　大きな花へ、連れていこう` };
    return { t: has ? `光る虫　${has}びき` : '夜の草の海', n, s: s.running ? '走ると、にげてしまう。歩こう' : `${bug ? arrowTo(s, bug) : ''}　そっと、近づこう` };
  },
};
void pick;
addScenes({ a21, a22, a23 });
