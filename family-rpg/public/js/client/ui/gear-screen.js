// 第144回: 絵で 選ぶ 装備の 画面・見た目装備の 画面（家族の ねがい「文字だけだと、どの 装備か わからない」）
//
//   openGear(menu, who)       … 装備の 全体（まん中に 大きい 自分・左右に 部位の 札・下に 強さと 仲間の 顔）。もどったら おわる
//   pickTile(host, spec)      … 1つの 部位を 選ぶ 画面（着てみる・今 → これ・持ち物の 絵の 表）。装備・見た目・闘技場の 貸し出し〈ui/monarena-gear.js〉で 共通
//   askBox(host, title, …)    … はい・いいえ の まど（この 画面の 上に 出す）
//   ・きまり（装備できる 物・おすすめ・もとが強い・強さの 比べ・入れかえ）は 今までと おなじ shared/equip-plan.js・gear-base.js・ui/equip-compare.js
//   ・ならび … shared/gear-sort.js（入手順・強さ順・レア度順・種類順。もう一度 おすと 逆）。武器は 種類で しぼれる
//   ・操作 … 札を 1回 おすと 着てみる・もう一度か「決定」で 決める。十字キーで となりの 札へ・L/R … ならび・L2/R2 … 強さ／効果・Y … 種類で しぼる
//   ・host … { game, hook(fn) }（hook … まどを とじる 時に よぶ。Counter の hook）
import { capOf, lvText } from '../../shared/level-cap.js';
import { el, esc, ListMenu, moreMark, toast } from './dom.js';
import { gearCss } from './gear-css.js';
import { gearStage } from './gear-stage.js';
import { gearIcon, gearIcons } from '../render/gear-icon.js';
import { faceURL } from '../field.js';
import { equipCompareHtml } from './equip-compare.js';
import { gearDetailHtml, gearText } from './info.js';
import { gearSortPref, setGearSortPref, gotOldPref, setGotOldPref, gotLabel, lookSortPref, setLookSortPref } from '../prefs.js';
import { ITEMS, SLOT_NAMES, SLOTS, WEAPON_CAT_NAMES, baseItemId } from '../../shared/data/items.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { colorMon } from '../../shared/data/variants.js';
import { rarityOf, starsOf } from '../../shared/data/rare-loot.js';
import { jobLabel } from '../../shared/job-label.js';
import { computeStats, monsterSlots, canEquipChar } from '../../shared/stats.js';
import { gearChoices, gearScore, sortGearChoices } from '../../shared/equip-plan.js';
import { baseStronger, forgeLabel } from '../../shared/gear-base.js';
import { gotRank } from '../../shared/got-order.js';
import { sortGearList, SORT_NAMES, LOOK_SORTS } from '../../shared/gear-sort.js';
import { shapeSource } from '../../shared/gear-r88.js';
import { shownEquip, lookChoices, LOOK_SLOTS, LOOK_NONE } from '../../shared/look-equip.js';

const GEAR_ORDER = ['got', 'power', 'rare', 'type'];
// 画面の ならび（左上から 右下へ。十字キーの 左右の じゅん）
const SLOT_ORDER = ['weapon', 'head', 'shield', 'armor', 'acc'];
const nameOf = (id) => ITEMS[id]?.name || 'なし';
// 札の 名前: きたえた 数は 外に 出すので、もとの 名前
const shortName = (id) => (ITEMS[id]?.plus || ITEMS[id]?.lb ? ITEMS[baseItemId(id)]?.name || nameOf(id) : nameOf(id));

// ───────────── 札 ─────────────
// opt: { slot（部位の 名前を 上に）, n, who: { src, name }, tags: [[字, 種類]], diff: 今の 装備との 差（gearGain） }
//   部位の 札（slot）と 比べる 札（out）は、名前を わくの 下に 出す（わくは 小さく、名前は 広く 2行まで）
export function gearTile(id, { slot = '', out = !!slot, n = 0, who = null, tags = [], word = '', diff = null } = {}) {
  const name = (t, long = false) => el('div', { class: `gt-nm ${long ? 'long' : ''}` }, el('span', { text: t }));
  const pack = (gt, nm) => { if (!out) { gt.append(nm); return gt; } return el('div', { class: 'gt-out' }, gt, nm); };
  if (!ITEMS[id]) {
    const gt = el('div', { class: `gt ${word ? 'word' : 'none'}` },
      slot ? el('span', { class: 'gt-slot', text: slot }) : null,
      el('div', { class: 'gt-pic' }, el('span', { text: word || '＋' })), word ? tagRow(tags) : null);
    return word && !out ? gt : pack(gt, name(word ? '' : tags[0]?.[0] ? `なし（${tags[0][0]}）` : 'なし'));
  }
  const nm = shortName(id);
  const pic = el('div', { class: 'gt-pic' }, gearIcon(id, 72));
  const plus = forgeLabel(id);
  // 絵の 下の はし: 数・鍛えた 数の 行 → しるしの 行（重ならない）
  const cnt = n > 1 || plus ? el('div', { class: 'gt-cnt' }, el('span', { class: 'gt-n', text: n > 1 ? `×${n}` : '' }), el('span', { class: 'gt-plus', text: plus })) : null;
  const t = tagRow(tags);
  if (cnt || t) pic.append(el('div', { class: 'gt-foot' }, cnt, t));
  return pack(el('div', { class: `gt r${rarityOf(id)}` },
    el('span', { class: 'gt-star', text: `★${Math.max(1, starsOf(id))}` }),
    diff ? el('span', { class: `gt-d ${diff.d > 0 ? 'up' : 'down'} ${`${diff.n}${Math.abs(diff.d)}`.length > 3 ? 'long' : ''}`, text: `${diff.n}${diff.d > 0 ? '↑' : '↓'}${Math.abs(diff.d)}` }) : null,
    who ? el('img', { class: 'gt-who', src: who.src, alt: who.name, title: who.name }) : null,
    slot ? el('span', { class: 'gt-slot', text: slot }) : null,
    pic), name(nm, nm.length > 12));
}
const tagRow = (tags) => (tags.length ? el('div', { class: 'gt-tags' }, ...tags.map(([t, k]) => el('span', { class: `gt-tag ${k || ''}`, text: t }))) : null);

