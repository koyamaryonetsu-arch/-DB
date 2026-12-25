// 第5部 第2章 第4幕「燃える氷」（第158回 物語の 係）: その場で 遊ぶ 物（しくみは qv-scenes.js）※ ネタバレ注意
//   c16d_dark … 光る 森の 暗い 沢。見えない 浅い 所を、だれかが 先に 歩くと、足跡が 光って のこり、後の 人の 道に なる
//     ・深い 所は「ちゃぷん！」… 光って いる いちばん 先（なければ 岸）へ もどるだけ（HPは へらない）。3回 落ちるか 45びょう たつと、光る ねずみが 先に 立つ（1人でも・小さい 子でも 必ず わたれる）
//     ・だれが わたっても よい（1人が わたれば、道は みんなの 物。ほかの 人は 動かなくて よい）
//   c16d_beat … 山の 心ぞうの 太鼓「ドン、ドコ、ドン」。打つ 石の そばで 押す。石の まわりの 光の 輪が 小さく なった 時が、打つ 時（音なしでも わかる）
//     ・ずれても かならず 進む・やり直しは ない・続けて 何回 押しても 進む・押さなくても 相棒の しっぽが 少しずつ 進める
//     ・人数で 割る（1人でも 4人でも 同じ くらいの 長さ）。3分の1・3分の2の 印から つづけられる
import { addScenes, arrowTo, reads16 } from './qv-scenes.js';
import { runScript } from './scripts.js';
import { buddyAt } from './c15a-steps.js';
import { C16D, C16D_MAP } from '../maps/c16d-flags.js';
import { C16D_MARK } from '../maps/c16d-names.js';
import { SWAMP16D as W, HEART_POS16D as H } from '../maps/c16d-rows.js';

const has = (g, f) => !!g.os.char.flags?.[f];
export const READ16 = 120000; // 話を 読んで いる 家族が いる 間は 始めない・時間を 数えない（長くても 2分）
const reading = (g, dt) => g.people.some(reads16) && (g.st.hold = (g.st.hold || 0) + dt) < READ16;
const mid = (q) => ({ x: q.x + 0.5, y: q.y + 0.5 });

