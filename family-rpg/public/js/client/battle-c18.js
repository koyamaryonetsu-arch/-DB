// 第6部 第1章「帰らずの嵐」の ボスの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c18.js・battle-c18a.js）※ ネタバレ注意
// ・技の 絵は render/skfx-m16.js。ここは「今 どこに いるか・次に 何が 来るか」の 絵と 命令だけ
// ・船呑み: 床の 三つの 輪（遠い・近い・口の前）に、仲間の 姿が 立つ。息の 時は 口へ 流れる 風。次の 番に 飲まれる 人の 頭の 上に しるし
// ・★ 色だけで 見分けさせない: 輪に 字・人の まどにも 字（「近い」「口の前」「飲まれる！」）
// ・目に 安全に: 流れる 線は ゆっくり（点めつ しない）
// ・ようすの 絵（c18a_funanomi~inhale など）は battle-mon-state.js
import { BRACE } from '../shared/data/abilities-c18a.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m16-props.js';
import { TRAP_LABEL, NO_REACH_TRAPS } from './battle-earth.js';
import { warmArt } from './render/skfx-m10.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';
import { personArt, personFine } from './battle-mon-state.js';

export const C18_BRACE = 'c18brace';
const SEND = { [C18_BRACE]: BRACE };
export const C18_CMDS = new Set(Object.keys(SEND)); 
// 次の 番に 飲まれる 時だけ、カーソルを はじめから ここに（ふだんは、近くに のこるかを 自分で えらぶ。battle.js の cmdAt）
export const c18Urgent = (scene, a) => { const g = a && bodyOf(scene); return !!g && risk18(g, a.id); };
export const C18_POSES = { ikari: ['drop', 'lift', 'down'], nomi: ['inhale', 'hold', 'spit', 'down'] };
const MOUTH = 'c18nomi';
TRAP_LABEL[MOUTH] = '口の中';
NO_REACH_TRAPS.add(MOUTH);
export const PLACE18 = ['遠い', '近い', '口の前', '口の中'];
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c18Kind && e.alive) || null;
const posOf = (c, id) => c.pos18?.[id] ?? 0;
export const risk18 = (c, id) => !!c.air18 && (c.risk18 || []).includes(id);
const NOW = ['#3a2a08', '#ffe9a0'], WIND = ['#1c3044', '#e4f2f8'], IRON = ['#2c2a30', '#ece4d8'], BAD = ['#6c1c14', '#ffe8dc'];
const item = (text, value, tag) => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual' });
const STEP = ['', '一歩', '二歩'];

