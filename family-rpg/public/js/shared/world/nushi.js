// 第139回 M1（3回目）: 夜の 地方に まれに 出る「幻の主」の しくみ（表は data/monsters-nushi.js）
//
// ・手配の 魔物（world/quests-v2.js）と 同じ 形: ふつうの 魔物の しくみ（mapState の symbols）に、光る 1体を 入れる。ちがうのは
//     受けなくても 出る（章の クリアの 後 だけ）・夜に その 場所を 歩いて いると まれに 出る・ふれると「戦う／はなれる」
// ・会いやすさ: その わくの 中を 夜に 歩いた 時間を ためて（nuWalk。夜が 明けても、のこる）、きめた 時間（NUSHI_WAIT の 間で くじ）に なったら
//     近くに 出る。1日の 夜は 5分なので、3晩（15分）歩けば 1回は 会える。出た 時は「ただならぬ気配がする…」の お知らせ
// ・「離れる」を えらんだ・逃げた 後は、その 人が 主から 離れるまで（または REST_MS）もう たずねない（rest・restTick）。話して いる 間も 主は 地図に 見える（sym.nuTalk）
// ・しばらく だれも 近よらないと 消える（また 歩いた 時間を ためる）。朝に なっても 消える
// ・戦い: にげられる（かならず。encounters の sureFlee）。いっしょに いる 家族は みんなで（とちゅうから 入った 人も）
// ・勝つと、まだ もって いない 人 みんなに「しるし」を 1つ（char.flags の nu_<id>）。2回目からは ふつうの 落とし物・経験値だけ
import { MAPS, isBlocked } from '../maps/index.js';
import { MONSTERS } from '../data/monsters.js';
import { ITEMS } from '../data/items.js';
import { addItem } from '../stats.js';
import { NUSHI, NUSHI_BY_SYM, nushiSym, nushiFoe, nushiEnc, nushiFlag } from '../data/monsters-nushi.js';
import { ScriptRun } from './scripts.js';
import { startFixedBattle } from './battles.js';
import { partyOf } from './party.js';
import { askLetGo } from './recruit-share.js';
import { isNightFor } from './clock.js';
import { mapState } from './monsters.js';

export const NUSHI_TICK_MS = 1000;
// 夜に 歩いた 時間（ミリびょう）が この 間の どこかに なると 出る（まん中 5分。長くても 9分）
export const NUSHI_WAIT = [60 * 1000, 9 * 60 * 1000];
// 出てから、だれも 近く（NEAR マス）に いない 時間が これだけ つづくと 消える
export const NUSHI_STAY_MS = 100 * 1000;
const NEAR = 12;
// 離れた 後: 主から これだけ（マス）離れて、自分も 動いたら、また 会える
export const REST_MS = 60 * 1000;
const REST_FAR = 3;

const BY_MAP = {};
for (const n of NUSHI) (BY_MAP[n.map] = BY_MAP[n.map] || []).push(n);

const tileCache = new Map();
export function nushiTiles(n) {
  if (tileCache.has(n.id)) return tileCache.get(n.id);
  const m = MAPS[n.map], [x0, y0, w, h] = n.area, out = [];
  for (let y = Math.max(1, y0); y < Math.min(m.h - 1, y0 + h); y++) {
    for (let x = Math.max(1, x0); x < Math.min(m.w - 1, x0 + w); x++) if (m.zoneAt(x, y) === n.zone && !isBlocked(m, x, y, () => false)) out.push([x, y]);
  }
  tileCache.set(n.id, out);
  return out;
}
const inArea = (n, p) => p.x >= n.area[0] && p.y >= n.area[1] && p.x < n.area[0] + n.area[2] && p.y < n.area[1] + n.area[3];
// その 人に 見える・会えるか（その 人の 世界で 章を クリア して いて、夜）
export const nushiOpen = (world, p, n) => !!world.worldFlags(p)[n.need] && isNightFor(world, p);
const runAlive = (world, rid) => !!rid && (world.runs.has(rid) || [...world.battles.values()].some((b) => b.runId === rid));

