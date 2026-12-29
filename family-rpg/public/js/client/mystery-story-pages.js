// 名探偵（1つの 物語の 事件）の ページの 中み。StoryView（mystery-story-ui.js）に 足す 関数の あつまり
//   どれも { key ページの 名前（かわると 押しすぎを 受けとらない）, cls 並べ方（room・full・scene）, head, stage { key, draw, live, layer }, body, bar { note, go, tell, back }: [文字, 押した 時, { dot, lit, off, plain, mute }], focus, slow, guard, fix 窓の 上の 動かない 帯 } を 返す
//   pg_○○ … 自分で 開いた ページ ／ ev_○○ … 見せ場 ／ scene … 話の 場面 ／ quiz … 答え合わせ・推理ショー
import { el } from './ui/dom.js';
import { isFace } from './render/mystery-face.js';
import { fill, list, quote, wide, rays, loupe, stageLight, night, hexPaper } from './mystery-story-fx.js';
import * as PIC from './render/mystery-story-pics.js';

const GOAL = { 1: 'グスタフと、部屋を調べよう。', 2: '4人の話を聞いて、うそを見つけよう。', 3: '残ったなぞを、ひらめきでつなごう。' };
const NEXT = 160; // 文を 続けて 送る 時の、押しすぎを 受けとらない 間
const sub = (t) => el('div', { class: 'sy-sub', text: t });
const say = (t, cls = '') => el('div', { class: `sy-txt sy-in ${cls}`, text: t });