// 札の 右上の「↑176」「↓12」: 今の 装備との 差。武器は 攻撃力・よろい・たて・頭は 守備力
//   アクセサリーは いちばん 大きく かわる 強さ 1つ（何の 強さか 分かる ように 1字 付ける）。かわらない 時は null
const MAIN_STAT = { weapon: 'atk', armor: 'dfn', shield: 'dfn', head: 'dfn' };
const SHORT_STAT = [['atk', '攻'], ['dfn', '守'], ['agi', '速'], ['mag', '魔'], ['heal', '回'], ['maxHp', 'HP'], ['maxMp', 'MP']];
export function gearGain(c, slot, cur) {
  const at = (id) => computeStats({ ...c, equip: { ...(c.equip || {}), [slot]: id || null } });
  const st0 = at(cur), memo = new Map();
  return (id) => {
    if (memo.has(id)) return memo.get(id);
    const st = at(id), k = MAIN_STAT[slot];
    let r = null;
    if (k) r = { d: st[k] - st0[k], n: '' };
    else for (const [s, n] of SHORT_STAT) if (Math.abs(st[s] - st0[s]) > Math.abs(r?.d || 0)) r = { d: st[s] - st0[s], n };
    r = r?.d ? r : null;
    memo.set(id, r);
    return r;
  };
}

export const faceOf = (c) => { try { return faceURL({ look: c.look, job: c.job, eq: shownEquip(c), mon: colorMon(c.species, c.color) }); } catch { return ''; } };

// メニューを 開いた 時: 自分と 仲間が 着けて いる 物の 絵を 先に かいて おく（装備の 画面を 開いた 時に 灰色で 出ない ように）
export function warmGear(chars) {
  gearIcons().warm(chars.flatMap((c) => SLOTS.flatMap((s) => [c?.equip?.[s], c?.lookEquip?.[s]])).filter((id) => ITEMS[id]));
}

// ───────────── まど ─────────────
function shell(host, cls, title, sub, onBack) {
  gearCss();
  const sfx = (x) => host.game.audio?.sfx(x);
  const back = el('div', { class: 'modal-back', style: { zIndex: 4 } });
  const root = el('div', { class: `win panel gs ${cls}` },
    el('div', { class: 'gs-top' },
      el('button', { class: 'btn', text: '← もどる', 'aria-label': 'もどる', onclick: (e) => { e.stopPropagation(); sfx('cancel'); onBack(); } }),
      el('div', { class: 't' }, title, sub ? el('span', { class: 's', text: sub }) : null)));
  document.getElementById('ui').append(back, root);
  return { root, sfx, remove() { back.remove(); root.remove(); } };
}
// この 画面では 画面の 十字キーを 出さない（札を じかに おせる。その ぶん 絵を 大きく）
const noPad = (m) => { m.handler.pad = false; return m; };

// はい・いいえ など（body … 中み）。もどりち: value（やめたら null）
export function askBox(host, title, items, { body = null, cls = '', note = null } = {}) {
  gearCss();
  return new Promise((resolve) => {
    const g = host.game;
    const sfx = (x) => g.audio?.sfx(x);
    const back = el('div', { class: 'modal-back gs-pop-back', onclick: () => { sfx('cancel'); done(null); } });
    const m = noPad(new ListMenu(g.input, { items, cols: body ? 2 : 1, sound: sfx, back: null, preview: body, onSelect: (it) => done(it.value), onCancel: () => done(null) }));
    const box = el('div', { class: `win panel center-panel gs-pop ${cls}`, style: { width: 'min(94vw, 560px)', background: 'var(--win-solid)' } }, el('div', { class: 'small gold pick-title', text: title }));
    if (note?.text) box.append(el('div', { class: `pick-note ${note.cls || ''}`, text: note.text }));
    if (body) {
      const nav = m.nav.bind(m);
      m.nav = (a, rep) => {
        if (a !== 'up' && a !== 'down') return nav(a, rep);
        body.scrollTop += (a === 'up' ? -1 : 1) * Math.max(40, body.clientHeight * 0.6);
      };
      box.append(body);
    }
    box.append(m.root);
    document.getElementById('ui').append(back, box);
    const unhook = host.hook?.(() => done(null));
    let over = false;
    function done(v) {
      if (over) return;
      over = true;
      unhook?.();
      m.blur();
      back.remove();
      box.remove();
      resolve(v);
    }
    m.focus();
  });
}

