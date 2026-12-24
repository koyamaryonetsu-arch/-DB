// 第5部 第1章 第2幕「草の海」（第151回 物語の 係）の、その場で 遊ぶ 場面 2つ（しくみは qv-scenes.js）※ ネタバレ注意
//   c15b_herd … 首長の 群れに、足音を 合わせて 近づく（ドシン！ の 間だけ 歩く・静かな 間は 止まる・母さんが 見て いる 間は じっと する）→ せーので 引っぱり上げる
//   c15b_day  … 背中の 上の 1日（夕方 → 夜 → 朝）。すきな ことを する。戦わない
//   小さい子・1人でも できる: 失敗しても ちょっと 下がる だけ・しくじる ほど 歩ける 間が 長く なる・引っぱるのは 相棒も 手伝う
import { addScenes, arrowTo, pick } from './qv-scenes.js';
import { advanceClock } from './clock.js';
import { C15B, C15B_MAP } from '../maps/c15b-flags.js';
import { C15B_MARK } from '../maps/c15b-names.js';
import { HERD_BEAT } from '../maps/c15b.js';
import { SEA_POS15B, BACK_POS15B } from '../maps/c15b-rows.js';
import { C15B_HOOKS } from '../data/story-c15b.js';
import { C15B_FUN } from '../data/items-c15b.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flagOf = (g, f) => !!g.os.char.flags?.[f];

