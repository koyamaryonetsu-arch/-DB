// この 機械だけの 見ための 設定（localStorage）
// 戦いの 文字の 大きさ（s・m・l）と、戦いの コマンドの 数（1 少なめ・2 ふつう・3 多め）

const get = (k, d) => {
  try { return localStorage.getItem(k) || d; } catch { return d; }
};
const set = (k, v) => {
  try { localStorage.setItem(k, v); } catch { /* */ }
};

export function battleFontPref() {
  const v = get('kizuna_bfont', 'm');
  return ['s', 'm', 'l'].includes(v) ? v : 'm';
}

export function battleDensityPref() {
  const v = Number(get('kizuna_bdense', '2'));
  return [1, 2, 3].includes(v) ? v : 2;
}

export function setBattleFontPref(v) {
  set('kizuna_bfont', v);
  applyBattlePrefs();
}

export function setBattleDensityPref(v) {
  set('kizuna_bdense', String(v));
  applyBattlePrefs();
}

// body に しるしを つける（CSS で 大きさと 列の 数が かわる）
export function applyBattlePrefs() {
  const b = document.body;
  for (const k of ['s', 'm', 'l']) b.classList.toggle(`bf-${k}`, battleFontPref() === k);
  for (const n of [1, 2, 3]) b.classList.toggle(`bd-${n}`, battleDensityPref() === n);
}

// 装備を えらぶ まどの ならび: got（入手順）/ power（強さ順）。shared/equip-plan.js の GEAR_SORTS
export function gearSortPref() {
  const v = get('kizuna_gsort', 'got');
  return ['got', 'power'].includes(v) ? v : 'got';
}
// 第144回: 入手順の むき（道具・装備・見た目装備・闘技場の 貸し出しで 同じ）。はじめは 新しい 物が 上。もう一度 選ぶと 逆
export const gotOldPref = () => get('kizuna_gotdir', 'new') === 'old';
export const setGotOldPref = (old) => set('kizuna_gotdir', old ? 'old' : 'new');
// 選んで いる「入手順」の ボタンの 字（むきが 分かる ように）
export const gotLabel = (name) => `${name} ${gotOldPref() ? '▲古い' : '▼新しい'}`;
// 見た目装備の ならび（shared/gear-sort.js の LOOK_SORTS）
export const lookSortPref = () => get('kizuna_lsort', 'got');
export const setLookSortPref = (v) => set('kizuna_lsort', v);
export function setGearSortPref(v) {
  set('kizuna_gsort', v === 'power' ? 'power' : 'got');
}

// 字の形: gothic（くっきり・ふだん）/ round（丸ゴシック）/ dot（ドット）
export const UI_FONTS = { gothic: 'ゴシック', round: '丸ゴシック', dot: 'ドット' };
export function uiFontPref() {
  const v = get('kizuna_font', 'gothic');
  return UI_FONTS[v] ? v : 'gothic';
}
export function setUiFontPref(v) {
  set('kizuna_font', v);
  applyUiFont();
}
export function applyUiFont() {
  const f = uiFontPref();
  document.body.classList.toggle('dot-font', f === 'dot');
  document.body.classList.toggle('round-font', f === 'round');
}
// キャンバスに 書く 字の なまえ
export function uiFontFamily() {
  return { gothic: 'KizunaGothic', round: 'KizunaRound', dot: 'KizunaDot' }[uiFontPref()];
}

// 酒場で 待っている 仲間の ならび: got（仲間に なった じゅん）/ kind（種類）/ level（レベル）。shared/roster-sort.js
export function rosterSortPref() {
  const v = get('kizuna_rsort', 'got');
  return ['got', 'kind', 'level'].includes(v) ? v : 'got';
}
export function setRosterSortPref(v) {
  set('kizuna_rsort', ['got', 'kind', 'level'].includes(v) ? v : 'got');
}
// 魔物預かり所の 一覧の ならび: got（預けた じゅん）/ race（種族）/ rank（ランク）/ level（レベル）。shared/storage-view.js（H 係）
const STORAGE_SORT_KEYS = ['got', 'race', 'rank', 'level'];
export function storageSortPref() {
  const v = get('kizuna_ssort', 'got');
  return STORAGE_SORT_KEYS.includes(v) ? v : 'got';
}
export function setStorageSortPref(v) {
  set('kizuna_ssort', STORAGE_SORT_KEYS.includes(v) ? v : 'got');
}
