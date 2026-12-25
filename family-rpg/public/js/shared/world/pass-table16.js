// 第5部 第2章（第157回 物語の 係）: 渡し台の 場面（火の 山・氷の 山の 入口に 1つずつ。しくみは qv-scenes.js・物の 記録は pass16.js）※ ネタバレ注意
//   ・作った 物を 持って しらべる → となりの 山の 台へ。何も 持って いない 時に しらべる → とどいて いる 物を 受けとる。受けとった 物を 持って しらべる → 台に もどす（ほかの 人に）
//   ・となりの 山に いる 家族には、とどいた 知らせが すぐ 出る
//   ・待たせない: 使う 物が 台に ない 時は、しばらくすると 相棒が 運んで くる（自分が 送った あとは 早い）。1人でも 必ず 進む
import { arrowTo } from './qv-scenes.js';
import { KIND16, SIDE16, inHand16, onTable16, send16, take16, back16, held16, lack16, buddyBring16 } from './pass16.js';

export const WAIT16 = { sent: 14000, near: 60000, idle: 45000, far: 120000, stuck: 120000 }; // 相棒が 来る まで（送った あと・送った あとで となりの 山に 家族が いる 時 … 家族が 作って いる 間に 相棒が 先に 届けない・まだ 送って いない 時・となりの 山に 家族が いて まだ 送って いない 時 … 家族の 物を 先に 待つ）。stuck … 受けとった 人が この間 ずっと 動かなければ、代わりを 1つ
const WALK = 2600, NEAR = 2.3, SEE = 7;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ART = { ice: 'c16x_ice', ember: 'c16x_ember' };

