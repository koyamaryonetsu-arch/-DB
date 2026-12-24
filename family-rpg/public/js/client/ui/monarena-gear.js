// 第142回 E班: モンスター闘技場の「貸し出し装備」の 画面（チームを 選ぶ 画面〈ui/monarena.js の pickTeam〉から）
//
// ・きまりと 計算は shared/monarena-gear.js。サーバーの 窓口は svc kind:'monarena' の 'gear'・'setGear'・'resetGear'
// ・見え方と 操作は メニューの 装備（ui/menu.js の equipView・pickGear・bestEquipAsk）に そろえる
//   チームの 画面 …「1ぴきずつ選ぶ」「おまかせ（強い装備）」「いつもの装備にもどす」（gearItems・gearAct）
//   1ぴきの 画面 … 部位ごとの 今の 装備（gearMon）→ 部位の まど（pickLoan。強さの 前後が 見える）
// ・ctx … { ct（Counter）, st（status）, svc(msg) }（受付と、その場の 対戦〈ui/monarena-live.js〉の 両方）
//   その場の 対戦が なしに なった 時など、ct の hook で どの まども とじて もどる
import { el, esc } from './dom.js';
import { faceURL } from '../field.js';
import { rareNameHtml } from './rarity.js';
import { itemDetail, gearText, statChanges, statChangesHtml } from './info.js';
import { pickTile, askBox, gearRows } from './gear-screen.js';
import { gotRank } from '../../shared/got-order.js';
import { SLOTS, SLOT_NAMES } from '../../shared/data/items.js';
import { fxListOf, fxShort } from '../../shared/data/gear-fx.js';
import { r88Short } from '../../shared/gear-r88-view.js';
import { computeStats, monsterSlots } from '../../shared/stats.js';
import { USUAL, gearName, gearLoan, gearLoanChoices, borrowPatch, autoGear } from '../../shared/monarena-gear.js';

const CSS = `
.mona-loan { display: inline-block; margin-left: 0.4em; padding: 0 0.35em; font-size: 0.72em; line-height: 1.5; border: 1px solid rgba(143, 208, 255, 0.75); border-radius: 4px; color: #8fd0ff; vertical-align: 0.1em; white-space: nowrap; }
.monarena-panel .menu .item.mona-slot { padding-top: 0.25em; padding-bottom: 0.25em; }
.monarena-panel .menu .item.mona-slot .l { min-width: 0; line-height: 1.35; }
.mona-slot .k { color: var(--muted); }
.mona-slot .none { color: var(--muted); }
.mona-gst { display: flex; flex-wrap: wrap; gap: 0 0.9em; margin: 0.15em 0; font-variant-numeric: tabular-nums; }
.mona-gst .sc { white-space: nowrap; }
.ct-item .detail.mona-gd { display: block; -webkit-line-clamp: none; overflow: visible; }
`;
function addCss() {
  if (typeof document === 'undefined' || document.getElementById('monarena-gear-css')) return;
  document.head.append(el('style', { id: 'monarena-gear-css', text: CSS }));
}

const tag = (t) => `<span class="mona-loan">${esc(t)}</span>`;
// 一覧の 名前の よこの しるし（闘技場だけの 装備を 着ている 魔物）
export const gearTag = (m) => (m?.gear > 0 ? tag('貸し出し装備') : '');
const wearing = (m) => ({ ...m, equip: m.now });
const loaned = (m) => SLOTS.filter((s) => m.now[s] !== m.equip[s]).length;
const monOf = (info, key) => info.mons.find((m) => m.key === key);

// ───────────── サーバーと 合わせる ─────────────
// 受付の 一覧の 強さも、闘技場の 装備での 強さに
function apply(ctx, info) {
  ctx.gear = info;
  const by = new Map(info.mons.map((m) => [m.key, m]));
  for (const m of ctx.st.monsters || []) {
    const x = by.get(m.key);
    if (x) {
      Object.assign(m, { gear: undefined }, x.row);
      m.solo = x.solo;
    } else if (m.solo) {
      Object.assign(m, { gear: undefined }, m.solo);
      delete m.solo;
    }
  }
  ctx.gearKey = info.mons.map((m) => m.key).join();
}

