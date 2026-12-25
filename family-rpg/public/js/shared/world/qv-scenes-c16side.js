// 第5部 第2章の より道の 遊び（第158回。しくみは qv-scenes.js・走り方の 計算は shared/c16side.js・話は data/quests-c16-scripts.js）
//   a27r … 溶岩すべり大会（地図 c16b_race）。1〜5人が 同時に 走る。足りない 分は カメの 選手（人と 合わせて 4 いじょう）
//     ・前へ 進む 分・岩・水晶は、その 人の 画面が 時こくから 計算して、数だけ 知らせる（msg race16）。サーバーは 待たない・ほかの 人を 止めない
//     ・全員が 着いたら すぐ、だれかが 切れて いても RACE_MS ＋ LOST ＋ 2.5秒で 必ず 終わる
//     ・しらべる ボタン →「やめる」で 1人だけ 帰れる
//   a28 … 氷の中の昔話（氷の 山の 洞くつの 東の 部屋）。かげを 見て 3つから 選ぶ。まちがえると、その 答えが 消えて、氷が 少し すけて、ヒントが ふえる。当てた 数は q の b に のこる
import { addScenes, sceneOf } from './qv-scenes.js';
import { QV_MEET_BY_ID, qvFlag, qvBits } from '../data/quests-v2.js';
import { rewardSteps } from '../data/quests-v2-scripts.js';
import { RACE16, RACE_MS, RACE_MAP16, RACE_BACK16, RACE_GOAL16, COURSES16, course16, makeRun16, stepRun16, rank16, yOf16, lane16, mid16 } from '../c16side.js';
import { result27, END_C16B, home27, SHADOW28, tale28, END_C16C } from '../data/quests-c16-scripts.js';
import { buddyStage } from './c15a-steps.js';
import { N } from '../data/fq-common.js';

const { LEN, LOST, Y0, MID, V } = RACE16;
// カメの 選手: 名前・気まぐれ。毎回の「調子」（LIKE の 間）で、ねらう 水晶の 列の 数が かわる ＝ よけない 小さい 子でも、4回に 1回 ぐらい 1番に なる（test/c16side.test.js で はかる）
const RIVALS = [['ツルリ', 0.4], ['ノロリ', 1.1], ['クルリ', 0.7]], RIVAL_V = 2, LIKE = [0.1, 0.4];
export const rival16 = (rnd, C, x, w) => { const q = LIKE[0] + rnd() * (LIKE[1] - LIKE[0]); return { w, C, p: rnd() * 6, like: Array.from({ length: Math.ceil(C.gems.length / 5) }, () => rnd() < q), R: makeRun16(x) }; };
export function stepRival16(q, ms, dt) {
  const R = q.R, i = q.C.gems.findIndex((e, j) => e.d > R.d + 0.5 && !R.got.has(j)), to = q.C.gems[i], m = mid16(R.d), mv = RIVAL_V * dt / 1000;
  const aim = (!to ? m : q.like[Math.floor(i / 5)] ? to.x : to.x + (to.x > m ? -3.4 : 3.4)) + Math.sin(ms / 900 + q.p) * q.w;
  stepRun16(R, q.C, ms, R.x + Math.max(-mv, Math.min(mv, aim - R.x)), 50);
}
const LANES = [0, -2, 2, -4, 4];
const COUNT = 800;
const WORDS = ['左右に動いて、赤い水晶を集めよう', '岩は、よけると速い。当たっても、へいき', '岸で、竜たちが応援している！', 'もう半分だ！', 'もうすぐ、ゴール！'];
const cid = (s) => s.char.id;

