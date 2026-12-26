// 第5部（第150回 物語の 係）: 相棒が そばを 歩く（client/field.js から よぶ。2D と 2.5D）
//   ・だれの そばに いるかは サーバー（world/c15a-steps.js の buddyAt。snap の bd ＝ 大きさ）
//   ・場所は 画面が 決める: その 人の 斜め うしろの 横（仲間の 列は 真後ろ 0.95マスごとに ならぶ ので、横に 0.8マス ずらして 重ならない）。
//     かべなら 反対がわ → だめなら 足もと。すこし おくれて 追いつく（急ぐと ちょこちょこ 走る）
//   ・止まって いると、しぐさ（すわる・地面を かぐ・くるくる 回る・うとうと・見上げる）
//   ・草の 海（map.sniff）: わくの 中では 前へ 出て、正しい 道の 方を 向いて くんくん
import { TS } from './render/tiles.js';
import { isBlocked } from '../shared/maps/index.js';
import { npcSprite, trailAt } from './field.js';
import { makeCanvas } from './render/pixel.js';
import { drumTo, digTo } from './c15b-view.js';
import { hideWith } from './c15d-view.js';

const SIDE = 0.98, BACK = 0.5, WALK = 4.4, RUN = 7.5;
const ACTS = [['sit', 3200], ['sniff', 2200], ['spin', 1300], ['look', 1600], ['sniff', 1800], ['yawn', 1500], ['nemui', 5200], ['sit', 2600], ['sleep', 9000]];
const stateOf = (f) => (f.c15b ||= new Map());

export function noteBuddy(f, msg) {
  f.c15Mine = msg.bd || 0;
}
const free = (f, x, y) => !isBlocked(f.map, Math.floor(x), Math.floor(y), (k) => f.gateFlag(k)) && !f.warpBlocks?.(x, y);

function step(f, key, o, moving, dt, stage = 1) {
  const big = stage >= 4 ? 1.75 : stage >= 3 ? 1.35 : 1; // 第153回: 肩の 高さの 相棒は、すこし はなれて・人の 後ろがわ（北）を 歩く（人が かくれない ように）
  const M = stateOf(f);
  let b = M.get(key);
  if (!b || b.map !== f.mapId || Math.hypot(b.x - o.x, b.y - o.y) > 7) M.set(key, b = { map: f.mapId, x: o.x, y: o.y + 0.02, dir: 'down', side: 1, still: 0, act: null, n: key.length * 3, moving: false });
  const S = (f.map.sniff || []).find((r) => o.x >= r.x && o.x < r.x + r.w && o.y >= r.y && o.y < r.y + r.h) || ((to) => (to ? { to } : null))(digTo(f) || drumTo(f)); // 第2幕: 太鼓の 方・埋まった 品
  let tx, ty; const H = hideWith(f, o); b.hide = !!H; // 第154回: 骨の かげで、となりに ふせる
  if (H) { [tx, ty] = [H.x, H.y]; b.sniff = null; } else if (S) {
    const d = Math.hypot(S.to.x + 0.5 - o.x, S.to.y + 0.5 - o.y) || 1, k = Math.min(1.7, d);
    tx = o.x + ((S.to.x + 0.5 - o.x) / d) * k; ty = o.y + ((S.to.y + 0.5 - o.y) / d) * k;
    if (!free(f, tx, ty)) { tx = o.x + ((S.to.x + 0.5 - o.x) / d) * 0.8; ty = o.y + ((S.to.y + 0.5 - o.y) / d) * 0.8; }
    b.sniff = S;
  } else {
    b.sniff = null;
    const t = trailAt(o, BACK * big), flat = t.dir === 'left' || t.dir === 'right';
    const at = (s) => (flat ? [t.x, t.y + s * 0.62] : [t.x + s * SIDE * big, t.y - (big > 1 ? 0.3 : 0)]);
    if (big > 1 && flat) b.side = -1;
    let p = at(b.side);
    if (!free(f, ...p)) { b.side = -b.side; p = at(b.side); if (!free(f, ...p)) p = [t.x, t.y]; }
    [tx, ty] = p;
  }
  const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), far = d > (b.moving ? 0.08 : moving ? 0.2 : 0.55);
  if (far) {
    const v = d > 1.6 ? RUN : moving ? Math.max(WALK, 1.8 + d * 4) : 2.6, m = Math.min(d, (v * dt) / 1000);
    b.x += (dx / d) * m; b.y += (dy / d) * m;
    if (Math.abs(dx) > Math.abs(dy) * 0.7) b.dir = dx < 0 ? 'left' : 'right'; else b.dir = dy < 0 ? 'up' : 'down';
    b.moving = true; b.still = 0; b.act = null;
  } else {
    b.moving = false;
    b.still += dt;
    if (H) { b.dir = H.dir; b.act = 'fuse'; b.still = 0; b.until = 0; } else if (S) {
      const sx = S.to.x + 0.5 - b.x, sy = S.to.y + 0.5 - b.y;
      b.dir = Math.abs(sx) > Math.abs(sy) ? (sx < 0 ? 'left' : 'right') : sy < 0 ? 'up' : 'down';
      b.act = Math.floor(f.time / 700) % 3 === 2 ? null : 'sniff';
    } else if (b.act && b.still > b.until) { b.act = null; b.still = 0; b.n += 1; }
    else if (!b.act && b.still > 2600) { const [a, ms] = ACTS[(b.n * 5 + 1) % ACTS.length]; b.act = a; b.until = b.still + ms; }
    else if (!b.act && b.still > 500 && b.still < 700) b.dir = o.x < b.x - 0.2 ? 'left' : o.x > b.x + 0.2 ? 'right' : o.y < b.y ? 'up' : 'down'; // その 人を 見る
  }
  return b;
}

