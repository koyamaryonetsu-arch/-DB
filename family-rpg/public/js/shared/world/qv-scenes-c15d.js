// 第5部 第1章 第4幕「大あごの王」（第154回 物語の 係）: その場で 遊ぶ 物 2つ（しくみは qv-scenes.js）※ ネタバレ注意
//   c15d_hide … 足音の 道。ずしん、と 地面が ゆれたら 骨の かげへ。王が 前を 通って いく。通りすぎたら 走る
//     ・王が 見えるのは 顔の 前だけ（真下と 後ろは 見えない）。つかまっても、鼻息で 前の 骨の かげまで ころがる だけ（HPは へらない）
//     ・つかまる たびに 王は 近くしか 見なく なり、4回めからは においを かいで 通りすぎる（小さい 子でも 必ず ぬけられる）
//   c15d_ride … 朝の 草の 海を、相棒の 背中で 走る。しっぱいは ない。くらを えらぶ（1人 1つ）→ 東の 丘まで。A で ほえる・ならぶと 風に のる・鳥・花びら・いっしょに 走る 竜・遠くの 首長が 返事を する
import { addScenes, arrowTo } from './qv-scenes.js';
import { C15D, C15D_MAP } from '../maps/c15d-flags.js';
import { C15D_MARK, SADDLES } from '../maps/c15d-names.js';
import { BONE_POS15D as B, RUN_POS15D as R, runMid } from '../maps/c15d-rows.js';
import { KING, KING_STEP } from '../c15d-king.js';
import { herdNow } from '../c15-herd.js';
import { SHADE15D, inShade15d } from '../c15d-shade.js';
import { MAPS } from '../maps/index.js';
import { C15D_HOOKS } from '../data/story-c15d.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const has = (c, f) => !!c.flags?.[f];

