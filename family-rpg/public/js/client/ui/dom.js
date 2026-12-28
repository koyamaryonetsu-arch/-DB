// がめんの パーツを つくる どうぐ

import { kanaPad } from './kana-pad.js';

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) {
    if (k === null || k === undefined || k === false) continue;
    e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return e;
}

export const $ = (s, r = document) => r.querySelector(s);

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ───────────── えらぶ メニュー ─────────────
// items: [{label, right, disabled, value, cls, title, header}]  header: えらべない みだし
// back: タッチでも もどれるように リストの うえに だす ボタンの もじ（null で なし）
// 第137回 T: 顔（item.face）が 関数の 行は、見える 所の 近くに 来た 時に 描く（仲間 100・配合の 親 300 の 一覧を 早く 開く）。
//   1回 描いた 絵は item に おぼえる（ならびなおして 描きなおしても ちらつかない）
let seenBy = null;
function faceWhenSeen(img, it) {
  const draw = () => {
    if (typeof it.face === 'function') it.face = it.face();
    img.src = it.face;
  };
  if (typeof IntersectionObserver !== 'function') return draw();
  seenBy ||= new IntersectionObserver((list) => {
    for (const x of list) {
      // 一覧から 消えた（作りなおした）行は わすれる
      if (!x.isIntersecting && x.target.isConnected) continue;
      seenBy.unobserve(x.target);
      if (x.isIntersecting) x.target.drawFace();
    }
  }, { rootMargin: '300px 0px' });
  img.drawFace = draw;
  seenBy.observe(img);
}

export class ListMenu {
  // press: えらんだ ボタンを この ミリ秒 光らせてから すすむ（どれを おしたか わかるように）
  // start: はじめに カーソルを おく ばんごう（まえに えらんだ ところ など）
  // onSide: 1れつの リストで 左右を おした とき（タブを かえる・せつめいを スクロール など）。-1 か 1
  //   第35回: 2列・3列の リストでも、いちばん右の 列で 右・いちばん左の 列で 左 を おすと onSide（戦いの 技の タブ など）
  // fit: なまえは 1行で。入りきらない ときは 文字を 小さく して ぜんぶ 見せる（せまい ボタンの たたかいの コマンド）
  // tapConfirm: タップ（クリック）で ほかの 行を えらぶと カーソルと せつめい だけ うごく。えらんでいる 行を もう一度 おすと 決まる
  //   （戦いの 呪文・特技・道具。マウスは 先に カーソルが 合うので 1回で 決まる）
  // onLong: 行を 長おし（タッチ・マウス 0.5秒）した とき・Y（キーボードの Y・ゲームパッドの Y）を おした とき（第27回 戦いの お気に入り）。
  //   長おしでは その 行は 決まらない（はなした あとの クリックは すてる）
  // onY: Y（キーボードの Y・ゲームパッドの Y）を おした とき（長おしでは よばない。第35回 道具の ならべかえ）
  // onLR: L・R（キーボードの Q・E／PageUp・PageDown、ゲームパッドの L・R）を おした とき。-1 か 1（第69回 戦いの 技の タブ）
  // list: 第96回 一覧の まど（行が ならんで スクロール できる 物）。タップ・クリックは
  //   1回め … その 行に カーソルを 合わせる（決定しない）・同じ 行を もう1回 … 決定（2回で 決定）。
  //   設定「タップ1回で決定：ON」（ListMenu.tapOnce）の 時は 今までどおり（tapConfirm の きまり）。
  //   はい・いいえ・コマンド・的を えらぶ まど などは list なし（1回で 決定）。
  //   どちらでも、スクロールが 動いて いる 時の タップ（指で 止める）と なぞった 時は、カーソルも 決定も しない
  // 第106回: コントローラーの 操作を ぜんぶの 画面で そろえた（docs/plan-r106-pad.md）。コントローラー（input.via === 'pad'）の 時だけ:
  //   L・R … onTab（タブ）。なければ onLR。どちらも なければ まどの 中の タブ（role="tab"）を じゅんに おす
  //   左右 … 一らんを 1画面 上・下へ（pageJump）。2れつ いじょうで 1画面に 入る 一らんは となりへ（読む じゅん）。
  //   第107回: 2れつ いじょうで スクロールする 一らん（覚えた技・お気に入り・戦いの 技えらび など）は gridMove:
  //          上下 … 同じ れつの 上・下の 行（はしでは 反対の はしへ）／左右 … 同じ 行の となり。
  //          左はしで 左 … 1画面 上（同じ れつ）・右はしで 右 … 1画面 下（同じ れつ）。docs/plan-r107-grid.md
  //          ただし 左右に 意味の ある 所（行の side・まどの sideKeys）は 今までどおり（onSide など）
  //   右スティックの 上下（pup・pdown）… プレビュー（preview・onPreview。なければ 近くの せつめいの まど）を スクロール
  //   L2・R2（l2・r2）… onWide（くわしい まどの ページ・らんを 横に）。なければ プレビューの 横の スクロール
  //   キーボード・タッチは 今までどおり（Q・E は onLR が 先）
  // 第111回 A班: onToggle … キーボードの O（input.js の 'toggle'）。戦いの 技の 一覧で カーソルの 技の「オートで 使う／使わない」
  //   （client/battle.js。コントローラーは L2・R2 ＝ onWide）
  constructor(input, { items = [], cols = 1, onSelect, onCancel, onMove, onSide, sound, className = '', back, press = 0, start = -1, fit = false, tapConfirm = false, list = false, onLong = null, onY = null, onLR = null, onTab = null, onWide = null, preview = null, onPreview = null, sideKeys = false, onToggle = null } = {}) {
    this.input = input;
    this.onToggle = onToggle;
    this.list = list;
    this.armed = -1;
    this.onLR = onLR;
    this.onTab = onTab;
    this.onWide = onWide;
    this.preview = preview;
    this.onPreview = onPreview;
    this.sideKeys = sideKeys;
    this.onY = onY;
    this.tapConfirm = tapConfirm;
    this.onLong = onLong;
    this.fitText = fit;
    this.onSide = onSide || null;
    this.press = press;
    this.pressing = false;
    this.items = items;
    this.cols = cols;
    this.onSelect = onSelect;
    this.onCancel = onCancel;
    this.onMove = onMove;
    this.sound = sound;
    this.back = back === undefined ? (onCancel ? 'もどる' : null) : back;
    this.idx = Math.max(0, items.findIndex((i) => !i.disabled && !i.header));
    if (this.idx < 0) this.idx = 0;
    if (start >= 0 && start < items.length && !items[start].header) this.idx = start;
    this.root = el('ul', { class: `menu ${cols === 2 ? 'cols2' : ''} ${fit ? 'fit' : ''} ${className}`, role: 'listbox' });
    // pad: スマホでは 十字キーの パッドも 出す
    const self = this;
    // yKey: ゲームパッドの Y を「y」で とどける（長おしの かわり。onLong が ある ときだけ。input.js）
    // lr: ゲームパッドの L・R を「l」「r」で とどける（onLR が ある ときだけ。ほかでは L は 大鳥・竜、R は 走る。input.js）
    // 第106回: menu … この 一らん（テスト・ブラウザで たしかめる 時に 見る）
    this.handler = { onNav: (a, rep) => this.nav(a, rep), pad: true, el: this.root, menu: this, onGone: () => { this.active = false; }, get yKey() { return !!(self.onLong || self.onY); }, get lr() { return !!self.onLR; } };
    this.active = false;
    this.render();
  }

