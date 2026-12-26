// 第5部 第3章 第1幕「とびらの中」（第159回 物語の 係）: その場で 遊ぶ 物（しくみは qv-scenes.js）※ ネタバレ注意
//   c17a_blanket … 毛布くばり。ねむる ロボットの そばで 押すと、毛布を かける（1回に 3枚まで もてる。こけの 山の そばを 通ると、また もらえる）
//     ・しっぱいは ない: 鳴る 板を ふむと、近くの まだ かけて いない ロボットが 起きて、ふんだ 人の 後ろを ついて 来る（行列）。そこで 毛布を かけると、その場で すとんと 寝る
//     ・人数で 数が かわる（1人 7台・4人 10台）。だれが かけても よい。かけた 分は 印に のこる（とちゅうで 抜けても・切れても、続きから）
//     ・広場の 卵番に 頼むと、1台 かけて くれる（頼んだ 時だけ・何度でも。かってには 終わらない）
//   c17a_tuck … 卵番の 部屋。寝た 卵番に、みんなで 毛布を かける。1人 1つずつ すみを 持つ（1人の 時は、相棒が 反対の はしを くわえる）
//     ・だれかが 持ったら、いない 人・手の はなせない 人を いつまでも 待たない
import { addScenes, arrowTo } from './qv-scenes.js';
import { runScript } from './scripts.js';
import { buddyAt } from './c15a-steps.js';
import { C17A, C17A_MAP } from '../maps/c17a-flags.js';
import { C17A_MARK, C17A_ROBOS, KP17, roboArt17 } from '../maps/c17a-names.js';
import { IRON_POS17A as P, ROBOS17A, PILES17A, PLATES17A } from '../maps/c17a-rows.js';
import { TUCK17, HELP17 } from '../data/story-c17a.js';

const has = (g, f) => !!g.os.char.flags?.[f];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mid = (q) => ({ x: q.x + 0.5, y: q.y + 0.5 });

