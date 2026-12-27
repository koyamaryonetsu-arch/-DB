// おいかけっこの森の 部屋の 遊び 4つ（qv-scenes-fd.js が よぶ。にげる 動きは shared/fd-chase.js・問題は data/fd-quiz.js）
//   どれも { start(g, k), tick(g, dt, k) … おわったら できばえ 0〜1 を かえす, hud(g, k, s), objs(g), block(g) }。人が 切れても、つながって いる 人の 数で すぐ 数え直す
//   止まる 所を 作らない: 長く かかると、印が へる・鬼が つかれる・多い ほうの 答えで すすむ
import { arrowTo } from './qv-scenes.js';
import { FD_ROOMS, FD_MAME, FD_MAME2 } from '../data/family-dungeon.js';
import { FD_ROOM } from '../maps/family-dungeon.js';
import { newRunner, stepRunner } from '../fd-chase.js';
import { FD_YORU } from '../data/fd-night.js';
import { drawQuiz } from '../data/fd-quiz.js';
import { computeStats } from '../stats.js';
import { JOBS } from '../data/jobs.js';
import { worn } from '../worn.js';
import { tellHurt } from './party-hurt.js';
import { ownerGone } from './owner-state.js';

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const at = (room, [x, y]) => ({ x: FD_ROOM[room].x + x, y: FD_ROOM[room].y + y });
export const here = (g) => g.people.filter((s) => !s.away); // つながって いる 人
export const able = (g) => here(g).filter((s) => !s.busy && !s.battleId && !(g.st.diz?.[s.id] > 0)); // 動ける 人
export const awake = (g, k) => here(g).filter((s) => !ownerGone(k.world, s)); // 画面を 開いて いる 人（★4から: 鬼と 主は この 人だけを ねらう。人数の 決まりも この 数で）
// ★4から: 画面を 閉じて（切れて）もどった 人は、2びょう 鬼に つかまらない（o.safe）。同じ 人には 10びょうに 1回まで（閉じて 開くを くり返して 得を しない）
//   みんな 切れて いる 間は 場面が 止まって いて 見えない → つなぎ直した（conn が かわった）でも 分かる
const BACK = 2000, BACK_AGAIN = 10000;
export function backSafe(g, k, o) {
  const l = (g.st.back ||= {}), now = k.world.now();
  for (const s of g.people) {
    const b = (l[s.charId] ||= { conn: s.conn });
    if (ownerGone(k.world, s)) { b.gone = true; continue; }
    if ((b.gone || b.conn !== s.conn) && !(now < b.next)) { o.safe[s.id] = Math.max(o.safe[s.id] || 0, BACK); b.next = now + BACK_AGAIN; }
    b.gone = false; b.conn = s.conn;
  }
}
const rnd = (k, n) => Math.floor(k.rng.next() * n);
export const mon = (o, sp, face, k) => ({ id: o.id, s: `mon:${sp}${face ? `~${face}` : ''}`, x: o.x, y: o.y, d: o.d, z: o.z || 0, ...(k ? { k } : {}) });
// 少し ダメージ（1は のこる）＋ ms の 間 目を 回す（client … 帯の z で 歩けない）
export function bonk(g, k, s, ms, ratio = 0.08) {
  const c = s.char, max = computeStats(c).maxHp, dmg = Math.max(0, Math.min((c.hp || 1) - 1, Math.round(max * ratio)));
  c.hp -= dmg;
  (g.st.diz ||= {})[s.id] = ms;
  k.world.send(s, { t: 'hurt', kind: 'rock', dmg }); tellHurt(k.world, s);
}
export function dizTick(g, dt) { const d = g.st.diz; if (d) for (const id of Object.keys(d)) if ((d[id] -= dt) <= 0) delete d[id]; }
export const dizObjs = (g) => here(g).filter((s) => g.st.diz?.[s.id] > 0).map((s) => ({ id: `z${s.id}`, s: 'fd_dizzy', x: s.x, y: s.y, z: 1.55, on: s.id }));
// ★4から: 失敗で 家族の ハートが 1つ へる。なくなったら 広間へ（qv-scenes-fd.js の over）。★1〜3は なにも しない
export function fail(g, k, text) {
  const st = g.st;
  if (!(st.life > 0)) return;
  const now = k.world.now(); // つづけて へらない（へった あと 11〜20秒は へらない。人数が 多いほど つかまりやすいので 長い。その人が 入口へ もどるだけ）
  if (now < (st.guard || 0)) return;
  st.guard = now + 5000 + 3000 * Math.min(5, Math.max(1, here(g).length));
  st.life--; k.sfx('shake:240'); k.sfx('hurt');
  if (st.life > 0) { k.say(`${text}\nハートは、あと${st.life}つ`, 2600); return; }
  st.ph = 'over'; st.t = 0; k.say(`${text}\nハートがなくなった…`, 4000);
}
const night = (g) => g.st.star > 3;
// 部屋の 中だけ（とびらから 外へは にげない）
export const inRoom = (k, R) => (x, y) => x > R.x && y > R.y && x < R.x + R.w - 1 && y < R.y + R.h - 1 && k.free(x, y);
export function chase(g, dt, k, r, need) {
  const who = stepRunner(r, dt, able(g), { need, alone: here(g).length < 2, free: inRoom(k, FD_ROOM[g.st.room]), rng: () => k.rng.next() });
  if (r.ev === 'panic') { k.sfx('warn'); k.pop(r.x, r.y - 1.4, 'あわわ！', 1500); }
  if (r.ev === 'leap') { k.sfx('jump'); k.pop(r.x, r.y - 1.4, 'ぴょーん', 600); }
  return who;
}