  setItems(items, keepIdx = true) {
    this.items = items;
    this.disarm();
    if (!keepIdx || this.idx >= items.length || items[this.idx]?.header) this.idx = Math.max(0, items.findIndex((i) => !i.disabled && !i.header));
    this.render();
  }

  render() {
    this.root.innerHTML = '';
    this.items.forEach((it, i) => {
      if (it.header) {
        this.root.append(el('li', { class: `hdr ${it.cls || ''}`, role: 'presentation', text: it.label }));
        return;
      }
      const li = el('li', {
        class: `item ${i === this.idx ? 'sel' : ''} ${it.disabled ? 'dis' : ''} ${it.cls || ''}`,
        role: 'option',
        title: it.title || null,
        style: it.style || {},
        onclick: (e) => {
          e.stopPropagation();
          this.tap(i, e);
        },
        // 長おし（onLong の ある メニューだけ）
        // （あとから menu.onLong を 入れても 効く）
        onpointerdown: (e) => { if (this.onLong) this.longStart(e, i); },
        oncontextmenu: (e) => { if (this.onLong) e.preventDefault(); },
        // マウスを 本当に うごかした ときだけ カーソルを あわせる
        // （まどが マウスの 下に 出てきた だけで「いいえ」などに かわらないように）
        onmousemove: (e) => {
          if (!e.movementX && !e.movementY) return;
          if (this.idx !== i) {
            this.idx = i;
            this.updateSel();
            this.onMove?.(this.items[i], i);
          }
        },
      });
      const lab = el('span', { class: 'l' });
      if (it.node) lab.append(it.node()); // 第144回: 絵の 札（ui/gear-screen.js）
      else if (it.html) lab.innerHTML = it.html;
      else lab.textContent = it.label;
      if (it.icon) lab.prepend(it.icon()); // 第144回: 名前の 左の 小さい 装備の 絵（ui/rarity.js の rowIcon）
      if (it.face) {
        lab.classList.add('wf');
        const img = el('img', { class: 'face', alt: '' });
        if (typeof it.face === 'function') faceWhenSeen(img, it);
        else img.src = it.face;
        lab.prepend(img);
      }
      li.append(lab);
      if (it.right !== undefined && it.right !== null && it.right !== '') li.append(el('span', { class: `r ${it.rightCls || ''}`, text: it.right }));
      this.root.append(li);
    });
    // さいごに つけるが、みためは いちばん うえ（CSS の order）。ばんごうが ずれないように
    if (this.back && this.onCancel) {
      this.root.append(el('li', {
        class: 'backchip',
        role: 'button',
        'aria-label': this.back,
        text: this.back === '閉じる' ? '✕ 閉じる' : `← ${this.back}`,
        onclick: (e) => {
          e.stopPropagation();
          this.cancel();
        },
      }));
    }
    this.scrollToSel();
    // 画面に 出てから はかる（まだ ならんで いない ときは 0 なので つぎの コマで）。
    // 文字（ウェブフォント）の よみこみが おわったら もう一度（はばが かわる）
    if (this.fitText) {
      requestAnimationFrame(() => this.fit());
      document.fonts?.ready?.then(() => this.fit());
    }
  }

  // 第96回: 行を タップ（クリック）した とき。e … click の イベント（テストでは なし）
  tap(i, e = null) {
    const it = this.items[i];
    if (!it || it.header) return;
    // スクロールを 指で 止めた タップ・なぞった あとの タップは なにも しない
    if (tapStopped(this.root, e)) return;
    const moved = this.idx !== i;
    if (this.list && !ListMenu.tapOnce) {
      // 同じ 行を もう1回 → 決定。1回め（ちがう 行）→ カーソルを 合わせる だけ
      if (this.armed === i && !moved) {
        this.disarm();
        this.choose();
        return;
      }
      this.idx = i;
      this.armed = i;
      this.updateSel();
      if (moved) this.onMove?.(it, i);
      this.sound?.('cursor');
      if (!it.disabled) showTapHint(this);
      return;
    }
    this.idx = i;
    this.render();
    // タッチでは ホバーが ないので、タップで せつめいも かえる
    if (moved) this.onMove?.(this.items[i], i);
    if (moved && this.tapConfirm) {
      this.sound?.('cursor');
      return;
    }
    this.choose();
  }

  // 「もう一度タップで決定」を けす（決定した・キーで うごかした・まどを とじた）
  disarm() {
    this.armed = -1;
    hideTapHint(this);
  }

  // 入りきらない なまえの 文字を 小さく（いちばん 小さくて 0.6 ばい）。
  // scrollWidth は 1ピクセル みまんの はみ出しを 見のがすので、中みの はばを 小数まで はかる
  fit() {
    const range = document.createRange();
    for (const lab of this.root.querySelectorAll('.item > .l')) {
      lab.style.fontSize = '';
      const box = lab.clientWidth;
      if (!box) continue;
      const need = () => { range.selectNodeContents(lab); return range.getBoundingClientRect().width; };
      let k = 1;
      while (need() > box - 0.5 && k > 0.6) {
        k -= 0.05;
        lab.style.fontSize = `${k.toFixed(2)}em`;
      }
    }
  }

