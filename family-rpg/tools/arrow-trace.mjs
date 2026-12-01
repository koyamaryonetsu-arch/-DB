// 第108回: 目標の 矢印（地図の「次の行き先」の しるし）を 1歩ずつ たどって、本当に 行き先へ 着けるかを 見る 道具
//   しくみ: 今の マップの しるし（quest-targets.js の questMarks。kind 'main'）を 見る
//     ・この マップに 行き先が ある → そこ（か となりの マス）まで 歩けるか
//     ・ほかの マップに ある（via の しるし … 出入り口）→ その 出入り口まで 歩いて 入る → つぎの マップで また しるしを 見る
//   歩ける マス: かべ・宝箱・ほかの 出入り口は 通らない。フラグで かわる マス（gates）は、
//     物語の フラグ（STORY_STEPS と 赤・緑・青・白の 線）は 今の すすみぐあいの まま、
//     それ いがい（つぼみ・レバー・柱・水の 高さ・さかさ など、その 場で とく しかけ）は「とけば 通れる」と みる
//   空を とべる 地方（data/sky.js の SKY_MAPS。風の笛の あと）は、とんで ほかの 歩ける 所へ おりられる と みる
//   つかいかた（CLI）: node tools/arrow-trace.mjs [part3|all]   … 着けない 目標の 一らんを 出す
import { MAPS, effectiveTile, condOk } from '../public/js/shared/maps/index.js';
import { TILE_INFO, T } from '../public/js/shared/tiles.js';
import { questMarks, questHop, OBJECTIVE_TARGETS } from '../public/js/shared/data/quest-targets.js';
import { warpDest } from '../public/js/shared/world/services.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { CART_RIDES } from '../public/js/shared/maps/ch3.js';
import { C9A, C9A_PREP, C9A_PREP_ASK, C9A_FOREST_IN, c9aSeen } from '../public/js/shared/maps/c9a-flags.js';
import { C11A, C11A_LENS, C11A_LIGHTS } from '../public/js/shared/maps/c11a-flags.js';
import { objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { SKY_MAPS, SKY_FLAG, skyBox, inSkyBox, regionHop } from '../public/js/shared/data/sky.js';
import { C10A_RED, C10A_GREEN, C10A_RED_LINE, C10A_GREEN_LINE, C10A } from '../public/js/shared/maps/c10a-flags.js';
import { C10B_BLUE, C10B_WHITE, C10B_BLUE_LINE, C10B_WHITE_LINE, C10B } from '../public/js/shared/maps/c10b-flags.js';

// 物語の フラグ（とけば 通れる と みない フラグ）
export const STORY_FLAGS = new Set([...STORY_STEPS, ...Object.values(C10A_RED), ...Object.values(C10A_GREEN), ...Object.values(C10B_BLUE), ...Object.values(C10B_WHITE)]);
const solid = (t) => (TILE_INFO[t]?.solid ?? true);
const sailTile = (t) => t === T.WATER || t === T.DEEP || !!TILE_INFO[t]?.sail;

// その マスを 通れるか（しかけは とけば 通れる と みる）
function passTile(map, x, y, has) {
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
  const strict = effectiveTile(map, x, y, has);
  const cands = [strict];
  const g = map.gateAt?.get(y * map.w + x);
  if (g) {
    if (g.levels) {
      for (const [f, tile] of g.levels) if (!STORY_FLAGS.has(f)) cands.push(tile);
      if (g.levels.some(([f]) => !STORY_FLAGS.has(f))) cands.push(g.closed);
    } else if (g.flag && !STORY_FLAGS.has(g.flag)) cands.push(g.open, g.closed);
  }
  return cands.some((t) => (map.sailable && sailTile(t)) || !solid(t));
}
const relaxed = (has) => (f) => has(f) || (typeof f === 'string' && !STORY_FLAGS.has(f) && f[0] !== '!');
const warpOk = (w, has) => !w.show || condOk(w.show, relaxed(has));

// 歩く ほかの 動き（その マスに 着くと、べつの マスへ うつれる）: 鉱山の トロッコ（話しかけると のる。レバーは どちらでも）
const jumpCache = new Map();
function jumps(map) {
  if (jumpCache.has(map.id)) return jumpCache.get(map.id);
  const out = new Map();
  const add = (x, y, to) => { const k = y * map.w + x; if (!out.has(k)) out.set(k, []); out.get(k).push(to); };
  for (const n of map.npcs || []) {
    const ride = /_cart_/.test(n.id) && CART_RIDES[n.id.replace('_cart', '')];
    if (!ride || ride.map !== map.id) continue;
    for (const side of [ride.off, ride.on].filter(Boolean)) {
      const to = [Math.floor(side.to[0]), Math.floor(side.to[1])];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) add(Math.floor(n.x) + dx, Math.floor(n.y) + dy, to);
    }
  }
  jumpCache.set(map.id, out);
  return out;
}

