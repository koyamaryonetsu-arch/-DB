// 第6部 第1章 第2幕「びんの山」の しかけ（サーバー。しかけの 係）※ ネタバレ注意（docs/part6/plan-c18b.md の 2章）
//   ・つり合いの かご（きまりは shared/c18b-scales.js）: かごの ようすは 冒険の 持ち主（リーダー）ごとに 1つ。セーブしない（サーバーを 入れ直すと 空。どの 形からでも 動かせる ＝ 閉じこめられない）
//     だれが いつ さわっても、最後の 1つに すぐ なる（順番待ち・だれかを 待つ 形に しない）。板が 外れた 時に 上に いた 人は、近い 船へ うつる（痛く ない）
//   ・落ちる 荷（shared/c18b-rules.js の LOAD18）・走ると くずれる 坂（GLASS18）: わなの 決まり（world/traps.js の stepTrap から）。どちらも HP が へる（1は のこる）
//   ・眠って いる 魔物: 坂が くずれた 音で 起きて、寄って 来る。歩いて 横を 通っても 起きない・ふれても 戦いに ならない。だれも 近くに いなく なると、また 眠る
import { MAPS } from '../maps/index.js';
import { MONSTERS } from '../data/monsters.js';
import { TRAP_REST, trapDamage } from '../data/traps.js';
import { LOAD18, GLASS18, GLASS_TILES18, loadAt, underLoad, slideAt } from '../c18b-rules.js';
import { SCALES0, scaleFlag18, loadOf, withLoad, scaleMoved18b } from '../c18b-scales.js';
import { hurtWalkers } from './party-hurt.js';
import { unstickAll } from './hazards.js';
import { rollGroup } from './monsters.js';
import { watching18, startYama, quitYama } from './c18b-watch.js';

// ───────────── つり合いの かご ─────────────
const store = (world) => (world.scales18 ||= new Map());
const ownerOf = (world, s) => world.hostOf?.(s) || s;
export const scalesOf18 = (world, s) => store(world).get(ownerOf(world, s)?.char?.id) || SCALES0;
// world.js の hasFlagFn（わからない しるしは undefined）。'@yama18' … 夜の 山番の 間
export function play18Flag(world, s, f, has) { return f === '@yama18' ? !!watching18(world, s) : scaleFlag18(f, scalesOf18(world, s), has); }
// 荷を かえる（同じ 荷なら 何も しない）。その 階に いる 家族 みんなへ 知らせる
export function setScale18(world, s, pair, load, quiet = false) { // quiet … 場面の 中（知らせの 文を 出さない）
  const owner = ownerOf(world, s), id = owner?.char?.id, was = scalesOf18(world, s); if (!id || !(load >= 0 && load <= 3) || loadOf(was, pair) === load) return false;
  const st = withLoad(was, pair, load), here = [...world.sessions.values()].filter((m) => m.inWorld && !m.flying && m.map === s.map && ownerOf(world, m) === owner), at = here.map((m) => [m, m.x, m.y]);
  store(world).set(id, st); unstickAll(world, owner);
  const text = scaleMoved18b(pair, was, st);
  if (!quiet) for (const [m, x, y] of at) world.send(m, { t: 'toast', text: m.x !== x || m.y !== y ? '板が外れた！\n近い船へ、飛び移った。' : text });
  return true;
}
// 画面へ（snap の sc18）: つり合いの 階の かご・山番の 間の しるし
export function play18Snap(world, s) { const m = MAPS[s.map]; return m?.scales18 ? { sc: scalesOf18(world, s) } : watching18(world, s) ? { ym: 1 } : null; }

// ───────────── 落ちる 荷 ─────────────
export const LOAD_TEXT = '上から、荷が落ちて来た！';
const HIT_AT = 160; // 落ち始めてから、床に とどくまで（shared/c18b-rules.js の loadPose と 同じ）
export function stepLoad18(world, s, map) {
  const now = world.now(), spot = `${s.map}:${Math.floor(s.x)},${Math.floor(s.y)}`; if (s.trapSpot === spot) return false; // 同じ マスに 立ちつづけて いる 間は 1回だけ
  if (!map.loads18.some((l) => loadAt(l, now) === 2 && loadAt(l, now - HIT_AT) === 2 && underLoad(l, s.x, s.y))) return false;
  s.trapSpot = spot; s.trapSafe = now + TRAP_REST;
  world.send(s, { t: 'hurt', kind: 'trap', trap: 'load18', text: LOAD_TEXT, dmg: hurtWalkers(world, s, (max) => trapDamage(max, LOAD18.rate)) }); return true;
}

