// 第5部 第3章 第2幕「ねむる卵の船」（第159回 物語の 係）: その場で 遊ぶ 物（しくみは qv-scenes.js）※ ネタバレ注意
//   c17b_guess … ご先祖当て。4つの ゆりかごの 上に、影が 3つ。調べると 卵番が 1つ 思い出を 話す → 影を えらぶ。まちがえても 何度でも。家族が べつべつの ゆりかごを 同時に 当てて よい（印は 1つずつ のこる）
//   c17b_run … ゆりかごの 間を、来た 道の 南の 戸まで 走る。時間切れは ない: 船は「1」を くり返して、みんなが 着くまで「0」を 言わない
//     ・まだ 動いて いる 人は いつまでも 待つ（小さい 子の ペースで よい）。12びょう 動かない 人（手を はなした 人）は 卵番が 手を 引いて 来る。切れた 人・ほかの 地図の 人は 待たない
import { addScenes, arrowTo } from './qv-scenes.js';
import { runScript } from './scripts.js';
import { family17, guessAsk, guessRight, guessWrong, C17B_RUN, ASIDE17 } from '../data/story-c17b.js';
import { buddyAt } from './c15a-steps.js';
import { C17B, C17B_MAP } from '../maps/c17b-flags.js';
import { C17B_MARK, GUESS17B, SHIP17 } from '../maps/c17b-names.js';
import { HALL_POS17B as H, cradle17 } from '../maps/c17b-rows.js';

const has = (g, f) => !!g.os.char.flags?.[f];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mid = (q) => ({ x: q.x + 0.5, y: q.y + 0.5 });
const ready = (s) => !s.away && !s.busy && !s.battleId;
// 終わりの 場面へ。みんなの 手が あいてから（話の 窓を 開けた まま 手を はなした 人が いても、12びょうで 始める）
export const HAND17 = 12000;
function finish(g, k, dt, id) {
  const st = g.st; st.hand = (st.hand || 0) + dt; if ((st.full = (st.full || 0) - dt) > 0 || (st.hand < HAND17 && g.people.some((s) => !s.away && !ready(s)))) return;
  st.full = 1500; const s = k.parts.includes(g.os) ? g.os : k.parts[0]; if (s) runScript(k.world, s, id);
}

// ───── ご先祖当て ─────
export const HOLD17 = 45000; // 1人が えらんで いて よい 間（すぎたら、ほかの 家族も 当てられる）
const SPOT = GUESS17B.map((q) => ({ ...q, ...mid(cradle17(q.n)) }));
export const GUESS = { reach: 2, side: 2.1, up: 1.5 };
const left = (g) => SPOT.filter((q) => !has(g, q.mark));
const GUESSING = {
  map: C17B_MAP.cradle, perHud: true,
  want: (c) => !!c.flags?.[C17B.found] && !c.flags?.[C17B.guess],
  init(g) { g.st = { on: new Map(), full: 0 }; },
  tick(g, dt, k) {
    const st = g.st; for (const [n, o] of st.on) if ((o.t += dt) > HOLD17 || !g.people.some((s) => s.id === o.id && s.busy && !s.away)) st.on.delete(n); // 切れた 人・えらばない まま 手を はなした 人の 分は あける
    if (!left(g).length) finish(g, k, dt, 'c17b_guess_event');
  },
  use(g, s, p, k) {
    const q = left(g).find((c) => Math.min(dist(c, s), dist(c, p)) < GUESS.reach); if (!q || !ready(s)) return false;
    if (g.st.on.has(q.n)) { k.say('ほかの人が、選んでいる', 1800); return true; }
    const ok = k.run([['look', q.x, q.y + 1.2], ['call', async (run) => {
      for (let i = 0; i < 9 && !run.aborted; i++) {
        let c = -1; await run.runSteps(guessAsk(q.n, (v) => { c = v; }, i > 0)); if (run.aborted) return;
        if (q.show[c] !== q.ans) { await run.runSteps(guessWrong()); continue; }
        const n = GUESS17B.length - left(g).length; g.os.char.flags[q.mark] = true; k.sync(); await run.runSteps(guessRight(n)); return;
      }
    }], ['look']], s);
    if (ok) g.st.on.set(q.n, { id: s.id, t: 0 }); return true;
  },
  objs: (g) => SPOT.flatMap((q) => (has(g, q.mark) ? [{ id: `l${q.n}`, s: 'c17bx_glow', x: q.x, y: q.y + 0.3, z: 0.5 }] : q.show.map((v, i) => ({ id: `s${q.n}_${i}`, s: `c17bx_sh_${v}`, x: q.x + (i - 1) * GUESS.side, y: q.y - 0.1, z: GUESS.up })))),
  glow: (g) => left(g).map((q) => [q.x, q.y, 2.6]),
  tag(g, s) { const q = left(g).find((c) => dist(c, s) < GUESS.reach + 0.4); return q ? [q.x, q.y - 3.1, `${q.n}番　だれの、ご先祖？`] : null; },
  hud(g, k, s) {
    const l = left(g), a = SPOT.length - l.length, h = { t: 'ご先祖当て', n: `${a}／${SPOT.length}`, g: a / SPOT.length, c: '#ffc878' }; if (!s || !l.length) return h;
    const q = l.reduce((m, c) => (!m || dist(c, s) < dist(m, s) ? c : m), null), t = dist(q, s) < 5 ? '影の形から、だれの先祖か当てよう' : l.length === 1 ? 'あと一つで、全部の明かりがつく' : '影の形を、よく見よう';
    return { ...h, s: `${arrowTo(s, q)}　${t}` };
  },
};