// ───────────── 1つの 部位を 選ぶ ─────────────
// spec:
//   mode 'gear'・'look' / title / c（着る 人。equip が 今の 装備）/ slot / cur（今の 物の id か null）
//   lead … 先頭の 札 [{ value, id, word, tags }]（外す・いつもの装備 など。id … 比べる 時の 品。null は 外す）
//   rows … [{ value, id, n, who: { src, name }, tags, note, score, other（だれかが 使っている） }]
//   eqOf(row) … 着てみる 装備 / sorts … ならびの 名前 / rank … 入手順（id → 新しさ）/ start … はじめの 札の value
//   commit(row) … 決めた 時に サーバーへ 送って 返事を 待つ（待つ 間は 押した 札に「…」・2重に 押せない）。undefined を かえすと やめて この 画面の まま
//   infoOf(row) … くわしい 文の HTML（見た目装備 など。なければ 強さ・効果）
// もどりち: えらんだ row（やめたら null）
export function pickTile(host, spec) {
  const g = host.game;
  const { c, slot, cur, mode = 'gear' } = spec;
  const look = mode === 'look';
  return new Promise((resolve) => {
    let over = false;
    const s = shell(host, `gs-pick ${look ? 'look' : ''}`, spec.title, spec.sub || '', () => done(null));
    // ── 上: 着てみた 人・今 → これ ──
    const stage = gearStage(g, c, spec.eqOf(null));
    const turn = stage.canTurn ? el('button', { class: 'btn gs-turn', text: '回す', onclick: (e) => { e.stopPropagation(); s.sfx('cursor'); stage.turn(); } }) : null;
    const pair = el('div', { class: 'gp-pair' });
    const info = el('div', { class: 'gp-info', 'data-preview': '' });
    let busy = false; // サーバーの 返事を 待って いる
    let view = 0;
    const VIEWS = ['強さ', '効果'];
    const tabs = el('div', { class: 'gp-tabs' }, ...VIEWS.map((t, i) => el('button', { class: `btn ${i === view ? 'on' : ''}`, text: t, onclick: (e) => { e.stopPropagation(); setView(i); } })));
    const setView = (i) => {
      view = (i + VIEWS.length) % VIEWS.length;
      s.sfx('cursor');
      [...tabs.children].forEach((b, k) => b.classList.toggle('on', k === view));
      info.scrollTop = 0;
      show(m.current);
    };
    // ── ならび・しぼる ──
    const sorts = spec.sorts;
    let sort = look ? lookSortPref() : gearSortPref();
    if (!sorts.includes(sort)) sort = 'got';
    let rev = false;
    const cats = slot === 'weapon' ? Object.keys(WEAPON_CAT_NAMES).filter((k) => spec.rows.some((r) => ITEMS[r.id]?.cat === k)) : [];
    let cat = null;
    const label = (k) => (k !== sort ? SORT_NAMES[k] : k === 'got' ? gotLabel(SORT_NAMES[k]) : `${SORT_NAMES[k]} ${rev ? '▲' : '▼'}`);
    const ordered = () => {
      const list = cat ? spec.rows.filter((r) => ITEMS[r.id]?.cat === cat) : spec.rows;
      // 強さ順は 今までと おなじ（ふくろの 物が 先。いちばん 上が さいきょう装備で 選ぶ 物）
      if (sort === 'power' && !rev) return sortGearChoices(list.map((r) => ({ ...r, from: r.other ? 1 : null })), 'power');
      return sortGearList(list, sort, { of: (r) => r.id, rank: spec.rank, score: (r) => r.score || 0, rev: sort === 'got' ? gotOldPref() : rev });
    };
    const gain = look ? () => null : gearGain(c, slot, cur);
    const toItem = (r) => ({ ...r, node: () => gearTile(r.id && !r.word ? r.id : null, r.id && !r.word && !r.same ? { ...r, diff: gain(r.id) } : r) });
    const items = () => {
      const list = ordered();
      return [...spec.lead.map(toItem), ...list.map(toItem), ...(list.length ? [] : [{ header: true, label: spec.empty || 'ここに出せる物を、持っていない。' }])];
    };
    const remake = () => {
      // カーソルは いちばん 上の 品へ（先頭の「外す」では ない。うっかり 外さない）
      m.setItems(items(), false);
      m.idx = Math.min(spec.lead.length, m.items.length - 1);
      if (m.current?.header) m.idx = 0;
      m.updateSel();
      m.root.scrollTop = 0;
      paintBars();
      show(m.current);
      count.textContent = `${SLOT_NAMES[slot]} ${ordered().length}こ`;
    };
    const setSort = (k, step = false) => {
      if (busy) return;
      if (k === sort && !step) {
        if (k === 'got') setGotOldPref(!gotOldPref());
        else rev = !rev;
      } else rev = false;
      sort = k;
      (look ? setLookSortPref : setGearSortPref)(k);
      s.sfx('cursor');
      remake();
    };
    const setCat = (k) => { if (busy) return; cat = k; s.sfx('cursor'); remake(); };
    const chip = (text, on, fn) => el('button', { class: `btn ${on ? 'on' : ''}`, text, onclick: (e) => { e.stopPropagation(); fn(); } });
    const sortBar = el('div', { class: 'gp-bar sort' });
    const catBar = cats.length > 1 ? el('div', { class: 'gp-bar cats' }) : null;
    const paintBars = () => {
      const pad = g.input.pad?.on;
      sortBar.replaceChildren(el('span', { class: 'cap', text: pad ? '並び L・R' : '並び' }), ...sorts.map((k) => chip(label(k), k === sort, () => setSort(k))));
      catBar?.replaceChildren(el('span', { class: 'cap', text: pad || !g.input.touch ? '種類 Y' : '種類' }), chip('全部', !cat, () => setCat(null)), ...cats.map((k) => chip(WEAPON_CAT_NAMES[k], k === cat, () => setCat(k))));
      for (const b of [sortBar, catBar]) b?.querySelector('.on')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    };
    // ── 選んだ 物を 見せる ──
    let wearT = 0, seenH = 0;
    const show = (r) => {
      if (busy) return;
      // 出せる 物が 1つも ない
      if (!r || r.header) r = { id: cur, same: true, none: true };
      clearTimeout(wearT);
      wearT = setTimeout(() => stage.set(spec.eqOf(r.none ? null : r)), 70); // すばやく 動かして いる 間は 着がえない
      const nid = r.id === undefined ? null : r.id;
      pair.replaceChildren(
        el('div', { class: 'c' }, el('span', { class: 'cap', text: look ? '今の見た目' : '今' }), gearTile(spec.now ? spec.now.id : cur, { ...spec.now, out: true })),
        el('span', { class: 'to', text: '▶' }),
        el('div', { class: 'c new' }, el('span', { class: 'cap', text: look ? 'これにすると' : 'これ' }), gearTile(r.word || r.same ? null : nid, { word: r.word || (r.none ? '－' : r.same ? '下から選んでね' : ''), out: true })));
      const top = info.scrollTop;
      const note = r.note ? `<div class="gw">${esc(r.note)}</div>` : '';
      if (spec.infoOf) info.innerHTML = note + spec.infoOf(r);
      else if (view === 1) info.innerHTML = note + (ITEMS[nid] ? gearDetailHtml(nid, { char: c, who: c, mons: spec.mons || null, fxFirst: true }) : '<div class="muted">効果はない</div>');
      else info.innerHTML = note + equipCompareHtml(c, slot, cur, nid === cur && !r.word ? undefined : nid, 'line');
      info.scrollTop = top;
      moreMark(info);
      const folded = s.root.classList.contains('fold');
      s.root.classList.toggle('fold', !!r.same && !spec.infoOf);
      // 表が 開いた・文が 長くて 高く なった: 下に かくれた 札を 見える 所へ
      if ((folded && !r.same) || m.root.clientHeight < seenH) m.scrollToSel();
      seenH = m.root.clientHeight;
      ok.disabled = !!r.same;
      ok.textContent = r.none ? '決定' : r.same ? '今の装備' : look ? '決定' : r.other ? '借りる・入れ替える' : '決定';
    };
    const count = el('span', { class: 'cnt' });
    const ok = el('button', { class: 'btn ok', text: '決定', onclick: (e) => { e.stopPropagation(); m.choose(); } });
    const first = items();
    const start = spec.start === undefined ? -1 : first.findIndex((x) => !x.header && x.value === spec.start);
    const onSort = (d) => setSort(sorts[(sorts.indexOf(sort) + d + sorts.length) % sorts.length], true);
    const m = noPad(new ListMenu(g.input, {
      items: first, start, className: 'gp-grid', sound: s.sfx, back: null, list: true, tapConfirm: true, cols: 1,
      onMove: show,
      onLR: onSort, onTab: onSort,
      onWide: spec.infoOf ? () => { stage.turn(); s.sfx('cursor'); } : (d) => setView(view + d),
      onY: cats.length > 1 ? () => { const l = [null, ...cats]; setCat(l[(l.indexOf(cat) + 1) % l.length]); } : null,
      preview: info,
      onSelect: (it) => choose(it),
      onCancel: () => done(null),
    }));
    // 決めた: 返事を 待ってから とじる（おそい 回線でも、前の 装備の 名前の まま 見せない）
    async function choose(it) {
      if (busy || it.header) return;
      if (it.same || !spec.commit) return void done(it.same ? null : it);
      busy = true;
      const li = m.root.children[m.idx];
      const wait = () => { li?.classList.add('wait'); ok.disabled = true; ok.textContent = '…'; };
      const res = await spec.commit(it, wait);
      busy = false;
      if (over) return;
      if (res !== undefined) return void done(it);
      li?.classList.remove('wait');
      show(it);
    }
    m.root.addEventListener('scroll', () => stage.hold(), { passive: true });
    s.root.append(el('div', { class: 'gs-stage' }, stage.el, turn), el('div', { class: 'gp-side' }, spec.infoOf ? null : tabs, pair), info,
      el('div', { class: 'gp-bars' }, sortBar, catBar), m.root, el('div', { class: 'gp-foot' }, count, ok));
    paintBars();
    count.textContent = `${SLOT_NAMES[slot]} ${ordered().length}こ`;
    let closing = false;
    const unhook = host.hook?.(() => { closing = true; done(null); });
    function done(v) {
      if (over || (busy && v === null && s.root.isConnected && !closing)) return; // 返事を 待って いる 間は もどれない
      over = true;
      clearTimeout(wearT);
      unhook?.();
      m.blur();
      s.remove();
      resolve(v);
    }
    m.focus();
    requestAnimationFrame(() => m.scrollToSel());
  });
}