export const PAGES = {
  goal(ch) { const t = this.s.goal || GOAL[ch] || ''; return t && !/[。！？]$/.test(t) ? `${t}。` : t; },
  // ───── 部屋（現場の 検証）─────
  pg_room() {
    const s = this.s, r = s.rooms.find((x) => x.id === s.room) || s.rooms[0], g = s.glow || {}, spots = s.spots || [], men = (s.people || []).map((p) => p.id), n = s.next, ready = n && !n.lack, rest = this.rest(), m = this.msg, left = s.cards.filter((c) => c.need).length;
    const seen = Object.fromEntries(spots.filter((x) => x.seen && !x.shut).map((x) => [x.id, 1])), done = (o) => (o.parts ? o.parts.every((p) => p.seen) : o.seen);
    const mark = (o, kind, lit, fn, w, h) => this.spot(o, kind, lit, fn, at[o.id], w, h);
    const apart = (w, h) => { const l = [...spots, ...(s.people || [])].map((o) => { const [x, y] = PIC.roomSpot(r.id, o.id, w, h, men) || [w / 2, h / 2]; return { id: o.id, x, y }; }); for (let k = 0; k < 12; k++) for (const a of l) for (const b of l) if (a !== b) { const dx = b.x - a.x || 0.1, dy = b.y - a.y, d = Math.hypot(dx, dy), t = (50 - d) / 2; if (t > 0) { a.x -= dx / d * t; a.y -= dy / d * t; b.x += dx / d * t; b.y += dy / d * t; } for (const o of [a, b]) { o.x = Math.max(34, Math.min(w - 34, o.x)); o.y = Math.max(30, Math.min(h - 40, o.y)); } } return Object.fromEntries(l.map((o) => [o.id, [o.x, o.y]])); }; // 小さい 画面でも、印どうしを 50より はなす
    let at = {}; const layer = (w, h) => (at = apart(w, h)) && [
      ...spots.map((o) => mark(o, done(o) ? 'done' : 'new', g.spot === o.id && (!g.room || g.room === r.id), () => { if (o.parts) { this.sfx('confirm'); this.open({ k: 'part', spot: o.id }); } else this.send('look', { spot: o.id }); }, w, h)),
      ...(s.people || []).map((o) => mark(o, 'talk', g.who === o.id, () => { this.sfx('confirm'); this.msg = null; this.open({ k: 'talk', who: o.id }); }, w, h)), el('div', { class: 'sy-here', text: r.name })];
    const rooms = el('div', { class: 'sy-rooms' }, s.rooms.map((x) => this.btn(`r:${x.id}`, x.name, () => { if (x.id === r.id) return; this.sfx('door'); this.send('go', { room: x.id }); }, `${x.id === r.id ? 'sel' : ''} ${g.room === x.id && x.id !== r.id ? 'lit' : ''}`, x.talk ? el('i', { class: 'sy-dot' }) : null, el('small', { class: x.left || x.talk ? '' : 'z', text: `${x.left ? `あと${x.left}` : x.talk ? '話あり' : '✓'}${x.who?.length ? `　${x.who.length > 1 ? `${x.who.length}人` : x.who[0]}` : ''}` })))); rooms.style.setProperty('--n', s.rooms.length === 4 ? 4 : 3);
    // A で しらべる はじめの 印: 光って いる 物 → まだの 物 → まだ 話の ある 人
    const first = () => `st:${(spots.find((o) => o.id === g.spot) || men.find((id) => id === g.who) && { id: g.who } || spots.find((o) => o.id === this.at) || spots.find((o) => !done(o)) || (s.people || []).find((o) => o.left || o.more) || spots[0])?.id}`;
    return {
      key: `room:${r.id}`, cls: 'room', first, head: [el('div', {}, el('span', { class: 'sy-sub', text: `第${s.ch}章　` }), el('span', { class: 'sy-t', text: s.chn || '' })), this.boxes(innerWidth < 350 ? 3 : 4)],
      stage: { key: `room:${r.id}:${Object.keys(seen)}:${men}`, draw: (x, w, h, ms) => PIC.drawRoom(x, r.id, w, h, { seen, people: men, ms }), layer },
      body: [el('div', { class: `sy-msg ${m?.hint && this.hit || 'sy-in'}` }, el('div', {}, ...(m ? [el('i', { text: m.hint ? 'ヒント　' : m.name ? `${m.name}　` : '' }), m.t] : g.need || left ? ['「何が言える？」が、残っている手掛かりがある。'] : ready ? [el('i', { text: rest ? '先へ進める。　' : '手掛かりが、そろった！　' }), rest ? `でも、${rest}。` : s.ch === 3 ? 'ベルを鳴らして、皆を集めよう。' : s.solo ? '分かった事を、まとめよう。' : '皆の考えを合わせよう。'] : [n && s.ch > 1 && !s.rooms.some((x) => x.left) && !n.talk ? s.flash?.some((f) => f.ready && !f.done) ? '事件ボードの「ひらめき」で、「なぜ？」を考えよう。' : '見つけた物を、4人に見せてみよう。' : s.ch === 3 && n?.talk ? 'まず、赤い点の人に会おう。手掛かりが増えたら、事件ボードの「ひらめき」だ。' : this.goal(s.ch)]))), rooms],
      bar: { note: [`手掛かり　${s.cards.length}`, () => this.open({ k: 'cards' }), { dot: !!left || s.cards.some((c) => c.new && !this.looked.has(c.id)), lit: !!g.need }], go: n ? [n.t, () => { if (n.lack || n.talk || s.rooms.some((x) => x.must)) { this.sure = true; this.paint(); } else this.send('next'); }, { plain: !ready, dim: !ready, lit: !!g.next, off: !!s.ask }] : null, tell: this.tellBtn(), back: ['事件ボード', () => { this.sfx('confirm'); this.open({ k: 'board' }); }, { dot: s.flash?.some((f) => f.ready && !f.done), lit: !!g.flash }] },
    };
  },
  // 絵の 上の 押せる 印
  spot(o, kind, lit, fn, at, w, h) {
    const [x, y] = at || [w / 2, h / 2], b = el('button', { class: `sy-spot ${lit ? 'lit' : ''}`, 'data-k': `st:${o.id}`, 'aria-label': `${o.name}${kind === 'done' ? '（見た）' : ''}`, onclick: (e) => { e.stopPropagation(); fn(); } }, this.mark(kind, lit), el('span', { text: o.name }), kind === 'talk' && (o.left || o.more) ? el('i', { class: 'sy-dot' }) : null); b.style.left = `${Math.round(Math.max(34, Math.min(w - 34, x)))}px`; b.style.top = `${Math.round(Math.max(30, Math.min(h - 40, y)))}px`; return b;
  },
  // 1つの 物の、どこを 見るか（グスタフの 顔と姿・帽子・手）
  pg_part(p) {
    const s = this.s, o = (s.spots || []).find((x) => x.id === p.spot); if (!o?.parts) { this.pg = [{ k: 'room' }]; return this.pg_room(); }
    const g = s.glow || {}, left = o.parts.filter((q) => !q.seen).length;
    return {
      key: `part:${o.id}`, head: el('div', { class: 'sy-t', text: o.name }), stage: { key: `part:${o.id}`, draw: (x, w, h) => PIC.drawClue(x, o.id, w, h, 0), layer: (w, h) => o.parts.map((q) => this.spot(q, q.seen ? 'done' : 'new', g.part === q.id, () => this.send('look', { spot: o.id, part: q.id }), PIC.partSpot(q.id, w, h), w, h)) },
      body: el('div', { class: 'sy-msg' }, el('div', { text: left ? 'どこを調べる？　絵の印を押そう。' : '3つとも調べた。' })), bar: { tell: this.tellBtn(), back: ['戻る', () => this.back()] }, first: () => `st:${(o.parts.find((q) => !q.seen) || o.parts[0]).id}`,
    };
  },
  // 「答え合わせへ」と だれかが 言った 時
  askBox(a) {
    const t = this.s.next?.t || '答え合わせへ', rest = this.rest();
    if (a.mine) return { el: el('div', { class: 'sy-veil' }, el('div', { class: 'sy-win' }, el('div', { class: 'sy-txt' }, `ほかの人に、「${t}」と聞いている。`, el('div', { class: 'sy-sub' }, '返事を待っている　', a.left ? this.count(a.left, '秒') : null)))) };
    const b = (kind, text, fn) => this.put(kind, el('button', { class: `sy-b ${kind === 'go' ? 'gold' : ''}`, 'data-k': `bar:${kind}`, text, onclick: (e) => { e.stopPropagation(); fn(); } })), go = b('go', '行こう！', () => { this.sfx('confirm'); this.send('yes'); }), back = b('back', 'もう少し調べたい', () => { this.sfx('cancel'); this.send('no'); });
    return { go, back, el: el('div', { class: 'sy-veil' }, el('div', { class: 'sy-win' }, el('div', { class: 'sy-txt' }, el('b', { text: a.by }), `が、「${t}」と言っている。`, rest ? sub(`あなたには、${rest}。`) : null), el('div', { class: 'sy-bar' }, go, back))) };
  },

  // 残って いる 物が あるのに 先へ 進む 時の ひと言（止めは しない）
  sureBox() {
    const b = (kind, text, fn) => this.put(kind, el('button', { class: `sy-b ${kind === 'go' ? 'gold' : ''}`, 'data-k': `bar:${kind}`, text, onclick: (e) => { e.stopPropagation(); this.sure = false; fn(); this.paint(); } })), go = b('go', this.s.next.t, () => { this.sfx('confirm'); this.send('next'); }), back = b('back', 'もう少し調べたい', () => this.sfx('cancel'));
    return { go, back, el: el('div', { class: 'sy-veil' }, el('div', { class: 'sy-win' }, el('div', { class: 'sy-txt' }, el('b', { text: `${this.rest()}。` }), 'このまま、先へ進む？'), el('div', { class: 'sy-bar' }, go, back))) };
  },

  // ───── 手掛かり ─────
  ev_card(e) {
    const s = this.s, now = s.cards.find((x) => x.id === e.card.id), c = { ...e.card, ...now, need: now ? now.need : e.card.need }, pages = e.pages || c.pages || [], acts = list(c.act), last = e.i >= pages.length - 1, need = s.quiz || s.scene ? null : c.need, tag = list(c.q).map((id) => this.q1(id)?.label).filter(Boolean); this.looked.add(c.id); if (e.mode === 'ask' && !need && (s.quiz || s.scene)) { e.mode = 'read'; e.i = pages.length - 1; } // 読んで いる 間に 先へ 進んだ 時
    if (last && !c.done && now && acts.length && !e.rd) { e.rd = 1; this.send('read1', { card: c.id }); } // 終わりまで 読んだ → 題と 小さな 絵が かわる
    const back = ['戻る', () => { this.sfx('cancel'); this.shut(); }], tell = this.tellBtn(c), first = !e.again && !c.by;
    const head = [el('div', { class: 'sy-row' }, el('span', { class: 'sy-rib', text: c.by ? '証言' : first ? '手掛かり！' : '手掛かり' }), tag.length ? el('span', { class: 'sy-tag', text: `問い「${tag[0]}」に関係` }) : null), el('div', { class: 'sy-t', text: c.t })];
    if (e.mode === 'ask' && need?.fit) return this.fitPage(e, c, need, back);
    const fits = e.mode === 'ok' && e.fit, pic = { key: `card:${c.id}:${fits ? 'fit' : e.st}`, cls: e.st ? 'fade' : '', draw: night, layer: (w, h) => { const z = Math.min(w * 0.94, h * 1.02, 420), b = el('div', { class: `sy-loupe ${e.i || e.mode !== 'read' ? 'still' : ''}` }); b.style.width = `${Math.round(z)}px`; b.style.transform = 'translate(-50%, -50%)'; fill(b, (x, a) => loupe(x, a, (y, p, q) => (fits ? PIC.drawClue(y, 'match', p, q, 0) : this.clue(c, y, p, q, e.st)))); return [b]; } };
    if (e.mode === 'ok') return { key: `card:${c.id}:ok:${e.asked}`, stage: pic, head: this.boxes(wide() ? 2 : 4, e.asked, e.asked), body: [el('div', {}, el('span', { class: 'sy-rib green', text: '分かった！' })), say(e.res || '')], bar: { go: need ? ['次の問いへ', () => { e.mode = 'ask'; this.paint(); }] : ['調べを続ける', () => this.shut()], tell, back } };
    if (e.mode === 'ask' && need) return {
      key: `card:${c.id}:ask:${need.q || ''}`, stage: pic, slow: 1, body: [...head, e.no ? null : el('div', { class: 'sy-txt', text: pages[pages.length - 1] || '' }), el('div', { class: 'sy-ask', text: need.text }), e.no ? el('div', { class: 'sy-no sy-in', text: e.no }) : null, el('div', { class: `sy-ops ${need.opts.every((o) => (o.t || o).length < 10) ? 'two' : ''}` }, need.opts.map((o, i) => this.opt(`o:${i}`, o.t || o, e.sel === i, () => { e.sel = i; e.no = ''; })))],
      bar: { note: ['もう一度読む', () => { e.mode = 'read'; e.i = e.st = 0; this.paint(); }], go: ['これだ！', () => { e.asked = need.q || list(c.q)[0]; this.send('say', { card: c.id, i: e.sel }); }, { off: e.sel === null || e.sel === undefined }], tell, back }, focus: 'o:0',
    };
    const act = acts[e.i];
    return { key: `card:${c.id}:${e.i}`, guard: e.i ? NEXT : undefined, stage: pic, body: [...head, say(pages[e.i] || '')], bar: { note: e.i ? ['1つ前へ', () => { e.i--; if (acts[e.i]) e.st--; this.paint(); }] : null, go: !last ? [act || '次へ', () => { if (act) { e.st++; this.sfx('card'); } e.i++; this.paint(); }] : need ? [need.fit ? '形を合わせる' : '何が言える？', () => { e.mode = 'ask'; e.sel = null; this.paint(); }] : [e.again ? '閉じる' : '調べを続ける', () => this.shut()], tell, back } };
  },
  // 傷の 形合わせ: 紙に 写した あざを、物の 上へ 動かす（指でも、選んで A でも）
  fitPage(e, c, need, back) {
    const drop = (i) => { if (performance.now() < (this.fitAt || 0)) return; this.fitAt = performance.now() + 600; e.fit = 1; e.sel = i; e.no = ''; e.asked = need.q || 'weapon'; this.sfx('card'); this.paint(); this.fly?.(i); clearTimeout(this.fitT); this.fitT = setTimeout(() => { if (this.ev === e) this.send('say', { card: c.id, i }); }, 340); };
    return {
      key: `card:${c.id}:fit`, head: [el('div', { class: 'sy-t', text: '傷の形合わせ' }), sub(need.text)],
      stage: { key: `fit:${c.id}`, draw: night, layer: (w, h) => {
        const box = el('div', { class: 'sy-fits' }), hex = el('div', { class: 'sy-hex', 'aria-hidden': 'true' }); fill(hex, hexPaper);
        const bs = need.opts.map((o, i) => { const b = el('button', { class: e.sel === i ? 'sel' : '', 'data-k': `st:f${i}`, 'aria-label': `${o.t}に重ねる`, onclick: (v) => { v.stopPropagation(); drop(i); } }, el('span', { text: o.t })); fill(b, (x, a, d) => PIC.drawFit(x, o.s, a, d)); return b; }); box.append(...bs);
        const mid = (i) => { const b = bs[i]; return [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2]; }, at = ([x, y]) => { hex.style.left = `${Math.round(x)}px`; hex.style.top = `${Math.round(y)}px`; };
        at([w / 2, h / 2]); this.fly = (i) => { requestAnimationFrame(() => { if (hex.isConnected) { hex.classList.add('fly'); at(mid(i)); } }); }; this.home = () => { setTimeout(() => { if (hex.isConnected) { hex.classList.add('fly'); at([w / 2, h / 2]); } }, 700); }; if (e.sel !== null && e.sel !== undefined) this.fly(e.sel); else if (e.at2) at(mid(e.at2 - 1));
        let g = null; hex.addEventListener('pointerdown', (v) => { v.preventDefault(); hex.classList.remove('fly'); hex.setPointerCapture?.(v.pointerId); g = [v.clientX - hex.offsetLeft - hex.offsetWidth / 2, v.clientY - hex.offsetTop - hex.offsetHeight / 2]; });
        hex.addEventListener('pointermove', (v) => { if (g) at([v.clientX - g[0], v.clientY - g[1]]); });
        hex.addEventListener('pointerup', (v) => { if (!g) return; const x = v.clientX - g[0], y = v.clientY - g[1]; g = null; const n = bs.map((b, i) => [Math.hypot(mid(i)[0] - x, mid(i)[1] - y), i]).sort((p, q) => p[0] - q[0])[0]; if (n[0] < Math.max(60, Math.min(bs[0].offsetWidth, bs[0].offsetHeight) * 0.45)) drop(n[1]); });
        return [box, hex];
      } },
      body: [el('div', { class: 'sy-msg' }, e.no ? el('div', { class: 'sy-no sy-in', text: e.no }) : '紙に写したあざを、動かして重ねよう。')], bar: { tell: this.tellBtn(c), back }, focus: 'st:f0',
    };
  },
  pg_cards() {
    const l = this.cards(); return {
      key: 'cards', cls: 'full', head: this.row('手掛かり', `${l.length}枚${this.s.solo ? '' : '　自分だけに見える'}`, 'sy-top'), body: l.length ? this.grid((c) => this.card(c, false, () => this.look(c))) : el('div', { class: 'sy-txt', text: 'まだ、何も見つけていない。部屋の物を調べると、ここに入る。' }),
      bar: { tell: this.tellBtn(), back: ['戻る', () => this.back()] },
    };
  },

  // ───── 聞き込み ─────
  pg_talk(g) {
    const s = this.s, p = s.people.find((x) => x.id === g.who), lit = s.glow || {}, line = s.papers?.[p.id]?.line, m = this.msg, hello = list(p.hello);
    return {
      key: `talk:${p.id}`, head: this.title(p.id, line ? sub(line) : null), stage: this.man(p.id, p.mood || 'norm'),
      body: [el('div', { class: 'sy-txt sy-in' }, m ? `${m.name ? `${m.name}　` : ''}${m.t}` : hello.map((t) => { const l = this.line(t, p.id); return el('div', { text: quote(l.who, l.t) }); })), el('div', { class: 'sy-ops two' }, (p.topics || []).map((t) => this.btn(`t:${t.id}`, t.label, () => { this.sfx('confirm'); this.msg = null; this.send('talk', { who: p.id, topic: t.id }); }, `${lit.topic === t.id && lit.who === p.id ? 'lit' : ''} ${t.seen ? '' : 'dot'}`, t.seen ? el('span', { class: 'ok', text: '　✓' }) : null)))],
      bar: { note: ['事件ボード', () => { this.msg = null; this.open({ k: 'board' }); }], go: ['手掛かりを見せる', () => { this.msg = null; this.sel = null; this.open({ k: 'pick', who: p.id }); }, { dot: !!p.more, lit: !!lit.card && lit.who === p.id, off: !s.cards.length }], tell: this.tellBtn(), back: ['戻る', () => { this.msg = null; this.back(); }] }, focus: 't:night',
    };
  },
  pg_pick(g) {
    const s = this.s, l = this.cards(), c = l.find((x) => x.id === this.sel), said = s.papers?.[g.who]?.said || [], m = this.msg;
    return {
      fix: m ? el('div', { class: `sy-near ${this.hit}`, text: m.t }) : null,
      key: `pick:${g.who}`, cls: 'full', head: el('div', { class: 'sy-row sy-top' }, this.faceEl(g.who, 'norm', 44), el('div', { class: 'sy-t', style: { flex: '1' }, text: `${this.who(g.who)}に、どれを見せる？` })),
      body: [said.length ? el('div', { class: 'sy-quo sy-sub' }, said.slice(-3).map((t) => el('div', { text: `「${t}」` }))) : null, this.grid((x) => this.card(x, x === c, () => { this.sel = x.id; this.msg = null; }, x.shown?.includes(g.who) ? 'used' : ''))],
      bar: { go: ['これを見せる', () => { this.send('show', { who: g.who, card: c.id }); clearTimeout(this.lostT); this.lostT = setTimeout(() => { this.msg = { t: '返事が届かない。もう一度、見せてみよう。' }; this.hitAt = performance.now(); this.paint(); }, 4000); if (!c.hold) { this.pg.pop(); this.sel = null; } this.paint(); }, { off: !c }], tell: this.tellBtn(), back: ['戻る', () => { this.msg = null; this.back(); }] },
    };
  },
  // 話の 続き: 1まいずつ。done … 終わった 時
  lines(e, l, who, o = {}) {
    const n = this.line(l[e.i], who), last = e.i >= l.length - 1, done = o.done || (() => this.shut()), g = last && !o.done && e.give, sp = n.who || who;
    return {
      key: `${e.e}:${e.at}:${e.mode || ''}${e.i}`, guard: e.i > 0 ? NEXT : undefined, head: this.title(sp), stage: this.man(sp, n.face || e.face || 'norm', o.key, o),
      body: [say(quote(n.who, n.t)), g ? el('div', { class: 'sy-in' }, el('span', { class: 'sy-rib', text: '証言が、手掛かりになった' }), this.showCard(e.give)) : null],
      bar: { note: e.i > 0 ? ['1つ前へ', () => { e.i--; this.paint(); }] : null, go: last ? [o.end || '分かった', done] : ['次へ', () => { e.i++; this.sfx('talk'); this.paint(); }, { mute: 1 }], tell: this.tellBtn(g ? e.give : null), back: last ? null : ['終わりまで', () => { this.sfx('cancel'); e.i = l.length - 1; this.paint(); }] },
    };
  },
  ev_talk(e) { return this.lines(e, e.lines?.length ? e.lines : ['…'], e.who); },
  // 「それは、おかしい！」
  ev_break(e) {
    const s = this.s, c = typeof e.card === 'object' ? e.card : s.cards.find((x) => x.id === e.card), red = { key: 'rays', under: rays };
    if (e.mode === 'pre') return this.lines(e, e.pre, e.who, { end: '…待って', done: () => { e.mode = ''; e.i = -1; e.at = performance.now(); this.sfx('odd'); this.paint(); } });
    if (e.i >= 0) return this.lines(e, e.lines?.length ? e.lines : ['…'], e.who, red);
    return {
      key: `break:${e.at}`, cls: 'btm', guard: 900, head: this.title(e.who), stage: this.man(e.who, e.face || 'worry', 'shout', { under: rays, cls: 'shake', layer: () => [el('div', { class: 'sy-white' }), this.shoutEl('それは、おかしい！')] }),
      body: [el('div', { class: 'sy-bad', text: `「${String(e.word || '').replace(/^「|」$/g, '')}」` }), c ? this.showCard(c) : null], bar: { go: ['話の続きを聞く', () => { e.i = 0; this.paint(); }] },
    };
  },

  // ───── 事件ボード ─────
  pg_board() {
    const s = this.s, b = s.board, ok = b.qs.filter((q) => q.a && !q.tmp).length, f = (s.flash || []).filter((x) => x.ready && !x.done), g = s.glow || {}, W = wide(), qs = el('div', { class: 'sy-qs' }, b.qs.map((q) => this.box(q))); qs.style.setProperty('--n', '3');
    const tm = el('div', { class: 'sy-tm' }, el('div'), b.cols.map((t) => el('div', { class: 'h', text: t })), b.rows.flatMap((r) => [el('div', { class: 'n', text: this.who(r.who) }), ...r.cells.map((c) => el('div', { class: c?.t ? c.k || 'say' : 'em', text: c?.t || '？' }))]));
    const LOW = W && innerHeight < 521, leg = (k, t) => el('span', {}, el('i', { class: k }), t), legs = el('div', { class: 'sy-leg' }, leg('a', '確かめた'), leg('b', '本人の話だけ'), leg('c', '隠していた事')), note = b.note ? el('div', { class: 'sy-sub', text: b.note }) : null, acts = el('div', { class: 'sy-ops two' }, this.btn('rep', (s.rep || []).length > 1 ? '話を読み返す' : '昨日の夜を見る', () => { this.sfx('confirm'); if ((s.rep || []).length > 1) this.open({ k: 'rep' }); else this.send('again', { id: s.rep?.[0]?.id || 'intro' }); }), this.btn('hint', 'ヒントを聞く', () => { this.send('hint'); this.pg = [{ k: 'room' }]; this.paint(); }));
    return {
      key: 'board', cls: 'full', head: el('div', { class: 'sy-row sy-top' }, el('div', {}, el('span', { class: 'sy-t', text: '事件ボード' }), el('span', { class: 'sy-sub', text: `　${innerWidth < 350 || (LOW && innerWidth < 700) ? '' : '分かった事 '}${ok}／${b.qs.length}` })), LOW ? legs : null, this.btn('quit', '冒険をやめる', () => this.m.quit())),
      body: el('div', { class: `sy-bd ${note ? 'nt' : ''}` }, el('div', {}, W ? null : qs, this.rel(b, LOW), LOW ? acts : null), el('div', {}, W ? qs : null, tm, note, LOW ? null : legs, LOW ? null : acts)),
      bar: { note: [`手掛かり　${s.cards.length}`, () => this.open({ k: 'cards' }), { dot: s.cards.some((c) => c.need || (c.new && !this.looked.has(c.id))) }], go: ['ひらめき', () => { this.pick = null; this.open({ k: 'flash' }); }, { plain: !f.length, dot: !!f.length, lit: !!g.flash }], tell: this.tellBtn(), back: ['戻る', () => this.back()] },
    };
  },
  // 人の 間がら: まん中が 主人、四すみに 4人。顔を 押すと その 人の 紙
  rel(b, low = false) {
    const box = el('div', { class: 'sy-rel' }), T = b.ties.slice(0, 4), C = this.s.victim || 'c1_v', P = [[0, 0], [1, 0], [0, 1], [1, 1]], S = low || innerWidth < 350, F = S ? 46 : 56, X = low ? '25%' : `${S ? 38 : 48}px`, col = { good: '#6fd6a0', bad: '#ff8a90', none: '#8fa0e8' };
    fill(box, (x, w, h) => { x.lineWidth = 3.2; T.forEach((t, i) => { const [a, d] = P[i]; x.strokeStyle = t.lie ? col.bad : col[t.tone] || col.none; x.beginPath(); x.moveTo(w / 2, h / 2 - 10); const q = low ? w / 4 : S ? 38 : 48; x.lineTo(a ? w - q : q, d ? h - 62 : 32); x.stroke(); }); });
    const pn = (id, s, bd, lie, t) => { const c = this.faceEl(id, lie ? 'worry' : 'norm', s), e = el('button', { class: 'sy-pn', 'data-k': `p:${id}`, onclick: (v) => { v.stopPropagation(); this.sfx('confirm'); this.open({ k: 'paper', who: id }); } }, c, this.who(id), low && t?.t ? el('small', { class: t.lie ? 'bad' : t.tone || '', text: t.t }) : low ? null : el('small', { text: this.s.who?.[id]?.job || '' }), lie ? el('span', { class: 'sy-ng', text: '隠し事' }) : null); c.style.borderColor = bd; if (lie) e.lastChild.style.top = `${s - 17}px`; return e; };
    const put = (e, x, y) => { e.style.left = x; e.style.top = y; box.append(e); };
    put(pn(C, low ? 42 : S ? 60 : 72, '#ffd66b'), '50%', '50%');
    T.forEach((t, i) => { const [a, d] = P[i]; put(pn(t.who, F, t.lie ? '#ff7a80' : col[t.tone] || '#ecebf3', t.lie, t), a ? `calc(100% - ${X})` : X, d ? `calc(100% - ${S ? 40 : 46}px)` : S ? '40px' : '48px'); if (t.t && !low) put(el('div', { class: `sy-rl ${t.t.length < 6 ? 's' : ''} ${t.lie ? 'bad' : t.tone || ''}`, text: t.t, style: { maxWidth: `${{ 6: 3.6, 7: 4.6 }[t.t.length] || 5.6}em` } }), a ? 'calc(75% - 18px)' : 'calc(25% + 18px)', d ? 'calc(100% - 52px)' : '30px'); });
    return box;
  },
  pg_paper(g) {
    const s = this.s, id = g.who, p = s.papers?.[id] || {}, t = s.board.ties.find((x) => x.who === id), cs = s.cards.filter((c) => c.by === id), who = s.who?.[id];
    return {
      key: `paper:${id}`, head: this.title(id), stage: this.man(id, t?.lie ? 'worry' : 'norm', 'paper'),
      body: [p.line || who?.line ? el('div', { class: 'sy-txt', text: p.line || who.line }) : null, t?.t ? sub(`${this.who(s.victim || 'c1_v')}との間がら　${t.t}`) : null, who?.at ? sub(`今いる所　${who.at}`) : null, (p.said || []).length ? el('div', { class: 'sy-quo' }, p.said.map((x) => el('div', { text: `「${x}」` }))) : null, (p.saw || []).length ? el('div', { class: 'sy-quo' }, sub('気づいた事'), p.saw.map((x) => el('div', { text: `・${x}` }))) : null, cs.length ? el('div', { class: 'sy-cards' }, cs.map((c) => this.card(c, false, () => this.look(c)))) : null],
      bar: { tell: this.tellBtn(), back: ['戻る', () => this.back()] },
    };
  },
  pg_rep() { return { key: 'rep', cls: 'full', head: this.row('もう一度見る', '', 'sy-top'), body: el('div', { class: 'sy-ops' }, (this.s.rep || []).map((r) => this.btn(`re:${r.id}`, r.name, () => { this.sfx('confirm'); this.send('again', { id: r.id }); }))), bar: { back: ['戻る', () => this.back()] } }; },

  // ───── ひらめき ─────
  pg_flash(g) { return this.flash(g); },
  flash(g) {
    const s = this.s, l = (s.flash || []).filter((f) => f.ready && !f.done), f = g.id ? s.flash.find((x) => x.id === g.id && !x.done) : l.length === 1 ? l[0] : null, back = g.force ? null : ['戻る', () => { this.pick = null; if (g.id && l.length > 1) { g.id = null; this.miss = null; this.sfx('cancel'); this.paint(); } else this.back(); }];
    if (!f) {
      const done = (s.flash || []).filter((x) => x.done);
      return { key: 'flash0', cls: 'full', head: this.row('ひらめき', '', 'sy-top'), body: [el('div', { class: 'sy-txt', text: l.length ? 'どの「なぜ？」を考える？' : '今は、つなげる問いが無い。手掛かりが増えると、ここに「なぜ？」が出る。' }), el('div', { class: 'sy-ops' }, l.map((x) => this.btn(`fl:${x.id}`, x.q, () => { this.sfx('confirm'); g.id = x.id; this.pick = null; this.paint(); }, s.glow?.flash === x.id ? 'lit' : ''))), done.length ? sub('解けた問い') : null, ...done.map((x) => el('div', { class: 'sy-quo' }, el('b', { text: x.q }), ...list(x.lines).slice(-1).map((t) => sub(this.line(t).t))))], bar: { tell: this.tellBtn(), back } };
    }
    const P = (this.pick ||= []), cs = P.map((id) => s.cards.find((c) => c.id === id)), put = (c) => { const i = P.indexOf(c.id); this.miss = null; if (i >= 0) P.splice(i, 1); else { if (P.length > 1) P.shift(); P.push(c.id); } };
    const H = s.hint?.of === `flash:${f.id}` ? s.hint : null, m = this.miss; // 返事は、選んだ 2枚の すぐ 下の 動かない 帯に。ヒントが 先・外れの 文は その 下
    return {
      fix: [H ? el('div', { class: `sy-hint ${m ? '' : this.hit}` }, el('b', { text: `ヒント${H.lv}　` }), H.text) : null, m ? el('div', { class: `${m.near ? 'sy-near' : 'sy-no'} ${this.hit}`, text: m.t }) : null, H || m ? null : sub('2枚選んで、「つなぐ」を押そう。')],
      key: `flash:${f.id}`, head: [sub(g.force && !s.solo ? '全員で、同じ問いを考える' : 'つながる手掛かりを、2つ選ぼう'), el('div', { class: 'sy-t', text: f.q })], stage: { key: `flash:${f.id}`, draw: night, layer: (w, h) => [this.slots(w, h, cs[0], cs[1], false)] },
      body: [this.grid((c) => el('button', { class: `sy-card ${P.includes(c.id) ? 'sel' : ''}`, 'data-k': `c:${c.id}`, onclick: (e) => { e.stopPropagation(); this.sfx('cursor'); put(c); this.paint(); } }, this.thumb(c), el('b', { text: c.t })))],
      bar: { go: ['つなぐ', () => { this.pair = { id: f.id, c: [...P] }; this.send('flash', this.pair); }, { off: P.length < 2 }], note: [H ? `ヒント　${H.lv}／3` : 'ヒント', () => { this.miss = null; this.send('hint', { flash: f.id }); }, { mute: 1 }], tell: this.tellBtn(), back },
    };
  },
  ev_flash(e) {
    const s = this.s, f = s.flash?.find((x) => x.id === e.id), cs = list(e.c || (this.pair?.id === e.id ? this.pair.c : null)).map((id) => s.cards.find((c) => c.id === id)), qs = Object.keys(e.sets || {}), l = e.lines || [''];
    if (!e.steps?.length && e.scn) e.scn = null;
    if (e.steps?.length && !e.shown) { if (!e.scn) { e.scn = 1; this.replay(`f${e.id}`, e.steps); } return this.scene(this.scn2, false, () => { e.shown = 1; e.i = 0; this.paint(); }); }
    const last = e.i >= l.length - 1, n = this.line(l[e.i] ?? ''), pic = e.pic || f?.pic, view = pic && e.i > 0;
    return {
      key: `flashed:${e.at}:${e.i}`, cls: 'btm', guard: e.i ? NEXT : 900, head: [el('div', { class: 'sy-t', text: e.q || f?.q || '' }), last && qs.length ? this.boxes(1, qs[0], qs[0]) : null],
      stage: view ? { key: `fpic:${pic}`, cls: 'fade', live: true, draw: (x, w, h, ms) => PIC.drawPic(x, pic, w, h, ms, { pad: 0 }) } : { key: `flashed:${e.at}`, draw: night, layer: (w, h) => { const z = Math.min(w * 0.8, h * 0.62, 300), t = el('div', { class: 'sy-big', text: 'ひらめいた！' }); t.style.bottom = `${Math.round(h * (h > 400 ? 0.12 : 0.03))}px`; return [this.star(w / 2, h * 0.66, z), this.slots(w, h, cs[0], cs[1], true), t, e.i ? null : el('div', { class: 'sy-white' })]; } },
      body: [el('div', { class: 'sy-txt sy-in' }, last ? el('b', { text: n.t }) : quote(n.who, n.t)), last && qs.length ? el('div', {}, el('span', { class: 'sy-tag', text: `問い「${this.q1(qs[0])?.label || ''}」の答えが、変わった` })) : null],
      bar: { note: e.i ? ['1つ前へ', () => { e.i--; this.paint(); }] : null, go: last ? ['推理に加える', () => this.shut()] : ['次へ', () => { e.i++; this.sfx('talk'); this.paint(); }, { mute: 1 }] },
    };
  },

  // ───── 答え合わせ・推理ショー ─────
  // 舞台: 上からの 光と、4人（focus … 今 話して いる 人を 大きく）
  crowd(focus, mood) {
    const ids = this.s.board.rows.map((r) => r.who);
    return (x, w, h) => { stageLight(x, w, h); PIC.drawCast(x, ids, w, h, { focus: focus && isFace(focus) ? focus : null, mood: mood || 'norm' }); };
  },
  fam(q) { return q.names?.length > 1 ? el('div', { class: 'sy-fam' }, q.names.map((n) => el('span', { class: n.ok ? 'ok' : '' }, el('b', { text: n.n }), n.ok ? '　決めた' : `　考え中${n.at ? `「${n.at}」` : ''}`))) : null; },
  quiz(q) {
    const s = this.s, id = `${q.show ? 's' : 'c'}${s.ch}:${q.i}:${list(q.back).length ? 1 : 0}`; if (this.qid !== id) { this.qid = id; this.sel = this.sel2 = null; this.bi = 0; this.bk = list(q.back).length ? 1 : 0; this.peek = false; if (this.bk) this.sfx('buzz'); }
    const head = this.row(q.show ? '推理ショー' : '答え合わせ', q.pre ? '' : q.show && q.i >= q.n - 1 ? '最後の問い' : `問い ${Math.min(q.i + 1, q.n)}／${q.n}`), cards = q.pick === 'card' || q.pick === 'both', who = q.pick === 'who' || q.pick === 'both', stage = (f, m) => ({ key: `st:${f || ''}:${m || ''}`, draw: this.crowd(f, m) });
    if (this.bk) { // はずれた 後の 返し
      const l = list(q.back), n = this.line(l[this.bi]), more = this.bi < l.length - 1;
      return { key: `back:${id}:${this.bi}`, cls: 'btm', guard: this.bi ? NEXT : 600, head, stage: stage(n.who, n.face || 'norm'), body: [el('div', {}, el('span', { class: 'sy-rib', text: 'まだ、合わない所がある' })), n.who ? el('div', { class: 'sy-name', text: this.who(n.who) }) : null, say(quote(n.who, n.t))], bar: { go: [more ? '次へ' : 'もう一度考える', () => { if (more) { this.bi++; this.sfx('talk'); } else this.bk = 0; this.paint(); }, { mute: 1 }] } };
    }
    if (this.peek) return { key: 'peek', cls: 'full', head: this.row('手掛かり', `${s.cards.length}枚`, 'sy-top'), body: this.cards().map((c) => this.showCard(c)), bar: { back: [q.done ? '戻る' : '問いへ戻る', () => { this.peek = false; this.sfx('cancel'); this.paint(); }] } };
    if (q.done || !q.text) { // 先に 終わった 人。待つ 間に できる 事を 書く
      const w = s.wait, many = w?.of > 1;
      return { key: `wait:${id}`, head, stage: stage(), body: [q.text && !q.pre ? el('div', { class: 'sy-txt', text: q.text }) : null, el('div', { class: 'sy-yes', text: q.pre ? 'どの問いも、もう解けている。' : '答えを決めた。' }), many ? el('div', { text: `ほかの人を待っている　${w.n}／${w.of}` }) : null, this.fam(q), many ? el('div', { class: 'sy-quo' }, '待つ間に、手掛かりを見返せる。', s.solo ? '' : '困っている人には、「みんなに話す」で伝えよう。') : null, w?.left ? el('div', { class: 'sy-sub' }, this.count(w.left)) : null], bar: { note: [`手掛かり　${s.cards.length}`, () => { this.peek = true; this.paint(); }], tell: this.tellBtn() } };
    }
    const got = !!this.sel2 && s.cards.some((c) => c.id === this.sel2), ok = q.pick ? (!who || this.sel !== null) && (!cards || got) : this.sel !== null, focus = who ? this.sel : q.about && isFace(q.about) && q.about !== s.victim ? q.about : s.board.rows.map((r) => r.who).find((k) => q.text.includes(this.who(k))) || null; // 問いの 中の 人
    const C = cards && s.cards.find((c) => c.id === this.sel2), chip = (t, v, pic) => el('div', { class: `sy-chip ${v ? 'on' : ''}` }, pic || el('small', { text: t }), el('b', { text: v || '？' })); // 選んだ 物は、下へ 送っても 見える 帯に
    return {
      fix: who || cards ? el('div', { class: 'sy-picks' }, who ? chip('選んだ人', this.sel === null ? '' : this.who(this.sel), this.sel === null ? null : this.faceEl(this.sel, 'norm', 28)) : null, cards ? chip('証拠', C?.t || '') : null) : null,
      key: `quiz:${id}`, slow: 1, head: [head, q.show ? null : q.q ? this.boxes(wide() ? 2 : 4, q.q) : null], stage: stage(focus, q.show && q.i >= q.n - 1 ? 'worry' : ''),
      body: [el('div', { class: 'sy-txt' }, el('b', { text: q.text })),
        who ? el('div', { class: 'sy-who' }, q.opts.map((o) => this.opt(`w:${o.id}`, this.faceEl(o.id, 'norm', 60), this.sel === o.id, () => { this.sel = o.id; }, '', el('span', { text: o.t || this.who(o.id) })))) : null,
        cards ? el('div', { class: 'sy-ask', text: q.pick === 'both' ? '決め手の証拠は？' : '見せる証拠を、1つ選ぼう' }) : null, cards ? this.grid((c) => this.card(c, this.sel2 === c.id, () => { this.sel2 = c.id; })) : null,
        q.pick ? null : el('div', { class: 'sy-ops' }, q.opts.map((o, i) => this.opt(`o:${i}`, o.t || o, this.sel === i, () => { this.sel = i; }))), this.fam(q)],
      bar: { note: [`手掛かり　${s.cards.length}`, () => { this.peek = true; this.paint(); }], go: [q.show && cards ? 'これを見せる' : 'これだ！', () => this.send('ans', { v: q.pick === 'both' ? [this.sel, this.sel2] : q.pick === 'card' ? this.sel2 : this.sel }), { off: !ok }], tell: this.tellBtn() }, focus: q.pick ? (who ? 'w:' + q.opts[0].id : '') : 'o:0', goto: q.pick === 'both' && this.sel !== null && !got ? '.sy-ask' : '',
    };
  },
  // もう 解けて いた 問いの まとめ（1まいだけ）
  ev_sum(e) {
    const l = list(e.l), cs = list(e.cards), g = el('div', { class: 'sy-qs' }, l.map((q) => el('div', { class: 'sy-q ok' }, el('small', { text: q.q }), el('b', { text: q.tx })))); g.style.setProperty('--n', '2');
    return {
      key: `sum:${e.at}`, cls: 'btm', guard: 700, head: this.row('答え合わせ', '解けている問い'),
      stage: { key: `sum:${e.at}`, draw: night, layer: (w, h) => { const t = el('div', { class: 'sy-big', text: 'そのとおり！' }); t.style.bottom = `${Math.round(h * 0.07)}px`; return [this.star(w / 2, h * 0.42, Math.min(w * 0.8, h * 0.84, 320)), t]; } },
      body: [g, cs.length ? el('div', { class: 'sy-cards' }, cs.map((c) => el('div', { class: 'sy-card' }, this.thumb(c), el('b', { text: c.t })))) : null], bar: { go: ['次へ', () => this.shut()] },
    };
  },
  ev_reveal(e) {
    const l = list(e.lines), n = e.i ? this.line(l[e.i - 1]) : null, still = e.who && e.ok, hit = list(e.hit), head = this.row(e.show || this.s.ch >= 4 ? '推理ショー' : '答え合わせ', e.n && e.no >= 0 ? `問い ${e.no + 1}／${e.n}` : ''), cs = list(e.cards), more = e.i < l.length;
    const go = ['次へ', more ? () => { e.i++; this.sfx('talk'); this.paint(); } : () => this.shut(), { mute: more }];
    if (n) return { key: `rev:${e.at}:${e.i}`, cls: 'btm', guard: NEXT, head, stage: { key: `st:${n.who || ''}:${n.face || ''}`, draw: this.crowd(n.who, n.face || 'norm') }, body: [n.who ? el('div', { class: 'sy-name', text: this.who(n.who) }) : null, say(quote(n.who, n.t))], bar: { note: ['1つ前へ', () => { e.i--; this.paint(); }], go } };
    return {
      key: `rev:${e.at}`, cls: 'btm', guard: 700, head: [head, sub(e.q || '')],
      stage: still ? { key: 'alone', cls: 'fade', live: true, draw: (x, w, h, ms) => PIC.drawPic(x, 'alone', w, h, ms, { pad: 0 }) } : { key: `rev:${e.at}`, draw: night, layer: (w, h) => { const t = el('div', { class: 'sy-big', text: e.ok ? 'そのとおり！' : '本当は、こうだ' }); t.style.bottom = `${Math.round(h * 0.07)}px`; return [this.star(w / 2, h * 0.42, Math.min(w * 0.8, h * 0.84, 320)), t]; } },
      body: [el('div', { class: 'sy-txt sy-in' }, el('b', { text: e.tx })), hit.length ? el('div', { class: 'sy-yes', text: `${hit.join('、')}が、見事に当てた！` }) : null, cs.length ? sub(this.s.solo ? 'この手掛かりが、ボードに入った' : 'この手掛かりが、皆のボードに入った') : null, cs.length ? el('div', { class: 'sy-cards' }, cs.map((c) => el('div', { class: 'sy-card' }, this.thumb(c), el('b', { text: c.t })))) : null], bar: { go },
    };
  },
  ev_ch(e) { return { key: `ch:${e.ch}`, guard: 900, cls: 'scene', stage: { key: `ch:${e.ch}`, draw: night, layer: () => [el('div', { class: 'sy-chap' }, el('span', { text: `第${e.ch}章` }), el('b', { text: e.tx.length > 10 ? e.tx.replace('、', '、\n') : e.tx }))] }, body: el('div', { class: 'sy-txt', text: this.goal(e.ch) }), bar: { go: ['始める', () => this.shut()] } }; },

  // みんなが 先へ 進んで、飛んで しまった 話。その場で 読める
  skipPage(l) {
    const read = (x) => { this.sfx('confirm'); this.send('again', { id: x.id }); };
    return {
      key: `skip:${l.length}`, guard: 700, head: this.row('まだ読んでいない話がある', ''), stage: { key: 'skip', draw: this.crowd() },
      body: [el('div', { class: 'sy-txt', text: 'みんなが待っていたので、話が先へ進んだ。飛んだ話は、今ここで読める。' }), l.length > 1 ? el('div', { class: 'sy-ops' }, l.map((x) => this.btn(`sk:${x.id}`, `「${x.name}」を読む`, () => read(x)))) : null],
      bar: { go: [l.length > 1 ? '順に読む' : `「${l[0].name}」を読む`, () => read(l[0]), { mute: 1 }], tell: this.tellBtn(), back: ['読まずに進む', () => { this.sfx('cancel'); this.send('skipok'); }] },
    };
  },

  // ───── 話の 場面（1人1人の 速さで 送る）─────
  ev_scene() { return this.scene(this.scn2, false, () => this.shut()); },
  // 段を 進める: 絵・音・間は 続けて、文の 所で 止まる
  step(c, shut) {
    clearTimeout(c.timer); const l = c.steps; c.i++; const put = (o) => { c.txt = o; (c.hist ||= []).push({ ...o, pic: c.pic }); c.b = 0; this.paint(); };
    for (; c.i < l.length; c.i++) {
      const [k, a, b, f] = l[c.i];
      if (k === 'pic') { c.pic = a; c.txt = null; } else if (k === 'sfx') { this.sfx(a); c.kan = a; if (a === 'bell' || a === 'knock') { this.paint(); this.kan(a === 'bell' ? 'カーン' : 'ドン、ドン、ドン', a === 'bell'); } } else if (k === 'wait') { c.hold = true; c.timer = setTimeout(() => { c.hold = false; this.step(c, shut); }, a); this.paint(); return; } else if (k === 'hold') { put({ t: '', btn: a || '次へ' }); return; } else if (k === 'say') { put({ who: a, t: b, face: f }); return; } else if (k === 'seat') { c.seat = [...list(a)]; if (c.seat.length) { this.sfx('sparkle'); put({ seat: 1, t: c.seat.shift() }); return; } }
    }
    c.end = true; if (shut) shut(); else { this.send('read', { no: c.no }); this.paint(); }
  },
  // 音を 消して いても 分かる ように、鐘の 輪と「カーン」
  kan(t, ring) { const w = this.w; if (!w) return; for (const e of w.stage.querySelectorAll('.sy-kan, .sy-ring')) e.remove(); const a = [ring ? el('div', { class: 'sy-ring' }) : null, el('div', { class: `sy-kan ${t.length > 5 ? 'long' : ''}`, text: t })].filter(Boolean); w.stage.append(...a); setTimeout(() => a.forEach((e) => e.remove()), 1500); },
  // shut … 見直しを 閉じる（みんなで 見る 時は 無し）
  scene(c, done, shut = null) {
    c.b ||= 0; if (c.i < 0 && !c.on) { c.on = 1; setTimeout(() => { if (c.i < 0) this.step(c, shut); }, 0); }
    const w = this.s.wait, h = c.hist || [], cur = c.b ? h[h.length - 1 - c.b] : c.txt, pic = cur?.pic || c.pic, over = done || c.end, quiet = !over && !cur;
    const go = () => { if (c.b) { c.b--; this.paint(); return; } if (c.hold || over || c.i < 0) return; if (c.seat?.length) { c.txt = { seat: 1, t: c.seat.shift() }; c.hist.push({ ...c.txt, pic: c.pic }); this.sfx('sparkle'); this.paint(); return; } this.sfx('talk'); this.step(c, shut); };
    const old = [...(this.w?.stage.querySelectorAll('.sy-kan, .sy-ring') || [])];
    return {
      key: `scene:${c.no}:${over ? 'end' : ''}`, guard: 200, cls: `scene ${quiet ? 'quiet' : ''} ${!over && cur?.btn ? 'hold' : ''} ${shut ? 'rep' : ''}`, head: c.id === 'truth' ? el('div', { class: 'sy-t', text: '真相の再現' }) : null,
      stage: { key: `pic:${c.no}:${pic}`, cls: 'fade', live: true, draw: (x, W, H, ms) => { if (pic) PIC.drawPic(x, pic, W, H, ms, { pad: this.w?.pan?.offsetHeight || 150 }); else this.crowd()(x, W, H - (this.w?.pan?.offsetHeight || 150)); }, layer: () => { const b = el('button', { class: 'sy-tap no-pad', tabindex: '-1', 'aria-label': '次へ', onclick: (e) => { e.stopPropagation(); go(); } }); return [b, ...old]; } },
      body: over ? [el('div', { class: 'sy-txt', text: w?.of > 1 ? `${w.who?.length ? w.who.join('、') : 'ほかの人'}を待っている　${w.n}／${w.of}` : '先へ進む…' }), w?.left ? el('div', { class: 'sy-sub' }, this.count(w.left)) : null] : cur ? [cur.seat ? el('div', {}, el('span', { class: 'sy-rib', text: 'あなたの席から見えた事' })) : cur.who ? el('div', { class: 'sy-name', text: this.who(cur.who) }) : null, cur.t ? say(quote(cur.who, cur.t)) : null] : null,
      bar: over ? (c.again || this.s.solo ? {} : { note: ['みんなに話す', () => this.m.openTell()] }) : { note: h.length > c.b + 1 ? ['1つ前へ', () => { c.b++; this.paint(); }] : null, back: shut ? ['見るのをやめる', () => { clearTimeout(c.timer); this.sfx('cancel'); shut(); }] : null, go: [cur?.btn || '次へ', go, { mute: 1, off: !!c.hold && !c.b }] },
    };
  },
};