// ───── A「つかまえろ！」─────  ★2からは、よく はねる トビマメも
const LONG = 110000, LONG4 = 80000;
const CATCH = {
  start(g, k) {
    const st = g.st, n = Math.max(1, here(g).length), spots = [[3.5, 2.5], [13.5, 2.5], [8.5, 4.5], [2.5, 8.5], [14.5, 8.5], [8.5, 11.5]];
    st.hint = 6000;
    st.run = spots.slice(0, n + 1).map((p, i) => { const q = at('catch', p); return newRunner(`m${i}`, st.star > 1 && i % 2 ? 'tobi' : 'mame', q.x, q.y); });
  },
  tick(g, dt, k) {
    const st = g.st, n = here(g).length;
    for (const r of st.run) if (!r.got && chase(g, dt, k, r, Math.min(2, Math.max(1, n)))) { r.got = true; k.sfx('chest'); k.pop(r.x, r.y - 1, 'つかまえた！', 1100); }
    // 人が へった: のこりも へらす（人数＋1ひき）
    const left = st.run.filter((r) => !r.got);
    if (left.length > n + 1) left[left.length - 1].got = true;
    if (!left.length) return 1;
    // 長く なったら ここまで（★1〜3は 失敗では ない）
    if (night(g) && st.t > LONG4) { fail(g, k, '鬼火に逃げられた！'); return 1 - left.length / st.run.length; }
    if (st.t > LONG) { for (const r of left) { r.got = true; k.pop(r.x, r.y - 1, 'バイバーイ！', 1200); } return 1 - left.length / st.run.length; }
  },
  hud(g, k, s) {
    const st = g.st, left = st.run.filter((r) => !r.got), q = s && left.slice().sort((a, b) => dist(a, s) - dist(b, s))[0];
    return { ...(night(g) ? { g: 1 - st.t / LONG4, c: st.t > LONG4 - 15000 ? '#ff5a4a' : '#ffd86a' } : {}), n: `あと${left.length}ひき`, s: left.some((r) => r.panic > 0 && s && dist(r, s) < 5) ? '今だ！　さわろう！' : st.t < st.hint || !q || dist(q, s) < 6 ? FD_ROOMS.catch.s : `${arrowTo(s, q)}　${FD_ROOMS.catch.s}` };
  },
  objs: (g) => g.st.run.filter((r) => !r.got).map((r) => (night(g) ? { id: r.id, s: r.face === 'panic' ? 'fd_n_firep' : 'fd_n_fire', x: r.x, y: r.y, z: (r.z || 0) + 0.15 } : mon(r, r.kind === 'tobi' ? FD_MAME2 : FD_MAME, r.face === 'panic' ? 'panic' : ''))),
};