// サーバーへ 送って 返事（新しい ようすが 先に とどいている）を 待つ。返事が ない 時（回線が 切れた など）は 知らせて null
//   （画面は 手もとの ようすの まま。あとから 返事が とどいたら、全体の 画面が 自分で 直る〈menu.gearView〉）
async function call(menu, msg) {
  const r = await menu.menuCall({ t: 'menu', ...msg });
  if (!r) toast('通信が遅れているみたい。装備は、まだ変わっていないかもしれないよ。', 4500);
  return r || null;
}

// ふつうの 装備の 候補 → 札（おすすめ・もとが強い・装備している 人の 顔）。choices … shared/equip-plan.js の gearChoices
export function gearRows(c, slot, cur, choices, { who = () => null, note = () => '', tag = () => null } = {}) {
  const curScore = gearScore(c, slot, cur);
  const recs = new Set(sortGearChoices(choices, 'power').filter((x) => !x.from && x.id !== cur && x.score > curScore).slice(0, 3).map((x) => x.id));
  return choices.filter((x) => x.from || x.id !== cur).map((x) => {
    const tags = [];
    if (!x.from && recs.has(x.id)) tags.push(['おすすめ', 'rec']);
    if (x.score <= curScore && baseStronger(c, slot, cur, x.id)) tags.push(['もとが強い', 'base']);
    const t = tag(x);
    if (t) tags.push([t, '']);
    return { value: x.from ? `swap:${x.from}:${x.id}` : `id:${x.id}`, id: x.id, n: x.from ? 0 : x.n, who: who(x), tags, note: note(x), score: x.score, other: !!x.from, from: x.from };
  });
}

