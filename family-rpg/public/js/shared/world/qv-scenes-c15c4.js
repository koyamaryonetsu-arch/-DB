// 第5部 第1章 第3幕の クエストの 遊び 3つ（第153回 物語の 係。表は data/quests-c15c.js・話は quests-c15c-scripts.js・しくみは qv-scenes.js）
//   a24 太鼓のセッション … タタドンの ひとふしを 聞いて、同じ 数だけ 返す。5曲（だんだん 長い）・家族は みんなで 重ねる・ずれても 進む
//   a25 木の上のかくれんぼ … 近くへ 行くと「くすくす」。しらべると 見つかって、後ろを ついて くる。6人
//   a26 ほかほか出前 … なべで 2つまで 受け取り、絵の 合う 人へ。冷めたら、なべで 温め直す
import { addScenes, arrowTo, pick } from './qv-scenes.js';
import { C15C_MAP } from '../maps/c15c-flags.js';
import { VIL_POS15C as P } from '../maps/c15c-rows.js';
import { hitsOf, beatWords, beatDots, judgeBeat } from '../drum-talk.js';
import { END_C15C } from '../data/quests-c15c-scripts.js';
import { DON_DISH } from './qv-scenes-c15c.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const want = (id) => (c, os) => !!c.flags?.[`q${id}s`] || os.qvAgain === id;
const UP = 22.5;
const via = (s, T) => ((s.y < UP) === (T.y < UP) ? T : P.ladders.map((l) => at(s.y < UP ? l.up : l.low)).sort((a, b) => dist(a, s) - dist(b, s))[0]);