// world.js の tick（マップごと）
export function nushiTick(world, ms, players, dt) {
  const list = BY_MAP[ms.id];
  if (!list) return;
  // 歩いたか（行ったり来たり でも 数える。毎回 見る）
  for (const p of players) {
    if (!p.busy && p.nuX !== undefined && (p.nuX !== p.x || p.nuY !== p.y)) p.nuGo = true;
    p.nuX = p.x; p.nuY = p.y;
  }
  for (const n of list) restTick(ms.symbols.get(nushiSym(n)), players, dt);
  ms.nuT = (ms.nuT || 0) + dt;
  if (ms.nuT < NUSHI_TICK_MS) return;
  const step = ms.nuT;
  ms.nuT = 0;
  for (const n of list) {
    const id = nushiSym(n), sym = ms.symbols.get(id);
    const here = players.filter((p) => !p.away && !p.flying && inArea(n, p) && nushiOpen(world, p, n));
    if (sym) {
      if (sym.busy) {
        // 戦いが おわった（にげた・はなれた・負けた）: また うごく
        if (!runAlive(world, sym.nuRun)) { sym.busy = sym.nuTalk = false; sym.stun = 6000; sym.nuRun = null; sym.nuLone = 0; }
        continue;
      }
      const near = here.some((p) => Math.hypot(p.x - sym.x, p.y - sym.y) < NEAR);
      sym.nuLone = near ? 0 : (sym.nuLone || 0) + step;
      if (!players.some((p) => nushiOpen(world, p, n)) || sym.nuLone > NUSHI_STAY_MS) ms.symbols.delete(id);
      continue;
    }
    // 歩いた 時間（立って いる だけ・戦いの 間は 数えない）。家族で いても 1人ぶん
    const st = ((ms.nuWalk ||= {})[n.id] ||= { t: 0, need: 0 });
    if (!st.need) st.need = world.rng.int(NUSHI_WAIT[0], NUSHI_WAIT[1]);
    const walked = here.some((p) => p.nuGo);
    if (!walked) continue;
    st.t += step;
    if (st.t < st.need) continue;
    if (spawnNushi(world, ms, n, here)) ms.nuWalk[n.id] = { t: 0, need: 0 };
  }
  for (const p of players) p.nuGo = false;
}

// p から 歩いて 行ける マス（max 歩まで）。[x, y, 歩数]
export function nushiReach(map, p, max = 16) {
  const seen = new Map(), k = (x, y) => y * map.w + x, q = [[Math.floor(p.x), Math.floor(p.y), 0]];
  seen.set(k(q[0][0], q[0][1]), 0);
  for (let i = 0; i < q.length; i++) {
    const [x, y, d] = q[i];
    if (d >= max) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy;
      if (a < 1 || b < 1 || a >= map.w - 1 || b >= map.h - 1 || seen.has(k(a, b)) || isBlocked(map, a, b, () => false)) continue;
      seen.set(k(a, b), d + 1);
      q.push([a, b, d + 1]);
    }
  }
  return q;
}
export function spawnNushi(world, ms, n, here = []) {
  const tiles = nushiTiles(n), map = MAPS[n.map];
  let ok = tiles;
  if (here.length) {
    // 目の 前では なく、少し はなれた、歩いて 行ける ところに
    const at = new Set(tiles.map(([x, y]) => y * map.w + x)), q = nushiReach(map, world.rng.pick(here)).filter(([x, y]) => at.has(y * map.w + x));
    const far = (x, y) => here.every((p) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) >= 5);
    ok = q.filter(([x, y, d]) => d >= 7 && d <= 12 && far(x, y));
    if (!ok.length) ok = q.filter(([x, y]) => far(x, y));
  }
  if (!ok.length) return null;
  const [x, y] = world.rng.pick(ok), sp = nushiFoe(n.sp);
  const sym = {
    id: nushiSym(n), sp, group: [sp], table: n.zone, zone: n.zone, tod: 'night',
    x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, dir: 'down', vx: 0, vy: 0, t: 0, state: 'wander', busy: false, stun: 0,
    speed: 1.0, aggro: false, level: MONSTERS[sp]?.lv || 1, // ゆっくり 歩く・おいかけて こない（こちらから 近づく）
    box: n.area, // この わくの 外へは 出ない（world/monsters.js の moveSymbols）
    qv: 'nushi', nu: n.id, qvc: n.glow, nuLone: 0,
  };
  ms.symbols.set(sym.id, sym);
  for (const p of here) world.send(p, { t: 'toast', text: '近くで、ただならぬ気配がする…' });
  return sym;
}

// 「離れる」・逃げた・負けた: この 主は、この 人たちに しばらく 声を かけない
function rest(run, n) {
  const sym = mapState(run.world, n.map).symbols.get(nushiSym(n));
  if (!sym) return;
  for (const m of run.everyone) (sym.nuRest ||= new Map()).set(m.id, { t: REST_MS, x: m.x, y: m.y });
}
function restTick(sym, players, dt) {
  if (!sym?.nuRest || sym.busy) return;
  for (const [sid, r] of sym.nuRest) {
    const p = players.find((q) => q.id === sid);
    r.t -= dt;
    if (!p || r.t <= 0 || (Math.hypot(p.x - sym.x, p.y - sym.y) > REST_FAR && Math.hypot(p.x - r.x, p.y - r.y) > 1)) sym.nuRest.delete(sid);
  }
}

