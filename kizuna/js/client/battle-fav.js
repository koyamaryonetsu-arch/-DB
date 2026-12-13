// 第120回 R10: 戦いの ★お気に入り（家族の 声 2026-12-08「お気に入りは、呪文、技それぞれで16個ずつにして」
//   「…並び替えはできるように。戦闘中にも並び替えできるように。」。docs/plan-r114-skills-kanji.md の「R10の 実装メモ」）
//   ・★お気に入りの 一覧は「呪文」「技」の 2つの まとまり（見出し つき）。呪文・特技 どちらの コマンドから 開いても 両方 出る
//     （はじめの カーソルは 開いた ほうの まとまりの 先頭。前に 使った 技が あれば その 技〈battle-cursor.js〉）
//   ・並び替え: Y・長おしの まどの「並び替え」で 入る（第131回 R131U: 札の ならびの「並び替え」は やめた。札は R10 より 前と 同じ）。
//     十字キー（▲▼◀▶）で 同じ まとまりの 中を 動かして、A（決定・「置く」）で 置く・B（「やめる」）で 元に もどる。
//     置いた 並びは サーバーに おくって 記録（menu の favorite・op: 'order'。メニューの お気に入りと 同じ）
//   ・並び替えの 間も 技を 選ぶ 間（コマンドの まどが 出た まま）。ウェイトの 止まり方は 今の まま（家族の 戦いは 止まらない）
//   ・L2・R2・O キー（使わない の 切りかえ）は 並び替えの 間は 何も しない（ぶつからない）。
//     L・R（タブ）・札の タップは 今までどおり ほかの技へ（第131回 R131U。並び替えは やめる ＝ 元に もどる）
import { el } from './ui/dom.js?v=d93f4cd22876';
import { FAV_GROUPS, favGroup } from '../shared/favorites.js?v=d93f4cd22876';
import { SKILL_TABS } from '../shared/skill-tabs.js?v=d93f4cd22876';
import { moveInGrid, mergeSectionOrder } from '../shared/skill-sort.js?v=d93f4cd22876';
import { FAV_SORT_LABEL } from './ui/r120-css.js?v=d93f4cd22876';

const same = (x, y) => x.length === y.length && x.every((id) => y.includes(id));

// 今 出せる 技（呪文・特技の 両方。openCommand の cmdPools。ない 時は その ページの 技）
export function favBattlePool(scene, a, ids) {
  const p = scene.cmdPools;
  return p && p.id === a.id ? [...p.spell, ...p.skill] : ids;
}

// ★お気に入りの まとまり（呪文 → 技。空の まとまりは 出さない）。並び替えの 間は つかんだ まとまりを その 並びで
//   keep が ない（コマンドから 開いた）時・★で ない 時は 並び替えを やめる
export function favBattleSecs(scene, a, page, ids, keep) {
  const g = scene.favGrab;
  if (g && (!keep || keep.tab !== 'fav' || g.actor !== a.id || g.page !== page)) scene.favGrab = null;
  const set = new Set(favBattlePool(scene, a, ids));
  const favs = scene.favsOf(a);
  const grab = scene.favGrab;
  const secs = FAV_GROUPS.map(([k, label]) => ({ k, label, ids: favs.filter((id) => set.has(id) && favGroup(id) === k) })).filter((s) => s.ids.length);
  if (grab) {
    const s = secs.find((x) => x.k === grab.sec);
    // お気に入りが かわった（ほかの 所で 外した など）: 並び替えを やめる
    if (!s || !same(s.ids, grab.orig)) scene.favGrab = null;
    else s.ids = grab.ids;
  }
  return secs;
}

// 技の タブ（★お気に入りは 呪文・技の 両方。ほかの技の タブは その ページの 技 だけ）
export function favBattleTabs(tabs, secs) {
  const others = tabs.filter((t) => t.id !== 'fav');
  if (!secs.length) return others;
  return [{ ...SKILL_TABS[0], ids: secs.flatMap((s) => s.ids), secs }, ...others];
}

// ★お気に入りの 行（見出し つき）。row: battle.js の 行を 作る 関数
export function favBattleItems(scene, secs, row) {
  const grab = scene.favGrab;
  return secs.flatMap((s) => [
    { header: true, label: s.label, cls: 'fav-h' },
    ...s.ids.map((id) => {
      const it = row(id, true);
      const held = grab && grab.sec === s.k && grab.ids[grab.pos] === id;
      const dim = grab && grab.sec !== s.k;
      return { ...it, sec: s.k, cls: `${it.cls}${held ? ' fav-grab' : ''}${dim ? ' fav-dim' : ''}` };
    }),
  ]);
}

// はじめの カーソル（前に 使った 技が ない 時）: 開いた ページの まとまりの 先頭の 技（ない 時は null）
export function favBattleStart(items, page) {
  return items.find((it) => !it.header && it.sec === page)?.value ?? null;
}

// 並び替えを はじめる（id: つかむ 技。★の 行で ない 時は 開いた ページの まとまりの 先頭）
export function favSortStart(scene, a, ids, page, id) {
  const secs = favBattleSecs(scene, a, page, ids, { tab: 'fav' });
  let s = secs.find((x) => x.ids.includes(id));
  if (!s) s = secs.find((x) => x.k === page) || secs[0];
  if (!s) return false;
  const held = s.ids.includes(id) ? id : s.ids[0];
  scene.favGrab = { actor: a.id, page, sec: s.k, orig: s.ids.slice(), ids: s.ids.slice(), pos: s.ids.indexOf(held) };
  scene.game.audio.sfx('confirm');
  scene.abilityMenu(ids, page, { value: held, tab: 'fav', off: scene.selOffset() });
  return true;
}