async function ask(ctx, team, msg) {
  const r = await ctx.svc({ team: [...team], ...msg });
  if (r?.gear?.mons) apply(ctx, r.gear);
  return r;
}

async function tell(ct, text) {
  if (!text || ct.closed) return;
  await ct.say(text);
  await ct.tap(3200);
}

// チームが かわった 時（pickTeam の くりかえしの はじめ）: 貸し出し装備の 魔物が いれば たしかめて、なくした 物・かさなった 物を 知らせる
export async function gearSync(ctx, team) {
  addCss();
  if (ctx.gearKey === team.join() || !team.length) return;
  const on = (ctx.st.monsters || []).some((m) => m.solo || (team.includes(m.key) && (m.gear > 0 || m.gearOn)));
  if (!on) return;
  const r = await ask(ctx, team, { action: 'gear' });
  for (const m of ctx.st.monsters || []) if (team.includes(m.key)) delete m.gearOn;
  if (r?.ok) await tell(ctx.ct, r.text);
}

async function load(ctx, team) {
  const r = await ask(ctx, team, { action: 'gear' });
  if (!r?.gear?.mons) {
    await tell(ctx.ct, r?.text || 'ごめんね、今は装備を貸し出せないみたい。');
    return null;
  }
  return ctx.gear;
}

// 変える。うまく いったら true（だめな わけは 受付の 人が 言う）
async function send(ctx, team, patch, okText = '', r0 = null) {
  const r = r0 || await ask(ctx, team, { action: 'setGear', gear: patch });
  await tell(ctx.ct, r?.ok ? r.text || '' : r?.text || 'うまく装備できなかったみたい。');
  if (r?.ok && !r.text && okText && !ctx.ct.closed) await ctx.ct.say(okText);
  return !!r?.ok;
}

// ───────────── チームを 選ぶ 画面の 行 ─────────────
export function gearItems(ctx, team) {
  const n = (ctx.st.monsters || []).filter((m) => team.includes(m.key) && m.gear > 0).length;
  return [
    { header: true, label: '闘技場だけの装備（貸し出し）' },
    { value: 'g:each', label: '1ぴきずつ選ぶ', right: n ? `${n}ひきに貸し出し中` : 'いつもの装備', rightCls: n ? 'inteam' : '', disabled: !team.length },
    { value: 'g:auto', label: 'おまかせ（強い装備）', disabled: !team.length },
    { value: 'g:reset', label: 'いつもの装備にもどす', disabled: !n },
  ];
}
const HINT = {
  'g:each': '持っている装備を、闘技場の間だけ貸し出すよ。\nほかの仲間が装備している物も、預かり所の物も選べる。\n本当の装備は、そのまま変わらない。',
  'g:auto': '持っている装備の中から、攻撃力・守備力が一番上がる物を、チームの順番に選ぶ（アクセサリーはそのまま）。\n何が何に変わるかを見てから、決められる。',
  'g:reset': 'チームのみんなを、いつもの装備にもどす。',
};
export const gearHint = (v) => HINT[v] || '';

