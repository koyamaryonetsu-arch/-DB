// 第156回: 重い 機械（こまかい 絵を 出さない・とちゅうで やめた）でも、戦いの とちゅうで 姿が かわる ボスの 姿が かわって 見える
//   ふつうの 機械（こまかい 絵が 出て いる 間）の 絵は 今まで どおり。絵が ない・かけない 時は ふだんの 絵（戦いは 止まらない）
import { test } from 'node:test';
import assert from 'node:assert/strict';

// ───── にせの DOM（test/battle-cursor-r119.test.js と 同じ 形）─────
const ctxStub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : ctxStub), set: (t, k, v) => { t[k] = v; return true; }, apply: () => ctxStub });
class FakeEl {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.style = { setProperty() {} };
    this.attrs = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.isConnected = true;
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.clientHeight = 100;
    this.clientWidth = 100;
    this.scrollHeight = 100;
    this.offsetHeight = 0;
    this.offsetWidth = 0;
    this.cls = new Set();
    const self = this;
    this.classList = { add: (...k) => k.forEach((x) => self.cls.add(x)), remove: (...k) => k.forEach((x) => self.cls.delete(x)), toggle: (k, on) => { if (on ?? !self.cls.has(k)) self.cls.add(k); else self.cls.delete(k); }, contains: (k) => self.cls.has(k) || String(self.className).split(/\s+/).includes(k) };
  }
  set innerHTML(v) { if (v === '') this.children = []; this.html = v; }
  get innerHTML() { return this.html || ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { this.listeners[k] = f; }
  removeEventListener() {}
  append(...kids) { for (const k of kids) if (k !== null && k !== undefined) this.children.push(k); }
  prepend(...kids) { this.children.unshift(...kids); }
  insertBefore(k) { this.children.unshift(k); }
  remove() { this.isConnected = false; }
  focus() {}
  blur() {}
  scrollBy() {}
  scrollIntoView() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  get firstChild() { return this.children[0] || null; }
  get childNodes() { return this.children; }
  getContext() { return ctxStub; }
  toDataURL() { return 'data:,'; }
  get lastElementChild() { return this.children[this.children.length - 1]; }
  get parentElement() { return null; }
}
globalThis.Node = FakeEl;
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true, writable: true });
const uiRoot = new FakeEl('div');
globalThis.document = {
  createElement: (t) => new FakeEl(t),
  createTextNode: (t) => ({ text: t }),
  getElementById: (id) => (id === 'ui' ? uiRoot : null),
  head: new FakeEl('head'),
  body: new FakeEl('body'),
  addEventListener() {},
  createRange: () => ({ selectNodeContents() {}, getBoundingClientRect: () => ({ width: 0 }) }),
};
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
globalThis.innerHeight = 800;
globalThis.innerWidth = 1280;
globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const realInterval = setInterval;
globalThis.setInterval = (...a) => { const t = realInterval(...a); t.unref?.(); return t; };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

await import('../public/js/client/game.js'); // さきに（読む 順番）
const { BattleScene } = await import('../public/js/client/battle.js');
const { MONSTER_ART, monsterCanvas, monsterBox } = await import('../public/js/client/render/monsters.js');
const { MONS, fineOf } = await import('../public/js/client/render/mon-fine-cache.js');
const { formOf, monState } = await import('../public/js/client/battle-mon-state.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');