// ───── 群れに 近づく・引っぱる ─────
const BABY = at(SEA_POS15B.baby), RING = 12.5, LOOKED = 6.2, TOUCH = 3.3;
const openMs = (st) => Math.min(HERD_BEAT, 900 + st.miss * 200); // ドシン！ の あと、歩いて よい 間
const PULL_BEAT = 1700, PULL_WIN = 620, PULL_LEAD = 200;
const HERD = {
  map: C15B_MAP.sea,
  area: [BABY.x - 18, BABY.y - 14, 36, 28],
  want: (c) => !!c.flags?.[C15B_MARK.near] && !c.flags?.[C15B.herd],
  perHud: true,
  init(g) { g.live = true; g.st = { ph: flagOf(g, C15B_MARK.calm) ? 'pull' : 'near', al: 0, miss: 0, beat: -1, look: 0, met: false, pull: 0, hit: new Map(), last: new Map() }; },
  tick(g, dt, k) {
    const st = g.st, now = k.world.now();
    if (st.ph === 'near') {
      const n = Math.floor(now / HERD_BEAT), p = now % HERD_BEAT, open = p < openMs(st);
      if (n !== st.beat) { st.beat = n; k.sfx('c15_stomp'); k.sfx('shake:130'); for (const s of k.parts) if (dist(s, BABY) < RING) k.pop(s.x, s.y - 0.6, 'ドシン', 520); }
      const inRing = k.parts.filter((s) => dist(s, BABY) < RING);
      const near = inRing.filter((s) => dist(s, BABY) < LOOKED);
      // 母さんが 首を 下げて 見る（1回だけ）: みんなが 止まって いると 2回の ドシンで 気が すむ
      if (near.length && !st.met && !st.look) { st.look = 1; st.still = 0; k.say('母さん首長が、顔を近づけた。\n…じっと、していよう', 3000); }
      let bad = 0;
      for (const s of inRing) {
        const was = st.last.get(s.id), go = was ? dist(was, s) : 0; // 本当に うごいた 長さ
        st.last.set(s.id, { x: s.x, y: s.y });
        if (go < 0.015) continue;
        if (st.miss >= 4) continue; // 4回 下がったら、群れは もう おどろかない
        if (st.look && dist(s, BABY) < LOOKED + 0.6) bad = Math.max(bad, 1.5);
        else if (!open) bad = Math.max(bad, s.running ? 2 : 1);
      }
      if (st.look) {
        if (bad) st.still = 0; else st.still += st.miss >= 4 ? dt * 2 : dt;
        if (st.still > HERD_BEAT * 1.6) { st.look = 0; st.met = true; st.al = 0; k.sfx('sparkle'); k.say('母さん首長は、ふうっと息をはいた。\n…いいよ、と言ったみたいだ', 3000); }
      }
      if (bad) { if (!st.al) k.pop(inRing[0].x, inRing[0].y - 1, '！', 500); st.al += (dt / 1000) * bad; } else st.al = Math.max(0, st.al - dt / 2600);
      if (st.al >= 1) {
        st.al = 0; st.miss++; st.look = 0;
        k.sfx('c15_stomp'); k.sfx('shake:420');
        // 群れが 足を ふみならす: 4マス 下がる（HPは へらない）
        for (const s of inRing) { const a = Math.atan2(s.y - BABY.y, s.x - BABY.x), q = backTo(k, a, dist(s, BABY) + 4); k.put(s, q.x, q.y, Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'left' : 'right') : Math.sin(a) > 0 ? 'up' : 'down'); st.last.delete(s.id); }
        k.say(st.miss < 2 ? 'どどどっ！　群れが、おどろいた。\n…「ドシン」の時だけ、歩いてみよう' : '群れが、足を止めて待っている。\n…今度は、ゆっくりでいいみたいだ', 3400);
      }
      if (st.met && near.some((s) => dist(s, BABY) < TOUCH)) { st.ph = 'wait'; k.all(C15B_HOOKS.calm(), near[0]); }
      return;
    }
    if (st.ph === 'wait') { if (flagOf(g, C15B_MARK.calm)) { st.ph = 'pull'; st.t0 = now; } else if (!g.queue) st.ph = 'near'; return; }
    // せーの！で 引っぱる
    const n = Math.floor(now / PULL_BEAT);
    if (n !== st.beat) {
      const got = [...st.hit.values()].filter(Boolean).length;
      if (got) { st.pull += got > 1 ? 0.2 + got * 0.06 : 0.2; k.sfx('c15_stomp'); k.pop(BABY.x, BABY.y - 1.6, got > 1 ? 'ずぼぼっ！' : 'ずぼっ', 700); if (got > 1) k.pop(BABY.x, BABY.y - 2.4, 'そろった！', 800); }
      st.hit.clear(); st.beat = n;
      if (st.pull >= 1) { st.ph = 'end'; k.all(C15B_HOOKS.pulled()); return; }
      k.tone(n % 2 ? 392 : 330, 0.2);
      k.pop(BABY.x, BABY.y - 2.6, 'せーの…', 620);
    }
  },
  use(g, s, p, k) {
    const st = g.st;
    if (st.ph !== 'pull' || dist(s, BABY) > 4.6) return false;
    const q = k.world.now() % PULL_BEAT, good = q > PULL_BEAT - PULL_WIN || q < PULL_LEAD;
    if (good) { if (!st.hit.get(s.id)) { st.hit.set(s.id, true); k.sfx('jump'); k.pop(s.x, s.y - 0.8, 'よいしょ！', 600); } } else if (!st.hit.has(s.id)) { st.hit.set(s.id, false); st.pull += 0.03; k.pop(s.x, s.y - 0.8, 'ずるっ', 500); }
    return true;
  },
  face: (g) => (g.st.look || (g.st.ph === 'wait' && g.st.met) ? 1 : 0), // 母さん首長の 顔が 画面の 上から 下りて くる（client/c15b-view.js）
  hud(g, k, s) {
    const st = g.st, now = k.world.now();
    if (!s) return {};
    if (st.ph === 'near') {
      const d = dist(s, BABY), p = now % HERD_BEAT, w = openMs(st), open = p < w;
      if (d > RING) return { t: '首長の群れ', s: `${arrowTo(s, BABY)}　足音に合わせて、近づこう` };
      if (st.look) return { t: 'じっと、待とう', g: Math.min(1, st.still / (HERD_BEAT * 1.6)), c: '#8ad0ff', s: '母さん首長が、見ている。\n動かないで…' };
      return { t: open ? 'ドシン！' : '…しいん', g: open ? 1 - p / w : 0, c: open ? '#7ae06a' : '#ff6a4a', n: st.al > 0.05 ? '！'.repeat(Math.ceil(st.al * 3)) : '', s: open ? '今だ！　歩こう' : '止まって、足音を待とう' };
    }
    if (st.ph === 'pull') {
      const q = now % PULL_BEAT, good = q > PULL_BEAT - PULL_WIN || q < PULL_LEAD, near = dist(s, BABY) < 4.6;
      return { t: 'せーので、引っ張ろう', n: `${Math.round(Math.min(1, st.pull) * 100)}%`, g: near ? q / PULL_BEAT : st.pull, c: good && near ? '#ffd23a' : '#8ad0ff', ...(near ? { b: [1 - PULL_WIN / PULL_BEAT, 1] } : {}), s: near ? (good ? '今だ！　引っ張れ！' : 'せーの…') : `${arrowTo(s, BABY)}　子どもの所へ行こう` };
    }
    return {};
  },
};
// 広場の はし（その 向きの、歩ける 所）
function backTo(k, a, far) { for (let r = Math.min(RING + 1, far); r > 4; r -= 0.7) { const x = BABY.x + Math.cos(a) * r, y = BABY.y + Math.sin(a) * r * 0.8; if (k.free(Math.floor(x), Math.floor(y))) return { x: Math.floor(x) + 0.5, y: Math.floor(y) + 0.5 }; } return { x: BABY.x, y: BABY.y + 10 }; }