  // 長おしを はかる（0.5秒。ゆびが 10ピクセル より うごいた・はなした・スクロールに なった ときは やめる）
  longStart(e, i) {
    if (e.button > 0 || this.items[i]?.header) return;
    clearTimeout(this.longT);
    const x0 = e.clientX, y0 = e.clientY;
    const off = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', stop);
      removeEventListener('pointercancel', stop);
    };
    const stop = () => { clearTimeout(this.longT); off(); };
    const move = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) stop(); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
    this.longT = setTimeout(() => {
      off();
      if (!this.active || this.pressing || !this.root.isConnected) return;
      // はなした ときの クリックは すてる（行が 決まらない・出てきた まどの 中も おさない）
      const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      const release = () => {
        removeEventListener('pointerup', release);
        removeEventListener('pointercancel', release);
        addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', swallow, { capture: true }), 500);
      };
      addEventListener('pointerup', release);
      addEventListener('pointercancel', release);
      this.fireLong(i);
    }, ListMenu.LONG_MS);
  }

  fireLong(i = this.idx) {
    const it = this.items[i];
    if (!this.onLong || !it || it.header) return;
    if (this.idx !== i) {
      this.idx = i;
      this.updateSel();
      this.onMove?.(it, i);
    }
    this.sound?.('cursor');
    this.onLong(it, i);
  }

  cancel() {
    if (!this.onCancel) return;
    this.sound?.('cancel');
    this.onCancel();
  }

  updateSel() {
    [...this.root.children].forEach((li, i) => li.classList.toggle('sel', i === this.idx));
    this.scrollToSel();
  }

  scrollToSel() {
    const li = this.root.children[this.idx];
    if (!li || !li.scrollIntoView) return;
    markProgScroll();
    // 上に 固定した 見出し（タブなど）が ある ときは、CSS の scroll-margin-top の ぶん 下に 出す
    // （ブラウザの nearest は 見出しの 下に かくれた 行を「見えている」と みなして うごかない）
    let mt = parseFloat(getComputedStyle(li).scrollMarginTop) || 0;
    // 上に はりつく「← もどる」（.backchip が position: sticky の とき）の 下にも かくれないように。
    // お店の 品物を 下から 上へ えらぶと、行が もどるの 下に もぐって 見えなかった
    const chip = this.root.lastElementChild;
    const sticky = chip?.classList.contains('backchip') && getComputedStyle(chip).position === 'sticky' ? chip : null;
    if (mt > 0 || sticky) {
      let sc = li.parentElement;
      while (sc && !(sc.scrollHeight > sc.clientHeight && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (sc) {
        const top0 = sc.getBoundingClientRect().top + sc.clientTop;
        if (sticky) {
          // もどるの 下はし（下の すきまと かげ の ぶんも すこし あける）
          const cs = getComputedStyle(sticky);
          const gap = Math.max(parseFloat(cs.marginBottom) || 0, (parseFloat(cs.fontSize) || 16) * 0.4);
          mt = Math.max(mt, sticky.getBoundingClientRect().bottom - top0 + gap);
        }
        const top = li.getBoundingClientRect().top - top0;
        if (top < mt) {
          sc.scrollTop += top - mt;
          return;
        }
      }
    }
    li.scrollIntoView({ block: 'nearest' });
  }

  get current() { return this.items[this.idx]; }

  focus() {
    if (!this.active) {
      this.input.push(this.handler);
      this.active = true;
    }
    this.onMove?.(this.current, this.idx);
  }

  blur() {
    this.disarm();
    if (this.active) {
      this.input.pop(this.handler);
      this.active = false;
    }
  }

  // 画面で ならんでいる 列の 数（CSS で 2列・3列に している メニューも 十字キーで みたまま うごく）
  visualCols() {
    if (this.cols > 1) return this.cols;
    const lis = [...this.root.children].filter((li) => li.classList.contains('item'));
    if (lis.length < 2 || !lis[0].offsetParent) return 1;
    const top = lis[0].offsetTop;
    let n = 0;
    for (const li of lis) {
      if (Math.abs(li.offsetTop - top) > 3) break;
      n++;
    }
    return Math.max(1, n);
  }

  // 見出しの ある メニュー（たたかいの お気に入り＋ぜんぶ など）の 画面の ならび。
  // 見出しは 1行 まるごと つかうので「何こ ずつ」では うごけない。行（たかさ）ごとに まとめる
  gridRows() {
    const lis = [...this.root.children];
    const rows = [];
    this.items.forEach((it, i) => {
      const li = lis[i];
      if (it.header || !li?.offsetParent) return;
      const row = rows.find((r) => Math.abs(r.y - li.offsetTop) <= 3);
      const p = { i, x: li.offsetLeft + li.offsetWidth / 2 };
      if (row) row.list.push(p);
      else rows.push({ y: li.offsetTop, list: [p] });
    });
    rows.sort((p, q) => p.y - q.y);
    for (const r of rows) r.list.sort((p, q) => p.x - q.x);
    return rows;
  }

  // 今の 行が 画面の 行の 左はし（d=-1）・右はし（d=1）か。画面に 出ていない ときは cols で はかる
  atEdge(d, cols = this.cols) {
    if (cols <= 1 && !this.items.some((it) => it.header)) {
      // 1列（CSS で 2列・3列に 見える ものは 下の gridRows）
      const lis = [...this.root.children].filter((li) => li.classList.contains('item'));
      if (!lis[0]?.offsetParent) return true;
    }
    const rows = this.gridRows();
    const r = rows.find((row) => row.list.some((p) => p.i === this.idx));
    if (r) {
      const k = r.list.findIndex((p) => p.i === this.idx);
      return d < 0 ? k === 0 : k === r.list.length - 1;
    }
    if (cols <= 1) return true;
    const k = this.idx % cols;
    return d < 0 ? k === 0 : k === cols - 1 || this.idx === this.items.length - 1;
  }

  // 第69回: 見えている ひとまとまり（まどに 入る 行の 数 × 列の 数）ぶん 先・前へ（おなじ 列のまま。はしで とまる）
  //   スクロールが いる ときは まども その ぶん うごかす。もどりち: うごいたか
  pageTarget(d) {
    const n = this.items.length;
    if (!n) return this.idx;
    // 第106回: 見出しの ある 一らんも（行ごと）
    if (this.items.some((it) => it.header)) return this.pageTargetRows(d);
    const cols = Math.max(1, this.visualCols());
    const rows = this.pageRows();
    const block = rows * cols;
    const col = this.idx % cols;
    let to = this.idx + d * block;
    if (to > n - 1) {
      // さいごの 行の おなじ 列（なければ さいごの 技）
      const lastRow = Math.floor((n - 1) / cols);
      to = Math.min(n - 1, lastRow * cols + col);
    } else if (to < 0) to = col;
    return to;
  }

  // まどに 入る 行の 数（1行の 高さで はかる。まだ 画面に ない ときは 1）
  pageRows() {
    const lis = [...this.root.children].filter((li) => li.classList.contains('item'));
    if (!lis[0]?.offsetParent) return 1;
    const top = lis[0].offsetTop;
    const next = lis.find((li) => li.offsetTop - top > 3);
    const pitch = next ? next.offsetTop - top : lis[0].offsetHeight;
    return Math.max(1, Math.floor((this.viewH() + 2) / Math.max(1, pitch)));
  }

  // 第106回: 一らんが 見えて いる 高さ（一らんの ul が スクロールする 時は その 高さ。
  //   メニューの 右の まど など、上の まどが スクロールする 時は その まどの 高さ）
  viewH() {
    const sc = this.scrollBox();
    if (sc === this.root) return this.root.clientHeight;
    let h = Math.min(this.root.clientHeight, sc.clientHeight);
    // 第107回: 上・下に はりつく 見出し・せつめい（行の scroll-margin。呪文・技の 画面）の ぶん 見える 所は せまい
    const li = [...this.root.children].find((e) => e.classList?.contains('item'));
    if (li && typeof getComputedStyle === 'function') {
      const cs = getComputedStyle(li);
      h = Math.min(h, sc.clientHeight - (parseFloat(cs.scrollMarginTop) || 0) - (parseFloat(cs.scrollMarginBottom) || 0));
    }
    return Math.max(1, h);
  }

  // 一らんを スクロールする まど（ul そのもの か、その 上の まど）
  scrollBox() {
    const r = this.root;
    if (r.scrollHeight - r.clientHeight > 2) return r;
    try { return scrollerOf(r) || r; } catch { return r; }
  }

  // 一らんが まどに 入りきらないか（スクロールが いる か）
  listScrolls() {
    const r = this.root;
    if (!(r.clientHeight > 0)) return false;
    if (r.scrollHeight - r.clientHeight > 2) return true;
    const sc = this.scrollBox();
    if (sc === r) return false;
    if (r.offsetHeight > sc.clientHeight + 2) return true;
    // 第107回: はりつく 見出し・せつめいの 下に かくれる 行が ある（スマホの 覚えた技 など。前は 入りきると 見て いた）
    return sc.scrollHeight - sc.clientHeight > 2 && r.offsetHeight > this.viewH() + 2;
  }

  // 第106回: 見出しの ある 一らん（お気に入り・かんたん表示 など）の 1画面ぶん 先・前（行ごと。おなじ 横の 場所の 物）
  pageTargetRows(d) {
    const rows = this.gridRows();
    const r = rows.findIndex((row) => row.list.some((p) => p.i === this.idx));
    if (r < 0) return this.idx;
    // 1行の 高さ（見出しの ぶんは 入れない ので、となりどうしの いちばん 小さい ちがい）
    const pitch = rows.slice(1).reduce((p, row, i) => Math.min(p, row.y - rows[i].y), Infinity);
    const vis = Number.isFinite(pitch) ? Math.max(1, Math.floor((this.viewH() + 2) / Math.max(1, pitch))) : 1;
    const t = Math.max(0, Math.min(rows.length - 1, r + d * vis));
    const x = rows[r].list.find((p) => p.i === this.idx).x;
    return rows[t].list.reduce((p, q) => (Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p)).i;
  }

  // 第107回: 2れつ いじょうで スクロールする 表の 1画面 先・前（同じ れつ。はしの 行で とまる。
  //   その れつが ない 行〈数が 半ぱで さいごの 行が 1つ など〉は とばして 手前の 行）
  //   rows … gridRows()・r … 今の 行・k … 今の れつ・d … -1 か 1
  gridPageTarget(rows, r, k, d) {
    const pitch = rows.slice(1).reduce((p, row, i) => Math.min(p, row.y - rows[i].y), Infinity);
    const vis = Number.isFinite(pitch) ? Math.max(1, Math.floor((this.viewH() + 2) / Math.max(1, pitch))) : 1;
    let t = Math.max(0, Math.min(rows.length - 1, r + d * vis));
    while (t !== r && rows[t].list.length <= k) t -= d;
    return rows[t].list[k]?.i ?? this.idx;
  }

  // 第107回: 2れつ いじょうで スクロールする 表の 十字キー（コントローラー）。a … up・down・left・right。
  //   go … カーソルを 動かす。もどりち: 動かしかたが 決まったか（画面に ならんで いない 時は false）
  gridMove(a, go) {
    const rows = this.gridRows();
    const r = rows.findIndex((row) => row.list.some((p) => p.i === this.idx));
    if (r < 0) return false;
    const k = rows[r].list.findIndex((p) => p.i === this.idx);
    if (a === 'up' || a === 'down') {
      // 同じ れつの 上・下の 行（いちばん 上・下では 反対の はしへ。今までの 上下と おなじ）。
      //   その 行に 同じ れつが ない 時は いちばん ちかい 物（右の れつが ない さいごの 行 → 左の れつ）
      const t = (r + (a === 'up' ? -1 : 1) + rows.length) % rows.length;
      const x = rows[r].list[k].x;
      const best = rows[t].list.reduce((p, q) => (Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p));
      if (best.i !== this.idx) go(best.i);
      return true;
    }
    const d = a === 'left' ? -1 : 1;
    const nb = rows[r].list[k + d];
    // 同じ 行の となり
    if (nb) { go(nb.i); return true; }
    // 左はしで 左 … 1画面 上・右はしで 右 … 1画面 下（同じ れつ。はしの 行で とまる）
    this.pageJump(d, this.gridPageTarget(rows, r, k, d));
    return true;
  }

  // 前・つぎの まとまりが あるか（スマホの ◀ ▶ を 出す。scroll: まどが スクロールする ほど 長いか）
  pageInfo() {
    const box = this.root;
    return {
      scroll: box.scrollHeight - box.clientHeight > 2,
      prev: this.pageTarget(-1) !== this.idx,
      next: this.pageTarget(1) !== this.idx,
    };
  }

  // to: 動く 先（第107回: 2れつの 表は gridPageTarget）
  pageJump(d, to = this.pageTarget(d)) {
    if (to === this.idx) {
      this.sound?.('buzz');
      return false;
    }
    const box = this.root;
    const li0 = box.children[this.idx];
    const li1 = box.children[to];
    // まどを おなじ 行の かず ぶん うごかす（えらんだ 技が まどの おなじ 高さに 来る）
    // 第106回: 一らんの 上の まど（メニューの 右の まど など）が スクロールする 時は その まどを
    markProgScroll();
    if (li0 && li1) (box.scrollHeight - box.clientHeight > 2 ? box : this.scrollBox()).scrollTop += li1.offsetTop - li0.offsetTop;
    this.disarm();
    this.idx = to;
    this.sound?.('cursor');
    this.updateSel();
    this.onMove?.(this.current, this.idx);
    return true;
  }

  // 第106回: プレビュー（右スティックで スクロールする まど）
  previewBox() {
    const p = typeof this.preview === 'function' ? this.preview() : this.preview;
    return p || findPreview(this.root);
  }

  // 第106回: まどの 中の タブ（role="tab"）を じゅんに おす（onTab・onLR の ない まど。はしから 反対の はしへ）
  autoTab(d) {
    return clickTab(this.root.closest?.('.panel') || this.root.parentElement, d);
  }

  nav(a, rep = false) {
    const n = this.items.length;
    const pad = this.input?.via === 'pad';
    // 第69回: L・R（onLR が ない メニューでは なにも しない）
    // 第106回: コントローラーは タブ（onTab）が 先。キーボード（Q・E）は onLR が 先（今までどおり）
    if (a === 'l' || a === 'r') {
      const d = a === 'l' ? -1 : 1;
      const f = pad ? this.onTab || this.onLR : this.onLR || this.onTab;
      if (f) f(d);
      else if (pad) this.autoTab(d);
      return;
    }
    // 第106回: L2・R2 … くわしい まどを 横に（onWide。なければ プレビューの 横の スクロール）
    if (a === 'l2' || a === 'r2') {
      const d = a === 'l2' ? -1 : 1;
      if (this.onWide) return this.onWide(d);
      const box = wideOf(this.previewBox()) || wideOf(findPreview(this.root, true));
      if (box) wideScroll(box, d);
      return;
    }
    // 第111回 A班: O キー … onToggle（戦いの 技の 一覧の「オートで 使う／使わない」。ない まどでは 何も しない）
    if (a === 'toggle') {
      if (this.onToggle && n && !this.current?.header) this.onToggle(this.current, this.idx);
      return;
    }
    // 第106回: 右スティックの 上下 … プレビューを スクロール
    if (a === 'pup' || a === 'pdown') {
      const d = a === 'pup' ? -1 : 1;
      if (this.onPreview) return this.onPreview(d, rep);
      const box = this.previewBox();
      if (box) previewScroll(box, d, rep);
      return;
    }
    if (!n && a !== 'b') return;
    const arrow = ['up', 'down', 'left', 'right'].includes(a);
    const hdr = arrow && this.items.some((it) => it.header);
    const cols = arrow && !hdr ? this.visualCols() : this.cols;
    const go = (i) => {
      this.disarm();
      this.idx = i;
      this.sound?.('cursor');
      this.updateSel();
      this.onMove?.(this.current, this.idx);
    };
    const step = (d) => {
      let i = this.idx;
      for (let k = 0; k < n; k++) {
        i = (i + d + n) % n;
        if (!this.items[i].header) break;
      }
      go(i);
    };
    // 第106回: コントローラーの 十字キー・左スティック（左右に 意味の ある 行・まどは 今までどおり）
    if (pad && arrow && !this.sideKeys && !this.current?.side) {
      const horiz = a === 'left' || a === 'right';
      const multi = hdr ? this.gridRows().some((row) => row.list.length > 1) : cols > 1;
      const scrolls = this.listScrolls();
      if (horiz && !(multi && scrolls)) {
        // 1れつの 一らん: 1画面 上・下へ（カーソルも いっしょに）
        if (!multi) {
          this.pageJump(a === 'left' ? -1 : 1);
          return;
        }
        // 2れつ いじょうで 1画面に 入る（戦いの コマンド など）: となりへ（読む じゅん。タブの onSide は 使わない）
        return step(a === 'left' ? -1 : 1);
      }
      // 第107回: 2れつ いじょうの 表の 上下は 同じ れつ（右の れつが ない さいごの 行へは 左の れつ）。
      //   スクロールする 表は 左右も gridMove（となり・はしで 1画面）
      if (multi && (scrolls || !horiz) && this.gridMove(a, go)) return;
    }
    // 見出しの ある 2列・3列の メニュー: 上下は となりの 行の いちばん ちかい 場所へ、左右は となりへ（見出しは とばす）
    if (hdr) {
      const rows = this.gridRows();
      const r = rows.findIndex((row) => row.list.some((p) => p.i === this.idx));
      if (r >= 0 && rows.some((row) => row.list.length > 1)) {
        if ((a === 'left' || a === 'right') && this.onSide && this.atEdge(a === 'left' ? -1 : 1)) return this.onSide(a === 'left' ? -1 : 1);
        if (a === 'left' || a === 'right') return step(a === 'left' ? -1 : 1);
        const x = rows[r].list.find((p) => p.i === this.idx).x;
        const to = rows[(r + (a === 'up' ? -1 : 1) + rows.length) % rows.length].list;
        const best = to.reduce((p, q) => (Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p));
        return go(best.i);
      }
    }
    // Y: onY が あれば そちら（道具の ならべかえ）。なければ 長おしと おなじ
    if (a === 'y' && this.onY) return this.onY(this.current, this.idx);
    // 列の はしで 左右 → onSide（タブを かえる など。1列の リストは いつも はし）
    if ((a === 'left' || a === 'right') && this.onSide && this.atEdge(a === 'left' ? -1 : 1, cols)) return this.onSide(a === 'left' ? -1 : 1);
    switch (a) {
      case 'up': step(-cols); break;
      case 'down': step(cols); break;
      case 'left': if (cols > 1) step(-1); else this.onSide?.(-1); break;
      case 'right': if (cols > 1) step(1); else this.onSide?.(1); break;
      case 'a': this.choose(); break;
      case 'b': this.cancel(); break;
      case 'y': this.fireLong(); break;
      default:
    }
  }

  choose() {
    const it = this.current;
    if (!it || this.pressing) return;
    this.disarm();
    if (it.disabled) {
      this.sound?.('buzz');
      return;
    }
    this.sound?.('confirm');
    if (!this.press) {
      this.onSelect?.(it, this.idx);
      return;
    }
    const idx = this.idx;
    const li = this.root.children[idx];
    li?.classList.add('press');
    this.pressing = true;
    setTimeout(() => {
      this.pressing = false;
      li?.classList.remove('press');
      // とじられた メニュー（たたかいが おわった など）では なにも しない
      if (this.active) this.onSelect?.(it, idx);
    }, this.press);
  }
}

// 長おしの 時間（ミリ秒）
ListMenu.LONG_MS = 500;

// ───────────── 第96回: タップの きまり ─────────────
// 設定「タップ1回で決定」（この 端末だけ。localStorage の kizuna_tap1。はじめは OFF ＝ 一覧は 2回で 決定）
export function tapOncePref() {
  try { return localStorage.getItem('kizuna_tap1') === '1'; } catch { return false; }
}
export function setTapOncePref(on) {
  ListMenu.tapOnce = !!on;
  try { localStorage.setItem('kizuna_tap1', on ? '1' : ''); } catch { /* */ }
}
ListMenu.tapOnce = tapOncePref();

// スクロールの ようす（どの まどが いつ スクロールしたか・指を おいた 場所）。
//   SCROLL_STOP_MS … スクロールが この ミリ秒 いないに 動いて いたら「動いて いる」（指で 止める タップ）
//   DRAG_PX … 指を おいてから はなすまでに これより 動いたら「なぞった」
export const TAP = { SCROLL_STOP_MS: 160, DRAG_PX: 12, PROG_MS: 120, last: new WeakMap(), prog: 0, down: null };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
// プログラムで スクロールした（カーソルの 行を 見せる など）。この あと すこしの スクロールは 数えない
export function markProgScroll() { TAP.prog = now(); }
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('scroll', (ev) => {
    if (now() - TAP.prog < TAP.PROG_MS) return;
    if (ev.target && ev.target !== document) TAP.last.set(ev.target, now());
  }, { capture: true, passive: true });
  document.addEventListener('pointerdown', (ev) => {
    TAP.down = { x: ev.clientX, y: ev.clientY, t: now(), target: ev.target };
  }, { capture: true, passive: true });
}

