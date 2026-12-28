// 第142回 Q: サブクエストの「その場で 遊ぶ」しくみ（トロッコ・流れ星・だるまさんがころんだ・卵はこび など）
//
//   ・クエストを 受けて いる 人（家族で 遊ぶ 時は リーダー）の だれかが その マップに いる 間だけ、場面（g）が 1つ ある。
//     だれも いなく なったら 2びょうで わすれる（戻ると、また はじめから。すすみの しるしは c.quests に ある 分だけ のこる）
//     → とちゅうで 切れても・抜けても・家族が 別の 町へ 行っても、うごけなく なる 物は ない
//   ・物の 絵は マップに 置かない（snap の qs で 送る。client/qv-scene-view.js が 2D・2.5D の どちらにも 出す）
//   ・遊んで いる 間（g.live）は、まわりの 魔物は 見えない・ふれない
//   ・場面の 中み（SCENES）は qv-scenes-a.js・qv-scenes-b.js。形:
//       { area（広い マップの わく）, init(g, k), tick(g, dt, k), objs(g), hud(g), use(g, s, p, k) … しらべた（true で 使った）, cmd(g, name, run, k) … 待って いる 人から, hide(g) … その 間 かくす 人, block(g) … その 間 とおれない マス [[x, y]], look(g) … カメラが すこし 向く 所 { x, y }, perHud … 帯が 人ごとに ちがう }
//         第147回: open(g) … その 間だけ 立てる マス [[x, y]]（空の 上の 凧）・flow(g) … 水の ようす（client/c14c-view.js が かく）・liveFor(g, s) … その 人の 所に 魔物を 出さないか（ない 時は g.live）。objs の ox・oy … on の 人からの ずれ
//         第151回: light(g) … 場面の 時こく 0〜1・face(g) … のぞきこむ 大きな 顔・tag(g, s) … 近くで できる ことの 札 [x, y, 文]（perHud の 場面だけ）・low / side … 横長の 画面で 上の 帯を 下へ / 左の はしへ・glow(g) … 夜の 明かり [[x, y, 広さ]]。音の 名前 'shake:ミリ秒' … 画面が ゆれる
//         objs(g, k, s) … s は 見る 人（人ごとに ちがう 絵に できるのは perHud の 場面だけ。風鈴合わせの 手がかり）
//     k … { parts … 手の あいて いる 人, say・sfx・tone・pop, run(steps, s), all(steps), finish(steps), near(x, y, r), put(s, x, y) }
import { askLetGo, handsFree } from './ask-free.js';
import { fightLevel } from '../level-cap.js'; // 家族と 一緒の 時の 今の 強さの レベル
import { MAPS, isBlocked } from '../maps/index.js';
import { QV_MEET_BY_ID, qvFlag, qvKey, qvStep, qvBits, setQv, racesOf } from '../data/quests-v2.js';
import { QV_HOOKS, rewardSteps } from '../data/quests-v2-scripts.js';
import { ScriptRun } from './scripts.js';
import { partyOf } from './party.js';
import { jobLine, inLine } from '../data/fq-common.js';
import { fdHost } from './family-dungeon.js'; // 家族ダンジョン: リーダーが 抜けても 続く

export const SCENES = {};
const byMap = new Map();
// 場面を 流した はずなのに しるしが まだ ＝ とちゅうで 切れた 人が もどらず、場面が 消えた。みんなの 手が あいて いれば もう一度 流して よい（qv-scenes-c16*.js）
export const lostRun = (g, k) => !g.queue && k.parts.length > 0 && k.parts.length === g.people.length;
export function addScenes(list) {
  for (const [id, d] of Object.entries(list)) {
    d.id = id;
    SCENES[id] = d;
    const map = QV_MEET_BY_ID[id]?.map || d.map; // d.map・d.want … クエストで ない 場面（第146回 A班: 50年前の 祭りの 遊び）
    if (!map) continue;
    d.map = map;
    if (!byMap.has(map)) byMap.set(map, []);
    byMap.get(map).push(d);
  }
}
const GONE_MS = 2000; // だれも いなく なってから わすれる まで
const FX_KEEP = 8;
const END_SAFE_MS = 3000; // おわった すぐ あとは 魔物に さわられない
// s から 見た p の 向き（上の 帯の 矢印）
const ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
export const arrowTo = (s, p) => ARROWS[(Math.round(Math.atan2(p.y - s.y, p.x - s.x) / (Math.PI / 4)) + 8) % 8];

