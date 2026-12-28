// 第150回: 名前をつける 画面（第5部。台本の ['nameLand', かぎ, …] と ['landShown', …]。サーバーは shared/world/land.js）
//   うしろに 見つけた 所の けしきが そのまま 見える（窓は 下だけ）。まん中の 木の 立て札に、えらんだ 名前が その場で 書かれる
//   ・案 3つ（おす だけ）・ほかの 案・自分で 書く（今の 名前の 入力 askText。コントローラーは カナの 文字ばん）→「これに決める」
//   ・タップ・マウス・キーボード・コントローラーの どれでも（ListMenu）
//   ・いっしょに 見て いる 家族には「○○が、名前を考えている…」の 小さな 立て札（次の 場面で 消える）
import { el, ListMenu, askText } from './dom.js';
import { LAND, NAME_MAX, cleanLandName, landIdeas, landName, pairIdea, joinPair } from '../../shared/land-names.js';
import { npcSprite } from '../field.js';

// 相棒・花・虫・魚は 絵も 出す（場所は うしろの けしき）
const picOf = (key) => (key === 'buddy' ? 'c15_buddy' : key.startsWith('d_') ? `c15ax_${key.slice(2)}` : key.startsWith('e_') ? `c16sx_${key.slice(2)}` : null);
function picture(key) {
  const kind = picOf(key);
  if (!kind) return null;
  let src = null;
  try { src = npcSprite(kind, 'down', 0); } catch { /* 絵が まだ */ }
  if (!src) return null;
  const c = el('canvas', { class: 'land-pic' });
  const r = src.res || 1;
  c.width = src.width;
  c.height = src.height;
  c.getContext('2d').drawImage(src, 0, 0);
  const k = Math.max(2, Math.min(5, Math.floor(110 / (Math.max(src.width, src.height) / r))));
  c.style.width = `${(src.width / r) * k}px`;
  c.style.height = `${(src.height / r) * k}px`;
  return c;
}
// 場所 … 木の 立て札／相棒 … 首かざりの 名札（ひもと 貝の 玉）／発見帳の 物 … 紙の ふだ。名前が かわるたびに、ぽんと はねる
function board(key, by) {
  const name = el('div', { class: 'land-name' });
  const who = el('div', { class: 'land-by', text: by ? `名前を付ける人：${by}` : '' });
  const root = el('div', { class: `land-board${key === 'buddy' ? ' tag' : /^[de]_/.test(key) ? ' card' : ''}` }, picture(key), key === 'buddy' ? el('i', { class: 'land-cord' }) : null, el('div', { class: 'land-sign' }, name, who));
  const set = (n, soft = false) => {
    name.textContent = n || '？？？';
    name.classList.toggle('empty', !n);
    name.classList.toggle('long', [...(n || '')].length > 6);
    name.classList.toggle('two', (n || '').includes('・')); // 2つで 1組（第158回）
    if (soft) return;
    name.classList.remove('pop');
    void name.offsetWidth;
    name.classList.add('pop');
  };
  return { root, set, who };
}

let open = null, stop = null; // 今 開いて いる 物（閉じる ため）・戦いが 始まった 時の 閉じ方
export const holdLand = (end, quit = null) => { closeNameLand(); open = end; stop = quit; }; // ほかの 画面（引っ越し屋の 盤）も、同じ 時に 閉じる。end が 無ければ、もう 開いて いない
export function closeNameLand() {
  open?.();
  open = stop = null;
}
// 戦いが 始まった（game.js の onBattleStart）: 待って いる 札・引っ越し屋の 盤を、戦いの 上に のこさない（盤は「やめる」と 同じ 答えを 返す）
export const quitLand = () => stop?.();

