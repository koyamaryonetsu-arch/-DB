// 名探偵（1つの 物語の 事件。★1「雪に閉ざされた山荘」）の 画面。名探偵を 始めた 時だけ 読みこむ（mystery.js の story()）
//   サーバー（world/mystery-story.js）から: k:'sy' いまの 形の 全部（s）・k:'ev' 見せ場（1回きり。とどいた 順に 1つずつ 見せて、画面が 閉じる。文字は tx）
//   画面から: { t: 'my', k: 'sy', a, … }。答えは 持たない
//   画面の 形 … 上（head）・絵（stage）・下の 窓（body ＋ 右下の ボタン bar）。page() が いま 出す 1枚を 組み立て（中みは mystery-story-pages.js）、paint() が 出す
//   出す 順: 見せ場 → 話の場面 → 答え合わせ・推理ショー → 全員で 解く ひらめき → 自分で 開いた ページ（this.pg の いちばん 上）
//   ボタン・押しすぎ・コントローラーは mystery.js と 同じ（A … 右下の 大きい ボタン・B … その下）
import { el } from './ui/dom.js';
import { CSS } from './mystery-story-css.js';
import { PAGES } from './mystery-story-pages.js';
import { fill, list, person, spotMark, thread, sound, hush, shout, starburst, wide } from './mystery-story-fx.js';
import * as PIC from './render/mystery-story-pics.js';

const GUARD = 350, SLOW = 700, NEWS = 4200; // ページが かわった すぐ後の 押しすぎ ／ 答えを 決める ボタンを 受けとらない 間 ／ 知らせを 出す 間

export class StoryView {
  constructor(m) { this.m = m; this.game = m.game; this.thumbs = new Map(); this.clear(); addEventListener('resize', () => this.size()); }
  clear() { this.s = null; this.q = []; this.ev = null; this.pg = [{ k: 'room' }]; this.w = null; this.scn = null; this.msg = null; this.news = []; this.pick = null; this.miss = null; this.hitAt = 0; this.sure = false; this.qid = ''; this.sel = null; this.sel2 = null; this.kind = ''; this.stKey = ''; this.looked = new Set(); this.quiet = false; }
  // ひらめきの ページを 見て いるか（ヒントは、部屋の 文では なく そこに 出す）。hit … 今 返事が とどいた ばかり（ゆらす）
  get inFlash() { return this.top.k === 'flash' || !!this.s?.flash?.some((f) => f.force && !f.done); }
  get hit() { return performance.now() - this.hitAt < 420 ? 'sy-jolt' : ''; }
  get on() { return !!this.s; }
  send(a, o = {}) { this.game.net.send({ t: 'my', k: 'sy', a, ...o }); }
  sfx(n, v) { sound(this.game.audio, n, v); }

