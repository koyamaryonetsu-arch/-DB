// 第147回: わが家の一品を 決める 画面（第4部 第3章 第4幕）。台本の ['dish'] から（ui/script.js）
//
//   種類 → 形 → 味 → かざり（3つまで）→ 名前 →「これが、わが家の一品！」→ サーバーへ（world/dish.js）
//   ・えらぶたびに 大きい 絵が すぐ かわる。札は 1回 おすと えらぶ・もう1回か「次へ」で 次へ
//   ・上の だん（1〜5）を おすと、いつでも もどれる。L・R … 前・次の だん。B … 1つ もどる
//   ・名前は 案から えらぶ だけでも よい（shared/dish-names.js）。「自分で書く」は 今の 名前の 入力（コントローラーなら 文字ばん）
//   ・やめた 時は「おにぎり」（決めて ある 人は その まま）
//   ・dishBox(c, game) … メニューの「強さ」に 出す らん
import { el, ListMenu, askText, confirmBox, toast } from './dom.js';
import { dishCss } from './family-dish-css.js';
import { dishURL } from '../render/dish-art.js';
import { allDishes } from '../dish-field.js';
import { DISH_KINDS, DISH_DECOS, DISH_DECO_MAX, DEFAULT_DISH, normDish, dishKind, dishKey, dishLabel } from '../../shared/data/dishes.js';
import { cleanDishName, DISH_NAME_MAX } from '../../shared/world/dish.js';
import { dishNames } from '../../shared/dish-names.js';

const STEPS = ['種類', '形', '味', 'かざり', '名前'];
const ASK = ['どんな料理にする？', 'どれを作る？', 'どんな味にする？', `かざりは、${DISH_DECO_MAX}つまでのせられるよ`, '名前を付けよう！'];
const SHOW = 4; // 1度に 出す 名前の 案
const pic = (d, size, cls = '') => el('img', { class: cls, src: dishURL(d, size), alt: '', draggable: 'false' });
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const anyDish = () => { const K = pick(DISH_KINDS); return normDish({ k: K.id, f: pick(K.forms).id, t: pick(K.tastes).id, d: [pick(DISH_DECOS).id, pick(DISH_DECOS).id] }); };

// サーバーへ 送って 返事を 待つ（とどかない 時は null）
function sendDish(g, dish) {
  return new Promise((ok) => {
    const t = setTimeout(() => { g.dishRes = null; ok(null); }, 6000);
    g.dishRes = (m) => { clearTimeout(t); g.dishRes = null; ok(m); };
    g.net.send({ t: 'dish', dish });
  });
}

