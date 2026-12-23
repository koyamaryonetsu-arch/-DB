// 第141回 A組: カジノと すごろく場の へや（2.5D）。field3d.js が マップを つくった あとに よぶ
//   もとの ブロック・ゆかの 上に、こまかい 絵の 板を ほんの すこし うかせて はる（通れる 所・高さは もとの まま）
//   ・ゆか 1まい・かべ紙 1まい・台や 物は 1まいの アトラスに まとめる → 描く 回数は 10回 くらい
//   ・動くのは 円ばん・看板の 電球・あかりの ゆらぎ・大きな さいころ だけ（絵は 作りなおさない。向きと 明るさを かえるだけ）
//   ・map.room（'casino'・'hall'）が ある マップだけ。ほかの 町の ゆか・カウンターには さわらない
import * as THREE from '../../../vendor/three.min.js';
import { T } from '../../shared/tiles.js';
import { makeCanvas } from './pixel.js';
import * as A from './room-casino-art.js';

const PX = A.PX;
const LINEAR = 1006, MIP = 1008; // THREE の LinearFilter・LinearMipmapLinearFilter
const ADD = 2; // THREE.AdditiveBlending
const WALL_LOW = 1.25 * 0.28; // 中に いる ときの かべの 高さ（field3d の WALL_H × 0.28）
const EPS = 0.012;
const COUNTER_H = 0.6, SHELF_H = 1.1, LAMP_K = 0.6;

// もとの 粗い 絵の かわりに こちらで たてる もの（field3d は これを たてない）
const OWN_PROPS = new Set([T.LAMP, T.POT, T.BARREL, T.SIGN]);
export const roomHides = (map, id) => !!map.room && OWN_PROPS.has(id);

const tex = (c, own, repeat = false) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = LINEAR; t.minFilter = MIP; t.generateMipmaps = true;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  own.push(t);
  return t;
};

// 物を 1まいの 絵に ならべる
class Pack {
  constructor(size = 1024) {
    this.c = makeCanvas(size, size); this.x = this.c.getContext('2d'); this.S = size;
    this.cx = 4; this.cy = 4; this.row = 0; this.m = new Map();
  }
  uv(c) {
    let u = this.m.get(c);
    if (u) return u;
    if (this.cx + c.width + 4 > this.S) { this.cx = 4; this.cy += this.row + 6; this.row = 0; }
    this.x.drawImage(c, this.cx, this.cy);
    u = { u0: this.cx / this.S, u1: (this.cx + c.width) / this.S, v1: 1 - this.cy / this.S, v0: 1 - (this.cy + c.height) / this.S };
    this.cx += c.width + 6; this.row = Math.max(this.row, c.height);
    this.m.set(c, u);
    return u;
  }
}
class Geo {
  constructor() { this.p = []; this.u = []; this.c = []; }
  // A → B → C → D（左上・左下・右下・右上）
  quad(a, b, c, d, uv, s = 1) {
    const P = [a, b, c, d], U = [[uv.u0, uv.v1], [uv.u0, uv.v0], [uv.u1, uv.v0], [uv.u1, uv.v1]];
    for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...P[i]); this.u.push(...U[i]); this.c.push(s, s, s); }
  }
  flat(x0, x1, z0, z1, y, uv, s) { this.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], uv, s); } // 上の 面
  south(x0, x1, y0, y1, z, uv, s) { this.quad([x0, y1, z], [x0, y0, z], [x1, y0, z], [x1, y1, z], uv, s); } // 南むきの 面
  east(x, z0, z1, y0, y1, uv, s) { this.quad([x, y1, z1], [x, y0, z1], [x, y0, z0], [x, y1, z0], uv, s); }
  west(x, z0, z1, y0, y1, uv, s) { this.quad([x, y1, z0], [x, y0, z0], [x, y0, z1], [x, y1, z1], uv, s); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, mat);
  }
}