// ───── 走る ─────
const WAY = H.run.map(mid), CUT = WAY.map((p, i) => (i ? dist(p, WAY[i - 1]) : 0)).reduce((l, d) => [...l, (l.at(-1) || 0) + d], []);
export const RUN_LEN = CUT.at(-1);
// 道の どこまで 来たか（ゆりかごの 間を 通りぬけても、いちばん 近い 所で 数える）
export function along17(p) {
  let best = 99, at = 0; for (let i = 1; i < WAY.length; i++) { const a = WAY[i - 1], b = WAY[i], L = CUT[i] - CUT[i - 1], u = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (L * L))), d = Math.hypot(a.x + (b.x - a.x) * u - p.x, a.y + (b.y - a.y) * u - p.y); if (d < best - 0.01) { best = d; at = CUT[i - 1] + L * u; } }
  return at;
}
const spot = (d) => { const i = Math.max(1, CUT.findIndex((c) => c >= d)), u = (d - CUT[i - 1]) / (CUT[i] - CUT[i - 1]); return { x: WAY[i - 1].x + (WAY[i].x - WAY[i - 1].x) * u, y: WAY[i - 1].y + (WAY[i].y - WAY[i - 1].y) * u }; };
const corner = (d) => { const i = CUT.findIndex((c) => c > d + 2.5); return WAY[i < 0 ? WAY.length - 1 : i]; };
const RIGHT = [CUT[1], CUT[5]], NOKT = (CUT[4] + CUT[5]) / 2, HANDS = CUT[6] - 8, PAL = CUT[7] - 3; // 地図の 右へ 曲がる かど 2つ・ノクト・手を・相棒
export const ONE = 3800; // 「1」を くり返す 間
const inGoal = (s) => s.y >= H.goal.y - 1.2;
const RUNNING = {
  map: C17B_MAP.cradle, perHud: true,
  want: (c) => !!c.flags?.[C17B.wake] && !c.flags?.[C17B.act2],
  init(g) { g.live = true; g.st = { on: false, n: 9, far: 0, still: new Map(), q: [], qt: 0, called: new Set(), did: new Set(), one: 0, onet: 0, all: 0, quake: 4000, kp: { ...WAY[1] }, full: 0 }; },
  tick(g, dt, k) {
    const st = g.st; if (has(g, C17B_MARK.out)) { finish(g, k, dt, 'c17b_sky_event'); return; }
    if (!st.on) { if (g.people.some((s) => s.busy === 'script' && !s.away && !s.napping)) return; st.on = true; } // 前の 場面を 見おわってから 数えはじめる
    const here = g.people.filter((s) => !s.away), fam = k.parts.length ? family17({ everyone: here, owner: g.os }) : here;
    for (const s of here) { const l = st.still.get(s.id) || { x: s.x, y: s.y, t: 0 }; if (Math.hypot(l.x - s.x, l.y - s.y) > 0.3) { l.x = s.x; l.y = s.y; l.t = 0; } else l.t += dt; st.still.set(s.id, l); }
    const say = (text, f = null, t = 2300) => st.q.push({ text, f, t });
    // 船の 声: 先頭の 人の 場所で 進む（9〜2）。1は だれかが 着く すこし 前から
    const front = Math.max(0, ...here.map(along17)); st.far = Math.max(st.far, front);
    const n = st.far > RUN_LEN - 9 || here.some(inGoal) ? 1 : Math.max(2, 9 - Math.floor((st.far / (RUN_LEN - 9)) * 8)); if ((st.nt = (st.nt || 0) - dt) <= 0 && n < st.n) { st.nt = st.n - n > 1 ? 700 : 1100; st.n--; k.sfx(C17B_RUN.pon); } // 1つずつ
    fam.forEach((s, i) => { if (!st.called.has(s.id) && along17(s) > RIGHT[i % 2] - 5 && along17(s) < RIGHT[i % 2] + 24) { st.called.add(s.id); say(C17B_RUN.name(s.char.name), () => k.pop(s.x, s.y - 1.6, '→', 1500)); } });
    const once = (id, d, f) => { if (st.far >= d && !st.did.has(id)) { st.did.add(id); f(); } };
    once('no', NOKT, () => { say(C17B_RUN.nocto[0], null, 1300); say(C17B_RUN.nocto[1], () => { k.sfx('hit'); k.sfx('shake:180'); }, 1100); say(C17B_RUN.nocto[2]); });
    once('hand', HANDS, () => say(C17B_RUN.hands)); once('pal', PAL, () => say(C17B_RUN.pal, () => k.sfx('c15_kyu')));
    if ((st.qt -= dt) <= 0 && st.q.length) { const q = st.q.shift(); st.qt = q.t + 200; k.say(q.text, q.t); q.f?.(); }
    if ((st.quake -= dt) <= 0) { st.quake = 7000; k.sfx('c15_stomp'); k.sfx('shake:160'); }
    // 卵番は、先頭の 人の 少し 前を 走る
    const to = spot(Math.min(RUN_LEN - 3, st.far + 5)), d = dist(to, st.kp), m = Math.min(1, (dt / 1000) * 9 / Math.max(0.01, d)); st.kd = Math.abs(to.x - st.kp.x) > Math.abs(to.y - st.kp.y) + 0.1 ? (to.x > st.kp.x ? 'right' : 'left') : 'down'; st.kp.x += (to.x - st.kp.x) * m; st.kp.y += (to.y - st.kp.y) * m;
    // 着いた 人が いる: まだ 走って いる 人（動いて いる 人）を 待つ
    if (!here.some(inGoal)) return;
    const late = here.filter((s) => !inGoal(s)), run = late.filter((s) => (st.still.get(s.id)?.t || 0) < HAND17);
    if (run.length) { st.all = 0; if ((st.onet -= dt) <= 0) { st.onet = ONE; const i = st.one++; k.sfx(C17B_RUN.pon); if (!st.q.length) { say(C17B_RUN.one[Math.min(i, 2)], null, 1800); if (i > 1 && i % 2 === 0) say(C17B_RUN.wait, null, 2600); } } return; }
    if (late.length && !st.did.has('carry')) { st.did.add('carry'); st.q = []; st.qt = 0; say(C17B_RUN.carry, null, 1700); k.parts.filter((s) => !inGoal(s)).forEach((s, i) => k.put(s, H.goal.x + 0.5 + [0, -1, 1, 0][i % 4], H.goal.y + 0.5 - (i > 2 ? 1 : 0), 'down')); }
    st.all += dt; if (st.n < 2 && st.all > (late.length || st.did.has('carry') ? 2000 : 900)) { g.os.char.flags[C17B_MARK.out] = true; st.full = 0; st.hand = 0; k.sync(); }
  },
  use: (g, s) => inGoal(s),
  block: () => H.south.flatMap((q) => [[q.x - 1, q.y - 1], [q.x, q.y - 1], [q.x + 1, q.y - 1]]), // みんなが 着くまで、南の 戸の 前で 待つ
  objs: (g) => [{ id: 'kp', s: 'c17x_keeper', x: g.st.kp.x, y: g.st.kp.y, d: g.st.kd || 'down' }],
  hud(g, k, s) {
    const st = g.st, t = `${SHIP17}「${st.n}。」`, u = Math.min(1, st.far / RUN_LEN); if (!s) return { t };
    if (inGoal(s)) { const l = g.people.filter((m) => !m.away && !inGoal(m)); return { t, n: l.length ? `あと${l.length}人` : '着いた！', g: u, c: '#ffd86a', s: l.length ? 'みんなを、待とう' : '鉄の森へ！' }; }
    const c = corner(along17(s)); return { t, n: `あと${Math.max(1, Math.round(RUN_LEN - 3 - along17(s)))}歩`, g: along17(s) / RUN_LEN, c: '#ffd86a', s: `${arrowTo(s, c)}　鉄の森まで、走ろう！` };
  },
};
// いま 走って いる 家族が いるか（鉄の 森の 場面の 線は、その間 ひらかない）
C17B_RUN.busy = (world, owner) => { const g = world?.qvScenes?.get(`${owner?.char?.id}:c17b_run`); return !!g && !g.dead && g.people.some((s) => !s.away); };
// 庭の 月: 相棒が 近くに いるか
ASIDE17.pal = (world, people) => people.some((s) => buddyAt(world, s) > 0);
addScenes({ c17b_guess: GUESSING, c17b_run: RUNNING });