// ───── B「せーの！」─────  全員が 1人1つの 印に 乗ると、大岩に ひび。印は 3回 動く。★2・★3は 印が ゆっくり 回る
const SYNC_N = 4, HOLD = 1200, SLOW = 25000, AGAIN = 8000, SLOW4 = 13000; // AGAIN … 前の 回も だれかが 動かなかった 時（待つのは はじめの 1回だけ 長く）
const SY = [[3, 4.6], [6.6, 4.4], [10.4, 4.4], [14, 4.6], [2.6, 7.6], [5.6, 7.2], [8.5, 6.4], [11.4, 7.2], [14.4, 7.6], [3.2, 10.4], [6.4, 9.8], [8.5, 8.8], [10.6, 9.8], [13.8, 10.4]];
function marks(g, k) {
  const st = g.st, sy = st.sy, n = Math.max(1, here(g).length), old = sy.m, out = [];
  let l = SY.map((p) => at('sync', p)).filter((p) => !old.some((q) => dist(p, q) < 1.6));
  for (const gap of [4.2, 3, 0]) while (out.length < n) { const f = l.filter((p) => out.every((q) => dist(p, q) > gap)); if (!f.length) break; const p = f[rnd(k, f.length)]; l = l.filter((q) => q !== p); out.push(p); }
  sy.no++; sy.t = 0; sy.hold = 0; sy.wait = 0; sy.cut = 0; sy.next = night(g) ? SLOW4 : sy.slow ? AGAIN : SLOW; sy.slow = false;
  sy.m = out.map((p, i) => ({ id: `s${sy.no}_${i}`, x0: p.x, y0: p.y, x: p.x, y: p.y, a: k.rng.next() * 6.28, on: 0 }));
}
const SYNC = {
  start(g, k) { g.st.sy = { no: 0, m: [], late: 0 }; marks(g, k); },
  tick(g, dt, k) {
    const st = g.st, sy = st.sy, R = FD_ROOM.sync;
    if (sy.wait > 0) { sy.wait -= dt; if (sy.wait <= 0) { if (sy.no >= SYNC_N) return Math.max(0.4, 1 - 0.2 * sy.late); marks(g, k); k.sfx('confirm'); } return; }
    sy.t += dt;
    const r = [0, 0, 1.1, 1.7, 2, 2.2][st.star] || 0, w = [0, 0, 0.9, 1.2, 1.35, 1.45][st.star] || 0;
    for (const m of sy.m) { const a = m.a + sy.t / 1000 * w; m.x = Math.max(R.x + 1.8, Math.min(R.x + R.w - 1.8, m.x0 + Math.cos(a) * r)); m.y = Math.max(R.y + 3.8, Math.min(R.y + R.h - 2.4, m.y0 + Math.sin(a) * r)); }
    // 人が へった・長く かかった: 印を へらす
    if (sy.t > sy.next) { sy.cut++; sy.next = sy.t + (night(g) ? SLOW4 : AGAIN); sy.slow = true; fail(g, k, 'おそい！'); if (st.ph !== 'play') return; }
    const most = Math.max(1, here(g).length - sy.cut);
    if (sy.m.length > most) { if (here(g).length >= sy.m.length) sy.late++; sy.m.sort((a, b) => b.on - a.on).splice(most); k.sfx('cancel'); }
    const ps = able(g), used = new Set(); let new1 = false;
    // 1つの 印に 1人（先に 乗って いた 人が 先）。あとから 同じ 印に 来た 人は 数えない → 帯で あいて いる 印へ
    for (const m of sy.m) { const p = ps.filter((s) => !used.has(s.id) && dist(s, m) < 0.95).sort((a, b) => (b.id === m.by) - (a.id === m.by) || dist(a, m) - dist(b, m))[0]; if (p) used.add(p.id); if (p && !m.on) new1 = true; m.on = p ? 1 : 0; m.by = p?.id || null; }
    const n = sy.m.filter((m) => m.on).length;
    if (new1) k.tone(420 + n * 90, 0.18);
    sy.hold = n === sy.m.length ? sy.hold + dt : 0;
    if (sy.hold < HOLD) return;
    const q = at('sync', [8.5, 1.2]), last = sy.no >= SYNC_N;
    k.say(last ? 'せーの！　ドカーン！\n岩がわれた！' : 'せーの！', last ? 2400 : 1200); k.sfx('smash'); k.sfx(last ? 'shake:420' : 'shake:200');
    k.pop(q.x, q.y - 1.6, night(g) ? (last ? 'グオオ…！' : 'グ…！') : last ? 'まいった～！' : ['いてっ！', 'いてて！', 'ひえ～！'][sy.no - 1] || 'いてっ！', 1200);
    sy.wait = last ? 2400 : 1300;
  },
  hud(g, k, s) { const sy = g.st.sy, n = sy.m.filter((m) => m.on).length, me = s && sy.m.some((m) => m.by === s.id), two = s && !me && sy.m.some((m) => m.on && dist(m, s) < 1.3), q = s && sy.m.filter((m) => !m.on).sort((a, b) => dist(a, s) - dist(b, s))[0]; return { ...(night(g) && !(sy.wait > 0) ? { g: (sy.next - sy.t) / SLOW4, c: sy.next - sy.t < 4000 ? '#ff5a4a' : '#ffd86a' } : {}), n: '●'.repeat(n) + '○'.repeat(sy.m.length - n), s: sy.wait > 0 ? 'せーの！' : me ? 'そのまま、待ってて！' : two && q ? `${arrowTo(s, q)}　あいている印へ！` : `${q && dist(q, s) > 5 ? `${arrowTo(s, q)}　` : ''}${FD_ROOMS.sync.s}` }; },
  objs(g) {
    const sy = g.st.sy, q = at('sync', [8.5, 1.9]), hit = sy.no - (sy.wait > 0 ? 0 : 1), open = hit >= SYNC_N, sh = sy.wait > 900 && !open ? Math.sin(sy.wait / 25) * 0.08 : 0;
    return [...(sy.wait > 0 ? [] : sy.m.map((m) => ({ id: m.id, s: `fd_l_mark${m.on}`, x: m.x, y: m.y }))), open ? { id: 'gate', s: night(g) ? 'fd_dk_gate_0' : 'fd_gate_0', x: q.x, y: q.y - 0.7, k: 1.1 } : { id: 'rock', s: `fd_${night(g) ? 'n_' : ''}rock_${Math.min(3, hit)}`, x: q.x + sh, y: q.y, k: 1.15 }];
  },
  block: () => { const q = at('sync', [8.5, 1.5]); return [-1, 0, 1].map((i) => [Math.floor(q.x) + i, Math.floor(q.y)]); },
};