// へやを つくる → { group, update(time), dispose() } か null
//   up: たてた 絵の うえの むき（field3d の UP）
export function buildRoom(map, up) {
  if (!map.room) return null;
  const style = map.room, { w, h } = map;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : map.tiles[y * w + x]);
  const group = new THREE.Group(), textures = [], mats = [], geos = [];
  const mat = (o) => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, ...o }); mats.push(m); return m; };
  const add = (g, m, order) => { const o = g.mesh(m); geos.push(o.geometry); if (order) o.renderOrder = order; group.add(o); return o; };
  const ALL = { u0: 0, u1: 1, v0: 0, v1: 1 };

  // ゆか（階段と 出口の マスは もとの まま → 穴の ふちが かくれない）
  const F = new Geo();
  const hole = new Set([T.STAIRS_DOWN, T.STAIRS_UP]);
  for (let y = 1; y < h; y++) {
    let s = -1;
    for (let x = 0; x <= w; x++) {
      const id = at(x, y), ok = x < w && id !== T.WALL_STONE && id !== -1 && !hole.has(id);
      if (ok && s < 0) s = x;
      if (!ok && s >= 0) { F.flat(s, x, y, y + 1, EPS, { u0: s / w, u1: x / w, v0: 1 - (y + 1) / h, v1: 1 - y / h }); s = -1; }
    }
  }
  add(F, mat({ map: tex(A.once(`floor:${map.id}`, () => A.floorCanvas(map, style)), textures) }));

  // おくの かべ（高い かべ紙。スロットの うしろ）と ひくい かべの 上
  const W = new Geo();
  W.south(1, w - 1, 0, A.WALL_H2, 1 + EPS, { u0: (1 - w / 2) / 4, u1: (w / 2 - 1) / 4, v0: 0, v1: 1 });
  add(W, mat({ map: tex(A.wallCanvas(style), textures, true) }));

  const pack = new Pack(), G = new Geo();
  const rail = pack.uv(A.railCanvas(style)), gold = pack.uv(goldStrip());
  const railRow = (x0, x1, z0, z1, y) => {
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) G.flat(x, Math.min(x + 1, x1), z, Math.min(z + 1, z1), y, rail);
  };
  // おくの かべの 上（奥ゆき 1マス）・左右・手前（出口は あける）
  railRow(0, w, 0, 1, A.WALL_H2); G.flat(0, w, 0.93, 1.02, A.WALL_H2 + 0.004, gold);
  G.south(0, 1, 0, A.WALL_H2, 1 + EPS, rail, 0.75); G.south(w - 1, w, 0, A.WALL_H2, 1 + EPS, rail, 0.75);
  const y1 = WALL_LOW + EPS;
  railRow(0, 1, 1, h, y1); railRow(w - 1, w, 1, h, y1);
  G.flat(0.92, 1.01, 1, h - 1, y1 + 0.004, gold); G.flat(w - 1.01, w - 0.92, 1, h - 1, y1 + 0.004, gold);
  G.east(1 + EPS, 1, h - 1, 0, y1, rail, 0.7); G.west(w - 1 - EPS, 1, h - 1, 0, y1, rail, 0.7);
  for (let x = 1; x < w - 1; x++) if (at(x, h - 1) === T.WALL_STONE) { railRow(x, x + 1, h - 1, h, y1); G.flat(x, x + 1, h - 1.01, h - 0.92, y1 + 0.004, gold); }

  // 台: つながった カウンターを まとめて 1つの 台に
  const seen = new Set();
  const stand = (c, cx, cz, y, k = 1) => { // たてた 絵（下の まん中が 足もと）
    const wd = (c.width / PX) * k, ht = (c.height / PX) * k, p = (dx, u) => [cx + dx, y + up.y * u, cz + up.z * u];
    G.quad(p(-wd / 2, ht), p(-wd / 2, 0), p(wd / 2, 0), p(wd / 2, ht), pack.uv(c));
  };
  const spin = [], O = A.OVER;
  const front = (x0, x1, z, kind) => { const uv = pack.uv(A.deskFront(kind)); for (let x = x0; x < x1; x++) G.south(x, x + 1, 0, COUNTER_H, z + EPS, uv); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (at(x, y) !== T.COUNTER || seen.has(y * w + x)) continue;
    let x2 = x, y2 = y;
    while (at(x2 + 1, y) === T.COUNTER) x2++;
    while (at(x, y2 + 1) === T.COUNTER) y2++;
    for (let b = y; b <= y2; b++) for (let a = x; a <= x2; a++) seen.add(b * w + a);
    const nw = x2 - x + 1, nh = y2 - y + 1, ty = COUNTER_H + EPS;
    const top = (c) => G.flat(x - O, x + nw + O, y - O, y + nh + O, ty + 0.03, pack.uv(c));
    const sideCol = pack.uv(A.railCanvas(style));
    G.flat(x, x + nw, y, y + nh, ty, sideCol, 0.6);
    G.east(x + nw + EPS, y, y + nh, 0, COUNTER_H, sideCol, 0.62); G.west(x - EPS, y, y + nh, 0, COUNTER_H, sideCol, 0.58);
    const Y = ty + 0.04;
    if (style === 'hall') {
      top(A.deskTop(nw, nh, 'blue')); front(x, x + nw, y + nh, 'blue');
      stand(A.plateArt('die', '受付', 'blue'), x + 3.3, y + 0.36, Y, 0.8); stand(A.ticketsArt(), x + 0.75, y + 0.62, Y, 0.9);
      stand(A.coinsArt(1), x + 0.35, y + 0.95, Y, 0.55);
    } else if (nh > 1) {
      const coin = x < w / 2;
      top(A.deskTop(nw, nh, coin ? 'gold' : 'rose')); front(x, x + nw, y + nh, coin ? 'green' : 'red');
      stand(coin ? A.plateArt('coin', 'コイン', 'gold') : A.plateArt('gift', '景品', 'red'), x + 0.5, y + 0.3, Y, 0.8);
      if (coin) { stand(A.coinsArt(0), x + 0.5, y + 1.95, Y, 0.85); stand(A.coinsArt(1), x + 0.52, y + 2.75, Y, 0.85); }
      else { stand(A.trophyArt(), x + 0.3, y + 1.5, Y, 0.8); stand(A.gemArt(), x + 0.75, y + 1.75, Y, 0.72); stand(A.giftArt(), x + 0.32, y + 2.5, Y, 0.72); stand(A.swordArt(), x + 0.78, y + 2.85, Y, 0.72); }
    } else if (map.npcs.some((n) => n.script === 'casino_roulette' && Math.abs(n.x - (x + nw / 2)) < 2.5 && Math.abs(n.y - y) < 2.5)) {
      top(A.rouletteTop()); front(x, x + nw, y + nh, 'green');
      const cx = x + 0.62, cz = y + 0.5, r = A.WHEEL_R + 0.12;
      G.flat(cx - r, cx + r, cz - r, cz + r, ty + 0.05, pack.uv(A.wheelRim()));
      spin.push([cx, ty + 0.075, cz]);
      stand(A.plateArt('wheel', 'ルーレット', 'red'), x + 3.42, y + 0.1, Y, 0.8);
      stand(A.chipsArt(1), x + 3.6, y + 0.93, Y, 0.62);
    } else {
      top(A.pokerTop()); front(x, x + nw, y + nh, 'green');
      const left = x < w / 2;
      stand(A.plateArt('card', 'ポーカー', 'green'), x + 3.42, y + 0.1, Y, 0.8);
      stand(A.chipsArt(left ? 0 : 1), x + 0.55, y + 0.86, Y, 0.72); stand(A.chipsArt(left ? 1 : 0), x + 3.45, y + 0.9, Y, 0.72);
    }
  }
  // たな・ランプ・つぼ・たる・立てふだ
  const lamps = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const id = at(x, y);
    if (id === T.SHELF) {
      G.south(x, x + 1, 0, SHELF_H, y + 1 + EPS, pack.uv(A.shelfFront()));
      G.flat(x - 0.03, x + 1.03, y, y + 1.03, SHELF_H + EPS, rail, 0.95);
      G.east(x + 1 + EPS, y, y + 1, 0, SHELF_H, rail, 0.62); G.west(x - EPS, y, y + 1, 0, SHELF_H, rail, 0.58);
      stand(A.trophyArt(), x + 0.5, y + 0.6, SHELF_H + EPS, 0.8);
    } else if (id === T.LAMP) {
      // 背が 高いので まっすぐ 立てる（うしろへ かたむけると おくの かべに ささる）。見た目の 高さは 同じに のばす
      const c = A.lampArt(style), wd = (c.width / PX) * LAMP_K, ht = ((c.height / PX) * LAMP_K) / up.y, X = x + 0.5, Z = y + 0.8;
      G.south(X - wd / 2, X + wd / 2, 0, ht, Z, pack.uv(c));
      lamps.push([X, Z, ht]);
    }
    else if (id === T.POT) stand(A.potArt(), x + 0.5, y + 0.78, 0, 1.05);
    else if (id === T.BARREL) stand(A.barrelArt(), x + 0.5, y + 0.78, 0);
    else if (id === T.SIGN) stand(A.boardArt(style === 'casino' ? 'down' : 'text'), x + 0.5, y + 0.78, 0);
  }
  // 大きな 看板（おくの かべの まん中）
  const [sw, sh] = A.SIGN_SIZE, sx = w / 2, sy = style === 'casino' ? 1.3 : 1.12, sz = 1.06;
  G.south(sx - sw / 2, sx + sw / 2, sy, sy + sh, sz, pack.uv(A.bigSign(style === 'casino' ? 'カジノ' : 'すごろく', style)));
  const objTex = tex(pack.c, textures);
  add(G, mat({ map: objTex, alphaTest: 0.5, side: THREE.DoubleSide }));

  // ── 動く もの ──
  const wheels = spin.map(([x, y, z]) => {
    const g = new THREE.CircleGeometry(A.WHEEL_R, 32);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ map: tex(A.wheelDisc(), textures), alphaTest: 0.5 });
    mats.push(m); geos.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    group.add(o);
    return o;
  });
  const glowMat = (c, op) => mat({ map: tex(c, textures), transparent: true, opacity: op, depthWrite: false, blending: ADD, fog: false });
  const bulbs = [0, 1].map((k) => {
    const b = new Geo();
    b.south(sx - sw / 2, sx + sw / 2, sy, sy + sh, sz + 0.02, ALL);
    return add(b, glowMat(A.signBulbs(k), 1), 3);
  });
  // ランプの 光・スロットの 前の 光（ゆっくり 明るく なったり 暗く なったり）
  const L = new Geo();
  for (const [x, z, ht] of lamps) L.south(x - 1.1, x + 1.1, ht * 0.82 - 1.9, ht * 0.82 + 1.9, z + 0.04, ALL);
  const lampGlow = lamps.length ? add(L, glowMat(A.glowArt(style === 'casino' ? '255, 206, 120' : '150, 220, 255'), 0.5), 2) : null;
  const slots = map.npcs.filter((n) => n.sprite === 'slot');
  let slotGlow = null;
  if (slots.length) {
    const S = new Geo();
    for (const n of slots) S.flat(n.x - 0.95, n.x + 0.95, n.y + 0.3, n.y + 1.5, EPS * 2, ALL);
    slotGlow = add(S, glowMat(A.glowArt('255, 120, 200'), 0.4), 1);
  }
  // すごろく場: 大きな さいころ 2つ（かべの 前に うかんで ゆっくり 回る）
  const dice = [];
  if (style === 'hall') {
    for (const [i, [x, z]] of [[3.1, 1.95], [w - 3.1, 1.95]].entries()) {
      const hue = i ? 'red' : 'white', o = new THREE.Group(), s = 0.52;
      const N = [[[1, 0, 0], 3], [[-1, 0, 0], 4], [[0, 1, 0], 1], [[0, -1, 0], 6], [[0, 0, 1], 5], [[0, 0, -1], 2]];
      const dp = new Pack(512), g = new Geo();
      for (const [[a, b, c], n] of N) {
        const uv = dp.uv(A.dieFace(n, hue)), sh = b ? 1 : a ? 0.84 : 0.93;
        if (a) g.quad([a * s, s, a * s], [a * s, -s, a * s], [a * s, -s, -a * s], [a * s, s, -a * s], uv, sh);
        else if (b) g.quad([-s, b * s, -b * s], [-s, b * s, b * s], [s, b * s, b * s], [s, b * s, -b * s], uv, sh);
        else g.quad([-c * s, s, c * s], [-c * s, -s, c * s], [c * s, -s, c * s], [c * s, s, c * s], uv, sh);
      }
      const m = g.mesh(mat({ map: tex(dp.c, textures) }));
      geos.push(m.geometry);
      m.rotation.set(0.5, 0.4 + i, 0.25);
      o.add(m); o.position.set(x, 1.9, z);
      group.add(o);
      dice.push({ o, i });
    }
  }

  return {
    group,
    update(t) {
      for (const o of wheels) o.rotation.y = -t * 0.0011;
      const k = Math.floor(t / 520) % 2; // 電球は 1びょうに 1回だけ 入れかわる（強い 点滅に しない）
      bulbs[0].visible = k === 0; bulbs[1].visible = k === 1;
      if (lampGlow) lampGlow.material.opacity = 0.46 + 0.07 * Math.sin(t / 640);
      if (slotGlow) slotGlow.material.opacity = 0.34 + 0.12 * Math.sin(t / 900);
      for (const { o, i } of dice) { o.rotation.y = t * 0.0006 * (i ? -1 : 1); o.position.y = 1.9 + 0.08 * Math.sin(t / 900 + i * 2); }
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
let strip = null;
function goldStrip() {
  if (strip) return strip;
  const c = makeCanvas(16, 16), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 16);
  g.addColorStop(0, '#fff0b0'); g.addColorStop(0.5, '#e0a840'); g.addColorStop(1, '#8a5a1c');
  x.fillStyle = g; x.fillRect(0, 0, 16, 16);
  return (strip = c);
}
