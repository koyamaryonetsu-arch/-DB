// 第5部 第2章 第3幕「氷の山」（第157回 物語の 係）: その場で 遊ぶ 物（しくみは qv-scenes.js）※ ネタバレ注意
//   c16c_slope … 灯りの 坂。戸の 灯り（消えない 火種）から 火を 分けて もらい、すべる 坂を 下りて、5つの 灯りに 順番に ともす
//     ・分けた 火は 長く もたない（16びょう。消える たびに 長もちに なり、4回めからは 消えない）。ともった 灯りなら どこでも また もらえる
//     ・家族どうし: 火を 持って いる 人の そばに 行くと、火を 分けて もらえる・2人とも 火が 元気に なる
//     ・迷ったら、息の 文字が 正しい 道の 上に 出る。どの 道を すべっても 必ず 下に 着く。ともした 灯りは のこる（とちゅうで 切れても つづきから）
//   c16c_table … 入口の 渡し台（pass-table16.js）と、氷の 戸の 灯り
import { addScenes, arrowTo, lostRun } from './qv-scenes.js';
import { passTable } from './pass-table16.js';
import { inHand16, use16 } from './pass16.js';
import { C16C, C16C_MAP } from '../maps/c16c-flags.js';
import { C16C_MARK, C16C_LAMPS } from '../maps/c16c-names.js';
import { FOOT_POS16C as F, LAMPS16C as LP, TER16C, LANE_X, LANE_W, laneOf } from '../maps/c16c-rows.js';
import { C16C_HOOKS, objStep16c } from '../data/story-c16c.js';

const has = (g, f) => !!g.os.char.flags?.[f];
export const FLAME16 = { t: 16000, more: 4000, lost: 3 }; // 分けた 火が もつ 間・消える たびに 長く・この 回数 消えたら もう 消えない
const lit = (g, i) => (i < 0 ? has(g, C16C.door) : has(g, C16C_LAMPS[i])); // -1 … 戸の 灯り
const next = (g) => LP.findIndex((_, i) => !lit(g, i));
const spot = (q) => ({ x: q.x + 0.5, y: q.y + 0.5 });
const close = (q, s, p, r = 1.4) => Math.hypot(q.x + 0.5 - s.x, q.y + 0.5 - s.y) < r || Math.hypot(q.x + 0.5 - p.x, q.y + 0.5 - p.y) < 1;
const warm = (g, s) => [-1, 0, 1, 2, 3, 4].some((i) => lit(g, i) && close(i < 0 ? F.lamp0 : LP[i], s, s, 2.6)); // ともった 灯りの そば・上の 帯の 文を 読んで いる 間は、分けた 火は へらない
const full = (st) => FLAME16.t + Math.min(FLAME16.lost, st.lost) * FLAME16.more;
const SLOPE = {
  map: C16C_MAP.foot, area: [11, 29, 44, 62], perHud: true,
  want: (c) => !!c.flags?.[C16C.door] && !c.flags?.[C16C.slope],
  init(g) { g.live = true; g.st = { fire: new Map(), lost: 0, slow: 0, n: next(g), fin: false }; },
  tick(g, dt, k) {
    const st = g.st, n = next(g);
    // 灯りの そば: 火を もらう（さわらなくても）・つぎの 灯りに ともす
    for (const s of k.parts) {
      let f = st.fire.get(s.id) || 0;
      const src = !f && [-1, 0, 1, 2, 3, 4].find((i) => lit(g, i) && close(i < 0 ? F.lamp0 : LP[i], s, s, 1.6));
      if (src !== false && src !== undefined) { f = full(st); k.sfx('fire'); k.pop(s.x, s.y - 1.8, 'ぽっ', 700); }
      if (f > 0) {
        if (n >= 0 && close(LP[n], s, s, 1.5)) { light(g, s, n, k); f = full(st); } else if (st.lost < FLAME16.lost && !(g.lineT > 0) && !warm(g, s)) { f -= dt; if (f <= 0) { f = 0; st.lost++; k.sfx('wind'); k.pop(s.x, s.y - 1.8, 'ふっ…', 1000); k.say(st.lost >= FLAME16.lost ? '火が、消えた…。\n次の火は、もう消えない気がする' : '分けた火が、消えた。\nともった灯りで、もう一度もらおう', 3400); } }
      }
      st.fire.set(s.id, f);
    }
    // 火を 分ける
    for (const s of k.parts) if (st.fire.get(s.id) > 0) for (const m of k.parts) if (m !== s && Math.hypot(m.x - s.x, m.y - s.y) < 1.3) {
      const a = st.fire.get(s.id), b = st.fire.get(m.id) || 0, top = full(st);
      if (!b || Math.min(a, b) < top * 0.6) { if (!b || top - Math.min(a, b) > 2500) { k.sfx('fire'); k.pop((s.x + m.x) / 2, Math.min(s.y, m.y) - 1.9, b ? 'ぽかぽか' : '火を、分けた！', 1000); } st.fire.set(s.id, top); st.fire.set(m.id, top); }
    }
    st.slow = st.n === n ? st.slow + dt : 0; st.n = n;
    // ごほうびの ある 場面: 少し 切れた 人が もどるのを 20秒まで 待って、みんなで（とちゅうで 消えたら もう一度）
    if (n < 0) { st.fw = (st.fw || 0) + dt; if (lostRun(g, k) || (!st.fin && st.fw > 20000)) { st.fin = true; k.all(C16C_HOOKS.slopeScene()); } }
  },
  use(g, s, p, k) { const n = next(g), i = LP.findIndex((q) => close(q, s, p)); if (i < 0) return false; if (lit(g, i)) k.say('灯りの火が、ゆれている', 1600); else if (i !== n) k.say('ともらない…。\n上から、順番にともすみたいだ', 2600); else k.say('火がない。\nともった灯りで、分けてもらおう', 2600); return true; },
  objs(g, k) {
    const st = g.st, out = [];
    for (const s of k.parts) { const f = st.fire.get(s.id) || 0; if (f > 0) out.push({ id: `f${s.id}`, s: f > full(st) * 0.4 ? 'c16x_flame' : 'c16x_flame_low', x: s.x, y: s.y, z: 1.65, on: s.id }); }
    if (st.lost || st.slow > 20000) { const n = next(g); if (n >= 0) { const l = laneOf(LP[n].x), y = TER16C[n].y1; out.push({ id: `br${n}`, s: 'c16x_breath', x: LANE_X[l] + LANE_W / 2, y: y + 0.4, z: 1.2 }); } }
    return out;
  },
  glow: (g) => [...[-1, 0, 1, 2, 3, 4].filter((i) => lit(g, i)).map((i) => { const q = i < 0 ? F.lamp0 : LP[i]; return [q.x + 0.5, q.y + 0.5, 3.4]; }), ...g.k.parts.filter((s) => g.st.fire.get(s.id) > 0).map((s) => [s.x, s.y, 2.2])],
  tag(g, s) {
    const st = g.st, n = next(g); if (n < 0) return null;
    if (Math.hypot(LP[n].x - s.x, LP[n].y - s.y) < 4) return [LP[n].x + 0.5, LP[n].y - 1.2, st.fire.get(s.id) > 0 ? 'ともそう' : '消えた灯り'];
    if (st.lost || st.slow > 20000) { const l = laneOf(LP[n].x), y = TER16C[n].y1; if (s.y < y + 1 && s.y > y - 6) return [LANE_X[l] + LANE_W / 2, y - 0.4, '「こっちだよ」']; }
    return null;
  },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, n = next(g), f = st.fire.get(s.id) || 0, c = `灯り ${LP.filter((_, i) => lit(g, i)).length}/5`;
    if (n < 0) return { t: '全部、ともった！' };
    if (f > 0) return { t: st.lost >= FLAME16.lost ? '消えない、分けた火' : '分けた火', n: c, g: f / full(st), c: f < 4000 ? '#6ab8ff' : '#ffb04a', s: `${arrowTo(s, spot(LP[n]))}　次の灯りへ、すべって行こう` };
    const src = [-1, 0, 1, 2, 3, 4].filter((i) => lit(g, i)).map((i) => (i < 0 ? F.lamp0 : LP[i])).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
    return { t: '火がない', n: c, s: `${src ? arrowTo(s, spot(src)) : '↑'}　ともった灯りか、家族から分けてもらおう` };
  },
};
function light(g, s, n, k) {
  g.os.char.flags[C16C_LAMPS[n]] = true; k.sync(); k.sfx('sparkle'); k.sfx('fire');
  k.pop(LP[n].x + 0.5, LP[n].y - 1.4, 'ぽうっ', 1200); k.say(['一つ目の灯りが、ともった！', '二つ目！　雪が、とけていく', '三つ目！　半分、越えたよ', '四つ目！　あと一つ', '最後の灯りが、ともった！'][n], 3000);
  for (const m of g.people) { m.char.flags[C16C_MARK.on] = true; k.world.sendSelf(m); } // いっしょに ともした 人（ごほうびを もらうまで）
}