// マップの 中を 歩く（goal(x, y) … 着いた）。同じ マップの 中の 出入り口（きのこ・さかさ）は とぶ
function walk(map0, sx, sy, goal, has, { avoidWarps = true } = {}) {
  // 月の都・月かげの 間の おもてと うら（map.c11b.other）: 月かげの 戸で 同じ 場所の もう 片方へ（とちゅうで うらを 通っても よい。着くのは もとの 地図）
  const other = map0.c11b?.other && MAPS[map0.c11b.other];
  const maps = other && other.w === map0.w && other.h === map0.h ? [map0, other] : [map0];
  const N = map0.w * map0.h;
  const seen = new Uint8Array(N * maps.length);
  const q = [[sx, sy, 0]];
  seen[sy * map0.w + sx] = 1;
  const push = (x, y, si) => { const k = si * N + y * map0.w + x; if (!seen[k]) { seen[k] = 1; q.push([x, y, si]); } };
  for (let h = 0; h < q.length; h++) {
    const [x, y, si] = q[h];
    const map = maps[si];
    if (si === 0 && goal(x, y)) return { x, y, steps: h };
    const k0 = y * map.w + x;
    const w = map.warpAt?.get(k0);
    if (w && w.to?.map === map.id && warpOk(w, has) && (h > 0)) {
      push(Math.floor(w.to.x), Math.floor(w.to.y), si);
      continue;
    }
    for (const [nx, ny] of jumps(map).get(k0) || []) push(nx, ny, si);
    if (maps.length > 1 && map.tiles[k0] === T.C11B_DOOR && passTile(maps[1 - si], x, y, has)) push(x, y, 1 - si);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
      const k = ny * map.w + nx;
      if (seen[si * N + k]) continue;
      const ch = map.chestAt?.get(k);
      if (ch && condOk(ch.show, has)) continue;
      const wt = map.warpAt?.get(k);
      const isWarp = wt && wt.to?.map !== map.id && warpOk(wt, has);
      const g = si === 0 && goal(nx, ny);
      if (!passTile(map, nx, ny, has) && !(g && isWarp)) continue;
      if (isWarp && avoidWarps && !g) continue;
      push(nx, ny, si);
    }
  }
  return null;
}

// 空を とんで 行けるか（その 地方で 笛が 使える 時: 目標の まわりの 歩ける かたまりに、おりられる マスが あるか）
function canFly(c, map, has) {
  return !!SKY_MAPS[map.id] && !!c.flags?.[SKY_FLAG] && (!SKY_MAPS[map.id].need || has(SKY_MAPS[map.id].need));
}
function flyTo(c, map, goal, has) {
  const box = skyBox(map.id, has);
  // goal の まわりの 歩ける かたまりを 目標から さかのぼって さがす（とぶ のは どこでも、おりるのは box の 中の 歩ける 地面）
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    if (!goal(x, y)) continue;
    const r = walk(map, x, y, (ax, ay) => inSkyBox(box, ax + 0.5, ay + 0.5) && !sailTile(effectiveTile(map, ax, ay, has)) && passTile(map, ax, ay, has) && !(map.warpAt?.has(ay * map.w + ax)), has);
    if (r) return { x, y, fly: true };
  }
  return null;
}

const ruraLanding = (id) => warpDest(id);