// ───────────── 走ると くずれる 坂 ─────────────
export const SLIDE_TEXT = 'びんが、くずれた！\n坂の下まで、流された。';
// 流された 後、この 間だけ 数えない。歩けば 絶対に くずれないので、ほかの わな（TRAP_BACK 2秒）より 短い（長いと、すぐ 走り直した 2回目に、短い 坂を 走り切れた）
export const SLIDE_BACK = 250;
const SLIDE_MIN = 1.6; // 走り続けた きょり（マス）。通信が とぎれて「走って いる」の まま 止まって いる 人を、流さない
export function stepSlide18(world, s, map) {
  const now = world.now(), on = s.running && GLASS_TILES18.has(map.tiles[Math.floor(s.y) * map.w + Math.floor(s.x)]);
  if (!on) { s.glass18 = null; return false; }
  const g = (s.glass18 ||= { at: now, x: s.x, y: s.y, d: 0 }); g.d += Math.hypot(s.x - g.x, s.y - g.y); g.x = s.x; g.y = s.y;
  if (now - g.at < GLASS18.grace || g.d < SLIDE_MIN) return false;
  const q = slideAt(map.slides18, s.x, s.y); s.glass18 = null; if (!q) return false;
  const { x, y } = s, dmg = hurtWalkers(world, s, (max) => trapDamage(max, GLASS18.rate)), at = { map: s.map, x: q.back.x + 0.5, y: q.back.y + 0.5, dir: s.dir };
  world.send(s, { t: 'hurt', kind: 'trap', trap: 'glass18', text: SLIDE_TEXT, dmg });
  world.placeSession(s, at.map, at.x, at.y, at.dir, true); world.warpFollowers(s, map.id, x, y, at);
  s.trapMap = s.map; s.trapSafe = now + SLIDE_BACK; s.invuln = Math.max(s.invuln || 0, 1500); wake18(world, map.id, x, y); return true;
}

// ───────────── 眠って いる 魔物 ─────────────
export const SLEEP18 = { again: 60000, chase: 20000, far: 11, reach: 11 }; // 倒した 所に また 眠る まで・起きて いる 間・この 広さに だれも いなければ また 眠る・起きた 後に 追う 広さ
const symId = (map, i) => `sl18_${map}_${i}`;
function newSleeper(world, map, i, zone) {
  const [x, y] = map.sleepers18[i], group = rollGroup(world.rng, zone), M = MONSTERS[group[0]];
  return { id: symId(map.id, i), sp: group[0], group, table: zone, zone, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, dir: 'down', vx: 0, vy: 0, t: 0, state: 'sleep', busy: false, stun: 0, speed: 1.4 + Math.min(1.2, (M.agi || 10) / 40), aggro: true, level: M.lv, slp: true, sl18: true };
}
export function wake18(world, mapId, x, y) {
  const ms = world.mapStates.get(mapId), now = world.now(); let n = 0; if (!ms) return 0;
  for (const m of ms.symbols.values()) if (m.sl18 && !m.busy && Math.hypot(m.x - x, m.y - y) <= GLASS18.wake) { m.slp = false; m.state = 'wander'; m.stun = Math.max(m.stun || 0, 500); m.wake18 = now + SLEEP18.chase; m.reach18 = SLEEP18.reach; n++; }
  return n;
}
// world.js の tick（マップごと。ふつうの 魔物と 同じ 所から）
export function sleepTick18(world, ms, players, dt) {
  const map = MAPS[ms.id]; if (!map?.sleepers18) return;
  if ((ms.sl18T = (ms.sl18T || 0) - dt) > 0) return; ms.sl18T = 500;
  const now = world.now(), gone = (ms.sl18Gone ||= {}), near = (x, y, r) => players.some((p) => Math.hypot(p.x - x, p.y - y) < r);
  map.sleepers18.forEach(([x, y], i) => {
    const id = symId(map.id, i), m = ms.symbols.get(id), zone = map.zoneAt(x, y);
    if (!m) { // 初めは すぐ。倒した 所は、しばらく して、だれも 近くに いない 時に
      if (zone.startsWith('safe')) return; if (ms.sl18On && gone[i] === undefined) gone[i] = now + SLEEP18.again;
      if (!ms.sl18On || (now >= gone[i] && !near(x, y, SLEEP18.far))) { ms.symbols.set(id, newSleeper(world, map, i, zone)); delete gone[i]; } return;
    }
    if (m.busy || m.slp || now < (m.wake18 || 0) || near(m.x, m.y, SLEEP18.far)) return;
    Object.assign(m, { x: m.hx, y: m.hy, vx: 0, vy: 0, state: 'sleep', slp: true, reach18: 0 }); // だれも 見て いない 間に、元の 所で また 眠る
  });
  ms.sl18On = true;
}
// 台本（data/story-c18b-play.js）から つかう 物（world.play18）
export const PLAY18 = { scales: scalesOf18, setScale: setScale18, yamaOn: (world, s) => !!watching18(world, s), startYama, quitYama };