  // ───── サーバーから ─────
  onState(s) {
    if (!s) { this.end(); return; }
    const was = this.s; this.s = s; this.sAt = performance.now();
    if (!was || was.star !== s.star) this.pg = [{ k: 'room' }];
    if (was && was.room !== s.room) { this.msg = null; if (['talk', 'pick', 'part'].includes(this.top.k)) this.pg = [{ k: 'room' }]; }
    if (this.pg.some((p) => (p.k === 'talk' || p.k === 'pick') && !s.people?.some((x) => x.id === p.who))) this.pg = [{ k: 'room' }];
    if (!s.next || s.ask || s.ch !== was?.ch) this.sure = false;
    if (s.hint && s.hint.text !== was?.hint?.text) { if (!this.inFlash) this.msg = { hint: s.hint.lv, t: s.hint.text }; if (was && !s.hint.ask) { this.hitAt = this.sAt; this.sfx('sparkle'); } }
    if (s.scene && s.scene.no !== this.scn?.no) { clearTimeout(this.scn?.timer); this.scn = { no: s.scene.no, id: s.scene.id, steps: s.scene.steps, i: -1 }; }
    if (s.ask && !was?.ask && !s.ask.mine && this.ev) this.tellNews(`「${s.next?.t || '答え合わせへ'}」と言っている。読み終わったら、返事をしよう`, s.ask.by); // 紙を 読んで いる 人にも 知らせる
    if (!!s.hurry !== !!was?.hurry || s.hurry?.left !== was?.hurry?.left) { if (s.hurry && !was?.hurry) this.sfx('confirm'); this.paintNews(); }
    this.silence(); this.paint();
  }
  onEv(m) {
    if (m.e !== 'news') clearTimeout(this.lostT);
    if (m.e === 'news') { this.tellNews(m.tx); return; }
    if (m.e === 'line') { this.msg = { name: m.name, t: m.tx }; this.hitAt = performance.now(); this.sfx('confirm'); this.paint(); return; }
    if (m.e === 'say') { const e = this.ev; if (e?.e === 'card' && e.card.id === m.card) { if (m.ok) { e.mode = 'ok'; e.res = m.tx; this.sfx('hirameki'); } else { e.no = m.tx; this.sfx('buzz'); this.home?.(); } e.sel = null; this.paint(); } return; }
    if (m.e === 'hint') { this.hitAt = performance.now(); if (!this.inFlash) this.msg = { hint: m.lv, t: m.tx }; this.sfx('sparkle'); this.paint(); return; } // 同じ 文でも、押すたびに 音と ゆれで 返す
    if (m.e === 'flash' && !m.ok) { this.miss = { t: list(m.lines)[0] || m.tx || 'この2つは、つながらないようだ。', near: m.near }; this.hitAt = performance.now(); this.sfx('buzz'); this.paint(); return; }
    this.q.push(m); if (!this.ev) this.next();
  }
  next() {
    this.ev = this.q.shift() || null; const e = this.ev;
    if (e) {
      e.no = e.i; e.i = 0; e.at = performance.now(); // no … 答え合わせの 何番目か
      if (e.e === 'card') { e.mode = 'read'; e.st = 0; this.sfx(e.again ? 'card' : 'item'); }
      else if (e.e === 'break') { if (list(e.pre).length) e.mode = 'pre'; else { e.i = -1; this.sfx('odd'); } }
      else if (e.e === 'flash') { this.pg = this.pg.filter((p) => p.k !== 'flash'); this.pick = null; this.sfx('yes'); }
      else if (e.e === 'reveal' && e.who && e.ok) { /* 犯人が 当たった 時は、静かに */ } else if (e.e === 'reveal' || e.e === 'sum') this.sfx(e.e === 'sum' || e.ok ? 'win' : 'confirm');
      else if (e.e === 'ch') { this.pg = [{ k: 'room' }]; this.msg = null; this.sfx('bell'); }
      else if (e.e === 'scene') this.replay(e.id, e.steps);
    }
    this.paint();
  }
  replay(id, steps) { clearTimeout(this.scn2?.timer); this.scn2 = { no: `r:${id}:${performance.now()}`, id, steps, i: -1, again: 1 }; }
  shut() { this.ev = null; this.next(); }
  tellNews(t, from = '') { const n = { t, from }; this.news.push(n); if (this.news.length > 3) this.news.shift(); this.paintNews(); setTimeout(() => { this.news = this.news.filter((x) => x !== n); this.paintNews(); }, NEWS); }
  chat(from, t) { if (this.w) this.tellNews(t, from); return !!this.w; }
  // 音楽を 止める 所: 推理ショーの 最後の 問い（風の 音だけ）
  silence() {
    const q = this.s?.quiz, on = !!(q?.show && (q.quiet || q.i >= q.n - 1)); if (on === this.quiet) return; this.quiet = on; hush(this.game.audio, on); clearInterval(this.windT);
    if (on) { this.sfx('wind', 0.7); this.windT = setInterval(() => { if (this.w) this.sfx('wind', 0.7); }, 3200); }
  }