// ═════════════ 足音の 道 ═════════════
export { SHADE15D, inShade15d };
const inRoad = (s) => s.x > B.road.x0 - 6 && s.x < B.goal.x && s.y < 28.4;
export const REST15D = 5600, NEAR15D = 3000, WALK15D = 5.2; // 静かな 間・足音が 近づく 間（ミリ秒）・歩く 速さ（マス/秒）
const eye = (st) => (st.found >= 4 ? 0 : Math.max(6, 15 - st.found * 3)); // 見える 長さ（マス）
export const seen15d = (st, s) => { const q = st.k, ax = (s.x - q.x) * q.dir; return !!q && ax > 1.5 && ax < 4 + eye(st) && eye(st) > 0; };
const HIDE = {
  map: C15D_MAP.bone, area: [8, 8, 98, 22],
  want: (c) => has(c, C15D_MARK.road) && !has(c, C15D.hide),
  perHud: true,
  init(g) { g.live = true; g.st = { ph: 'rest', t: 2600, k: null, found: 0, n: 0, seen: new Map(), last: new Map(), hit: null, goal: 0, said: 0 }; },
  tick(g, dt, k) {
    const st = g.st, on = k.parts.filter(inRoad); st.t -= dt;
    for (const s of k.parts) { const i = SHADE15D.findIndex((q) => Math.abs(q.x - s.x) < 2.7 && Math.abs(q.y - s.y) < 1.4); if (i >= 0) st.last.set(s.id, i); }
    // 東の はしに 着いた: みんな そろうか、12びょうで
    const done = k.parts.filter((s) => s.x >= B.goal.x - 0.5);
    if (done.length) { st.goal += dt; if ((done.length === k.parts.length || st.goal > 12000) && !st.fin) { st.fin = true; k.parts.forEach((s, i) => { if (s.x < B.goal.x - 0.5) k.put(s, B.goal.x + 0.5, B.goal.y + 0.5 + (i % 3) * 0.8, 'right'); }); k.all(C15D_HOOKS.hideEnd(), done[0]); return; } }
    if (st.ph === 'rest') {
      if (st.t > 0 || !on.length) return;
      st.ph = 'near'; st.t = NEAR15D; st.step = 0; st.n++;
      const cx = on.reduce((a, s) => a + s.x, 0) / on.length; st.cx = cx; st.dir = cx < 34 ? -1 : cx > 86 ? 1 : st.n % 2 ? -1 : 1;
    } else if (st.ph === 'near') {
      const n = Math.floor((NEAR15D - st.t) / 720); if (n >= st.step && st.step < 4) { st.step++; k.sfx('c15_stomp'); k.sfx(`shake:${110 + st.step * 70}`); }
      if (st.t > 0) return;
      st.ph = 'walk'; st.k = { x: st.cx - st.dir * 25, y: B.lane, dir: st.dir, dist: 0, act: '' }; st.stop = st.n % 2 ? 0 : 1; // 2回に 1回、まん中で 立ち止まって におう
    } else if (st.ph === 'walk') {
      const q = st.k;
      if (st.hit) { this.sniff(g, dt, k); return; }
      if (st.pause > 0) { st.pause -= dt; if (st.pause <= 0) q.act = ''; } else {
        const d = WALK15D * dt / 1000, a = Math.floor(q.dist / (KING_STEP * KING.s) * 2); q.x += q.dir * d; q.dist += d;
        if (Math.floor(q.dist / (KING_STEP * KING.s) * 2) > a) { k.sfx('c15_stomp'); k.sfx('shake:150'); }
        if (st.stop && (q.x - st.cx) * q.dir > -4) { st.stop = 0; st.pause = 1900; q.act = 'sniff'; k.pop(q.x + q.dir * 6, q.y - 4.6, 'くん…　くん…', 1700); }
      }
      for (const s of on) {
        let a = st.seen.get(s.id) || 0;
        if (!inShade15d(s) && seen15d(st, s)) { if (!a) { k.pop(s.x, s.y - 1.6, '！', 600); k.sfx('c15_kyu'); } a += dt; } else a = Math.max(0, a - dt * 2);
        st.seen.set(s.id, a); if (a > 620) { st.hit = { s, t: 0 }; st.seen.set(s.id, 0); st.found++; q.act = 'sniff'; k.say('大きな鼻が、近づいてきた。\nくんくん…', 1700); return; }
      }
      if ((q.x - st.cx) * q.dir > 25) { st.k = null; st.ph = 'rest'; st.t = REST15D + st.found * 700; k.say('行った…。今のうちに、走ろう！', 2200); }
    }
  },
  // つかまった: においを かいで、ふんっ → 前の 骨の かげまで ころころ
  sniff(g, dt, k) {
    const st = g.st, h = st.hit, s = h.s, t0 = h.t; h.t += dt;
    if (t0 < 1500 && h.t >= 1500) {
      const p = SHADE15D[st.last.get(s.id) ?? Math.max(0, SHADE15D.findLastIndex((q) => q.x <= s.x))];
      k.sfx('c15d_fun'); k.sfx('shake:260'); k.pop(st.k.x + st.k.dir * 6, st.k.y - 4.4, 'ふんっ！', 900);
      h.p = { x: s.x, y: s.y, t: 900 };
      if (g.people.includes(s) && (k.parts.includes(s) || !s.busy)) { k.put(s, p.x, p.y, 'up'); k.pop(p.x, p.y - 3, 'ころころ…', 1100); }
      k.say(['鼻息で、前の骨まで、転がった！', '王は、首をかしげている。\n…食べる気は、ないみたいだ', '王の目が、少し、優しくなった気がする', '王は、もう、においを覚えたみたいだ'][Math.min(3, st.found - 1)], 3200);
    }
    if (h.t > 2300) { st.hit = null; st.k.act = ''; st.cx = Math.min(st.cx, st.k.x + 4 * st.k.dir) || st.cx; }
  },
  king: (g) => g.st.k,
  objs(g) {
    const st = g.st, out = [];
    if (st.hit) { const h = st.hit; if (h.t < 1500) out.push({ id: 'sn', s: 'c15d_sniff', x: h.s.x, y: h.s.y - 0.4, z: 0.9 }); else if (h.p) out.push({ id: 'sn', s: 'c15d_sniff', x: h.p.x, y: h.p.y, z: 0.4, k: 1.7 }); }
    return out;
  },
  tag(g, s) { if (inShade15d(s)) return [s.x, s.y - 1.75, '（かくれている）']; if (g.st.n > 2 || g.st.ph === 'rest' && g.st.n) return null; const q = SHADE15D.map((p) => ({ p, d: dist(p, s) })).sort((a, b) => a.d - b.d)[0]; return q && q.d < 11 ? [q.p.x, q.p.y - 3.1, 'かくれる骨'] : null; },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, n = `あと${Math.max(0, Math.round(B.goal.x - s.x))}歩`, shade = inShade15d(s), q = SHADE15D.map((p) => ({ p, d: dist(p, s) })).sort((a, b) => a.d - b.d)[0].p;
    if (s.x >= B.goal.x - 0.5) return { t: '着いた！', s: 'みんなを待とう' };
    if (st.ph === 'near') return { t: 'ずしん…　ずしん…', n, g: st.t / NEAR15D, c: '#ff9a4a', s: shade ? 'そのまま、じっとして' : `${arrowTo(s, q)}　骨のかげへ！` };
    if (st.ph === 'walk') { const a = st.seen.get(s.id) || 0, past = (s.x - st.k.x) * st.k.dir < 1.5; return a ? { t: '見てる！', n, g: a / 620, c: '#ff5a3a', s: `${arrowTo(s, q)}　骨のかげへ！` } : { t: '王が、通る', n, s: past ? '後ろは、見えていない。進もう！' : shade ? 'しーっ。通り過ぎるまで、待とう' : '骨のかげへ、入ろう' }; }
    return { t: '静かだ…', n, g: Math.max(0, Math.min(1, st.t / REST15D)), c: '#8ae0a0', s: '→　次の骨まで、走ろう！' };
  },
};