export async function gearAct(ctx, team, v) {
  const { ct } = ctx;
  const info = await load(ctx, team);
  if (!info || ct.closed) return;
  if (v === 'g:auto') await autoAsk(ctx, team, team);
  else if (v === 'g:reset') await resetAll(ctx, team, team);
  else if (v === 'g:each') {
    let cur = team[0];
    while (!ct.closed) {
      const items = ctx.gear.mons.map((m) => {
        const n = loaned(m);
        return { value: m.key, face: face(m), html: `${esc(m.name)}<span class="muted small">　Lv${m.level}</span>`, right: n ? `${n}か所貸し出し` : 'いつもの装備', rightCls: n ? 'inteam' : '' };
      });
      await ct.say('だれの装備を選ぶ？');
      if (ct.closed) return;
      const start = Math.max(0, items.findIndex((x) => x.value === cur));
      ct.info(monBox(ctx.gear, items[start].value));
      const it = await ct.pick(items, { start, onMove: (x) => ct.info(monBox(ctx.gear, x?.value)) });
      if (ct.closed || !it) return;
      cur = it.value;
      await gearMon(ctx, team, cur);
    }
  }
}

const face = (m) => { try { return faceURL({ mon: m.species }); } catch { return ''; } };

async function resetAll(ctx, team, keys) {
  const r = await ask(ctx, team, { action: 'resetGear', keys });
  if (r?.ok && !r.text) {
    if (!ctx.ct.closed) await ctx.ct.say('いつもの装備にもどしたよ。');
  } else await tell(ctx.ct, r?.text || 'うまくもどせなかったみたい。');
}

// ───────────── 1ぴきの 装備 ─────────────
const fxTag = (m, id) => {
  const f = id ? [fxShort(fxListOf(m, id)), r88Short(id)].filter(Boolean).join('・') : '';
  return f ? `<span class="muted small">［${esc(f)}］</span>` : '';
};
// その 部位の 物は だれの 物か（いつもの 装備なら ''）
function loanFrom(info, m, slot) {
  const id = m.now[slot];
  if (!id) return m.equip[slot] ? '外している' : '';
  if (id === m.equip[slot]) return '';
  const from = gearLoan(info, id).usedFrom[m.key];
  return from ? `${from}から借りている` : '袋から借りている';
}

function statBox(m) {
  const st = computeStats(wearing(m));
  const ch = statChanges(computeStats(m), st);
  return [
    el('div', { class: 'small', text: `攻撃 ${st.atk}　守備 ${st.dfn}　素早さ ${st.agi}　魔力 ${st.mag}　回復 ${st.heal}　HP ${st.maxHp}　MP ${st.maxMp}` }),
    ch.length ? el('div', { class: 'small' }, el('span', { class: 'muted', text: 'いつもの装備と比べると' }), el('div', { class: 'mona-gst', html: statChangesHtml(ch) })) : el('div', { class: 'small muted', text: 'いつもの装備と同じ' }),
  ];
}

function monBox(info, key, slot = null, note = '') {
  const m = monOf(info, key);
  if (!m) return null;
  const box = el('div', { class: 'ct-item' }, el('div', { class: 'mona-h', text: `${m.name}（Lv${m.level}）の闘技場の装備` }), ...statBox(m));
  if (slot) {
    const id = m.now[slot];
    const from = loanFrom(info, m, slot);
    if (id !== m.equip[slot]) box.append(el('div', { class: 'small muted', text: `いつもの${SLOT_NAMES[slot]}：${gearName(m.equip[slot])}` }));
    box.append(el('div', { class: 'detail mona-gd', text: id ? `${gearName(id)}${from ? `（${from}）` : '（いつもの装備）'}\n${itemDetail(id, null, wearing(m))}` : `${SLOT_NAMES[slot]}は、装備していない${from ? '（闘技場だけ外している）' : ''}` }));
  } else {
    const list = SLOTS.filter((s) => m.now[s]);
    box.append(...(list.length ? list : []).map((s) => el('div', { class: 'small', html: `<span class="muted">${SLOT_NAMES[s]}：</span>${rareNameHtml(m.now[s])}${m.now[s] !== m.equip[s] ? tag('貸し出し') : ''}` })));
    if (!list.length) box.append(el('div', { class: 'small muted', text: '何も装備していない' }));
  }
  if (note) box.append(el('div', { class: 'mona-note small', text: note }));
  box.append(el('div', { class: 'small muted', text: `装備できる物: ${gearText(m.species)}` }));
  return box;
}