const USED = {}; // 山ごとの「使い終わった」しるし
// 1つの 台。o … { map, at 台の マス, from 相棒の 来る 所, start 山に 来た, make 送る 物を もらった, used 使った, sent・got しるし, obj 目標を 直す 1段, extra 相棒が いる 時の 別の 絵 }
export function passTable(side, o) {
  const T = { x: o.at.x + 0.5, y: o.at.y + 0.5 }, get = KIND16[SIDE16[side].gets], give = SIDE16[side].gives;
  const has = (g, f) => !!g.os.char.flags?.[f];
  const waits = (g) => has(g, o.make) && !has(g, o.used);
  const farSide = SIDE16[side === 'fire' ? 'ice' : 'fire'].maps;
  const farIn = (w) => [...w.sessions.values()].filter((m) => m.inWorld && !m.away && !m.napping && m.map?.startsWith(farSide));
  const waitMax = (g) => { const far = farIn(g.k.world).length; return has(g, o.sent) ? (far ? WAIT16.near : WAIT16.sent) : far ? WAIT16.far : WAIT16.idle; };
  USED[side] = o.used;
  // となりの 山の 人 m に「届いた」と 知らせて よいか（もう だれかが 持って いる・もう 使い終わった 時は 引き返させない）
  const farWants = (w, m) => { const other = side === 'fire' ? 'ice' : 'fire', c = (w.hostOf?.(m) || m).char; return !inHand16(w, m) && !held16(w, other).length && !c?.flags?.[USED[other]]; };
  const note = (g, k, s, f) => { if (!has(g, f)) k.run([['flag', f], ['sync'], o.obj()], s); };
  const nearT = (s, r = NEAR) => dist(s, T) < r;
  return {
    map: o.map, perHud: true,
    want: (c) => !!c.flags?.[o.start],
    init(g) { g.st = { wait: 0, walk: null, still: new Map(), idle: new Set(), top: Math.max(0, ...onTable16(g.k.world, side).map((e) => e.i)) }; },
    liveFor: (g, s) => nearT(s, 5),
    tick(g, dt, k) {
      const st = g.st, w = k.world;
      // 家族から とどいた
      const l = onTable16(w, side), last = l.reduce((a, e) => (e.i > (a?.i || 0) ? e : a), null);
      if (last && last.i > st.top) { if (last.by && waits(g) && !held16(w, side).some((m) => !st.idle.has(m.charId))) { k.sfx('sparkle'); k.pop(T.x, T.y - 1.6, '！', 900); k.say(`${last.by}から、${KIND16[last.k].name}が届いた！`, 4200); } st.top = last.i; }
      // 受けとった まま 動かない 人（スマホを 置いて どこかへ 行った など）
      const held = held16(w, side), old = st.still; st.still = new Map();
      for (const m of held) { const q = old.get(m.charId); st.still.set(m.charId, q && q.x === m.x && q.y === m.y && q.map === m.map ? { ...q, t: q.t + dt } : { x: m.x, y: m.y, map: m.map, t: 0 }); }
      st.idle = new Set([...st.still].filter(([, q]) => q.t >= WAIT16.stuck).map(([id]) => id));
      // 相棒が 運んで くる
      if (st.walk) {
        st.walk.t += dt;
        if (st.walk.t >= WALK && !st.walk.done) {
          st.walk.done = true; const it = buddyBring16(w, side, st.idle);
          if (it) { st.top = Math.max(st.top, it.i); k.sfx('c15_kyu'); k.pop(T.x, T.y - 1.7, '♪', 900); k.say(`{buddy}が、${get.name}を運んできた！`, 4200); }
        }
        if (st.walk.t > WALK * 2.2) st.walk = null;
        return;
      }
      if (waits(g) && lack16(w, side, st.idle)) { st.wait += dt; if (st.wait >= (st.idle.size ? WAIT16.sent : waitMax(g))) { st.wait = 0; st.walk = { t: 0 }; } } else st.wait = 0;
    },
    use(g, s, p, k) {
      if (dist(p, T) > 1.15 && !nearT(s, 1.45)) return false;
      const w = k.world, hand = inHand16(w, s);
      if (hand?.at === 'send') {
        const it = send16(w, s); k.sfx('c15d_plop');
        if (it.k === give) {
          k.pop(T.x, T.y - 1.6, 'いってらっしゃい！', 1300); k.say(`${KIND16[give].name}が、となりの山へ運ばれていく`, 3400);
          for (const m of farIn(w)) if (m !== s && farWants(w, m)) w.send(m, { t: 'toast', text: `${s.char.name}から、${KIND16[give].name}が届いた！\n渡し台を、見てみよう。` });
          note(g, k, s, o.sent);
        } else k.say(`台の上に、${KIND16[it.k].name}を置いた`, 2600);
        return true;
      }
      if (hand) { const it = back16(w, s); k.sfx('select'); k.say(it.k === give ? `となりの山の台へ、${KIND16[it.k].name}をもどした` : `${KIND16[it.k].name}を、台にもどした`, 2600); return true; }
      const it = take16(w, s, side);
      if (it) { k.sfx('item'); k.say(`${it.by || '{buddy}'}が届けた${get.name}を、受け取った！`, 3400); note(g, k, s, o.got); return true; }
      k.sfx('click'); const who = held16(w, side)[0]; k.say(waits(g) && who ? `${get.name}は、\n${who.char.name}が持っている` : waits(g) ? 'まだ、何も届いていない。\n少し、待っていよう' : 'となりの山と、物を渡し合う台だ', 2600);
      return true;
    },
    objs(g, k) {
      const w = k.world, st = g.st, out = onTable16(w, side).slice(0, 3).map((e, i) => ({ id: `it${e.i}`, s: ART[e.k], x: T.x + [0, -0.42, 0.42][i], y: T.y + 0.3 - i * 0.02, z: 0.72 }));
      for (const s of k.parts) { const h = inHand16(w, s); if (h) out.push({ id: `h${s.id}`, s: ART[h.k], x: s.x, y: s.y, z: 1.7, on: s.id }); }
      if (st.walk) { const t = st.walk.t, u = t < WALK ? t / WALK : Math.max(0, 1 - (t - WALK * 1.2) / WALK), x = o.from.x + (T.x + o.side - o.from.x) * Math.min(1, u), y = o.from.y + (T.y + 0.8 - o.from.y) * Math.min(1, u); out.push({ id: `bd${g.os.id}`, s: 'c15_buddy_4', x, y, d: (t < WALK) === (T.x > o.from.x) ? 'right' : 'left' }); if (t < WALK) out.push({ id: 'bi', s: ART[SIDE16[side].gets], x, y, z: 1.9 }); }
      return out;
    },
    tag(g, s) {
      if (!nearT(s, 3.2)) return null;
      const w = g.k.world, h = inHand16(w, s);
      return [T.x, T.y - 1.5, h?.at === 'send' ? `${KIND16[h.k].name}を置く` : h ? '台にもどす' : onTable16(w, side).length ? `${get.name}を受け取る` : '渡し台'];
    },
    hud(g, k, s) {
      if (!s) return {};
      const w = k.world, h = inHand16(w, s), st = g.st;
      if (h?.at === 'send') return nearT(s, SEE) ? { t: '渡し台', s: '調べて、台に置こう' } : { t: `${KIND16[h.k].name}を持っている`, s: `${arrowTo(s, T)}　渡し台へ` };
      if (h || !waits(g)) return {};
      if (onTable16(w, side).length) return { t: `${get.name}が、届いている`, s: nearT(s, SEE) ? '調べて、受け取ろう' : `${arrowTo(s, T)}　渡し台へ` };
      if (!nearT(s, SEE + 5)) return {};
      const who = held16(w, side)[0];
      if (who && !st.idle.has(who.charId) && !st.walk) return { t: `${get.name}は、${who.char.name}が持っている`, s: '一緒に、行ってみよう' };
      const max = st.idle.size ? WAIT16.sent : waitMax(g);
      if (!st.walk && max >= WAIT16.near) return { t: '家族が届けてくれるのを、待とう', g: Math.min(1, st.wait / max), c: '#8ae0a0', s: '遅い時は、{buddy}が運んでくる' };
      return { t: '{buddy}が、荷物を運んでいる', g: st.walk ? 1 : Math.min(1, st.wait / max), c: '#8ae0a0', s: '少し、待っていよう' };
    },
  };
}
