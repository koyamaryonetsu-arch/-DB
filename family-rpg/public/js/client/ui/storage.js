// 魔物あずかり所（第43回 C。ドラクエ風の カウンター。きまりは shared/world/storage.js）
//
// 「どうする？」→ 魔物をあずける／魔物をひきとる／やめる
//   あずける: 仲間の 魔物を えらぶ（パーティー・馬車に いても よい。装備は ふくろへ）→「〇〇をあずかるね。いい？」
//   ひきとる: あずかり中の 魔物を えらぶ → 酒場へ（仲間が いっぱい〈40〉なら できない）
//   H 係: 預かりは 200ぴきまで。一覧の 上に「並び」（預けた順・種族順・ランク順・レベル順）と「さがす」（名前の 一部）、
//     下に「前のページ・次のページ」（20ぴきずつ）。きまりは shared/storage-view.js。並びは この 機械に のこす（prefs.js）
import { el, esc, askText } from './dom.js';
import { Counter } from './counter.js';
import { request } from './shop.js';
import { faceURL } from '../field.js';
import { boardIconURL } from '../render/boards.js';
import { MONSTERS } from '../../shared/data/monsters.js';
// 第53回 D: 色ちがいの 仲間の 絵
import { statBox, skillLine } from './mon-stats.js';
import { colorMon } from '../../shared/data/variants.js';
import { RANKS } from '../../shared/data/companions.js';
import { storageView, storageSortName, nextStorageSort, rankOfSp } from '../../shared/storage-view.js';
import { storageSortPref, setStorageSortPref } from '../prefs.js';

const AGAIN = 'ほかにもご用はある？';
// 一覧の 上と 下の 行（魔物の key と かさならない）
const SORT_KEY = '#sort', FIND_KEY = '#find', PREV_KEY = '#prev', NEXT_KEY = '#next';

// みぎの まど: カーソルの 魔物の 強さと 技（第135回 F4班。酒場と 同じ 表。前は 数と せつめいの まま で、だれを 選んで いるか くらべられなかった）
function monBox(e, hint = '') {
  return el('div', { class: 'ct-item st-mon' },
    el('div', { class: 'hd' }, el('span', { class: 'gold', text: `${e.name}${e.plus ? ` ＋${e.plus}` : ''}` }), el('span', { class: 'small', text: `${MONSTERS[e.species]?.name || ''} Lv${e.level}` }),
      hint ? el('span', { class: 'small muted st-page', text: hint }) : null),
    statBox(e), skillLine(e));
}

// みぎの まど: 数と せつめい
function summary(data, hint = '') {
  const box = el('div', { class: 'ct-item bank-sum' });
  box.append(
    el('div', { class: 'hd' }, el('span', { class: 'gold', text: '魔物預かり所' })),
    el('div', { class: 'bank-row' }, el('span', { text: 'あずけている魔物' }), el('span', { class: 'gold', text: `${data.stored.length}／${data.storageMax}ひき` })),
    el('div', { class: 'bank-row' }, el('span', { text: '仲間' }), el('span', { text: `${data.rosterCount}／${data.rosterMax}` })),
  );
  box.append(el('div', { class: 'detail small', text: hint || 'あずけた魔物は戦わないし、育たない。\n酒場の配合では、親に選べる（「預かり中」のしるし）。' }));
  return box;
}

const HINTS = {
  deposit: '仲間の魔物をあずける。\nパーティーや馬車にいても、あずけられる（装備は袋へ）。\n人間の仲間はあずけられない。',
  withdraw: 'あずけた魔物を引き取る。\n引き取った魔物は、酒場で待っている。\n仲間がいっぱいの時は、引き取れない。',
  exit: '',
  [SORT_KEY]: '選ぶたびに、並びが変わる。\n預けた順→種族順→ランク順→レベル順。',
  [FIND_KEY]: '名前の一部を書くと、その魔物だけ見られる。\n（魔物の種類の名前でも探せる。空にすると、全部にもどる）',
  [PREV_KEY]: '前のページを見る。',
  [NEXT_KEY]: '次のページを見る。',
};

const rankTag = (sp) => {
  const r = rankOfSp(sp);
  return r >= 0 ? `<span class="tag muted">${RANKS[r]}</span>` : '';
};
const row = (e) => ({
  value: e.key,
  face: faceURL({ mon: colorMon(e.species, e.color) }),
  label: e.name,
  html: `${esc(e.name)}${e.plus ? `<span class="plus">+${e.plus}</span>` : ''} <span class="muted small">${esc(MONSTERS[e.species]?.name || '')} Lv${e.level}</span>${rankTag(e.species)}`,
  right: e.where,
});

export async function storageUI(game, data) {
  let info = data;
  const ct = new Counter(game, { title: info.name || '魔物預かり所', keeper: info.keeper || '預かり所の人', icon: boardIconURL('monster') });
  let line = info.hello || 'ここは魔物預かり所。\nどうする？';
  while (!ct.closed) {
    await ct.say(line);
    ct.info(summary(info));
    const cmd = await ct.pick([
      { label: '魔物をあずける', value: 'deposit' },
      { label: '魔物を引き取る', value: 'withdraw' },
      { label: 'やめる', value: 'exit' },
    ], { back: null, onMove: (x) => ct.info(summary(info, HINTS[x?.value])) });
    if (ct.closed) return;
    if (!cmd || cmd.value === 'exit') break;
    info = await loop(game, ct, info, cmd.value === 'deposit');
    line = AGAIN;
  }
  if (ct.closed) return;
  ct.list(null);
  ct.info(summary(info));
  await ct.say('またおいでね。\n魔物たちは、ちゃんとめんどうを見ておくよ。');
  await ct.tap(1400);
  ct.close();
}