export async function gearMon(ctx, team, key) {
  const { ct } = ctx;
  if (!(await load(ctx, team)) || ct.closed) return;
  let cur = null;
  let line = `${monOf(ctx.gear, key).name}の、闘技場だけの装備を選んでね。`;
  while (!ct.closed) {
    const m = monOf(ctx.gear, key);
    const slots = SLOTS.filter((s) => monsterSlots(m.species).includes(s) || m.equip[s]);
    const items = slots.map((s) => {
      const id = m.now[s];
      const from = loanFrom(ctx.gear, m, s);
      return { value: s, cls: 'mona-slot', html: `<span class="k">${SLOT_NAMES[s]}：</span>${id ? rareNameHtml(id) + fxTag(m, id) : '<span class="none">なし</span>'}${from ? tag(from) : ''}` };
    });
    items.push({ value: '__best', label: 'おまかせ（強い装備）' }, { value: '__usual', label: 'いつもの装備にもどす', disabled: !loaned(m) });
    if (line) await ct.say(line);
    if (ct.closed) return;
    line = '';
    const start = Math.max(0, items.findIndex((x) => x.value === cur));
    const show = (x) => ct.info(monBox(ctx.gear, key, SLOTS.includes(x?.value) ? x.value : null, x?.value === '__best' ? HINT['g:auto'].replace('、チームの順番に', '') : ''));
    show(items[start]);
    const it = await ct.pick(items, { start, onMove: show });
    if (ct.closed || !it) return;
    cur = it.value;
    if (cur === '__best') await autoAsk(ctx, team, [key]);
    else if (cur === '__usual') await resetAll(ctx, team, [key]);
    else await pickLoan(ctx, team, key, cur);
  }
}

// まどは 装備の 画面と おなじ もの（ui/gear-screen.js。ct の hook で とじる）
const hostOf = (ctx) => ({ game: ctx.ct.game, hook: (f) => ctx.ct.hook(f) });