// ═════════════ a24 太鼓のセッション ═════════════
export const SONGS = [
  { t: '一曲目　朝の太鼓', b: 460, l: ['DD', 'DdD'] }, { t: '二曲目　川の太鼓', b: 440, l: ['dd', 'Ddd'] }, { t: '三曲目　かけっこ太鼓', b: 380, l: ['dDd', 'ddD'] },
  { t: '四曲目　雨宿り太鼓', b: 440, l: ['DdDD', 'DDdD'] }, { t: '五曲目　祭り太鼓', b: 380, l: ['DdDd', 'ddDDD'] },
];
const FORM = SONGS.flatMap((s, i) => s.l.map((b, j) => ({ ...s, i, j, b, ms: s.b })));
const STAGE = { x: P.drum.x + 1.5, y: P.drum.y + 3 }, BAND = [[20, 38], [30, 38], [19, 41], [31, 41], [22, 43]].map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
const BAND_ART = ['c15c_horn', 'c15c_garden', 'c15c_fisher', 'c15c_rope', 'c15c_oodon'];
const a24 = {
  map: C15C_MAP.village, area: [6, 26, 38, 26], want: want('a24'), perHud: true,
  init(g) { g.st = { ph: 'idle' }; },
  cmd(g, c, run, k) { if (c !== 'start' || g.st.ph !== 'idle') return; g.live = true; g.st = { ph: 'play', n: 0, i: -1, t: 1600, tap: new Map(), done: new Set(), hot: 0, z: 0, bz: 0, great: 0 }; k.say(FORM[0].t, 2200); },
  tick(g, dt, k) {
    const st = g.st; if (st.ph === 'idle' || st.ph === 'end') return;
    st.z = Math.max(0, st.z - dt / 260); st.bz = Math.max(0, st.bz - dt / 300); st.t -= dt;
    const F = FORM[st.n];
    if (st.ph === 'play') { // 先生の ひとふし
      if (st.t > 0) return;
      st.i++;
      if (st.i >= F.b.length) { st.ph = 'back'; st.t = 5200; st.tap.clear(); st.done.clear(); return; }
      const c = F.b[st.i]; st.t += F.ms; st.z = 0.35; k.sfx(c === 'd' ? 'c15_doko' : 'c15_don'); k.pop(STAGE.x - 3 + (st.i - (F.b.length - 1) / 2) * 0.9, STAGE.y - 2.6, c === 'd' ? 'ドコ' : 'ドン', 520);
      return;
    }
    // 返す: だれかが 数を 合わせたら よい（ほかの 人も 重ねられる）
    const near = k.parts.filter((s) => dist(s, STAGE) < 7);
    if (!near.length) { st.t = 5200; return; }
    for (const [id, l] of st.tap) if (l.length >= hitsOf(F.b) && !st.done.has(id)) { const r = judgeBeat(F.b, l), s = k.parts.find((q) => q.id === id); st.done.add(id); if (r.great) st.great++; st.bz = 0.5; if (s) k.pop(s.x, s.y - 1.5, st.done.size > 1 ? 'そろった！' : r.great ? 'ぴったり！' : 'いいぞ！', 1000); st.t = Math.min(st.t, 1300); k.sfx('sparkle'); }
    if (st.t > 0) return;
    if (!st.done.size && !(st.tap.size && (st.miss = (st.miss || 0) + 1) > 1)) { k.pop(STAGE.x - 3, STAGE.y - 2.6, 'もう一度！', 1200); st.ph = 'play'; st.i = -1; st.t = 900; return; }
    st.miss = 0; st.n++;
    if (st.n >= FORM.length) { st.ph = 'end'; k.finish(END_C15C.a24()); return; }
    st.ph = 'play'; st.i = -1; st.t = FORM[st.n].j ? 800 : 1900; if (!FORM[st.n].j) { k.say(FORM[st.n].t, 2200); k.sfx('c15_dondoko'); }
  },
  use(g, s, p, k) {
    const st = g.st; if (st.ph === 'idle' || st.ph === 'end' || dist(s, STAGE) > 7) return false;
    if (st.ph !== 'back' || st.done.has(s.id)) { k.sfx(`c15c_tap@${s.id}`); return true; }
    const l = st.tap.get(s.id) || []; l.push(g.t); st.tap.set(s.id, l); k.sfx(`c15c_tap@${s.id}`); k.pop(s.x, s.y - 1.2, l.length > 1 && g.t - l[l.length - 2] < 300 ? 'ドコ' : 'ドン', 380); st.t = Math.max(st.t, 1500);
    return true;
  },
  objs(g) {
    const st = g.st; if (st.ph === 'idle') return [];
    const out = [{ id: 'ms', s: st.ph === 'back' && st.done.size ? 'c15c_masterb_warau' : 'c15c_masterb', x: STAGE.x - 3, y: STAGE.y, z: st.z }];
    BAND.slice(0, FORM[Math.min(st.n || 0, FORM.length - 1)].i + 1).forEach((q, i) => out.push({ id: `bd${i}`, s: `${BAND_ART[i]}_warau`, x: q.x, y: q.y, z: (st.z + st.bz) * 0.8 }));
    for (const s of g.people) if (dist(s, STAGE) < 7) out.push({ id: `dr${s.id}`, s: 'c15cx_drum', x: s.x, y: s.y, on: s.id });
    return out;
  },
  hide: (g) => (g.st.ph === 'idle' ? [] : ['master', 'horn', 'garden', 'fisher', 'rope', 'oodon'].flatMap((w) => [`c15c_v_${w}`, `c15c_x_${w}`]).concat('qv_a24_host')),
  hud(g, k, s) {
    const st = g.st; if (!s || st.ph === 'idle' || st.ph === 'end') return {};
    if (dist(s, STAGE) > 7) return { t: '太鼓のセッション', s: `${arrowTo(s, STAGE)}　大太鼓の前へ` };
    const F = FORM[st.n], n = `${st.n + 1}/${FORM.length}`;
    if (st.ph === 'play') return { t: F.t.slice(4), n, s: '聞いて、覚えよう…', dm: 1 };
    return { t: beatWords(F.b), n, s: `${beatDots(F.b, (st.tap.get(s.id) || []).length)}\n${st.done.has(s.id) ? 'いい音！' : '返そう！'}`, dm: 1 };
  },
};

