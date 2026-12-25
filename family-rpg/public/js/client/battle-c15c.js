// 第5部 第1章 第3幕「ドンドコ村」の からくりおり・船長と 大だる船の がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c15c.js）
// ・技の 絵は ぜんぶ render/skfx-m10.js。ここは「今 どう すれば よいか」の しるしだけ
// ・おり: 中の 人の まどに おりの さく（.c15c-in）・札「あと○回！○○を助けろ」。命令「中からたたく」「歌う」（中の 人の いちばん 上）
// ・船長: たるが 来て いる 人の まどに しるし（.c15c-taru）・のこりの たるの 数。命令「打ち返す」「受け流す」（中みは「攻撃」と「防御」）
// ・チクタク: 音が して いる 間と、終わりに、画面の 右の はしから 顔を 出す（絵 c15c_tick は 右の はしで 体が 切れる）
// ・ようすの 絵（c15c_cage~open など）は battle-mon-state.js。船長の 札・知らせの 文は shared/data/c15c-crew.js の CREW_BATTLE
import { KNOCK, SING } from '../shared/data/abilities-c15c.js';
import { CREW_BATTLE as CB } from '../shared/data/c15c-crew.js';
import { P } from './render/skfx-k1-kit.js';
import { ART, warmArt } from './render/skfx-m10.js';
import { F } from './render/mon-fine.js';

export const C15C_KNOCK = 'c15cknock', C15C_SING = 'c15csing', C15C_HIT = 'c15chit', C15C_PARRY = 'c15cparry';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c15cKind15 && e.alive) || null;
const nameIn = (scene, id) => scene?.c?.get?.(id)?.name || '';
const short = (n, k = 7) => (n && n.length <= k ? n : '仲間');

// いまの 札（{ text, col, art, n, spin }。ない 時 null）
export function c15cMark(c, nameOf = () => '') {
  if (!c?.alive || !c.c15cKind15 || c.down15c) return null;
  const NOW = ['#3a2a08', '#ffe9a0'], BAD = ['#6a2408', '#ffe8b8'];
  if (c.c15cKind15 === 'cage') {
    if (c.open15c) return { text: `ねらわれた：${short(nameOf(c.who15c))}`, col: BAD, art: 'bang', n: 1 };
    if (c.full15c) return { text: `あと${Math.max(1, c.left15c)}回！${short(nameOf(c.full15c), 6)}を助けろ`, col: ['#0e2238', '#d8f0ff'], art: null, n: 0 };
    if (c.rest15c) return { text: 'ばねが飛び出た：今だ！', col: NOW, art: 'bigstar', n: 4, spin: 1 };
    return null;
  }
  if (c.rest15c) return { text: CB.tag.tied, col: NOW, art: 'bigstar', n: 4, spin: 1 };
  if (c.barrel15c?.length) return { text: CB.tag.barrel, col: BAD, art: null, n: c.barrel15c.length };
  if (c.tick15c) return { text: CB.tag.tick, col: ['#24380e', '#ecffc8'], art: null, n: 0 };
  return null;
}

// 中の 人・たるが 来て いる 人の まど（サーバーの ようすが かわった 時だけ）
const CSS = `.b-mem.c15c-in { background: repeating-linear-gradient(90deg, rgba(200, 212, 236, 0.34) 0 3px, rgba(30, 26, 56, 0.94) 3px 24px) !important; box-shadow: 0 0 0 2px #ffd048 inset, 0 0 12px rgba(255, 208, 72, 0.7); }
.b-mem.c15c-taru { background: linear-gradient(90deg, rgba(0, 0, 0, 0) 2px, #8a94b0 2px 4px, rgba(0, 0, 0, 0) 4px calc(100% - 4px), #8a94b0 calc(100% - 4px) calc(100% - 2px), rgba(0, 0, 0, 0) calc(100% - 2px)), repeating-linear-gradient(90deg, rgba(118, 66, 26, 0.92) 0 15px, rgba(72, 38, 14, 0.95) 15px 16px) !important; box-shadow: 0 0 0 2px #ff9a4a inset, 0 0 12px rgba(255, 154, 74, 0.7); }`;
let css = false;
function boxes(scene, inId, taru) {
  const key = `${inId}|${taru.join()}`;
  if ((scene.c15cBoxes ?? '|') === key || typeof document === 'undefined') return;
  scene.c15cBoxes = key;
  if (!css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const [k, s] of scene.statusBoxes || []) { s.box?.classList?.toggle('c15c-in', k === inId); s.box?.classList?.toggle('c15c-taru', taru.includes(k)); }
}

