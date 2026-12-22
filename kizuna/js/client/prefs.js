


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


export function applyBattlePrefs() {
const b = document.body;
for (const k of ['s', 'm', 'l']) b.classList.toggle(`bf-${k}`, battleFontPref() === k);
for (const n of [1, 2, 3]) b.classList.toggle(`bd-${n}`, battleDensityPref() === n);
}


export function gearSortPref() {
const v = get('kizuna_gsort', 'got');
return ['got', 'power'].includes(v) ? v : 'got';
}
export function setGearSortPref(v) {
set('kizuna_gsort', v === 'power' ? 'power' : 'got');
}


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

export function uiFontFamily() {
return { gothic: 'KizunaGothic', round: 'KizunaRound', dot: 'KizunaDot' }[uiFontPref()];
}


export function rosterSortPref() {
const v = get('kizuna_rsort', 'got');
return ['got', 'kind', 'level'].includes(v) ? v : 'got';
}
export function setRosterSortPref(v) {
set('kizuna_rsort', ['got', 'kind', 'level'].includes(v) ? v : 'got');
}

const STORAGE_SORT_KEYS = ['got', 'race', 'rank', 'level'];
export function storageSortPref() {
const v = get('kizuna_ssort', 'got');
return STORAGE_SORT_KEYS.includes(v) ? v : 'got';
}
export function setStorageSortPref(v) {
set('kizuna_ssort', STORAGE_SORT_KEYS.includes(v) ? v : 'got');
}