// ═════════════ 相棒の 背中で 走る ═════════════
export const RIDE_GOAL = R.goal;
export const RIDE_WAIT = 25000, RIDE_ALL = 700; // はじめの 人が 着いてから 待つ 長さ・みんな そろってから 始まるまで（ミリ秒）
const running = (k) => k.parts.filter((m) => m.x < R.goal); // まだ 走って いる 人（切れた 人・別の 話の 中の 人は 入らない）
const sadNo = (s) => Number(s.char.quests?.c15dSad) || 0;
const freeSad = (k, s) => { const used = new Set(k.parts.filter((m) => m !== s).map(sadNo)); return [1, 2, 3].find((n) => !used.has(n)) || 1; };
// 帯の 言葉（場所ごと）
const WORD = [[66, '→　東の丘まで。ボタンで、ほえるよ'], [150, '→　花の中を、走ろう'], [222, '→　小川だ。そのまま、飛びこえる！'], [312, '→　草の海の、道だ'], [404, '→　首長の足の間を、くぐれるよ'], [999, '→　丘が、見えてきた！']];
const CALL = ['きゃおーん！', 'がおーっ！', 'きゅおーん！'];
const RIDE = {
  map: C15D_MAP.run,
  want: (c, os) => has(c, C15D_MARK.up) && !has(c, C15D_MARK.goal) || os.qvAgain === 'c15d_ride',
  perHud: true,
  init(g) { g.live = true; g.st = { up: new Set(), birds: R.birds.map(() => 0), pals: R.friends.map((f) => ({ ...f, on: null, t: 0 })), side: new Map(), wind: new Map(), petal: new Map(), roar: new Map(), cheer: new Map(), far: 0, end: 0, here: 0, seenHerd: false }; },
  tick(g, dt, k) {
    const st = g.st;
    for (const s of k.parts) {
      if (!st.up.has(s.id) && (s.x > R.line || (sadNo(s) && s.x > R.line - 3.4))) mount(g, s, sadNo(s) || freeSad(k, s), k); // えらばないで 走り出しても、空いて いる くらで
      st.far = Math.max(st.far, s.x);
      // 花びら
      const b = s.x > R.flowers.x0 && s.x < R.flowers.x1, t = (st.petal.get(s.id) || 0) - dt;
      if (b && s.moving && t <= 0) { k.sfx('c15b_rustle'); st.petal.set(s.id, 700); } else st.petal.set(s.id, t);
      if (st.roar.get(s.id) > 0) st.roar.set(s.id, st.roar.get(s.id) - dt);
      const c = st.cheer.get(s.id); if (c && (c.t -= dt) <= 0) st.cheer.delete(s.id);
    }
    // 鳥: 近くを 通ると いっせいに
    R.birds.forEach((q, i) => { if (st.birds[i]) st.birds[i] += dt; else if (k.parts.some((s) => st.up.has(s.id) && Math.abs(s.x - q.x) < 6.5)) { st.birds[i] = 1; k.sfx('c15d_flock'); } });
    // いっしょに 走る 竜: 近くを 通ると ついて くる → しばらくして 手を ふる ように はなれる
    for (const p of st.pals) {
      if (!p.on && !p.off) { const s = k.parts.find((m) => st.up.has(m.id) && Math.abs(m.x - p.x) < 5); if (s) { p.on = s; p.dy = Math.sign(p.y - s.y) * 2.6 || 2.6; p.t = 0; k.pop(p.x, p.y - 1.6, '！', 500); } continue; }
      if (!p.on) { p.t += dt; p.y += Math.sign(p.dy) * dt / 260; continue; }
      p.t += dt; const s = p.on, tx = s.x - 1.2 + Math.sin(p.t / 900) * 1.6, ty = s.y + p.dy, a = Math.min(1, dt / 260);
      p.x += (tx - p.x) * a; p.y += (ty - p.y) * a;
      if (p.t > 9000 || !k.parts.includes(s)) { p.off = true; p.on = null; p.t = 0; }
    }
    // ならんで 走る（家族と・竜と）→ 風に のる
    for (const s of k.parts) {
      const mate = s.moving && st.up.has(s.id) && (k.parts.find((m) => m !== s && m.moving && dist(m, s) < 3.4) || st.pals.find((p) => p.on && p.t > 700 && dist(p, s) < 3.6));
      let v = st.side.get(s.id) || 0; v = mate ? Math.min(2400, v + dt) : Math.max(0, v - dt * 0.7); st.side.set(s.id, v);
      const w = v > 800; if (w && !st.wind.get(s.id)) { k.pop(s.x, s.y - 2.4, '♪', 900); k.sfx('sparkle'); } st.wind.set(s.id, w);
    }
    // 丘に 着いた: みんな そろったら すぐ（1人の 時も）。そろわなくても 25びょうで
    const done = k.parts.filter((s) => s.x >= R.goal);
    if (done.length) { st.sun ??= k.world.now(); st.end += dt; st.here = done.length === k.parts.length ? st.here + dt : 0; if ((st.here >= RIDE_ALL || st.end >= RIDE_WAIT) && !st.fin) { st.fin = true; if (g.os.qvAgain === 'c15d_ride' && has(g.os.char, C15D_MARK.goal)) k.finish(C15D_HOOKS.rideAgainEnd()); else { k.parts.filter((m) => m.x < R.goal - 8).forEach((m, i) => k.put(m, R.goal - 1.5 - i * 1.6, runMid(R.goal - 2 - i * 1.6), 'right')); k.all(C15D_HOOKS.rideEnd(), done[0]); } } } // まだ 遠い 人は 丘へ よせる（後ろの 方の 草の 中で「丘のてっぺん」に ならない ように）
  },
  use(g, s, p, k) {
    const st = g.st;
    if (!st.up.has(s.id)) { const i = R.saddles.findIndex((q) => dist({ x: q.x + 0.5, y: q.y + 0.9 }, s) < 1.5); if (i < 0) return false; mount(g, s, i + 1, k); return true; }
    if (st.roar.get(s.id) > 0) return true;
    // 先に 着いた 人: まだ 走って いる 人を 応援
    const late = s.x >= R.goal ? running(k) : [];
    if (late.length) { st.roar.set(s.id, 1600); k.sfx('c15d_call'); k.pop(s.x, s.y - 2.6, 'がんばれー！', 1100); for (const m of late) { st.cheer.set(m.id, { n: s.char.name, t: 2600 }); k.pop(m.x, m.y - 2.6, 'もうちょっとだ！', 1300); } return true; }
    st.roar.set(s.id, 1600); const n = sadNo(s) - 1;
    k.sfx('c15d_call'); k.pop(s.x, s.y - 2.6, CALL[Math.max(0, n)], 900);
    // 遠くの 首長が 返事を する
    const d = herdNow(MAPS[g.map].herd, k.world.now()).filter((q) => Math.abs(q.x - s.x) < 13).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
    if (d) { st.back = { x: d.x + 3, t: 700 }; }
    return true;
  },
  objs(g) {
    const st = g.st, out = [];
    if (g.os.char && st.far < 60) R.saddles.forEach((q, i) => { if (!g.k.parts.some((s) => sadNo(s) === i + 1 && st.up.has(s.id))) out.push({ id: `sd${i}`, s: SADDLES[i + 1].art, x: q.x + 0.5, y: q.y + 0.9 }); });
    R.birds.forEach((q, i) => { const t = st.birds[i]; if (t > 4200 || Math.abs(q.x - st.far) > 34 && !t) return; for (let j = 0; j < 7; j++) { const a = j * 2.4, u = Math.max(0, t - j * 70) / 1000; out.push({ id: `bd${i}_${j}`, s: t ? 'c15dx_bird_fly' : 'c15dx_bird', x: q.x + Math.cos(a) * 1.8 + u * (3.4 + (j % 3)), y: q.y + Math.sin(a) * 1.1 - u * 1.4, z: u * (1.6 + (j % 4) * 0.35), d: 'right' }); } });
    st.pals.forEach((p, i) => { if (Math.abs(p.x - st.far) < 30 && !(p.off && p.t > 3000)) out.push({ id: `pl${i}`, s: `mon:${p.m}`, x: p.x, y: p.y, z: p.on ? Math.abs(Math.sin(p.t / 120)) * 0.35 : 0, d: 'right', k: 0.8 }); });
    return out;
  },
  // 時こく（0 ＝ 朝6時。光と 曲が 読む）: くらを えらぶ 前 0.965 → 走り出す 0.98〜0.999 → 首長の 群れから 0〜0.06（朝日）→ 丘で 0.1 まで
  light: (g) => { const st = g.st, u = Math.max(0, (st.far - R.line) / (R.goal - R.line)); return !st.up.size ? 0.965 : u < 0.6 ? 0.98 + 0.019 * u / 0.6 : st.sun ? Math.min(0.1, 0.06 + (g.k.world.now() - st.sun) / 140000) : Math.min(0.06, (u - 0.6) * 0.15); },
  wind: (g, s) => (s && g.st.up.has(s.id) ? (g.st.wind.get(s.id) ? 2 : 1) : 0),
  tag(g, s) { const st = g.st; if (st.up.has(s.id)) return null; const q = R.saddles.map((p, i) => ({ p, i, d: dist({ x: p.x + 0.5, y: p.y + 0.9 }, s) })).filter((o) => o.d < 2.6).sort((a, b) => a.d - b.d)[0]; return q ? [q.p.x + 0.5, q.p.y - 0.9, SADDLES[q.i + 1].name] : null; },
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, u = Math.max(0, Math.min(1, (s.x - R.line) / (R.goal - R.line)));
    if (!st.up.has(s.id)) return { t: '朝の草の海', s: 'くらを選ぼう（このままでも、いいよ）' };
    if (s.x >= R.goal) {
      const late = running(k), last = late.length ? Math.max(0, (Math.min(...late.map((m) => m.x)) - R.line) / (R.goal - R.line)) : 1;
      return late.length ? { t: '着いた！', n: `あと${late.length}人`, g: last, c: '#ffd86a', s: `${late.length > 2 ? 'みんな' : late.map((m) => m.char.name).join('と')}が、走っているよ\nボタンで、応援しよう！` } : { t: '着いた！', s: '東の空を、見てみよう' };
    }
    const cheer = st.cheer.get(s.id); if (cheer) return { t: '応援が、聞こえた！', g: u, c: '#8ae8ff', s: `${cheer.n}「もうちょっとだ！」` };
    return { t: st.wind.get(s.id) ? '風に、乗った！' : '{buddy}と、走ろう', g: u, c: st.wind.get(s.id) ? '#8ae8ff' : '#ffd86a', s: WORD.find(([x]) => s.x < x)[1] };
  },
};
function mount(g, s, n, k) {
  const first = !g.st.up.has(s.id); C15D_HOOKS.setSaddle(s.char, n); g.st.up.add(s.id);
  k.sfx('chest'); k.pop(s.x, s.y - 2.2, `${SADDLES[n].name}！`, 1100); k.world.sendSelf(s); k.world.markDirty();
  if (first && g.st.up.size === 1) k.say(C15D_HOOKS.go, 2600);
}
const oldTick = RIDE.tick;
RIDE.tick = (g, dt, k) => { const b = g.st.back; if (b && (b.t -= dt) <= 0) { g.st.back = null; k.sfx('c15_horn'); k.pop(b.x, R.herd.y - 4.5, 'ぼおお…ん', 1700); if (!g.st.seenHerd) { g.st.seenHerd = true; k.say('遠くの首長が、返事をした', 2400); } } oldTick(g, dt, k); };
addScenes({ c15d_hide: HIDE, c15d_ride: RIDE });