// ───── 背中の 上の 1日 ─────
//   夕方 … すきな ことを 2つ（虫を つかまえて ひなに・水たまりで つり・首の 先で 遠くを 見る・チズと 話す）→ 夜 … 星・昼寝の 草で ねる → 朝（さいごの 場面）
const gotFun = (s, id) => !!((Number(s.char?.quests?.c15bFun) || 0) & (1 << C15B_FUN.indexOf(id))); // おもしろ装備を もう もらった 人（文も くりかえさない）
const D = { ...BACK_POS15B, nest: at(BACK_POS15B.nest), pond: at(BACK_POS15B.pond), bed: at(BACK_POS15B.bed), head: at(BACK_POS15B.head) };
export const EVE_WAIT = 20000;
const LIGHT = { eve: 0.615, night: 0.76, morn: 0.995 };
const FISH = [['小さな貝を、つり上げた', '貝'], ['葉っぱを、つり上げた', '葉'], ['だれかのくつを、つり上げた', 'くつ'], ['ぴちぴちの魚を、つり上げた！', '魚']];
const DAY = {
  map: C15B_MAP.back,
  want: (c, os) => (!!c.flags?.[C15B_MARK.climb] && !c.flags?.[C15B.back]) || os.qvAgain === 'c15b_day', // もう 一度 … 母さん首長に 話す
  perHud: true,
  init(g) { g.live = true; g.st = { free: flagOf(g, C15B.back), ph: 'eve', lt: LIGHT.eve, did: new Set(), bugs: D.bugs.map((p, i) => ({ i, ...at(p), hx: p.x + 0.5, hy: p.y + 0.5, a: i * 1.7, on: true })), hold: new Map(), fed: 0, line: new Map(), step: 0, slept: new Set() }; },
  tick(g, dt, k) {
    const st = g.st;
    st.step += dt; if (st.step > 2700) { st.step = 0; k.sfx('c15_far'); k.sfx('shake:90'); } // 首長の 一歩（遠くで ずしん・体が 少し ゆれる）
    for (const b of st.bugs) { if (!b.on) continue; b.a += dt / 700; const s = k.near(b.x, b.y, 1.5); if (s && s.running) { b.hx += Math.sign(b.x - s.x) * dt / 300; } b.x = b.hx + Math.cos(b.a) * 0.5; b.y = b.hy + Math.sin(b.a * 1.3) * 0.35; if (Math.abs(b.hx - D.bugs[b.i].x) > 4) b.hx = D.bugs[b.i].x + 0.5; }
    for (const [id, l] of st.line) { const s = k.parts.find((q) => q.id === id); if (!s || dist(s, l) > 0.4) { st.line.delete(id); continue; } l.t -= dt; if (l.t <= 0 && !l.bite) { l.bite = true; l.t = 1500; k.sfx('splash'); k.pop(D.pond.x, D.pond.y - 0.4, '！', 1300); } else if (l.t <= 0) { l.bite = false; l.t = 1600 + k.rng.next() * 1600; k.say('…にげられた。もう一度、待とう', 1500); } }
    for (const [id, i] of st.hold) if (!k.here(id)) { st.hold.delete(id); st.bugs[i].on = true; } // 虫を 持った まま いなく なった: 虫は 花へ もどる
    // 夜へ: つり・虫の とちゅうの 人を 少し 待つ（持った まま 立って いるだけの 人は、ずっとは 待たない。夜でも ひなに あげられる）
    st.late = st.did.size >= 2 && (st.line.size || st.hold.size) ? (st.late || 0) + dt : 0;
    if (st.ph === 'eve' && !st.free && st.did.size >= 2 && (!(st.line.size || st.hold.size) || st.late > EVE_WAIT)) { st.ph = 'night'; k.all(C15B_HOOKS.night()); }
  },
  use(g, s, p, k) {
    const st = g.st, did = (key) => { if (!st.did.has(key)) { st.did.add(key); k.sfx('sparkle'); if (st.did.size === 1) k.say('空が、少しずつ、赤くなってきた', 3200); } };
    const l = st.line.get(s.id);
    if (l) { if (l.bite) { st.line.delete(s.id); const f = FISH[Math.min(3, Math.floor(k.rng.next() * 4.6))]; k.sfx('item'); k.pop(s.x, s.y - 0.9, f[1], 1000); k.say(`${s.char.name}は、${f[0]}`, 2400); did('fish'); if (f[1] === '魚' && !gotFun(s, 'c15bf_jarashi')) k.some([...C15B_HOOKS.fish()], [s]); } else { st.line.delete(s.id); k.say('まだ、早かったみたいだ', 1400); } return true; }
    if (st.hold.has(s.id) && pick([D.nest], s, p, 1.5)) { st.hold.delete(s.id); st.fed++; k.sfx('item'); k.pop(D.nest.x, D.nest.y - 0.8, ['ぴい！', 'ぴいぴい！', 'ぴいーっ！'][st.fed % 3], 1000); if (st.fed % 3 === 0 && !gotFun(s, 'c15bf_net')) k.some([...C15B_HOOKS.fed()], [s]); did('chick'); return true; }
    const b = !st.hold.has(s.id) && pick(st.bugs.filter((q) => q.on), s, p, 1.25);
    if (b) { b.on = false; st.hold.set(s.id, b.i); k.sfx('step'); k.pop(s.x, s.y - 0.9, 'つかまえた！', 900); return true; }
    if (dist(s, D.pond) < 3.4 && pick([{ x: D.pond.x, y: D.pond.y }], s, p, 3)) { st.line.set(s.id, { x: s.x, y: s.y, t: 1400 + k.rng.next() * 1800, bite: false }); k.sfx('splash'); k.pop(s.x, s.y - 0.9, 'ぽちゃん', 800); return true; }
    if (pick([D.nest], s, p, 1.3)) { k.say('ひなが、口を開けて待っている。\n虫を、つかまえてこよう', 2600); return true; }
    if (dist(s, D.bed) < 2.6) { if (st.ph === 'night' || st.free) { k.all(C15B_HOOKS.sleep(st.free), s); return true; } k.say('ふかふかの、倒れた草だ。\n…夜になったら、ここで寝よう', 2600); return true; }
    return false;
  },
  cmd(g, name, run, k) { if (name === 'look') g.st.did.add('look'); if (name === 'chizu') g.st.did.add('chizu'); if (name === 'morn') { g.st.ph = 'morn'; g.st.lt = 0.97; if (run.owner === run.init) run.batch.push(['clock', advanceClock(k.world, run.init, 'morning')]); } },
  objs(g) {
    const st = g.st, out = [];
    for (const b of st.bugs) if (b.on) out.push({ id: `bg${b.i}`, s: 'c15ax_bug2', x: b.x, y: b.y, z: 0.5 });
    for (const [sid] of st.hold) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `hb${sid}`, s: 'c15ax_bug2', x: s.x, y: s.y, z: 1.3, on: sid, k: 0.8 }); }
    return out;
  },
  // 光は 話の 間も すすむ（夕やけ → 星 → 朝）
  light(g) {
    const st = g.st, now = g.k.world.now(), dt = Math.min(500, now - (st.ltAt ?? now)), to = st.ph === 'eve' ? LIGHT.eve + st.did.size * 0.02 : LIGHT[st.ph];
    st.ltAt = now; st.lt += Math.sign(to - st.lt) * Math.min(Math.abs(to - st.lt), dt / (st.ph === 'night' ? 110000 : 30000));
    return st.lt;
  },
  // 近づくと 出る 小さな 札（どこで 何が できるか。人ごと）
  tag(g, s) {
    const st = g.st, L = [];
    if (st.line.has(s.id)) return null;
    if (st.ph === 'eve') {
      if (st.hold.has(s.id)) L.push([D.nest, 'ひなに、虫をあげる', 5]);
      else { for (const b of st.bugs) if (b.on) L.push([b, '虫を、つかまえる', 2.6]); L.push([D.nest, 'おなかを空かせた、ひな', 3]); }
      L.push([D.pond, '池で、つり', 4], [{ x: D.head.x - 3.6, y: D.head.y + 3.4 }, '首の先で、ながめる', 5], [{ x: D.chizu.x + 0.5, y: D.chizu.y + 0.2 }, 'チズと、話す', 3]);
    }
    L.push([D.bed, st.ph === 'night' || st.free ? '草の布団で、ねる' : '夜に、ねる所', st.ph === 'night' ? 6 : 3]);
    const q = L.map(([p, t, r]) => ({ p, t, d: dist(p, s) / r })).filter((o) => o.d < 1).sort((a, b) => a.d - b.d)[0];
    return q ? [q.p.x, q.p.y - 1.1, q.t] : null;
  },
  hud(g, k, s) {
    const st = g.st, l = s && st.line.get(s.id);
    if (l) return { t: 'つり', s: l.bite ? '引いてる！　今だ！' : '…静かに、待とう', g: l.bite ? 1 : 0, c: '#ffd23a' };
    if (s && st.hold.has(s.id)) return { t: '虫を、つかまえた', s: `${arrowTo(s, D.nest)}　鳥の巣へ、持っていこう` };
    if (st.free) return { t: '背中の野原', s: 'のんびり、過ごそう' };
    if (st.ph === 'eve') return { t: '背中の、夕方', n: `${st.did.size}/2`, s: '好きなことをして、過ごそう' };
    if (st.ph === 'night') return { t: '背中の、夜', s: s ? `${arrowTo(s, D.bed)}　倒れた草で、ねむろう` : '' };
    return {};
  },
};
addScenes({ c15b_herd: HERD, c15b_day: DAY });