// ───────────── 装備の 全体 ─────────────
export async function openGear(menu, who = 'self') {
  const g = menu.game;
  // メニューが とじた 時（話が 始まった など。ui/menu.js の close）に、この 画面も ぜんぶ とじる
  const hooks = new Set();
  const host = { game: g, hook: (f) => { hooks.add(f); return () => hooks.delete(f); } };
  menu.gearClose = () => { for (const f of [...hooks]) f(); };
  menu.popupOpen = true;
  let cur = 'weapon';
  let old = null; // 前の 画面（つぎの 画面が 出るまで 下に のこす。ちらつかせない）
  try {
    for (;;) {
      const r = await gearMain(menu, host, who, cur, old);
      if (!r) return;
      old = r.close;
      host.call = (msg) => { r.wait(); return call(menu, msg); };
      who = r.who;
      cur = r.at;
      const c = menu.charOf(who) || g.me;
      if (r.act === 'slot') await changeSlot(menu, host, c, who, r.at);
      else if (r.act === 'look') await openLook(menu, host, who);
      else if (r.act === 'best') await menu.bestEquipAsk(who, host);
      else if (r.act === 'shape') await menu.shapeAsk(c, who, host);
      if (!menu.root) return;
    }
  } finally {
    old?.();
    menu.popupOpen = false;
    menu.gearView = null;
    menu.gearClose = null;
  }
}

const STAT_ROWS = [['atk', '攻撃'], ['dfn', '守備'], ['agi', '素早さ'], ['mag', '魔力'], ['heal', '回復'], ['maxHp', 'HP'], ['maxMp', 'MP']];