// ───── 暗い 沢 ─────
export const DARK16 = { miss: 3, wait: 45000, edge: 0.3, ahead: 5 };
const KEYS = W.cells.map(([x, y]) => `${x},${y}`), at = new Map(KEYS.map((k, i) => [k, i]));
const cellOf = (s) => at.get(`${Math.floor(s.x)},${Math.floor(s.y)}`);
const inSwamp = (s) => s.y >= W.y0 && s.y < W.y1 + 1;
const ALL = []; for (let y = W.y0; y <= W.y1; y++) for (let x = 3; x <= 54; x++) ALL.push([x, y]);
// 浅い 所の すぐ そば（はしを ふんだ だけ）は 落ちない
const nearShallow = (s) => { const e = DARK16.edge; for (const [a, b] of [[e, 0], [-e, 0], [0, e], [0, -e]]) { const i = at.get(`${Math.floor(s.x + a)},${Math.floor(s.y + b)}`); if (i !== undefined) return i; } return undefined; };
const DARK = {
  map: C16D_MAP.forest, area: [3, 32, 52, 17], perHud: true,
  want: (c) => !!c.flags?.[C16D_MARK.swamp] && !c.flags?.[C16D.dark],
  init(g) { g.live = true; g.st = { lit: new Map(), top: -1, miss: 0, t: 0, mouse: null }; },
  open: () => ALL,
  light: (g) => 0.56 + Math.min(1, g.t / 1600) * 0.15,
  tick(g, dt, k) {
    const st = g.st; if (!reading(g, dt)) st.t += dt;
    for (const s of k.parts) {
      if (!inSwamp(s)) continue;
      const i = cellOf(s) ?? nearShallow(s);
      if (i === undefined) {
        // ふかい 所 → 光って いる いちばん 先へ。向こう岸の そばから 入った 人は 向こう岸へ
        const back = s.y > (W.y0 + W.y1) / 2 + 2 && st.top < 0, c = st.top >= 0 ? mid({ x: W.cells[st.top][0], y: W.cells[st.top][1] }) : back ? W.far : W.near;
        st.miss++; k.sfx('c15_splash'); k.pop(s.x, s.y - 1.2, 'ちゃぷん！', 1000); k.say('ちゃぷん！　ここは、深い', 1800); k.put(s, c.x, c.y, 'down'); continue;
      }
      st.top = Math.max(st.top, i); if (st.lit.has(i) && st.lit.get(i) < 4) continue; // ねずみの 足跡は、人が ふむと その 人の 足跡に
      if (!st.lit.size) k.say('足跡が光った！　後の人の、道になる', 3000);
      if (st.lit.size % 6 === 0) k.sfx('sparkle');
      st.lit.set(i, slot(g, s));
    }
    if (!st.mouse && (st.miss >= DARK16.miss || st.t > DARK16.wait)) { st.mouse = { i: 0, x: W.near.x - 0.5, y: W.near.y, t: 0 }; k.sfx('c15_kyu'); k.say('ねずみが、先に立ってくれた。\n足跡の上を、行こう', 4200); }
    const m = st.mouse;
    if (m && (m.t += dt) > 200) { m.t = 0; const to = Math.min(KEYS.length - 1, st.top + DARK16.ahead * 2); if (m.i < to) { m.i++; if (!st.lit.has(m.i)) st.lit.set(m.i, 4); if (m.i === 1) st.lit.set(0, 4); const c = W.cells[m.i], e = W.cells[m.i - 1]; Object.assign(m, { x: (c[0] + e[0]) / 2 + 0.5, y: (c[1] + e[1]) / 2 + 0.6 }); } }
  },
  objs(g) {
    const out = [...g.st.lit].map(([i, n]) => ({ id: `s${i}`, s: `step16:${n}`, x: W.cells[i][0] + 0.5, y: W.cells[i][1] + 0.5, d: turn(i) }));
    if (g.st.mouse) out.push({ id: 'mo', s: 'mon:c16d_mouse', x: g.st.mouse.x, y: g.st.mouse.y });
    return out;
  },
  glow(g) { const l = [...g.st.lit.keys()].sort((a, b) => b - a).filter((_, n) => n % 4 === 0).slice(0, 12).map((i) => [W.cells[i][0] + 0.5, W.cells[i][1] + 0.5, 1.5]); return [...l, ...g.people.slice(0, 6).map((s) => [s.x, s.y, 2.6]), ...(g.st.mouse ? [[g.st.mouse.x, g.st.mouse.y, 1.8]] : [])]; },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, n = Math.round(((st.top + 1) / KEYS.length) * 100), h = { t: '暗い沢', n: `${n}%` };
    if (s.y > W.y1 + 1) return { ...h, s: '向こう岸に、着いた！' };
    if (!inSwamp(s)) return { ...h, s: `${arrowTo(s, W.near)}　${st.lit.size ? '光った足跡の上を、行こう' : '浅い所を、探してみよう'}` };
    return { ...h, s: st.mouse ? '光る足跡の上を、行こう' : '落ちても、もどるだけ。\n一歩ずつ、行ってみよう' };
  },
};
const slot = (g, s) => Math.max(0, g.people.map((m) => String(m.id)).sort().indexOf(String(s.id))) % 4; // くつの 形・色
const turn = (i) => { const [x, y] = W.cells[i], n = W.cells[Math.min(KEYS.length - 1, i + 2)]; return n[1] > y ? 'down' : n[0] > x ? 'right' : n[0] < x ? 'left' : 'down'; };