// この タップは「スクロールを 止めた」か「なぞった」か（true なら 行は えらばない）。
//   root … 一覧の ul（root か その 上の まどが スクロールして いた か を 見る）
export function tapStopped(root, e) {
  const d = TAP.down;
  if (!d || !e || !root) return false;
  if (typeof e.clientX === 'number' && e.detail !== 0 && Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP.DRAG_PX) return true;
  for (let n = root; n && n.nodeType === 1; n = n.parentElement) {
    const t = TAP.last.get(n);
    if (t === undefined) continue;
    // 指を おく すこし 前まで 動いて いた（止める タップ）・おいて いる 間に 動いた（なぞった）
    if (t > d.t - TAP.SCROLL_STOP_MS) return true;
  }
  return false;
}

// 「もう一度タップで決定」（えらんだ 一覧の まどの 下の はしに 小さく）
let hintEl = null;
let hintOwner = null;
let hintTimer = 0;
export const TAP_HINT = 'もう一度タップで決定';
function showTapHint(menu) {
  if (typeof document === 'undefined' || !document.body || !menu.root?.getBoundingClientRect) return;
  if (!hintEl) hintEl = el('div', { class: 'tap-hint', role: 'status', 'aria-live': 'polite', text: TAP_HINT });
  if (!hintEl.isConnected) document.body.append(hintEl);
  hintOwner = menu;
  const box = scrollerOf(menu.root) || menu.root;
  const r = box.getBoundingClientRect();
  const vh = innerHeight || r.bottom;
  hintEl.style.left = `${Math.round(r.left + r.width / 2)}px`;
  // 一覧の まどの 下の ふち（まどの 線の 上に のせる）
  hintEl.style.top = `${Math.round(Math.min(r.bottom, vh - 14))}px`;
  hintEl.classList.add('on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hideTapHint(menu), 2600);
}
function hideTapHint(menu) {
  if (!hintEl || (menu && hintOwner && hintOwner !== menu)) return;
  hintEl.classList.remove('on');
  hintOwner = null;
}

// ───────────── 十字キーで スクロール（第50回） ─────────────
// えらぶ 行が「もどる」だけの 長い 画面（強さの くわしい 画面・全員の 強さ）を、コントローラーの 上下・左右で 動かす。
// menu の 上下 → ys（たての まど）、左右 → xs（よこに はみ出す 表）。関数でも よい（その ときの まどを かえす）。
// スクロールできない ときは いつもの うごき
export function padScroll(menu, { ys = null, xs = null } = {}) {
  const nav = menu.nav.bind(menu);
  menu.nav = (a, rep) => {
    // 第106回: 右スティックの 上下 … たての まど（ys）・L2・R2 … よこの まど（xs）。コントローラー
    if (a === 'pup' || a === 'pdown' || a === 'l2' || a === 'r2') {
      const tate = a === 'pup' || a === 'pdown';
      const t = tate ? ys : xs;
      const box = typeof t === 'function' ? t() : t;
      if (box) {
        if (tate) previewScroll(box, a === 'pup' ? -1 : 1, rep);
        else wideScroll(box, a === 'l2' ? -1 : 1);
      }
      return undefined;
    }
    const d = { up: -1, down: 1, left: -1, right: 1 }[a];
    const tate = a === 'up' || a === 'down';
    const t = tate ? ys : xs;
    const box = typeof t === 'function' ? t() : t;
    if (d && box && scrollStep(box, tate, d, rep)) return;
    return nav(a, rep);
  };
  return menu;
}

// 1回ぶん スクロール（tate: たて・d: -1 か 1・rep: おしっぱなしの くりかえし）。スクロールできる まど なら true
export function scrollStep(box, tate, d, rep = false) {
  const max = tate ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth;
  if (!(max > 1)) return false;
  const k = tate ? 'scrollTop' : 'scrollLeft';
  markProgScroll();
  const step = Math.max(40, (tate ? box.clientHeight : box.clientWidth) * (rep ? 0.25 : 0.4));
  box[k] = Math.max(0, Math.min(max, (box[k] || 0) + d * step));
  return true;
}

// 第96回: せつめいの らん（高さが きまって いて 中だけ スクロール）に つづきが ある 時は「▼」（CSS の .more）。
//   中みを かえた あと・スクロールした 時に よぶ（はじめの 1回で スクロールの 見はりも つける）
export function moreMark(box) {
  if (!box?.classList) return;
  const f = () => box.classList.toggle('more', box.scrollHeight - box.clientHeight - box.scrollTop > 2);
  if (!box.moreBound && box.addEventListener) {
    box.moreBound = true;
    box.addEventListener('scroll', f, { passive: true });
  }
  f();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(f);
}

// ───────────── 第106回: コントローラーの プレビュー・タブ ─────────────
// プレビュー（右がわの せつめい・絵・くらべる まど など）に なる まど。data-preview を つけると 先に えらぶ
const PREVIEW_SEL = '[data-preview], .detail, .item-detail, .eq-compare, .ct-info, .b-info, .fav-info, .pb-detail, .win.main';

// node（一らん など）の 近くの プレビュー（一らんを ふくまない まど）。wide: 横に スクロールできる 物を さがす
export function findPreview(node, wide = false) {
  if (!node || typeof document === 'undefined') return null;
  let a = node.parentElement;
  for (let k = 0; a && k < 8 && a !== document.body; k++, a = a.parentElement) {
    // #ui は 見ない（うしろに ある ほかの まど〈メニューの 右の まど など〉を うごかさない）
    if (typeof a.querySelectorAll !== 'function' || a.id === 'ui') break;
    const list = [...a.querySelectorAll(PREVIEW_SEL)].filter((e) => e !== node && !e.contains?.(node) && !node.contains?.(e) && e.offsetParent !== null);
    list.sort((p, q) => (q.hasAttribute?.('data-preview') ? 1 : 0) - (p.hasAttribute?.('data-preview') ? 1 : 0));
    const ok = list.find((e) => (wide ? !!wideOf(e) : e.scrollHeight - e.clientHeight > 1));
    if (ok) return ok;
    if (a.classList?.contains('panel')) break;
  }
  return null;
}

// box か その 中で 横に スクロールできる まど（なければ null）
export function wideOf(box) {
  if (!box || typeof getComputedStyle !== 'function') return null;
  if (box.scrollWidth - box.clientWidth > 1 && /auto|scroll/.test(getComputedStyle(box).overflowX)) return box;
  for (const e of box.querySelectorAll?.('*') || []) {
    if (e.scrollWidth - e.clientWidth > 1 && e.offsetParent !== null && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e;
  }
  return null;
}

// 右スティックで 1回ぶん（rep: たおした ままの くりかえし。少しずつ）。スクロールできる まど なら true
export function previewScroll(box, d, rep = false) {
  const max = box.scrollHeight - box.clientHeight;
  if (!(max > 1)) return false;
  markProgScroll();
  const h = box.clientHeight;
  const step = rep ? Math.max(14, h * 0.07) : Math.max(40, h * 0.3);
  box.scrollTop = Math.max(0, Math.min(max, (box.scrollTop || 0) + d * step));
  return true;
}

// L2・R2 で 横に 1回ぶん
export function wideScroll(box, d) {
  const max = box.scrollWidth - box.clientWidth;
  if (!(max > 1)) return false;
  markProgScroll();
  box.scrollLeft = Math.max(0, Math.min(max, (box.scrollLeft || 0) + d * Math.max(60, box.clientWidth * 0.6)));
  return true;
}

// scope の 中の タブ（role="tab"）の つぎ・前を おす（はしから 反対の はしへ）。おしたら true
export function clickTab(scope, d) {
  if (!scope?.querySelectorAll) return false;
  const tabs = [...scope.querySelectorAll('[role="tab"]')].filter((e) => !e.disabled && e.offsetParent !== null);
  if (tabs.length < 2) return false;
  const i = tabs.findIndex((e) => e.classList.contains('sel') || e.classList.contains('on') || e.getAttribute('aria-selected') === 'true');
  const to = tabs[((i < 0 ? (d > 0 ? -1 : 0) : i) + d + tabs.length) % tabs.length];
  to.click();
  return true;
}

// el を ふくむ いちばん ちかい たてに スクロールする まど（なければ null）
export function scrollerOf(node) {
  for (let e = node; e && e !== document.body; e = e.parentElement) {
    if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e;
  }
  return null;
}

// ───────────── おしらせ ─────────────
// ms … 出して おく 長さ（第155回: 前は 長く しても、CSS の 動きで 3.2びょうで 見えなく なって いた）
// tap … 大事な お知らせ: 右上の ボタンの 下に 出す・押すと すぐ 消える
//   大きな 窓が 出て いる 間（holdToasts）は しまって おき、閉じた 後に 出す（右上の 大事な お知らせは そのまま）
let held = null;
export function holdToasts(on) {
  if (!on) { const l = held || []; held = null; for (const [text, ms] of l) toast(text, ms); return; }
  if (held) return;
  held = [];
  for (const t of document.querySelectorAll('#toast > .t[data-ms]')) { // 窓の すぐ 前に 出た お知らせも、まだ 読めて いない 分は あとで もう 一度
    if (performance.now() - t.dataset.at < Math.min(2000, t.dataset.ms * 0.6)) held.push([t.textContent, Number(t.dataset.ms)]);
    t.remove();
  }
}
export function toast(text, ms = 3200, { tap = false } = {}) {
  if (held && !tap) { if (!held.some(([q]) => q === text)) held.push([text, ms]); if (held.length > 6) held.shift(); return; }
  const box = document.getElementById('toast');
  const t = el('div', { class: 'win t', text });
  if (ms > 3200 && !tap) t.style.animationDuration = `${ms}ms`;
  if (tap) {
    for (const o of document.querySelectorAll('.tap-note')) o.remove();
    t.className = 'win tap-note';
    const b = document.querySelector('.hud-btns')?.getBoundingClientRect(), top = Math.max(box.getBoundingClientRect().top, b?.height ? b.bottom + 8 : 0);
    t.style.top = `${Math.round(Math.min(top, innerHeight * 0.6))}px`;
    t.addEventListener('click', (e) => { e.stopPropagation(); t.remove(); });
    box.after(t);
  } else {
    t.dataset.ms = ms; t.dataset.at = performance.now();
    besideButtons(box);
    box.append(t);
  }
  setTimeout(() => t.remove(), ms);
}
// 縦の 画面では、右上の ボタン（メニュー・チャット など）の 左に 出す。ボタンが まどの 下に かくれて いる 時は まんなか
function besideButtons(box) {
  const b = document.querySelector('.hud-btns'), r = b?.getBoundingClientRect(), f = b?.firstElementChild?.getBoundingClientRect();
  const seen = !!f?.height && b.contains(document.elementFromPoint(f.left + f.width / 2, f.top + f.height / 2));
  const side = seen && r.bottom > box.getBoundingClientRect().top && r.left > innerWidth * 0.5;
  box.style.right = side ? `${Math.round(innerWidth - r.left + 6)}px` : '';
}

// ───────────── かくにん・もじにゅうりょく ─────────────
// onCancel … やめた 時に、打ちかけの 文字を わたす
export function askText(input, { title, placeholder = '', max = 40, initial = '', numeric = false, onCancel = null } = {}) {
  return new Promise((resolve) => {
    const ui = document.getElementById('ui');
    // そとを タップしたら キーボードを しまうだけ（かいた もじは きえない）
    const back = el('div', { class: 'modal-back', onclick: () => field.blur() });
    const field = el('input', { class: 'textin', type: 'text', maxlength: String(max), placeholder, value: initial, inputmode: numeric ? 'numeric' : null, autocomplete: 'off', enterkeyhint: 'done' });
    const done = (v) => {
      input.pop(h);
      back.remove();
      box.remove();
      if (v === null) onCancel?.(field.value.trim());
      resolve(v);
    };
    const ok = el('button', { class: 'btn primary', text: '決定', onclick: () => done(field.value.trim()) });
    const cancel = el('button', { class: 'btn', text: 'やめる', onclick: () => done(null) });
    // コントローラーが つながって いる ときは そうさの ヒント（第50回）
    let pad = false;
    try { pad = [...(globalThis.navigator?.getGamepads?.() || [])].some((p) => p?.connected); } catch { /* */ }
    // 第62回: コントローラーの ときは 文字ばん（ui/kana-pad.js）。十字キーで えらんで A で 入れる（タップでも おせる）
    const sound = (x) => { try { globalThis.__game?.audio?.sfx?.(x); } catch { /* */ } };
    const kp = pad ? kanaPad(field, { max, numeric, onDone: (v) => done(v), sound }) : null;
    const box = el('div', { class: `win panel center-panel ${kp ? 'has-kpad' : ''}` },
      el('h2', { text: title }),
      field,
      kp ? el('div', { class: 'small muted', style: { marginTop: '0.3em' }, text: 'コントローラー：十字キーで選んでAで入れる・Bで1字けす' }) : null,
      kp ? kp.root : null,
      kp ? null : el('div', { class: 'row end', style: { marginTop: '0.6em' } }, cancel, ok));
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) done(field.value.trim());
      if (e.key !== 'Escape') return;
      // この 窓だけ 閉じる（下の Input に とどくと、後ろの 窓まで 閉じる）。変換中は 変換を やめる だけ
      e.stopPropagation();
      if (!e.isComposing && e.keyCode !== 229) done(null);
    });
    // コントローラー: A で 決定（書いて いなければ はじめの 文字の まま）・B で やめる。
    // キーボードは 文字を 書く ので、ここには こない（input.js。Enter・Esc は 上の keydown）
    const h = { onNav: (a) => {
      if (kp) {
        // 書いている（キーボード）時の A・B は 今までどおり。文字ばんの 時は 文字ばんへ
        if (document.activeElement !== field || !['a', 'b'].includes(a)) { kp.nav(a); return; }
      }
      if (a === 'a') done(field.value.trim()); else if (a === 'b') done(null);
    } };
    input.push(h);
    ui.append(back, box);
    // 文字ばんの 時は 文字の 入力に しない（スマホの キーボードが 出て 文字ばんが かくれない ように）
    if (!kp) setTimeout(() => field.focus(), 30);
  });
}