// 1つの 目標を たどる。start … { map, x, y }。もどり値 { ok, why, path: [マップ…] }
export function traceArrow(c, start, objective = c.objective, { maxHops = 40, hops = true } = {}) {
  let usedHop = false;
  const has = (f) => !!c.flags?.[f];
  let cur = { map: start.map, x: Math.floor(start.x), y: Math.floor(start.y) };
  const path = [cur.map];
  const been = new Set();
  for (let hop = 0; hop < maxHops; hop++) {
    const map = MAPS[cur.map];
    if (!map) return { ok: false, why: `マップが ない: ${cur.map}`, path };
    const key = `${cur.map}:${cur.x},${cur.y}`;
    if (been.has(key)) return { ok: false, why: `ぐるぐる まわる（${cur.map}）`, path };
    been.add(key);
    const marks = questMarks(c, cur.map, objective).filter((m) => m.kind === 'main');
    if (!marks.length) {
      // 地図に しるしが ない 時: 「はなす」で 言う 行き方（空を とんで 別の 地方へ・ルーラ）で つづける
      const hop = questHop(c, cur.map, objective);
      if (!hop) return { ok: false, why: `しるしが 出ない（${cur.map} ${cur.x},${cur.y}）`, path };
      if (!hops) return { ok: false, why: `しるしが 出ない（${cur.map} ${cur.x},${cur.y}。「はなす」では ${hop.how === 'rura' ? 'ルーラ' : '空'}で ${hop.name}へ）`, path };
      const to = hop.how === 'rura' ? ruraLanding(hop.place) : regionHop(cur.map, cur.x + 0.5, cur.y + 0.5, null, hop.to, has);
      if (!to) return { ok: false, why: `${hop.name}へ とべない`, path };
      cur = { map: to.map, x: Math.floor(to.x), y: Math.floor(to.y), air: hop.how === 'fly' };
      path.push(`${cur.map}(${hop.how === 'rura' ? 'ルーラ' : 'とんで'})`);
      usedHop = true;
      continue;
    }
    const here = marks.filter((m) => !m.via);
    if (here.length) {
      const goal = (x, y) => here.some((m) => Math.abs(m.x - x) + Math.abs(m.y - y) <= 1);
      const r = (!cur.air && walk(map, cur.x, cur.y, goal, has)) || (canFly(c, map, has) && flyTo(c, map, goal, has));
      if (r) return { ok: true, path, at: { map: cur.map, x: r.x, y: r.y }, fly: !!r.fly, hop: usedHop };
      return { ok: false, why: `${cur.map} の 中で 行き先（${here.map((m) => `${m.x},${m.y}`).join(' ')}）まで 歩けない（${cur.x},${cur.y} から）`, path };
    }
    // ほかの マップ: 出入り口へ（しるしが いくつか あれば、行ける ものを）
    let moved = false;
    let lk2 = null;
    const why = [];
    for (const m of marks) {
      // 空の 地方の はし（とんで となりの 地方へ）
      const edge = m.sky || null;
      if (edge && !map.warpAt?.has(m.y * map.w + m.x)) {
        if (!canFly(c, map, has)) { why.push(`${cur.map} の はしへ とべない`); continue; }
        const to = regionHop(cur.map, m.x + 0.5, m.y + 0.5, edge, null, has);
        cur = { map: to.map, x: Math.floor(to.x), y: Math.floor(to.y), air: true };
        path.push(`${cur.map}(とんで)`);
        moved = true;
        break;
      }
      // 出入り口（ふむ）か、話す・しらべる つながり（となりに 立つ）か
      const w = map.warpAt?.get(m.y * map.w + m.x);
      const isWarp = !!(w && w.to?.map && w.to.map !== cur.map);
      const lk = !isWarp && (map.links || []).find((k) => k.x === m.x && k.y === m.y);
      const shipNpc = !isWarp && !lk && (map.npcs || []).find((n) => Math.floor(n.x) === m.x && Math.floor(n.y) === m.y && (n.id === 'ship' || n.id === 'port_captain'));
      const onTile = isWarp || (map.c11b?.other && map.tiles[m.y * map.w + m.x] === T.C11B_DOOR);
      const goal = onTile ? (x, y) => x === m.x && y === m.y : (x, y) => Math.abs(x - m.x) + Math.abs(y - m.y) <= 1;
      const r = (!cur.air && walk(map, cur.x, cur.y, goal, has)) || (canFly(c, map, has) && flyTo(c, map, goal, has));
      if (!r) { why.push(`${cur.map} の 出入り口 ${m.x},${m.y} まで 歩けない（${cur.x},${cur.y} から）`); continue; }
      if (isWarp) {
        if (!warpOk(w, has)) { why.push(`${cur.map} ${m.x},${m.y} の 出入り口が まだ ない（${JSON.stringify(w.show)}）`); continue; }
        cur = { map: w.to.map, x: Math.floor(w.to.x), y: Math.floor(w.to.y) };
      } else {
        // 出入り口で ない つながり（船・話す 人・しらべる 所）: land が あれば そこ、なければ むこうの マップの、こちらへ もどる つながりの 所へ
        let to = lk?.to;
        // おもてと うらの 月かげの 戸（同じ 場所の もう 片方へ）
        if (!lk && map.c11b?.other && map.tiles[m.y * map.w + m.x] === T.C11B_DOOR) { to = map.c11b.other; lk2 = { land: { x: m.x, y: m.y } }; }
        if (shipNpc) {
          const other = shipNpc.id === 'ship' ? 'port_captain' : 'ship';
          for (const mm of Object.values(MAPS)) {
            const n = (mm.npcs || []).find((k) => k.id === other);
            if (n) { to = mm.id; lk2 = { land: { x: Math.floor(n.x), y: Math.floor(n.y) + 1 } }; break; }
          }
        }
        const dest = to && MAPS[to];
        if (!dest) { why.push(`${cur.map} ${m.x},${m.y} に 出入り口が ない`); continue; }
        if (lk?.show && !condOk(lk.show, relaxed(has))) { why.push(`${cur.map} ${m.x},${m.y} の つながりが まだ ない（${JSON.stringify(lk.show)}）`); continue; }
        const land = lk?.land || lk2?.land;
        let near = null;
        if (land) near = [land.x, land.y];
        else {
          const back = [...(dest.warps || []).filter((k) => k.to?.map === cur.map), ...(dest.links || []).filter((k) => k.to === cur.map)][0];
          if (!back) { why.push(`${cur.map} ${m.x},${m.y} → ${to}（着く 所が 分からない）`); continue; }
          near = [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 0]].map(([dx, dy]) => [back.x + dx, back.y + dy]).find(([x, y]) => passTile(dest, x, y, has) && !dest.warpAt?.has(y * dest.w + x));
        }
        if (!near) { why.push(`${to} の 着く 所に 立てない`); continue; }
        cur = { map: to, x: near[0], y: near[1], special: true };
      }
      path.push(cur.map);
      moved = true;
      break;
    }
    if (!moved) return { ok: false, why: why.join(' / '), path };
  }
  return { ok: false, why: '遠すぎる', path };
}