// 1つの 部位を 選ぶ（メニューの 装備と おなじ 絵の 札の 画面。第144回）。
//   先頭に「外す」「今の装備」「いつもの装備」（今 ちがう 物を 着ている とき）。どこの 物かは くわしい 文に 出る。
//   チームの ほかの 魔物が 使っている 物は 顔が 付いて、選ぶと「〇〇から借りる？」
async function pickLoan(ctx, team, key, slot) {
  const g = ctx.ct.game;
  const host = hostOf(ctx);
  const info = ctx.gear;
  const m = monOf(info, key);
  const c = wearing(m);
  const cur = m.now[slot];
  const usual = m.equip[slot];
  const choices = gearLoanChoices(info, key, slot);
  const from = (x) => (x.from ? `${monOf(info, x.from).name}が使う（選ぶと、借りる）` : x.tag === '預かり所' ? '預かり所に預けている物' : x.tag ? `${x.tag}の物（闘技場の間だけ借りる）` : '袋の物');
  const rows = gearRows(c, slot, cur, choices, {
    who: (x) => (x.from ? { src: face(monOf(info, x.from)), name: monOf(info, x.from).name } : null),
    note: from,
    tag: (x) => (x.from ? '' : x.tag === '預かり所' ? x.tag : x.tag ? `${x.tag}の物` : ''),
  });
  const lead = [];
  if (cur) lead.push({ value: '__off', id: null, word: '外す' }, { value: '__now', id: cur, tags: [['今の装備', 'now']], same: true, note: loanFrom(info, m, slot) || 'いつもの装備' });
  if (cur !== usual) lead.push({ value: USUAL, id: usual, word: usual ? '' : 'いつもの装備（なし）', tags: [['いつもの装備', '']] });
  // 返事を 待ってから とじる（待つ 間は 札に「…」）。said … とじた あとに 受付の 人が 言う
  let said = null;
  const commit = async (r, wait) => {
    let patch, okText;
    if (r.other) {
      const x = monOf(info, r.from);
      const b = borrowPatch(info, key, slot, r.id, r.from);
      const ok = await askBox(host, `${gearName(r.id)}は、${x.name}が使っている。\n${x.name}から借りる？`, [{ label: 'はい', value: 'yes' }, { label: 'いいえ', value: null }], {
        cls: 'eq-swap-pop',
        body: el('div', { class: 'eq-swap-body' },
          el('div', { text: `${m.name}：${gearName(cur)} → ${gearName(r.id)}` }),
          el('div', { text: `${x.name}：${gearName(r.id)} → ${gearName(b.back)}` }),
          el('div', { class: 'muted small', text: '（闘技場の間だけ。本当の装備は変わらない）' })),
      });
      if (ok !== 'yes') return undefined;
      patch = b.patch;
      okText = `${x.name}から、${gearName(r.id)}を借りたよ！`;
    } else {
      const off = r.value === '__off', back = r.value === USUAL;
      patch = { [key]: { [slot]: back ? USUAL : off ? null : r.id } };
      okText = back ? 'いつもの装備にもどしたよ。' : off ? `闘技場の間だけ、${SLOT_NAMES[slot]}を外したよ。` : `${m.name}に、${gearName(r.id)}を貸し出したよ！`;
    }
    wait();
    said = [okText, await ask(ctx, team, { action: 'setGear', gear: patch }) || { ok: false }];
    return true;
  };
  await pickTile(host, {
    commit,
    title: `${m.name}に貸し出す${SLOT_NAMES[slot]}を選ぶ`, sub: `今：${gearName(cur)}（闘技場の間だけ貸し出す）`, c, slot, cur, lead, rows, start: cur ? '__now' : undefined,
    sorts: ['got', 'power', 'rare', ...(slot === 'weapon' || slot === 'armor' ? ['type'] : [])], rank: gotRank(g.me), eqOf: () => null, empty: '貸し出せる物を持っていない。',
  });
  if (said) await send(ctx, team, null, said[0], said[1]);
  if (said && !said[1].ok && !ctx.ct.closed) await load(ctx, team); // 返事が おくれた だけ かも しれない: 本当の ようすに 合わせる
}

// おまかせ: 何が 何に 変わるかを 見せてから（メニューの bestEquipAsk と おなじ 見え方）
async function autoAsk(ctx, team, keys) {
  const { patch, rows } = autoGear(ctx.gear, keys);
  const who = keys.length > 1 ? 'みんな' : monOf(ctx.gear, keys[0])?.name || '';
  if (!rows.length) {
    await tell(ctx.ct, `${who}、もう一番強い装備になっているよ。`);
    return;
  }
  const body = el('div', { class: 'bp-body scroll' });
  for (const p of rows) {
    const sec = el('div', { class: 'bp-who' }, el('div', { class: 'bp-name', text: p.name }));
    for (const x of p.changes) {
      sec.append(el('div', { class: 'bp-ch' }, el('span', { class: 'k', text: `${SLOT_NAMES[x.slot]}：` }),
        el('span', { class: 'from', text: gearName(x.from) }), el('span', { class: 'ar', text: '→' }), el('span', { class: 'to', text: gearName(x.to) })));
    }
    sec.append(el('div', { class: 'bp-st', html: statChangesHtml(statChanges(p.before, p.after)) }));
    body.append(sec);
  }
  const ok = await askBox(hostOf(ctx), `${who}に強い装備を貸し出すと、こう変わる`, [{ label: 'これにする', value: 'ok' }, { label: '変えない', value: null }], { cls: 'bp-pop', body });
  if (ok === 'ok') await send(ctx, team, patch, `${who}に、強い装備を貸し出したよ！`);
}