// ═════════════ a25 木の上のかくれんぼ ═════════════
export const HIDE25 = [[8, 18], [30, 7], [41, 18], [15, 37], [37, 44], [21, 51]].map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
const KID_ART = ['c15c_doko', 'c15_dondoko_3', 'c15c_doko', 'c15_dondoko_3', 'c15c_doko', 'c15_dondoko_3'];
const HOME25 = { x: 14.5, y: 42.5 };
const a25 = {
  map: C15C_MAP.village, want: want('a25'), perHud: true,
  init(g) { g.st = { ph: 'idle' }; },
  cmd(g, c, run, k) { if (c !== 'start' || g.st.ph !== 'idle') return; g.live = true; g.st = { ph: 'go', by: HIDE25.map(() => null), t: HIDE25.map((_, i) => 400 + i * 300), way: new Map(), n: 0, time: 0 }; k.say('くすくす、が聞こえたら、\nその近くを調べてみよう', 3200); },
  tick(g, dt, k) {
    const st = g.st; if (st.ph !== 'go') return; st.time += dt;
    for (const s of k.parts) { const w = st.way.get(s.id) || [{ x: s.x, y: s.y }], L = w[w.length - 1]; if (dist(L, s) > 4) w.length = 0; if (!w.length || dist(w[w.length - 1], s) > 0.22) { w.push({ x: s.x, y: s.y }); if (w.length > 70) w.shift(); } st.way.set(s.id, w); }
    HIDE25.forEach((q, i) => { if (st.by[i]) return; st.t[i] -= dt; if (st.t[i] > 0) return; const s = k.near(q.x, q.y, st.time > 90000 ? 12 : 7); st.t[i] = 1500; if (s) { const d = dist(s, q); st.t[i] = d < 2.5 ? 900 : 1700; k.sfx('c15_kyu'); k.pop(q.x, q.y - 0.9, d < 2.5 ? 'くすくすくす…！' : 'くすくす', 800); } });
    if (st.n >= HIDE25.length) { const s = k.parts.find((o) => dist(o, HOME25) < 3); if (s) { st.ph = 'end'; k.finish(END_C15C.a25()); } }
  },
  use(g, s, p, k) {
    const st = g.st; if (st.ph !== 'go') return false;
    const q = pick(HIDE25.map((o, i) => ({ ...o, i })).filter((o) => !st.by[o.i]), s, p, 1.5); if (!q) return false;
    st.by[q.i] = s.id; st.n++; k.sfx('sparkle'); k.pop(q.x, q.y - 1.6, 'みーつかった！', 1200); k.say(`${st.n}人目、見つけた！`, 1800); if (st.n >= HIDE25.length) k.say('全員、見つけた！\nユメドコの所へ、帰ろう', 3400);
    return true;
  },
  objs(g) {
    const st = g.st; if (st.ph === 'idle') return []; const out = [], c = {};
    HIDE25.forEach((q, i) => { const id = st.by[i]; if (!id) { out.push({ id: `lf${i}`, s: 'c15cx_leafheap', x: q.x, y: q.y }); return; } const s = g.people.find((o) => o.id === id) || g.people[0]; if (!s) return; const n = (c[s.id] = (c[s.id] || 0) + 1), w = st.way.get(s.id) || [], a = w[Math.max(0, w.length - 2 - n * 5)] || s, b = w[Math.max(0, w.length - 1 - n * 5)] || a; out.push({ id: `kd${i}`, s: KID_ART[i], x: a.x, y: a.y, z: Math.abs(Math.sin(g.t / 160 + n)) * 0.08, d: Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? (b.x < a.x ? 'left' : 'right') : b.y < a.y ? 'up' : 'down' }); });
    return out;
  },
  hud(g, k, s) {
    const st = g.st; if (st.ph !== 'go' || !s) return {};
    const n = `${st.n}/${HIDE25.length}`; if (st.n >= HIDE25.length) return { t: 'かくれんぼ', n, s: `${arrowTo(s, via(s, HOME25))}　ユメドコの所へ、帰ろう` };
    const q = HIDE25.filter((_, i) => !st.by[i]).sort((a, b) => dist(a, s) - dist(b, s) + ((a.y < UP) !== (s.y < UP) ? 40 : 0) - ((b.y < UP) !== (s.y < UP) ? 40 : 0))[0], d = dist(q, s);
    if ((q.y < UP) !== (s.y < UP)) return { t: 'かくれんぼ', n, s: `${arrowTo(s, via(s, q))}　はしごの、${s.y < UP ? '下' : '上'}から聞こえる` };
    return { t: 'かくれんぼ', n, g: Math.max(0, 1 - d / 14), c: '#ffb0cc', s: d < 2.6 ? 'すぐ近く！　調べてみよう' : d < 7 ? 'くすくす…。近いぞ' : '耳をすまそう…' };
  },
};

