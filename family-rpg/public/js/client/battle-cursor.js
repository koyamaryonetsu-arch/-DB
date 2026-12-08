// 第119回 R7: 戦いの カーソルを おぼえる（家族の 声 2026-12-08「技を使ったら次のターンもその技の位置を記憶しておいて」）
//   ・いちばん 上の コマンド（戦う・呪文・特技・道具 …）… キャラごとに 前に えらんだ 物（kizuna_bcmd）
//   ・技の 一覧（呪文・特技。★お気に入り・ほかの技の タブ）… キャラ・呪文／特技ごとに 前に 使った タブと 技と 何番め（kizuna_bused）
//     つぎに 開くと その タブ・その 技（スクロールは 前の 見え方。client/battle.js の lastScroll）
//   ・合体技・魔法剣 … キャラごとに 前に えらんだ 技（client/battle.js の lastPick / rememberPick の 'dual'・'mahouken'）
//   キャラは charId（家族・仲間 それぞれ）。localStorage なので 戦いを またいでも のこる（その 機械ごと）
//   技が 一覧から 消えた（使わない に した・転職 など）時は 前の 番号に 近い 行、タブが 消えた 時は ふだんの はじめの タブ
const CMD_KEY = 'kizuna_bcmd';
const USED_KEY = 'kizuna_bused';

const who = (a) => String(a?.charId || a?.id || '');

function load(key) {
  try { return JSON.parse(globalThis.localStorage?.getItem(key) || '{}') || {}; } catch { return {}; }
}
function save(key, k, v) {
  try {
    const m = load(key);
    m[k] = v;
    globalThis.localStorage?.setItem(key, JSON.stringify(m));
  } catch { /* */ }
}

// 作戦（番を 使わない）は おぼえない
const NO_CMD = new Set(['tactics']);

export function lastCmd(a) {
  return load(CMD_KEY)[who(a)] || null;
}
export function rememberCmd(a, value) {
  if (!a || typeof value !== 'string' || NO_CMD.has(value)) return;
  save(CMD_KEY, who(a), value);
}

// いちばん 上の コマンドの はじめの カーソル（前の コマンドが 今 えらべる 時だけ。ない 時は -1 … ふだんの 先頭）
export function cmdStart(items, value) {
  if (!value) return -1;
  return items.findIndex((it) => it && !it.header && !it.disabled && it.value === value);
}

// page … 'spell' | 'skill'
export function lastUsed(a, page) {
  const v = load(USED_KEY)[`${who(a)}:${page}`];
  return v && typeof v.tab === 'string' ? v : null;
}
export function rememberUsed(a, page, tab, value, idx) {
  if (!a || !tab) return;
  save(USED_KEY, `${who(a)}:${page}`, { tab, value, idx: Number.isFinite(idx) ? idx : -1 });
}

// 前に 使った 技の タブ（今の 一覧に その タブが ある 時だけ。ない 時は null … ふだんの はじめの タブ）
export function usedTab(tabs, used) {
  return used && (tabs || []).some((t) => t.id === used.tab) ? used.tab : null;
}

// 技の 一覧の はじめの カーソル: 前の 技 → ない 時は 前の 番号に 近い 行（見出しは とばす）→ -1（先頭）
//   MP が たりない（灰色）でも 前の 技に おく（えらべないが 場所は わかる）
export function pickStart(items, value, idx = -1) {
  if (value != null) {
    const i = items.findIndex((it) => it && !it.header && it.value === value);
    if (i >= 0) return i;
  }
  if (!(idx >= 0) || !items.length) return -1;
  const near = Math.min(idx, items.length - 1);
  for (let d = 0; d < items.length; d++) {
    for (const j of [near - d, near + d]) if (j >= 0 && j < items.length && !items[j]?.header) return j;
  }
  return -1;
}