// ───── 太鼓 ─────
export const BEAT16 = { u: 620, need: 118, near: 2.1, ok: [150, 280], pt: [1.8, 1.3, 0.8], both: 220, more: 0.85, buddy: 0.5, grow: 0.08 };
const U = BEAT16.u, LONG = U * 4;
export const EV16 = [{ t: 0, w: 'ドン', c: 'red' }, { t: U, w: 'ドコ', c: 'blue' }, { t: U * 1.5, c: 'blue' }, { t: U * 2, w: 'ドン', c: 'red' }]; // 1まわり（さいごの 1つは 休み）
// いちばん 近い「打つ 時」からの ずれ（ミリ秒。早い ＝ −）
export function offBeat(t) { const p = ((t % LONG) + LONG) % LONG; let best = LONG; for (const e of [...EV16, { t: LONG }]) if (Math.abs(p - e.t) < Math.abs(best)) best = p - e.t; return best; }
const DRUMS = H.drums.map(mid), HP = [H.heart.x + 0.5, H.heart.y + 1.1], ringAt = DRUMS.map((d) => `${d.x},${d.y}`).join(';');
const SIT = [H.stand.x + 0.5, H.stand.y - 0.7];
const drumOf = (s) => DRUMS.map((q, i) => ({ q, i, d: Math.hypot(q.x - s.x, q.y - s.y) })).sort((a, b) => a.d - b.d)[0];
const LATE = ['ずれた。…山も、つられてずれた', '早かった！　山が、あわてて追いかけた'];
const BEAT = {
  map: C16D_MAP.heart, perHud: true, quiet: true,
  want: (c) => !!c.flags?.[C16D.heart] && !c.flags?.[C16D.beat],
  init(g) { g.live = true; g.st = { pw: (has(g, C16D_MARK.b2) ? 2 / 3 : has(g, C16D_MARK.b1) ? 1 / 3 : 0) * BEAT16.need, tap: new Map(), n: 0, at: 0, sayT: 0, full: 0 }; },
  tick(g, dt, k) {
    if (!g.st.go) { if (reading(g, dt)) return; g.st.go = true; }
    const st = g.st, t1 = g.t, t0 = t1 - dt; st.at = k.world.now(); st.sayT -= dt;
    for (const [id, q] of st.tap) if (t1 - q.t > 6000 || !g.people.some((s) => s.id === id)) st.tap.delete(id);
    // そろった → 台本（みんなの 手が あいてから。始まらない 時は 少しして もう 一度）
    if (st.pw >= BEAT16.need) {
      if ((st.full -= dt) > 0 || g.people.some((s) => !s.away && (s.busy || s.battleId))) return;
      st.full = 1500; const s = k.parts.includes(g.os) ? g.os : k.parts[0];
      g.os.char.flags[C16D_MARK.b1] = g.os.char.flags[C16D_MARK.b2] = true;
      if (s) runScript(k.world, s, 'c16d_boss_event'); return;
    }
    const base = Math.floor(t0 / LONG) * LONG;
    for (const b of [base, base + LONG]) for (const e of EV16) {
      const when = b + e.t;
      if (when - U > t0 && when - U <= t1) k.sfx(`ring16:${Math.max(200, Math.round(when - t1))}:${e.c}:${ringAt}`); // 光の 輪（1ひょうし 前から 小さく なる）
      if (when > t0 && when <= t1) {
        if (e.w) { k.sfx(e.c === 'red' ? 'c15_don' : 'c15_doko'); const off = Math.round((1 - st.pw / BEAT16.need) * 3) * 0.35; k.pop(HP[0] + (e.c === 'red' ? -2.2 - off : 2.2 + off), H.heart.y - 2.4, e.w, 460); }
        const near = k.parts.filter((s) => drumOf(s).d < BEAT16.near + 1); st.n++;
        up(g, k, BEAT16.buddy + Math.floor(st.n / 4) * BEAT16.grow * 0.25);
        if (when % LONG === U * 2 && near.length) { const s = near[Math.floor(st.n / 4) % near.length]; k.pop(SIT[0], SIT[1] - 3.4, 'トン', 420); if (near.length === 1 && st.sayT <= 0 && Math.floor(st.n / 4) % 4 === 2) say(st, k, '{buddy}の、しっぽが返した。トン！'); }
      }
    }
  },
  use(g, s, p, k) {
    const st = g.st, { q, d } = drumOf(s);
    if (d > BEAT16.near && Math.hypot(q.x - p.x, q.y - p.y) > 1.1) return false;
    if (!st.go) { k.say('みんなが読み終わるのを、待とう', 1800); return true; }
    if (st.pw >= BEAT16.need) return true;
    const t = g.t + Math.min(400, Math.max(0, k.world.now() - st.at)), off = offBeat(t), a = Math.abs(off), r = a <= BEAT16.ok[0] ? 0 : a <= BEAT16.ok[1] ? 1 : 2;
    const was = st.tap.get(s.id), fast = was && t - was.t < 110; // 指が ふれて 2回に なった 分
    k.sfx(`c15c_tap@${s.id}`); if (fast) return true;
    const friend = [...st.tap].some(([id, o]) => id !== s.id && t - o.t < BEAT16.both && !o.pair), n = st.tap.size + (was ? 0 : 1);
    if (!was || t - was.t > 200) k.sfx(`run16:${q.x},${q.y}:${HP.join()}:${a > BEAT16.ok[1] ? 'red' : Math.abs(((t + off) % LONG) - U * 1.25) < U * 0.6 ? 'blue' : 'red'}`);
    st.tap.set(s.id, { t, pair: friend });
    up(g, k, (BEAT16.pt[r] + (friend ? 1 : 0)) / (1 + BEAT16.more * (n - 1)));
    k.pop(s.x, s.y - 1.5, friend ? 'そろった！' : ['ぴったり！', 'いい音！', 'おっと'][r], 620);
    if (st.sayT <= 0) say(st, k, friend ? 'そろった！　床まで、ひびいた' : r < 2 ? 'いい音！　心臓が、こっちを向いた' : LATE[off < 0 ? 1 : 0]);
    return true;
  },
  look: () => ({ x: HP[0], y: HP[1] + 1 }), // 心ぞうの 方を すこし 見る
  objs(g, k) { const s = g.st.go && g.people.find((m) => buddyAt(k.world, m)); return s ? [{ id: `bd${s.id}`, s: 'c15_buddy_4', x: SIT[0], y: SIT[1], z: g.t % LONG > U * 2 && g.t % LONG < U * 2 + 200 ? 0.12 : 0, d: 'up' }] : []; }, // 相棒は 石の 前に すわって、しっぽで 打つ（後ろを 歩く 相棒は その 間 かくれる）
  tag(g, s) { const { q, d } = drumOf(s); return d < 4 && d > BEAT16.near ? [q.x, q.y - 1.1, '打つ石'] : null; },
  hud(g, k, s) {
    if (!s) return {};
    if (!g.st.go) return g.people.length > 1 ? { t: '山の心臓', s: 'みんなが読み終わるのを、待とう' } : {};
    const st = g.st, { q, d } = drumOf(s), h = { t: 'ドン　ドコ　ドン', n: `${Math.min(99, Math.floor((st.pw / BEAT16.need) * 100))}%`, g: Math.min(1, st.pw / BEAT16.need), c: '#d0a0f0' };
    return d < BEAT16.near ? { ...h, s: '光の輪が、小さくなった時に打とう', dm: 1 } : { ...h, s: `${arrowTo(s, q)}　平たい石の、そばへ行こう` };
  },
};
function say(st, k, text) { st.sayT = 5200; k.say(text, 2600); }
function up(g, k, v) {
  const st = g.st, a = st.pw / BEAT16.need; st.pw = Math.min(BEAT16.need, st.pw + v); const b = st.pw / BEAT16.need;
  for (const [at3, f, text] of [[1 / 3, C16D_MARK.b1, '赤い光が、青い光を待った'], [2 / 3, C16D_MARK.b2, '上の方からも、太鼓が聞こえる。\n…ドコだ！']]) if (a < at3 && b >= at3) { g.os.char.flags[f] = true; k.sync(); k.sfx('sparkle'); say(st, k, text); }
}
addScenes({ c16d_dark: DARK, c16d_beat: BEAT });
