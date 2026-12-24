// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）: 密林で 遊ぶ 物 3つ（しくみは qv-scenes.js・とぶ 絵は field.js の ride の by）※ ネタバレ注意
//   つる … ゆれて いる つるが 近づいた 時に A → 川の 向こうへ。早い・おそいと ぽちゃん（同じ 岸に もどる）。2回 ぬれたら、つぎは いつ 押しても わたれる
//   花 … 向きが かわる 大きな 花。A で、その 向きへ とんで いく（どこへ 着いても こまらない）
//   滝 … とび石の 上に 水の 柱が 落ちて くる。輪が 出たら よける。ぬれたら 前の 休み場へ。4回 ぬれると 滝は 静かに
import { addScenes, arrowTo } from './qv-scenes.js';
import { C15C, C15C_MAP } from '../maps/c15c-flags.js';
import { JUN_POS15C as J, FALL_POS15C as F } from '../maps/c15c-rows.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const land = (map, p, dir) => [['teleport', map, p.x, p.y, dir]];

// ───── つると 花（密林）─────
const SWING = 2400, TURN = 1100;
const VINES = J.vines.flatMap((v, i) => [['a', 'b'], ['b', 'a']].map(([f, t]) => ({ id: `${i}${f}`, dir: v.dir, on: at(v[f]), to: at(v[t]), at: { x: (v[f].vx ?? v[f].x) + 0.5, y: (v[f].vy ?? v[f].y) + 0.5 } })));
const swing = (g) => (Math.sin((g.t / SWING) * Math.PI * 2) + 1) / 2; // 1 … こちらに 近い
const near = (v) => v > 0.55;
const aim = (b, g) => b.to[Math.floor(g.t / TURN) % b.to.length];
const BLOOM = J.blooms.map((b) => ({ ...b, c: at(b) }));
const WILD = {
  map: C15C_MAP.jungle, want: (c) => !!c.flags?.[C15C.feast], perHud: true,
  init(g) { g.st = { miss: new Map() }; },
  use(g, s, p, k) {
    const v = VINES.find((q) => dist(q.at, s) < 1.7 && dist(q.on, s) < 1.7);
    if (v) {
      const m = g.st.miss.get(s.id) || 0, ok = near(swing(g)) || m >= 2, [dx, dy] = [v.to.x - v.on.x, v.to.y - v.on.y], dir = v.dir === 'h' ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      if (ok) { g.st.miss.set(s.id, 0); k.pop(s.x, s.y - 1.6, 'えいっ！', 700); return k.run([['ride', [[v.to.x, v.to.y]], 6.5, 'vine'], ...land(g.map, v.to, dir), ['sfx', 'step']], s); }
      g.st.miss.set(s.id, m + 1); k.pop(s.x, s.y - 1.6, 'あっ', 700);
      return k.run([['ride', [[v.on.x + dx * 0.4, v.on.y + dy * 0.4]], 5, 'splash'], ['sfx', 'c15_splash'], ['wait', 260], ['ride', [[v.on.x, v.on.y]], 7, 'splash'], ...land(g.map, v.on, dir)], s);
    }
    const b = BLOOM.find((q) => dist(q.c, s) < 1.75);
    if (b) { const [dir, x, y] = aim(b, g), T = { x: x + 0.5, y: y + 0.5 }; k.pop(b.c.x, b.c.y - 2, 'ぽーーん！', 900); k.sfx('c15_doko'); return k.run([['ride', [[b.c.x, b.c.y]], 6, 'splash'], ['ride', [[T.x, T.y]], Math.max(7, dist(b.c, T) / 1.7), 'flower'], ...land(g.map, T, dir), ['sfx', 'step']], s); }
    return false;
  },
  objs(g) {
    const u = swing(g), out = VINES.map((v) => { const t = 0.42 * (1 - u); return { id: `v${v.id}`, s: 'c15cx_vine', x: v.at.x + (v.to.x - v.on.x) * t, y: v.at.y + (v.to.y - v.on.y) * t + 0.02, z: 0.5 + (1 - u) * 0.4 }; });
    BLOOM.forEach((b, i) => { const [dir] = aim(b, g), d = { left: [-1.5, 0], right: [1.5, 0], up: [0, -2.4], down: [0, 1.1] }[dir]; out.push({ id: `b${i}`, s: `c15cx_aim_${dir}`, x: b.c.x + d[0], y: b.c.y + d[1] + 0.4 }); });
    return out;
  },
  tag(g, s) {
    const b = BLOOM.find((q) => dist(q.c, s) < 2.6); if (b) return [b.c.x, b.c.y - 2.6, `${{ left: '←', right: '→', up: '↑', down: '↓' }[aim(b, g)[0]]} ${aim(b, g)[3]}`];
    return null;
  },
  hud(g, k, s) {
    if (!s) return {};
    const v = VINES.find((q) => dist(q.on, s) < 2.6), u = swing(g);
    if (v) return { t: 'ゆれるつる', g: u, b: [0.55, 1], c: near(u) ? '#ffd23a' : '#7ae06a', s: near(u) ? '今だ！　飛びつこう' : 'つるが、来るのを待とう' };
    const b = BLOOM.find((q) => dist(q.c, s) < 2.6);
    return b ? { t: '乗れる花', s: b.to.length > 1 ? '行きたい向きになったら、Aで飛ぼう' : 'Aで、飛ぼう' } : {};
  },
};