// 今までの 絵で 姿が かわる ボス（第2部 第7章〜第4部 第2章）: [魔物, 画面に とどく しるし, 出る はずの 絵, コマ]
const OWN = [
  ['c7_witch', { c7form: 2 }, 'c7_witch', 2], ['c8_jafar', { c8form: 2 }, 'c8_jafar', 2], ['c8_jafar', { c8form: 3 }, 'c8_jafar', 4],
  ['c8_painpanic', { impForm: 2 }, 'c8_painpanic', 2], ['c8_panicle', { impForm: 2 }, 'c8_panicle', 2], ['c8_hades', { c8hform: 2 }, 'c8_hades', 2],
  ['c8_kamek', { kmForm: 2 }, 'c8_kamek', 2], ['c8_bowser', { bwForm: 2 }, 'c8_bowser', 2], ['c8_gatekeeper', { gForm: 4 }, 'c8_gatekeeper', 2],
  ['c8_solitus', { slStage: 2 }, 'c8_solitus', 2], ['c8_solitus', { slStage: 3 }, 'c8_solitus', 4],
  ['c9a_hoshimori', { hmWin: 1 }, 'c9a_hoshimori', 2], ['c9b_dededon', { kDown: 1 }, 'c9b_dededon', 2], ['c9c_hikkuri', { sDizzy: 1 }, 'c9c_hikkuri', 2],
  ['c9d_mu', { alive: false, muKO: 1 }, 'c9d_mu', 2], ['c9d_mu', { alive: false, muSit: 1 }, 'c9d_mu', 4],
  ['c9d_mumu', { alive: false, muKO: 1 }, 'c9d_mumu', 2], ['c10r_tamagon', { c10Down: 1 }, 'c10r_tamagon', 2], ['c10g_mold', { c10Down: 1 }, 'c10g_mold', 2],
  ['c10b_gecko', { c10Down: 1 }, 'c10b_gecko', 2], ['c10b_owl', { c10Down: 1 }, 'c10b_owl', 2], ['c10c_muscari', { c10Down: 1 }, 'c10c_muscari', 2], ['c10c_algol', { c10Down: 1 }, 'c10c_algol', 2],
  ['c10d_mirare', { c10Down: 1 }, 'c10d_mirare', 2], ['c11a_captain', { c11Down: 1 }, 'c11a_captain', 2], ['c11b_oboro', { c11bDown: 1 }, 'c11b_oboro', 2], ['c11b_keeper', { lamp11b: 'dark' }, 'c11b_keeper', 2],
  ['c11c_ace', { c11cDown: 1 }, 'c11c_ace', 2], ['c11d_mirror', { down11d: 1 }, 'c11d_mirror', 2], ['c11d_moon', { down11d: 1 }, 'c11d_moon', 2], ['c11d_queen', { c11dDown: 1 }, 'c11d_queen', 2],
  ['c12a_musa', { nanori12: 1 }, 'c12a_musa', 2], ['c12a_koji', { warn12: 1 }, 'c12a_koji', 2], ['c12a_octopus', { c12Down: 1 }, 'c12a_octopus', 2],
  ['c12b_nururi', { mad12b: 1 }, 'c12b_nururi_mad', 0], ['c12b_nyururi', { mad12b: 1 }, 'c12b_nyururi_mad', 0],
  ['c12b_uzura', { big12b: 1, neck12b: 1 }, 'c12b_uzura_big', 0], ['c12b_uzura', { big12b: 1, neck12b: 0 }, 'c12b_uzura_big', 2], ['c12b_uzura', { uDown12b: 1 }, 'c12b_uzura', 4],
  ['c12c_bubbleboy', { bDown12c: 1 }, 'c12c_bubbleboy', 2], ['c12c_waidam', { color12c: 1 }, 'c12c_waidam_blue', 0], ['c12c_waidam', { color12c: 2 }, 'c12c_waidam_yellow', 0], ['c12c_waidam', { wDown12c: 1 }, 'c12c_capsule', 0],
  ['c12d_gabryu', { warn12d: 1 }, 'c12d_gabryu', 2], ['c12d_gabryu', { sleep12d: 1 }, 'c12d_gabryu_sleep', 0], ['c13a_grincho', { lift13a: 1 }, 'c13a_grincho', 2], ['c13a_grincho', { sit13a: 1 }, 'c13a_grincho_sit', 0],
  ['c13b_franken', { charge13b: 1 }, 'c13b_franken', 2], ['c13b_franken', { stun13b: 1 }, 'c13b_franken', 4], ['c13b_franken', { sit13b: 1 }, 'c13b_franken', 6], ['c13b_dracul', { cloak13b: 1 }, 'c13b_dracul', 2], ['c13b_dracul', { bats13b: 1 }, 'c13b_dracul', 4], ['c13b_dracul', { daze13b: 1 }, 'c13b_dracul', 6], ['c13b_dracul', { hide13b: 1 }, 'c13b_dracul_hide', 0],
  ['c13c_monkey', { grab13c: 1 }, 'c13c_monkey', 2], ['c13c_witch', { spin13c: 1 }, 'c13c_witch', 2], ['c13c_witch', { weak13c: 1 }, 'c13c_witch', 4], ['c13c_witch', { fall13c: 1 }, 'c13c_witch_fall', 0],
  ['c13d_musa', { tool13d: 1 }, 'c13d_musa', 2], ['c13d_koji', { tool13d: 1 }, 'c13d_koji', 2], ['c13d_nyanji', { tool13d: 1 }, 'c13d_nyanji', 2], ['c13d_shadow', { stolenSeals: 2 }, 'c13d_shadow', 4], ['c13d_shadow', { reach13d: 1 }, 'c13d_shadow', 10], ['c13d_shadow', { flee13d: 1 }, 'c13d_shadow_flee', 0],
  ...['c10d_shard', 'c10d_shard_w', 'c10d_shard_m', 'c10d_shard_s'].flatMap((sp) => ['red', 'yellow', 'green', 'blue', 'white', 'purple'].map((v) => [sp, { c10Kind: 'gate', veil: v }, `${sp}~${v}`, 0])),
];
// 第4部 第3章: ぬけて いた ところ（名前の ついた べつの 絵）
const FORMS = [
  ...['march', 'lull', 'dance'].map((s) => ['c14a_piper', { c14aKind: 'piper', song14: s }, `c14a_piper~${s}`]),
  ['c14b_goose', { c14bKind: 'goose', shake14: 1 }, 'c14b_goose~shake'], ['c14b_egg', { egg14: 1 }, 'c14b_egg~crack'],
  ...['nabe', 'saji', 'mame'].map((s) => ['c14b_giant', { c14bKind: 'giant', tool14: s }, `c14b_giant~${s}`]), ['c14b_giant', { c14bKind: 'giant', cover14: 2 }, 'c14b_giant~sara'],
  ...['c14c_hw', 'c14c_hb', 'c14c_hl', 'c14c_hf'].map((sp) => [sp, { down14c: 1 }, `${sp}~weak`]),
  ...[[{ grow14d: 1 }, 'grow1'], [{ grow14d: 2 }, 'grow2'], [{ grow14d: 9 }, 'grow2'], [{ calm14d: 1 }, 'calm'], [{ small14d: 1 }, 'small']].map(([o, s]) => ['c14d_big', { phase14d: 'share', ...o }, `c14d_big~${s}`]),
  // 第5部 第1章・第2章 第1幕
  ...['c15a_twin', 'c15a_twin2'].flatMap((sp) => [[sp, { c15aKind: 'twin', dizzy15: 1 }, `${sp}~dizzy`], [sp, { c15aKind: 'twin', up15: 1 }, `${sp}~up`]]),
  ...[[{ naked15: 1 }, 'naked'], [{ tight15: 1 }, 'tight'], [{ shell15: 'mirror' }, 'mirror']].map(([o, s]) => ['c15a_hermit', { c15aKind: 'hermit', ...o }, `c15a_hermit~${s}`]),
  ...[[{ up15b: 1 }, 'dive'], [{ rest15b: 1 }, 'tired']].map(([o, s]) => ['c15b_wing', { c15bKind: 'wing', ...o }, `c15b_wing~${s}`]),
  ...[[{ ball15b: 1 }, 'ball'], [{ rest15b: 1 }, 'dizzy'], [{ down15b: 1 }, 'sleep']].map(([o, s]) => ['c15b_dosun', { c15bKind: 'dosun', ...o }, `c15b_dosun~${s}`]),
  ...[[{ open15c: 1 }, 'open'], [{ full15c: 1 }, 'full']].map(([o, s]) => ['c15c_cage', { c15cKind15: 'cage', ...o }, `c15c_cage~${s}`]),
  ...[[{ barrel15c: ['x'] }, 'barrel'], [{ tick15c: 1 }, 'tick'], [{ rest15c: 1 }, 'tangle'], [{ down15c: 1 }, 'run']].map(([o, s]) => ['c15c_captain', { c15cKind15: 'captain', ...o }, `c15c_captain~${s}`]),
  ...[[{ circle15d: 1 }, 'call'], [{ down15d: 1 }, 'bow']].map(([o, s]) => ['c15d_pack', { c15dKind15: 'pack', ...o }, `c15d_pack~${s}`]),
  ...[[{ open15d: 1 }, 'open'], [{ rest15d: 1 }, 'bone'], [{ roar15d: 1 }, 'roar'], [{ down15d: 1 }, 'kneel']].map(([o, s]) => ['c15d_king', { c15dKind15: 'king', ...o }, `c15d_king~${s}`]),
  ...[[{ heat16a: 'hot' }, 'hot'], [{ heat16a: 'cold' }, 'cold'], [{ rest16a: 1 }, 'calm']].map(([o, s]) => ['c16a_nobose', { c16aKind: 'nobose', ...o }, `c16a_nobose~${s}`]),
  ...[[{ crack16b: 1 }, 'crack1'], [{ crack16b: 2 }, 'crack2'], [{ crack16b: 2, down16b: 1 }, 'calm']].map(([o, s]) => ['c16b_dorodon', { c16bKind: 'dorodon', ...o }, `c16b_dorodon~${s}`]),
  ...[[{ hue16d: 'red' }, 'red'], [{ hue16d: 'blue' }, 'blue'], [{ steam16d: 1 }, 'steam'], [{ down16d: 1 }, 'calm']].map(([o, s]) => ['c16d_hiemoe', { c16dKind: 'hiemoe', ...o }, `c16d_hiemoe~${s}`]),
  // 第159回: 第3章の ボス 4体
  ...[['c17a_pikapikan', 'cleaner', { foam17: 2 }, 'foam'], ['c17a_pikapikan', 'cleaner', { rest17: 2 }, 'shine'], ['c17a_pikapikan', 'cleaner', { down17: 1 }, 'clean'], ['c17b_kazoeru', 'counter', { count17: 9 }, 'count'], ['c17b_kazoeru', 'counter', { rest17: 2 }, 'dizzy'], ['c17b_kazoeru', 'counter', { down17: 1 }, 'calm'],
    ['c17c_tsumamia', 'claw', { held17: ['a0'] }, 'hold'], ['c17c_tsumamia', 'claw', { rest17: 2 }, 'drop'], ['c17c_tsumamia', 'claw', { down17: 1 }, 'calm'], ['c17d_zeroban', 'zero', { rest17: 1 }, 'oh'], ['c17d_zeroban', 'zero', { down17: 1 }, 'calm']].map(([sp, k, o, s]) => [sp, { c17Kind: k, ...o }, `${sp}~${s}`]),
  ...[[{ quake16c: 1 }, 'quake'], [{ rest16c: 1 }, 'calm']].map(([o, s]) => ['c16c_mofu', { c16cKind: 'mofu', ...o }, `c16c_mofu~${s}`]),
  // 第6部 第1章 第1幕（錨鳴らし・船呑み）
  ...[[{ mode18: 'down' }, 'drop'], [{ mode18: 'lift', open18: 1 }, 'lift'], [{ down18: 1 }, 'down']].map(([o, s]) => ['c18a_ikari', { c18Kind: 'ikari', ...o }, `c18a_ikari~${s}`]),
  ...[[{ air18: 1 }, 'inhale'], [{ eat18: ['a0'] }, 'hold'], [{ rest18: 1 }, 'spit'], [{ down18: 1 }, 'down']].map(([o, s]) => ['c18a_funanomi', { c18Kind: 'nomi', ...o }, `c18a_funanomi~${s}`]),
  // 第6部 第1章 第2幕（綱切り・声集め）
  ...[[{ load18: { a0: 1 } }, 'hang'], [{ blade18: 1 }, 'blade'], [{ rest18: 1 }, 'dizzy'], [{ down18: 1 }, 'down']].map(([o, s]) => ['c18b_tsuna', { c18Kind: 'tsuna', ...o }, `c18b_tsuna~${s}`]),
  ...[[{ call18: 1 }, 'call'], [{ full18: 1 }, 'sing'], [{ rest18: 1 }, 'crack'], [{ down18: 1 }, 'down']].map(([o, s]) => ['c18b_koe', { c18Kind: 'koe', ...o }, `c18b_koe~${s}`]),
  // 第6部 第1章 第3幕（灯食い・ほころび。ほころびは ぬい目の 数）
  ...[[{ lamp18: 'a0' }, 'oriru'], [{ lost18: 1 }, 'mayou'], [{ down18: 1 }, 'tojiru']].map(([o, s]) => ['c18c_hikui', { c18Kind: 'hikui', ...o }, `c18c_hikui~${s}`]),
  ...[[{ gasp18: 1 }, 'suu'], [{ shut18: 1 }, 'shut'], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [{ seam18: n, need18: 8 }, `n${n}`])].map(([o, s]) => ['c18c_hokorobi', { c18Kind: 'hokorobi', ...o }, `c18c_hokorobi~${s}`]),
  // 第6部 第1章 第4幕（借り巣・息づまり・大息づまり）
  ...[[{ at18: 'futoi' }, 'fukai'], [{ at18: 'hoso' }, 'asai'], [{ fell18: 1 }, 'ochi'], [{ down18: 1 }, 'saru']].map(([o, s]) => ['c18d_karisu', { c18Kind: 'karisu', ...o }, `c18d_karisu~${s}`]),
  ...['ikizumari', 'ooiki'].flatMap((k) => [[{ aim18: 0 }, 'muku'], [{ loose18: 2 }, 'yurumu'], [{ tome18: 1 }, 'tome'], [{ down18: 1 }, 'hodoke'], ...(k === 'ooiki' ? [[{ ibiki18: 1 }, 'ibiki']] : [])].map(([o, s]) => [`c18d_${k}`, { c18Kind: k, ...o }, `c18d_${k}~${s}`])),
  // 第6部 第2章 第1幕（ねこそぎ: 食べた 数と 体力半分／ながあめ: 今の 空と 体力半分）
  ...[[{ futo19: 1 }, 'futo'], [{ futo19: 2 }, 'futo2'], [{ fast18: 1 }, 'hige'], [{ fast18: 1, futo19: 1 }, 'higefuto'], [{ fast18: 1, futo19: 2 }, 'higefuto2'], [{ down18: 1 }, 'tome']].map(([o, s]) => ['c19a_nekosogi', { c18Kind: 'nekosogi', ...o }, `c19a_nekosogi~${s}`]),
  ...[...['zaa', 'kami', 'hare'].flatMap((k) => [[{ sky19: [k, 'ko', 'ko'] }, k], [{ sky19: [k, 'ko', 'ko'], fast18: 1 }, `hiku${k}`]]), [{ sky19: ['ko', 'zaa', 'ko'], fast18: 1 }, 'hiku'], [{ down18: 1 }, 'tome']].map(([o, s]) => ['c19a_nagaame', { c18Kind: 'nagaame', ...o }, `c19a_nagaame~${s}`]),
  // 第2幕（鳴りやまず: 耳を すます・ひびく と 体力半分／くすぶり: 火の 色・せきこむ と 体力半分）。絵が 先に 入った ので、戦いの データが 入るまでは 姿の 一覧だけ
  ...(MONSTERS.c19b_nariyamazu ? [
    ...[[{ mimi19: 1 }, 'mimi'], [{ open18: 1 }, 'hibi'], [{ fast18: 1 }, 'ware'], [{ fast18: 1, mimi19: 1 }, 'waremimi'], [{ fast18: 1, open18: 1 }, 'warehibi'], [{ down18: 1 }, 'tome']].map(([o, s]) => ['c19b_nariyamazu', { c18Kind: 'nariyamazu', ...o }, `c19b_nariyamazu~${s}`]),
    ...[[{ iro19: 'aka' }, 'aka'], [{ iro19: 'shiro' }, 'shiro'], [{ open18: 1 }, 'seki'], [{ fast18: 1 }, 'oki'], [{ fast18: 1, iro19: 'aka' }, 'okiaka'], [{ fast18: 1, iro19: 'shiro' }, 'okishiro'], [{ fast18: 1, open18: 1 }, 'okiseki'], [{ down18: 1 }, 'tome']].map(([o, s]) => ['c19b_kusuburi', { c18Kind: 'kusuburi', ...o }, `c19b_kusuburi~${s}`]),
  ] : []),
];
const PLAIN = { c15c_cage: { c15cKind15: 'cage' } }; // ふだんの しるし（おりは いつも 大きい）
const SCENE = ['c17a_pikapikan~sleep', 'c15d_king~egg', 'c15c_barrel~back', 'c18c_hikui~kaji', 'c18c_hikui~kieru', 'c18c_hikui~shiro', 'c18c_hokorobi~half', 'c18b_koe~moon', 'c18b_tsuna~cut', // 場面の 絵（戦いの 姿では ない）
  ...['ikari', 'ishi'].map((k) => `c18b_load~${k}`), ...['atk', 'heal', 'def'].map((k) => `c18b_vial~${k}`)]; // 人の 頭の 上の 荷・声の びん（battle-c18b.js が じかに かく 小物）
