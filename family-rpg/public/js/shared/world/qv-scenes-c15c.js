// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）の、村で 遊ぶ 場面 2つ（しくみは qv-scenes.js・合図は shared/drum-talk.js）※ ネタバレ注意
//   c15c_words … 太鼓の 合図を 5つ おぼえる。先生が たたく → まねして たたく（A で とん。数が 合えば よい）か、足もとの 絵の 札から 同じ 絵を えらぶ
//       場所ごとに 小さな できごとが ある（1 門の あいさつ・2 こぼれた 木の 実・3 ドコを 追いかける・4 つり橋に 落ちて くる 実・5 みんなを 呼ぶ）。じゅんは じゆう（5 は さいご）・家族で 分かれて よい
//   c15c_feast … 食べっこ。自分の 一品を わたす → その人の 料理を もらう → つぎの 人に わたすか、自分で 食べて みる。食べた 人から 太鼓に くわわる
//   どちらも 失敗なし・音なしでも（ふきだしの 文字と 丸で）進む・1人でも 進む
import { addScenes, arrowTo, pick } from './qv-scenes.js';
import { C15C, C15C_MAP } from '../maps/c15c-flags.js';
import { C15C_MARK, C15C_FOLK } from '../maps/c15c-names.js';
import { VIL_POS15C as P } from '../maps/c15c-rows.js';
import { SIGS, sigOf, sigFlag, hitsOf, beatWords, beatDots, judgeBeat } from '../drum-talk.js';
import { normDish, dishKey, DEFAULT_DISH } from '../data/dishes.js';
import { C15C_HOOKS } from '../data/story-c15c.js';