  // ───── 出す・かくす ─────
  end() { if (this.w && this.s?.scene?.id === 'end') this.dusk(); this.hide(); clearInterval(this.windT); if (this.quiet) hush(this.game.audio, false); clearTimeout(this.scn?.timer); clearTimeout(this.scn2?.timer); clearTimeout(this.lostT); this.clear(); }
  // 終わりの 話の 後: 暗いまま 少し おいて、ゆっくり もどる
  dusk() { const d = el('div', { class: 'sy-dusk' }); document.body.append(d); setTimeout(() => d.remove(), 5000); }
  hide() { const w = this.w; if (!w) return; this.w = null; this.kind = this.stKey = ''; this.game.input.pop(w.nav); w.root.remove(); w.back.remove(); this.m.shutAt = performance.now(); }
  // まいフレーム（mystery.js の frame から）。ok … いま 出して よいか
  frame(ok) {
    if (this.w && (!ok || !this.w.root.isConnected)) this.hide();
    if (this.w && performance.now() - (this.tickAt || 0) > 250) { this.tickAt = performance.now(); for (const e of this.w.root.querySelectorAll('.sy-left')) e.tick?.(); }
    if (ok && this.s && !this.w && !this.game.busy && !this.game.menuOpen) this.show();
  }
  show() {
    if (!document.getElementById('sy-css')) document.head.append(el('style', { id: 'sy-css', text: CSS }));
    const w = (this.w = { keys: {} }); Object.assign(w, this.m.frameOf(w, 'sy', '名探偵', 'sy-back', () => w.body, () => w.first?.() || w.go || w.body.querySelector('button') || w.x));
    // more … 送れる 時だけ、専用の 1行（札や ボタンに かぶせない）
    w.head = el('div', { class: 'sy-head' }); w.stage = el('div', { class: 'sy-stage' }); w.fix = el('div', { class: 'sy-fix', 'aria-live': 'polite' }); w.body = el('div', { class: 'sy-body' }); w.bar = el('div', { class: 'sy-bar' }); w.more = el('div', { class: 'sy-more', text: '▼ 続きがある' }); w.wrap = el('div', { class: 'sy-wrap' }, w.body, w.more); w.pan = el('div', { class: 'sy-pan' }, w.fix, w.wrap, w.bar); w.newsBox = el('div', { class: 'sy-news', 'aria-live': 'polite' });
    w.root.append(w.head, w.stage, w.pan, w.newsBox); w.body.addEventListener('scroll', () => this.seeMore(), { passive: true });
    if (globalThis.ResizeObserver) { const ro = new ResizeObserver(() => { if (!w.root.isConnected) ro.disconnect(); else this.size(); }); ro.observe(w.stage); ro.observe(w.body); }
    this.paint(); this.paintNews();
  }
  seeMore() {
    const w = this.w; if (!w) return; const b = w.body, long = b.scrollHeight - b.clientHeight > (w.more.hidden ? 8 : w.more.offsetHeight + 8); w.more.hidden = !long; w.more.classList.toggle('end', b.scrollHeight - b.scrollTop - b.clientHeight < 8); this.placeNews();
  }
  size() { const w = this.w; if (!w) return; if (this.wasWide !== wide()) { this.paint(); return; } w.stage.children[0]?.fit?.(); for (const c of w.body.querySelectorAll('canvas')) c.fit?.(); if (this.stW !== w.stage.clientWidth || this.stH !== w.stage.clientHeight) this.layer(); this.seeMore(); }
  // 知らせは 絵の 上の はし（題や 文に かぶせない）
  placeNews() { const w = this.w, b = w?.newsBox, g = w?.stage; if (!b) return; const on = g.clientHeight > 60, r = g.getBoundingClientRect(), a = w.root.getBoundingClientRect(); b.style.cssText = on ? `top:${Math.max(8, Math.round(r.top - a.top + (w.root.classList.contains('room') ? 36 : 6)))}px;left:${Math.max(6, Math.round(r.left - a.left + 4))}px;right:${Math.max(6, Math.round(a.right - r.right + 4))}px` : ''; }
  paintNews() { const h = this.s?.hurry; this.placeNews(); this.w?.newsBox.replaceChildren(...(h ? [el('div', { class: 'hurry' }, el('b', { text: 'みんなが、待っている。' }), h.left !== null && h.left !== undefined ? this.count(h.left, '秒で、先へ進む') : null)] : []), ...this.news.map((n) => el('div', {}, n.from ? el('b', { text: `${n.from}　` }) : null, n.t))); }