// ───── 滝の とび石 ─────
const WARN = 1200, REST = 1500;
const POOL = {
  map: C15C_MAP.fall, area: [12, 16, 20, 24], want: (c) => !!c.flags?.[C15C.feast], perHud: true,
  init(g) { g.st = { t: 900, on: [], wet: 0, turn: 0 }; },
  tick(g, dt, k) {
    const st = g.st, here = k.parts.filter((s) => Math.abs(s.x - 22) < 3 && s.y > 18 && s.y < 37.5);
    if (!here.length || st.wet >= 4) { st.on = []; return; }
    st.t -= dt; if (st.t > 0) return;
    if (!st.on.length) { st.turn++; st.on = F.gush.filter((_, i) => (i + st.turn) % 2 === 0); st.t = WARN + st.wet * 250; return; }
    for (const q of st.on) {
      k.pop(q.x, q.y - 0.4, 'ざばーっ！', 700);
      for (const s of here) if (Math.abs(s.x - q.x) < 1.9 && Math.abs(s.y - q.y) < 1.05) { st.wet++; const r = F.rests.filter((p) => p.y > s.y).sort((a, b) => a.y - b.y)[0] || F.rests[0], T = { x: r.x + 1, y: r.y + 0.5 }; k.pop(s.x, s.y - 1.4, 'びしょびしょ！', 1100); k.run([['ride', [[T.x, T.y]], 6, 'splash'], ...land(g.map, T, 'up')], s); if (st.wet === 4) k.say('滝が、少しだけ静かになった。\n…今のうちに、渡ろう', 3200); }
    }
    k.sfx('splash'); k.sfx('shake:90'); st.on = []; st.t = REST + st.wet * 300;
  },
  objs: (g) => g.st.on.map((q, i) => ({ id: `g${i}`, s: 'c15bx_ring', x: q.x, y: q.y + 0.9, k: 0.8 })),
  hud(g, k, s) { const st = g.st; if (!s || Math.abs(s.x - 22) > 3 || s.y > 38 || s.y < 18.5) return {}; return st.on.length ? { t: '滝の飛び石', g: Math.max(0, st.t / WARN), c: '#58c4ff', s: '輪の所に、水が落ちてくる！' } : { t: '滝の飛び石', s: s.char?.flags?.[C15C.boss] ? '↓　石を渡って、岸へもどろう' : '↑　石を渡って、滝の裏へ行こう' }; },
};
addScenes({ c15c_wild: WILD, c15c_pool: POOL });
void arrowTo;