const at = (p) => ({ x: p.x + 0.5, y: p.y + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flagOf = (g, f) => !!g.os.char.flags?.[f];
const UP = 22.5; // これより 北は 木の 上
const via = (s, T) => ((s.y < UP) === (T.y < UP) ? T : P.ladders.map((l) => at(s.y < UP ? l.up : l.low)).sort((a, b) => dist(a, s) - dist(b, s))[0]); // ちがう だんなら、まず はしごへ
const mood = (art, m) => (m ? `${art}_${m}` : art);

// ═════════════ 太鼓の 合図 ═════════════
export const BEAT = 430; // 1ぱく（ドコは この 中に 2つ）
const REST = 2100, NEAR = 3.4, HEAR = 8, QUIET = 1300, NEED_OK = 2, MIXED = 800;
const WHO = { 1: 'horn', 2: 'garden', 3: 'doko', 4: 'rope', 5: 'cook' };
const at5 = (g, n) => (n === 3 ? at(P.hide[g.st.s[3].hop]) : at(P.sig[n]));
const others = (n) => { const l = [1, 2, 3, 4, 5].filter((k) => k !== n); return [l[(n * 2) % 4], l[(n * 2 + 1) % 4]]; };
const WORDS = {
  map: C15C_MAP.village,
  want: (c) => !!c.flags?.[C15C.start] && !c.flags?.[C15C.words],
  perHud: true, side: true,
  init(g) {
    g.live = true;
    g.st = { s: { 0: null }, tap: new Map(), hush: new Map(), hold: new Map() };
    for (const { n } of SIGS) g.st.s[n] = { ok: 0, miss: 0, t: 600, i: -1, cards: shuffle(g, n), off: new Set(), face: null, faceT: 0, hop: 0, fruit: P.fruits.map(at), got: 0, drop: 0, ready: n === 1 || n === 5, z: 0 };
  },
  tick(g, dt, k) {
    const st = g.st;
    for (const [id, t] of st.hush) { if (t <= dt) st.hush.delete(id); else st.hush.set(id, t - dt); }
    // 5つめの 場面の とちゅうで 切れた: 合図は そろったのに 食べっこへ 進んで いない → 5つめの 場面を もう一度
    if (SIGS.every(({ n }) => flagOf(g, sigFlag(n)))) { if (!g.queue && k.parts.length && k.parts.length === g.people.length) k.all(C15C_HOOKS.sig(5)); return; }
    // たたき おわったか
    for (const [id, l] of st.tap) {
      const s = k.parts.find((q) => q.id === id), beat = sigOf(l.n).beat;
      if (!s || dist(s, at5(g, l.n)) > NEAR + 1.4) { st.tap.delete(id); continue; }
      if (l.t.length >= hitsOf(beat) || g.t - l.t[l.t.length - 1] > QUIET) { st.tap.delete(id); st.hush.set(id, 700); answer(g, k, s, l.n, judgeBeat(beat, l.t)); }
    }
    for (const [id, i] of st.hold) if (!k.here(id)) { st.hold.delete(id); st.s[2].fruit[i] = at(P.fruits[i]); } // 木の 実を 持った まま いなく なった: 実は もとの 所へ
    for (const { n } of SIGS) {
      const q = st.s[n]; if (q.faceT > 0 && (q.faceT -= dt) <= 0) q.face = null;
      q.z = Math.max(0, q.z - dt / 260);
      if (flagOf(g, sigFlag(n)) || (n > 1 && !flagOf(g, sigFlag(1))) || (n === 5 && ![2, 3, 4].every((x) => flagOf(g, sigFlag(x))))) continue;
      const T = at5(g, n), near = k.parts.filter((s) => dist(s, T) < HEAR);
      if (!near.length) { q.i = -1; q.t = 500; continue; }
      EVENT[n]?.(g, k, q, near, dt);
      if (q.done) { if (k.some(C15C_HOOKS.sig(n), near)) q.done = false; continue; }
      if (q.ok >= NEED_OK || [...st.tap.values()].some((l) => l.n === n)) { q.i = -1; q.t = 900; continue; } // だれかが たたいて いる 間は しずかに
      // 先生が たたく
      q.t -= dt;
      if (q.t > 0) continue;
      const beat = sigOf(n).beat; q.i++;
      if (q.i >= beat.length) { q.i = -1; q.t = REST; continue; }
      const c = beat[q.i]; q.t += BEAT; q.z = 0.32;
      k.sfx(c === 'd' ? 'c15_doko' : 'c15_don'); k.pop(T.x + (q.i - (beat.length - 1) / 2) * 0.9, T.y - 2.5, c === 'd' ? 'ドコ' : 'ドン', 520);
    }
  },
  use(g, s, p, k) {
    const st = g.st, hit = cardOf(g, s, p);
    // 絵の 札（札の そばに 立てば、先生から 少し はなれて いても えらべる。前は 遠い 札を おしても 何も 起きなかった）
    if (hit) {
      const { n, c } = hit;
      if (g.t - (st.s[n].mixAt ?? -9e9) < MIXED) return true; // だれかが えらんで、札が ならびかわった すぐ 後（同時に おした 2人め）: まちがいに 数えない
      if (c.k === n) { k.sfx('sparkle'); k.pop(c.x, c.y - 1, 'これ！', 700); good(g, k, s, n, true); } else { st.s[n].off.add(c.k); laugh(g, k, n, '絵が、ちがったみたいだ。\nもう一度、頭の上を見てみよう'); }
      return true;
    }
    const n = SIGS.map((q) => q.n).filter((q) => open(g, q)).sort((a, b) => dist(s, at5(g, a)) - dist(s, at5(g, b)))[0];
    if (!n) return false;
    const q = st.s[n], T = at5(g, n);
    if (n === 2 && !q.ready) return fruitUse(g, k, s, p, q, T);
    if (!q.ready || dist(s, T) > NEAR + 1.2) return false;
    if (dist(s, T) > NEAR || st.hush.has(s.id)) return dist(s, T) <= NEAR;
    const l = st.tap.get(s.id) || { n, t: [] }; if (l.n !== n) { l.n = n; l.t = []; }
    l.t.push(g.t); st.tap.set(s.id, l);
    const b = sigOf(n).beat, two = l.t.length > 1 && g.t - l.t[l.t.length - 2] < 330;
    k.sfx(`c15c_tap@${s.id}`); k.pop(s.x + ((l.t.length - 1) / Math.max(1, hitsOf(b) - 1) - 0.5) * 1.8, s.y - 1.1, two ? 'ドコ' : 'ドン', 420);
    return true;
  },
  objs(g) {
    const st = g.st, out = [];
    for (const { n } of SIGS) {
      const q = st.s[n], T = at5(g, n), art = C15C_FOLK[WHO[n]].art;
      if (flagOf(g, sigFlag(n))) continue;
      const on = open(g, n);
      if (n === 3 && !q.gone) out.push({ id: 'doko', s: mood(art, q.face), x: q.dx ?? T.x, y: q.dy ?? T.y, z: q.z, d: q.dd || 'down' });
      else if (n !== 3) out.push({ id: `w${n}`, s: mood(art, q.face), x: T.x, y: T.y, z: q.z, d: 'down' });
      if (on && (q.ready || n === 3)) out.push({ id: `b${n}`, s: `c15c_sig_${n}_say`, x: q.dx ?? T.x, y: (q.dy ?? T.y) + 0.02, z: 1.55 });
      if (on && q.ready) for (const c of q.cards) if (!q.off.has(c.k)) out.push({ id: `c${n}_${c.k}`, s: `c15cx_card_${c.k}`, x: c.x, y: c.y });
      if (n === 2 && on && !q.ready) q.fruit.forEach((f, i) => { if (f) out.push({ id: `f${i}`, s: 'c15cx_fruit', x: f.x, y: f.y }); });
      if (n === 4 && q.nut) out.push({ id: 'nut', s: 'c15cx_nut', x: q.nut.x, y: q.nut.y, z: q.nut.z });
    }
    for (const [sid] of st.hold) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `hf${sid}`, s: 'c15cx_fruit', x: s.x, y: s.y, z: 1.25, on: sid }); }
    for (const [sid, l] of st.tap) { const s = g.people.find((q) => q.id === sid); if (s) out.push({ id: `dr${sid}`, s: 'c15cx_drum', x: s.x, y: s.y, z: l.t.length && g.t - l.t[l.t.length - 1] < 120 ? 0.1 : 0, on: sid }); }
    return out;
  },
  hide: (g) => Object.entries(WHO).filter(([n]) => !flagOf(g, sigFlag(n))).map(([, w]) => `c15c_v_${w}`),
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, done = SIGS.filter((q) => flagOf(g, sigFlag(q.n))).length; let n = SIGS.map((q) => q.n).filter((q) => open(g, q)).sort((a, b) => dist(s, at5(g, a)) - dist(s, at5(g, b)))[0];
    if (n && n !== 3 && open(g, 3) && st.s[3].by?.has(s.id) && dist(s, at5(g, n)) > HEAR) n = 3; // ドコを 追いかけて いる 人の 札は ドコの まま（はしごで 消えても）
    const by = cardOf(g, s); if (by) n = by.n; // 札の そばに いる 人には、その 先生の 合図を
    if (!n) return { t: '太鼓の言葉', n: `${done}/5` };
    const q = st.s[n], T = at5(g, n), d = dist(s, T), beat = sigOf(n).beat, l = st.tap.get(s.id);
    if (st.hold.has(s.id)) return { t: '木の実を、拾った', n: `${q.got}/4`, s: `${arrowTo(s, via(s, T))}　返してあげよう` };
    if (!q.ready) { if (d < HEAR + 2) return { t: EV_T[n], s: EV_S[n](g, s) }; }
    else if (d < NEAR + 1.2 || by) return { t: beatWords(beat), n: `${q.ok}/${NEED_OK}`, s: `${beatDots(beat, l?.t.length || 0)}\n${l ? '…' : by && d >= NEAR ? '同じ絵なら、選ぼう' : 'まねして、たたこう'}`, dm: d < NEAR && !st.hush.has(s.id) ? 1 : 0 };
    return { t: '太鼓の言葉', n: `${done}/5`, s: (s.y < UP) === (T.y < UP) ? `${arrowTo(s, T)}　太鼓の鳴る方へ行こう` : `${arrowTo(s, via(s, T))}　はしごを、${s.y < UP ? '下りよう' : '登ろう'}` };
  },
  tag(g, s) {
    const hit = cardOf(g, s);
    return hit ? [hit.c.x, hit.c.y - 0.15, 'この絵を選ぶ'] : null;
  },
};
const open = (g, n) => !flagOf(g, sigFlag(n)) && (n === 1 || flagOf(g, sigFlag(1))) && (n < 5 || [2, 3, 4].every((x) => flagOf(g, sigFlag(x))));
// 今 えらべる 絵の 札の うち、いちばん 近い 物（どの 先生の 札でも）
function cardOf(g, s, p = s) {
  const l = SIGS.filter(({ n }) => open(g, n) && g.st.s[n].ready).flatMap(({ n }) => g.st.s[n].cards.filter((c) => !g.st.s[n].off.has(c.k)).map((c) => ({ x: c.x, y: c.y, n, c })));
  return pick(l, s, p, 0.95);
}
function shuffle(g, n) { const l = [n, ...others(n)], r = Math.floor(g.k.rng.next() * 3); return P.sig[n].stands.map((p, i) => ({ k: l[(i + r) % 3], ...at(p) })); }
function laugh(g, k, n, text) { const q = g.st.s[n]; q.miss++; q.face = 'warau'; q.faceT = 1500; q.t = 1500; q.i = -1; const T = at5(g, n); k.sfx('c15_kyu'); k.pop(T.x, T.y - 2.5, 'あはは！', 1200); k.say(text, 2600); }
function good(g, k, s, n, great) {
  const q = g.st.s[n], T = at5(g, n);
  q.ok++; q.face = 'warau'; q.faceT = 1500; q.i = -1; q.t = 1900; q.z = 0.5; q.off.clear(); q.cards = shuffle(g, n); q.mixAt = g.t;
  k.sfx('sparkle'); k.pop(T.x, T.y - 2.5, great ? 'ドドン！' : 'ドン！', 1000); k.pop(s.x, s.y - 1.4, great ? 'ぴったり！' : 'いいぞ！', 1100);
  if (q.ok >= NEED_OK) q.done = true;
}
// 数が 合えば よい。2回 ちがったら、何でも よい（いっしょに たたいた 事に なる）
function answer(g, k, s, n, r) { const q = g.st.s[n]; if (r.n || q.miss >= 2) good(g, k, s, n, r.great); else laugh(g, k, n, '数が、ちがったみたいだ。\n丸の数だけ、たたいてみよう'); }
// できごと
const EVENT = {
  3(g, k, q, near, dt) { // ドコを 追いかける: 近づくと、つぎの 所へ 走る（はしごを 登る 所は 消えて 現れる）
    if (q.run) { q.run -= dt; if (q.run <= 0) { q.run = 0; q.gone = false; q.dx = q.dy = q.dd = undefined; q.hop++; if (q.hop >= P.hide.length - 1) q.ready = true; } else { q.dd = q.hop === 0 ? 'up' : 'right'; const T = at(P.hide[q.hop]); q.dx = T.x + (q.hop ? (900 - q.run) / 260 : 0); q.dy = T.y - (q.hop ? 0 : (900 - q.run) / 420); } q.i = -1; q.t = 700; return; }
    if (!q.ready && q.heard && near.some((s) => dist(s, at5(g, 3)) < 2.3)) { q.by = new Set(near.filter((s) => dist(s, at5(g, 3)) < 5).map((s) => s.id)); q.run = 900; q.heard = false; k.sfx('jump'); k.pop(at5(g, 3).x, at5(g, 3).y - 2.4, 'きゃはは！', 900); return; }
    if (q.i === 2) q.heard = true; // 「こっち」を 1回 聞いてから 走る
  },
  4(g, k, q, near, dt) { // つり橋: 真ん中まで 来ると「危ない！」→ 前に 実が 落ちる
    if (q.ready) return;
    const M = { x: P.bridge.mid + 0.5, y: P.bridge.y + 0.5 }, s = near.find((o) => Math.abs(o.y - M.y) < 1 && o.x > P.bridge.x0 && o.x < P.bridge.x1 + 1.5);
    if (!q.drop) { q.i = -1; q.t = 300; if (s) { q.drop = 1900; q.nut = { x: s.x + (s.dir === 'left' ? -1.8 : 1.8), y: M.y, z: 7 }; q.say = 0; } return; }
    q.drop -= dt; q.i = -1; q.t = 900;
    const b = Math.floor((1900 - q.drop) / 260); if (b < 4 && b >= q.say) { q.say = b + 1; q.z = 0.32; k.sfx('c15_don'); k.pop(at(P.sig[4]).x - 1 + b * 0.7, at(P.sig[4]).y - 2.5, 'ドン', 420); }
    if (q.drop < 900 && q.drop > 0) q.nut.z = Math.max(0, 7 * (q.drop / 900) ** 1.6);
    if (q.drop <= 0) { q.ready = true; k.sfx('c15_stomp'); k.sfx('shake:260'); k.pop(q.nut.x, q.nut.y - 0.8, 'どすん！', 900); k.say('目の前に、大きな木の実が落ちた。\n…教えてくれたんだ', 3400); q.nut.z = 0; }
  },
};
const EV_T = { 2: '転がった木の実', 3: 'ドコが、手招きしている', 4: '長いつり橋' };
const EV_S = { 2: (g, s) => { const f = g.st.s[2].fruit.filter(Boolean).sort((a, b) => dist(a, s) - dist(b, s))[0]; return f ? `${arrowTo(s, f)}　拾ってあげよう` : ''; }, 3: (g, s) => `${arrowTo(s, at5(g, 3))}　追いかけよう`, 4: () => '向こうの人が、何か言っている' };
function fruitUse(g, k, s, p, q, T) {
  const st = g.st;
  if (st.hold.has(s.id)) { if (dist(s, T) > 2.4) return false; st.hold.delete(s.id); q.got++; q.z = 0.3; k.sfx('item'); k.pop(T.x, T.y - 2.2, `${q.got}`, 700); if (q.got >= P.fruits.length) { q.ready = true; q.face = 'warau'; q.faceT = 2000; k.sfx('sparkle'); } return true; }
  const f = pick(q.fruit.filter(Boolean), s, p, 1.3); if (!f) return false;
  const i = q.fruit.indexOf(f); q.fruit[i] = null; st.hold.set(s.id, i); k.sfx('step'); k.pop(s.x, s.y - 1.4, 'ひろった！', 700); return true;
}