// ───── C「みんなで答えよう」─────  全員が 同じ 床に 1秒。★2から 床が 入れかわる
const QX = [4.2, 8.5, 12.8], QY = 4.55, QN = 3, ANSWER = 1000, SWAP = 7000;
const zone = (g, i) => ({ x: FD_ROOM.quiz.x + g.st.qz.x[i], y: FD_ROOM.quiz.y + QY });
const inZone = (g, i, s) => { const z = zone(g, i); return Math.abs(s.x - z.x) < 2.05 && Math.abs(s.y - 0.1 - z.y) < 2.2; };
function ask(g, k) { const q = g.st.qz; q.no++; Object.assign(q, { t: 0, hold: 0, wait: 0, miss: 0, swap: 0, off: [0, 0, 0], to: [0, 1, 2], x: QX.slice(), right: -1 }); k.sfx('confirm'); }
const QUIZ = {
  start(g, k) {
    const w = k.world, list = here(g).length ? here(g) : g.people, seen = (w.fdSeen ||= []);
    g.st.qz = { no: -1, score: [], list: drawQuiz({ n: Math.max(1, list.length), names: list.map((s) => s.char.name), jobs: list.map((s) => [s.char.name, JOBS[worn(s.char).job]?.name]), rnd: (n) => rnd(k, n) }, g.st.star, seen) };
    ask(g, k);
  },
  tick(g, dt, k) {
    const st = g.st, q = st.qz, ps = able(g);
    q.t += dt;
    if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0 && q.right >= 0) { if (q.no >= QN - 1) return q.score.reduce((a, b) => a + b, 0) / QN; ask(g, k); } return; }
    // 床が 入れかわる
    if (st.star > 1 && (q.swap += dt) > SWAP && !q.hold) { q.swap = 0; const a = rnd(k, 3), b = (a + 1 + rnd(k, 2)) % 3; [q.to[a], q.to[b]] = [q.to[b], q.to[a]]; k.sfx('horn'); k.say('床が入れ替わるよ！', 1500); }
    let mv = false;
    for (let i = 0; i < 3; i++) { const d = QX[q.to[i]] - q.x[i]; if (Math.abs(d) > 0.02) { mv = true; q.x[i] += Math.sign(d) * Math.min(Math.abs(d), dt * 0.006); } else q.x[i] = QX[q.to[i]]; }
    q.n = [0, 1, 2].map((i) => (q.off[i] ? 0 : ps.filter((s) => inZone(g, i, s)).length));
    const all = here(g).length, top = q.n.indexOf(Math.max(...q.n)), on = q.n.reduce((a, b) => a + b, 0);
    // 全員が そろう。20秒 たったら、乗って いる 人が みんな 同じなら よい。40秒 たったら 多い ほう
    const ok = !mv && q.t > 1200 && q.n[top] > 0 && (q.n[top] >= all || (q.t > 20000 && q.n[top] === on) || q.t > 40000);
    if (ok && q.at === top) q.hold += dt; else { q.hold = 0; q.at = top; }
    if (!ok || q.hold < ANSWER) return;
    q.hold = 0;
    if (q.list[q.no].o[top].ok) {
      q.score.push([1, 0.6, 0.3][q.miss] ?? 0.3); q.right = top; q.wait = 2200; k.sfx('sparkle'); k.say('正解！', 2200); const z = zone(g, top); k.pop(z.x, z.y - 2.2, '★ 正解！ ★', 1800);
    } else {
      q.miss++; q.off[top] = 1; q.wait = 1300; k.sfx('buzz'); k.say('ちがった！　もう1回！', 2200);
      for (const s of ps.filter((s) => inZone(g, top, s))) { bonk(g, k, s, 1200); k.pop(s.x, s.y - 1.5, 'ころん！', 1000); }
      if (q.miss > 1) fail(g, k, '2回まちがえた！');
    }
  },
  hud: (g) => { const q = g.st.qz; return { t: q.n?.some((v) => v && v < here(g).length) ? 'みんなで、そろえよう！' : FD_ROOMS.quiz.s, n: `${q.no + 1}/${QN}`, s: q.list[q.no].q, ...(q.hold > 0 ? { g: q.hold / ANSWER } : {}) }; },
  objs(g) {
    const q = g.st.qz, Q = q.list[q.no], out = [], y = FD_ROOM.quiz.y;
    Q.o.forEach((o, i) => {
      if (q.off[i]) return;
      const x = FD_ROOM.quiz.x + q.x[i], lit = q.right === i || (q.right < 0 && q.n?.[i] > 0), up = q.right === i ? Math.abs(Math.sin(q.t / 130)) * 0.4 : 0;
      out.push({ id: `f${i}`, s: `fd_l_q${i}${lit ? 1 : 0}`, x, y: y + QY });
      if (q.right >= 0 && q.right !== i) return;
      if (o.m) out.push({ id: `p${i}`, s: 'fd_p_stand', x, y: y + 2.1 }, { id: `a${q.no}_${i}`, s: `mon:${o.m}`, x, y: y + 2.14, z: 0.5 + up, k: 1.25 });
      else out.push({ id: `a${q.no}_${i}`, s: o.n ? `fd_s_${i}_n_${o.n}` : `fd_s_${i}_t_${o.t}`, x, y: y + 2.1, z: up });
    });
    if (Q.show) out.push({ id: 'ps', s: 'fd_p_stand', x: FD_ROOM.quiz.x + 5.3, y: y + 8.7 }, { id: `sh${q.no}`, s: `mon:${Q.show}`, x: FD_ROOM.quiz.x + 5.3, y: y + 8.74, z: 0.5, k: 1.3 });
    (Q.crowd || []).forEach((m, i, l) => out.push({ id: `c${q.no}_${i}`, s: `mon:${m}`, x: FD_ROOM.quiz.x + 8.8 + (((i * 3) % l.length) - (l.length - 1) / 2) * 1.35, y: y + 7.7 + (i % 2) * 0.7, z: Math.max(0, Math.sin(q.t / 260 + i * 1.7)) * 0.25 }));
    return out;
  },
};

