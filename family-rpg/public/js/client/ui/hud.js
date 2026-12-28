// フィールドの がめんの かざり（HP・ばしょ・もくひょう・ちず・チャット）
import { capOf, shownCap, lvText } from '../../shared/level-cap.js'; // 家族と 一緒の 時の レベルの 上限
import { fillLand } from '../../shared/land-names.js'; // 第150回: 家族が つけた 名前
import { el, bar, askText, ListMenu } from './dom.js';
import { computeStats } from '../../shared/stats.js';
import { JOBS } from '../../shared/data/jobs.js';
import { jobShort } from '../../shared/job-label.js';
import { hasUnreadNews } from '../../shared/data/news.js';
import { renderMiniMap, openWorldMap } from './menu.js';
import { makeCanvas } from '../render/pixel.js';
import { ClockBadge } from './clock.js';
// 第50回 N4: 困っている人の 知らせ・●（ui/subquest-hints.js）
import { AskWatcher } from './subquest-hints.js';
import { hasNewAsk } from '../../shared/data/subquest-hints.js';
import { powderLabel } from '../../shared/data/friend-powder.js';
import { auraLabel } from '../../shared/data/abilities-field27.js';
import { DEFAULT_STAMPS, STAMP_EDIT, stampMenuItems } from '../../shared/data/stamps.js';
import { openStampEditor } from './stamps.js';
import { isFdRunMap } from '../../shared/data/family-dungeon.js';

// 第50回 N7: スタンプは キャラごとに 変えられる（shared/data/stamps.js。STAMPS は はじめの スタンプ）
export const STAMPS = DEFAULT_STAMPS;

// パーティーの ならび（じぶん → 家族 → 仲間 → ゲスト）。HUD と メニューで つかう
export function partyRows(g) {
  const c = g.me;
  if (!c) return [];
  const p = g.party;
  const people = [];
  const sups = [];
  const guests = [];
  const add = (to, name, level, hp, maxHp, mp, maxMp, tag, away = false, player = false, ref = null, lvCap = 0) => {
    const r = Math.max(0, hp) / Math.max(1, maxHp);
    const hpCls = hp <= 0 ? 'dead' : r <= 0.1 ? 'red' : r <= 0.5 ? 'orange' : '';
    to.push({ name, level, lvCap, hp, maxHp, mp, maxMp, tag, away, player, hpCls, ref });
  };
  // 第35回: 短い 職業名（モンスターは なし。shared/job-label.js）
  const jb = (to, x) => { to[to.length - 1].jb = x && !x.species && JOBS[x.job] ? jobShort(x.job, x) : ''; };
  const st = computeStats(c);
  add(people, c.name, c.level, c.hp, st.maxHp, c.mp, st.maxMp, '', false, true, 'self', capOf(c));
  jb(people, c);
  people[0].tp = !!g.field?.trapPo; // わなの 毒（しばらく。shared/world/traps.js）
  for (const m of p?.members || []) if (m.sid !== g.sid) { add(people, m.name, m.level, m.hp, m.maxHp, m.mp, m.maxMp, '家族', m.away, true, null, m.lvCap); jb(people, m); people[people.length - 1].tp = !!m.tp; }
  for (const s of p?.supports || []) { add(sups, s.name, s.level, s.hp, s.maxHp, s.mp, s.maxMp, s.family ? '家族サポート' : s.species ? 'モンスター' : '仲間', false, false, s.key, s.lvCap); jb(sups, s); sups[sups.length - 1].tp = !!s.tp; }
  for (const gu of p?.guests || []) { add(guests, gu.name, gu.level, gu.hp, gu.maxHp, gu.mp ?? 0, gu.maxMp || 1, 'ゲスト'); jb(guests, gu); guests[guests.length - 1].tp = !!gu.tp; }
  // ならびかえ（リーダーが きめた じゅんばん）
  const pos = Math.max(0, Math.min(sups.length, p?.selfPos || 0));
  return [...sups.slice(0, pos), ...people, ...sups.slice(pos), ...guests];
}