// ───── 毛布くばり ─────
export const BLANKET17 = { carry: 3, reach: 1.7, pile: 2, hear: 11, tell: 40000, ask: 1.9, base: 6, line: 3, gap: 1.1 };
const need = (g) => Math.min(ROBOS17A.length, BLANKET17.base + Math.max(1, g.people.length));
const done = (st) => st.r.filter((r) => r.on).length;
const PLATE = new Set(PLATES17A.map(([x, y]) => `${x},${y}`));
const nearest = (list, s) => list.reduce((a, q) => (!a || dist(q, s) < dist(a, s) ? q : a), null);
const LAND = mid(P.land), askable = (g, s) => !g.st.kp && dist(LAND, s) < BLANKET17.ask; // 広場の 卵番に 頼める 所
const later = (st, text, t = 1500) => { st.next = { text, t }; };
// 終わりの 場面へ（みんなの 手が あいてから。始まらない 時は 少しして もう 一度）
function finish(g, k, dt, id) {
  const st = g.st; if ((st.full = (st.full || 0) - dt) > 0 || g.people.some((s) => !s.away && (s.busy || s.battleId))) return;
  st.full = 1500; const s = k.parts.includes(g.os) ? g.os : k.parts[0]; if (s) runScript(k.world, s, id);
}
const acting = (g) => g.people.some((s) => s.busy === 'script'); // 終わりの 場面の 間: 卵番などは 台本の 役者が 出る（2人に ならない ように、こちらは しまう）
const BLANKET = {
  map: C17A_MAP.iron, perHud: true,
  want: (c) => !!c.flags?.[C17A.round] && !c.flags?.[C17A.blanket],
  init(g) { g.live = true; g.st = { r: ROBOS17A.map((q, i) => ({ i, ...mid(q), on: has(g, C17A_ROBOS[i]), fol: null })), have: new Map(), cell: new Map(), trail: new Map(), woke: 0, still: 0, told: false, full: 0, kp: null, next: null }; },
  tick(g, dt, k) {
    const st = g.st;
    if (has(g, C17A_MARK.done)) { finish(g, k, dt, 'c17a_blanket_end'); return; }
    if (st.next && (st.next.t -= dt) <= 0) { k.say(st.next.text, 3000); st.next = null; }
    for (const s of k.parts) {
      if (!st.have.has(s.id)) st.have.set(s.id, BLANKET17.carry); // はじめに 両手 いっぱい
      if (st.have.get(s.id) < BLANKET17.carry && PILES17A.some((q) => dist(mid(q), s) < BLANKET17.pile)) { st.have.set(s.id, BLANKET17.carry); k.sfx('c15b_rustle'); k.pop(s.x, s.y - 1.5, '毛布を、もらった', 1100); }
      // 歩いた 跡（ついて 来る ロボットの 道）
      const tr = st.trail.get(s.id) || [], last = tr[0]; if (!last || dist(last, s) > 0.2) { tr.unshift({ x: s.x, y: s.y }); if (tr.length > 80) tr.pop(); st.trail.set(s.id, tr); }
      const c = `${Math.floor(s.x)},${Math.floor(s.y)}`; if (st.cell.get(s.id) === c) continue; st.cell.set(s.id, c);
      if (PLATE.has(c)) this.ring(g, s, k);
    }
    // 行列（いなく なった 人の 後ろの ロボットは、もとの 所へ もどって、また 寝る）
    const n = new Map();
    for (const r of st.r) {
      if (!r.fol || r.on) continue;
      const tr = st.trail.get(r.fol); if (!g.people.some((s) => s.id === r.fol && !s.away) || !tr) { r.fol = null; Object.assign(r, mid(ROBOS17A[r.i])); continue; }
      const j = n.get(r.fol) || 0; n.set(r.fol, j + 1); const q = tr[Math.min(tr.length - 1, Math.round(((j + 1) * BLANKET17.gap) / 0.2))]; r.x += (q.x - r.x) * Math.min(1, dt / 220); r.y += (q.y - r.y) * Math.min(1, dt / 220);
    }
    // 40びょう 1台も かけて いない 時: 頼める ことだけ 1回 知らせる
    if ((st.still += dt) > BLANKET17.tell && !st.told) { st.told = true; k.say(`広場の${KP17}に、手伝いを頼める`, 3000); }
    if (st.kp && (st.kp.t -= dt) <= 0) st.kp = null;
    if (done(st) >= need(g)) { g.os.char.flags[C17A_MARK.done] = true; g.os.c17aWoke = st.woke; st.full = 900; k.sync(); k.sfx('sparkle'); }
  },
  ring(g, s, k) {
    const st = g.st; k.sfx('sparkle'); k.pop(s.x, s.y - 1.4, 'ちりん！', 900); k.say('ちりん！　鳴る板を、ふんだ', 1600);
    const r = nearest(st.r.filter((q) => !q.on && !q.fol && dist(q, s) < BLANKET17.hear), s);
    if (!r) { const q = nearest(st.r.filter((o) => dist(o, s) < BLANKET17.hear && !o.fol), s); if (q) k.pop(q.x, q.y - 1.7, 'まだ、夜ですか', 1500); later(st, '「まだ、夜ですか」…また、寝た'); return; }
    r.fol = s.id; st.woke++; k.pop(r.x, r.y - 1.7, 'まだ、夜ですか', 1700);
    later(st, st.r.filter((q) => q.fol === s.id && !q.on).length >= BLANKET17.line ? '行列が、できた！　寝ながら、歩いている' : '起きたロボットが、後ろをついて来る');
  },
  // 頼まれた 卵番が 1台 かける
  help(g, k) {
    const st = g.st, r = has(g, C17A_MARK.done) ? null : st.r.find((q) => !q.on && !q.fol) || st.r.find((q) => !q.on); if (!r) return;
    st.kp = { x: r.x + 1.1, y: r.y + 0.1, t: 5000 }; k.say(`ふわり。${KP17}が、一枚かけた`, 2800); this.cover(g, r, k);
  },
  cover(g, r, k) { r.on = true; r.fol = null; g.st.still = 0; g.os.char.flags[C17A_ROBOS[r.i]] = true; k.sfx('c15b_rustle'); k.pop(r.x, r.y - 1.5, 'ふわり', 1100); k.sync(); },
  use(g, s, p, k) {
    const st = g.st; if (has(g, C17A_MARK.done)) return true;
    const r = nearest(st.r.filter((q) => !q.on), p); if (!r || Math.min(dist(r, s), dist(r, p)) > BLANKET17.reach) { if (!askable(g, s)) return false; k.run(HELP17(() => this.help(g, k)), s); return true; }
    const n = st.have.get(s.id) ?? BLANKET17.carry;
    if (n <= 0) { k.say('毛布を、持っていない。こけの山で、もらおう', 2600); return true; }
    st.have.set(s.id, n - 1); this.cover(g, r, k); k.say('ふわり。毛布を、かけた！', 2200); return true;
  },
  objs(g) {
    const st = g.st, end = has(g, C17A_MARK.done) && acting(g), out = st.r.filter((r) => !end || r.on).map((r) => ({ id: `r${r.i}`, s: roboArt17(r.i, r.on ? '_b' : r.fol ? '_walk' : ''), x: r.x, y: r.y }));
    if (end) return out;
    for (const s of g.people) if ((st.have.get(s.id) ?? 0) > 0) out.push({ id: `h${s.id}`, s: `c17x_hold${st.have.get(s.id)}`, x: s.x, y: s.y, z: 1.25, on: s.id });
    out.push(st.kp ? { id: 'kp', s: 'c17x_keeper', x: st.kp.x, y: st.kp.y, d: 'left' } : { id: 'kp', s: 'c17x_keeper_hold', ...LAND }); // ふだんは 広場で 毛布を かかえて いる
    return out;
  },
  tag(g, s) { if (has(g, C17A_MARK.done)) return null; const r = nearest(g.st.r.filter((q) => !q.on), s), d = r ? dist(r, s) : 99; return d < BLANKET17.reach ? [r.x, r.y - 1.4, '毛布をかける'] : d < 5 ? [r.x, r.y - 1.4, r.fol ? '起きたロボット' : 'ねむるロボット'] : askable(g, s) ? [LAND.x, LAND.y - 1.7, '手伝いを頼む'] : null; },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, a = Math.min(done(st), need(g)), b = need(g), h = { t: '毛布配り', n: `${a}／${b}`, g: a / b, c: '#9ad08a' };
    if (has(g, C17A_MARK.done) || a >= b) return h;
    const n = st.have.get(s.id) ?? BLANKET17.carry;
    if (!n) return { ...h, s: `${arrowTo(s, mid(nearest(PILES17A, s)))}　こけの山で、毛布をもらおう` };
    const r = nearest(st.r.filter((q) => !q.on), s); return { ...h, s: r ? `${arrowTo(s, r)}　ねむるロボットの方へ　毛布${n}枚` : '' };
  },
};

