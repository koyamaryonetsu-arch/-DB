// 家族ダンジョンの 一覧（絵の ある 大きな 札）。ダンジョンを 選ぶ・★を 選ぶ（world/family-dungeon.js の pick）
//   p.rows: [{ name, line, art … 魔物の 絵, star … クリアした ★ / of, done, best … いちばん 速い タイム, mid … 続きが ある, cut … line を 折る まとまり, off … まだ（？？？）}]・さいごの 行は やめる／もどる
import { el, ListMenu } from './dom.js';
import { LOW } from './land-css.js';
import { pickMys } from '../render/mystery-pick.js';
import { personArt, personFine } from '../battle-mon-state.js';

// @media … スマホの 横持ち: ★3つと「やめる」を 送らずに 見せる（ベストタイムは ★の 行の 右。行を ふやさない）
//   portrait の @media … 低い 縦の 画面（360×640）: ★3つと「やめる」が、文字「大」でも 切れずに 入る ように、すきまだけ つめる
const CSS = `
.fd-pop { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(calc(100% - 16px), 620px); max-height: calc(100% - 16px - var(--safe-t) - var(--safe-b)); display: flex; flex-direction: column; background: var(--win-solid); padding: 0.7em 0.8em 0.8em; }
.fd-pop h2 { flex: none; margin: 0 0 0.45em; text-align: center; font-size: 1.3em; color: #fff; letter-spacing: 0.04em; }
.fd-pop .menu.fd-rows { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5em; margin: 0; }
.fd-pop .menu .item.fd-row { flex: none; min-height: 4.6em; padding: 0.35em 0.6em; border: 2px solid rgba(255, 255, 255, 0.3); border-radius: 12px; background: rgba(255, 255, 255, 0.07); }
.fd-pop .menu .item.fd-row .l { flex: 1; min-width: 0; display: flex; align-items: center; gap: 0.8em; white-space: normal; }
.fd-pop .menu .item.fd-row.sel { border-color: var(--accent); background: rgba(255, 214, 107, 0.18); }
.fd-pop .menu .item.fd-row.off { border-style: dashed; color: var(--muted); }
.fd-pop .menu .item.fd-row.end { min-height: 2.8em; }
.fd-pop .menu .item.fd-row.end .l { justify-content: center; }
.fd-pop .fd-ic { flex: none; width: 4.4em; height: 4.4em; display: flex; align-items: center; justify-content: center; border-radius: 10px; background: linear-gradient(#8fd6ff, #a6e07a); font-size: 1em; overflow: hidden; }
.fd-pop .fd-ic canvas { max-width: 108%; max-height: 108%; }
.fd-pop .fd-ic.mys { width: 5.9em; background: none; } .fd-pop .fd-ic.mys canvas { width: 100%; }
.fd-pop .fd-ic.q { background: rgba(255, 255, 255, 0.1); font-size: 1em; font-weight: bold; color: #fff; }
.fd-pop .fd-ic.q span { font-size: 2em; }
.fd-pop .fd-t { min-width: 0; line-height: 1.4; }
.fd-pop .fd-n { font-weight: bold; font-size: 1.12em; color: #fff; }
.fd-pop .fd-s { color: #ffd23f; letter-spacing: 0.08em; margin-left: 0.4em; }
.fd-pop .fd-m { display: inline-block; margin-left: 0.6em; padding: 0 0.5em; border: 1px solid #9fe3ff; border-radius: 6px; color: #9fe3ff; font-size: 0.8em; font-weight: normal; }
.fd-pop .fd-l { font-size: 0.92em; } .fd-pop .fd-l .cut { display: inline-block; margin-right: 1em; }
.fd-pop .fd-b { font-size: 0.84em; color: #9fe3ff; }
.fd-pop .fd-q { flex: none; text-align: center; margin-top: 0.4em; }
@media (orientation: portrait) and (max-height: 720px) {
  .fd-pop { padding: 0.45em 0.7em 0.55em; }
  .fd-pop h2 { margin-bottom: 0.3em; }
  .fd-pop .menu.fd-rows { gap: 0.35em; }
  .fd-pop .menu .item.fd-row { padding-top: 0.25em; padding-bottom: 0.25em; }
}
@media ${LOW} {
  .fd-pop { padding: 0.45em 0.7em 0.5em; }
  .fd-pop h2 { margin-bottom: 0.25em; font-size: 1.1em; }
  .fd-pop .menu.fd-rows { gap: 0.3em; }
  .fd-pop .menu .item.fd-row { min-height: 3.5em; padding: 0.15em 0.6em; }
  .fd-pop .menu .item.fd-row.end { min-height: 2.1em; }
  .fd-pop .fd-ic { width: 3.2em; height: 3.2em; }
  .fd-pop .fd-ic.q span { font-size: 1.6em; }
  .fd-pop .fd-row:not(.end) .fd-t { flex: 1; display: grid; grid-template-columns: auto auto; justify-content: space-between; align-items: baseline; }
  .fd-pop .fd-l { grid-row: 2; grid-column: 1 / -1; }
}`;
function css() { if (!document.getElementById('fd-pop-css')) document.head.append(el('style', { id: 'fd-pop-css', text: CSS })); }
function icon(art) {
  const w = el('span', { class: 'fd-ic' }), put = () => { const c = personArt({ mon: art }), d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); w.replaceChildren(d); };
  put();
  if (!personFine({ mon: art })) { let n = 0; const t = setInterval(() => { put(); if (personFine({ mon: art }) || ++n > 20 || !w.isConnected) clearInterval(t); }, 300); }
  return w;
}
const copy = (c) => { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; };
function row(r) {
  const star = r.of ? '★'.repeat(r.star || 0) + '☆'.repeat(r.of - (r.star || 0)) : r.done ? 'クリア' : '';
  return el('span', { class: 'l', style: { padding: 0 } }, r.off ? el('span', { class: 'fd-ic q' }, el('span', { text: '？' })) : r.mys ? el('span', { class: 'fd-ic mys' }, copy(pickMys(r.mys[0], r.mys[1], 176, 132))) : r.art ? icon(r.art) : null,
    el('span', { class: 'fd-t' }, el('div', { class: 'fd-n' }, r.name, star ? el('span', { class: 'fd-s', text: star }) : null, r.mid ? el('span', { class: 'fd-m', text: '途中' }) : null), el('div', { class: 'fd-l' }, r.cut ? r.cut.map((t) => el('span', { class: 'cut', text: t })) : String(r.line || '').split(/(?=　めやす)/).map((t, i, l) => (i ? el('span', { style: { display: 'inline-block', whiteSpace: 'nowrap' }, text: t.slice(1) }) : l[1] ? `${t}　` : t))), r.best ? el('div', { class: 'fd-b', text: `ベストタイム ${r.best}` }) : null));
}
export function fdPop(sp, p, title, options, spectator, who) {
  const g = sp.game;
  css();
  return new Promise((resolve) => {
    const box = el('div', { class: 'win fd-pop' }, el('h2', { text: title })), last = options.length - 1;
    let menu = null, timer = null;
    document.body.classList.add('big-choice');
    const finish = (v) => { clearTimeout(timer); menu?.blur(); g.input.pop(watch); box.remove(); document.body.classList.remove('big-choice'); if (sp.popClose === close) sp.popClose = null; resolve(v); };
    const close = () => finish(last), watch = { onNav: (a) => { if (a === 'a' || a === 'b') finish(0); } };
    sp.popClose = close;
    if (spectator) {
      box.append(el('div', { class: 'menu fd-rows' }, ...p.rows.map((r) => el('div', { class: `item fd-row${r.off ? ' off' : ''}` }, row(r)))), el('div', { class: 'fd-q muted', text: `（${who || '家族'}が選んでいます…）` }));
      document.getElementById('ui').append(box);
      g.input.push(watch);
      timer = setTimeout(() => finish(0), 6000);
      return;
    }
    menu = new ListMenu(g.input, {
      items: options.map((o, i) => (p.rows[i] ? { value: i, label: o, node: () => row(p.rows[i]), cls: `fd-row${p.rows[i].off ? ' off' : ''}` } : { value: i, label: o, cls: 'fd-row end' })),
      className: 'fd-rows', sound: (s) => g.audio.sfx(s), back: null,
      onSelect: (it) => finish(it.value), onCancel: () => { g.audio.sfx('cancel'); finish(last); },
    });
    box.append(menu.root);
    document.getElementById('ui').append(box);
    menu.focus();
  });
}