// ───── 第3部（と 第1部・第2部）の 目標の すすみぐあいを 作る ─────
const PART3_FIRST = 'c9_festival';
const flagsOf = (list) => Object.fromEntries(list.map((k) => [k, true]));
// [足す フラグ, その 前に いる 物語の フラグ]
const EXTRA_FLAGS = [
  [[C9A_PREP_ASK], C9A.festival], [[C9A_PREP_ASK, ...Object.values(C9A_PREP)], C9A.festival], [[C9A_FOREST_IN], C9A.starfall],
  [[c9aSeen(1)], C9A.stairs], [[c9aSeen(2)], C9A.b1], [[c9aSeen(3)], C9A.b2], [[c9aSeen(4)], C9A.b3],
  [[C11A_LENS], C11A.start], [C11A_LIGHTS.slice(0, 1), C11A.perch], [C11A_LIGHTS.slice(0, 2), C11A.perch], [C11A_LIGHTS.slice(0, 3), C11A.perch],
];
// 一本の 線の すすみぐあい（STORY_STEPS の じゅん）と、すきな じゅんの 線（赤と 緑・青と 白）
export function objectiveStates({ from = PART3_FIRST, to = null } = {}) {
  const i0 = Math.max(0, STORY_STEPS.indexOf(from));
  const i1 = to ? STORY_STEPS.indexOf(to) : STORY_STEPS.length - 1;
  const out = [];
  const push = (flags, note) => {
    // 風の笛（第2章の あと。物語の 線に ない フラグ）
    if (flags.c2_clear) flags[SKY_FLAG] = true;
    const c = { flags, visited: {}, items: [], keyItems: [] };
    c.objective = objectiveFromFlags(c);
    out.push({ c, note });
  };
  for (let i = i0 - 1; i <= i1; i++) {
    const base = STORY_STEPS.slice(0, i + 1);
    push(flagsOf(base), base[base.length - 1] || '(はじめ)');
    const last = base[base.length - 1];
    // 物語の 線に ない 小さな フラグで かわる 目標（祭りの したく・森に 入った・地下道の 階・灯台の レンズ・星座の 島の 明かり）
    const before = objectiveFromFlags({ flags: flagsOf(base) });
    for (const [extra, need] of EXTRA_FLAGS) {
      if (!base.includes(need)) continue;
      const f = flagsOf([...base, ...extra]);
      if (objectiveFromFlags({ flags: f }) !== before) push(f, `${last}+${extra.join(',')}`);
    }
    // 赤と 緑（第2章 第1幕）・青と 白（第2幕）: 片方ずつ すすめる
    const forks = [[C10A.start, C10A_RED_LINE, C10A_GREEN_LINE, C10A_RED.run], [C10B.start, C10B_BLUE_LINE, C10B_WHITE_LINE, null]];
    for (const [start, A, B, run] of forks) {
      if (last !== start) continue;
      for (let a = 0; a <= A.length; a++) for (let b = 0; b <= B.length; b++) {
        if (!a && !b) continue;
        const extra = [...A.slice(0, a), ...B.slice(0, b)];
        push(flagsOf([...base, ...extra]), `${start}+${extra.join(',')}`);
        // 溶岩から にげて いる 間（赤の 音の 前）
        if (run && a === 2) push(flagsOf([...base, ...extra, run]), `${start}+${extra.join(',')},${run}`);
      }
    }
  }
  return out;
}