// ───── D「おにごっこ」─────  人数分の 鍵を 3回 集めると 門が 開く。★2 … ときどき 走る・★3 … 鬼が 2人
const WAVES = 3, ONI = { speed: [0, 3.7, 4.1, 3.9, 4, 4.15], dash: 6.6, laugh: 1500, safe: 5000, tired: 80000, hold: 5000, quiet: 10500, calm: 4000 }; // ★4から: hold … 始めは 動かない・quiet … 始めは 追わない・calm … つかまえた 後、はなれて いく 間
const KEYS = [[2.5, 2], [18.5, 2], [7.5, 2], [13.5, 2], [1.8, 6], [19.2, 6], [1.8, 12.6], [19.2, 12.6], [6.5, 6], [14.5, 6], [6.5, 12.8], [14.5, 12.8], [10.5, 9.6], [2.4, 16.4], [18.6, 16.4], [8.6, 14.4], [12.4, 14.4]];
const gateAt = () => at('oni', FD_ROOM.oni.gate);
function keys(g, k) {
  const o = g.st.on, n = Math.max(1, here(g).length), out = []; let l = KEYS.map((p) => at('oni', p));
  while (out.length < n) { const f = l.map((p) => [p, Math.min(9, ...here(g).map((s) => dist(p, s)), ...out.map((q) => dist(p, q)), ...o.k.map((q) => dist(p, q) + 1)) + k.rng.next() * 2.5]).sort((a, b) => b[1] - a[1]); const p = f[0][0]; l = l.filter((q) => q !== p); out.push(p); }
  o.wave++; o.k = out.map((p, i) => ({ id: `k${o.wave}_${i}`, ...p, got: false }));
}
// 道: 人の いる マスから 広げる → 鬼は 1つ 近い マスへ
export function wayStep(k, o, to, R = FD_ROOM.oni) {
  const W = R.w, ok = (x, y) => x > 0 && y > 0 && x < W - 1 && y < R.h - 1 && k.free(R.x + x, R.y + y), cx = Math.floor(o.x) - R.x, cy = Math.floor(o.y) - R.y, d = new Map([[(Math.floor(to.y) - R.y) * W + Math.floor(to.x) - R.x, 0]]), q = [...d.keys()], goal = cy * W + cx;
  for (let i = 0; i < q.length && !d.has(goal); i++) { const c = q[i], x = c % W, y = (c - x) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + b) * W + x + a; if (!d.has(n) && ok(x + a, y + b)) { d.set(n, d.get(c) + 1); q.push(n); } } }
  let best = null, bd = d.get(goal) ?? 1e9;
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = d.get((cy + b) * W + cx + a); if (v !== undefined && v < bd) { bd = v; best = { x: R.x + cx + a + 0.5, y: R.y + cy + b + 0.6 }; } }
  return best || to;
}
const ONIGO = {
  start(g, k) {
    const st = g.st, f = at('oni', FD_ROOM.oni.foe);
    st.on = { wave: 0, k: [], out: {}, first: 0, hit: 0, safe: {}, l: Array.from({ length: st.star > 2 ? 2 : 1 }, (_, i) => ({ id: `o${i}`, x: f.x + (st.star > 2 ? i * 2.4 - 1.2 : 0), y: f.y, d: 'left', st: 'wake', t: 1600 + i * 900, dash: 6000 + i * 3000 })) };
    if (night(g)) st.on.l.forEach((m, i) => Object.assign(m, at('oni', i ? [19, 1.7] : [2, 1.7]), { d: i ? 'left' : 'right', t: ONI.hold, dash: ONI.quiet + 2000 + i * 3000 })); // ★4から: 入口から いちばん 遠い 左右の おくで 待つ
    keys(g, k); k.sfx('horn');
  },
  tick(g, dt, k) {
    const st = g.st, o = st.on, G = gateAt(), ps = able(g).filter((s) => !o.out[s.id]);
    for (const id of Object.keys(o.safe)) if ((o.safe[id] -= dt) <= 0) delete o.safe[id];
    if (night(g)) backSafe(g, k, o);
    // 鍵
    let left = o.k.filter((q) => !q.got);
    if (left.length > Math.max(1, here(g).length)) { left[0].got = true; left = left.slice(1); }
    for (const q of left) { const p = ps.find((s) => dist(s, q) < 0.95); if (p) { q.got = true; q.by = p.id; k.sfx('item'); k.pop(q.x, q.y - 1.2, '鍵を取った！', 900); } }
    if (o.k.length && o.k.every((q) => q.got)) {
      if (o.wave < WAVES) { keys(g, k); k.sfx('door'); k.say(`開いた！　あと${WAVES + 1 - o.wave}つ！`, 2400); } else { o.k = []; o.open = true; k.sfx('door'); k.sfx('sparkle'); k.say('門が開いた！　走れー！', 2600); }
    }
    // 出口
    if (o.open) {
      for (const s of ps) if (dist(s, G) < 1.9) { o.out[s.id] = 1; k.sfx('confirm'); k.pop(s.x, s.y - 1.4, 'ゴール！', 1200); }
      const inn = here(g).filter((s) => !o.out[s.id]), some = here(g).some((s) => o.out[s.id]);
      o.first = some ? o.first + dt : 0;
      if (some && (!inn.length || o.first > 15000)) return Math.max(0.4, 1 - 0.1 * o.hit);
    }
    // 鬼
    const tired = st.t > ONI.tired, up = night(g) ? awake(g, k) : ps, foes = ps.filter((s) => !o.safe[s.id] && up.includes(s)), early = night(g) && st.t < ONI.quiet;
    if (night(g) && !early && !o.go) { o.go = true; k.sfx('warn'); for (const m of o.l) { m.st = 'wake'; m.t = 1100; m.way = null; k.pop(m.x, m.y - 2.6, '！', 1100); } } // ここから 追いはじめる（1秒 前に 知らせる）
    for (const m of o.l) {
      m.t -= dt; m.dash -= dt; if (m.calm > 0) m.calm -= dt;
      if (m.st === 'wake' || m.st === 'laugh') { if (m.t <= 0) m.st = 'run'; continue; }
      if (m.st === 'wind') { if (m.t <= 0) { m.st = 'dash'; m.t = 1000; } continue; }
      if (m.st === 'dash' && m.t <= 0) { m.st = 'run'; m.dash = 8000; }
      if (m.st === 'run' && st.star > 1 && m.dash <= 0 && !tired && !early && !(m.calm > 0) && foes.some((s) => dist(s, m) < 8)) { m.st = 'wind'; m.t = 700; k.sfx('c15_horn'); k.pop(m.x, m.y - 2.2, night(g) ? '！' : 'ふんがー！', 900); continue; }
      const near = foes.slice().sort((a, b) => dist(a, m) - dist(b, m)), other = o.l.find((q) => q !== m)?.to, to = (near.length > 1 && near[0].id === other ? near[1] : near.find((s) => s.id === m.to && dist(s, m) < dist(near[0], m) + 2)) || near[0], off = early ? at('oni', [m === o.l[0] ? 6.5 : 14.5, 1.7]) : m.calm > 0 ? m.off : null; // off … 追わないで 行く 所
      if (off) { m.to = null; m.go = dist(off, m) > 0.3; if (m.go) { if (!m.way || dist(m, m.way) < 0.12 || (m.think = (m.think || 0) - dt) <= 0) { m.think = 500; m.way = dist(off, m) < 1.3 ? off : wayStep(k, m, off); } const q = dist(m, m.way) || 1, f = Math.min(1, ONI.speed[st.star] * (early ? 0.6 : 1) * dt / 1000 / q), fr = inRoom(k, FD_ROOM.oni), nx = m.x + (m.way.x - m.x) * f, ny = m.y + (m.way.y - m.y) * f; if (Math.abs(m.way.x - m.x) > 0.1) m.d = m.way.x > m.x ? 'right' : 'left'; if (fr(Math.floor(nx), Math.floor(m.y))) m.x = nx; if (fr(Math.floor(m.x), Math.floor(ny))) m.y = ny; } continue; }
      m.to = to?.id; m.go = !!to;
      if (!to) continue;
      const d = dist(to, m), v = (m.st === 'dash' ? ONI.dash : ONI.speed[st.star] * (tired ? 0.6 : 1)) * dt / 1000;
      if (!m.way || dist(m, m.way) < 0.12 || (m.think = (m.think || 0) - dt) <= 0) { m.think = 500; m.way = d < 1.3 ? to : wayStep(k, m, to); }
      const w = d < 1.3 ? to : m.way, q = dist(m, w) || 1, f = Math.min(1, v / q), fr = inRoom(k, FD_ROOM.oni), nx = m.x + (w.x - m.x) * f, ny = m.y + (w.y - m.y) * f;
      if (fr(Math.floor(nx), Math.floor(m.y))) m.x = nx; if (fr(Math.floor(m.x), Math.floor(ny))) m.y = ny;
      if (Math.abs(w.x - m.x) > 0.1) m.d = w.x > m.x ? 'right' : 'left';
      if (dist(to, m) < 0.85) { o.hit++; m.st = 'laugh'; m.t = ONI.laugh; o.safe[to.id] = 2000 + ONI.safe; bonk(g, k, to, 2000); k.sfx('miss'); k.pop(to.x, to.y - 1.6, 'つかまった～！', 1500); if (night(g)) { for (const q of o.l) { q.calm = ONI.laugh + ONI.calm; q.way = null; q.off = KEYS.map((p) => at('oni', p)).sort((a, b) => dist(b, to) - dist(a, to))[q === m ? 0 : 1]; if (q.st === 'wind' || q.st === 'dash') { q.st = 'run'; q.dash = 8000; } } fail(g, k, `${to.char.name}がつかまった！`); } else k.pop(m.x, m.y - 3.4, 'わっはっは！', 1300); if (st.ph !== 'play') return; }
    }
  },
  hud(g, k, s) {
    const o = g.st.on, left = o.k.filter((q) => !q.got), G = gateAt();
    if (s && g.st.diz?.[s.id] > 0) return { n: `あと${left.length}本`, s: 'くらくら…　すぐ動けるよ' };
    if (o.open) return { n: '出口が開いた！', s: s && o.out[s.id] ? 'みんなを待とう！' : `${s ? arrowTo(s, G) : ''}　門まで走れ！` };
    const q = s && left.slice().sort((a, b) => dist(a, s) - dist(b, s))[0];
    return { n: `あと${left.length}本`, s: `${q ? `${arrowTo(s, q)}　` : ''}${FD_ROOMS.oni.s}` };
  },
  objs(g) {
    const o = g.st.on, G = gateAt(), tired = g.st.t > ONI.tired;
    return [{ id: 'gate', s: `fd_${night(g) ? 'dk_' : ''}gate_${o.open ? 0 : WAVES + 1 - o.wave}`, x: G.x, y: G.y - 0.35, k: 1.1 }, ...o.k.filter((q) => !q.got).map((q) => ({ id: q.id, s: 'fd_key', x: q.x, y: q.y })), ...o.k.filter((q) => q.got && here(g).some((s) => s.id === q.by)).map((q) => ({ id: q.id, s: 'fd_key', x: q.x, y: q.y, z: 1.55, k: 0.7, on: q.by })),
      ...o.l.map((m, i) => night(g) ? mon(m, FD_YORU, m.st === 'laugh' || (m.st === 'run' && m.go) || m.st === 'dash' || m.st === 'wind' ? 'run' : tired ? 'tired' : '', 1.15) : mon(m, i ? 'fd_oni2' : 'fd_oni', m.st === 'laugh' ? 'laugh' : m.st === 'dash' || m.st === 'wind' ? 'dash' : tired ? 'tired' : m.st === 'run' && m.go ? 'run' : '', 1.3))];
  },
};
export const GAMES = { catch: CATCH, sync: SYNC, quiz: QUIZ, oni: ONIGO };