const KIT = {
  // 錨鳴らし: いかりが 今 どこに あるか（立っている・下りている・上がっている）
  ikari: {
    mark: (c) => (c.open18 ? { text: '胸元が空いた：今だ！', col: NOW, art: 'bigstar' } : c.mode18 === 'down' ? { text: '守りがかたい：立て直そう', col: IRON, art: 'm16ikari' } : { text: `いかりを下ろすまで、あと${c.left18}回`, col: IRON }),
    state: (c) => c.mode18,
    items: (c) => ({ items: [], info: c.open18 ? 'いかりを引き上げている。胸元が、がら空きだ！大きな技を使うなら、今。体力が少ない人は、防御だ。' : c.mode18 === 'down' ? '守りが、とてもかたい。今は、回復と強める技だ。次に引き上げる時を、待とう。' : '' }),
    say: (ev, warn, good) => {
      if (ev.c18iLift) return good('胸元が空いた！今だ！');
      if (ev.c18iDrop) return warn('いかりが、下りた', 'smash');
      return false;
    },
    down: 'いかりが、手からはなれた',
  },
  // 船呑み: 三つの 輪と 仲間
  nomi: {
    mark: (c) => (c.rest18 ? { text: 'せきこんでいる：今だ！', col: NOW, art: 'bigstar' } : c.air18 ? { text: `次の番、${STEP[c.step18]}引かれる！`, col: BAD } : { text: `引き寄せまで、あと${c.left18 + 1}回`, col: WIND }),
    state: (c, me) => `${c.rest18 ? 'rest' : c.air18 ? 'air' : ''}${posOf(c, me)}${risk18(c, me) ? '!' : ''}${(c.eat18 || []).length ? 'e' : ''}`,
    items: (c, me) => {
      const p = posOf(c, me), can = p === 1 || p === 2, it = can ? [item('ふんばる', C18_BRACE, `「${PLACE18[p - 1]}」へもどる`)] : [];
      if (p === 3) return { items: [], info: '' };
      if (risk18(c, me)) return { items: can ? it : [], info: can ? `このままだと、飲まれる！「ふんばる」で、一歩もどろう。` : 'このままだと、飲まれる！防御だ！' };
      if (c.rest18) return { items: it, info: 'せきこんでいる。今のうちに、思い切り攻撃しよう！' };
      if ((c.eat18 || []).length) return { items: it, info: '仲間が、飲まれている！強い一撃で、吐き出させよう。' };
      return { items: it, info: p === 2 ? '口の前。攻撃が一番効く。受ける傷も、一番深い。' : p === 1 ? '「近い」。攻撃が、よく効く。受ける傷も、少し深い。' : '「遠い」。受ける傷は浅い。攻撃は、効きにくい。' };
    },
    say: (ev, warn, good) => {
      if (ev.c18nOut) return good(ev.c18nOut.self ? '口の中から、もどった！' : 'せきこんだ！今だ！');
      if (ev.c18nBreath) return ev.c18nBreath.eat.length ? warn(`${ev.c18nBreath.eat.length}人が、飲まれた！`, 'dark') : warn('口の方へ、引かれた！', 'wind');
      if (ev.c18nAir) return warn(ev.c18nAir.ids.length ? '口の前の人は、もどれ！' : '息を、吸い始めた！', 'wind');
      if (ev.c18nDeep) return warn('次の息は、二歩だ！');
      return false;
    },
    down: '雲の中へ、もぐって行く',
  },
};
// いまの 札。ない 時 null
export function c18Mark(c) {
  if (!c?.alive || !c.c18Kind || c.down18) return null;
  return KIT[c.c18Kind].mark(c);
}

// ───────────── 人の まどの しるし（サーバーの ようすが かわった 時だけ）─────────────
// 札は まどの いちばん 下の 段（.sts。状態の 印の 行の 先頭）に ならべる: HP・MP・名前・職業・Lv・矢印・ゲージの どれにも かさならない
//   c18-row … この 戦いの 間は、札が ない 人の まども 段を あけて おく（札が 出入り しても、まどの 高さ・絵・命令が 動かない）
//   c18-in（口の中）… 上に はみ出す 地割れの 札（battle-earth.js）の 代わりに、おなじ 段に 出す
const CSS = `.b-status .b-mem.c18-row .sts { display: block; min-height: 18px; }
.b-mem.c18-tag .sts::before { display: inline-block; margin-right: 5px; padding: 0 6px; border-radius: 7px; font-size: 11px; font-weight: 700; line-height: 16px; color: #fff; white-space: nowrap; }
.b-mem.c18-row.n1-trap::after { display: none; }
.b-mem.c18-p1 .sts::before { content: '近い'; background: #34607c; }
.b-mem.c18-p2 { box-shadow: 0 0 0 2px #e0a048 inset; }
.b-mem.c18-p2 .sts::before { content: '口の前'; background: #96560c; }
.b-mem.c18-in .sts::before { content: '口の中'; background: #3a2230; outline: 1px solid #d8a060; }
.b-mem.c18-risk { box-shadow: 0 0 0 2px #e8604c inset, 0 0 10px rgba(232, 96, 76, 0.55); }
.b-mem.c18-risk .sts::before { content: '飲まれる！'; background: #a82c1c; }
@media (orientation: landscape) and (max-height: 500px) { .b-status .b-mem.c18-row .sts { min-height: 14px; } .b-mem.c18-tag .sts::before { line-height: 13px; } }`;
let css = false;
function boxes(scene, c) {
  if (c.c18Kind !== 'nomi') return;
  const on = c.alive && !c.down18, key = on ? `${JSON.stringify(c.pos18)}|${c.air18}|${(c.risk18 || []).join()}` : '';
  const first = scene.statusBoxes?.values?.().next().value?.box; // まどを 作り直した 時（人の 出入り）も つけ直す
  if ((scene.c18Boxes ?? '') === key && scene.c18BoxN === scene.statusBoxes?.size && scene.c18Box0 === first || typeof document === 'undefined') return;
  scene.c18Boxes = key; scene.c18BoxN = scene.statusBoxes?.size; scene.c18Box0 = first;
  if (!css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const [k, s] of scene.statusBoxes || []) {
    const p = on ? posOf(c, k) : 0, r = on && risk18(c, k);
    const now = { 'c18-row': on, 'c18-tag': p > 0 || r, 'c18-risk': r, 'c18-in': !r && p === 3, 'c18-p2': !r && p === 2, 'c18-p1': !r && p === 1 };
    for (const m in now) s.box?.classList?.toggle(m, now[m]);
  }
}