// 目標の 一らん（第3部の 文の 表）
export function part3Objectives() {
  return Object.keys(OBJECTIVE_TARGETS);
}

// 1つの すすみぐあいの 目標を、いくつかの 始まりの 所から たどる
export const HUB = { map: 'c9a_crater', x: 12, y: 15 };
export const VILLAGE = { map: 'overworld', x: 28, y: 100 };
export function checkState({ c, note }, starts) {
  const res = [];
  for (const s of starts) {
    const r = traceArrow(c, s, c.objective);
    res.push({ note, objective: c.objective, start: s, ...r });
  }
  return res;
}

// ───── CLI ─────
if (import.meta.url === `file://${process.argv[1]}`) {
  const all = process.argv[2] === 'all';
  const states = objectiveStates(all ? { from: 'p_opening' } : {});
  const seen = new Map();
  let prev = null;
  let fails = 0;
  for (const st of states) {
    const key = st.c.objective;
    // 始まりの 所: 第3部は ながれ星のくぼ地（幕は いつも ここから）、第1部・第2部は ホシフル村
    const part3 = STORY_STEPS.indexOf(PART3_FIRST) <= STORY_STEPS.findLastIndex((f) => st.c.flags[f]);
    const starts = [part3 ? HUB : VILLAGE];
    // 1つ 前の 目標の 行き先（そこで 次の 目標に なる）
    if (prev && prev.at) starts.push(prev.at);
    if (seen.has(`${key}|${JSON.stringify(starts)}`)) continue;
    seen.set(`${key}|${JSON.stringify(starts)}`, true);
    const rs = checkState(st, starts);
    const ok = rs.find((r) => r.ok);
    prev = ok || null;
    for (const r of rs) {
      if (r.ok) continue;
      fails++;
      console.log(`NG [${st.note}] ${JSON.stringify(key)}\n   から ${r.start.map} ${r.start.x},${r.start.y}: ${r.why}\n   道: ${r.path.join(' → ')}`);
    }
  }
  console.log(`states ${states.length} / NG ${fails}`);
}