// いま 出す 相棒（[{ b, stage }]）。1コマに 1回だけ うごかす
export function buddies(f) {
  if (!f.map?.c15) return [];
  const M = stateOf(f), dt = f.c15T === undefined ? 16 : Math.min(120, Math.max(0, f.time - f.c15T)), run = f.c15T !== f.time;
  f.c15T = f.time;
  const out = [];
  const add = (key, o, stage, moving) => {
    if (!stage) { M.delete(key); return; }
    const b = run || !M.has(key) ? step(f, key, o, moving, dt, stage) : M.get(key);
    if (!f.isOnWater(b.x, b.y)) out.push({ key, b, stage });
  };
  // 場面の 人（actor）として 相棒が 出て いる 間は、歩く 相棒は 出さない（2ひきに 見える）
  if ([...(f.actors?.values() || [])].some((a) => a.sprite?.startsWith('c15_buddy'))) return out;
  const hide = f.hideGuests || f.stageView || f.riding || f.game.sky?.flying;
  const away = (sid) => !!f.qs?.objs?.has(`bd${sid}`); // 第157回: 荷物を 運んで いる 間は、場面の 絵の ほう だけ（2ひきに 見えない）
  if (!hide && !f.myVehicle() && !away(f.game.sid)) add('me', f.me, f.c15Mine, !!f.me.moving);
  if (!f.stageView && !f.hideGuests) for (const o of f.others.values()) if (o.bd && !f.otherVehicle(o) && !away(o.sid)) add(`p:${o.sid}`, o, o.bd, !!o.moving);
  return out;
}
// 絵（しぐさの 絵が まだ なければ ふつうの 絵）
export function buddySprite(f, { b, stage }) {
  const frame = b.moving ? Math.floor(f.time / 120) % 2 : Math.floor(f.time / 460) % 2;
  const dir = b.act === 'spin' ? ['left', 'up', 'right', 'down'][Math.floor(f.time / 130) % 4] : b.act === 'look' ? 'down' : b.dir;
  const id = stage > 1 ? `c15_buddy_${stage}` : 'c15_buddy', mood = b.act && !['spin', 'look'].includes(b.act) ? `_${b.act}` : '';
  return npcSprite(id + mood, dir, frame) || npcSprite(id, dir, frame) || npcSprite('c15_buddy', dir, frame);
}
// 頭の 上の しるし（くんくん・Z）
const marks = new Map();
function mark(kind) {
  let c = marks.get(kind);
  if (c) return c;
  c = makeCanvas(kind === 'z' ? 40 : 132, 44);
  c.res = 4;
  const x = c.getContext('2d');
  x.font = `bold ${kind === 'z' ? 26 : 22}px sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 6; x.strokeStyle = '#2a2430'; x.fillStyle = kind === 'z' ? '#d8e8ff' : '#fff4c8';
  const t = kind === 'z' ? 'Z' : { left: '← くんくん', right: 'くんくん →', up: '↑ くんくん', down: '↓ くんくん', hush: '…' }[kind];
  x.strokeText(t, c.width / 2, 23); x.fillText(t, c.width / 2, 23);
  marks.set(kind, c);
  return c;
}
const markOf = (b) => (b.hide ? (b.moving ? null : 'hush') : b.act === 'nemui' || b.act === 'sleep' ? 'z' : b.sniff && !b.moving ? b.dir : null);
const hop = (f, b) => (b.moving ? Math.abs(Math.sin(f.time / 95)) * 0.07 : 0);

// 石の 道（溶岩の川）の まわりでは うすく（第158回。大きく なった 相棒が 道の 入口・自分を かくさない）
const faint = (f, b) => (f.map?.palFaint?.some(([a, z]) => b.y >= a && b.y < z) ? 0.45 : 1);
export function buddyObjs2D(f, objs, camX, camY) {
  for (const e of buddies(f)) {
    const { b } = e;
    objs.push({ y: b.y, draw: () => {
      const c = buddySprite(f, e);
      if (!c) return;
      const a = faint(f, b), was = f.ctx.globalAlpha; f.ctx.globalAlpha = was * a;
      f.drawAt(c, b.x, b.y - hop(f, b), camX, camY); f.ctx.globalAlpha = was;
    } });
    const k = markOf(b);
    // しるしは 背の 高い 草より 手前（草の 中でも、どっちを 向いて いるか 分かる）
    if (k) objs.push({ y: b.y + 3, draw: () => { const m = mark(k), w = m.width / 4, h = m.height / 4; f.drawFine(m, Math.round(b.x * TS - w / 2 - camX), Math.round(b.y * TS - camY - 18 - h + Math.sin(f.time / 260)), w, h); } });
  }
}
export function buddyObjs3D(f, out) {
  for (const e of buddies(f)) {
    const { b } = e, c = buddySprite(f, e);
    if (!c) continue;
    out.push({ key: `bd:${e.key}`, canvas: c, x: b.x, y: b.y, lift: hop(f, b), ghost: '#ffd66b', pal: true, ...((a) => (a < 1 ? { alpha: a, faint: true } : {}))(faint(f, b)) });
    const k = markOf(b);
    if (k) out.push({ key: `bdm:${e.key}`, canvas: mark(k), x: b.x, y: b.y + (b.sniff ? 1.1 : 0.02), anchor: 0, shadow: false, lift: (b.sniff ? 1.7 : c.height / (c.res || 1) / TS + 0.05) + 0.04 * Math.sin(f.time / 260) });
  }
}
// むいて いる 所に 相棒が いるか（調べると 遊べる）
export function buddyFacing(f, fx, fy) {
  if (!f.map?.c15) return false;
  return buddies(f).some(({ b }) => Math.hypot(b.x - fx, b.y - 0.15 - fy) < 0.72);
}