// ───────────── 床の 三つの 輪（船呑み）─────────────
const ROW = [1, 0.52, 0.08]; // 遠い・近い・口の前 の、輪の 中心から 手前への 深さ
const RING = ['#a8c8d8', '#e0c078', '#e88060'], FACE = new Map();
function faceOf(a) {
  const key = `${a.id}|${a.job}|${a.mon || ''}|${JSON.stringify(a.eq || 0)}`, had = FACE.get(a.id);
  if (had?.key === key && had.fine) return had.c;
  const fine = personFine(a), c = personArt(a, 0);
  FACE.set(a.id, { key, fine, c });
  if (FACE.size > 16) FACE.delete(FACE.keys().next().value);
  return c;
}
function label(x, text, px, py, a, col, size = 9) {
  x.save();
  x.globalAlpha = a; x.font = `800 ${size}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 3; x.strokeStyle = 'rgba(12, 20, 32, 0.85)'; x.strokeText(text, px, py);
  x.fillStyle = col; x.fillText(text, px, py);
  x.restore();
}
function floor(scene, x, c, cx, py, w, h, base) {
  const list = (scene.allies?.() || []).filter((a) => a.kind !== 'guest' && c.pos18 && a.id in c.pos18), t = scene.time ?? 0;
  if (!list.length || c.down18) return;
  const up = portrait(), D = up ? Math.min(60, h * 0.5) : Math.min(50, h * 0.42), Y0 = py + h - D + (up ? -3 : 12), R = up ? 94 : 100; // たては、下の「星の子の光」に かくれない 所まで
  const rowY = (p) => Y0 + D * ROW[p], rowR = (p) => R * [1, 0.76, 0.5][p];
  x.save();
  // 輪（手前の 半分だけ。口の前が いちばん 小さい）
  for (let p = 0; p < 3; p++) {
    x.globalAlpha = base * (p === 2 && c.air18 ? 0.95 : 0.7);
    x.strokeStyle = RING[p]; x.lineWidth = p === 2 ? 2.4 : 1.6;
    x.setLineDash(p === 2 ? [] : p === 1 ? [10, 4] : [3, 5]);
    x.beginPath(); x.ellipse(cx, Y0 - 4, rowR(p), D * ROW[p] + 9, 0, 0.06, Math.PI - 0.06); x.stroke();
  }
  x.setLineDash([]);
  for (let p = 0; p < 3; p++) label(x, PLACE18[p], Math.max(21, cx - R - 13), rowY(p) - 5, base * 0.95, RING[p]);
  // 吸う 風: 手前から 口へ（吸い始めたら 太く・速く。ふだんは うすく）
  const n = c.air18 ? 14 : 5, len = c.air18 ? 1100 : 2600;
  for (let i = 0; i < n; i++) {
    const u = (t / len + i * 0.618) % 1, k = u * u, x0 = cx + (((i * 0.382) % 1) - 0.5) * R * 2.3, y0 = Y0 + D + 12, tx = cx, ty = Y0 - h * 0.2;
    const at = (q) => [x0 + (tx - x0) * q * q, y0 + (ty - y0) * q];
    const [ax, ay] = at(k), [bx, by] = at(Math.min(1, k + (c.air18 ? 0.16 : 0.09)));
    x.globalAlpha = base * Math.sin(u * Math.PI) * (c.air18 ? 0.75 : 0.35);
    x.strokeStyle = '#e8f6fc'; x.lineWidth = c.air18 ? 2 : 1.2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
  }
  // 仲間（横の ならびは 同じ まま、たての 深さだけ 動く）
  const at = (scene.c18At = scene.c18At || new Map()), gap = Math.min(up ? 40 : 46, (R * 1.62) / Math.max(1, list.length - 1 || 1));
  const eaten = [];
  const draw = list.map((a, i) => {
    const p = posOf(c, a.id), was = at.get(a.id);
    if (!was) at.set(a.id, { p, from: p, t0: -1e4 });
    else if (was.p !== p) at.set(a.id, { p, from: was.p, t0: t });
    const s = at.get(a.id), u = Math.max(0, Math.min(1, (t - s.t0 - 260) / 420)), e = 1 - (1 - u) ** 3, yy = (q) => (q > 2 ? Y0 - h * 0.18 : rowY(q)), sc = (q) => [1, 0.86, 0.74, 0.3][q];
    const wide = (q) => [1, 0.86, 0.68, 0][q], X = i - (list.length - 1) / 2;
    return { a, p, y: yy(s.from) + (yy(p) - yy(s.from)) * e, k: sc(s.from) + (sc(p) - sc(s.from)) * e, x: cx + X * gap * (wide(s.from) + (wide(p) - wide(s.from)) * e), done: p === 3 && u >= 1 };
  }).sort((q, r) => q.y - r.y);
  for (const d of draw) {
    if (d.done) { eaten.push(d.a); continue; }
    const img = faceOf(d.a), H = (up ? 34 : 30) * d.k * (d.a.mon ? 0.9 : 1), W = (img.width / img.height) * H, lean = c.air18 && d.p < 3 ? Math.sin(t / 130 + d.x) * 0.6 : 0;
    x.globalAlpha = base * 0.3; x.fillStyle = '#081018';
    x.beginPath(); x.ellipse(d.x, d.y, W * 0.4, 3, 0, 0, 7); x.fill();
    x.globalAlpha = base * (d.a.alive ? 1 : 0.35);
    x.imageSmoothingEnabled = true;
    x.drawImage(img, d.x - W / 2 + lean, d.y - H, W, H);
    if (d.a.id === (scene.myActor?.id ?? scene.myActor)) { x.globalAlpha = base; x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(d.x - 4, d.y + 5); x.lineTo(d.x + 4, d.y + 5); x.lineTo(d.x, d.y + 1); x.fill(); }
    if (risk18(c, d.a.id)) label(x, '！', d.x, d.y - H - 6 - Math.abs(Math.sin(t / 420)) * 2, base, '#ff9a80', 15);
  }
  // 口の 中の 人（のどの ゲージ: 満ちると 吐き出す）
  if (eaten.length) {
    const gw = 84, gx = cx - gw / 2, gy = py + h * 0.5;
    eaten.forEach((a, i) => { const img = faceOf(a), H = 22, W = (img.width / img.height) * H; x.globalAlpha = base * 0.85; x.drawImage(img, cx + (i - (eaten.length - 1) / 2) * 20 - W / 2, gy - H - 4 + Math.sin(t / 300 + i) * 1.5, W, H); });
    x.globalAlpha = base * 0.85; x.fillStyle = '#101820'; x.fillRect(gx - 1.5, gy - 1.5, gw + 3, 8);
    x.globalAlpha = base; x.fillStyle = '#ffd070'; x.fillRect(gx, gy, gw * Math.max(0, Math.min(1, c.gut18 || 0)), 5);
    label(x, '吐き出させる', cx, gy + 13, base, '#ffe9b8', 9);
  }
  x.restore();
}

// 絵の 上の はしに 出る 物の すぐ 下の、札の まん中の 高さ（絵の 中の ドット。ない 時は 0）:
//   よこ・PC … 「星の子の光」の 帯（.c9a-hud）　たて … 「選ぶまで、待っているよ」（.b-hold。出たり 消えたり するので、一度 見えたら 同じ 高さの まま）
function underTop(scene) {
  const t = scene.time ?? 0, cv = scene.canvas, had = scene.c18Top;
  if (!cv?.getBoundingClientRect || !scene.stage) return 0;
  if (had && Math.abs(t - had.t) < 250) return had.y; // はかるのは 0.25秒に 1回
  const v = cv.getBoundingClientRect(), k = v.height / 144, same = had && had.h === v.height;
  let y = same ? had.y : 0;
  for (const e of [scene.c9hud?.el, scene.holdEl]) {
    const r = e?.getBoundingClientRect?.();
    if (k > 0 && r?.height > 0 && r.bottom < v.top + v.height / 2) y = Math.max(y, (r.bottom - v.top) / k + 7);
  }
  scene.c18Top = { t, h: v.height, y };
  return y;
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c18Draw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c18Kind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    boxes(scene, c);
    refresh18(scene, c);
    // 先に 絵を たのむ（技の とちゅうで 止まらない・姿が おくれない ように）
    if (!scene.c18Warm && now > 1) { scene.c18Warm = 1; warmArt(c.species, [0]); }
    if (now > 3 && !scene.c18Pose) { scene.c18Pose = 1; for (const k of C18_POSES[c.c18Kind]) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); }
    if (c.c18Kind === 'nomi') floor(scene, x, c, cx, py, w, h, base);
  }
  const k = c18Mark(c);
  if (!k) return;
  const top = Math.max(18, py + 2);
  if (k.art) { x.save(); x.globalAlpha = base; for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.4, top + 8 + Math.sin(now * 2 + s) * 2, 28, { a: base, sx: s, ...(k.art === 'bigstar' ? { c: '#ffe04a', sx: 1 } : {}) }); x.restore(); }
  const said = (scene.time ?? 0) - (scene.c18Said ?? -1e9); // 船呑み: 大きな 知らせが 出て いる 間は、札を 重ねない
  if (!(c.c18Kind === 'nomi' && said < 1500)) scene.c14Tag = { m: x.getTransform?.(), x: cx, y: c.c18Kind === 'nomi' ? Math.max(12, py + 4, underTop(scene)) : portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、えらべる 命令が かわったら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh18(scene, c) {
  const now = KIT[c.c18Kind].state(c, scene.myActor?.id ?? scene.myActor), was = scene.c18Now;
  scene.c18Now = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
export function c18CmdItems(scene, a) {
  const g = a && bodyOf(scene);
  return g && !g.down18 ? KIT[g.c18Kind].items(g, a.id, scene) : { items: [], info: '' };
}
export function c18CmdPick(scene, a, value) {
  if (!C18_CMDS.has(value)) return false;
  scene.send({ type: 'ability', id: SEND[value] });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
// 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）。16字まで
export function c18Present(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.c18Said = scene.time ?? 0; scene.banner(t, 'danger'); return true; };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.c18Said = scene.time ?? 0; scene.banner(t, 'combo'); return true; };
  if (ev.c18Down) { good(KIT[ev.c18Down.kind].down); return; }
  for (const K of Object.values(KIT)) if (K.say(ev, warn, good, scene)) return;
}