const ownerOf = (world, s) => fdHost(world, s) || world.hostOf(s) || s;
const gamesOf = (world) => (world.qvScenes ||= new Map());
const keyOf = (char, id) => `${char.id}:${id}`;
// その 人の 冒険で、いま その クエストの 場面が いるか（受けて いる・「もう 一度 遊ぶ」）
const wants = (os, id) => !!os?.char && (SCENES[id]?.want ? !!SCENES[id].want(os.char, os) : !!os.char.flags?.[qvFlag.on(id)] || os.qvAgain === id);

export function sceneOf(world, s) {
  const list = byMap.get(s?.map);
  if (!list || !s.char) return null;
  const os = ownerOf(world, s);
  for (const d of list) {
    const g = world.qvScenes?.get(keyOf(os.char, d.id));
    if (g && inside(d, s)) return g;
  }
  return null;
}
// 広い フィールドの 物は、その わくの 中と まわり だけ（遠くの 人に 送らない）
const inside = (d, s) => {
  const r = d.area;
  return !r || (s.x >= r[0] - 6 && s.y >= r[1] - 6 && s.x < r[0] + r[2] + 6 && s.y < r[1] + r[3] + 6);
};

function kit(world, g) {
  const k = {
    world, g,
    now: () => g.t,
    rng: world.rng,
    char: () => g.os.char,
    parts: [],
    // 画面の 上の 帯に 短い 文（ms の 間）
    say(text, ms = 2600) { g.line = text; g.lineT = ms; },
    sfx(name) { g.fxn = (g.fxn || 0) + 1; g.fx.push([g.fxn, name]); if (g.fx.length > FX_KEEP) g.fx.shift(); },
    tone(f, d = 0.4) { k.sfx(`tone:${Math.round(f)}:${d}`); },
    // その 所に ふきだし（'！' など）
    pop(x, y, text, ms = 900) { g.pops.push({ x, y, text, t: ms }); },
    near(x, y, r = 0.9, list = k.parts) {
      let best = null, bd = r;
      for (const s of list) { const d = Math.hypot(s.x - x, s.y - y); if (d <= bd) { best = s; bd = d; } }
      return best;
    },
    bits: () => qvBits(g.os.char, g.id),
    addBit(b) { setQv(g.os.char, qvKey(g.id, 'b'), qvBits(g.os.char, g.id) | b); k.sync(); },
    setBits(b) { setQv(g.os.char, qvKey(g.id, 'b'), b); k.sync(); },
    step: () => qvStep(g.os.char, g.id),
    setStep(n) { setQv(g.os.char, qvKey(g.id), n); k.sync(); },
    get: (sub) => g.os.char.quests?.[qvKey(g.id, sub)],
    put_: (sub, v) => { setQv(g.os.char, qvKey(g.id, sub), v); world.markDirty(); },
    sync() {
      world.sendSelf(g.os);
      const p = partyOf(world, g.os);
      if (p && p.members.length > 1) world.sendParty(p);
      world.markDirty();
    },
    // 1人だけの 台本（宝箱に 話した など）
    run: (steps, s) => startRun(world, g, steps, s, [s]),
    // その 場に いる 何人かで 見る 台本（家族が 分かれて ちがう 遊びを して いる 時）。はじめの 人が 話す。できたら true
    some: (steps, list) => startRun(world, g, steps, list[0], list),
    // みんなで 見る 台本
    //   すぐ では なく、みんなの 手が あいてから（待って いる 人と 話し終わった 人も いっしょに 見る）。いつも true
    all(steps, s = null) { g.queue = steps; g.lead = s || g.lead; g.wait = 0; return true; },
    // いま ここに いる（切れて いない）人か。持ち物は、いない 人の ぶんを もどす
    here: (id) => g.people.some((s) => s.id === id && !s.away),
    // おわり: みんなで 見る 場面 → ごほうび（もう 一度 遊んだ 時は ごほうび なし）
    finish(steps, after = []) {
      const q = QV_MEET_BY_ID[g.id];
      g.over = true; // 場面の おわりまで 物は そのまま・魔物も 出ない
      const again = !g.os.char.flags?.[qvFlag.on(g.id)];
      g.ending = [...steps, ...(again ? [['sfx', 'sparkle'], ['say', null, '（楽しく遊んだ！）']] : [...rewardSteps(q, 'away'), ...after]), ['call', () => { g.os.qvAgain = null; g.dead = true; }]];
      return true;
    },
    // 同じ マップの 中で 動かす（だるまさんがころんだの 最初の 線 など）
    put(s, x, y, dir = 'up') { world.placeSession(s, g.map, x, y, dir, true); },
    free: (x, y) => { const m = MAPS[g.map]; return x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && !isBlocked(m, x, y, world.hasFlagFn(g.os)) && !m.warpAt?.has(y * m.w + x) && !m.chestAt?.has(y * m.w + x); },
    // いっしょに いる 人（家族・仲間）に、その 系統の 人・その 種族の 魔物が いるか
    line: (...roots) => chars(world, g).find((c) => inLine(c, roots)) || null,
    nowLine: (...roots) => chars(world, g).find((c) => !c.species && jobLine(roots).has(c.job)) || null,
    avgLv: () => { const l = chars(world, g).filter((c) => !c.species).map((c) => fightLevel(c) || 1); return l.reduce((a, b) => a + b, 0) / Math.max(1, l.length); },
    race: (...rs) => { const set = racesOf(chars(world, g)); return rs.some((r) => set.has(r)); },
  };
  return k;
}
function chars(world, g) {
  const out = [];
  const p = partyOf(world, g.os);
  for (const sid of p?.members || [g.os.id]) { const c = world.sessions.get(sid)?.char; if (c) out.push(c); }
  for (const x of p?.supports || []) if (x?.char) out.push(x.char);
  return out;
}
function startRun(world, g, steps, s, only) {
  for (const m of only || []) askLetGo(world, m);
  const free = g.people.filter((m) => !m.away && m.inWorld && m.map === g.map && (only ? handsFree(world, m) : askLetGo(world, m)));
  const init = s && !s.busy ? s : !only && free.includes(g.lead) ? g.lead : free.includes(g.os) ? g.os : free[0];
  if (!init || init.busy) return false;
  const parts = only || [init, ...free.filter((m) => m !== init)];
  new ScriptRun(world, init, parts, steps, { scriptId: `qvs_${g.id}`, owner: ownerOf(world, init) }).start();
  return true;
}