// ═════════════ a26 ほかほか出前 ═════════════
const POT = at(P.pot), HOT = 21000;
export const ORDER26 = [{ x: 8, y: 16, d: 1, a: 'c15c_ropeb' }, { x: 24, y: 9, d: 2, a: 'c15c_watch' }, { x: 42, y: 16, d: 3, a: 'c15c_gardenb' }, { x: 12, y: 41, d: 4, a: 'c15c_herb' }, { x: 35, y: 45, d: 6, a: 'c15c_fisher' }, { x: 25, y: 51, d: 5, a: 'c15c_horn' }].map((o) => ({ ...o, x: o.x + 0.5, y: o.y + 0.5 }));
const a26 = {
  map: C15C_MAP.village, want: want('a26'), perHud: true,
  init(g) { g.st = { ph: 'idle' }; },
  cmd(g, c, run, k) { if (c !== 'start' || g.st.ph !== 'idle') return; g.live = true; g.st = { ph: 'go', done: ORDER26.map(() => false), bag: new Map(), cold: 0, slow: k.line('salaryman') ? 1 : 1.2 }; k.say('なべのそばで、料理を受け取ろう。\n一度に、二つまで！', 3200); },
  tick(g, dt, k) { const st = g.st; if (st.ph !== 'go') return; for (const id of [...st.bag.keys()]) if (!k.here(id)) st.bag.delete(id); /* 持った まま いなく なった: 料理は なべへ */ for (const s of k.parts) for (const b of st.bag.get(s.id) || []) { const was = b.t; b.t = Math.max(0, b.t - dt / (1 + st.cold * 0.25)); if (was && !b.t) { st.cold++; k.pop(s.x, s.y - 1.6, '冷めちゃった…', 1200); } } },
  use(g, s, p, k) {
    const st = g.st; if (st.ph !== 'go') return false; const bag = st.bag.get(s.id) || []; st.bag.set(s.id, bag);
    if (dist(s, POT) < 2.4) {
      if (bag.some((b) => b.t < HOT * 0.6)) { for (const b of bag) b.t = HOT; k.sfx('item'); k.pop(s.x, s.y - 1.6, '温め直した！', 900); return true; }
      if (bag.length >= 2) { k.pop(s.x, s.y - 1.6, '両手が、いっぱい！', 900); return true; }
      const out = [...st.bag.values()].flat().map((b) => b.i), left = ORDER26.map((_, i) => i).filter((i) => !st.done[i] && !out.includes(i)); if (!left.length) return true;
      // 1つめは 遠い 所、2つめは その 近くを 渡して くれる（段取りの お手本）
      const i = bag.length ? left.sort((a, b) => dist(ORDER26[a], ORDER26[bag[0].i]) - dist(ORDER26[b], ORDER26[bag[0].i]))[0] : left.sort((a, b) => dist(ORDER26[b], POT) - dist(ORDER26[a], POT))[0];
      bag.push({ i, t: HOT }); k.sfx('item'); k.pop(s.x, s.y - 1.6, 'ほかほか！', 800); k.say(`「${DON_DISH[ORDER26[i].d].name}」を受け取った`, 1800); return true;
    }
    const o = ORDER26.findIndex((q, i) => !st.done[i] && dist(q, s) < 2.1); if (o < 0) return false;
    const b = bag.find((q) => q.i === o); if (!b) { k.pop(ORDER26[o].x, ORDER26[o].y - 2, 'それは、ちがう料理！', 900); return true; }
    if (!b.t) { k.pop(ORDER26[o].x, ORDER26[o].y - 2, 'つめたーい！', 900); k.say('なべで、温め直してこよう', 2200); return true; }
    bag.splice(bag.indexOf(b), 1); st.done[o] = true; k.sfx('sparkle'); k.sfx('c15_doko'); k.pop(ORDER26[o].x, ORDER26[o].y - 2, 'ドコ、ドン！', 1300);
    if (st.done.every(Boolean)) { st.ph = 'end'; k.finish(END_C15C.a26()); }
    return true;
  },
  objs(g) {
    const st = g.st; if (st.ph === 'idle') return []; const out = [];
    ORDER26.forEach((o, i) => { out.push({ id: `o${i}`, s: st.done[i] ? `${o.a}_warau` : o.a, x: o.x, y: o.y }); if (!st.done[i]) out.push({ id: `w${i}`, s: `c15cx_dish_${o.d}`, x: o.x, y: o.y + 0.02, z: 1.6 }); });
    for (const s of g.people) (st.bag.get(s.id) || []).forEach((b, j) => out.push({ id: `b${s.id}${j}`, s: `c15cx_dish_${ORDER26[b.i].d}`, x: s.x, y: s.y, z: 1.25 + j * 0.75, on: s.id }));
    return out;
  },
  hide: (g) => (g.st.ph === 'idle' ? [] : ['watch', 'herb', 'fisher', 'horn'].flatMap((w) => [`c15c_v_${w}`, `c15c_x_${w}`])),
  hud(g, k, s) {
    const st = g.st; if (st.ph !== 'go' || !s) return {};
    const bag = st.bag.get(s.id) || [], n = `${st.done.filter(Boolean).length}/${ORDER26.length}`, out = [...st.bag.values()].flat().length + st.done.filter(Boolean).length;
    if (!bag.length || (bag.length < 2 && out < ORDER26.length && dist(s, POT) < 4)) return { t: 'ほかほか出前', n, s: `${arrowTo(s, via(s, POT))}　なべで、料理を受け取ろう` };
    const b = bag.slice().sort((a, c) => dist(ORDER26[a.i], s) - dist(ORDER26[c.i], s))[0], T = ORDER26[b.i], v = via(s, T), low = Math.min(...bag.map((q) => q.t)) / HOT;
    return { t: DON_DISH[T.d].name, n, g: low, c: low > 0.4 ? '#ff8a4a' : '#58c4ff', s: low ? `${arrowTo(s, v)}　${v === T ? '冷めないうちに、届けよう' : `はしごを、${s.y < UP ? '下りよう' : '登ろう'}`}` : `${arrowTo(s, via(s, POT))}　冷めた。なべで温め直そう` };
  },
  tag(g, s) { const st = g.st; if (st.ph !== 'go') return null; const b = (st.bag.get(s.id) || []).map((q) => ORDER26[q.i]).filter((o) => dist(o, s) < 6)[0]; return b ? [b.x, b.y - 3, 'ここへ ▼'] : null; },
};
// 「もう 一度」の 合図が 場面より 先に 来て しまった 時は、手が あいたら 自分で 始まる
for (const d of [a24, a25, a26]) { const f = d.tick; d.tick = (g, dt, k) => { if (g.st.ph === 'idle' && g.os.qvAgain === g.id && !g.os.busy) d.cmd(g, 'start', null, k); f(g, dt, k); }; }
addScenes({ a24, a25, a26 });