// ───── みんなで 毛布を かける ─────
export const TUCK = { reach: 3.4, wait: 7000 };
const COR = [[-1, 0.9], [1, 0.9], [-1, -0.5], [1, -0.5]], ST = TUCK17.seat; // すみ（手前の 左・右・奥の 左・右）
const TUCKIN = {
  map: C17A_MAP.room, perHud: true,
  want: (c) => !!c.flags?.[C17A_MARK.told] && !c.flags?.[C17A.act1],
  init(g) { g.live = true; g.st = { hold: [], t: 0, full: 0, go: false }; },
  tick(g, dt, k) {
    const st = g.st; st.hold = st.hold.filter((id) => g.people.some((s) => s.id === id));
    if (st.go) { finish(g, k, dt, 'c17a_tuck_event'); return; }
    if (!st.hold.length) { st.t = 0; return; }
    st.t += dt; if (st.t > TUCK.wait || (st.t > 900 && k.parts.every((s) => st.hold.includes(s.id)))) { st.go = true; st.full = 500; k.sfx('c15b_rustle'); }
  },
  use(g, s, p, k) {
    const st = g.st; if (dist(ST, s) > TUCK.reach) return false;
    if (!st.go && !st.hold.includes(s.id)) { st.hold.push(s.id); k.sfx('c15b_rustle'); }
    return true;
  },
  look: () => ({ x: ST.x, y: ST.y + 0.6 }),
  objs(g, k) {
    const st = g.st, end = st.go && acting(g), out = end ? [] : [{ id: 'kp', s: 'c17x_keeper_sleep', x: ST.x, y: ST.y }, { id: 'um', s: 'c17x_umb', x: TUCK17.umb[0], y: TUCK17.umb[1] }];
    if (end) { /* 毛布も 役者の 方で かける */ } else if (st.hold.length) out.push({ id: 'bl', s: 'c17x_blanket_open', x: ST.x, y: ST.y + 0.25, z: st.go ? 0.35 : 0.9 }); else out.push({ id: 'bl', s: 'c17x_fold', x: ST.x + 1.6, y: ST.y + 0.8 });
    if (!end) st.hold.slice(0, 4).forEach((id, i) => out.push({ id: `c${i}`, s: 'c17x_corner', x: ST.x + COR[i][0], y: ST.y + COR[i][1], z: 0.9 }));
    const b = g.people.find((m) => buddyAt(k.world, m)); // 相棒は、反対の はし（1人の 時は くわえる）
    if (b) out.push({ id: `bd${b.id}`, s: `c15_buddy_${buddyAt(k.world, b)}`, x: TUCK17.buddy[0] + (st.hold.length ? 0 : 0.6), y: TUCK17.buddy[1], d: 'left' });
    return out;
  },
  tag: (g, s) => (!g.st.go && !g.st.hold.includes(s.id) ? [ST.x, ST.y - 1.7, '毛布をかける'] : null),
  hud: (g, k, s) => (!s || g.st.go || g.st.hold.includes(s.id) ? {} : { t: dist(ST, s) > TUCK.reach ? `${arrowTo(s, ST)}　毛布をかける` : '毛布をかける' }),
};
addScenes({ c17a_blanket: BLANKET, c17a_tuck: TUCKIN });