// ═════════════ 食べっこ ═════════════
// 8人。席（食卓の まわり）・その人の 料理・食べた 時の 声
export const EATERS = [
  { who: 'oodon', x: 29, y: 41, dish: 1, say: 'ドドーン！' }, { who: 'master', x: 21, y: 40, dish: 2, say: 'ドンドン！' }, { who: 'garden', x: 17, y: 38, dish: 3, say: 'ドコドコ♪' }, { who: 'herb', x: 17, y: 43, dish: 4, say: 'ド…ドン！' },
  { who: 'horn', x: 32, y: 38, dish: 5, say: 'プオーッ！' }, { who: 'fisher', x: 32, y: 43, dish: 6, say: 'ザブドン！' }, { who: 'nurse', x: 21, y: 44, dish: 7, say: 'ドコ、ドン♪' }, { who: 'doko', x: 29, y: 44, dish: 8, say: 'ドコーッ！' },
];
// ドンドコ料理（名前・食べた 時に 自分に 起こる こと）
export const DON_DISH = [null,
  { name: '石焼きどんどこ肉', pops: ['じゅわーっ', 'もぐもぐ', 'うまーい！'] }, { name: 'ぱちぱち豆', pops: ['ぱちっ', 'ぱちぱちっ', 'ばちーん！'] }, { name: '花みつ団子', pops: ['あまーい', 'とろーん', 'ほわほわ〜'] }, { name: '元気の苦い汁', pops: ['うっ…', 'にがーい！', '…あれ、元気！'] },
  { name: '真っ赤な辛い実', pops: ['ん？', 'ひーっ！', '口から火ーっ！'] }, { name: 'のびのび貝もち', pops: ['びよーん', 'びよよーん', 'ばちんっ'] }, { name: '雲のふわふわ', pops: ['ふわっ', 'しゅわ…', 'きえた！'] }, { name: 'すっぱい星の実', pops: ['すっ…', 'すっぱーい！', 'くせになる！'] }];