// 画面の 右の はし（いまの 座標で）
const rightEdge = (x) => { const m = x.getTransform?.(); return m?.a ? (x.canvas.width - m.e) / m.a : 0; };
const ease = (v) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3;
function croc(scene, x, py, h, base) {
  const now = scene.time ?? 0, on = scene.c15cCroc, u = on ? ease((now - on.at) / 700) : 0;
  if (!on || !(u > 0)) return;
  const R = rightEdge(x), size = Math.min(h * 0.86, 150), w = size * (90 / 90), k = Math.floor(now / 420) % 4 === 3 ? F.hit : 0;
  if (!(R > 0)) return;
  ART(x, {}, 'c15c_tick', 'm10wani', R + w * (1 - u) - w / 2 + 1, py + h - size * 0.46 + Math.sin(now / 260) * 1.5, size, { a: base, f: k });
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c15cDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c15cKind15) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    boxes(scene, c.alive ? c.full15c || '' : '', c.alive ? c.barrel15c || [] : []);
    refresh15c(scene, c);
    if (c.c15cKind15 === 'captain' && !scene.c15cWarm && now > 1) { scene.c15cWarm = true; warmArt('c15c_tick', [0, F.hit]); }
    const want = c.c15cKind15 === 'captain' && (c.tick15c || c.down15c);
    if (!want) scene.c15cCroc = null;
    else if (!scene.c15cCroc) scene.c15cCroc = { at: scene.time ?? 0 };
    croc(scene, x, py, h, c.alive ? base : 1);
  }
  const k = c15cMark(c, (id) => nameIn(scene, id));
  if (!k) return;
  const top = Math.max(16, py - 4);
  x.save();
  x.globalAlpha = base;
  if (k.spin && k.art) for (let i = 0; i < k.n; i++) { const b = i / k.n * Math.PI * 2 + now * 3; P(x, k.art, cx + Math.cos(b) * w * 0.26, top + 6 + Math.sin(b) * 5, 14, { a: base, c: i % 2 ? '#ffffff' : '#ffe04a', r: now * 3 }); }
  else if (k.art) P(x, k.art, cx + w * 0.38, top + 4 + Math.sin(now * 5) * 2, 26, { a: base, c: '#ffd84a' });
  else for (let i = 0; i < k.n; i++) P(x, 'm10taru', cx + (i - (k.n - 1) / 2) * 24, py + h - 8 - Math.abs(Math.sin(now * 5 + i)) * 4, 24, { a: base, r: -now * 5 });
  if (c.tick15c) for (let i = 0; i < 3; i++) { const v = (now * 0.8 + i / 3) % 1; P(x, 'm10onpu', cx + w * 0.3 + v * 26, top + 26 - v * 26, 13, { a: base * Math.sin(v * Math.PI), c: '#ffd84a' }); }
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、おりに 入った・たるが 来た（おわった）ら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh15c(scene, c) {
  const me = scene.myActor?.id ?? scene.myActor, now = c.full15c ? (c.full15c === me ? 'in' : 'out') : (c.barrel15c || []).includes(me) ? 'taru' : '', was = scene.c15cNow;
  scene.c15cNow = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
const item = (text, value, tag = '') => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual' });
export function c15cCmdItems(scene, a) {
  const g = a && bodyOf(scene);
  if (!g) return { items: [], info: '' };
  if (g.c15cKind15 === 'cage') {
    const n = Math.max(1, g.left15c || 1);
    if (g.full15c === a.id) return { items: [item('中からたたく', C15C_KNOCK, '2回分'), item('歌う', C15C_SING, '全員回復')], info: `あなたは、おりの中！「中からたたく」で、出られるぞ。（あと${n}回分）` };
    if (g.full15c) return { items: [], info: `${nameIn(scene, g.full15c) || '仲間'}が、おりの中！みんなで攻撃して、助けよう。（あと${n}回）` };
    if (g.open15c) return { items: [], info: g.who15c === a.id ? 'あなたが、ねらわれている！でも、とびらが開いた今が、チャンスだ！' : 'とびらが開いて、ばねが丸見えだ！今のうちに、攻撃しよう！' };
  } else {
    if ((g.barrel15c || []).includes(a.id)) return { items: [item('打ち返す', C15C_HIT, '攻撃'), item('受け流す', C15C_PARRY, '防御')], info: 'たるが転がってくる！「打ち返す」か「受け流す」！（ほかの攻撃や呪文でも、打ち返せる）' };
    if (g.barrel15c?.length) return { items: [], info: 'あなたのたるは、もう来ない。今のうちに、回復や攻撃をしよう。' };
    if (g.tick15c) return { items: [], info: `${CB.short}は、大あわて！次は、何かまちがえるぞ。` };
  }
  return { items: [], info: g.rest15c ? 'すきだらけだ！今のうちに、思い切り攻撃しよう！' : '' };
}
export function c15cCmdPick(scene, a, value) {
  if (value === C15C_KNOCK || value === C15C_SING) { scene.send({ type: 'ability', id: value === C15C_KNOCK ? KNOCK : SING }); return true; }
  if (value === C15C_PARRY) { scene.send({ type: 'defend' }); return true; }
  if (value === C15C_HIT) { const g = bodyOf(scene); scene.send(g ? { type: 'attack', target: g.id } : { type: 'defend' }); return true; }
  return false;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c15cPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const who = (id) => short(nameIn(scene, id)), S = CB.say;
  // 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）
  if (ev.c15cDown) { scene.shake?.(400, 3); good(ev.c15cDown.kind === 'cage' ? 'おりが、目を回した！' : S.down); }
  else if (ev.c15cFree) { scene.shake?.(600, 7); if (ev.c15cFree.burst) good('出られた！今だ、攻撃！', 'blast'); else good('げふっ！出てきた！'); }
  else if (ev.c15cKnock) good(`どんどん！あと${ev.c15cKnock.left}回！`, 'hit');
  else if (ev.c15cSing) good('ドン、ドコ、ドン！', 'buff');
  else if (ev.c15cDance) good('おりが、おどっている！', 'buff');
  else if (ev.c15cCatch) { scene.shake?.(500, 6); warn(`${who(ev.c15cCatch.who)}が、おりの中！`, 'blast'); }
  else if (ev.c15cOpen) warn(`${who(ev.c15cOpen.who)}が、ねらわれた！`);
  else if (ev.c15cAll) { scene.shake?.(700, 8); good(S.all, 'blast'); }
  else if (ev.c15cBack) { scene.shake?.(300, 4); good(S.back, 'hit'); }
  else if (ev.c15cRoll) warn(S.roll);
  else if (ev.c15cBarrel) { if (ev.c15cBarrel.n) { scene.shake?.(600, 7); warn(S.hit, 'blast'); } }
  else if (ev.c15cTick) good(S.tick, 'buff');
  else if (ev.c15cFlub) { const k = ev.c15cFlub.kind; if (k === 'ride' || k === 'tangle') scene.shake?.(500, 6); good(S[k], k === 'spill' ? 'sparkle' : 'blast'); }
}