// その 人に 送る 魔物（主は、章を クリア して いる 人だけに 見える）
export function nushiSyms(world, p, syms) {
  if (!syms.some((x) => NUSHI_BY_SYM[x.id])) return syms;
  return syms.filter((x) => !NUSHI_BY_SYM[x.id] || nushiOpen(world, p, NUSHI_BY_SYM[x.id]));
}

// ふれた（world.js の onTouch）: ひとこと → 戦う／はなれる
export function nushiTouch(world, s, sym) {
  const n = NUSHI_BY_SYM[sym.id];
  if (!n || sym.busy || sym.nuRest?.has(s.id) || !nushiOpen(world, s, n)) return false;
  const parts = [s];
  for (const sid of partyOf(world, s)?.members || []) {
    const m = world.sessions.get(sid);
    if (m && m !== s && m.inWorld && m.map === s.map && !m.away && askLetGo(world, m)) parts.push(m);
  }
  const run = new ScriptRun(world, s, parts, nushiSteps(n), { scriptId: `nushi_${n.id}`, owner: s });
  run.start();
  sym.busy = sym.nuTalk = true;
  sym.nuRun = s.runId || run.id || null;
  return true;
}

// 会った（図鑑に「見た」の しるし。まだ 知らない 人の 図鑑にも 会い方の ヒントが のる）
function meet(run, n) {
  for (const m of run.everyone) {
    const b = (m.char.bestiary = m.char.bestiary || {});
    (b[n.sp] = b[n.sp] || {}).seen = b[n.sp].seen || 1; // 戦うと、戦いの 方で 数える（party.js の noteSeen）
  }
  run.world.markDirty();
}
export function nushiSteps(n) {
  const f = MONSTERS[nushiFoe(n.sp)];
  return [
    ['call', (run) => meet(run, n)],
    ['say', null, 'ただならぬ気配がする…！'],
    ['say', null, `夜の闇の中に、${f.name}がいる。\n（とても強そうだ。めやすは、Lv${f.lv}くらい）`],
    ['choice', `${f.name}と戦う？`, ['戦う', '離れる'], [
      [['call', (run) => fight(run, n)]],
      [['say', null, 'そっと、その場を離れた。'], ['call', (run) => { for (const m of run.everyone) m.invuln = Math.max(m.invuln || 0, 5000); rest(run, n); }]],
    ]],
  ];
}
async function fight(run, n) {
  const world = run.world;
  const r = await run.flush();
  if (r?.aborted) return run.abort();
  let b = null;
  const at = mapState(world, n.map).symbols.get(nushiSym(n));
  if (at) at.nuTalk = false; // 戦いの 間は ほかの 人からも 見えない（ふつうの 魔物と おなじ）
  const res = await startFixedBattle(world, run.init, run.everyone, nushiEnc(n), { setup: (x) => { b = x; } });
  run.lastBattle = res;
  if (res !== 'win') { rest(run, n); return run.abort(); }
  mapState(world, n.map).symbols.delete(nushiSym(n));
  // いっしょに 戦った 人 みんな（とちゅうから 入った 人も）
  const who = new Set(run.everyone);
  for (const a of b?.allies || []) { const m = a.controller && world.sessions.get(a.controller); if (m?.char) who.add(m); }
  giveMarks(run, n, [...who]);
}
// しるしを 1人 1つ（はじめて だけ）
export function giveMarks(run, n, who) {
  const first = who.filter((m) => !m.char.flags?.[nushiFlag(n)]);
  if (!first.length) { run.say(`${MONSTERS[n.sp].name}は、うれしそうに夜の中へ帰っていった。`); return; }
  for (const m of first) {
    (m.char.flags = m.char.flags || {})[nushiFlag(n)] = true;
    addItem(m.char, n.item, 1);
  }
  run.say(`${MONSTERS[n.sp].name}は、力をみとめて、小さなしるしを残していった。`);
  run.batch.push(['sfx', 'key']);
  run.say(`${first.map((m) => m.char.name).join('と')}は、${ITEMS[n.item].name}を手に入れた！\n${ITEMS[n.item].desc}`);
  for (const m of first) if (run.world.sessions.has(m.id)) run.world.sendSelf(m);
  run.world.markDirty();
}