// あずける・ひきとる を くりかえす。もどりち: 新しい info
//   一覧: 並び・さがす の 行 → 魔物（20ぴきずつ）→ 前のページ・次のページ の 行（ページが 2つ いじょうの 時）
async function loop(game, ct, info, deposit) {
  let line = deposit ? 'どの魔物をあずける？' : 'どの魔物を引き取る？';
  let at = null; // カーソルを もどす 行（value）
  let sort = storageSortPref(), word = '', page = 0;
  let keepRow = -1; // ◀▶で ページを 送った 時の カーソルの 行
  while (!ct.closed) {
    const list = deposit ? info.roster : info.stored;
    if (!list.length) {
      ct.list(null);
      ct.info(summary(info));
      await ct.say(deposit ? 'あずけられる魔物の仲間がいないみたい。' : '今は、だれも預かっていないよ。');
      await ct.tap(1800);
      return info;
    }
    if (deposit && info.stored.length >= info.storageMax) {
      await ct.say(`ごめんね、預かり所はいっぱいなんだ（${info.storageMax}ひきまで）。`);
      await ct.tap(1800);
      return info;
    }
    if (!deposit && info.rosterCount >= info.rosterMax) {
      await ct.say(`仲間がいっぱいだね（${info.rosterMax}）。\n酒場でだれかと別れるか、先にほかの魔物をあずけてね。`);
      await ct.tap(2200);
      return info;
    }
    const v = storageView(list, { sort, word, page });
    page = v.page;
    const rows = [];
    if (list.length > 1) {
      rows.push({ html: `並び：<span class="gold">${storageSortName(sort)}</span> <span class="muted small">（選ぶと変わる）</span>`, value: SORT_KEY });
      rows.push(word
        ? { html: `探す：<span class="gold">「${esc(word)}」</span> <span class="muted small">${v.total}ひき</span>`, right: '変える', value: FIND_KEY }
        : { html: '探す <span class="muted small">（名前の一部で）</span>', value: FIND_KEY });
    }
    if (!v.total) rows.push({ label: '（見つからなかった）', value: null, disabled: true });
    rows.push(...v.rows.map(row));
    if (v.pages > 1) {
      rows.push({ html: '◀ 前のページ', right: `${v.page + 1}／${v.pages}`, value: PREV_KEY }, { html: '次のページ ▶', right: `${v.total}ひき`, value: NEXT_KEY });
    }
    await ct.say(line);
    const start = Math.max(0, rows.findIndex((r) => r.value === at));
    const byKey = new Map(v.rows.map((e) => [e.key, e]));
    const pageHint = v.pages > 1 ? `◀▶でページ ${v.page + 1}／${v.pages}` : '';
    const hint = (it) => ct.info(byKey.has(it?.value) ? monBox(byKey.get(it.value), pageHint) : summary(info, HINTS[it?.value] || HINTS[deposit ? 'deposit' : 'withdraw']));
    const it = await ct.pick(rows, {
      start: keepRow >= 0 ? Math.min(keepRow, rows.length - 1) : rows[start]?.disabled ? null : start, onMove: hint,
      // ◀▶・L/R: カーソルの 高さは そのまま で ページだけ（はしまで 行ったら 反対の はしへ）
      onPage: v.pages > 1 ? (d, idx) => ({ value: d > 0 ? NEXT_KEY : PREV_KEY, keep: idx }) : null,
    });
    keepRow = it?.keep ?? -1;
    if (ct.closed || !it) return info;
    at = it.value;
    if (it.value === SORT_KEY) {
      sort = nextStorageSort(sort);
      setStorageSortPref(sort);
      page = 0;
      continue;
    }
    if (it.value === FIND_KEY) {
      const w = await askText(game.input, { title: '名前の一部で探す', placeholder: '例：ぷる', max: 8, initial: word });
      if (ct.closed) return info;
      if (w !== null) { word = w; page = 0; }
      continue;
    }
    if (it.value === PREV_KEY || it.value === NEXT_KEY) {
      // はしまで 行ったら 反対の はしへ
      page = (v.page + (it.value === NEXT_KEY ? 1 : -1) + v.pages) % v.pages;
      continue;
    }
    const e = list.find((x) => x.key === it.value);
    if (!e) continue;
    const yes = await ct.ask(deposit ? `${e.name}を預かるね。いい？${e.where === '一緒' ? '\n（パーティーや馬車からはなれる）' : ''}` : `${e.name}を酒場へ送るね。いい？`);
    if (ct.closed) return info;
    if (yes !== 0) {
      line = deposit ? 'ほかにあずける魔物はいる？' : 'ほかに引き取る魔物はいる？';
      continue;
    }
    const res = await request(game, { kind: 'storage', action: deposit ? 'deposit' : 'withdraw', key: e.key });
    if (ct.closed) return info;
    if (res.storage) info = res.storage;
    if (res.ok) game.audio.sfx(deposit ? 'leave' : 'join');
    ct.info(summary(info));
    await ct.say(res.text || 'あれ？何かおかしいみたい。', { narr: !!res.ok });
    await ct.tap(1600);
    line = deposit ? 'ほかにあずける魔物はいる？' : 'ほかに引き取る魔物はいる？';
  }
  return info;
}