// 渡し台＋氷の 戸の 灯り（同じ 広場）
const table = passTable('ice', { map: C16C_MAP.foot, at: F.table, from: { x: 4, y: 16 }, side: -1.3, start: C16C.start, make: C16C.wool, used: C16C.door, sent: C16C_MARK.sent, got: C16C_MARK.got, obj: objStep16c });
const TABLE = {
  ...table, area: [0, 3, 58, 24],
  use(g, s, p, k) {
    if (close(F.lamp0, s, p)) {
      if (has(g, C16C.door)) return false;
      if (g.st.set) return true;
      const who = [s, ...k.parts].find((m) => inHand16(k.world, m)?.k === 'ember');
      if (!who) { k.sfx('click'); k.say(has(g, C16C.wool) ? '消えた灯りだ。\n消えない火種があれば、ともせそうだ' : '消えた灯りだ。\n凍りついている', 3000); return true; }
      use16(k.world, who, 'ember', () => { g.os.char.flags[C16C.door] = true; }); g.st.set = true; k.all(C16C_HOOKS.doorScene(), s); return true;
    }
    return table.use(g, s, p, k);
  },
  tag(g, s) { const d = Math.hypot(F.lamp0.x + 0.5 - s.x, F.lamp0.y + 0.5 - s.y); if (d < 2.8 && !has(g, C16C.door)) return [F.lamp0.x + 0.5, F.lamp0.y - 1.2, inHand16(g.k.world, s)?.k === 'ember' ? '火をともす' : '消えた灯り']; return table.tag(g, s); },
  hud(g, k, s) {
    if (s && !has(g, C16C.door) && inHand16(k.world, s)?.k === 'ember') return { t: '消えない火種', s: `${arrowTo(s, spot(F.lamp0))}　氷の戸の、消えた灯りへ` };
    return table.hud(g, k, s);
  },
};
addScenes({ c16c_slope: SLOPE, c16c_table: TABLE }); // 戸が 開いた あとは、戸の 灯りから 下は 坂の 場面が 先
