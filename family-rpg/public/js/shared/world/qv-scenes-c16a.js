// 第5部 第2章 第1幕（第156回 物語の 係）: その場で 遊ぶ 物（しくみは qv-scenes.js）※ ネタバレ注意
//   c16a_yu … 湯かげん。① 相棒の 鼻で 温かい 所を さがして ほる（3か所。水・熱い 湯・当たり。じゅんばんは 自由だが、当たりは 3つめ）
//     ② 赤い 川・青い 川の せきを 少しずつ 開けて、ちょうど よい 湯に する（1人でも できる・家族なら せきを 分けて 持てる）
//     ・しっぱいは ない: 開けすぎても、もう 片方を 開ければ 合う（どちらも MAX16 まで）。熱い ＝ ほのおの 形・冷たい ＝ 雪の 形（色だけで 見分けさせない）
//     ・せきの 具合は 家族の 世界（サーバー）に ある。全員 はなれても、開けた しるし（red・blue）は のこる
import { addScenes, arrowTo, lostRun } from './qv-scenes.js';
import { qvCall } from './family-call.js';
import { C16A, C16A_MAP } from '../maps/c16a-flags.js';
import { C16A_MARK } from '../maps/c16a-names.js';
import { VAL_POS16A as V } from '../maps/c16a-rows.js';
import { C16A_HOOKS } from '../data/story-c16a.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), has = (c, f) => !!c.flags?.[f];
export const MAX16 = 5, NEED16 = 3; // せきは 5だん・3だんずつ 開いて つり合えば ちょうど よい
const FILL_MS = 900; // 湯が 1だん かわる 間
const AT = V.digs.map((d) => ({ x: Math.floor(d.x) + 0.5, y: Math.floor(d.y) + 0.5, k: d.k }));
const W = { r: { x: V.weirR.x + 1.5, y: V.weirR.y + 0.5 }, b: { x: V.weirB.x + 1.5, y: V.weirB.y + 0.5 } };
export const yuOf = (r, b) => (r + b <= 0 ? 'cold' : r - b >= 1 ? 'hot' : b - r >= 1 ? 'cold' : 'good');
const nearWeir = (s) => (dist(s, W.r) < 2.7 ? 'r' : dist(s, W.b) < 2.7 ? 'b' : null);
const YU = {
  map: C16A_MAP.valley, area: [20, 20, 32, 20],
  want: (c) => has(c, C16A.name) && !(has(c, C16A.bath) && (has(c, C16A_MARK.night) || has(c, C16A.drum))), // 湯が できた 夜の 場面が おわるまで
  perHud: true,
  init(g) { const c = g.os.char; g.live = true; g.st = { dug: new Set(), r: has(c, C16A_MARK.red) ? 1 : 0, b: has(c, C16A_MARK.blue) ? 1 : 0, R: 0, B: 0, t: 0, good: 0, ding: 0, sniff: 0 }; },
  tick(g, dt, k) {
    const st = g.st, c = g.os.char;
    if (has(c, C16A.bath)) { if (lostRun(g, k)) k.all(C16A_HOOKS.nightScene()); return; } // 夜の とちゅうで 切れた: 夜の はじめから
    if (!has(c, C16A_MARK.dig)) { // さがす: ときどき、相棒が 鼻で 教える
      if (st.dug.size >= AT.length && lostRun(g, k)) return void k.all(C16A_HOOKS.digWarm()); // 当たりの 話の とちゅうで 切れた
      st.sniff -= dt; if (st.sniff <= 0) { st.sniff = 4200; const q = this.next(g), s = q && k.parts[0]; if (s) k.pop(s.x, s.y - 2.1, `くんくん…　${arrowTo(s, q)}`, 1500); }
      return;
    }
    // 湯は 少し おくれて ついて くる
    st.t += dt; if (st.t >= FILL_MS) { st.t = 0; const up = (a, z) => a + Math.sign(z - a); if (st.R !== st.r || st.B !== st.b) { st.R = up(st.R, st.r); st.B = up(st.B, st.b); k.sfx('c15b_rustle'); } }
    const ok = st.R === st.r && st.B === st.b && st.R === st.B && st.R >= NEED16;
    st.good = ok ? st.good + dt : 0;
    if (st.good > 1500 && (!st.fin || lostRun(g, k))) { if (qvCall(g, k, '谷の湯')) return; st.fin = true; k.sfx('sparkle'); k.all(C16A_HOOKS.bathScene(), k.parts[0]); }
  },
  next(g) { const l = AT.filter((d) => !g.st.dug.has(d.k)); return l.find((d) => d.k !== 'warm') || l[0]; },
  use(g, s, p, k) {
    const st = g.st, c = g.os.char; if (has(c, C16A.bath)) return false;
    if (!has(c, C16A_MARK.dig)) {
      const d = AT.find((q) => !st.dug.has(q.k) && dist(q, s) < 1.7); if (!d) return false;
      if (d.k === 'warm' && st.dug.size < 2) { k.say('ここが、一番温かい。\nでも、土がまだ固い。ほかも、ほってみよう。', 2600); return true; }
      st.dug.add(d.k); st.sniff = 2600; k.all(d.k === 'cold' ? C16A_HOOKS.digCold() : d.k === 'hot' ? C16A_HOOKS.digHot() : C16A_HOOKS.digWarm(), s);
      return true;
    }
    const w = nearWeir(s); if (!w) return false;
    if (st.fin) return true;
    if (st[w] >= MAX16) { k.say('せきは、もう、全部開いている。', 1500); return true; }
    st[w]++; k.sfx('chest'); k.pop(W[w].x, W[w].y - 1.7, '★'.repeat(st[w]), 1200);
    if (st[w] === 1) { (c.flags ||= {})[w === 'r' ? C16A_MARK.red : C16A_MARK.blue] = true; k.sync(); }
    return true;
  },
  objs(g) {
    const st = g.st, out = []; if (!has(g.os.char, C16A_MARK.dig)) return out;
    void st; return out;
  },
  // 湯の 今の ぐあい（client の laidOn が 絵を えらぶ）
  flow: (g) => (has(g.os.char, C16A_MARK.dig) && !has(g.os.char, C16A.bath) ? { yu: yuOf(g.st.R, g.st.B), r: g.st.r, b: g.st.b } : null),
  tag(g, s) {
    const st = g.st; if (has(g.os.char, C16A.bath)) return null; if (!has(g.os.char, C16A_MARK.dig)) { const d = AT.find((q) => !st.dug.has(q.k) && dist(q, s) < 3.2); return d ? [d.x, d.y - 1, '温かい地面'] : null; }
    const w = nearWeir(s); return w ? [W[w].x, W[w].y + 1.6, w === 'r' ? '赤い川のせき（熱い）' : '青い川のせき（冷たい）'] : null;
  },
  hud(g, k, s) {
    if (!s || has(g.os.char, C16A.bath)) return {};
    const st = g.st;
    if (!has(g.os.char, C16A_MARK.dig)) { const q = this.next(g); return { t: '湯を探そう', n: `${st.dug.size}／3`, s: q ? (dist(q, s) < 1.7 ? 'ここだ！　ボタンで、ほろう' : `${arrowTo(s, q)}　{buddy}の鼻が、向いている`) : '' }; }
    const yu = yuOf(st.R, st.B), n = `赤${st.r}　青${st.b}`, w = nearWeir(s), low = Math.min(st.R, st.B) < NEED16, to = (z) => (w === z ? 'ボタンで、少し開けよう' : `${arrowTo(s, W[z])}　${z === 'r' ? '赤い川のせきへ' : '青い川のせきへ'}`);
    if (st.r === st.b && st.r >= NEED16) return { t: 'ちょうどいい！', n, g: 0.5, b: [0.38, 0.62], c: '#ffd0dc', s: '湯気が、丸くなってきた…' };
    const g1 = Math.max(0, Math.min(1, 0.5 + (st.R - st.B) * 0.12)), z = st.r > st.b ? 'b' : st.b > st.r ? 'r' : w || 'r';
    return { t: st.r + st.b === 0 ? 'まだ、からっぽ' : yu === 'hot' ? '熱い！' : yu === 'cold' ? '冷たい！' : low ? 'もう少し、湯を増やそう' : 'いい感じ', n, g: st.r + st.b === 0 && st.R + st.B === 0 ? 0 : g1, b: [0.38, 0.62], c: yu === 'hot' ? '#ff8a4a' : yu === 'cold' ? '#7ac8ff' : '#ffd0dc', s: to(z) };
  },
};
addScenes({ c16a_yu: YU });
