// 第142回 E班: モンスター闘技場の「貸し出し装備」の 画面（チームを 選ぶ 画面〈ui/monarena.js の pickTeam〉から）
//
// ・きまりと 計算は shared/monarena-gear.js。サーバーの 窓口は svc kind:'monarena' の 'gear'・'setGear'・'resetGear'
// ・見え方と 操作は メニューの 装備（ui/menu.js の equipView・pickGear・bestEquipAsk）に そろえる
//   チームの 画面 …「1ぴきずつ選ぶ」「おまかせ（強い装備）」「いつもの装備にもどす」（gearItems・gearAct）
//   1ぴきの 画面 … 部位ごとの 今の 装備（gearMon）→ 部位の まど（pickLoan。強さの 前後が 見える）
// ・ctx … { ct（Counter）, st（status）, svc(msg) }（受付と、その場の 対戦〈ui/monarena-live.js〉の 両方）
//   その場の 対戦が なしに なった 時など、ct の hook で どの まども とじて もどる
import { el, esc, ListMenu } from './dom.js';
import { faceURL } from '../field.js';
import { rareNameHtml } from './rarity.js';
import { itemDetail, gearText, statChanges, statChangesHtml, gearOwnStats, gearRowHtml } from './info.js';
import { equipCompareHtml, EQC_VIEWS } from './equip-compare.js';
import { gearSortPref, setGearSortPref, gotOldPref, setGotOldPref, gotLabel } from '../prefs.js';
import { gotRank } from '../../shared/got-order.js';
import { ITEMS, SLOTS, SLOT_NAMES } from '../../shared/data/items.js';
import { fxListOf, fxShort } from '../../shared/data/gear-fx.js';
import { r88Short } from '../../shared/gear-r88-view.js';
import { computeStats, monsterSlots } from '../../shared/stats.js';
import { gearOwnBase, hasBoost, baseStronger } from '../../shared/gear-base.js';
import { gearScore, sortGearChoices, GEAR_SORTS } from '../../shared/equip-plan.js';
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
async function send(ctx, team, patch, okText = '') {
  const r = await ask(ctx, team, { action: 'setGear', gear: patch });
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

// ───────────── まど（メニューの pick と おなじ 見え方。ct の hook で とじる）─────────────
function popup(ctx, title, items, { cls = '', big = false, body = null, foot = null, note = null, head = null, onMove, onSide, onTab, onWide, tapConfirm = false, list = false } = {}) {
  const { ct } = ctx;
  return ct.wait((ok) => {
    if (!ok) return null;
    const g = ct.game;
    const sound = (x) => g.audio?.sfx(x);
    const back = el('div', { class: 'modal-back', style: { zIndex: 4 }, onclick: () => { sound('cancel'); done(null); } });
    const box = el('div', { class: `win panel center-panel ${big ? 'big-pick' : ''} ${cls}`, style: { ...(big ? {} : { width: 'min(94vw, 560px)' }), zIndex: 5, background: 'var(--win-solid)' } }, el('div', { class: 'small gold pick-title', text: title }));
    const m = new ListMenu(g.input, {
      items, cols: body ? 2 : 1, sound, back: null, tapConfirm, list, preview: body || foot || null, onMove,
      onSide: onSide ? (d) => onSide(d, m) : null,
      onTab: onTab ? (d) => onTab(d, m) : null,
      onWide: onWide ? (d) => onWide(d, m) : null,
      onSelect: (it) => done(it.value),
      onCancel: () => done(null),
    });
    if (note) box.append(el('div', { class: 'pick-note info', text: note }));
    if (head) box.append(head(m));
    if (body) {
      const nav = m.nav.bind(m);
      m.nav = (a, rep) => {
        if (a !== 'up' && a !== 'down') return nav(a, rep);
        body.scrollTop += (a === 'up' ? -1 : 1) * Math.max(40, body.clientHeight * 0.6);
      };
      box.append(body);
    }
    box.append(m.root);
    if (foot) box.append(foot);
    document.getElementById('ui').append(back, box);
    const unhook = ct.hook(() => done(null));
    let over = false;
    function done(v) {
      if (over) return;
      over = true;
      unhook();
      m.blur();
      back.remove();
      box.remove();
      ok(v);
    }
    m.focus();
    return null;
  });
}

// 1つの 部位を 選ぶ（メニューの pickGear と おなじ 行・ならび・くらべる まど）。
//   いちばん 上に「いつもの装備」（今 ちがう 物を 着ている とき）。チームの ほかの 魔物が 使っている 物は「〇〇から借りる？」
async function pickLoan(ctx, team, key, slot) {
  const g = ctx.ct.game;
  const info = ctx.gear;
  const m = monOf(info, key);
  const c = wearing(m);
  const cur = m.now[slot];
  const usual = m.equip[slot];
  const before = computeStats(c);
  const changes = (id) => statChanges(before, computeStats({ ...c, equip: { ...c.equip, [slot]: id } }));
  const row = (nameHtml, tags, id) => `<span class="eq-nm">${nameHtml}${tags}</span><span class="eq-sc">${gearRowHtml(gearOwnStats(c, slot, id), changes(id), id && hasBoost(c, id) ? gearOwnBase(c, slot, id) : null)}</span>`;
  const t = (text, cls = 'eq-tag') => `<span class="tag ${cls}">${esc(text)}</span>`;
  const nameOf = (k) => monOf(info, k)?.name || '';
  const choices = gearLoanChoices(info, key, slot);
  const curScore = gearScore(c, slot, cur);
  const recs = new Set(sortGearChoices(choices, 'power').filter((x) => !x.from && x.score > curScore).slice(0, 3).map((x) => x.id));
  let mode = gearSortPref();
  const rank = gotRank(g.me);
  const rows = () => {
    const opts = [];
    if (cur !== usual) opts.push({ html: row(usual ? rareNameHtml(usual) : esc('なし'), t('いつもの装備'), usual), value: USUAL, cls: 'eq-opt' });
    for (const x of sortGearChoices(choices, mode, { rank, old: gotOldPref() })) {
      const up = x.score <= curScore && baseStronger(c, slot, cur, x.id);
      const tags = (x.from ? t(`${nameOf(x.from)}が使う`) : (x.tag ? t(x.tag === '預かり所' ? x.tag : `${x.tag}の物`) : '') + (x.n > 1 ? t(`×${x.n}`) : ''))
        + (recs.has(x.id) ? t('おすすめ', 'eq-rec') : '') + (up ? t('もとが強い', 'eq-baseup') : '');
      opts.push({ html: row(rareNameHtml(x.id), tags, x.id), value: x.from ? `swap:${x.from}:${x.id}` : `id:${x.id}`, cls: `eq-opt ${x.from ? 'eq-swap' : ''}` });
    }
    if (!choices.length) opts.push({ header: true, label: '貸し出せる物を持っていない', cls: 'eq-none' });
    if (cur) opts.push({ html: row(esc('外す'), '', null), value: '__off', cls: 'eq-opt' });
    opts.push({ label: 'やめる', value: null });
    return opts;
  };
  const idOf = (v) => (v === USUAL ? usual : v === '__off' ? null : typeof v === 'string' ? v.slice(v.lastIndexOf(':') + 1) : undefined);
  const keys = Object.keys(GEAR_SORTS);
  let chips = null;
  const setMode = (k, menu) => {
    if (!GEAR_SORTS[k] || (k === mode && k !== 'got')) return;
    if (k === mode) setGotOldPref(!gotOldPref()); // もう一度 選ぶと 逆
    mode = k;
    setGearSortPref(k);
    g.audio?.sfx('cursor');
    for (const b of chips?.querySelectorAll('.btn') || []) {
      b.classList.toggle('on', b.dataset.k === mode);
      b.textContent = b.dataset.k === 'got' && mode === 'got' ? gotLabel(GEAR_SORTS.got) : GEAR_SORTS[b.dataset.k];
    }
    menu.setItems(rows(), false);
    menu.root.scrollTop = 0;
    onMove(menu.current);
  };
  const head = choices.length > 1 ? (menu) => (chips = el('div', { class: 'tabs sort-tabs gear-sort' },
    el('span', { class: 'small muted', text: '並び' }),
    ...keys.map((k) => el('button', { class: `btn ${k === mode ? 'on' : ''}`, 'data-k': k, text: k === 'got' && mode === 'got' ? gotLabel(GEAR_SORTS.got) : GEAR_SORTS[k], onclick: (e) => { e.stopPropagation(); setMode(k, menu); } })),
    g.input.pad?.on ? el('span', { class: 'tab-hint', text: 'L・Rで切り替え' }) : !g.input.touch || g.input.padOn ? el('span', { class: 'tab-hint', text: '◀▶で切り替え' }) : null)) : null;
  const onSide = head ? (d, menu) => setMode(keys[(keys.indexOf(mode) + d + keys.length) % keys.length], menu) : null;
  const foot = el('div', { class: 'eq-compare', 'data-preview': '' });
  let view = 0;
  let last = null;
  const onMove = (it) => {
    last = it;
    const top = foot.scrollTop;
    foot.innerHTML = equipCompareHtml(c, slot, cur, it ? idOf(it.value) : undefined, EQC_VIEWS[view][0]);
    if (g.input.pad?.on) foot.insertAdjacentHTML('beforeend', `<div class="eqc-view">L2・R2：らん（${EQC_VIEWS.map(([, n], i) => (i === view ? `<b>${n}</b>` : n)).join('・')}）／右スティック：上下</div>`);
    foot.scrollTop = top;
  };
  const onWide = (d) => {
    view = (view + d + EQC_VIEWS.length) % EQC_VIEWS.length;
    g.audio?.sfx('cursor');
    onMove(last);
  };
  const touch = !!g.input.touch;
  const pick = await popup(ctx, `${m.name}に貸し出す${SLOT_NAMES[slot]}を選ぶ（今：${gearName(cur)}）`, rows(), {
    big: true, cls: 'eq-pick', tapConfirm: touch, list: true, note: touch ? 'タップで比べる・もう一度タップで決める' : null, head, onSide, onTab: onSide, onWide, onMove, foot,
  });
  if (!pick) return;
  const id = idOf(pick);
  if (pick.startsWith('swap:')) {
    const from = pick.split(':')[1];
    const x = monOf(info, from);
    const { patch, back } = borrowPatch(info, key, slot, id, from);
    const ok = await popup(ctx, `${gearName(id)}は、${x.name}が使っている。\n${x.name}から借りる？`, [{ label: 'はい', value: 'yes' }, { label: 'いいえ', value: null }], {
      cls: 'eq-swap-pop',
      body: el('div', { class: 'eq-swap-body' },
        el('div', { text: `${m.name}：${gearName(cur)} → ${gearName(id)}` }),
        el('div', { text: `${x.name}：${gearName(id)} → ${gearName(back)}` }),
        el('div', { class: 'muted small', text: '（闘技場の間だけ。本当の装備は変わらない）' })),
    });
    if (ok === 'yes') await send(ctx, team, patch, `${x.name}から、${gearName(id)}を借りたよ！`);
    return;
  }
  await send(ctx, team, { [key]: { [slot]: pick === USUAL ? USUAL : id } }, pick === USUAL ? 'いつもの装備にもどしたよ。' : id ? `${m.name}に、${gearName(id)}を貸し出したよ！` : `闘技場の間だけ、${SLOT_NAMES[slot]}を外したよ。`);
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
  const ok = await popup(ctx, `${who}に強い装備を貸し出すと、こう変わる`, [{ label: 'これにする', value: 'ok' }, { label: '変えない', value: null }], { cls: 'bp-pop', body });
  if (ok === 'ok') await send(ctx, team, patch, `${who}に、強い装備を貸し出したよ！`);
}
