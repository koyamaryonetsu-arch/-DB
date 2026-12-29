// 第6部 第2章 第2幕: 手の 覚え書き（八つの 手の 形に、八つの 言葉から 1つずつ。いつでも 直せる。文字は 打たない）・会話の 窓の 手の 絵 ※ ネタバレ注意
//   持ち物の「手の覚え書き」（ui/menu.js）と、台本の ['te19']（ui/script.js）から 開く。選ぶ たびに サーバーへ { t: 'c19', k: 'te', v }（world/hand19.js）
import { el, ListMenu } from './ui/dom.js';
import { npcSprite } from './field.js';
import { TE0, WORDS19, cleanTe19, handWord } from '../shared/world/hand19.js';

const NO = ['一', '二', '三', '四', '五', '六', '七', '八'];
export function handPic(n, px = 40) { // 手の 絵（絵の 係の c18x_b19_te1〜8。まだ 無い 間は 仮の 絵）
  const s = npcSprite(`c18x_b19_te${n}`, 'down', 0), c = el('canvas', { class: 'te19-pic', 'aria-hidden': 'true' }); if (!s) return c; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); Object.assign(c.style, { width: `${px}px`, height: `${px}px`, verticalAlign: 'middle', marginRight: '0.4em', imageRendering: 'auto' }); return c;
}
export function handRow(list) { return el('div', { class: 'te19-row', style: { position: 'absolute', right: '10px', bottom: 'calc(100% - 8px)', display: 'flex', pointerEvents: 'none' } }, ...list.map((n) => handPic(n, 48))); } // 会話の 窓の 右上の ふち（窓の 中に おくと、たての 画面で 文の はばが せまく なる）
export const te19Row = (c) => (cleanTe19(c?.te19) ? { html: '手の覚え書き<span class="tag gold">大事</span>', label: '手の覚え書き', value: 'te19', key: true, te19: true } : null);
export const TE19_NOTE = '手の形と、当ててみた言葉。\nいつでも、選び直せる。';

function win(g, title, items, o) { // えらんだ value（やめたら null）
  return new Promise((resolve) => {
    const sfx = (x) => g.audio?.sfx(x), done = (v) => { m.blur(); back.remove(); box.remove(); resolve(v); };
    const back = el('div', { class: 'modal-back', style: { zIndex: 8 }, onclick: () => { sfx('cancel'); done(null); } });
    const box = el('div', { class: 'win panel center-panel te19-win', style: { width: 'min(94vw, 460px)', zIndex: 9, background: 'var(--win-solid)' } }, el('div', { class: 'small gold' }, ...title));
    const m = new ListMenu(g.input, { items, cols: 2, fit: true, sound: sfx, back: o.back, start: o.start, onSelect: (it) => done(it.value), onCancel: () => done(null) }); box.append(m.root); document.getElementById('ui').append(back, box); m.focus();
  });
}
export async function openTe19(g) { // とじたら おわる
  let te = cleanTe19(g.me?.te19) || TE0, at = 0;
  for (;;) {
    const n = await win(g, ['手の覚え書き（直したい形を選ぶ）'], NO.map((q, i) => ({ icon: () => handPic(i + 1, 36), label: te[i] === '0' ? '〔まだ〕' : WORDS19[te[i] - 1], value: i + 1 })), { back: '閉じる', start: at }); if (!n) return; at = n - 1;
    const v = await win(g, [handPic(n, 52), 'この形は？'], [...WORDS19.map((w, i) => ({ label: w, value: i + 1 })), { label: 'まだ、分からない', value: 9 }], { back: 'もどる', start: te[n - 1] === '0' ? 0 : te[n - 1] - 1 }); if (!v) continue;
    te = te.slice(0, n - 1) + (v === 9 ? 0 : v) + te.slice(n); if (g.me) g.me.te19 = te; g.net.send({ t: 'c19', k: 'te', v: te });
  }
}
export { handWord };