// 全体の 画面を 1回 出す。もどりち: { act, at, who }（もどる は null）
function gearMain(menu, host, who0, at, old) {
  const g = menu.game;
  return new Promise((resolve) => {
    let over = false;
    let who = who0;
    let s, m, stage, sig;
    const people = () => [{ key: 'self', c: g.me, face: faceOf(g.me), name: g.me.name }, ...menu.myMates().map((x) => ({ key: x.key, c: menu.charOf(x.key), face: faceOf(x), name: x.name }))].filter((p) => p.c);
    const signOf = () => JSON.stringify(people().map((p) => [p.key, p.c.equip, p.c.lookEquip, p.c.level, capOf(p.c)]));
    const build = (startAt) => {
      const c = menu.charOf(who) || g.me;
      m?.blur();
      s?.remove();
      sig = signOf();
      const kind = c.species ? MONSTERS[c.species]?.name || '' : jobLabel(c.job, c);
      s = shell(host, 'gs-main', `${c.name}の装備`, `${kind}　${lvText(c)}`, () => done(null));
      stage = gearStage(g, c, shownEquip(c));
      const slots = SLOT_ORDER.filter((sl) => !c.species || monsterSlots(c.species).includes(sl) || c.equip?.[sl]);
      const items = [{ header: true, label: '', cls: 'gs-none' }];
      for (const sl of slots) items.push({ value: `slot:${sl}`, cls: `gs-slot s-${sl}`, title: SLOT_NAMES[sl], node: () => gearTile(c.equip?.[sl] || null, { slot: SLOT_NAMES[sl] }) });
      const btns = [];
      if (!c.species) btns.push({ value: 'look', label: '見た目装備' });
      btns.push({ value: 'best', label: 'さいきょう装備' });
      const shape = shapeSource(c, g.me);
      if (shape) btns.push({ value: 'shape', label: '形を変える' });
      items.push(...btns.map((b) => ({ ...b, cls: 'gs-btn' })));
      const ps = people();
      if (ps.length > 1) for (const p of ps) items.push({ value: `who:${p.key}`, cls: `gs-face ${p.key === who ? 'now' : ''}`, title: p.name, node: () => el('div', { class: 'l2' }, el('img', { src: p.face, alt: '' }), el('div', { class: 'fn', text: p.name })) });
      // ボタンと 顔を 横いっぱいに（24の ますめ。横画面は 右の 半分）
      const land = matchMedia('(orientation: landscape)').matches;
      const [x0, w] = land ? [14, 11] : [1, 24];
      const spread = (list, k) => list.forEach((it, i) => { it.style = { gridColumn: `${x0 + Math.floor((w * i) / k)} / ${x0 + Math.floor((w * (i + 1)) / k)}` }; });
      spread(items.filter((x) => x.cls === 'gs-btn'), btns.length);
      const faces = items.filter((x) => x.cls?.startsWith('gs-face'));
      s.root.style.setProperty('--fn', Math.max(faces.length, 7)); // 顔の 下の 名前の 大きさ（gear-css.js の --fz）
      // ますめだと 細い 所と 太い 所が できて 名前が となりと 重なる → おなじ はばに 分ける（--fw … 1人ぶんの はばの 上限。gear-css.js）
      const cell = 100 / Math.max(ps.length, land ? 5 : 7);
      faces.forEach((it, i) => { it.style = { gridColumn: land ? '14 / -1' : '1 / -1', justifySelf: 'start', width: `min(${cell}%, var(--fw))`, marginLeft: `calc(${cell * (i + 0.5)}% - min(${cell}%, var(--fw)) / 2)` }; });
      const st = computeStats(c);
      const stats = el('div', { class: 'gs-stats' }, ...STAT_ROWS.map(([k, n]) => el('span', { class: 'st' }, el('span', { class: 'k', text: n }), el('b', { text: String(st[k]) }))));
      const note = el('div', { class: 'gs-note', 'data-preview': '' });
      const mons = menu.myMates().filter((x) => x.species).map((x) => ({ name: x.name, species: x.species }));
      const show = (it) => {
        const [a, b] = String(it?.value || '').split(':');
        if (a === 'slot') {
          const id = c.equip?.[b];
          // 強さ → 効果（わく・作品の力も）→ だれが 使えるか → くわしい 文
          note.innerHTML = id ? `<span class="n">${esc(SLOT_NAMES[b])}：${esc(nameOf(id))}</span>${gearDetailHtml(id, { char: c, who: c, mons, fxFirst: true })}` : `<span class="n">${esc(SLOT_NAMES[b])}：なし</span>\n押すと、装備できる物を絵で選べる。`;
        } else if (a === 'best') note.textContent = '袋の中から、攻撃力・守備力が一番上がる武器・よろい・たて・かぶとを選ぶ（アクセサリーはそのまま）\n何が何に変わるかを見てから、決められる';
        else if (a === 'look') note.textContent = '強さはそのままで、見た目だけをほかの装備に変える。持っている物の中から、部位ごとに選べる';
        else if (a === 'shape') note.textContent = '武器の形を変える。その職業が持てる形だけ選べる（鍛えた回数・わくの効果はそのまま）';
        else if (a === 'who') note.textContent = `${ps.find((p) => p.key === b)?.name || ''}の装備を見る。${c.species ? '' : '\n（L・Rでも変えられる）'}`;
        if (c.species && a === 'slot') note.append(el('div', { class: 'muted', text: `装備できる物：${gearText(c.species)}` }));
        note.scrollTop = 0;
        moreMark(note);
      };
      const start = Math.max(1, items.findIndex((x) => x.value === startAt));
      const next = (d) => {
        if (ps.length < 2) return;
        const i = ps.findIndex((p) => p.key === who);
        who = ps[(i + d + ps.length) % ps.length].key;
        s.sfx('cursor');
        build(m.current?.value);
      };
      m = noPad(new ListMenu(g.input, {
        items, start, sound: s.sfx, back: null, onMove: show, onTab: next, onLR: next, preview: note,
        onSelect: (it) => {
          const [a, b] = it.value.split(':');
          if (a === 'who') {
            who = b;
            build(it.value);
            return;
          }
          done({ act: a, at: b || a, who });
        },
        onCancel: () => done(null),
      }));
      s.root.append(el('div', { class: 'gs-stage' }, stage.el, stage.canTurn ? el('button', { class: 'btn gs-turn', text: '回す', onclick: (e) => { e.stopPropagation(); s.sfx('cursor'); stage.turn(); } }) : null), stats, note, m.root);
      m.focus();
    };
    const startOf = (a) => (SLOTS.includes(a) ? `slot:${a}` : a);
    const onSize = () => { if (s?.root.isConnected) build(m.current?.value); else removeEventListener('resize', onSize); };
    addEventListener('resize', onSize);
    build(startOf(at));
    old?.();
    // 家族の 戦いの あと など、装備や レベルが かわった 時（ui/menu.js の refresh から）
    const unhook = host.hook?.(() => done(null));
    menu.gearView = () => { if (s.root.isConnected && !over && sig !== signOf()) build(m.current?.value); };
    function done(v) {
      if (over) return;
      over = true;
      removeEventListener('resize', onSize);
      unhook?.();
      m.blur();
      menu.gearView = null;
      if (v) resolve({ ...v, close: s.remove, wait: () => m.root.children[m.idx]?.classList.add('wait') });
      else { s.remove(); resolve(null); }
    }
  });
}