  get top() { return this.pg[this.pg.length - 1]; }
  open(p) { this.pg.push(p); this.miss = null; this.paint(); }
  back() { this.sfx('cancel'); if (this.pg.length > 1) this.pg.pop(); this.miss = null; this.paint(); }
  board() { if (!this.w || this.ev || this.s.scene || this.s.quiz) return; if (this.top.k === 'board') this.back(); else { this.sfx('confirm'); this.open({ k: 'board' }); } }

  // ───── 1枚を 出す ─────
  page() {
    const s = this.s, e = this.ev; let p = null;
    if (e) { p = this[`ev_${e.e}`]?.(e); if (p) return p; this.ev = this.q.shift() || null; return this.page(); }
    if (s.skip?.length) return this.skipPage(s.skip);
    if (s.scene) p = this.scene(this.scn, s.scene.done); else if (s.quiz) p = this.quiz(s.quiz);
    else { const f = s.flash?.find((x) => x.force && !x.done); p = f ? this.flash({ k: 'flash', id: f.id, force: 1 }) : (this[`pg_${this.top.k}`] || this.pg_room).call(this, this.top); if (s.ask) { p.bar = null; p.veil = this.askBox(s.ask); } else if (this.sure && s.next) { p.bar = null; p.veil = this.sureBox(); } }
    return p;
  }
  paint() {
    const w = this.w; if (!w || !this.s) return; const p = this.page();
    const now = performance.now(), cur = w.nav.current, was = cur?.isConnected ? cur.dataset.k : null, top = w.body.scrollTop, fresh = p.key !== this.kind; this.wasWide = wide();
    if (fresh) { this.kind = p.key; w.at = now; w.guard = p.guard ?? GUARD; } w.goAt = 0; if (p.slow) { if (fresh) this.slowT = now + SLOW; w.goAt = this.slowT; }
    w.root.className = `win sy ${p.cls || ''}`; this.m.hand();
    // fix … 窓の いちばん 上で、送っても 動かない 帯
    w.head.replaceChildren(...list(p.head).filter(Boolean)); const fix = list(p.fix).filter(Boolean); w.fix.replaceChildren(...fix); w.fix.hidden = !fix.length; w.pan.classList.toggle('fx', !!fix.length);
    w.body.replaceChildren(...list(p.body).filter(Boolean)); for (const c of w.body.querySelectorAll('canvas')) c.fit?.();
    const find = (k) => [...w.root.querySelectorAll('[data-k]')].find((b) => b.dataset.k === k && !b.disabled);
    // 右下の ボタン
    const mk = (kind) => { const d = p.bar?.[kind]; if (!d) return null; const [t, fn, o = {}] = d, b = el('button', { class: `sy-b ${kind === 'go' && !o.plain ? 'gold' : ''} ${o.dot ? 'dot' : ''} ${o.lit ? 'lit' : ''} ${o.dim ? 'dim' : ''}`, 'data-k': `bar:${kind}`, text: t, onclick: (e) => { e.stopPropagation(); if (kind !== 'back' && !o.mute) this.sfx('confirm'); fn(); } }); b.disabled = !!o.off; return this.put(kind, b); };
    const [note, go, tell, back] = ['note', 'go', 'tell', 'back'].map(mk); w.go = go && !go.disabled && !p.first ? go : null; w.x = back; w.first = p.first ? () => find(p.first()) || w.stage.querySelector('.sy-spot') : null; w.leave = p.bar?.back ? p.bar.back[1] : null;
    w.bar.className = `sy-bar ${tell || back ? (note || go ? '' : 'sy-2') : 'sy-1'}`; w.bar.replaceChildren(...[note, go, tell, back].filter(Boolean));
    w.keys = { ...(tell ? { y: () => tell.click(), chat: () => tell.click() } : {}), map: () => this.board(), quick: () => this.board(), ...(go ? { r: () => { if (!go.disabled) { this.sfx('cursor'); w.nav.focusEl(go); } } } : {}) };
    // 絵（同じ 物なら かき直さない）
    const st = p.stage; if (st && st.key !== this.stKey) { this.stKey = st.key; w.stage.className = `sy-stage ${st.cls || ''}`; w.stage.replaceChildren(); fill(w.stage, st.draw, st.live).redraw(); } else if (!st && this.stKey) { this.stKey = ''; w.stage.replaceChildren(); }
    this.lay = st?.layer || null; this.layer();
    w.root.querySelector('.sy-veil')?.remove(); if (p.veil) { w.root.append(p.veil.el); w.go = p.veil.go || null; w.x = p.veil.back || null; w.leave = p.veil.back ? () => p.veil.back.click() : null; w.keys = {}; if (p.veil.go && !this.veiled) { w.at = now; w.guard = 700; } if (p.veil.go) w.nav.focusEl(p.veil.go); } this.veiled = !!p.veil;
    w.body.scrollTop = fresh ? 0 : top; this.seeMore();
    if (p.goto && this.gone !== p.goto) { const e = w.body.querySelector(p.goto); if (e) { this.gone = p.goto; requestAnimationFrame(() => w.body.scrollTo({ top: e.offsetTop - w.body.offsetTop - 2, behavior: 'smooth' })); } } else if (!p.goto) this.gone = '';
    if (was && !fresh && !p.veil) { const e = find(was); if (e) w.nav.focusEl(e); } else if ((p.focus || p.first) && fresh && !p.veil && (this.game.input.pad?.on || (p.first && !this.game.input.touch))) { const e = p.first ? w.first() : find(p.focus); if (e) w.nav.focusEl(e); }
  }
  // 絵の 上に 重ねる 物（押せる 印・札・大きな 字）。絵の 大きさが かわったら 並べ直す
  layer() {
    const w = this.w; if (!w) return; const W = (this.stW = w.stage.clientWidth), H = (this.stH = w.stage.clientHeight), keep = w.nav.current?.dataset?.k, base = w.stage.children[0]; for (const e of [...w.stage.children]) if (e !== base) e.remove();
    if (!this.lay || !W || !H) return; w.stage.append(...this.lay(W, H).filter(Boolean)); for (const c of w.stage.querySelectorAll('canvas')) c.fit?.();
    if (keep?.startsWith('st:')) { const e = [...w.stage.querySelectorAll('[data-k]')].find((b) => b.dataset.k === keep); if (e) w.nav.focusEl(e); }
  }