// もどり値 … えらんだ 名前（''… 後で）
export function nameLandUI(g, key, o = {}) {
  closeNameLand();
  const L = LAND[key];
  if (!L) return Promise.resolve('');
  const two = o.pair && LAND[o.pair]; // 2つで 1組の 名前（第158回）。答えは '赤い方|青い方'
  const what = two ? '二つの山' : key === 'buddy' ? 'この子' : `この${L.kind}`;
  const both = (n) => (two ? `${n}・${pairIdea(key, n)}` : n);
  const old = two && o.now ? o.now.split('・') : null; // かえる 時: 今の 2つの 名前
  return new Promise((resolve) => {
    const b = board(key, o.who);
    b.set(o.now || '', true);
    const head = el('div', { class: 'land-head', text: o.rename ? `「${o.now}」を、何という名前に変える？（変えられるのは、一回だけ）` : `${what}に、どんな名前を付ける？` });
    const list = el('div', { class: 'land-list' });
    const panel = el('div', { class: 'win land-panel' }, head, list);
    const root = el('div', { class: 'land-ui' }, b.root, panel);
    document.getElementById('ui').append(root);
    let menu = null, round = 0, name = '', gone = false;
    const drop = () => { menu?.blur(); menu = null; list.innerHTML = ''; };
    const finish = (v) => {
      if (gone) return;
      gone = true;
      drop();
      root.remove();
      open = null;
      resolve(v);
    };
    // 通信が 切れて つなぎなおした・台本が 止まった 時に よばれる（答えは かえさない）
    open = () => { gone = true; drop(); root.remove(); };
    const show = (items, onSelect, onCancel, cols = 1, start = 0) => {
      drop();
      menu = new ListMenu(g.input, { items, cols, start, sound: (s) => g.audio.sfx(s), back: null, onSelect: (it) => onSelect(it.value), onCancel, onMove: (it) => { if (!name && it?.idea) b.set(it.idea, true); } });
      list.append(menu.root);
      menu.focus();
    };
    const pick = () => {
      name = '';
      b.set('', true);
      const ideas = landIdeas(key, round, o.now ? [old ? old[0] : o.now] : []);
      show([
        ...ideas.map(both).map((n) => ({ label: n, value: { n }, idea: n, cls: 'land-idea' })),
        { label: 'ほかの案を見る', value: { more: true }, cls: 'land-sub' },
        { label: '自分で考えて書く', value: { write: true }, cls: 'land-sub' },
        ...(o.any ? [{ label: 'おまかせ', value: { any: true }, cls: 'land-sub' }] : []), // みんなで 案を 出す 時（together.js）
        ...(o.skip || o.rename ? [{ label: o.rename ? 'やっぱり、変えない' : '後で', value: { skip: true }, cls: 'land-sub' }] : []),
      ], async (v) => {
        if (v.any) { finish(''); return; }
        if (v.more) { round += 1; pick(); return; }
        if (v.skip) { finish(o.rename ? (old ? joinPair(...old) : o.now) : ''); return; }
        if (v.write) { await write(); return; }
        sure(v.n);
      }, () => {});
      if (ideas[0]) b.set(both(ideas[0]), true);
    };
    const write = async () => {
      drop();
      panel.hidden = true;
      if (two) { // 1つずつ 書く（書かなかった 方は、その 山の はじめの 案）
        const was = name ? name.split('・') : old || [], out = [];
        for (const [i, l] of [L, two].entries()) {
          const t = await askText(g.input, { title: `${l.word || l.kind}の名前（${NAME_MAX}文字まで）`, max: NAME_MAX, initial: was[i] || '', placeholder: old?.[i] || l.ideas[0] });
          if (gone) return;
          out.push(cleanLandName(t ?? '').replace(/[・|]/g, ''));
        }
        panel.hidden = false;
        if (!out[0] && !out[1]) { pick(); return; }
        sure(out.map((n, i) => n || old?.[i] || [L, two][i].ideas[0]).join('・'));
        return;
      }
      const t = await askText(g.input, { title: `${what}の名前（${NAME_MAX}文字まで）`, max: NAME_MAX, initial: name, placeholder: L.ideas[0] });
      if (gone) return;
      panel.hidden = false;
      const n = cleanLandName(t ?? '');
      if (!n) { pick(); return; }
      sure(n);
    };
    const sure = (n) => {
      name = n;
      b.set(n);
      g.audio.sfx('confirm');
      show([{ label: 'これに決める！', value: 'ok', cls: 'land-ok' }, { label: '書き直す', value: 'write', cls: 'land-sub' }, { label: 'ほかの名前にする', value: 'back', cls: 'land-sub' }],
        async (v) => { if (v === 'ok') finish(two ? joinPair(...name.split('・')) : name); else if (v === 'write') await write(); else pick(); }, () => pick());
    };
    pick();
  });
}

// いっしょに 見て いる 家族: 待って いる 間の 小さな 立て札（次の 場面で closeNameLand）
export function nameLandWait(g, key, o = {}) {
  closeNameLand();
  const root = el('div', { class: 'land-ui wait' }, el('div', { class: 'win land-wait' }, el('b', { text: o.who || '' }), document.createTextNode('が、名前を考えている…')));
  document.getElementById('ui').append(root);
  open = () => root.remove(); stop = closeNameLand;
}

// 決まった 名前を 大きく 見せる（2.6秒。タップで 早く）
export function landShownFx(g, key, n, by) {
  closeNameLand();
  const b = board(key, null);
  const kind = key === 'buddy' ? '相棒' : LAND[key]?.kind || '';
  b.set(n || landName(key));
  b.who.textContent = by ? `${kind}の名前を付けた人：${by}` : '';
  const root = el('div', { class: 'land-ui shown' }, b.root);
  document.getElementById('ui').append(root);
  return new Promise((resolve) => {
    let done = false;
    const end = () => { if (done) return; done = true; g.input.pop(h); root.remove(); open = null; resolve(); };
    const h = { onNav: (a) => { if (a === 'a' || a === 'b') end(); } };
    g.input.push(h);
    root.addEventListener('click', end);
    open = end;
    setTimeout(end, 2600);
  });
}