// 家族ダンジョン: 戦いで かわるのは 主の「目を 回す」だけ
FORMS.push(...['fd_nushi', 'fd_nushi2', 'fd_kuro', 'fd_raiga', 'fd_fuuga'].map((sp) => [sp, { fdDizzy: 1 }, `${sp}~dizzy`]));
// 残りは 森の 中（追いかけっこ・鬼ごっこ。world/qv-scenes-fd*.js の 役者）で つかう 姿。下の テストで、重い 機械の 森でも かわって 見えるか 見る
const SCENE_FD = [
  ...['run', 'panic', 'tease', 'tired'].flatMap((k) => ['fd_nushi', 'fd_nushi2'].map((sp) => `${sp}~${k}`)), 'fd_nushi~fake', 'fd_mame~panic', 'fd_mame2~panic',
  ...['run', 'dash', 'laugh', 'tired'].flatMap((k) => ['fd_oni', 'fd_oni2'].map((sp) => `${sp}~${k}`)),
  'fd_yoru~run', 'fd_yoru~tired', 'fd_kuro~run', 'fd_kuro~panic', 'fd_kuro~tired', // ★4
  'fd_raiga~run', 'fd_raiga~tired', 'fd_fuuga~run', 'fd_fuuga~tired', // ★5
];
const { NOTE_COLORS } = await import('../public/js/shared/battle-c10d.js');
const foe = (sp, o) => { const { veil, ...r } = o; return { id: 'e0', species: sp, side: 'enemy', alive: true, dead: 0, slot: 0, ...r, ...(veil ? { veil10: [NOTE_COLORS.findIndex((q) => q?.id === veil)] } : {}) }; };
// どの 機械か: off … はじめから 今までの 絵・quit … とちゅうで こまかい 絵を やめた・fine … ふつうの 機械
function look(c, mode, extra = {}) {
  const s = Object.create(BattleScene.prototype);
  Object.assign(s, { c: new Map([[c.id, c]]), time: 5040, monOn: mode === 'fine', monAll: mode !== 'off', ...extra });
  return s.computeLayout()[0];
}
const keep = { battle: MONS.battle, ready: MONS.ready };
function withMons(o, f) { Object.assign(MONS, o); try { return f(); } finally { Object.assign(MONS, keep); } }
const pics = new Map();
const fineArt = (sp) => { if (!fineOf(sp)) return null; if (!pics.has(sp)) pics.set(sp, { fine: sp, width: 80, height: 80, mon: true }); return pics.get(sp); };
const ALL = { battle: (sp) => fineArt(sp), ready: () => true };

