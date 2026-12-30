// 第6部（第173回 物語の 係）: 画面 いっぱいの 絵と、遠くの 声 ※ ネタバレ注意
//   ['pic18', 絵, { … }] … すぐ 次へ 進む（見せる 間は 台本の ['wait', ms, true]）。同じ 絵を 続けて 出すと、数の 物（かべの はし・竜の 所 など）が ゆっくり うつる。['pic18'] で しまう
//   ['voice18', 文] … うすい 小さな 字が 浮かんで 消える（待たない）。{ name } … 上に 小さく 名前・{ delay } … その ms あとに。{ note: true } … 歩きながら 読む 場所の 字（音は なし。1つだけ）
//   絵が かけない 端末でも 話は 止まらない（暗い 幕だけ）。文の 窓は この 絵の 上に 出る（#fx は #ui の 下）
import { owari19 } from '../c19b-play.js';
import { el } from './dom.js';
import { makeCanvas } from '../render/pixel.js';
import { shownEquip } from '../../shared/look-equip.js';

let cur = null; // { kind, box, cv, draw, o 今・from・to, t0, tk, raf }
const now = () => performance.now(), ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
const FADE = 700, MOVE = 1700;
const tween = (a, b, k) => (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * k : Array.isArray(a) && Array.isArray(b) ? b.map((v, i) => tween(a[i] ?? v, v, k)) : b);
const blend = (a, b, k) => Object.fromEntries(Object.entries(b).map(([n, v]) => [n, n in a ? tween(a[n], v, k) : v]));

// いっしょに いる 家族の 見た目（大写しの 後ろ姿。本人が 1人目）
export const folkOf = (g) => { const me = g?.me, id = g?.party?.id, L = me?.look ? [{ look: me.look, job: me.job, eq: shownEquip(me) }] : []; if (id) for (const o of g.field?.others?.values?.() || []) if (o.partyId === id && o.look) L.push({ look: o.look, job: o.job, eq: o.eq }); return L; };
// 地図を うつって すぐの 絵: まわりの 人の 知らせ（0.1秒ごと）が まだ 来て いなくて、自分 1人に なる（帰りの さざ波の 舟）。出てから 少しの 間は 数え直して、ふえたら かき直す
const LATE = 3000;
export function lateFolk(c, g, n) { if (!c.usesFolk || n - c.t0 > LATE) return false; const L = folkOf(g); if (L.length <= c.folk.length) return false; c.folk = L; return true; }

export function closePic18(fade = false) {
  const c = cur; cur = null; if (!c) return; document.body.classList.remove('pic18-on');
  if (!fade) { cancelAnimationFrame(c.raf); c.box.remove(); return; }
  c.box.classList.add('bye'); setTimeout(() => { cancelAnimationFrame(c.raf); c.box.remove(); }, FADE);
}
// 戦いが 始まった: 絵も（しまって いる とちゅうの 物も）声も、すぐ 消す（game.js の onBattleStart・script.js の skipForBattle）
const later = new Set(); // あとで 浮かぶ 声（{ delay }）
export function clear18() { closePic18(); later.forEach(clearTimeout); later.clear(); document.querySelectorAll('#fx .pic18, #fx .voice18').forEach((q) => q.remove()); }
export const pic18On = () => cur?.kind || null;
export const pic18Now = () => (cur?.pics ? { kind: cur.kind, s: (now() - cur.t0) / 1000 } : null); // 出て いる 絵と、出てからの 秒（雨の 音を 絵に 合わせる。client/audio-scene.js）

