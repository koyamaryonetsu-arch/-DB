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
// 文を HTML に（レアな 名前に 色と ★）
export function rareTextHtml(text) {
  build();
  const s = esc(String(text ?? ''));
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
    const m = ALL.exec(n.data);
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
  if (hasRareName(text)) el.innerHTML = rareTextHtml(text);
  else el.textContent = text ?? '';
  if (text) gainIcons(el, String(full));
}