test('今までの 絵だけの 機械: 姿が かわる ボスは ぜんぶ かわった 姿が 出る（しるしが とれたら もどる）', () => {
  for (const [sp, o, art, f = 0] of [...OWN, ...FORMS.map((r) => [...r, 0])]) {
    assert.ok(MONSTERS[sp] || MONSTER_ART[sp], sp);
    assert.ok(MONSTER_ART[art] || MONSTERS[art], art);
    assert.equal(look(foe(sp, o), 'off').img, monsterCanvas(art, f), `${sp} ${JSON.stringify(o)} → ${art} ${f}`);
    assert.equal(look(foe(sp, PLAIN[sp] || {}), 'off').img, monsterCanvas(sp, 0), `${sp} ふだん`);
  }
});

test('とちゅうで こまかい 絵を やめた 機械: かわった 姿が 出る（ならぶ 場所・大きさは ふだんと 同じ）', () => {
  withMons(ALL, () => {
    for (const [sp, o, art, f] of OWN) assert.equal(look(foe(sp, o), 'quit').img, monsterCanvas(art, f), `${sp} → ${art}`);
    for (const [sp, o, art] of FORMS) {
      const a = look(foe(sp, o), 'quit'), b = look(foe(sp, PLAIN[sp] || {}), 'quit');
      assert.equal(a.img, fineArt(art), art);
      assert.equal(b.img, fineArt(sp), sp);
      for (const k of ['x', 'y', 'w', 'h']) assert.equal(a[k], b[k], `${art} ${k}`);
    }
  });
});