// ───────────── world.js から ─────────────
// tick（マップごとの 人の 表 players: Map）
export function sceneTick(world, players, dt) {
  // 最後の 話を 読み終わった 人: 3びょうは 魔物に さわられない（読んで いる 間は 魔物は 出ない）
  for (const s of world.sessions.values()) if (s.qvEnd && !s.busy) { s.qvEnd = false; s.invuln = Math.max(s.invuln || 0, END_SAFE_MS); }
  for (const [map, defs] of byMap) {
    for (const s of players.get(map) || []) {
      if (!s.char || s.flying) continue;
      const os = ownerOf(world, s);
      for (const d of defs) {
        if (!wants(os, d.id) || !inside(d, s)) continue;
        const key = keyOf(os.char, d.id);
        const all = gamesOf(world);
        let g = all.get(key);
        if (!g || g.os !== os) {
          g = { id: d.id, key, map, os, d, t: 0, idle: 0, fx: [], fxn: 0, pops: [], people: [], live: false, st: {} };
          g.k = kit(world, g);
          all.set(key, g);
          d.init?.(g, g.k);
        }
        if (g.seen !== world.qvTickN) { g.people = []; g.seen = world.qvTickN; }
        g.people.push(s);
      }
    }
  }
  if (!world.qvScenes?.size) { world.qvTickN = (world.qvTickN || 0) + 1; return; }
  for (const g of [...world.qvScenes.values()]) {
    const here = g.seen === world.qvTickN;
    if (!here) g.people = [];
    if (g.dead || !world.sessions.has(g.os.id) || !wants(g.os, g.id)) { world.qvScenes.delete(g.key); continue; }
    g.idle = here ? 0 : g.idle + dt;
    if (g.idle > GONE_MS) { if (g.os.qvAgain === g.id) g.os.qvAgain = null; world.qvScenes.delete(g.key); continue; }
    try { step(world, g, dt); } catch (e) {
      console.error('scene error', g.id, e);
      world.qvScenes.delete(g.key);
    }
  }
  world.qvTickN = (world.qvTickN || 0) + 1;
}
function step(world, g, dt) {
  const k = g.k;
  for (const s of g.people) if (waits(g, s)) askLetGo(world, s); // 「仲間に するか」の 窓の 人を 待たない・はぶかない
  k.parts = g.people.filter((s) => !s.busy && !s.away && !s.battleId);
  g.d.always?.(g, dt); // みんなが 話・戦いの 間も（待ちすぎない ため。謎解きの扉）
  if (g.ending) {
    // 文を 読んで いる 人が いる 間は まつ（みんなで 見る）
    if (g.people.length && g.people.every((s) => s.away || (!s.busy && !s.battleId)) && startRun(world, g, g.ending, null, null)) { g.ending = null; g.idle2 = 0; for (const s of g.people) s.qvEnd = true; }
    return;
  }
  // さいごの 場面が とちゅうで 切れた（見て いる 人が 抜けた）: 場面を 作り直して、もう 一度 できる ように
  if (g.over) {
    g.idle2 = g.people.some((s) => s.busy) ? 0 : (g.idle2 || 0) + dt;
    if (g.idle2 > 1500) world.qvScenes.delete(g.key);
    return;
  }
  if (g.queue) {
    // みんなの 手が あくまで（長くても 3びょう。戦い・別の 話の 中の 人は まって いられない）
    g.wait = (g.wait || 0) + dt;
    const busy = g.people.some((s) => !s.away && (s.busy || s.battleId));
    if ((!busy || g.wait > 3000) && startRun(world, g, g.queue, null, null)) g.queue = null;
    return;
  }
  if (!k.parts.length) return;
  for (const s of g.people) if (g.d.liveFor ? g.d.liveFor(g, s) : g.live) s.invuln = Math.max(s.invuln || 0, 400);
  g.t += dt;
  if (g.lineT > 0) { g.lineT -= dt; if (g.lineT <= 0) g.line = null; }
  for (const p of g.pops) p.t -= dt;
  g.pops = g.pops.filter((p) => p.t > 0);
  g.d.tick?.(g, dt, k);
}
// しらべた（world.js の onInteract の はじめ）。使ったら true
const AHEAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export function sceneUse(world, s) {
  const g = sceneOf(world, s);
  if (!g || g.over || !g.d.use) return false;
  const [dx, dy] = AHEAD[s.dir] || [0, 0];
  g.k.parts = g.people.filter((m) => !m.away && !m.battleId && handsFree(world, m));
  return !!g.d.use(g, s, { x: s.x + dx * 0.8, y: s.y - 0.1 + dy * 0.8 }, g.k);
}
// いちばん 近い 物（向いて いる 所か、足もと）
export function pick(list, s, p, r = 0.95) {
  let best = null, bd = r;
  for (const o of list) {
    const d = Math.min(Math.hypot(o.x - p.x, o.y - p.y), Math.hypot(o.x - s.x, o.y - s.y) + 0.15);
    if (d < bd) { best = o; bd = d; }
  }
  return best;
}
// 話（台本）を 読んで いる 最中か（戦いは ふくまない）
export const reads16 = (s) => !!s && !s.away && !!s.busy && s.busy !== 'battle' && !s.battleId;
// snap に のせる 分（その 人の 場面。なければ null）
//   o … 物 [id, 絵, x, y, 向き, 高さ, 大きさ, だれの 頭の 上（sid）]・h … 上の 帯・x … 音・p … ふきだし
// おわった あとの かざり（マップごと。[その 人の 冒険の キャラ] → snap の qs と 同じ 形。星読みの里の 星座）
export const DECOR = {};
const r2 = (v) => Math.round(v * 100) / 100;
const rr = (v) => (typeof v === 'number' ? r2(v) : v);
export function sceneSnap(world, s) {
  const g = sceneOf(world, s);
  if (!g || g.dead) return DECOR[s.map] ? DECOR[s.map](ownerOf(world, s).char) : null;
  if (g.snapAt !== world.qvTickN || g.d.perHud) {
    g.snapAt = world.qvTickN;
    const h = g.d.hud?.(g, g.k, s) || {}; // perHud … 人ごとに ちがう 帯（卵の 温かさ など）
    const mute = !!g.d.quiet && reads16(s); // quiet … 話を 読んで いる 人の 画面には、物・帯・音・ふきだしを 重ねない（第158回 太鼓）
    const hide = g.d.hide?.(g) || [], block = g.d.block?.(g) || [], look = g.d.look?.(g, s), open = g.d.open?.(g) || [], flow = g.d.flow?.(g);
    g.snap = {
      id: g.id,
      o: ((mute ? null : g.d.objs?.(g, g.k, s)) || []).map((o) => [o.id, o.s, r2(o.x), r2(o.y), o.d || 'down', r2(o.z || 0), o.k || 1, o.on || 0, ...(o.ox || o.oy ? [r2(o.ox || 0), r2(o.oy || 0)] : [])]),
      ...(g.d.lines ? { l: g.d.lines(g).map((l) => l.map(r2)) } : {}), // 光の 線 [x1, y1, x2, y2, 高さ, （先の 高さ）]
      ...(!mute && (h.t || g.line) ? { h: { ...h, ...(g.line ? { l: g.line } : {}), ...(g.d.low ? { low: 1 } : {}), ...(g.d.side ? { side: 1 } : {}) } } : {}),
      ...(hide.length ? { n: hide } : {}), // その 間 かくす マップの 人
      ...(block.length ? { b: block } : {}), // その 間 とおれない マス
      ...((v) => (v === undefined || v === null ? {} : { lt: r2(v) }))(g.d.light?.(g)), // その 場面の 時こく（0〜1。背中の 上の 夕方〜朝）
      ...(g.d.glow ? { gl: g.d.glow(g).map((q) => q.map(r2)) } : {}), // 夜の 明かり [x, y, 広さ]
      ...(g.d.face ? { fc: g.d.face(g) } : {}), // 大きな 顔（第151回）
      ...(g.d.tag && s ? ((q) => (q ? { tg: [r2(q[0]), r2(q[1]), q[2]] } : {}))(g.d.tag(g, s)) : {}), // 近くで できる こと（人ごと。perHud の 場面だけ）
      ...(open.length ? { w: open } : {}), // その 間だけ 立てる マス
      ...(flow ? { f: flow } : {}),
      ...((q) => (q ? { kg: [r2(q.x), r2(q.y), q.dir, r2(q.dist), q.act || '', q.s || 0.8] } : {}))(g.d.king?.(g)), // 歩く 大あごの王（第154回）
      ...((q) => (q ? { gr: q } : {}))(g.d.grid?.(g, s)), // 床の 板 [x, y, よこの 数, '0123…']（家族ダンジョンの ★5）
      ...((q) => (q ? { dk: { ...q, l: q.l.map((v) => v.map(rr)), ...(q.e ? { e: q.e.map((v) => v.map(rr)) } : {}) } } : {}))(g.d.dark?.(g, s)), // 暗さ（夜の遊園地。client/render/fd-dark.js）
      ...((q) => (q ? { wd: q } : {}))(g.d.wind?.(g, s)), // 走る 風（1 … 乗って いる・2 … ならんで いる。人ごと）
      ...((q) => (q ? { ph: q } : {}))(g.d.photo?.(g)), // 家族写真（家族ダンジョンの おわり。client/fd-view.js）
      ...(g.d.race && s ? { rc: g.d.race(g, s) } : {}), // 溶岩すべり大会（人ごと。第158回）
      ...(look ? { c: [r2(look.x), r2(look.y), ...(look.w || look.abs ? [look.abs ? 2 : 1] : [])] } : {}), // カメラが すこし 向く 所
      ...(g.fx.length ? { x: mute ? [[g.fxn, 'shake:0']] : g.fx } : {}),
      ...(!mute && g.pops.length ? { p: g.pops.map((p) => [r2(p.x), r2(p.y), p.text]) } : {}),
    };
  }
  return g.snap;
}
// 遊んで いる 間は 魔物を 出さない（world.js の snap）
const liveFor = (g, s) => (g.d.liveFor ? !!g.d.liveFor(g, s) : !!g.live);
export const sceneLive = (world, s) => { if (s.qvEnd) return true; const g = sceneOf(world, s); return !!g && liveFor(g, s); };
const waits = (g, s) => !!(g.ending || g.queue || g.over || liveFor(g, s));
// 遊びの 間と、その 話を 待って いる 間（「仲間に するか」の 窓を 出さない。recruit-share.js）
export const sceneOn = (world, s) => !!s.qvEnd || [...(world.qvScenes?.values() || [])].some((g) => g.people.includes(s) && waits(g, s));
// その 間だけ 立てる マス（空の 上の 凧。world.js の onMove）
export const sceneOpens = (world, s, x, y) => { const g = sceneOf(world, s); const tx = Math.floor(x), ty = Math.floor(y); return !!g?.d.open && g.d.open(g).some(([a, b]) => a === tx && b === ty); };

// 待って いる 人の 台本から（['call', run => QV_HOOKS.scene(run, id, 'start')]）。場面が ない 時は 作られるまで すこし まつ
QV_HOOKS.scene = (run, id, cmd) => {
  const world = run.world;
  const os = ownerOf(world, run.init);
  const g = world.qvScenes?.get(keyOf(os.char, id));
  if (g && !g.over) { g.lead = run.init; g.d.cmd?.(g, cmd, run, g.k); }
};
// いま 遊んで いる 最中か（待って いる 人の 台本が、もう 一度「始める？」と 聞かない ため）
QV_HOOKS.playing = (run, id) => run.world.qvScenes?.get(keyOf(ownerOf(run.world, run.init).char, id))?.st.ph === 'go';
// もう 一度 遊ぶ（おわった あと）。つぎの tick で 場面が できる
QV_HOOKS.again = (run, id) => { ownerOf(run.world, run.init).qvAgain = id; };