// 部位を 選んで、装備する・外す・入れかえる
async function changeSlot(menu, host, c, who, slot) {
  const g = menu.game;
  const cur = c.equip?.[slot] || null;
  const others = menu.teamChars().filter((x) => x.key !== who);
  const by = new Map(others.map((x) => [x.key, x.char]));
  const choices = gearChoices(c, slot, g.me, others);
  const inBag = choices.find((x) => !x.from && x.id === cur)?.n || 0;
  const rows = gearRows(c, slot, cur, choices, {
    who: (x) => (x.from ? { src: faceOf(by.get(x.from)), name: by.get(x.from).name } : null),
    note: (x) => (x.from ? `${by.get(x.from).name}が装備している（選ぶと、入れ替える）` : ''),
  });
  const now = cur && { value: 'now', id: cur, n: inBag + 1, tags: [['今の装備', 'now']], same: true };
  const commit = async (r, wait) => {
    if (r.value === 'off') {
      wait();
      return call(menu, { action: 'unequip', slot, who });
    }
    if (r.other) {
      const x = by.get(r.from);
      // 相手は 自分の 今の 装備を 受けとる（装備できない ときは ふくろへ）
      const back = !!cur && canEquipChar(x, cur);
      const body = el('div', { class: 'eq-swap-body' },
        el('div', { text: `${c.name}：${nameOf(cur)} → ${nameOf(r.id)}` }),
        el('div', { text: `${x.name}：${nameOf(r.id)} → ${back ? nameOf(cur) : 'なし'}` }),
        ...(cur && !back ? [el('div', { class: 'muted small', text: `（${nameOf(cur)}は${x.name}には装備できないので、袋にしまう）` })] : []));
      const ok = await askBox(host, `${x.name}が装備している。\n装備を入れ替える？`, [{ label: 'はい', value: 'yes' }, { label: 'いいえ', value: null }], { body, cls: 'eq-swap-pop' });
      if (ok !== 'yes') return undefined;
      wait();
      return call(menu, { action: 'swapEquip', slot, who, from: r.from });
    }
    wait();
    return call(menu, { action: 'equip', id: r.id, who });
  };
  await pickTile(host, {
    commit,
    title: `${c.companion ? `${c.name}の` : ''}${SLOT_NAMES[slot]}を選ぶ`, sub: `今：${nameOf(cur)}`, c, slot, cur, rows, start: cur ? 'now' : undefined,
    // 先頭: 外す・今の 装備
    lead: cur ? [{ value: 'off', id: null, word: '外す' }, now] : [], sorts: GEAR_ORDER.filter((k) => k !== 'type' || slot === 'weapon' || slot === 'armor'), rank: gotRank(g.me),
    mons: menu.myMates().filter((x) => x.species).map((x) => ({ name: x.name, species: x.species })),
    eqOf: (x) => shownEquip({ ...c, equip: { ...(c.equip || {}), [slot]: x ? x.id ?? null : cur }, lookEquip: x ? { ...(c.lookEquip || {}), [slot]: undefined } : c.lookEquip }),
    empty: '装備できる物を持っていない。',
  });
}