test('ふつうの 機械（こまかい 絵が 出て いる 間）は 今まで どおり: こまかい 姿の 絵', () => {
  withMons(ALL, () => { for (const [sp, o, art] of FORMS) { const c = foe(sp, o); assert.equal(monState(c).sp, art); assert.equal(look(c, 'fine').img, fineArt(art), art); assert.equal(look(foe(sp, PLAIN[sp] || {}), 'fine').img, fineArt(sp), sp); } });
});

test('絵が まだ・ない・かけない 時も 何かが 出て、戦いは 止まらない', () => {
  for (const [sp, o, art] of FORMS) {
    // こまかい 姿が まだ とどかない: ふだんの こまかい 姿の まま
    withMons({ battle: (n) => (n === art ? null : fineArt(n)), ready: (n) => n !== art }, () => assert.equal(look(foe(sp, o), 'quit').img, fineArt(sp), `${art} まだ`));
    // こまかい 姿が かけなかった: 今までの 絵の 姿
    withMons({ battle: (n) => (n === art ? null : fineArt(n)), ready: () => true }, () => assert.equal(look(foe(sp, o), 'quit').img, monsterCanvas(art, 0), `${art} かけない`));
    // 今までの 絵にも ない: ふだんの 絵
    const was = MONSTER_ART[art];
    delete MONSTER_ART[art];
    try { assert.equal(formOf(foe(sp, o)), ''); if (!o.down14c) assert.equal(look(foe(sp, o), 'off').img, monsterCanvas(sp, 0), `${art} ない`); } finally { MONSTER_ART[art] = was; }
  }
  // かく とちゅうで こわれる: ふだんの 絵。つぎの コマからは ためさない
  let n = 0;
  MONSTER_ART['c14a_piper~zzz'] = { ...MONSTER_ART.c14a_piper, draw() { n++; throw new Error('こわれた 絵'); } };
  try {
    const c = foe('c14a_piper', { song14: 'zzz' }), s = Object.create(BattleScene.prototype);
    Object.assign(s, { c: new Map([[c.id, c]]), time: 5040, monOn: false, monAll: false });
    for (let i = 0; i < 3; i++) assert.equal(s.computeLayout()[0].img, monsterCanvas('c14a_piper', 0));
    assert.equal(n, 1);
  } finally { delete MONSTER_ART['c14a_piper~zzz']; }
});

