// 第142回 Q: サブクエストの その場で 遊ぶ 場面を 画面に 出す（world/qv-scenes.js の snap の qs）
//   ・物（o）… なめらかに うごかして、2D・2.5D の どちらにも 出す。だれかの 頭の 上の 物（on）は その 人の 今の 所に
//   ・上の 帯（h）… { t 題, s いつもの 文, l 短い 文, g 目もり 0〜1, c 目もりの 色, n 右の 数, b [目もりの よい 所 はじめ, おわり] }
//   ・その 間だけ 立てる マス（w）・水の ようす（f。client/c14c-view.js）
//   ・とおれない マス（b）・カメラが すこし 向く 所（c）
//   ・音（x）… [番号, 名前]（'tone:高さ:長さ' は 音の 高さ）・ふきだし（p）
import { noteFdPhoto } from './fd-view.js'; // 家族ダンジョンの 終わりの 絵
import { npcSprite } from './field.js';
import { monActor } from './render/mon-fine-cache.js';
import { bossStill } from './render/tennis-boss.js'; // テニスの ボスの 1枚
import { hallBoss } from '../shared/data/famact-dark.js';
import { FD_LIST, clearedOf, twinOf, openStar, fdStars } from '../shared/data/family-dungeon.js';
import { el } from './ui/dom.js';
import { fillLand } from '../shared/land-names.js';
import { noteKing, look15 } from './c15d-view.js'; // 第154回: 歩く 王・走る 風
import { ring16, runLight16, step16Sprite } from './render/c16d-steps.js'; // 第158回: 太鼓の 光の 輪・暗い 沢の 足跡
import { hid16, look16 } from './c16side-view.js'; // 第158回: 溶岩すべり大会
import { flowObjs14c } from './c14c-view.js'; // 第147回 A役: 水路の 水

// .beat … 目もりに 合わせて 押す 遊び（太鼓・まとあて）: 文が 短くても 帯を 細く しない・目もりは 太く
const CSS = `
.qs-hud { position: absolute; left: 50%; top: calc(env(safe-area-inset-top, 0px) + 3.6em); transform: translateX(-50%); z-index: 6; pointer-events: none; padding: 0.35em 0.8em 0.4em; min-width: 11em; max-width: min(92vw, 26em); text-align: center; }
.qs-hud .qt { display: flex; justify-content: space-between; gap: 1em; font-size: 0.85em; color: var(--gold, #ffd86a); }
.qs-hud .qh { color: #ff6a6a; letter-spacing: 0.05em; }
.qs-hud .ql { white-space: pre-line; line-height: 1.35; margin-top: 0.1em; word-break: auto-phrase; }
.qs-hud .qb { position: relative; height: 0.6em; border-radius: 0.3em; background: rgba(255,255,255,0.18); overflow: hidden; margin-top: 0.3em; }
.qs-hud .qb i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 0.3em; transition: width 0.12s linear; }
.qs-hud .qb b { position: absolute; top: 0; bottom: 0; background: rgba(255,255,255,0.28); z-index: 1; box-shadow: inset 2px 0 #fff, inset -2px 0 #fff; }
.qs-pop { position: absolute; z-index: 5; pointer-events: none; transform: translate(-50%, -100%); font-weight: bold; font-size: 1.05em; white-space: nowrap; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000, 0 1px 4px #000; }
.qs-pop.big { font-size: 2em; color: #ffe14a; }
@media (max-width: 640px) { .qs-hud { left: 8px; transform: none; top: calc(env(safe-area-inset-top, 0px) + 4.2em); min-width: 0; width: max-content; max-width: calc(100vw - 7.6em); font-size: 0.92em; } }
@media (min-width: 641px) { .qs-hud.low { top: auto; bottom: calc(env(safe-area-inset-bottom, 0px) + 0.7em); } }
.qs-hud.side { left: 8px; transform: none; min-width: 0; width: max-content; max-width: 15em; font-size: 0.92em; }
.qs-hud.tight { font-size: 0.83em; }
.qs-hud.beat { min-width: min(16em, calc(100vw - 7.6em)); }
.qs-hud.beat .qb { height: 1.1em; }
body.talking .qs-hud, body.talking .qs-pop, body.titling .qs-hud, body.titling .qs-pop { opacity: 0; }
`;
function css() {
  if (document.getElementById('qs-css')) return;
  const st = document.createElement('style');
  st.id = 'qs-css';
  st.textContent = CSS;
  document.head.append(st);
}
const LERP = 11;