// ───────────── 見た目装備（強さは かわらない。shared/look-equip.js）─────────────
const lookVal = (c, sl) => {
  const v = c.lookEquip?.[sl];
  return v === LOOK_NONE ? LOOK_NONE : v && ITEMS[v]?.type === sl ? v : 'same';
};
async function openLook(menu, host, who) {
  const g = menu.game;
  let at = 'weapon';
  let old = null;
  for (;;) {
    const c = menu.charOf(who) || g.me;
    const o = await lookMain(host, c, at, old);
    if (!o) return;
    old = o.close;
    const r = at = o.at;
    if (r === 'reset') {
      o.wait();
      await call(menu, { action: 'lookEquip', who, slot: 'all', id: null });
    }
    else await changeLook(menu, host, c, who, r);
    if (!menu.root) return;
  }
}

function lookMain(host, c, at, old) {
  const g = host.game;
  return new Promise((resolve) => {
    let over = false;
    const s = shell(host, 'gs-main look', `${c.name}の見た目装備`, '強さは変わらない', () => done(null));
    const stage = gearStage(g, c, shownEquip(c));
    const items = [{ header: true, label: '', cls: 'gs-none' }];
    for (const sl of SLOT_ORDER.filter((x) => LOOK_SLOTS.includes(x))) {
      const v = lookVal(c, sl);
      const real = c.equip?.[sl] || null;
      items.push({ value: sl, cls: `gs-slot s-${sl}`, title: SLOT_NAMES[sl], node: () => (v === LOOK_NONE ? gearTile(null, { slot: SLOT_NAMES[sl], word: '装備なし' }) : gearTile(v === 'same' ? real : v, { slot: SLOT_NAMES[sl], tags: v === 'same' ? [['今と同じ', '']] : [] })) });
    }
    items.push({ value: 'reset', label: '全部今の装備と同じにする', cls: 'gs-btn', disabled: !c.lookEquip });
    const note = el('div', { class: 'gs-note', 'data-preview': '' });
    const show = (it) => {
      const v = it?.value;
      if (v === 'reset') { note.textContent = '見た目を、全部本当の装備と同じにもどす'; return; }
      const lv = lookVal(c, v), real = c.equip?.[v];
      note.textContent = `${SLOT_NAMES[v]}の見た目：${lv === 'same' ? `今の装備と同じ（${nameOf(real)}）` : lv === LOOK_NONE ? '装備なし' : nameOf(lv)}\n本当の装備：${nameOf(real)}\n押すと、持っている物の中から、見た目を選べる。`;
    };
    const m = noPad(new ListMenu(g.input, {
      items, start: Math.max(1, items.findIndex((x) => x.value === at)), sound: s.sfx, back: null, onMove: show, preview: note,
      onTab: (d) => { s.sfx('cursor'); stage.turn(d); },
      onSelect: (it) => done(it.value), onCancel: () => done(null),
    }));
    s.root.append(el('div', { class: 'gs-stage' }, stage.el, el('button', { class: 'btn gs-turn', text: '回す', onclick: (e) => { e.stopPropagation(); s.sfx('cursor'); stage.turn(); } })), note, m.root);
    old?.();
    m.focus();
    const unhook = host.hook?.(() => done(null));
    function done(v) {
      if (over) return;
      over = true;
      unhook?.();
      m.blur();
      if (v) resolve({ at: v, close: s.remove, wait: () => m.root.children[m.idx]?.classList.add('wait') });
      else { s.remove(); resolve(null); }
    }
  });
}

async function changeLook(menu, host, c, who, slot) {
  const g = menu.game;
  const ids = lookChoices(slot, g.me, menu.teamChars().map((x) => x.char));
  const cur = lookVal(c, slot);
  const real = c.equip?.[slot] || null;
  const now = [['今', 'now']];
  await pickTile(host, {
    commit: (x, wait) => { wait(); return call(menu, { action: 'lookEquip', who, slot, id: x.value === 'same' ? null : x.value }); },
    mode: 'look', title: `${c.companion ? `${c.name}の` : ''}${SLOT_NAMES[slot]}の見た目を選ぶ`, sub: '強さは変わらない', c, slot, cur: real, start: cur,
    now: cur === LOOK_NONE ? { id: null, word: '装備なし' } : { id: cur === 'same' ? real : cur },
    lead: [
      { value: 'same', id: real, word: '今の装備と同じ', tags: cur === 'same' ? now : [], same: cur === 'same' },
      { value: LOOK_NONE, id: null, word: '装備なし', tags: cur === LOOK_NONE ? now : [], same: cur === LOOK_NONE },
    ],
    rows: ids.map((id) => ({ value: id, id, tags: cur === id ? now : [], same: cur === id })),
    sorts: LOOK_SORTS, rank: gotRank(g.me, baseItemId),
    eqOf: (x) => shownEquip({ equip: c.equip || {}, lookEquip: { ...(c.lookEquip || {}), [slot]: !x ? c.lookEquip?.[slot] : x.value === 'same' ? undefined : x.value } }),
    infoOf: (x) => `<b>${esc(x.value === 'same' ? `今の装備と同じ（${nameOf(real)}）` : x.value === LOOK_NONE ? '装備なし' : nameOf(x.id))}</b><span class="muted">　見た目だけが変わる（強さは${esc(nameOf(real))}のまま）</span>`,
    empty: `${SLOT_NAMES[slot]}を持っていない。`,
  });
}