function size(c) { const k = Math.min(devicePixelRatio || 1, 1.5), W = Math.max(2, Math.round(innerWidth * k)), H = Math.max(2, Math.round(innerHeight * k)); c.cv.width = W; c.cv.height = H; c.W = innerWidth; c.H = innerHeight; try { c.draw = c.pics?.[c.kind]?.(W, H, c.to, c.env) || null; } catch (e) { console.warn('pic18', e); c.draw = null; } }
function tick(c) {
  c.raf = requestAnimationFrame(() => tick(c)); const n = now(); if (n - (c.last || 0) < 30 || !c.pics) return; c.last = n;
  if (c.W !== innerWidth || c.H !== innerHeight || lateFolk(c, c.g, n)) size(c); if (!c.draw) return;
  const o = c.from ? blend(c.from, c.to, ease((n - c.at) / (c.to.ms || MOVE))) : c.to, g = c.cv.getContext('2d'); c.o = o; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  try { c.draw(g, (n - c.t0) / 1000, o, (n - c.at) / 1000); } catch (e) { console.warn('pic18', e); c.draw = null; }
}
// 紙の 字の 大きさ（vmin）: いちばん 長い 行が 紙の はば（76）に ゆとりを もって おさまる。短い 手紙は 7
export const paperSize = (L) => +Math.min(7, 64 / (Math.max(...L.map((t) => [...t].length)) * 1.08)).toFixed(2);
export function pic18(g, kind, o = {}) {
  if (!kind) { closePic18(true); return null; }
  g.script?.closeDialog?.();
  const cutTo = /^cut_[def]_/.test(kind) && ['at', 'step', 'from', 'n', 'cloth', 'bag', 'old', 'name', 'big', 'who', 'far', 'susu', 'asa', 'mijika'].some((k) => cur?.to[k] !== o[k]); // 第4幕・第2章: 場面（at・step・n など）が ちがえば、新しい 絵として うつす
  if (cur?.kind === kind && !cutTo && kind !== 'title' && kind !== 'cloth18') { cur.from = cur.o || cur.to; cur.to = o.keep ? { ...cur.to, ...o } : o; cur.at = now(); return null; }
  const old = cur, cv = makeCanvas(2, 2), c = { kind, cv, to: o, from: null, t0: now(), at: now(), g, folk: folkOf(g), env: { npcSprite: null, get folk() { c.usesFolk = true; return c.folk; } } };
  c.box = el('div', { class: `pic18 p18-${kind}` }, cv); if (o.lines) c.box.append(el('div', { class: 'p18-lines' }, ...o.lines.map((t, i) => el('div', { class: i ? 'big' : 'small', text: t }))));
  if (o.paper) c.box.append(el('div', { class: 'p18-paper', style: `--ps: ${paperSize(o.paper)}vmin` }, ...o.paper.map((t) => el('div', { text: t })), o.day ? el('div', { class: 'day', text: o.day }) : null)); // 古い 紙の 上の 字（第3幕 7-2）。日付は 6秒 あとから
  document.getElementById('fx').append(c.box); document.body.classList.add('pic18-on'); cur = c;
  if (!old && kind === 'dark' && document.getElementById('curtain')?.classList.contains('on')) { c.box.style.transition = 'none'; c.box.classList.add('on'); setTimeout(() => { c.box.style.transition = ''; }, FADE); } // 幕の うらで 暗い 絵から 始まる 時は、すぐ 出す（幕が 上がる 時に、かくした 場所の 絵が 見えた。第4幕 10・13）
  const drop = () => { if (old) setTimeout(() => { cancelAnimationFrame(old.raf); old.box.remove(); }, FADE + 80); }; // 前の 絵は、新しい 絵が 全部 出てから しまう（先に しまうと、間に 場所の 絵が 見えた。第6部 第3幕の 最後）
  Promise.all([import('../render/c18-pics.js'), import('../field.js')]).then(([m, f]) => { c.pics = m.PICS18; c.env.npcSprite = f.npcSprite; size(c); if (o.paper && c.pics[kind]) c.box.classList.add('ink'); c.t0 = c.at = now(); c.box.classList.add('on'); drop(); }).catch((e) => { console.warn('pic18', e); c.box.classList.add('on'); drop(); });
  tick(c); return null;
}

// 遠くの 声: 1つずつ 浮かぶ。前の 声が のこって いる 間は、その 下に（上の 2だんだけ。人の 頭に かからない 高さ。カメラは render/look-fit.js の 'voice' が この 下を あける）
//   読む 間（長い 文ほど 長く）は 濃いまま。後ろに うすい 影を しいて、明るい 砂・たき火・夜の どこでも 読める
const LIVE = 2900, LONG = 3900, NOTE = 5200;
// 新しい 声は、いつも 前の 声の 下（上から 順に 読める）。下の だんが うまって いたら、前の 声を 1だんずつ 上げる（一番 上は '2'）
const UP = { 1: '0', 0: '2' }, DOWN = { 2: '0', 0: '1' };
export function nextSlot(list) {
  const l = [...list], last = l.at(-1)?.dataset.slot; if (last === undefined) return '0'; if (DOWN[last]) return DOWN[last];
  for (const q of l) { const up = UP[q.dataset.slot]; if (up) q.dataset.slot = up; else q.remove(); } return '1';
}
export function voice18(g, text, o = {}) {
  if (o?.at) { g.script?.closeDialog?.(); owari19(g, text, o.at); return null; } // 第2章 第2幕: 言葉の 終わりが、結晶の 上に
  if (o?.delay) { const t = setTimeout(() => { later.delete(t); if (!g.busy && !g.battle) voice18(g, text, { ...o, delay: 0, late: true }); }, o.delay); later.add(t); return null; } // 夜の 声: 台本を 止めずに、画面の 側で 間を 空ける（場面・会話・戦いが 始まって いたら、のこりは 出さない）
  if (!o?.late) g.script?.closeDialog?.(); const note = !!o?.note, fx = document.getElementById('fx'), ms = note ? NOTE : text.length > 8 ? LONG : LIVE;
  if (note) document.querySelectorAll('.voice18.note').forEach((q) => q.remove());
  const slot = note ? '0' : nextSlot(document.querySelectorAll('.voice18:not(.note)')), v = el('div', { class: note ? `voice18 note${typeof o.note === 'string' ? ` ${o.note}` : ''}` : 'voice18' }, !note && o?.name ? el('span', { class: 'v18-who', text: o.name }) : null, text);
  if (!note) v.dataset.slot = slot; v.style.animationDuration = `${ms}ms`; fx.append(v); if (!note) g.audio?.sfx?.('c18_voice'); setTimeout(() => v.remove(), ms - 40); return null;
}