export class Hud {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById('hud');
    this.party = el('div', { class: 'hud-party' });
    this.area = el('div', { class: 'win hud-area' });
    this.obj = el('div', { class: 'win hud-obj', onclick: () => this.game.openMenu('quest') });
    this.mapBox = el('div', { class: 'win hud-map', onclick: () => openWorldMap(game), title: '地図' });
    this.mini = makeCanvas(84, 84);
    // 昼・夜の 時計（ちずの 左下）
    this.clock = new ClockBadge(game);
    this.ask = new AskWatcher(game);
    // 仲間の粉の のこり（ちずの 上に 小さく。data/friend-powder.js）
    this.powder = el('div', { class: 'hud-powder', hidden: true });
    // 魔物よけ（トヘロス・聖水）・魔物よせ（マモノヨセ・笛）の のこり（仲間の粉の 下。data/abilities-field27.js）
    this.aura = el('div', { class: 'hud-powder hud-aura', hidden: true });
    this.mapBox.append(this.mini, this.clock.el, this.powder, this.aura);
    this.btns = el('div', { class: 'hud-btns' },
      (this.menuBtn = el('button', { class: 'win hud-btn', text: 'メニュー', onclick: () => game.openMenu() })), // 上に ほかの ボタン（謎解きの扉の「手帳」）が 入っても、●は ここへ
      el('button', { class: 'win hud-btn', text: 'チャット', onclick: () => (game.myst?.on ? game.myst.openTell() : this.chatInput()) }),
      el('button', { class: 'win hud-btn', text: 'スタンプ', onclick: () => this.stampMenu() }));
    this.chat = el('div', { class: 'hud-chat' });
    this.status = el('div', { class: 'win', style: { position: 'absolute', left: '50%', bottom: '40%', transform: 'translateX(-50%)', display: 'none' } });
    this.root.append(this.party, this.area, this.obj, this.mapBox, this.btns, this.chat, this.status);
    this.lastArea = null;
    this.miniTimer = 0;
  }

  show(on) { this.root.hidden = !on; }

  update(dt) {
    this.miniTimer -= dt;
    if (this.miniTimer <= 0) {
      this.miniTimer = 250;
      renderMiniMap(this.game, this.mini, false);
      this.clock.update();
      const pw = powderLabel(this.game.me);
      if (this.powder.textContent !== pw) this.powder.textContent = pw;
      this.powder.hidden = !pw;
      const au = this.game.me?.aura;
      const al = auraLabel(au, Date.now() + (this.game.timeOffset || 0));
      if (this.aura.textContent !== al) this.aura.textContent = al;
      this.aura.hidden = !al;
      this.aura.classList.toggle('lure', au?.kind === 'lure');
      this.aura.style.top = pw ? `${this.powder.offsetHeight + 4}px` : '';
      // 第35回: まだ 読んでいない お知らせが あると メニューボタンに ●（data/news.js）
      this.menuBtn.classList.toggle('has-new', hasUnreadNews(this.game.me));
      // 第50回 N4: 新しく 困っている人が いる 時も（クエストの 画面を 見るまで）
      if (hasNewAsk(this.game.me)) this.menuBtn.classList.add('has-new');
      this.ask.update();
      this.fadeObjective();
      document.body.classList.toggle('fd-on', isFdRunMap(this.game.field.map?.id)); // 家族ダンジョンの 中（ui/land-css.js … 横持ちで 答えの 札を かくさない）
    }
    const f = this.game.field;
    if (!f.map) return;
    const name = f.areaName();
    if (name !== this.lastArea) {
      this.lastArea = name;
      this.area.textContent = name;
      this.placeArea();
      this.area.classList.add('show');
      clearTimeout(this.areaT);
      this.areaT = setTimeout(() => this.area.classList.remove('show'), 2800);
    }
  }

  // 第35回の れん金がまの ボタンは 第117回 G1班で なくした（錬金がまを なくした）

  // 地図の はしで 自分が 目標の 窓の 下に 来たら、窓を うすく（自分と 足もとの わなの 合図が 見える ように）
  fadeObjective() {
    const f = this.game.field;
    if (!f?.map || !f.me) return;
    const a = this.obj.getBoundingClientRect(), b = f.meBox();
    this.obj.classList.toggle('faint', a.width > 0 && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
  }

  // 場所の なまえは 仲間の まどと かさならない ように（人数が 多い とき・たての 画面では 下へ ずらす）
  placeArea() {
    this.area.style.top = '';
    const pr = this.party.getBoundingClientRect();
    const ar = this.area.getBoundingClientRect();
    if (!pr.height || !ar.width) return;
    if (ar.left < pr.right && ar.right > pr.left && ar.top < pr.bottom) {
      const top = this.root.getBoundingClientRect().top;
      this.area.style.top = `${Math.round(pr.bottom - top + 6)}px`;
    }
  }

  renderParty() {
    const g = this.game;
    if (!g.me) return;
    this.party.innerHTML = '';
    // 家族と いっしょ（マルチ）の ときは、人が 動かしている キャラの 名前を 黄緑に。HP が へると オレンジ・赤
    const multi = (g.party?.members?.length || 1) >= 2;
    const rows = partyRows(g);
    // 5人の ときは 小さめに（フィールドが かくれない ように）
    this.party.classList.toggle('many', rows.length >= 5);
    // 上限の 中の 人は「Lv30（本当は155）」。仲間・魔物は 今の 強さだけ（窓が 広がりすぎない ように。くわしくは メニューの 強さ・仲間）
    for (const m of rows) {
      const box = el('div', { class: `win hud-mem ${m.hp <= 0 ? 'dead' : ''} ${m.away ? 'away' : ''}` },
        el('div', { class: 'nm' }, el('span', { class: `n ${multi && m.player ? 'player' : ''} ${m.hpCls}`, text: m.name }), m.tp ? el('span', { class: 'tp', text: '毒' }) : null, el('span', { class: 'lv', text: m.player ? lvText(m) : `Lv${shownCap(m) || m.level}` })),
        el('div', { class: `small hn ${m.hpCls}`, text: m.away ? '通信待ち…' : `H${Math.max(0, m.hp)} M${m.mp}` }),
        bar(Math.max(0, m.hp) / Math.max(1, m.maxHp), m.hpCls ? `hp ${m.hpCls}` : 'hp'), bar(m.mp / Math.max(1, m.maxMp), 'mp'));
      if (m.tag) box.title = m.tag;
      this.party.append(box);
    }
  }

  // leader … さそわれて 手伝っている リーダーの 名前（その人の 目標を 出す）
  setObjective(text, leader = '') {
    this.obj.innerHTML = '';
    this.obj.append(el('b', { text: leader ? `${leader}の目標　` : '目標　' }), document.createTextNode(fillLand(text) || '（自由に冒険できる）'));
  }

  addChat(from, text, stamp) {
    const line = el('div', {}, el('b', { text: from }), document.createTextNode('：' + (stamp ? `「${stamp}」` : text)));
    this.chat.append(line);
    while (this.chat.children.length > 6) this.chat.firstChild.remove();
    setTimeout(() => line.remove(), 12500);
  }

  async chatInput() {
    const g = this.game;
    if (g.busy) return;
    const text = await askText(g.input, { title: 'チャット（家族みんなに届く）', max: 80, placeholder: '今どこにいる？' });
    if (text) g.net.send({ t: 'chat', text });
  }

  stampMenu() {
    const g = this.game;
    if (this.stampBox) return;
    const back = el('div', { class: 'modal-back', style: { background: 'transparent' }, onclick: () => { g.audio.sfx('cancel'); close(); } });
    const box = el('div', { class: 'win panel stamp-panel' });
    const m = new ListMenu(g.input, {
      items: stampMenuItems(g.me),
      cols: 2,
      fit: true,
      back: '閉じる',
      sound: (x) => g.audio.sfx(x),
      onSelect: (it) => {
        close();
        // さいごの 行: スタンプを 変える（とじたら また スタンプの 一覧へ）
        if (it.value === STAMP_EDIT) return openStampEditor(g).then(() => { if (g.state === 'field' && !g.busy) this.stampMenu(); });
        g.net.send({ t: 'chat', stamp: it.value });
      },
      onCancel: () => close(),
    });
    box.append(m.root);
    document.getElementById('ui').append(back, box);
    this.stampBox = box;
    m.focus();
    const close = () => {
      m.blur();
      back.remove();
      box.remove();
      this.stampBox = null;
    };
  }

  setConnection(state) {
    if (state === 'lost') {
      this.status.style.display = '';
      this.status.textContent = '通信が切れました…つなぎ直しています';
    } else this.status.style.display = 'none';
  }
}