// たしかめる まど。ほかの ポップアップ（宝の地図・道具の まど など。z-index 4〜7）の 上から 開く ことが あるので、
// いつも いちばん 前に 出す（第40回: 宝の地図の「地図を捨てる」で、たしかめる まどが うしろに かくれていた）
export const CONFIRM_Z = 20;
// 返す 約束の close() … 外から とじる（戦いが 始まった など。いいえ と 同じ。第141回）
export function confirmBox(input, text, yes = 'はい', no = 'いいえ', sound) {
  let close = () => {}, shown = () => false;
  const asked = new Promise((resolve) => {
    const ui = document.getElementById('ui');
    const back = el('div', { class: 'modal-back', style: { zIndex: CONFIRM_Z }, onclick: () => finish(false) });
    const menu = new ListMenu(input, {
      items: [{ label: yes, value: true }, { label: no, value: false }],
      sound,
      back: null,
      onSelect: (it) => finish(it.value),
      onCancel: () => finish(false),
    });
    const box = el('div', { class: 'win panel center-panel', style: { width: 'min(90vw, 520px)', zIndex: CONFIRM_Z + 1, background: 'var(--win-solid)' } }, el('div', { style: { whiteSpace: 'pre-line', marginBottom: '0.5em' }, text }), menu.root);
    const finish = (v) => {
      menu.blur();
      back.remove();
      box.remove();
      resolve(v);
    };
    ui.append(back, box);
    menu.focus();
    close = () => finish(false);
    shown = () => box.isConnected;
  });
  asked.close = () => close();
  asked.shown = () => shown(); // つなぎ直しなどで 画面ごと 消えて いないか
  return asked;
}

// ゲージの バー
export function bar(ratio, cls = '') {
  const r = Math.max(0, Math.min(1, ratio || 0));
  return el('div', { class: `bar ${cls} ${r < 0.26 && !cls.includes('mp') ? 'low' : ''}` }, el('i', { style: { width: `${Math.round(r * 100)}%` } }));
}
