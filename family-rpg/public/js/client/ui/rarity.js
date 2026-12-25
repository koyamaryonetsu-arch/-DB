// ★（強さ）と レア度（めずらしさ）を 名前に 出す（第31回 C・第35回）
//   ★の 数 … 強さ（shared/data/rare-loot.js の starsOf。店で 買える 品は ★1、店では 買えない 品は ランクで ★2〜★5）
//   名前の 色 … めずらしさ（rarityOf。css の .rar.r1〜.r5: 緑・青・紫・オレンジ・金と にじ）
//   店で 買える 品（★1・色なし）は、一覧が ★だらけに ならない ように 名前だけ（★は 説明の「強さ ★（ランク3）」に 出る）
//   rareNameHtml … メニュー・装備・店で 売る 一覧の 名前
//   paintRare    … 会話の まど（宝箱を 開けた・ごほうび）と 戦いの けっかの 文の 中の 名前に 色と ★を つける
import { ITEMS } from '../../shared/data/items.js';
import { rarityOf, starsOf } from '../../shared/data/rare-loot.js';
import { el as mk, esc } from './dom.js';
import { gearIcon } from '../render/gear-icon.js';

// ───────────── 第144回: 名前の 左の 小さい 装備の 絵 ─────────────
//   rowIcon(id) … 一覧の 行（ListMenu の icon）に わたす。装備で ない 物は null（絵なし）
//   会話・戦いの けっかの「〇〇を手に入れた！」の 文にも（paintRare）
const GEAR = new Set(['weapon', 'armor', 'shield', 'head', 'acc']);
const CSS = '.gi { display: inline-block; width: 28px !important; height: 28px !important; margin: -6px 5px -6px 0; vertical-align: middle; object-fit: contain; }';
const giCss = () => { if (!document.getElementById('gi-css')) document.head.append(mk('style', { id: 'gi-css', text: CSS })); };
export function smallIcon(id) {
  if (typeof document === 'undefined' || !GEAR.has(ITEMS[id]?.type)) return null;
  giCss();
  const im = gearIcon(id, 28);
  im?.classList.add('gi');
  return im;
}
export const rowIcon = (id) => (GEAR.has(ITEMS[id]?.type) ? () => smallIcon(id) || '' : null);

// 一覧に 装備と 道具が まざる 時: 絵の ない 道具にも 同じ はばの すきまを 入れて、名前の 左を そろえる（店・預かり所）
const gap = () => { giCss(); return mk('span', { class: 'gi' }); };
export const rowIcons = (ids) => (ids.some((id) => GEAR.has(ITEMS[id]?.type)) ? (id) => rowIcon(id) || gap : rowIcon);

export const starText = (n) => '★'.repeat(Math.max(0, n || 0));
const span = (r, s, nameHtml) => `<span class="rar r${r}">${nameHtml}<span class="rs">${starText(s)}</span></span>`;
// 名前に 色と ★を つける 品か（店で 買える 品・装備で ない 物は つけない）
const mark = (id) => {
  const r = rarityOf(id);
  return r ? { r, s: starsOf(id) } : null;
};

// 名前（esc 済みの HTML）。レア度が なければ そのまま
export function rareNameHtml(id, name = ITEMS[id]?.name ?? id) {
  const m = mark(id);
  return m ? span(m.r, m.s, esc(name)) : esc(name);
}