  // ───── 小さな 部品 ─────
  // 小さい 印（A・B など）は、コントローラーと キーボードの 時だけ（スマホは 画面の A・B が かくれて いる）
  put(kind, b) { this.m.put(kind, b); const i = this.game.input; if (i.touch && !i.pad?.on) { delete b.dataset.p; delete b.dataset.a; } return b; }
  btn(k, t, fn, cls = '', ...more) { return el('button', { class: `sy-b ${cls}`, 'data-k': k, onclick: (e) => { e.stopPropagation(); fn(); } }, t, ...more); }
  // もう えらんで ある 物を A で 押すと、右下の 金の ボタンと 同じ
  twice(sel) { if (!sel || !this.m.viaA || !this.w.go) return false; this.w.go.click(); return true; }
  opt(k, t, sel, fn, cls = '', ...more) { return this.btn(k, t, () => { if (this.twice(sel)) return; this.sfx('cursor'); fn(); this.paint(); }, `${sel ? 'sel' : ''} ${cls}`, ...more); }
  who(id) { return this.s.who?.[id]?.name || this.s.people?.find((p) => p.id === id)?.name || ''; }
  // 残りの 秒: とどいた 時の 値から、画面で 数える（frame が 書きかえる）
  count(left, post = '秒で、先へ進む') { const e = el('span', { class: 'sy-left' }); e.end = this.sAt + left * 1000; e.tick = () => { const t = `あと${Math.max(0, Math.ceil((e.end - performance.now()) / 1000))}${post}`; if (e.textContent !== t) e.textContent = t; }; e.tick(); return e; }
  title(id, ...more) { return el('div', {}, el('span', { class: 'sy-t', text: this.who(id) }), el('span', { class: 'sy-sub', text: `　${this.s.who?.[id]?.job || ''}` }), ...more); }
  row(a, b, cls = '') { return el('div', { class: `sy-row ${cls}` }, el('div', { class: 'sy-t', text: a }), typeof b === 'string' ? el('div', { class: 'sy-sub', text: b }) : b); }
  q1(id) { return this.s.board.qs.find((q) => q.id === id); }
  boxes(n, on = null, pop = null) {
    const all = this.s.board.qs, score = (q) => (on ? (q.id === on ? 0 : q.a ? 2 : 1) : q.on ? 0 : q.a ? 2 : 1), l = all.length <= n ? all : [...all].sort((a, b) => score(a) - score(b)).slice(0, n).sort((a, b) => all.indexOf(a) - all.indexOf(b));
    const e = el('div', { class: 'sy-qs' }, l.map((q) => this.box(q, on, pop))); e.style.setProperty('--n', String(Math.min(n, l.length))); return e;
  }
  box(q, on, pop) { return el('div', { class: `sy-q ${q.a && !q.tmp ? 'ok' : q.tmp ? 'tmp' : ''} ${(on ? on === q.id : q.on) ? 'on' : ''} ${pop === q.id ? 'pop' : ''}` }, el('small', { text: q.label }), el('b', { text: q.a ? (q.tmp ? `${q.a}？` : q.a) : '？' })); }
  // 小さな 絵（1度 かいたら 写すだけ）
  small(key, w, h, draw) { let c = this.thumbs.get(key); if (!c) { c = el('canvas'); const k = 2.5; c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; draw(x, w, h); this.thumbs.set(key, c); } const d = el('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); d.style.aspectRatio = `${w} / ${h}`; return d; }
  faceEl(id, mood = 'norm', s = 64) { const c = this.small(`f:${id}:${mood}:${s}`, s, s, (x, w, h) => person(x, id, mood, w, h, { z: 1.3, dy: s * 0.1 })); c.style.width = c.style.height = `${s}px`; return c; }
  clue(c, x, w, h, st = 0) { PIC.drawClue(x, c.art || c.id, w, h, st); }
  thumb(c) { return this.small(`c:${c.id}:${c.done ? 1 : 0}`, 96, 64, (x, w, h) => PIC.drawCard(x, c.art || c.id, w, h, c.done ? 1 : 0)); } // done … 終わりの ページまで 読んだ 後の 絵
  card(c, sel, fn, cls = '') { return el('button', { class: `sy-card ${sel ? 'sel' : ''} ${cls} ${this.lit(c) ? 'lit' : ''}`, 'data-k': `c:${c.id}`, onclick: (e) => { e.stopPropagation(); if (this.twice(sel)) return; this.sfx('cursor'); fn(c); this.paint(); } }, this.thumb(c), el('b', { text: c.t }), c.need ? el('i', { class: 'sy-dot' }) : this.isNew(c) ? el('i', { class: 'sy-new', text: '新' }) : null, cls.includes('used') ? el('i', { class: 'sy-new was', text: '見せた' }) : null); }
  isNew(c) { return !!c.new && !this.looked.has(c.id) && !this.s.quiz?.show; } // 推理ショーでは 出さない（答えを 教えて しまう）
  lit(c) { const g = (!this.s.quiz && this.s.glow) || {}; return g.card === c.id || g.need === c.id; }
  showCard(c) { return el('div', { class: 'sy-card sy-show' }, this.thumb(c), el('div', {}, el('b', { text: c.t }), el('span', { text: c.chat || c.pages?.[0] || '' }))); }
  // 並びは「物」→「話」、どちらも 新しい 順。推理ショーは 部屋の 順（いつも 同じ）
  cards() { const l = this.s.quiz?.show ? [...this.s.cards].sort((a, b) => a.no - b.no) : [...this.s.cards].reverse(); return [...l.filter((c) => !c.by), ...l.filter((c) => c.by)]; }
  grid(mk) { const l = this.cards(), a = l.filter((c) => !c.by), b = l.filter((c) => c.by), h = (t, q) => (q.length ? el('div', { class: 'sy-kind', text: `${t}　${q.length}` }) : null); return el('div', { class: 'sy-cards' }, b.length ? h('物', a) : null, a.map(mk), h('話', b), b.map(mk)); }
  look(c) { this.ev = { e: 'card', card: c, again: 1, i: 0, st: c.need ? list(c.act).length : 0, at: performance.now(), mode: c.need ? 'ask' : 'read' }; }
  line(st, def) { return Array.isArray(st) ? { who: st[0], t: st[1], face: st[2] } : { who: def ?? null, t: st }; }
  // 1人の 時は、話す 相手が いない
  tellBtn(c) { return this.s.solo ? null : [c ? (innerWidth < 350 ? 'この札を話す' : 'この手掛かりを話す') : 'みんなに話す', () => { if (c) this.send('chat', { card: c.id }); else this.m.openTell(); }]; }
  // 先へ 進む 前に 残って いる 物（止めは しない。知らせる だけ）
  rest() { const s = this.s, n = s.next; return !n ? '' : n.lack > (n.hush || 0) ? `まだ見つけていない手掛かりが、${n.lack - (n.hush || 0)}つある` : n.hush || n.talk ? 'まだ聞いていない話がある' : s.rooms.some((r) => r.left) ? 'まだ見ていない所がある' : ''; }
  man(id, mood, key = '', o = {}) { return { key: `man:${id}:${mood}:${key}`, cls: o.cls, layer: o.layer, draw: (x, w, h) => person(x, id, mood, w, h, { z: w > h ? 1.05 : h < 300 ? 1.12 : 1, dy: h > w * 1.15 ? -h * 0.05 : h * 0.06, under: o.under }) }; }
  mark(kind, lit) { return this.small(`m:${kind}:${lit ? 1 : 0}`, 52, 52, (c) => spotMark(c, kind, lit)); }
  shoutEl(t) { const b = el('div', { class: 'sy-shout' }); fill(b, (x, w, h) => shout(x, w, h, t)); return b; }
  star(x, y, z) { const b = el('div', { class: 'sy-star' }); b.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(z)}px;height:${Math.round(z)}px`; fill(b, (c, a) => starburst(c, a)); return b; }
  // 選んだ 2枚。lit … つながった
  slots(w, h, a, b, lit) {
    const cw = Math.min(w * 0.42, 168, h * 0.8), top = Math.max(8, (h - cw * 1.02) * (lit ? 0.12 : 0.42)), x1 = Math.max(8, w * 0.25 - cw / 2), x2 = Math.min(w - cw - 8, w * 0.75 - cw / 2), pair = el('div', { class: `sy-pair ${!lit && this.miss ? this.hit : ''}` });
    [[a, x1, -3], [b, x2, 3]].forEach(([c, x, r]) => { const e = el('div', { class: `sy-slot ${c ? '' : 'no'}` }, c ? el('div', { class: `sy-card ${lit ? 'sel' : ''}` }, this.thumb(c), el('b', { text: c.t }), h > 260 ? el('span', { text: c.chat || '' }) : null) : '？'); e.style.cssText = `left:${x}px;top:${top}px;width:${cw}px;transform:rotate(${r}deg)`; pair.append(e); });
    if (a && b) fill(pair, (x) => thread(x, w, h, [x1 + cw / 2, top + 8], [x2 + cw / 2, top + 8], lit)); return pair;
  }
}
Object.assign(StoryView.prototype, PAGES);