// 置いた 並びを サーバーへ（手もとにも すぐ 入れる。ことわられたら もどす）
function sendOrder(scene, a, full) {
  const prev = scene.favsOf(a).slice();
  (scene.localFavs || (scene.localFavs = new Map())).set(a.id, full);
  a.favs = full;
  const who = String(a.charId || '').includes(':') ? String(a.charId).split(':').pop() : 'self';
  scene.game.menuWaiter = (m) => {
    if (m && !m.ok && scene.localFavs?.get(a.id) === full) {
      scene.localFavs.set(a.id, prev);
      a.favs = prev;
    }
    return false;
  };
  scene.game.net.send({ t: 'menu', action: 'favorite', who, op: 'order', ids: full });
}

// abilityMenu の あとに よぶ（★お気に入りの 時だけ）。並び替えの 間の ボタン
// 第131回 R131U（家族の 声 2026-12-13「お気に入りから、他の技に移行するのは、今まで通りにして。わざわざボタン変えるのややこしい」）:
//   ・札の ならびは R10 より 前と 同じ［←］［★お気に入り］［ほかの技 ▶］（「並び替え」の 札は 出さない。並び替えの 間も 札は かわらない）
//   ・並び替えに 入るのは 長おし・Y の まどの「並び替え」（2ばんめ。いちばん 上は 前と 同じ「お気に入りに入れる／はずす」）
//   ・並び替えの ボタン（やめる・▲▼◀▶・置く）は 説明の まどの 中
//   ・並び替えの 間も L・R（Q・E）・札の タップで 今までどおり ほかの技へ（並び替えは やめる ＝ 元に もどる）
export function favBattleHooks(scene, { a, ids, page, cur }) {
  const m = scene.menu;
  if (!m || cur.id !== 'fav') return;
  const grab = scene.favGrab;
  if (!grab) return;
  const btn = (text, cls, fn, aria = null) => el('button', {
    class: `btn ${cls}`,
    text,
    ...(aria ? { 'aria-label': aria } : {}),
    onclick: (e) => {
      e.stopPropagation();
      fn();
    },
  });
  const redo = () => scene.abilityMenu(ids, page, { value: grab.ids[grab.pos], tab: 'fav', off: scene.selOffset() });
  const end = (ok) => {
    scene.favGrab = null;
    const held = grab.ids[grab.pos];
    if (ok && grab.ids.some((id, i) => id !== grab.orig[i])) {
      sendOrder(scene, a, mergeSectionOrder(scene.favsOf(a), grab.orig, grab.ids));
      scene.game.audio.sfx('confirm');
    } else scene.game.audio.sfx(ok ? 'confirm' : 'cancel');
    scene.abilityMenu(ids, page, { value: held, tab: 'fav', off: scene.selOffset() });
  };
  const move = (dir) => {
    const cols = Math.max(1, m.visualCols?.() || 1);
    const r = moveInGrid(grab.ids, grab.pos, dir, cols);
    if (!r) {
      scene.game.audio.sfx('buzz');
      return;
    }
    grab.ids = r.ids;
    grab.pos = r.pos;
    scene.game.audio.sfx('cursor');
    redo();
  };
  // 説明の まどの 中の 並び替えの ボタン（やめる・▲▼◀▶・置く）。札の ならびは そのまま
  const bar = () => el('div', { class: 'fav-sortbar' },
    btn('やめる', 'bt-stop', () => end(false)),
    el('span', { class: 'bt-slabel', text: `${FAV_SORT_LABEL}中` }),
    btn('▲', 'bt-up', () => move('up'), '上へ'),
    btn('▼', 'bt-down', () => move('down'), '下へ'),
    btn('◀', 'bt-left', () => move('left'), '左へ'),
    btn('▶', 'bt-right', () => move('right'), '右へ'),
    btn('置く', 'bt-put', () => end(true), 'ここに置く'),
  );
  // ボタン: 十字キーで 動かす・A で 置く・B で やめる・L・R は 今までどおり となりの タブへ（並び替えは やめる）。ほかの ボタンは 何も しない
  const nav0 = m.nav.bind(m);
  const lr0 = m.onLR;
  m.onLR = lr0 ? (d) => {
    scene.favGrab = null;
    lr0(d);
  } : null;
  m.nav = (act, rep) => {
    if (['up', 'down', 'left', 'right'].includes(act)) return move(act);
    if (act === 'a') return end(true);
    if (act === 'b') return end(false);
    if (act === 'pup' || act === 'pdown' || act === 'l' || act === 'r') return nav0(act, rep);
    return undefined;
  };
  // タップ: 同じ まとまりの 技 → そこと 入れかえ・つかんで いる 技 → 置く
  m.tap = (i) => {
    const it = m.items[i];
    if (!it || it.header) return;
    const j = grab.ids.indexOf(it.value);
    if (j === grab.pos) return end(true);
    if (j < 0) {
      scene.game.audio.sfx('buzz');
      return;
    }
    const next = grab.ids.slice();
    [next[grab.pos], next[j]] = [next[j], next[grab.pos]];
    grab.ids = next;
    grab.pos = j;
    scene.game.audio.sfx('cursor');
    redo();
  };
  m.onWide = null;
  m.onToggle = null;
  m.onLong = null;
  m.onSide = null;
  const touch = scene.touchUi();
  const hint = () => {
    scene.info(touch
      ? '▲▼◀▶で動かして「置く」。同じまとまりのほかの技をタップすると、そこと入れ替わる。「やめる」で元にもどる。'
      : '十字キーで動かして、決定で置く。Bでやめる（元にもどる）。呪文・技は、それぞれのまとまりの中で並び替える。');
    scene.infoEl?.prepend(bar());
    scene.infoEl?.classList?.add('fav-sortinfo');
  };
  m.onMove = () => hint();
  hint();
}