// 文の 中の レアな 装備の 名前（長い 名前から さがす。きたえた「+2」も いっしょに）
let RE = null;
let BY_NAME = null;
function build() {
  if (RE) return;
  BY_NAME = new Map();
  for (const [id, it] of Object.entries(ITEMS)) {
    if (!it || it.base) continue;
    const m = mark(id);
    if (m && it.name && !BY_NAME.has(it.name)) BY_NAME.set(it.name, m);
  }
  const names = [...BY_NAME.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  RE = names.length ? new RegExp(`(${names.join('|')})(\\+\\d+)?`, 'g') : null;
}
export function hasRareName(text) {
  build();
  if (!RE || !text) return false;
  RE.lastIndex = 0;
  const ok = RE.test(String(text));
  RE.lastIndex = 0;
  return ok;
}
// ───── 人・仲間・土地・相棒の 名前の 中では、色・★・小さい 絵を つけない ─────
//   「アレキサンダー丸」の 中の「サンダー」（装備）など。名前の 中に 装備の 名前が ない 時は、何も かわらない
//   useNames(() => [名前, …]) … 今 いる 人たちの 名前の もらい方（ui/script.js が 入れる）
let namesOf = () => [];
export const useNames = (f) => { namesOf = f || (() => []); };
// 画面が もって いる 名前（me … 自分・party・players・land … 家族が つけた 名前）
export function gameNames(g, land) {
  const L = [...Object.values(land?.names || {}), land?.buddy].filter(Boolean);
  return [g?.me?.name, ...[...(g?.me?.companions || []), ...(g?.me?.storage || [])].map((x) => x?.char?.name),
    ...[...(g?.party?.members || []), ...(g?.party?.supports || []), ...(g?.players || [])].map((x) => x?.name || x?.char?.name),
    ...L.flatMap((e) => [e.n, e.by, e.alt?.n, e.alt?.by])];
}
let GEAR_NAMES = null;
// 文の 中の、守る 名前の ある 所 [はじめ, おわり]。同じ 所から 始まる 装備の 名前の 方が 長ければ、装備
//   名前が 装備と ぴったり 同じ 人は、手に入れた・持って いた などの 文では 装備と みる
function nameSpans(full) {
  GEAR_NAMES ||= [...new Set(Object.values(ITEMS).filter((it) => it && !it.base && it.name && (GEAR.has(it.type) || BY_NAME?.has(it.name))).map((it) => it.name))];
  const own = GAIN.test(full) || /持って|装備/.test(full);
  const names = [...new Set(namesOf().filter((n) => typeof n === 'string' && n && full.includes(n)))].filter((n) => GEAR_NAMES.some((q) => (q === n ? !own : n.includes(q))));
  if (!names.length) return [];
  const set = new Set(names), all = [...new Set([...names, ...GEAR_NAMES.filter((q) => full.includes(q))])].sort((a, b) => b.length - a.length || set.has(b) - set.has(a));
  const re = new RegExp(all.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  return [...full.matchAll(re)].filter((m) => set.has(m[0])).map((m) => [m.index, m.index + m[0].length]);
}
// 文を HTML に（レアな 名前に 色と ★）。full … 1文字ずつ 出す 時の さいごまでの 文（名前の とちゅうでも ★を 出さない）
export function rareTextHtml(text, full = text) {
  build();
  const t = String(text ?? ''), spans = nameSpans(String(full ?? ''));
  if (!spans.length) return paintHtml(t);
  let out = '', at = 0;
  for (const [a, b] of spans) {
    if (a >= t.length) break;
    out += `${paintHtml(t.slice(at, a))}<span class="hname">${esc(t.slice(a, b))}</span>`;
    at = b;
  }
  return out + paintHtml(t.slice(at));
}
function paintHtml(text) {
  const s = esc(text);
  if (!RE) return s;
  return s.replace(RE, (m, nm, plus) => {
    const k = BY_NAME.get(nm);
    return span(k.r, k.s, `${nm}${plus || ''}`);
  });
}
// 「〇〇を手に入れた！」などの 文の 中の 装備（店の 品も）: 名前の 左に 小さい 絵。el の 中の 文字を さがして 入れる
const GAIN = /手に入れた|もらった|拾った|見つけた|落とした|受け取った|完成した|届いた|買った/;
let ALL = null;
let ID_OF = null;
function gainIcons(el, full) {
  if (!GAIN.test(full) || !el.querySelectorAll) return;
  if (!ALL) {
    ID_OF = new Map();
    for (const [id, it] of Object.entries(ITEMS)) if (it && !it.base && it.name && GEAR.has(it.type) && !ID_OF.has(it.name)) ID_OF.set(it.name, id);
    ALL = new RegExp([...ID_OF.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'));
  }
  const kept = el.gainIcons || (el.gainIcons = new Map()); // 1文字ずつ 出す 間も 同じ 絵を 使う（ちらつかせない）
  const walk = document.createTreeWalker(el, 4);
  const spots = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const m = !n.parentNode?.classList?.contains('hname') && ALL.exec(n.data); // 名前の 中は 見ない
    if (m) spots.push([n, m]);
  }
  for (const [n, m] of spots) {
    const id = ID_OF.get(m[0]);
    if (!kept.has(id)) kept.set(id, smallIcon(id));
    const im = kept.get(id);
    if (im) (m.index ? n.splitText(m.index) : n).before(im);
  }
}
// el の 文を text に（レアな 名前が なければ ふつうの textContent）
// full … 1文字ずつ 出す 時の さいごまでの 文
export function paintRare(el, text, full = text) {
  if (!el) return;
  if (hasRareName(text) || nameSpans(String(full ?? '')).length) el.innerHTML = rareTextHtml(text, full);
  else el.textContent = text ?? '';
  if (text) gainIcons(el, String(full));
}