const RACE = {
  map: RACE_MAP16, perHud: true,
  want: (c, os) => !!c.flags?.[qvFlag.on('a27')] || os.qvAgain === 'a27r',
  init(g, k) { g.live = true; g.st = { ph: 'ready', t: 0, sd: Math.floor(k.rng.next() * COURSES16) % COURSES16, key: Math.floor(k.rng.next() * 1e9), rdy: new Set(), run: new Map(), riv: [] }; },
  // 線の 前に ならんで いる 間は、川へ 出ない（画面の 側も 止める。古い 画面でも 先に 行けない）
  block: (g) => (g.st.ph === 'go' ? [] : Array.from({ length: 13 }, (_, i) => [6 + i, Y0 - 2])),
  tick(g, dt, k) {
    const st = g.st; st.t += dt;
    if (st.ph === 'ready') {
      // 遅い 端末: 全員の 画面が 川に 着いて、会話も 読み終わるまで 待つ（だれかが 止まって いても 12秒で 始める）
      st.hold = (st.hold || 0) + dt; if (st.hold < 12000 && g.people.some((s) => !s.away && (s.busy || s.battleId || !st.rdy.has(cid(s))))) { st.t = 0; st.set = false; return; }
      if (!st.set) { st.set = true; k.parts.forEach((s, i) => k.put(s, MID + LANES[i % 5], Y0 + 0.02, 'up')); }
      const people = g.people.length; if (st.n !== people) { st.n = people; st.t = 0; st.set = false; } // あとから 着いた 人も ならぶ
      if (st.t > 1500) { st.ph = 'count'; st.t = 0; st.c = -1; }
      return;
    }
    if (st.ph === 'count') {
      const c = Math.floor(st.t / COUNT); if (c === st.c) return; st.c = c;
      if (c < 3) { k.tone(523, 0.18); for (const s of k.parts) k.pop(s.x, s.y - 1.4, `${3 - c}`, COUNT - 60); return; }
      st.ph = 'go'; st.go = k.world.now(); k.tone(1046, 0.5); k.say('すべれーっ！', 1500);
      const C = course16(st.sd), n = Math.max(1, 4 - k.parts.length), free = LANES.slice(k.parts.length).concat(LANES);
      st.riv = RIVALS.slice(0, n).map(([name, w], i) => ({ name, i, ...rival16(() => k.rng.next(), C, MID + free[i], w) }));
      return;
    }
    if (st.ph !== 'go') { // 結果の 台本が とちゅうで 切れた → もう一度
      st.wait = (st.wait || 0) + dt; if (st.wait > 2500) { st.wait = 0; finish27(g, k); } return;
    }
    const ms = k.world.now() - st.go;
    for (const s of k.parts) if (!st.run.has(cid(s))) st.run.set(cid(s), { sid: s.id, n: 0, lost: 0, hits: 0, fin: false }); // あとから 来た 人は、今の 所から
    if (!st.end) for (const q of st.riv) stepRival16(q, ms, dt);
    const here = g.people.map((s) => st.run.get(cid(s))).filter(Boolean);
    if (!st.end && here.length && here.every((r) => r.fin)) { st.end = ms + 900; st.list = standing(g); } // さいごの 人が 着いた 時の 番が、そのまま 結果
    if ((st.end && ms > st.end) || ms > RACE_MS + LOST + 2500) finish27(g, k);
  },
  use(g, s, p, k) {
    if (g.st.ph !== 'go' || g.st.run.get(cid(s))?.fin) return true;
    k.run([['choice', 'すべるのを、やめる？', ['まだすべる', 'やめて帰る'], [[['call', (run) => { if (g.dead || g.st.ph !== 'go' || run.world.qvScenes?.get(g.key) !== g) toHome(run.world, s); }]], [['call', (run) => toHome(run.world, s)], ...N('カメが、川岸まで送ってくれた。')]]]], s);
    return true;
  },
  race(g, s) { // [いま, 始まってからの 時間, コース, 番号, つなぎ直した 人の おくれ, 数]
    const st = g.st, r = st.run.get(cid(s)); return [st.ph, st.ph === 'go' ? Math.round(g.k.world.now() - st.go) : 0, st.sd, st.key, r?.lost || 0, r?.n || 0];
  },
  objs(g, k) {
    const st = g.st, C = course16(st.sd), out = [], ds = g.people.map((s) => Y0 - s.y), lo = Math.min(...ds, LEN), hi = Math.max(...ds, 0);
    g.people.forEach((s) => { if (st.ph === 'end') return; out.push({ id: `t${s.id}`, s: 'c16sx_ride', x: s.x, y: s.y, on: s.id, oy: 0.1, d: 'up' }); });
    if (st.ph !== 'end') {
      C.gems.forEach((e, i) => { if (e.d > lo - 5 && e.d < hi + 24) out.push({ id: `g${i}`, s: 'c16sx_gem', x: e.x, y: yOf16(e.d), z: 0.3 }); });
      C.rocks.forEach((e, i) => { if (e.d > lo - 5 && e.d < hi + 24) out.push({ id: `k${i}`, s: 'c16sx_rock', x: e.x, y: yOf16(e.d) + 0.4 }); });
    }
    const riv = st.riv.length ? st.riv : RIVALS.slice(0, Math.max(1, 4 - g.people.length)).map((r, i) => ({ i, R: { x: MID + LANES[Math.min(4, g.people.length + i)], d: 0 } }));
    if (st.ph !== 'end') for (const q of riv) out.push({ id: `r${q.i}`, s: `c16sx_racer${q.i + 1}`, x: q.R.x, y: yOf16(q.R.d) + 0.1, d: 'up' });
    for (const d of [0, LEN]) if (st.ph !== 'end' && Math.abs(d - (d ? hi : lo)) < 26) out.push({ id: `a${d}`, s: 'c16sx_arch', x: MID, y: yOf16(d) + (d ? -0.4 : -1.3) });
    return out;
  },
  hud(g, k, s) {
    const st = g.st; if (!s || st.ph === 'end') return {};
    if (st.ph !== 'go') return { t: '溶岩すべり大会', n: st.ph === 'count' ? `${3 - Math.min(2, Math.floor(st.t / COUNT))}` : '', s: st.ph === 'count' ? '左右に動く、じゅんび！' : 'カメの背中で、待っていよう' };
    const r = st.run.get(cid(s)); if (!r) return {}; const d = Math.max(0, Math.min(LEN, V * (k0(g.k.world, st) - r.lost) / 1000));
    const me = (st.list || standing(g)).find((e) => e.id === s.id); if (!me) return {}; // 今の 番は、結果と 同じ 数え方（水晶 ＋ 着いた順の ごほうび）
    return { t: `${r.fin ? 'ゴール！　' : ''}今、${me.place}番`, n: `水晶 ${r.n}`, g: d / LEN, c: '#ff8a5a', s: r.fin ? 'みんなを、待っていよう' : WORDS[Math.min(4, Math.floor(d / LEN * 5))] };
  },
};
function toHome(world, s) { world.placeSession(s, RACE_BACK16.map, RACE_BACK16.x, RACE_BACK16.y, 'down', false); }
// 今の 順番（走って いる 間の 帯と 結果で 同じ 物を つかう）
function standing(g) {
  const st = g.st; if (st.stAt === st.t) return st.stand; st.stAt = st.t; // 1コマに 1回
  return (st.stand = rank16([
    ...g.people.filter((s) => st.run.has(cid(s))).map((s) => ({ name: s.char.name, human: true, id: s.id, ...st.run.get(cid(s)) })),
    ...st.riv.map((q) => ({ name: q.name, human: false, n: q.R.got.size, lost: q.R.lost, hits: q.R.hits.size })),
  ]));
}
function finish27(g, k) {
  const st = g.st; if (st.ph !== 'end') {
    st.ph = 'end';
    st.list ||= standing(g);
  }
  const Q = QV_MEET_BY_ID.a27, on = !!g.os.char.flags?.[qvFlag.on('a27')];
  k.all([
    ['fade', 'out'], ['teleport', RACE_MAP16, RACE_GOAL16.x, RACE_GOAL16.y, 'down'],
    ...st.riv.map((_, i) => ['actor', `goal${i}`, { sprite: 'c16b_turtle', x: RACE_GOAL16.x + [-5, 5, 0][i], y: RACE_GOAL16.y + [1, 1.2, -2.6][i], dir: i === 1 ? 'left' : 'right' }]), // ゴールで 待つ カメたち
    ['wait', 300], ['fade', 'in'],
    ...result27(st.list), ...END_C16B.a27(),
    ...(on ? rewardSteps(Q, 'away') : [['sfx', 'sparkle'], ...N('（楽しく遊んだ！）'), ['call', () => { g.os.qvAgain = null; }]]),
    ...home27(),
  ]);
}
// 画面から: { k, r: 1 } … 川が 見えた（数え始めて よい）・{ k: 番号, n: 取った 数, l: おくれ, h: 当たった 岩, f: 着いた }。ふえる 方だけ 受けとる
export function raceMsg16(world, s, msg) {
  const g = sceneOf(world, s), st = g?.st; if (g?.id !== 'a27r' || msg.k !== st.key) return;
  if (st.ph === 'ready' && msg.r) { st.rdy.add(cid(s)); return; }
  if (st.ph !== 'go') return;
  const r = st.run.get(cid(s)), C = course16(st.sd), num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0)); if (!r) return;
  r.n = Math.max(r.n, num(msg.n, C.gems.length)); r.lost = Math.max(r.lost, num(msg.l, LOST)); r.hits = Math.max(r.hits, num(msg.h, C.rocks.length));
  if (msg.f && k0(world, st) > RACE_MS - 1500) r.fin = true;
}
const k0 = (world, st) => world.now() - st.go;
// 走って いる 間は、画面が 長く 止まった あとの 大きな 進みも 受けとる（前へ・川の 中 だけ。world.js の onMove）
export function raceJump16(world, s, x, y) {
  if (s.map !== RACE_MAP16) return false; const g = sceneOf(world, s), st = g?.st; if (g?.id !== 'a27r' || st.ph !== 'go') return false;
  const d = Y0 - y, [a, b] = lane16(Math.max(0, Math.min(LEN, d))); return y <= s.y + 1 && d >= 0 && d <= LEN + 0.5 && d <= V * k0(world, st) / 1000 + 4 && x > a - 0.8 && x < b + 0.8;
}

