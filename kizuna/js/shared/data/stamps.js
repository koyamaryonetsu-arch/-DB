





import { earnedOf } from './missions.js?v=a8f9a6908581';

export const STAMP_SLOTS = 12; // いくつまで
export const STAMP_LEN = 12; // 1つの 長さ（world.js の onChat の slice と おなじ）


export const DEFAULT_STAMPS = Object.freeze([
'よろしく！', 'ありがとう！', '行くよー！', '助けて！', '待ってて！', 'やったね！', 'おつかれさま', 'ご飯だよ〜',
'ナイス！', 'レベル上がった！', 'ボス行こう！', '宝箱あった！',
]);


export const STAMP_PRESETS = Object.freeze([
{ name: 'あいさつ', list: ['おはよう！', 'こんにちは！', 'こんばんは！', 'おやすみ〜', 'よろしく！', 'ありがとう！', 'ごめんね', 'おつかれさま', 'ただいま！', 'おかえり！'] },
{ name: 'お願い', list: ['助けて！', '待ってて！', '回復して〜', '手伝って！', 'こっち来て！', '先に行ってて', 'ちょっと休憩', '少し待って'] },
{ name: '気持ち', list: ['やったね！', 'すごい！', 'ナイス！', 'うれしい！', 'えーっ！', 'ドキドキ…', 'こわいよ〜', 'わーい！', 'いいね！', 'ねむい…'] },
{ name: '家族', list: ['ご飯だよ〜', 'おふろ空いたよ', 'ねるよー', '宿題終わった？', '歯磨いた？', 'おやつあるよ', '出かけるよー', '今行く！', '明日も遊ぼう！'] },
{ name: 'ゲーム', list: ['行くよー！', 'レベル上がった！', 'ボス行こう！', '宝箱あった！', '回復するね', '作戦会議！', '一緒に行こう', '勝ったよ！', 'にげよう！', '町にもどろう', 'セーブしてね'] },
]);


export function stampPresetsOf(c) {
const got = earnedOf(c).map((m) => m.stamp);
return got.length ? [...STAMP_PRESETS, { name: '家族ミッション', list: got }] : STAMP_PRESETS;
}


const HIDDEN = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;


export function cleanStampText(v) {
if (typeof v !== 'string') return '';
let s = v.replace(HIDDEN, '').trim().slice(0, STAMP_LEN);

if (/[\ud800-\udbff]$/.test(s)) s = s.slice(0, -1);
return s.trim();
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);


export function stampsOf(c) {
const list = Array.isArray(c?.stamps) ? c.stamps.map(cleanStampText).filter(Boolean).slice(0, STAMP_SLOTS) : [];
return list.length ? list : DEFAULT_STAMPS.slice();
}


export const STAMP_EDIT = '__edit';
export function stampMenuItems(c) {
return [...stampsOf(c).map((s) => ({ label: s, value: s })), { label: 'スタンプを変える', value: STAMP_EDIT, cls: 'stamp-edit' }];
}



export function setStamps(c, list) {
if (!Array.isArray(list) || !list.length || list.length > STAMP_SLOTS) return { ok: false, text: 'スタンプを変えられなかった' };
const out = [];
for (const v of list) {
if (typeof v !== 'string' || v.length > STAMP_LEN * 2) return { ok: false, text: 'スタンプを変えられなかった' };
const s = cleanStampText(v);
if (!s || s !== v.replace(HIDDEN, '').trim()) return { ok: false, text: 'スタンプを変えられなかった' };
out.push(s);
}
if (same(out, DEFAULT_STAMPS)) delete c.stamps;
else c.stamps = out;
return { ok: true, text: '' };
}


export function cleanStamps(c) {
if (!c || typeof c !== 'object' || c.stamps === undefined) return;
const list = Array.isArray(c.stamps) ? c.stamps.map(cleanStampText).filter(Boolean).slice(0, STAMP_SLOTS) : [];
if (!list.length || same(list, DEFAULT_STAMPS)) delete c.stamps;
else c.stamps = list;
}



export function putStamp(list, i, text) {
const s = cleanStampText(text);
const out = list.slice();
if (!s) return out;
if (i >= 0 && i < out.length) out[i] = s;
else if (out.length < STAMP_SLOTS) out.push(s);
return out;
}

export function dropStamp(list, i) {
if (list.length <= 1 || i < 0 || i >= list.length) return list.slice();
return list.filter((_, k) => k !== i);
}

export function moveStamp(list, i, d) {
const j = i + d;
const out = list.slice();
if (i < 0 || i >= out.length || j < 0 || j >= out.length) return out;
[out[i], out[j]] = [out[j], out[i]];
return out;
}
