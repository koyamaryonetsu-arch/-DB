// 第5部 第3章 第4幕の 終わり（第159回 物語の 係）※ ネタバレ注意
//   ['skyName', 名前, つけた 人] … 決まった 名前が、空に 一番 大きな 光の 字で 出る（4.6秒）
//   ['title17', { part, from, to, by, names }] … 題の 札。from の 字が 1つずつ ほどけて 星に なり、くるくる 回って、to（家族の つけた 名前）に なる → つけた 人・案を 出した 家族 → 完
// 名前は 1〜8字・どんな 字でも、画面の はばに おさまる 大きさに する。動く 物は 字の 数だけ（点めつは しない）。タップで 飛ばせるのは「完」が 出た あと
import { el } from './dom.js';

let end = null;
export function clearTitle17() { end?.(); end = null; }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 字の 大きさ（画面の はばの わりあい。n … 字の 数）
export const size17 = (n, most = 15) => `min(${Math.min(most, 84 / Math.max(1, n)).toFixed(1)}vw, ${Math.min(17, 120 / Math.max(1, n)).toFixed(1)}vh)`;

function run(g, root, body, ms) { // body … 演出。とちゅうで 片づけられても、かならず 終わる
  clearTitle17();
  document.getElementById('fx').append(root); document.body.classList.add('titling'); // 動く ボタン・目標は かくす
  if (g.script) g.script.restUntil = performance.now() + ms; // 「動けない時はここ」を 出さない（game.js の watchStuck）
  return new Promise((resolve) => {
    let gone = false;
    const fin = () => { if (gone) return; gone = true; clearTimeout(t); root.remove(); document.body.classList.remove('titling'); if (end === fin) end = null; resolve(); }, t = setTimeout(fin, ms);
    end = fin;
    Promise.resolve(body(() => gone)).then(fin, fin);
  });
}

export function skyName(g, n, by) {
  const name = el('div', { class: 'sky17-name', text: n }); name.style.fontSize = size17([...String(n)].length, 18);
  return run(g, el('div', { class: 'sky17' }, name, el('div', { class: 'sky17-by', text: by ? `名前を付けた人：${by}` : '' })), () => { g.audio.sfx('sparkle'); return wait(4600); }, 6000);
}

export function title17(g, o) {
  const to = [...String(o.to || '')], from = [...String(o.from || '')], reduce = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const spans = (l, cls) => l.map((c) => el('span', { class: cls, text: c })), a = spans(from, 'out'), b = spans(to, 'in');
  const old = el('div', { class: 't17-line' }, ...a), now = el('div', { class: 't17-line new' }, ...b); old.style.fontSize = size17(from.length, 12); now.style.fontSize = size17(to.length, 14);
  const by = el('div', { class: 't17-by' }, el('div', { text: o.by ? `名前を付けた人：${o.by}` : '' }), o.names?.length ? el('div', { text: `案を出した人：${o.names.join('・')}` }) : null), fin = el('div', { class: 't17-fin', text: '完' });
  const root = el('div', { class: 'title17' }, el('div', { class: 't17-part', text: o.part || '' }), el('div', { class: 't17-mid' }, old, now), by, fin);
  return run(g, root, async (gone) => {
    await wait(3200); if (gone()) return;
    // 1字ずつ ほどけて、星に なって 回る
    a.forEach((s, i) => { const t = (i / Math.max(1, a.length)) * Math.PI * 2, r = 24; s.style.setProperty('--x', `${(Math.cos(t) * r).toFixed(1)}vmin`); s.style.setProperty('--y', `${(Math.sin(t) * r * 0.7).toFixed(1)}vmin`); s.style.transitionDelay = `${i * 260}ms`; s.classList.add('loose'); });
    g.audio.sfx('sparkle'); await wait(reduce ? 600 : a.length * 260 + 1500); if (gone()) return;
    old.classList.add('spin'); await wait(reduce ? 200 : 2200); if (gone()) return;
    old.classList.add('gone'); b.forEach((s, i) => { s.style.transitionDelay = `${i * 170}ms`; s.classList.add('on'); }); g.audio.sfx('sparkle');
    await wait(b.length * 170 + 1700); if (gone()) return;
    by.classList.add('on'); await wait(2400); if (gone()) return;
    fin.classList.add('on'); await wait(1400); if (gone()) return;
    // だれも 話さない。曲を 聞く 間（ボタンで 先へ）
    await new Promise((r) => { let ok = false; const h = { onNav: (k) => { if (k === 'a' || k === 'b') go(); } }, go = () => { if (ok) return; ok = true; g.input.pop(h); r(); }; g.input.push(h); root.classList.add('tap'); root.addEventListener('click', go); setTimeout(go, 9000); });
    root.classList.add('bye'); await wait(1500);
  }, 45000);
}