const SEAT = EATERS.map((e) => at(e)), HOME = { x: P.drum.x + 1.5, y: P.drum.y + 2.6 };
const BITE_WAIT = 15000; // みんな 満腹の あと、食べかけの 人を 待つ 長さ（ミリ秒）
const FEAST = {
  map: C15C_MAP.village, area: [6, 24, 40, 30],
  want: (c, os) => (!!(c.flags?.[C15C_MARK.call] || c.flags?.[C15C.words]) && !c.flags?.[C15C.feast]) || os.qvAgain === 'c15c_feast',
  perHud: true,
  init(g) { g.live = true; g.st = { hold: new Map(), seen: new Set(), eat: EATERS.map(() => ({ ate: false, t: 0, z: 0, got: null })), bite: new Map(), taste: new Set(), b: 0, i: 0, pair: 0 }; for (const s of g.people) g.st.hold.set(s.id, mine(s)); },
  tick(g, dt, k) {
    const st = g.st, n = st.eat.filter((e) => e.ate).length;
    for (const s of k.parts) if (!st.seen.has(s.id)) { st.seen.add(s.id); st.hold.set(s.id, mine(s)); }
    st.b += dt;
    if (st.b >= BEAT) { // 食べた 人から 太鼓に くわわる（ドン ドコ ドン・やすみ）
      st.b -= BEAT; const q = st.i++ % 8;
      if (n) { if ([0, 2, 4, 6, 7].includes(q)) k.sfx(q === 7 ? 'c15_doko' : 'c15_don'); if (n >= 3 && [1, 3, 5].includes(q)) k.sfx('c15_doko'); if (n >= 5 && (q === 2 || q === 6)) k.sfx('c15_knock'); if (n >= 7 && q === 4) k.sfx('c15_kyu'); const L = st.eat.map((e, i) => [e.ate, i]).filter(([a]) => a), o = L[(st.i * 3) % L.length][1]; if (q % 2 === 0) k.pop(SEAT[o].x + (st.i % 3 - 1) * 0.5, SEAT[o].y - 2.2, ['♪', '♫'][st.i % 4 >> 1], 700); }
      st.eat.forEach((e, i) => { if (e.ate && !e.t && ((q + i) % 2 === 0 || n >= 8)) e.z = 0.42; });
    }
    st.eat.forEach((e, i) => {
      e.z = Math.max(0, e.z - dt / 520);
      if (!e.t) return;
      e.t -= dt; const c = Math.floor((1500 - e.t) / 400); if (c > e.c && c <= 2) { e.c = c; k.sfx('step'); k.pop(SEAT[i].x, SEAT[i].y - 1.9, 'もぐ', 360); }
      if (e.t <= 0) { e.t = 0; e.ate = true; e.z = 0.9; k.sfx('sparkle'); k.pop(SEAT[i].x, SEAT[i].y - 2, EATERS[i].say, 1300); if (st.eat.filter((o) => o.ate).length === 5) k.say('みんなの太鼓が、\nだんだん、そろってきた！', 2800); }
    });
    for (const id of [...st.bite.keys()]) if (!k.here(id)) st.bite.delete(id); // 食べかけで いなく なった 人は 待たない
    if (n === EATERS.length && !st.end) st.end = 1;
    else if (st.end && !st.fin && (st.slow = st.bite.size ? (st.slow || 0) + dt : st.slow || 0, !st.bite.size || st.slow > BITE_WAIT) && (st.end += dt) > 3800) { st.fin = true; k.all(C15C_HOOKS.feastEnd(st.taste.size, flagOf(g, C15C.feast))); }
  },
  use(g, s, p, k) {
    const st = g.st, h = st.hold.get(s.id), b = st.bite.get(s.id);
    if (b) { // 自分で 食べる: 3口
      const d = DON_DISH[b.d]; k.sfx(b.n === 2 ? 'sparkle' : 'step'); k.pop(s.x, s.y - 1.5, d.pops[b.n], 1000); if (b.d === 2) k.sfx('c15_spark'); b.n++;
      if (b.n >= 3) { st.bite.delete(s.id); st.taste.add(b.d); if (b.d === 5) k.sfx('shake:200'); k.say(`${s.char.name}は、「${d.name}」を\nぺろりと食べた！（${st.taste.size}/8）`, 2600); }
      return true;
    }
    const i = SEAT.map((q, j) => [dist(q, s), j]).filter(([d]) => d < 2.1).sort((a, c) => a[0] - c[0])[0]?.[1];
    if (i !== undefined && h) {
      const e = st.eat[i];
      if (e.t) return true;
      if (e.ate) { k.pop(SEAT[i].x, SEAT[i].y - 2, '満腹！', 700); return true; }
      if (h.d === EATERS[i].dish) { k.pop(SEAT[i].x, SEAT[i].y - 2, 'それ、わたしの！', 900); return true; }
      e.t = 1500; e.c = -1; e.got = h; const same = g.t - st.pair < 1600; st.pair = g.t;
      k.sfx('item'); st.hold.set(s.id, { d: EATERS[i].dish }); k.pop(s.x, s.y - 1.9, same && k.parts.length > 1 ? 'せーの、で交換！' : 'とりかえっこ！', 900); k.say(`${C15C_FOLK[EATERS[i].who].name}の料理、\n「${DON_DISH[EATERS[i].dish].name}」をもらった！`, 2600);
      return true;
    }
    if (dist(s, HOME) < 2.4 && !h) { st.hold.set(s.id, mine(s)); k.sfx('item'); k.pop(s.x, s.y - 1.9, 'おかわり！', 700); return true; }
    if (h?.d) { st.hold.delete(s.id); st.bite.set(s.id, { d: h.d, n: 0 }); k.pop(s.x, s.y - 1.5, 'いただきます！', 800); return true; }
    return !!h;
  },
  objs(g) {
    const st = g.st, out = [];
    EATERS.forEach((e, i) => { const q = st.eat[i], a = C15C_FOLK[e.who].art; out.push({ id: `e${i}`, s: mood(a, q.t ? null : q.ate ? 'warau' : null), x: SEAT[i].x, y: SEAT[i].y, z: q.z }); if (!q.ate && !q.t) out.push({ id: `h${i}`, s: `c15cx_dish_${e.dish}`, x: SEAT[i].x, y: SEAT[i].y + 0.02, z: 1.62 }); if (q.t && q.got) out.push({ id: `g${i}`, s: dishArt(q.got), x: SEAT[i].x, y: SEAT[i].y + 0.03, z: 0.35 }); });
    for (const s of g.people) { const h = st.hold.get(s.id), b = st.bite.get(s.id); if (h) out.push({ id: `p${s.id}`, s: dishArt(h), x: s.x, y: s.y, z: 1.3, on: s.id }); else if (b) out.push({ id: `p${s.id}`, s: `c15cx_dish_${b.d}`, x: s.x, y: s.y, z: 0.3, on: s.id }); }
    if (st.hold.size < g.people.length) out.push({ id: 'home', s: 'c15cx_pile', x: HOME.x, y: HOME.y });
    return out;
  },
  // つぎに あげる 人の 頭の 上に「▼」（その 人の 料理の 絵の 上）
  tag(g, s) { const h = g.st.hold.get(s.id); if (!h || g.st.bite.has(s.id)) return null; const q = nextSeat(g, s, h); return q ? [q.x, q.y - 3.1, `つぎは、${C15C_FOLK[EATERS[SEAT.indexOf(q)].who].name} ▼`] : null; },
  hide: () => EATERS.flatMap((e) => [`c15c_v_${e.who}`, `c15c_x_${e.who}`]),
  hud(g, k, s) {
    if (!s) return {};
    const st = g.st, h = st.hold.get(s.id), b = st.bite.get(s.id), n = `${st.eat.filter((e) => e.ate).length}/${EATERS.length}`;
    if (b) return { t: DON_DISH[b.d].name, s: `Aで、もぐもぐ食べよう\n${'●'.repeat(b.n)}${'○'.repeat(3 - b.n)}` };
    if (st.eat.every((e) => e.ate)) return { t: '食べっこ', n, s: 'みんな、おどり始めた！' };
    const to = nextSeat(g, s, h) || HOME;
    if (!h) return { t: '食べっこ', n, s: `${arrowTo(s, HOME)}　自分の一品を、取ってこよう` };
    if (h.d) return { t: DON_DISH[h.d].name, n, s: `${arrowTo(s, to)}　次の人に、あげてもいい\n…自分で、食べてもいい` };
    return { t: '食べっこ', n, s: `${arrowTo(s, to)}　自分の一品を、あげよう` };
  },
};
const nextSeat = (g, s, h) => SEAT.map((q, i) => [g.st.eat[i].ate || g.st.eat[i].t || (h?.d === EATERS[i].dish) ? 99 : dist(q, s), q]).filter(([d]) => d < 99).sort((a, c) => a[0] - c[0])[0]?.[1];
const mine = (s) => ({ d: 0, k: dishKey(normDish(s.char?.dish || DEFAULT_DISH)) });
const dishArt = (h) => (h.d ? `c15cx_dish_${h.d}` : `dishk:${h.k}`);
addScenes({ c15c_words: WORDS, c15c_feast: FEAST });