test('見はり: 「〜」の つく 姿の 絵は、ぜんぶ 上の 一覧に ある。わくの 大きさは ふだんの 姿と 同じ', () => {
  const seen = new Set([...[...OWN, ...FORMS].map((r) => r[2]), ...SCENE, ...SCENE_FD]);
  assert.deepEqual(Object.keys(MONSTER_ART).filter((k) => /~|_mad$/.test(k) && !seen.has(k) && (MONSTERS.c19b_nariyamazu || !/^c19b/.test(k))), []);
  for (const [sp, , art] of FORMS) assert.deepEqual(monsterBox(art), monsterBox(sp), art);
});

test('家族ダンジョンの 森: こまかい 絵を 出さない 機械でも、走る・あわてる・べーっ・へとへと が べつの 絵で、大きさは ふつうの 機械と 同じ', async () => {
  const { npcSprite } = await import('../public/js/client/field.js');
  const { fdFieldMax } = await import('../public/js/client/render/fd-art.js');
  assert.notEqual(MONS.heroes?.res, 8);
  for (const art of [...SCENE_FD, 'fd_nushi~dizzy', 'fd_nushi2~dizzy']) {
    const sp = art.split('~')[0], c = npcSprite(`mon:${art}`, 'down', 0);
    assert.equal(c, monsterCanvas(art, 0, true), art); assert.notEqual(c, npcSprite(`mon:${sp}`, 'down', 0), art);
    assert.ok(npcSprite(`mon:${art}`, 'right', 0)); // 右向き
    assert.equal(MONSTER_ART[art].field, fdFieldMax(sp), art); assert.deepEqual(monsterBox(art), monsterBox(sp), art);
  }
  assert.deepEqual(['fd_nushi', 'fd_oni2', 'fd_mame'].map(fdFieldMax), [34, 42, 20]);
  assert.deepEqual(['fd_yoru', 'fd_kuro', 'fd_raiga', 'fd_fuuga'].map(fdFieldMax), [46, 54, 50, 50]);
});