// 開く。sp … 台本の 人（戦いなどで 閉じる 時の popClose）。決まったら（やめたら）おわる Promise
//   とちゅうで 切れた・戦いが 始まった 時は、作りかけを おぼえて おいて、つぎに 開いた 時に つづきから（この 画面を 開いて いる 間だけ）
let draft = null;
export function openDish(g, { sp = null } = {}) {
  dishCss();
  const mine = g.me?.dish || null, keep = draft?.id === g.me?.id ? draft : null;
  return new Promise((resolve) => {
    const sfx = (x) => g.audio?.sfx(x);
    let d = normDish(keep?.d || mine || DEFAULT_DISH), name = keep ? keep.name : mine?.n || '', at = keep?.at || 0, from = 0, menu = null, over = false, busy = false, shown = '';
    let auto = keep ? keep.auto : !mine; // 名前を まだ 自分で えらんで いない（中みを かえたら 案も かわる）

    const back = el('div', { class: 'modal-back' }) /* 名前の 入力・確かめの まどが 上に 出る ように、重なりの 順は 決めない */;
    const big = el('img', { class: 'fd-big', alt: '', draggable: 'false' });
    const label = el('div', { class: 'fd-label' });
    const title = el('div', { class: 'fd-name' });
    const ask = el('div', { class: 'fd-ask' });
    const tabs = el('div', { class: 'fd-tabs' });
    const body = el('div', { class: 'fd-body' });
    const prev = el('button', { class: 'btn', text: 'もどる', onclick: (e) => { e.stopPropagation(); go(-1); } });
    const next = el('button', { class: 'btn fd-next', text: '次へ', onclick: (e) => { e.stopPropagation(); go(1); } });
    const root = el('div', { class: 'win panel fd' },
      el('div', { class: 'fd-top', text: 'わが家の一品を作ろう' }), tabs,
      el('div', { class: 'fd-stage' }, el('div', { class: 'fd-light' }), big, label, title),
      ask, body, el('div', { class: 'fd-foot' }, prev, next));

    const paint = () => {
      const k = dishKey(d);
      if (k !== shown) {
        shown = k;
        big.src = dishURL(d, 260);
        big.classList.remove('pop');
        void big.offsetWidth;
        big.classList.add('pop');
      }
      if (auto) name = '';
      label.textContent = dishLabel(d);
      title.textContent = name ? `『${name}』` : '';
      draft = { id: g.me?.id, d, name, at, auto };
    };
    const set = (v) => { d = normDish(v); paint(); };
    const go = (n) => {
      if (busy) return;
      if (at + n < 0) { sfx('cancel'); quit(); return; }
      if (at + n >= STEPS.length) { finish(); return; }
      sfx(n > 0 ? 'confirm' : 'cancel');
      to(at + n);
    };
    const to = (i) => { at = i; build(); };

    const kindRow = (K) => ({ value: K.id, label: K.name, on: K.id === d.k, img: { ...DEFAULT_DISH, k: K.id, f: K.forms[0].id, t: K.tastes[0].id } });
    const rowsOf = () => {
      const K = dishKind(d.k);
      if (at === 0) return [...DISH_KINDS.map(kindRow), { value: '?', label: 'おまかせ', any: true }];
      if (at === 1) return K.forms.map((x) => ({ value: x.id, label: x.name, on: x.id === d.f, img: { ...d, f: x.id, d: [] } }));
      if (at === 2) return K.tastes.map((x) => ({ value: x.id, label: x.name, on: x.id === d.t, img: { ...d, t: x.id, d: [] } }));
      return DISH_DECOS.map((x) => ({ value: x.id, label: x.name, on: d.d.includes(x.id), img: { ...d, d: [x.id] } }));
    };
    const tile = (r) => el('div', { class: `fd-t ${r.on ? 'on' : ''}` }, r.any ? el('span', { class: 'fd-q', text: '？' }) : pic(r.img, 64), el('span', { class: 'n', text: r.label }), el('span', { class: 'fd-ck', text: '✓' }));
    const items = () => {
      if (at === 4) {
        const all = dishNames(d, g.me?.name || ''), l = Array.from({ length: Math.min(SHOW, all.length) }, (_, i) => all[(from + i) % all.length]);
        return [...l.map((n) => ({ label: n, value: `n:${n}`, cls: `fd-nm ${n === name ? 'on' : ''}` })),
          { label: '自分で書く', value: 'write', cls: 'fd-act' }, { label: 'ほかの名前', value: 'more', cls: 'fd-act', disabled: all.length <= SHOW }];
      }
      return rowsOf().map((r) => ({ ...r, node: () => tile(r) }));
    };
    const redraw = (keep = true) => { menu.setItems(items(), keep); };
    // カーソルが のった 札を そのまま 着ける（かざりは A・タップで 付けはずし）
    const move = (it) => {
      if (at === 4) { title.textContent = String(it?.value).startsWith('n:') ? `『${it.label}』` : name ? `『${name}』` : ''; return; }
      if (!it || at > 2 || it.any) return;
      if (at === 0 && it.value !== d.k) set({ ...it.img, d: d.d });
      else if (at === 1) set({ ...d, f: it.value });
      else if (at === 2) set({ ...d, t: it.value });
      [...menu.root.children].forEach((li, i) => li.querySelector('.fd-t')?.classList.toggle('on', i === menu.idx));
    };
    const choose = async (it) => {
      if (busy) return;
      if (at < 3) {
        if (it.any) { set(anyDish()); sfx('sparkle'); at = 4; build(); return; }
        move(it);
        go(1);
        return;
      }
      if (at === 3) {
        const on = d.d.includes(it.value);
        if (!on && d.d.length >= DISH_DECO_MAX) { sfx('buzz'); ask.classList.remove('no'); void ask.offsetWidth; ask.classList.add('no'); return; }
        set({ ...d, d: on ? d.d.filter((x) => x !== it.value) : [...d.d, it.value] });
        sfx('cursor');
        redraw();
        return;
      }
      if (it.value === 'more') { from += SHOW; sfx('cursor'); redraw(); return; }
      if (it.value === 'write') {
        const hint = dishNames(d, g.me?.name || '')[0]; // 何も 書かずに「決定」なら、うすい 字の 名前に
        const v = await askText(g.input, { title: `料理の名前（${DISH_NAME_MAX}文字まで）`, max: DISH_NAME_MAX, initial: name, placeholder: hint });
        if (over) return;
        const n = v === null ? '' : cleanDishName(v) || hint;
        if (n) { name = n; auto = false; paint(); redraw(); finish(); }
        return;
      }
      name = it.label;
      auto = false;
      paint();
      redraw();
      finish();
    };
    const build = () => {
      menu?.blur();
      tabs.replaceChildren(...STEPS.map((t, i) => el('button', { class: `fd-tab ${i === at ? 'on' : ''}`, onclick: (e) => { e.stopPropagation(); if (busy || i === at) return; sfx('cursor'); to(i); } }, el('b', { text: String(i + 1) }), t)));
      ask.textContent = ASK[at];
      ask.classList.remove('no');
      prev.textContent = at ? 'もどる' : 'やめる';
      next.textContent = at === 4 ? 'これにする' : '次へ';
      const l = items();
      menu = new ListMenu(g.input, {
        items: l, start: Math.max(0, l.findIndex((x) => x.on || x.value === `n:${name}`)), className: at === 4 ? 'fd-names' : `fd-grid ${at < 3 ? 'few' : ''}`, cols: at === 4 ? 2 : 1,
        sound: sfx, back: null, tapConfirm: at < 3, onMove: move, onSelect: choose, onCancel: () => go(-1), onLR: (n) => { if (at + n >= 0 && at + n < STEPS.length) go(n); }, onTab: (n) => { if (at + n >= 0 && at + n < STEPS.length) go(n); },
      });
      menu.handler.pad = false; // 画面の 十字キーは 出さない（札を じかに おせる）
      body.replaceChildren(menu.root);
      body.scrollTop = 0;
      paint();
      menu.focus();
    };

    // 「これが、わが家の一品！」
    const finish = () => {
      if (!name) { name = dishNames(d, g.me?.name || '')[0]; title.textContent = `『${name}』`; }
      menu.blur();
      sfx('join');
      const over1 = el('div', { class: 'fd-end' });
      const m = new ListMenu(g.input, {
        items: [{ label: 'できあがり！', value: 'ok', cls: 'main' }, { label: '直す', value: 'fix' }], cols: 2, sound: sfx, back: null,
        onSelect: async (it) => {
          if (busy) return;
          if (it.value === 'fix') { fix(); return; }
          busy = true;
          m.root.children[0].classList.add('wait');
          const r = await sendDish(g, { ...d, n: name });
          busy = false;
          if (over) return;
          if (r?.ok) { sfx('item'); m.blur(); close(true); return; }
          m.root.children[0].classList.remove('wait');
          toast('まだ届いていないみたい。もう一度「できあがり！」を押してね。', 4500);
        },
        onCancel: () => { if (!busy) fix(); },
      });
      const fix = () => { m.blur(); over1.remove(); build(); };
      over1.append(el('div', { class: 'fd-rays' }), el('div', { class: 'fd-h', text: 'これが、わが家の一品！' }), pic(d, 260, 'fd-big pop'),
        el('div', { class: 'fd-nm2', text: `『${name}』` }), el('div', { class: 'fd-by', text: `作った人：${g.me?.name || ''}　（${dishLabel(d)}）` }), m.root);
      m.handler.pad = false;
      root.append(over1);
      m.focus();
    };
    const quit = async () => {
      if (!mine) {
        const yes = await (ask1 = confirmBox(g.input, 'やめて、「おにぎり」にする？\n（後から、祭りの食卓で作り直せるよ）', 'おにぎりにする', '作るのを続ける', sfx));
        ask1 = null;
        if (over || !yes) return;
        busy = true;
        await sendDish(g, null); // 返事が なくても 進む（後から 食卓で 作れる）
      }
      close(true);
    };
    let ask1 = null; // たしかめる まど
    // done … 決まった・やめた（作りかけは すてる）。外から 閉じた（戦い・つなぎなおし）時は 作りかけを のこす
    function close(done = false) {
      if (over) return;
      over = true;
      if (done === true) draft = null;
      ask1?.close();
      document.querySelector('.center-panel .textin')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); // 名前の 入力も 閉じる
      if (sp?.popClose === close) sp.popClose = null;
      menu?.blur();
      back.remove();
      root.remove();
      resolve();
    }
    if (sp) sp.popClose = close;
    document.getElementById('ui').append(back, root);
    build();
  });
}

// メニューの「強さ」: 自分の 一品と、家族の 一品（決めた 人だけ）
export function dishBox(c, g) {
  if (!c?.dish || c.species) return null;
  dishCss();
  const others = c === g.me ? allDishes().filter((x) => x.id !== c.id) : [];
  return el('div', { class: 'fd-prof' }, el('div', { class: 'gold small', text: 'わが家の一品' }),
    el('div', { class: 'me' }, pic(c.dish, 84), el('div', {}, el('div', { class: 'nm', text: `『${c.dish.n}』` }), el('div', { class: 'small muted', text: dishLabel(c.dish) }))),
    others.length ? el('div', { class: 'fam' }, ...others.map((x) => el('div', { class: 'one' }, pic(x.dish, 56), el('div', { class: 'small', text: `『${x.dish.n}』` }), el('div', { class: 'small muted', text: x.name })))) : null);
}