// ═════════════ 氷の中の昔話 ═════════════
export const ICE28 = { x: 43.5, y: 44 };
const FULL = SHADOW28.length;
const ICE = {
  sitPal: true, // 相棒は 氷の 前を あけて、チズの そばに すわる
  area: [33, 38, 15, 9],
  init(g, k) {
    g.live = true; const on = !!g.os.char.flags?.[qvFlag.on('a28')], b = on ? qvBits(g.os.char, 'a28') : 0;
    g.st = { ph: 'go', on, done: new Set(SHADOW28.map((_, i) => i).filter((i) => b & (1 << i))), i: -1, no: new Set(), clear: 0, told: b !== 0 }; next28(g, k);
  },
  block: () => [[42, 43], [43, 43], [44, 43]],
  tick(g, dt, k) {
    const st = g.st;
    if (st.clear) { // 次の 氷は、みんなが 読み終わって から（読む 間は、すき通った 絵の まま。長くても 40秒）。とちゅうで 切れた 時は、もう一度 話す
      st.read = (st.read || 0) + dt; const wait = st.read < 40000 && g.people.some((s) => s.busy && !s.away); st.clear = wait ? 1 : st.clear + dt;
      if (st.done.has(st.i) && st.clear > 700) next28(g, k); else if (!st.done.has(st.i) && st.clear > 3500) { st.clear = 1; ask28(g, k); }
    }
    else if (st.i < 0 && !st.over) { st.over = true; k.finish(END_C16C.a28()); }
  },
  use(g, s, p, k) {
    const st = g.st; if (st.clear || st.i < 0 || Math.hypot(ICE28.x - s.x, ICE28.y - s.y) > 2.7 || s.y < ICE28.y - 0.2) return false;
    const q = SHADOW28[st.i], i = st.i, list = st.opts.filter((o) => !st.no.has(o));
    k.run([['choice', st.no.size ? `${q.hint[st.no.size - 1]}。\n何の生き物かな？` : 'この、かげ。\n何の生き物かな？', [...list, 'もう少し見る'], [...list.map((o) => [['call', () => answer28(g, k, i, o, s)]]), []]]], s);
    return true;
  },
  objs(g) {
    const st = g.st, b = buddyStage(g.os.char.flags), pal = b ? [{ id: 'pal', s: `c15_buddy${b > 1 ? `_${b}` : ''}_${st.clear ? 'joy' : 'sit'}`, x: 39.2, y: 45.9, d: 'right' }] : [];
    return st.i < 0 ? pal : [...pal, { id: `ice${st.i}`, s: `ice16:${st.i}:${st.clear ? 3 : Math.min(2, st.no.size)}`, x: ICE28.x, y: ICE28.y }];
  },
  hud(g) {
    const st = g.st; if (st.i < 0) return {}; const n = st.no.size, q = SHADOW28[st.i];
    return { t: '氷の中の昔話', n: `${st.done.size}／${FULL}`, s: st.clear ? `${q.a}だ！` : n ? q.hint.slice(0, n).map((t) => `・${t}`).join('\n') : '氷に近づいて、かげを当てよう' };
  },
  look: () => ({ x: ICE28.x, y: ICE28.y - 1 }),
  glow: () => [[ICE28.x, ICE28.y - 1, 2.6]],
};
function next28(g, k) {
  const st = g.st; st.i = SHADOW28.findIndex((_, i) => !st.done.has(i)); st.no = new Set(); st.clear = 0; st.read = 0; if (st.i < 0) return;
  const q = SHADOW28[st.i], o = [q.a, ...q.no]; for (let j = 2; j > 0; j--) { const r = Math.floor(k.rng.next() * (j + 1)) % (j + 1); [o[j], o[r]] = [o[r], o[j]]; } st.opts = o;
}
function answer28(g, k, i, o, s) {
  const st = g.st; if (g.over || st.i !== i || st.clear || st.no.has(o)) return; // 家族が 先に 当てた・同じ 答えを 言った
  const q = SHADOW28[i]; if (o === q.a) { st.clear = 1; ask28(g, k, s); return; }
  st.no.add(o); k.sfx('ice'); k.pop(ICE28.x, ICE28.y - 2.6, 'おしい！', 1300); k.say(`氷が、少しすけた。\n${q.hint[st.no.size - 1]}`, 3600);
}
function ask28(g, k, s = null) {
  const st = g.st, i = st.i;
  k.all([...tale28(i, !st.told), ['call', () => { if (st.i !== i) return; st.told = true; st.done.add(i); if (st.on) k.addBit(1 << i); }]], s);
}
addScenes({ a27r: RACE, a28: ICE });