// field.js の onSnap から
export function noteQs(f, qs) {
  const v = (f.qs ||= { objs: new Map(), last: 0, id: null });
  if (!qs) {
    if (v.id) clearQs(f);
    return;
  }
  if (v.id !== qs.id) { v.objs.clear(); v.id = qs.id; v.last = 0; v.h = null; v.first = true; }
  const seen = new Set();
  const G = qs.gr, tiles = G ? [...G[3]].map((c, i) => [`g${i}`, `fd_l_sf${c}${(i * 7 + (i / G[2] | 0)) % 3}`, G[0] + (i % G[2]) * 2 + 1, G[1] + (i / G[2] | 0) * 2 + 1, 'down', 0, 1, 0]) : []; // 床の 板（★5。1まい = 2×2マス）
  for (const [id, s, x, y, d, z, k, on, ox = 0, oy = 0] of [...tiles, ...(qs.o || [])]) {
    seen.add(id);
    let o = v.objs.get(id);
    if (!o || Math.hypot(o.x - x, o.y - y) > 4 || o.s !== s && o.on !== on) v.objs.set(id, (o = { id, x, y, z }));
    Object.assign(o, { s, tx: x, ty: y, tz: z, d, k, on, ox, oy });
  }
  for (const id of [...v.objs.keys()]) if (!seen.has(id)) v.objs.delete(id);
  // 番号が 小さく なった … 場面が 作り直された
  const top = qs.x?.length ? qs.x[qs.x.length - 1][0] : 0;
  if (top < v.last) v.last = 0;
  if (v.first) { v.first = false; v.last = Math.max(0, top - 1); }
  for (const [n, name] of qs.x || []) {
    if (n <= v.last) continue;
    v.last = n;
    if (name.startsWith('shake:')) { f.shakeT = Math.max(f.shakeT || 0, Number(name.slice(6)) || 0); continue; } // 地面が ゆれる（第151回）
    if (name.startsWith('ring16:')) { const [, ms, c, l] = name.split(':'); if (!f.game.battle) ring16(f, l.split(';').map((q) => q.split(',').map(Number)), c, Number(ms)); continue; } // 第158回
    if (name.startsWith('run16:')) { const [, a, b, c] = name.split(':'); if (!f.game.battle) runLight16(f, a.split(',').map(Number), b.split(',').map(Number), c); continue; }
    if (name.includes('@')) { const [a, sid] = name.split('@'); if (sid !== f.game.sid) playQs(f.game.audio, a); continue; } // 自分の 音は もう 鳴らした
    playQs(f.game.audio, name);
  }
  v.lines = qs.l || [];
  v.pops = f.game.battle ? [] : [...(qs.p || []), ...(qs.tg ? [qs.tg] : [])];
  v.glow = qs.gl || null;
  v.face = f.game.battle ? 0 : qs.fc || 0;
  v.lt = qs.lt; // その 場面の 時こく（render/c15-light.js）
  v.hide = qs.n ? new Set(qs.n) : null;
  v.block = qs.b ? new Set(qs.b.map(([x, y]) => `${x},${y}`)) : null;
  v.look = qs.c || null;
  v.open = qs.w ? new Set(qs.w.map(([x, y]) => `${x},${y}`)) : null;
  v.flow = qs.f || null;
  if (qs.f?.yu) f.yu16 = qs.f.yu; // 第156回: 湯かげん（場面が おわった あとの 話の 間も、さいごの ぐあいの 絵の まま）
  v.rc = qs.rc || null;
  v.dk = f.game.battle ? null : qs.dk || null; // 暗さ（夜の遊園地。render/fd-dark.js）
  noteFdPhoto(f, qs.ph);
  noteKing(v, qs);
  v.h = f.game.battle ? null : qs.h || null;
  drawHud(f, v);
  if (f.game.battle) for (const e of (v.popEls ||= []).splice(0)) e.remove();
}
function playQs(audio, name) {
  if (!audio) return;
  if (name.startsWith('tone:')) {
    const [, hz, dur] = name.split(':').map(Number);
    if (!audio.tone) return;
    audio.tone(hz, dur || 0.4, { type: 'triangle', vol: 0.2, attack: 0.02 });
    audio.tone(hz * 2, dur || 0.4, { type: 'sine', vol: 0.05, attack: 0.02 });
    return;
  }
  audio.sfx(name);
}
export function clearQs(f) {
  const v = f.qs;
  if (!v) return;
  noteFdPhoto(f, null);
  v.objs.clear();
  v.id = null;
  v.lt = undefined;
  v.face = 0;
  v.glow = null;
  v.lines = [];
  v.hide = null;
  v.block = null;
  v.look = null;
  v.open = null;
  v.flow = null;
  v.rc = null;
  v.dk = null;
  noteKing(v, null);
  v.kept = null;
  v.pops = [];
  v.h = null;
  v.box?.remove();
  v.box = null;
  for (const e of v.popEls || []) e.remove();
  v.popEls = [];
}
function drawHud(f, v) {
  const h = v.h;
  if (!h || (!h.t && !h.l)) { v.box?.remove(); v.box = null; return; }
  css();
  if (!v.box || v.box.isConnected === false) { // つなぎ直した 時は 画面が 作り直されて、前の 箱は もう ない
    v.hp = el('b', { class: 'qh' }); v.t = el('span'); v.n = el('span'); v.l = el('div', { class: 'ql' }); v.fill = el('i'); v.good = el('b'); v.bar = el('div', { class: 'qb' }, v.good, v.fill);
    v.box = el('div', { class: 'win qs-hud' }, el('div', { class: 'qt' }, el('span', {}, v.hp, v.t), v.n), v.l, v.bar);
    document.getElementById('ui').append(v.box);
    v.fitKey = ''; v.spotAt = 0; v.spot = '';
  }
  const set = (e, t0) => { const t = fillLand(t0); if (e.textContent !== t) e.textContent = t; };
  set(v.t, h.t || '');
  set(v.hp, h.hp ? `${'♥'.repeat(h.hp[0])}${'♡'.repeat(Math.max(0, h.hp[1] - h.hp[0]))}　` : ''); // 家族の ハート（家族ダンジョンの ★4から）
  set(v.n, h.n || '');
  set(v.l, h.l || h.s || '');
  v.bar.hidden = h.g === undefined;
  v.box.classList.toggle('low', !!h.low); // 横長の 画面では 下に（奥の 札・主を かくさない。家族ダンジョン）
  v.box.classList.toggle('beat', !!h.b && h.g !== undefined);
  // せまい 画面: 仲間が 3人 いじょうだと HPの らんが 2段に なる。その すぐ 下へ（HP・時計と 重ねない）。
  //   出て いる 間に 仲間や 右の ボタンが 増える ことも あるので、0.5秒ごとに 見なおす（第5部 第1章の 通しで 気づいた）
  const side = !!h.side, small = innerWidth <= 640 || side, now = performance.now();
  if (v.box.classList.toggle('side', side) !== v.side) { v.side = side; v.spotAt = 0; v.fitKey = ''; } // 横長の 画面でも、左の はし（仲間の 札の 下）に（すぐ 前の 人や 札を かくさない。太鼓の 村）
  if (small !== v.small) { if (v.small) { v.box.classList.remove('tight'); v.box.style.maxWidth = v.box.style.minWidth = ''; } v.small = small; v.spot = v.box.style.top = ''; v.spotAt = 0; } // 横向きに した
  // 横長の 画面: 仲間の らんが 札の 上まで のびて いる 時（4人・5人）だけ、その すぐ 下へ
  if (!small && now - v.spotAt > 500) {
    v.spotAt = now;
    const pr = f.game.hud?.party?.getBoundingClientRect(), br = v.box.getBoundingClientRect(); if (!v.spot) v.base = br.top; // ふだんの 高さ
    const top = !h.low && pr?.height && pr.right > br.left && pr.bottom > v.base ? `${Math.round(pr.bottom) + 4}px` : '';
    if (top !== v.spot) v.spot = v.box.style.top = top;
  }
  if (small && now - v.spotAt > 500) {
    v.spotAt = now;
    const pr = f.game.hud?.party?.getBoundingClientRect(), br = f.game.hud?.btns?.getBoundingClientRect(), top = pr?.height ? `${Math.round(pr.bottom) + 4}px` : '';
    const spot = [top, innerWidth, Math.round(br?.left || 0), Math.round(br?.bottom || 0)].join();
    if (spot !== v.spot) { v.spot = spot; v.box.style.top = top; v.fitKey = ''; }
  }
  // せまい 画面: 長い 文が 右上の 地図・時計・ボタンに かかる 時だけ、字を 少し 小さく。それでも かかる 時は、手前で 折り返す
  const key = `${h.t}|${h.n}|${h.l || h.s}`;
  if (small && key !== v.fitKey) {
    v.fitKey = key;
    v.box.classList.remove('tight'); v.box.style.maxWidth = v.box.style.minWidth = '';
    const hud = f.game.hud, side = [hud?.mapBox, hud?.clock?.el, ...(hud?.btns?.children || [])];
    const hits = () => { const a = v.box.getBoundingClientRect(); return side.map((e) => e?.getBoundingClientRect()).filter((r) => r?.width && a.right > r.left && a.bottom > r.top && a.top < r.bottom).map((r) => r.left - a.left - 4); };
    if (hits().length) {
      v.box.classList.add('tight');
      for (let i = 0, w; i < 3 && (w = hits()).length; i++) { v.box.style.minWidth = '0'; v.box.style.maxWidth = `${Math.max(120, Math.floor(Math.min(...w)))}px`; } // 折り返して 下の ボタンに とどいたら もう一度
    }
  }
  if (h.g !== undefined) {
    v.fill.style.width = `${Math.round(Math.max(0, Math.min(1, h.g)) * 100)}%`;
    v.fill.style.background = h.c || '#ffd86a';
    v.good.hidden = !h.b;
    if (h.b) { v.good.style.left = `${h.b[0] * 100}%`; v.good.style.width = `${(h.b[1] - h.b[0]) * 100}%`; }
  }
}
// 遊んで いる 間 かくす マップの 人（field.js の npcVisible）
export const qsHides = (f, id) => !!f.qs?.hide?.has(id);
export const qsOpens = (f, tx, ty) => !!f.qs?.open?.has(`${tx},${ty}`); // その 間だけ 立てる マス（空の 上の 凧）
// その 間 とおれない マス（落ちた つらら。field.js の solidAt・stuckTiles）
export const qsBlocks = (f, tx, ty) => !!f.qs?.block?.has(`${tx},${ty}`);
// カメラ: 自分と 相手の 間を 見る（自分が 画面の はしに 行かない くらい まで。field.js の targetCam・render/field3d.js）
export function qsLook(f) {
  const own = look15(f) || look16(f); if (own) return own; // 第154回
  const c = f.qs?.id && f.qs.look, me = f.me;
  if (!c || !me) return null;
  if (c[2] === 2) return { x: c[0], y: c[1] }; // その 場所を 見る（★5の 案内役）
  const lim = (v, a) => Math.max(-a, Math.min(a, v / 2));
  return { x: c[2] ? me.x + Math.max(-4.4, Math.min(4.4, c[0] - me.x)) : me.x + lim(c[0] - me.x, 2.4), y: me.y + lim(c[1] - me.y, 2.2) };
}
// field.js の update から
export function updateQs(f, dt) {
  const v = f.qs;
  if (!v?.id) return;
  const a = Math.min(1, LERP * dt / 1000);
  for (const o of v.objs.values()) {
    o.x += (o.tx - o.x) * a;
    o.y += (o.ty - o.y) * a;
    o.z += (o.tz - o.z) * a;
  }
}
// だれの 頭の 上か → その 人の 今の 所
function holder(f, o) {
  if (!o.on) return null;
  const p = o.on === f.game.sid ? f.me : f.others.get(o.on);
  return p ? (o.ox || o.oy ? { x: p.x + o.ox, y: p.y + o.oy } : p) : null;
}
const hall = (o) => { if (o.id.startsWith('tboss')) return bossStill(Number(o.id[5])); const [, n, i] = /^boss(\d)(b?)$/.exec(o.id) || [], q = n && hallBoss(Number(n))?.[i ? 1 : 0]; return q ? monActor(`monf:${q[0]}@${q[1]}`) : null; }; // 竜のとりでの 主（★ごと。前の 版の 画面は これまでの 竜）
const spr = (f, o) => (/^t?boss/.test(o.id) && hall(o)) || (o.s.startsWith('step16:') ? step16Sprite(o.s, o.d) : npcSprite(o.s, o.d, Math.floor(f.time / 300 + o.id.length) % 2));
const lay = (o) => o.s.startsWith('c14cx_f_') || o.s.startsWith('c16x_stone') || /^c16sx_r(ide|acer)/.test(o.s) || o.s === 'c14dx_ring' || o.s.startsWith('step16:') || o.s.startsWith('fd_l_') || o.s.startsWith('mys_l_'); // 地面に ねかせる 絵（水路の 水・空の 凧。第147回 A役）
const under = (o) => /^c15bx_(ring|goal)$|^c15cx_(lamp|shade)/.test(o.s); // 第151回: 地面の 大きな 輪
const flat = (o) => lay(o) || o.s.startsWith('mon:qv_f_') || under(o); // 地面の 物（矢印の 板・光の 輪）は かげなし・人の 下
// 光の 線 → 小さな 光の つぶ（0.55マスごと）
function dots(v) {
  const out = [];
  (v.lines || []).forEach(([x1, y1, x2, y2, z1 = 0.5, z2 = z1], i) => {
    const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1, z2 - z1) / 0.4));
    for (let k = 1; k < n; k++) { const t = k / n; out.push({ id: `d${i}_${k}`, s: 'mon:qv_f_dot', d: 'down', x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, z: z1 + (z2 - z1) * t, k: 0.4 }); }
  });
  return out;
}
// 家族ダンジョンの 地図の かざり（map.fdProps。いつも ある 物）
//   広間（map.fdLive）: 扉の 絵（名前・★・「？」）と、★の 数だけ いる 豆たちは、見る 人の 記録で かわる
function fdProps(f) {
  const l = f.map?.fdProps || [];
  if (!f.map?.fdLive) return l;
  const me = f.game.me, n = fdStars(me), out = [];
  for (const q of l) {
    if (q.need) { if (n >= q.need) out.push({ ...q, z: Math.max(0, Math.sin(performance.now() / 260 + q.hop * 20)) * q.hop, d: Math.floor(performance.now() / 2600 + q.need) % 2 ? 'right' : 'down' }); continue; }
    if (q.door === undefined) { out.push(q); continue; }
    const i = q.door, d = FD_LIST[i], on = d?.ready && openStar([me], d);
    out.push({ ...q, s: on ? `fd_d_${i}_o_${Math.max(clearedOf(me, d), twinOf(d) ? clearedOf(me, twinOf(d)) : 0)}_${d.door || d.name}` : `fd_d_${i}_q` });
  }
  return out;
}
// 2D: [{ y, draw }] を たす
export function drawQs2D(f, objs, camX, camY) {
  const v = f.qs;
  if (!v?.id && !f.map?.fdProps) return;
  for (const o of [...fdProps(f), ...(v?.id ? [...flowObjs14c(f), ...v.objs.values(), ...dots(v)] : [])]) {
    const p = holder(f, o) || o;
    if (!f.inSight(p.x, p.y, 7) || hid16(f, o.id)) continue;
    if (o.s === 'mon:qv_f_dot') { objs.push({ y: p.y + 0.4, draw: () => { f.ctx.fillStyle = '#fff0a8'; f.ctx.fillRect(Math.round(p.x * 16 - camX) - 1, Math.round((p.y - o.z) * 16 - camY) - 1, 2, 2); } }); continue; }
    if (lay(o)) { const c = spr(f, o), w = c.width / (c.res || 1), h = c.height / (c.res || 1); objs.push({ y: p.y - 40, draw: () => f.ctx.drawImage(c, Math.round(p.x * 16 - camX - w / 2), Math.round(p.y * 16 - camY - h / 2), w, h) }); continue; } // まん中が (x, y)。人・石の 下
    objs.push({ y: under(o) ? p.y - 4 : flat(o) ? p.y - 0.6 : p.y + (o.on ? 0.02 : 0), draw: () => { const k = o.k && o.k !== 1 && (o.s.includes('fd_') || o.s.startsWith('mys_')) ? o.k : 0, X = p.x * 16 - camX, Y = p.y * 16 - camY; if (k) { f.ctx.save(); f.ctx.translate(X, Y); f.ctx.scale(k, k); f.ctx.translate(-X, -Y); } f.drawAt(spr(f, o), p.x, p.y - (o.z || 0) * (o.s === 'c14bx_fire' && !o.on ? 0.4 : 1) / (k || 1), camX, camY, !flat(o) && !o.on && o.z < 0.2 && o.s !== 'c16sx_arch'); if (k) f.ctx.restore(); } });
  }
}
// 2.5D: たてて かく 物
export function addQs3D(f, out) {
  const v = f.qs;
  if (!v?.id && !f.map?.fdProps) return;
  for (const o of [...fdProps(f), ...(v?.id ? [...flowObjs14c(f), ...v.objs.values(), ...dots(v)] : [])]) {
    const p = holder(f, o) || o;
    if (!f.inSight(p.x, p.y, 7) || hid16(f, o.id)) continue;
    if (lay(o)) { out.push({ key: `qs:${o.id}`, canvas: spr(f, o), x: p.x, y: p.y, lay: true, lift: o.z || 0, shadow: false }); continue; }
    out.push({ key: `qs:${o.id}`, canvas: spr(f, o), x: p.x, y: p.y + (o.on ? 0.03 : 0), anchor: 2, ...(o.z ? { lift: o.z } : {}), ...(o.k !== 1 ? { scale: o.k } : {}), ...(flat(o) || o.on || o.s === 'c15bx_puddle' ? { shadow: false } : {}) });
  }
}
// 夜に 絵ごと 光る かざり（fdProps の lit。わいわいの門）
//   2.5D: 夜の 色の 紙から、絵の 形と まわりの 丸を ぬく（絵は 昼の 明るさの まま 見える。前の 人も じゃま しない）／2D: 絵を うすく 足す
export function drawLit3D(f, ctx, P, na) {
  for (const o of f.map.fdProps || []) {
    if (!o.lit || !f.inSight(o.x, o.y, 7)) continue;
    const c = spr(f, o), r = c.res || 1, p = P(o.x, o.y, 0), u = p.k / 16 * (o.k || 1), w = c.width / r * u, h = c.height / r * u, y = p.y - h + 2 * u, cy = y + h * 0.55, R = Math.max(w, h) * 0.8;
    const g = ctx.createRadialGradient(p.x, cy, R * 0.3, p.x, cy, R);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.4)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(p.x - R, cy - R, R * 2, R * 2);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(c, p.x - w / 2, y, w, h);
    ctx.globalCompositeOperation = 'source-over';
    const q = ctx.createRadialGradient(p.x, cy, R * 0.2, p.x, cy, R);
    q.addColorStop(0, `rgba(255, 226, 140, ${na * 0.24})`); q.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = q; ctx.fillRect(p.x - R, cy - R, R * 2, R * 2);
    ctx.restore();
  }
}
export function drawLit2D(f, camX, camY, na) {
  const ctx = f.ctx;
  for (const o of f.map.fdProps || []) {
    if (!o.lit || !f.inSight(o.x, o.y, 7)) continue;
    const c = spr(f, o), r = c.res || 1, k = o.k || 1, X = o.x * 16 - camX, Y = o.y * 16 - camY, h = c.height / r * k, cy = Y - h * 0.45, R = Math.max(c.width / r * k, h) * 0.85, g = ctx.createRadialGradient(X, cy, R * 0.25, X, cy, R);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    g.addColorStop(0, `rgba(255, 205, 110, ${na * 0.2})`); g.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = g; ctx.fillRect(X - R, cy - R, R * 2, R * 2);
    ctx.globalAlpha = na * 0.7; ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y);
    f.drawAt(c, o.x, o.y, camX, camY, false);
    ctx.restore();
  }
}
// ふきだし（画面の 上の 所に 文字）
// 札・ボタン・仲間の らんに かかる 時は、その すぐ 下へ（横持ちで、札の 字と 重なって いた）。y … 文字の 下の はし
export function popY(sides, x, y, w, h) {
  for (const r of sides || []) if (x + w > r.left && x - w < r.right && y > r.top && y - h < r.bottom) y = r.bottom + h + 2;
  return y;
}
export function drawQsPops(f, toScreen) {
  const v = f.qs;
  if (!v?.id && !v?.popEls?.length) return;
  const els = (v.popEls ||= []);
  const list = v.pops || [];
  while (els.length > list.length) els.pop().remove();
  if (list.length && !(performance.now() - v.sideAt < 300)) { // 0.3びょうごとに 見なおす
    v.sideAt = performance.now(); const hud = f.game.hud;
    v.sides = [...(hud?.btns?.children || []), hud?.party, v.box].map((e) => e?.getBoundingClientRect()).filter((r) => r?.height).sort((a, b) => a.top - b.top);
  }
  list.forEach(([x, y, raw], i) => {
    const text = fillLand(raw);
    if (!els[i] || els[i].isConnected === false) { css(); els[i] = el('div', { class: 'qs-pop' }); document.getElementById('ui').append(els[i]); }
    const e = els[i];
    if (e.textContent !== text) { e.textContent = text; e.classList.toggle('big', text === '？'); }
    const p = toScreen(x, y);
    e.hidden = !p;
    if (p) { e.style.left = `${Math.round(p.x)}px`; e.style.top = `${Math.round(popY(v.sides, p.x, p.y, e.offsetWidth / 2, e.offsetHeight))}px`; }
  });
}
