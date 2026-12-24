// フィールドの メニュー
import { wxMonHint } from '../../shared/data/weather-mons.js';
import { HAND_NAMES, handPref, nextHand } from './hand.js';
import { layoutEditor, loadLayout, saveLayout } from './layout.js';
import { fxText, fxListOf, fxShort } from '../../shared/data/gear-fx.js';
// 第88回: 作品の 品の しるし（雷+5・使う。shared/gear-r88-view.js）
import { r88Short } from '../../shared/gear-r88-view.js';
// 第88回 G2班: 形を かえる 武器（鋼金暗器。shared/gear-r88.js）
import { shapeSource, shapeForms, shapeTarget } from '../../shared/gear-r88.js';
import { el, ListMenu, toast, confirmBox, bar, esc, padScroll, scrollerOf, scrollStep, moreMark, tapOncePref, setTapOncePref } from './dom.js';
import { ITEMS, SLOTS, SLOT_NAMES, ITEM_SORTS, sortItemIds, baseItemId, WEAPON_CAT_NAMES } from '../../shared/data/items.js';
// 第106回: コントローラーの 操作を そろえた 時の CSS（道具の 場所の タブ など）
import './r106-css.js';
// 第107回: 覚えた技の 見方の タブ・ひらめき技の 色分け（docs/plan-r107-grid.md）
import './r107-css.js';
// 第114回 A1班: お気に入りの 数（.fav-count）
import './r114-css.js';
import { hiraRow, HIRA_LEGEND_HTML } from './hira-view.js';
import { ABILITIES, ELEMENT_NAMES, ELEMENT_ORDER, abilityRole } from '../../shared/data/abilities.js';
// 第33回: 技の 名前は 見ている キャラ むけ（男の子の 美少女戦士・セーラームーンは タキシード仮面ふう）
import { abilityFor, dualForView } from '../../shared/ability-label.js';
// 職業の 名前は その 人 むけ（男の子の 美少女戦士は「仮面のしんし」、セーラームーンは「タキシード仮面」。第33回）
import { jobLabel } from '../../shared/job-label.js';
// 第110回 P班: 職業レベルの ボーナスの 見せ方
import { nowBonusBox } from './job-bonus-view.js';
import { affinityOf, normBattleSettings, BATTLE_SPEEDS, TEXT_SPEEDS, waitOn } from '../../shared/battle.js';
import { battleFontPref, battleDensityPref, setBattleFontPref, setBattleDensityPref, UI_FONTS, uiFontPref, setUiFontPref, uiFontFamily, gearSortPref, setGearSortPref, gotOldPref, setGotOldPref, gotLabel, lookSortPref, setLookSortPref } from '../prefs.js';
import { byGot, gotRank } from '../../shared/got-order.js'; // 第144回: 本当の 入手順
import { sortGearList, SORT_NAMES, LOOK_SORTS } from '../../shared/gear-sort.js';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, TIER_NAMES } from '../../shared/data/jobs.js';
import { computeStats, learnedAbilities, mpCost, expForLevel, comboAllowed, comboJobNames, jobProgress, hiraProgress, partyJobSet, hiraOfJob, monsterSlots, canEquipChar, itemCount, MAX_LEVEL } from '../../shared/stats.js';
import { HIRAMEKI } from '../../shared/data/hirameki.js';
import { DUAL_TECHS, DUAL_ORDER, dualKnown, dualRelated, dualMateNames, dualMateText } from '../../shared/data/dual.js';
import { addDualCss } from '../render/dualfx.js';
import { MONSTERS } from '../../shared/data/monsters.js';
// 第53回 D: 色ちがいの 仲間の 絵
import { colorMon, VARIANT_KINDS } from '../../shared/data/variants.js';
import { ougiLearn } from '../../shared/data/abilities-ougi.js';
import { monsterDrops } from '../../shared/data/loot.js';
import { MONSTER_FRIENDS, RACE_NAMES, recipeHint, joinTier, bestiaryOrder } from '../../shared/data/companions.js';
// 第44回（ポケモン P1）: 進化の ヒント
import { EVOLVE_FROM, evolveNote } from '../../shared/data/companions.js';
import { TACTICS, tacticsItemHtml } from '../../shared/ai.js';
import { PLACES } from '../../shared/maps/overworld.js';
import { PAST_PLACES, pastVisited } from '../../shared/data/past-places.js';
import { ruraPlaceTable, ruraShown, ruraCastOk } from '../../shared/data/rura-places.js';
import { MAPS, tileAt, effectiveTile } from '../../shared/maps/index.js';
import { T, TILE_INFO } from '../../shared/tiles.js';
import { menuItemText, skillPowerLine, powStats, skillCardInfo } from './skillinfo.js';
// 第71回: 命令の 一覧に 出さない 技（cmdOff）と オートで 使わない 技（autoOff）を 分けた
// 第118回 R2（M4）: 1つの「使わない 技」に まとめた（オートでも 自分で 選ぶ 時も 出ない。shared/cmd-off.js の offList）
import { cmdOffList, offList } from '../../shared/cmd-off.js';
import { FAV_MAX, FAV_GROUPS, favApply, favFull, favFullText, favGroup, favCount, favAutoOrder, favIsAuto } from '../../shared/favorites.js';
// 第120回 R10: お気に入りの「お任せの並びにもどす」（r120-css.js）
import { FAV_AUTO_LABEL, FAV_AUTO_INFO } from './r120-css.js';
import '../battle-buffs.js';
import { itemDetail, abilityDetail, skillBrief, gearText, targetTag, statChanges, statChangesHtml, gearOwnStats, gearRowHtml, gearDetailHtml } from './info.js';
import { bestEquipPlan, bestTeamOrder, gearChoices, sortGearChoices, GEAR_SORTS, gearScore } from '../../shared/equip-plan.js';
import { shownEquip, lookChoices, LOOK_SLOTS, LOOK_NONE } from '../../shared/look-equip.js';
import { makeCanvas, ctxOf } from '../render/pixel.js';
import { heroPreview, PREVIEW_W, PREVIEW_H } from '../render/hero-preview.js';
import { monsterCanvas } from '../render/monsters.js';
import { mapIconCanvas, boardIconURL } from '../render/boards.js';
import { medalItemRow, walletView } from './casino.js';
import { compareTeam, whoItems } from './counter.js';
import { faceURL } from '../field.js';
import { monInto } from '../render/mon-fine-cache.js'; // 第138回: こまかい 魔物の 絵
import { partyRows } from './hud.js';
import { questHop, subQuests, OBJECTIVE_TARGETS, whereName } from '../../shared/data/quest-targets.js';
// 第142回 M: 地図の しるし（4色・形。出す 物は quest-eyes.js・絵は render/map-marks.js）
import { marksFor, familyMarks } from '../quest-eyes.js';
import { drawMark, drawEdgeMark, joinAsks, spreadMarks, MARK_TEXT, MARK_SIZE } from '../render/map-marks.js';
import { jqSubQuests } from '../../shared/data/job-quests.js';
import { labDoneQuests, sideQuestHint } from '../../shared/data/sidequests.js';
import { difficultyOf, EXP_RATES, EXP_RATE_NAMES, EXP_RATE_NOTES, ENEMY_RATES, ENEMY_RATE_NAMES, ENEMY_RATE_NOTES } from '../../shared/data/difficulty.js';
import { memberTalk, talkFor } from '../../shared/data/party-talk.js';
import { treasureRows, treasureDetail, openTreasureMap, drawTreasureDots, treasureLegend } from './treasure.js';
// 第117回 T班: 魔物の 卵（ui/eggs.js）
import { eggRows, eggDetail, openEgg } from './eggs.js';
import { rareNameHtml } from './rarity.js';
// 第76回: もとの 強さ（きたえる 前）と 大きな くらべる まど
import { gearOwnBase, hasBoost, baseStronger } from '../../shared/gear-base.js';
import { equipCompareHtml, EQC_VIEWS } from './equip-compare.js';
import { themeHex } from '../render/themes.js';
import { sdRecordOf, sdRecordText } from '../../shared/data/secret.js';
import { wagonMenuView, wagonHereClient, menuArrange } from './wagon.js';
import { readErrLog, errLogText, clearErrLog } from '../errlog.js';
import { fieldUsableAbilities, splitFieldAbilities } from '../../shared/fieldskills.js';
// 第69回: 技の ならび（弱い じゅん）・お気に入りの ならびかえ
import { sortByStdPower, favSection, mergeSectionOrder, moveInGrid } from '../../shared/skill-sort.js';
// 第71回 E: 覚えた技の 2つの 見方（種類で見る・職業で見る）
import { LEARN_SECS, learnedKindTabs, pickLearnTab, nextLearnTab } from '../../shared/skill-view.js';
import { MENU_VIEWS, SIMPLE_NOTE, menuSimple, menuViewOf, simpleLearnGroups } from '../../shared/menu-view.js';
import './r69-css.js';
// 第111回 A班: 作戦の 技の 画面の タブ・全部使う／全部使わない の CSS
import './r111-css.js';
import { bindForgeViewer } from './forge.js';
import './r35-css.js';
import { newsView } from './news.js';
// 第77回 D: 音楽を聞く（ui/soundtest.js）
import { openSoundTest } from './soundtest.js';
// 第50回 N4: 困っている人（ui/subquest-hints.js）
import { askSection, askView } from './subquest-hints.js';
// より道 2.0: 出会い・手配書の クエストの 画面（受けている・見つけた・おわった・やめる。ui/quests-v2.js）
import { qvSection, qvView } from './quests-v2.js';
import { qvHasList, QV_PREP_NAMES } from '../../shared/data/quests-v2.js';
import { hasNewAsk, availableSubQuests } from '../../shared/data/subquest-hints.js';
import { hasUnreadNews } from '../../shared/data/news.js';
import { vehicleMenuView } from './vehicles.js';
// 第38回 B: 職業の試練（職業レベルの 上限・しょうごう・修行の とちゅう）
import { jobLevelText, trialStatusBox, trialQuestBox } from './job-trials.js';
// 第50回 N6: 家族に 道具を あげる（ui/gift.js）
import { canGift, giftFlow } from './gift.js';
// 第50回 N3: 大事な物の すぐ使う ボタン（data/quick-item.js）
import { quickItemOf, quickUseOf, quickList, quickLabel, QUICK_PADS, quickPadOf, quickPadName } from '../../shared/data/quick-item.js';
import { openStampEditor } from './stamps.js';
// 第51回 B: 家族のけいじ板（ui/family-board.js）
import { familyBoardView, hasBoardUnread } from './family-board.js';
// 第51回 F: 幻の書（ui/phantom-book.js）
import { phantomBookView } from './phantom-book.js';
// 第78回: 冒険のしおり（ui/shiori.js。入口は MAIN・preview・select の 3か所だけ）
import { shioriPreview, openShiori } from './shiori.js';
// 第78回 3-10: 家族ミッション（ui/missions.js。入口は MAIN・open・preview・select の 4か所だけ）
import { missionsPreview, openMissions, prefetchMissions } from './missions.js';
// 第103回 A班: ミニマップに アルゴルが 今 いる 台（client/c11c-view.js）
import { drawC11cMini } from '../c11c-view.js';

// 見た目装備の せつめい
const LOOK_HELP = '見た目だけを、持っている装備に変える（強さは変わらない）\n職業で装備できない物も選べる。「装備なし」も選べる';

// 呪文・技の タブ（左右で じゅんに かわる）
// 第69回: 今使える（フィールドで 使える 技。えらぶと すぐ 使う）を「回復」と「回復以外」（ルーラ・リレミトが 上）に わけた
const SKILL_TABS = [['list', '覚えた技'], ['heal', '回復'], ['other', '回復以外'], ['fav', 'お気に入り'], ['combo', 'ひらめき'], ['dual', '合体技']];
// 第107回: L・R（コントローラー）・◀ ▶（キーボードの 左右の はし）で 回る じゅん
// 第119回 R6（家族の 声「職業はいらない」）: 覚えた技の 見方（種類で見る・職業で見る）を なくした。覚えた技は 種類ごとの 一覧 だけ
//   覚えた技 → 回復 → 回復以外 → お気に入り → ひらめき → 合体技 →（はじめへ）。くわしい・かんたん どちらも 6つ
// 第107回: 2れつの 表の コントローラーの ヒント（上下 … 同じ れつ・左右 … となり・はしで 1画面）
const PAD_GRID_HINT = '左右でとなり（はしで1画面）';
export function skillTopKeys() {
  return SKILL_TABS.map(([k]) => k);
}
// 第69回: お気に入りの ならびの 見出し（戦いの 呪文・特技と おなじ わけかた。client/battle.js の openCommand）
// 第120回 R10: 呪文・技 それぞれ 16こ。見出しは 戦いの ★お気に入りと おなじ「呪文」「技」（shared/favorites.js の FAV_GROUPS）
const FAV_SECS = FAV_GROUPS;

// 第119回 R6（家族の 声「メニュー表記が、さっぱりしすぎ」）: 第118回 M1 の 9こを、前の 19こに もどした（テストで 見る ので export）
export const MAIN = [
  { label: '話す', value: 'talk' },
  { label: '道具', value: 'items' },
  { label: '呪文・技', value: 'skills' },
  { label: 'まんたん', value: 'fullheal' },
  { label: '装備', value: 'equip' },
  { label: '強さ', value: 'status' },
  { label: '仲間', value: 'party' },
  { label: '作戦', value: 'tactics' },
  // 第37回: 走る時に 乗る 乗り物（ui/vehicles.js）
  { label: '乗り物', value: 'vehicle' },
  { label: '図鑑', value: 'zukan' },
  { label: '幻の書', value: 'phantom' },
  { label: 'マップ', value: 'map' },
  { label: 'クエスト', value: 'quest' },
  { label: '冒険のしおり', value: 'shiori' },
  { label: '家族ミッション', value: 'mission' },
  // 第35回: お知らせ（ui/news.js。まだ 読んでいない 物が あると ●）
  { label: 'お知らせ', value: 'news' },
  // 第51回 B: 家族のけいじ板（まだ 見ていない 知らせが あると ●）
  { label: '掲示板', value: 'fboard' },
  { label: '設定', value: 'settings' },
  { label: '終わる', value: 'quit' },
];

// 名前が 長くて 1行に 入らない 時の 切れ目（何文字めの あとか。fitMain）
const MAIN_BREAK = { 家族ミッション: 2, 冒険のしおり: 3 };

// 第35回: 道具の 分類の タブ（メニューの 道具）
// 第117回: 魔物の卵（卵を 持って いる 時だけ）
const ITEM_TABS = [['use', '消耗品'], ['equip', '装備品'], ['key', '大事な物'], ['mat', '素材'], ['tmap', '宝の地図'], ['egg', '魔物の卵']];
const GEAR_TYPES = new Set(['weapon', 'armor', 'shield', 'head', 'acc']);
// 一覧の 行（itemsList の items）が どの タブか
export function itemTabOf(row) {
  if (row.tmap) return 'tmap';
  if (row.egg) return 'egg';
  if (row.key || row.pot) return 'key';
  const t = ITEMS[row.value]?.type;
  if (GEAR_TYPES.has(t)) return 'equip';
  if (t === 'mat') return 'mat';
  if (t === 'use') return 'use';
  return 'key';
}

// 道具の ならべかえ（この 端末に おぼえる）
function itemSortPref() {
  try { return ITEM_SORTS[localStorage.getItem('kizuna_isort')] ? localStorage.getItem('kizuna_isort') : 'got'; } catch { return 'got'; }
}
function setItemSortPref(k) {
  try { localStorage.setItem('kizuna_isort', k); } catch { /* */ }
}

// 第106回: 装備品を 装備する 場所でも 分ける（道具の タブ。装備品の うしろに 場所の タブ「eq:weapon」など）。
//   場所の 名前は 装備の 画面と おなじ（shared/data/items.js の SLOT_NAMES）。持っていない 場所の タブは 出さない。
//   場所が 1つしか ない 時は「装備品」と おなじ 中みに なるので 出さない
export function itemSlotTabs(rows) {
  const gear = rows.filter((x) => itemTabOf(x) === 'equip');
  const tabs = SLOTS.map((sl) => ({ k: `eq:${sl}`, label: SLOT_NAMES[sl], slot: true, list: gear.filter((x) => ITEMS[x.value]?.type === sl) })).filter((t) => t.list.length);
  return tabs.length > 1 ? tabs : [];
}

// 敵の 強さの 名前（「ハード（1.2倍）」。ふつうは「ふつう」だけ）
function foeName(r) {
  return r > 1 && ENEMY_RATE_NAMES[r] ? `${ENEMY_RATE_NAMES[r]}（${r}倍）` : ENEMY_RATE_NAMES[1];
}

// 第121回 R12: メニューの 上の まどの HP・MP の バーの 長さ（0〜100%。MP が ない 人は 0%）
export function barPct(v, max) {
  return `${Math.round(Math.max(0, Math.min(1, (Number(v) || 0) / Math.max(1, Number(max) || 0))) * 100)}%`;
}

// ずかんの ならび（shared/data/companions.js の bestiaryOrder）
const zukanOrder = () => bestiaryOrder(MONSTERS);

// 受けて いる クエスト（名前・次に する こと・行き先）。なければ null
//   max … えらんだ 後の 画面では 上に 2つ まで（報告できる 物から。のこりは 数だけ）
//   more … のこりが ある 時に おすと 全部 読める 所を 開く（第135回 F6。前は「ほかに4つ、受けている。」の 文だけで、おしても 開かなかった）
export function questNow(all, leaderName = null, max = 0, more = null) {
  if (!all.length) return null;
  const list = max ? [...all].sort((a, b) => (b.ready ? 1 : 0) - (a.ready ? 1 : 0)).slice(0, max) : all;
  const head = el('h3', {}, el('span', { text: leaderName ? `${leaderName}の受けているクエスト` : '受けているクエスト' }));
  const box = el('div', { class: `quest-now${max ? ' small-now' : ''}` }, head);
  for (const q of list) {
    const where = whereName({ npc: q.ready ? q.who : q.find || q.who });
    box.append(el('div', { class: 'qn' },
      el('div', { class: 'qn-name' }, el('i', { class: `qdot ${q.ready ? 'ready' : 'sub'}` }), q.name, ...(max && where ? [el('span', { class: 'small muted', text: `（${where}）` })] : [])),
      el('div', { class: 'qn-next', text: `次：${q.text}` }),
      ...(where && !max ? [el('div', { class: 'small muted', text: `行き先：${where}（地図の青の${q.ready ? '「✓」' : '丸'}）` })] : [])));
  }
  const rest = all.length - list.length;
  if (more && all.length > 1) {
    // 大きい 文字の 時は 1つだけ 見える（CSS）ので、数は 2とおり
    head.append(el('button', { class: `btn qn-more${rest > 0 ? '' : ' big-only'}`, type: 'button', onclick: (e) => { e.stopPropagation(); more(); } }, el('span', { class: 'qn-r', text: `ほかに${rest}つ` }), el('span', { class: 'qn-r1', text: `ほかに${all.length - 1}つ` }), ' ▶'));
    box.classList.add('has-more');
    box.addEventListener('click', () => more());
  } else if (rest > 0) box.append(el('div', { class: 'small muted', text: `ほかに${rest}つ、受けている。` }));
  return box;
}

export class FieldMenu {
  constructor(game) {
    this.game = game;
    bindForgeViewer(game); // きたえる 回数は 自分の きろくで（前に 錬金で ふやした 回数。ui/forge.js）
  }

  get sfx() { return (x) => this.game.audio.sfx(x); }

  open() {
    const g = this.game;
    if (this.root) return;
    g.menuOpen = true;
    this.trail = [];
    this.view = null;
    // そとを タップしても とじる
    this.backdrop = el('div', { class: 'modal-back', onclick: () => this.closeByUser() });
    this.root = el('div', { class: 'panel fmenu-panel' });
    // ドラクエの ように: パーティー みんなの HP・MP・Lv と、所持金
    const head = el('div', { class: 'win fm-head' });
    this.headParty = el('div', { class: 'fm-party' });
    this.headGold = el('div', { class: 'fm-gold' });
    const closeBtn = el('button', { class: 'btn closebtn', text: '✕ 閉じる', 'aria-label': 'メニューを閉じる', onclick: () => this.closeByUser() });
    head.append(this.headParty, this.headGold, closeBtn);
    document.body.classList.add('menu-open');
    this.side = el('div', { class: 'win side' });
    this.main = el('div', { class: 'win main scroll' });
    // えらんだ コマンドの 見出し（スマホの たてむきでは、コマンドの かわりに これだけ 出る。CSS の .sub-open）
    this.titleText = el('span', { class: 'fm-tt' });
    this.titleBar = el('div', { class: 'fm-title' },
      el('button', { class: 'btn fm-back', text: '← もどる', 'aria-label': 'もどる', onclick: (e) => { e.stopPropagation(); this.titleBack(); } }),
      this.titleText);
    this.side.append(this.titleBar);
    this.root.append(head, el('div', { class: 'fmenu' }, this.side, this.main));
    document.getElementById('ui').append(this.backdrop, this.root);
    this.updateHead();
    this.menu = new ListMenu(g.input, {
      items: MAIN.map((it) => ((it.value === 'news' && hasUnreadNews(g.me)) || (it.value === 'quest' && hasNewAsk(g.me)) || (it.value === 'fboard' && hasBoardUnread(g)) ? { ...it, cls: 'has-new' } : it)),
      sound: this.sfx,
      back: null,
      onMove: (it) => this.preview(it.value),
      className: 'mainfit', // 第135回 F4班: 名前は 1行で（fitMain）
      onSelect: (it) => this.select(it.value),
      onCancel: () => this.close(),
      // 第106回: 右スティックの 上下で 右の 見本を スクロール
      preview: () => this.main,
    });
    this.side.append(this.menu.root);
    this.fitMain();
    this.menu.focus();
    prefetchMissions(this); // 第78回 3-10: 家族ミッション（見本・冒険のしおりの 行）
  }

  // 第135回 F4班: コマンドの 名前が 2行に 折れる 時（スマホの「家族ミッショ／ン」）は、その 名前だけ 文字を 少し 小さく して 1行に
  //   （●も いっしょに。並び・名前は そのまま。CSS は ui/r135-f4-css.js の .mainfit）。
  //   大きい 文字で 8割より 小さく なる 時は、大きさは そのままで、ことばの 切れ目で 2行に（MAIN_BREAK）
  fitMain() {
    for (const lab of this.menu?.root.querySelectorAll('.item > .l') || []) {
      if (!lab.clientWidth) continue;
      let k = 1;
      while (lab.scrollWidth > lab.clientWidth && k > 0.8) {
        k -= 0.05;
        lab.style.fontSize = `${k.toFixed(2)}em`;
      }
      const at = MAIN_BREAK[lab.textContent];
      if (lab.scrollWidth <= lab.clientWidth || !at) continue;
      const t = lab.textContent;
      lab.style.fontSize = '';
      lab.classList.add('two');
      lab.replaceChildren(t.slice(0, at), el('br'), t.slice(at));
    }
  }

  // コマンドを えらんで 中の 画面に 入った（true）／コマンドの 一覧に もどった（false）
  // スマホの たてむきでは 画面が かわる（コマンドの 一覧を かくして、見出しと もどる だけに）
  setSubOpen(on) {
    if (!this.root) return;
    this.root.classList.toggle('sub-open', !!on);
    if (on) this.titleText.textContent = MAIN.find((m) => m.value === this.current)?.label || '';
  }

  // 見出しの「← もどる」（Bボタンと おなじ。えらぶ まどが 出ている ときは そちらが さき）
  titleBack() {
    if (this.popupOpen) return;
    if (this.sub?.active) this.sub.cancel();
    else if (!this.menu?.active) {
      this.sfx('cancel');
      this.back();
    }
  }

  updateHead() {
    const c = this.game.me;
    this.headParty.innerHTML = '';
    const rows = partyRows(this.game);
    // 第50回 A: 4人いじょうの 旅では、スマホの たてで 体力表示を 小さく（よこ 1列。所持金と 閉じるは 上の 1行。css の .fm-head.many）
    const head = this.headParty.parentElement;
    head?.classList.toggle('many', rows.length >= 4);
    head?.style.setProperty('--n', String(Math.min(6, Math.max(1, rows.length))));
    for (const m of rows) {
      this.headParty.append(el('div', { class: `fm-mem ${m.hp <= 0 ? 'dead' : ''}` },
        el('div', { class: `n ${m.hpCls}`, text: m.name }),
        el('div', { class: `v ${m.hpCls}` }, el('span', { class: 'k', text: 'H' }), `${Math.max(0, m.hp)}`),
        // HP・MP の バー（第121回 R12: いつも 両方 出す。メニューの 間は 上の HUD〈HP・MP の バー〉が かくれる ため）
        el('div', { class: `hpb ${m.hpCls}` }, el('i', { style: { width: barPct(m.hp, m.maxHp) } })),
        el('div', { class: 'v' }, el('span', { class: 'k', text: 'M' }), `${m.mp}`),
        el('div', { class: 'mpb' }, el('i', { style: { width: barPct(m.mp, m.maxMp) } })),
        el('div', { class: 'v lv' }, el('span', { class: 'k', text: 'Lv' }), `${m.level}`),
        // 第35回: 短い 職業名（モンスターは なし。スマホの たてでは せまいので 出さない。ui/r35-css.js）
        m.jb ? el('div', { class: 'jb', text: m.jb }) : null));
    }
    this.headGold.innerHTML = '';
    this.headGold.append(el('span', { class: 'k', text: '所持金' }), el('span', { class: 'g', text: `${c.gold.toLocaleString('ja-JP')} G` }));
  }

  close() {
    this.sub?.blur();
    this.menu?.blur();
    this.root?.remove();
    this.backdrop?.remove();
    this.root = null;
    this.backdrop = null;
    this.game.menuOpen = false;
    document.body.classList.remove('menu-open');
  }

  // ✕ボタン・そとを タップ（えらんでいる とちゅうの ウィンドウが あれば そちらが さき）
  closeByUser() {
    if (this.popupOpen) return;
    this.game.audio.sfx('cancel');
    this.close();
  }

  refresh() {
    if (!this.root) return;
    this.updateHead();
    // みぎの 見本を かきなおすのは、ひだりの メニューを えらんでいる ときだけ
    // （装備・強さ・仲間の 中の 画面や、えらぶ まどが 出ている ときに、自分の 見本に かわって しまわないように）
    if (this.current && this.menu?.active) this.preview(this.current);
  }

  // ───── 画面の つみかさね（もどる で 一つ前の 画面へ。カーソルと スクロールも もとどおり） ─────
  // make: 画面を つくる 関数（えらべる 画面を かえす）。this.view が 今の 画面、this.trail が 前の 画面たち
  showView(make, start = -1, top = 0) {
    this.sub?.blur();
    this.sub = null;
    this.view = make;
    this.startIdx = start;
    const node = make();
    this.startIdx = -1;
    this.focusSub(node);
    if (this.root) this.main.scrollTop = top;
  }

  // ひだりの メニューから 入る（前の 画面は わすれる）
  openView(make) {
    this.trail = [];
    this.showView(make);
  }

  // 今の 画面の 上に つぎの 画面を のせる（もどる で 今の 画面に もどれる）
  pushView(make) {
    if (this.view) this.trail.push({ make: this.view, idx: this.sub ? this.sub.idx : -1, top: this.main.scrollTop });
    this.showView(make);
  }

  // 今の 画面を つくりなおす（装備を かえた あと など。カーソルの 場所は そのまま）
  redraw() {
    if (!this.root) return;
    if (!this.view) {
      if (this.menu.active) this.preview(this.current);
      return;
    }
    this.showView(this.view, this.sub ? this.sub.idx : -1, this.main.scrollTop);
  }

  back() {
    this.sub?.blur();
    this.sub = null;
    if (!this.root) return; // もう とじている（おくれて よばれた とき）
    // 一つ前の 画面が あれば そこへ（えらんでいた 人・スクロールも もとどおり）
    const prev = this.trail?.pop();
    if (prev) return this.showView(prev.make, prev.idx, prev.top);
    this.view = null;
    this.setSubOpen(false);
    this.menu.focus();
    this.preview(this.current);
    this.main.scrollTop = 0;
  }

  preview(v) {
    this.current = v;
    this.main.innerHTML = '';
    const g = this.game;
    // 道具・呪文・技の 中みは、えらんだ ときに はじめて 出す（カーソルを あわせた だけでは せつめいだけ）
    switch (v) {
      case 'items': this.main.append(el('div', { class: 'muted', text: '持っている道具を見る。\n使う・装備する・捨てる。宝の地図もここから見る。' })); break;
      case 'talk': this.main.append(el('div', { class: 'muted', text: '仲間と話す。次にどこへ行けばいいか、仲間がヒントをくれる。' })); break;
      case 'fullheal': this.main.append(el('div', { class: 'muted', text: 'みんなのHPを満タンにする。\n「呪文で」…回復の呪文を、MPのむだが少ない順に使う。\n「道具で」…薬草などを、むだが少ない順に使う。' })); break;
      case 'skills': this.main.append(el('div', { class: 'muted', text: '覚えた呪文・技を見る。\n回復やルーラなど、ここで使える技は「今使える」からすぐ使える。お気に入りの並びも決められる。' })); break;
      case 'equip': this.main.append(this.equipView(false)); break;
      case 'status': this.main.append(this.statusView()); break;
      case 'party': this.main.append(this.partyView(false)); break;
      case 'tactics': this.main.append(this.tacticsView(false)); break;
      case 'vehicle': this.main.append(vehicleMenuView(this, false)); break;
      case 'zukan': this.main.append(this.zukanView(false)); break;
      case 'phantom': this.main.append(phantomBookView(this, false)); break;
      case 'map': this.main.append(el('div', { class: 'muted', text: '探検した場所の地図を見る。（Mキーでも開ける）' }), markLegend(difficultyOf(this.game.me), { fam: true, col: true })); break;
      case 'quest':
        this.main.append(this.questView());
        // 第50回 N4: 困っている人を 見たら ● を けす
        for (const it of this.menu?.items || []) if (it.value === 'quest') it.cls = '';
        for (const n of this.menu?.root.querySelectorAll('.item.has-new') || []) if (n.textContent.includes('クエスト')) n.classList.remove('has-new');
        break;
      case 'settings': this.main.append(this.settingsView(false)); break;
      case 'shiori': this.main.append(shioriPreview(this)); break;
      case 'mission': this.main.append(missionsPreview(this)); break;
      case 'news': this.main.append(newsView(this, false)); break;
      case 'fboard': this.main.append(familyBoardView(this, false)); break;
      case 'quit': {
        const where = g.net.mode !== 'offline' ? '家族サーバー' : g.net.local?.cloud?.state === 'on' ? 'claude.ai' : 'このブラウザ';
        this.main.append(el('div', { class: 'muted', text: `セーブしてタイトルにもどる。（${where}にセーブされます）` }));
        break;
      }
      default:
    }
  }

  // じぶんの なかま（酒場の なかま・モンスター。馬車の 仲間も）
  myMates() {
    const g = this.game;
    return [...(g.party?.supports || []), ...(g.party?.wagon || [])].filter((x) => x.owner === g.me.id && x.kind !== 'family');
  }

  // いっしょに 戦う 人（自分・家族・パーティーの 仲間。馬車の 仲間は 入れない）と、見ている 人 c。
  // 合体技の 一覧で、パーティーに 関係する 技だけ 出す ため（stats.js の partyJobSet。ひらめきは 第32回から 今の 職業だけ＝hiraOfJob）
  // もどりち: { jobs: パーティーの 職業, skills: 覚えている 技（自分と 自分の 仲間の ぶん。家族の キャラの 技は とどかない） }
  partyFocus(c) {
    const g = this.game;
    const chars = [g.me, c];
    for (const m of g.party?.members || []) if (m.charId !== g.me.id) chars.push({ job: m.job, mjobs: m.mjobs });
    for (const x of g.party?.supports || []) chars.push(x.owner === g.me.id && x.kind !== 'family' ? this.charOf(x.key) || x : x);
    const skills = new Set();
    for (const ch of chars) {
      if (!ch || ch.kind === 'family' || (!ch.jobs && !ch.species)) continue;
      try {
        for (const id of learnedAbilities(ch)) skills.add(id);
      } catch { /* 形の ちがう データは とばす */ }
    }
    return { jobs: partyJobSet(chars), skills };
  }

  // 第118回 R2（M6）: 合体技を いっしょに 出せる 人を さがす ための 今の パーティー（人・仲間・ゲスト）。
  //   me … 見ている キャラ（c）／mates … ほかの 人（{ id, name, job, mon }。shared/data/dual.js の dualMateNames）
  dualTeam(c) {
    const g = this.game;
    const p = g.party;
    const all = [{ id: `c:${g.me.id}`, name: g.me.name, job: g.me.job, mon: !!g.me.species }];
    for (const m of p?.members || []) if (m.charId !== g.me.id) all.push({ id: `c:${m.charId}`, name: m.name, job: m.job });
    for (const x of p?.supports || []) all.push({ id: `s:${x.owner}:${x.key}`, name: x.name, job: x.job, mon: !!x.species });
    for (const x of p?.guests || []) all.push({ id: `g:${x.id}`, name: x.name, job: x.job });
    const myId = c === g.me || !c?.key ? `c:${g.me.id}` : `s:${g.me.id}:${c.key}`;
    const me = all.find((x) => x.id === myId) || { id: myId, name: c?.name, job: c?.job, mon: !!c?.species };
    return { me, mates: all.filter((x) => x.id !== myId) };
  }

  // key の キャラ（じぶん か なかま）を メニューで つかえる かたちに
  charOf(who) {
    const g = this.game;
    if (!who || who === 'self') return g.me;
    const x = [...(g.party?.supports || []), ...(g.party?.wagon || [])].find((m) => m.key === who && m.owner === g.me.id);
    if (!x) return null;
    return {
      key: x.key, name: x.name, level: x.level, exp: x.exp || 0, job: x.job, jobs: x.jobs || {}, equip: x.equip || {}, seeds: x.seeds || {},
      species: x.species || undefined, color: x.color || undefined, hp: x.hp, mp: x.mp, look: x.look, lookEquip: x.lookEquip, tactics: x.tactics, status: {}, companion: true,
      plus: x.plus || 0, bonus: x.bonus || undefined, inherit: x.inherit || undefined,
      hirameki: x.hirameki || [], skillUse: x.skillUse || {}, favorites: x.favorites || [],
      autoOff: x.autoOff || [],
      // 第71回: 命令の 一覧に 出さない 技（サーバーが cmdOff か、まだ うつして いない 人は autoOff を おくる。party.js の supportInfo）
      cmdOff: x.cmdOff || [],
    };
  }

  // だれの？（なかまが いる ときだけ）
  whoView(next) {
    const g = this.game;
    const box = el('div');
    const mates = this.myMates();
    const title = { skills: 'だれの呪文・技？', equip: 'だれの装備？', status: 'だれの強さ？' }[next] || 'だれ？';
    const items = [{ label: `${g.me.name}（自分）`, value: 'self', face: faceURL({ look: g.me.look, job: g.me.job, eq: shownEquip(g.me) }) },
      ...mates.map((m) => ({ label: `${m.name}（${m.species ? MONSTERS[m.species]?.name : jobLabel(m.job, m)} Lv${m.level}${m.wagon ? '・馬車' : ''}）`, value: m.key, face: faceURL({ look: m.look, job: m.job, eq: shownEquip(m), mon: colorMon(m.species, m.color) }) }))];
    // 強さは「全員」を 一覧で くらべられる
    if (next === 'status') items.unshift({ label: '全員（一覧で比べる）', value: '__all' });
    // 装備は「みんなさいきょう装備」も ここ（だれかを えらぶ ときと おなじ 場所）
    if (next === 'equip' && mates.length) items.push({ label: 'みんなさいきょう装備', value: '__bestAll', cls: 'best-all' });
    const m = this.mkSub({
      items,
      // つぎの 画面は 上に のせる（もどる で この リストの おなじ 人に もどる）
      onSelect: async (it) => {
        if (it.value === '__bestAll') {
          // いきなり 変えずに「何が 何に 変わるか」を 見せてから えらぶ
          this.sub.blur();
          const done = await this.bestEquipAsk('all');
          setTimeout(() => this.redraw(), done ? 250 : 0);
          return;
        }
        this.pushView(() => (it.value === '__all' ? this.allStatusView(true)
          : next === 'skills' ? this.skillsView(true, it.value) : next === 'equip' ? this.equipView(true, it.value) : this.statusView(it.value, true)));
      },
    });
    box.append(el('div', { class: 'small gold', text: title }), m.root);
    if (next === 'equip' && mates.length) box.append(el('div', { class: 'detail', text: '「みんなさいきょう装備」…自分と仲間みんな（馬車の仲間も）を、並びの順にさいきょう装備にする。1つしかない物は、戦う仲間が先（何が何に変わるかを見てから決められる）' }));
    return box;
  }

  // パーティーに 自分 いがいの 人（家族・なかま・ゲスト）が いるか
  hasOthers() {
    const p = this.game.party;
    return !!p && ((p.members || []).length > 1 || (p.supports || []).length > 0 || (p.guests || []).length > 0);
  }

  select(v) {
    const g = this.game;
    this.trail = [];
    this.view = null;
    if (['skills', 'equip'].includes(v) && this.myMates().length) return this.openView(() => this.whoView(v));
    if (v === 'status' && (this.myMates().length || this.hasOthers())) return this.openView(() => this.whoView(v));
    // 第135回 F4班: ひとりの 時も、仲間が いる 時と 同じ 大きさで 開く（前は 下の 小さい 見本の まま で、3行半しか 見えなかった）
    if (v === 'status') return this.openView(() => this.statusView('self', true));
    switch (v) {
      case 'items': return this.focusSub(this.itemsList(true));
      case 'skills': return this.focusSub(this.skillsView(true));
      case 'equip': return this.openView(() => this.equipView(true));
      case 'party': return this.openView(() => this.partyView(true));
      case 'tactics': return this.openView(() => this.tacticsView(true));
      case 'vehicle': return this.openView(() => vehicleMenuView(this, true));
      case 'zukan': return this.focusSub(this.zukanView(true));
      case 'phantom': return this.openView(() => phantomBookView(this, true));
      case 'settings': return this.focusSub(this.settingsView(true));
      case 'news':
        // 読んだら メニューの ● を けす
        for (const it of this.menu.items) if (it.value === 'news') it.cls = '';
        this.menu.root.querySelector('.item.has-new')?.classList.remove('has-new');
        return this.focusSub(newsView(this, true));
      case 'fboard': return this.focusSub(familyBoardView(this, true));
      case 'shiori':
        this.menu.blur();
        return openShiori(this).then(() => { if (this.root) this.menu.focus(); });
      case 'mission':
        this.menu.blur();
        return openMissions(this).then(() => { if (this.root) this.menu.focus(); });
      case 'talk':
        this.close();
        return partyTalk(g);
      case 'fullheal':
        this.menu.blur();
        return this.pick('どうやって満タンにする？', [{ label: '呪文で', value: 'spell' }, { label: '道具で', value: 'item' }, { label: 'やめる', value: null }]).then((mode) => {
          if (mode) g.net.send({ t: 'menu', action: 'fullHeal', mode });
          if (this.root) this.menu.focus();
        });
      case 'map':
        this.close();
        return openWorldMap(g);
      // 第50回 N4: 困っている人を 1人ずつ（地図に しるし）。いない ときは 右の 見本の まま
      case 'quest':
        if (availableSubQuests(g.me).length) this.openView(() => this.withQuestNow(qvView(this, () => this.pushView(() => askView(this) || el('div', { class: 'muted', text: '今は、だれも困っていないみたい。' }))) || askView(this) || el('div', { class: 'muted', text: '今は、だれも困っていないみたい。' })));
        // より道 2.0: 受けている クエストを やめる（ui/quests-v2.js。困っている人が いる 時は その 下から 見られる）
        else if (qvHasList(g.me)) this.openView(() => this.withQuestNow(qvView(this) || el('div', { class: 'muted', text: '今は、寄り道のクエストはない。' })));
        // 第135回 F4班: 寄り道が まだ ない 時も、目標や たのまれごとを 大きい まどで 読める
        else this.openView(() => this.readOnly(this.questView()));
        return undefined;
      case 'quit':
        this.menu.blur();
        return confirmBox(g.input, 'セーブしてタイトルにもどりますか？', 'はい', 'いいえ', this.sfx).then((ok) => {
          if (ok) {
            this.close();
            g.quitToTitle();
          } else this.menu.focus();
        });
      default:
    }
  }

  focusSub(node) {
    if (!this.root) { this.sub?.blur(); return; }
    this.main.innerHTML = '';
    this.main.append(node);
    if (this.sub) {
      this.menu.blur();
      this.setSubOpen(true);
      this.sub.focus();
    }
  }

  mkSub(opts) {
    // 画面を つくりなおす ときは まえの カーソルの 場所から（showView の start）
    const start = this.startIdx ?? -1;
    this.startIdx = -1;
    // 第96回: メニューの 中の 画面は 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定）。
    //   「もどる」だけの 画面（強さ など）は list: false
    this.sub = new ListMenu(this.game.input, { sound: this.sfx, onCancel: () => this.back(), start, list: true, ...opts });
    return this.sub;
  }

  // ───── どうぐ ─────
  // focus: { id, idx } … カーソルを おく 道具（使った・装備した 道具。なくなった ときは もとの 場所 idx に いちばん 近い 道具）
  itemsList(active, focus = null) {
    const g = this.game;
    const c = g.me;
    // 第27回: 一覧は まどの 中で スクロール、せつめいは その 下に いつも 見える（css の .items-view）
    // 第96回: inv-view … せつめいの らんは 高さを きめて 中だけ スクロール（一覧を 広く。css）
    const box = el('div', { class: 'items-view' });
    box.classList.add('inv-view');
    const detail = el('div', { class: 'detail item-detail' });
    const mode = itemSortPref();
    const counts = new Map(c.items.map((e) => [e.id, e.n]));
    // 素材（ふしぎなかじで 使う）には しるし
    const items = sortItemIds(byGot(c, c.items.map((e) => e.id), mode === 'got' && gotOldPref()), mode).map((id) => ({ label: ITEMS[id].name, html: ITEMS[id].type === 'mat' ? `${esc(ITEMS[id].name)}<span class="tag mat">素材</span>` : rareNameHtml(id), right: `×${counts.get(id)}`, value: id }));
    // 第117回 G1班: れん金がまの 行は なくした（かまは 大事な物の 思い出として のこる）
    // 第50回 N3: すぐ使う ボタンの 大事な物には「ボタン」の しるし
    const qk = quickItemOf(c);
    for (const k of mode === 'got' && !gotOldPref() ? [...c.keyItems].reverse() : c.keyItems) items.push({ html: `${ITEMS[k].name}<span class="tag gold">大事</span>${k === qk ? '<span class="tag quick">ボタン</span>' : ''}`, value: k, key: true });
    items.push(...treasureRows(c)); // 宝の地図
    items.push(...eggRows(c)); // 第117回: 魔物の 卵
    const medal = medalItemRow(c);
    if (medal) items.push(medal);
    if (!items.length) {
      box.append(el('div', { class: 'muted', text: '何も持っていない。' }));
      if (active) setTimeout(() => this.back(), 600);
      return box;
    }
    if (!active) {
      box.append(el('div', { class: 'small', text: items.map((i) => i.label || ITEMS[i.value].name).join('、') }));
      return box;
    }
    // 第35回: 道具の 分類の タブ（消もう品・装備品・大事な物・素材・宝の地図。空の タブは 出さない）。
    // スマホは タブを タップ、十字キー・キーボードは 左右（ListMenu の onSide）
    // 第106回: 装備品の うしろに 場所の タブ（武器・よろい・たて・頭・アクセ。itemSlotTabs）。L・R・左右の キー・タップで じゅんに 回る
    const kinds0 = ITEM_TABS.map(([k, label]) => ({ k, label, list: items.filter((x) => itemTabOf(x) === k) })).filter((t) => t.list.length);
    const slotTabs = itemSlotTabs(items);
    const kinds = kinds0.flatMap((t) => (t.k === 'equip' ? [t, ...slotTabs] : [t]));
    const fRow = focus && items.find((x) => x.value === focus.id);
    const want = fRow ? itemTabOf(fRow) : this.itemTab;
    // 場所の タブで 使った・装備した 時は その 場所の タブの まま
    const keepSlot = fRow && this.itemTab === `eq:${ITEMS[fRow.value]?.type}` ? this.itemTab : null;
    const cur = kinds.find((t) => t.k === (keepSlot || want)) || kinds.find((t) => t.k === this.itemTab) || kinds[0];
    this.itemTab = cur.k;
    const goTab = (k) => {
      this.itemTab = k;
      this.sfx('cursor');
      this.focusSub(this.itemsList(true));
    };
    const kindTabs = kinds.length > 1 ? el('div', { class: 'item-tabs', role: 'tablist' }, ...kinds.map((t) => el('button', {
      class: `btn ${t.k === cur.k ? 'sel' : ''}${t.slot ? ' slot' : ''}`,
      title: t.slot ? `装備品の${t.label}` : null,
      role: 'tab',
      text: t.label,
      onclick: (e) => { e.stopPropagation(); goTab(t.k); },
    }))) : null;
    items.splice(0, items.length, ...cur.list);
    // ならべかえ（あいうえお順・種類順・手に入れた順）
    const tabs = el('div', { class: 'tabs sort-tabs' }, el('span', { class: 'small muted', text: g.input.touch && !g.input.pad?.on ? '並べ替え' : '並べ替え（Y）' }),
      ...Object.entries(ITEM_SORTS).map(([k, label]) => el('button', {
        class: `btn ${k === mode ? 'on' : ''}`,
        text: k === 'got' && k === mode ? gotLabel(label) : label,
        onclick: () => {
          // 第144回: 入手順を もう一度 選ぶと 逆
          if (k === 'got' && k === mode) setGotOldPref(!gotOldPref());
          setItemSortPref(k);
          this.sfx('cursor');
          this.focusSub(this.itemsList(true));
        },
      })));
    // じぶんの モンスターの なかま（装備できる 子の 名前を せつめいに 出す）
    const mons = this.myMates().filter((x) => x.species).map((x) => ({ name: x.name, species: x.species }));
    let start = -1;
    if (focus) {
      start = items.findIndex((x) => x.value === focus.id);
      if (start < 0) start = Math.min(Math.max(0, focus.idx || 0), items.length - 1);
    }
    // せつめいは 戦いの 道具と おなじ 文（だれに・効果・せつめい）＋ 使える所（ui/skillinfo.js の menuItemText）。
    // スマホは 戦いと おなじ「タップで せつめい → もう一度で 使う・装備する など」（ListMenu の tapConfirm）
    const touch = !!g.input.touch;
    const m = this.mkSub({
      items,
      start,
      tapConfirm: touch,
      onMove: (it) => {
        // 第96回: 装備品は いちばん 上に 強さと 効果（info.js の gearDetailHtml）。せつめいの らんは 高さが きまって いて、中だけ スクロール
        const gear = it && !it.tmap && !it.egg && !it.key && GEAR_TYPES.has(ITEMS[it.value]?.type);
        // キー・コントローラーの 人には、せつめいを 動かす キー（タッチは 指で なぞる）
        // 第106回: コントローラーは 右スティックの 上下（L・R は タブ）。キーボードは 今までどおり Q・E
        const keyNote = g.input.pad?.on ? '右スティックの上下で、この文を動かせる' : !touch ? 'Q・Eキーで、この文を上下に動かせる' : '';
        if (gear) {
          const team = compareTeam(g, it.value).map((r) => ({ name: r.name, can: r.can }));
          detail.innerHTML = gearDetailHtml(it.value, { char: c, mons, who: c, can: team.length > 1 ? team : null, tail: [touch ? '▶もう一度タップで「装備する」など' : '', keyNote].filter(Boolean).join('\n') });
        } else detail.textContent = it ? [it.tmap ? treasureDetail(g, it.tmap) : it.egg ? eggDetail(g, it.egg) : menuItemText(it.value, { touch: touch && !it.key, mons }), keyNote].filter(Boolean).join('\n') : '';
        detail.scrollTop = 0;
        moreMark(detail);
        // せつめいの 高さが かわると 一覧の まどが せまく なる。えらんだ 行が かくれないように
        requestAnimationFrame(() => { if (m.root.isConnected) m.scrollToSel(); });
      },
      // 第96回: L・R（キーボードの Q・E／PageUp・PageDown、コントローラーの L・R）で せつめいを スクロール
      // 第106回: コントローラーの L・R は タブ（onTab）。せつめいは 右スティックの 上下（preview）。キーボードの Q・E は 今までどおり
      onLR: (d) => { if (scrollStep(detail, true, d)) moreMark(detail); },
      preview: detail,
      onSelect: (it) => this.itemAction(it),
      onSide: kinds.length > 1 ? (d) => goTab(kinds[(kinds.indexOf(cur) + d + kinds.length) % kinds.length].k) : null,
      onTab: kinds.length > 1 ? (d) => goTab(kinds[(kinds.indexOf(cur) + d + kinds.length) % kinds.length].k) : null,
      // 第35回: Y で ならべかえ（コントローラー・キーボード。タップは 上の ボタン）
      onY: () => {
        const keys = Object.keys(ITEM_SORTS);
        // 入手順は 新しい 物が 上 → 古い 物が 上 → つぎの ならび
        const flip = mode === 'got' && !gotOldPref();
        setGotOldPref(flip);
        if (!flip) setItemSortPref(keys[(keys.indexOf(mode) + 1) % keys.length]);
        this.sfx('cursor');
        this.focusSub(this.itemsList(true));
      },
    });
    // 第106回: コントローラーの 時だけ 操作の ヒント
    const padHint = g.input.pad?.on ? el('div', { class: 'tab-hint pad-hint', text: `コントローラー：${kinds.length > 1 ? 'L・Rでタブ・' : ''}左右で1画面・右スティックでせつめい` }) : null;
    box.append(...(kindTabs ? [kindTabs] : []), tabs, ...(padHint ? [padHint] : []), m.root, detail);
    // えらんでいる タブが 見える ように（2行に なった 時・よこに ながい 時）
    if (kindTabs) requestAnimationFrame(() => kindTabs.querySelector('.btn.sel')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }));
    return box;
  }

  async itemAction(entry) {
    const g = this.game;
    if (entry.tmap) return openTreasureMap(this, entry.tmap);
    if (entry.egg) return openEgg(this, entry.egg);
    const it = ITEMS[entry.value];
    // おわったら 道具の 一覧へ。カーソルは この 道具（なくなった ときは いちばん 近い 道具）
    const focus = { id: entry.value, idx: this.sub ? this.sub.idx : 0 };
    const backToList = (ms = 150) => setTimeout(() => { if (this.root) this.focusSub(this.itemsList(true, focus)); }, ms);
    // 風の笛（大鳥フウラを 呼ぶ。sky.js）
    if (it.flute) {
      this.sub.blur();
      const act = await this.pick(`${it.name}をどうする？`, [{ label: '吹く', value: 'use' }, { label: 'やめる', value: null }]);
      if (act === 'use') {
        this.close();
        g.sky.call();
        return;
      }
      backToList();
      return;
    }
    // 第6章: 時の砂時計（時代を 切りかえる。world/time-glass.js。使えない ときは サーバーの 知らせ）
    // 第6章 Step 3・4: ミナモの 星読み（menuUse: 'starSight'。world/star-sight.js）も おなじ 形
    if (it.hourglass || it.menuUse) {
      this.sub.blur();
      // 第50回 N3: すぐ使う ボタン（HUD・コントローラー・T キー）に する・はずす
      const onBtn = quickUseOf(entry.value) && quickItemOf(g.me) === entry.value;
      const acts = [{ label: '使う', value: 'use' }];
      if (quickUseOf(entry.value)) acts.push(onBtn ? { label: 'すぐ使うボタンからはずす', value: 'qoff' } : { label: 'すぐ使うボタンにする', value: 'qon' });
      acts.push({ label: 'やめる', value: null });
      const act = await this.pick(`${it.name}をどうする？`, acts);
      if (act === 'use') {
        this.close();
        g.net.send({ t: 'menu', action: it.menuUse || 'timeGlass' });
        return;
      }
      if (act === 'qon' || act === 'qoff') {
        await this.menuCall({ t: 'menu', action: 'quickSet', id: act === 'qon' ? entry.value : '' });
      }
      backToList();
      return;
    }
    if (entry.key || it.type === 'key') return;
    const acts = [];
    if (it.type === 'use' && it.field) acts.push({ label: '使う', value: 'use' });
    const team = ['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type) ? compareTeam(g, entry.value) : null;
    if (team) acts.push({ label: '装備する', value: 'equip', disabled: !team.some((r) => r.can && !r.same) });
    // 第50回 N6: 家族にあげる（家族サーバーで、ほかの キャラが いる 時だけ。ui/gift.js）
    if (canGift(g, entry.value)) acts.push({ label: '家族にあげる', value: 'gift' });
    acts.push({ label: '捨てる', value: 'drop' }, { label: 'やめる', value: 'cancel' });
    this.sub.blur();
    const act = await this.pick(`${it.name}をどうする？`, acts);
    if (act === 'use') {
      if (it.effect.type === 'warp' && MAPS[g.field?.mapId]?.noEscape) {
        // 王家のピラミッドの 中: 帰り道の羽は 使えない（行き先を えらばずに サーバーへ。わけを 出す）
        await this.menuCall({ t: 'menu', action: 'useItem', id: entry.value });
      } else if (it.effect.type === 'warp') {
        const place = await this.pick('どこへ飛ぶ？', [...this.warpChoices(), { label: 'やめる', value: null }], { list: true });
        if (place) {
          g.net.send({ t: 'menu', action: 'useItem', id: entry.value, place });
          this.close();
          return;
        }
      } else if (it.effect.type === 'exit') {
        // みちびきの糸: もどれたら メニューを とじて 外を 見せる（リレミトと おなじ）。
        // 第79回: ひみつのダンジョン（noEscape でも 入口へ もどれる）も サーバーの 返事で きめる。
        // もどれない 所（ピラミッド・町・フィールド など）は わけを 出して メニューは 開いた まま
        const r = await this.menuCall({ t: 'menu', action: 'useItem', id: entry.value });
        if (r?.ok) return this.close();
      } else if (it.target === 'self') {
        // 聖水・すず など（だれも えらばない）: 使った あとも 一覧の この 道具に カーソル
        await this.menuCall({ t: 'menu', action: 'useItem', id: entry.value, ref: 'self' });
      } else {
        // 薬草・魔法の聖水 など: 残っている あいだは、おなじ 道具の「だれに使う？」に もどる
        return this.useOnTargets(entry.value, focus);
      }
    } else if (act === 'equip') {
      // ドラクエと おなじ:「だれが 装備する？」（みんなの 強さが どう かわるか いっしょに 出す）。装備できない 人は 出さない
      const who = team.length === 1 ? 'self'
        : await this.pick(`だれが${it.name}を装備する？`, [...whoItems(team.filter((r) => r.can)), { label: 'やめる', value: null }], { wide: true });
      if (who) await this.menuCall({ t: 'menu', action: 'equip', id: entry.value, who });
    } else if (act === 'gift') {
      await giftFlow(this, entry.value);
    } else if (act === 'drop') {
      if (await confirmBox(g.input, `${it.name}を捨てますか？`, '捨てる', 'やめる', this.sfx)) await this.menuCall({ t: 'menu', action: 'discard', id: entry.value, n: 1 });
    }
    backToList();
  }

  // 道具を だれかに 使う（薬草・魔法の聖水・種 など）。使った あとも、その 道具が 残っている あいだは
  // おなじ 道具の「だれに使う？」に もどる（新しい HP・MPで。カーソルは 前に 使った 人。まどの 上に 使った けっか）。
  // B・やめる で 道具の 一覧の この 道具へ。なくなった・使える 人が いなく なった ときは 一覧の いちばん 近い 道具へ
  async useOnTargets(id, focus) {
    const g = this.game;
    const it = ITEMS[id];
    const dead = it.target === 'deadAlly';
    const goOn = () => !!this.root && itemCount(g.me, id) > 0 && this.partyRefs(dead).some((r) => !r.disabled);
    let last;
    let note = null;
    for (;;) {
      const ref = await this.pickTarget(`${it.name}をだれに使う？（残り${itemCount(g.me, id)}こ）`, dead, { start: last, note });
      if (!ref || !this.root) break;
      last = ref;
      // 返事を まつ（その 前に 自分と パーティーの 新しい ようすが とどく）。つづける ときは けっかを つぎの まどに 出す
      const res = await this.menuCall({ t: 'menu', action: 'useItem', id, ref }, goOn);
      if (!res || !goOn()) break;
      note = { text: res.text, cls: res.ok ? 'ok' : 'ng' };
      // うしろに 見えている 道具の 一覧も 新しい 数に（えらぶ のは まだ「だれに使う？」の まど）
      this.main.innerHTML = '';
      this.main.append(this.itemsList(true, focus));
    }
    if (this.root) this.focusSub(this.itemsList(true, focus));
  }

  // メニューの 操作を サーバーに おくって 返事（menuRes）を まつ。返事より 先に 自分と パーティーの 新しい ようすが とどく
  // （world/services.js の menuAction）。keep(返事) が true なら 知らせ（トースト）は 出さない（メニューの まどに 出す）。
  // 返事が こない（通信が きれた など）ときは null。
  // まつ あいだは すきとおった まくで 画面の タップを うけとめ、キーも すてる（うしろの 一覧を 2回 えらばない。十字キーの パッドも 出した まま）
  menuCall(msg, keep = null) {
    const g = this.game;
    const cover = el('div', { class: 'modal-back', style: { zIndex: 6, background: 'transparent' } });
    const hold = { onNav: () => {}, pad: true };
    document.getElementById('ui').append(cover);
    g.input.push(hold);
    return new Promise((resolve) => {
      const finish = (m) => {
        clearTimeout(timer);
        cover.remove();
        g.input.pop(hold);
        resolve(m);
      };
      const w = (m) => {
        finish(m);
        return !!keep?.(m);
      };
      const timer = setTimeout(() => {
        if (g.menuWaiter === w) g.menuWaiter = null;
        finish(null);
      }, 6000);
      g.menuWaiter = w;
      g.net.send(msg);
    });
  }

  // 帰り道の羽・ルーラの 行き先（行った ことの ある 町・村・港）
  // パーティーの ときは リーダーが 行った ことの ある 場所（リーダーと おなじ。サーバーの world/travel.js warpOwner）
  warpChoices() {
    const g = this.game;
    const helper = g.worldVisited && g.party && g.party.leader !== g.sid;
    const been = helper ? g.worldVisited : new Set(Object.keys(g.me.visited || {}).filter((k) => g.me.visited[k]));
    // 第67回: 千年前に いる 時は 千年前の 町だけ（data/past-places.js）
    const past = !!MAPS[g.field?.mapId]?.past;
    const towns = past
      ? Object.entries(PAST_PLACES).filter(([id]) => (helper ? been.has(id) : pastVisited(g.me, id))).map(([id, p]) => ({ label: p.name, value: id }))
      : Object.entries(ruraPlaceTable()).filter(([id]) => ruraShown(id, been, g.me.flags)).map(([id, p]) => ({ label: p.name, value: id })); // 第108回: data/rura-places.js
    // 第59回: 最後にいのった場所（ダンジョンの 泉・教会。手伝っている ときは リーダーの いのりの場所。使えるかは サーバーが きめる）
    const pray = helper || (g.me.spawn && MAPS[g.me.spawn.map] && !/^(tm_|sd_)/.test(g.me.spawn.map));
    return pray ? [{ label: '最後に祈った場所', value: 'pray' }, ...towns] : towns;
  }

  // 不具合の 記録（この 端末の さいきんの もの）。コピーして 家族に 送れる
  errLogPopup() {
    const g = this.game;
    return new Promise((resolve) => {
      const text = errLogText();
      const back = el('div', { class: 'modal-back', style: { zIndex: 4 }, onclick: () => done() });
      const ta = el('textarea', { class: 'errlog-text', readonly: true });
      ta.value = text || '記録はありません（不具合は起きていません）';
      const box = el('div', { class: 'win panel center-panel', style: { width: 'min(94vw, 560px)', zIndex: 5, background: 'var(--win-solid)' } },
        el('div', { class: 'small gold', text: '不具合の記録（動けなくなった時などに、家族に送ってください）' }), ta);
      const copy = () => {
        const ok = () => toast('コピーしました。LINEなどにはりつけて送れます');
        const manual = () => {
          ta.focus({ preventScroll: true });
          ta.select();
          let r = false;
          try { r = document.execCommand('copy'); } catch { /* */ }
          toast(r ? 'コピーしました。LINEなどにはりつけて送れます' : '文字を長おしして、コピーしてください');
        };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ta.value).then(ok, manual);
        else manual();
      };
      const m = new ListMenu(g.input, {
        items: [{ label: 'コピーする', value: 'copy', disabled: !text }, { label: '記録を消す', value: 'clear', disabled: !text }, { label: '閉じる', value: null }],
        sound: this.sfx,
        back: null,
        onSelect: (it) => {
          if (it.value === 'copy') return copy();
          if (it.value === 'clear') {
            clearErrLog();
            toast('記録を消しました');
          }
          done();
        },
        onCancel: () => done(),
      });
      box.append(m.root);
      document.getElementById('ui').append(back, box);
      this.popupOpen = true;
      m.focus();
      const done = () => {
        m.blur();
        back.remove();
        box.remove();
        this.popupOpen = false;
        resolve();
      };
    });
  }

  // body: リストの 上に 出す 中み（さいきょう装備の 見こみ など）。その ときは えらびしを 横に ならべ、上下で 中みを スクロール
  // note: 題の すぐ 下の ひとこと（{ text, cls }。道具を 使った けっか〈ok・ng〉・設定の せつめい〈info〉）
  // start: はじめに カーソルを おく えらびしの value（えらべない ときは ふつうどおり 上から）
  // head: (m) => 題と リストの 間に 出す もの（装備の ならべかえ など。m … えらぶ リスト）。onSide: (d, m) … 左右（-1・1）
  // onMove: (it) … カーソルを うごかした とき（見た目装備の 見本を かえる など）
  // foot: リストの 下に 出す もの（装備の くらべる まど など）
  // big … 第76回: 画面を 大きく 使う まど（はばと 高さは CSS の .big-pick。装備を えらぶ まど）
  // tapConfirm … タップで ほかの 行を えらぶと カーソルと せつめい だけ うごく（もう一度 おすと 決まる。dom.js の ListMenu）
  // list … 第96回 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js の ListMenu）。はい・いいえ・どうする？ などは なし（1回で 決定）
  // 第106回: onTab（L・R）・onWide（L2・R2）・preview（右スティック）・sideKeys（左右に 意味が ある）は ListMenu へ（dom.js）
  pick(title, items, { wide = false, big = false, tapConfirm = false, list = false, cls = '', body = null, note = null, start, head = null, onSide = null, onMove = null, foot = null, onTab = null, onWide = null, preview = null, sideKeys = false } = {}) {
    const g = this.game;
    return new Promise((resolve) => {
      const hasCancel = items.some((i) => i.value === null || i.value === 'cancel');
      const back = el('div', { class: 'modal-back', style: { zIndex: 4 }, onclick: () => { this.sfx('cancel'); done(null); } });
      const size = big ? {} : { width: wide ? 'min(94vw, 560px)' : 'min(86vw, 380px)' };
      const box = el('div', { class: `win panel center-panel ${big ? 'big-pick' : ''} ${cls}`, style: { ...size, zIndex: 5, background: 'var(--win-solid)' } }, el('div', { class: 'small gold pick-title', text: title }));
      const at = start === undefined ? -1 : items.findIndex((i) => i.value === start && !i.disabled && !i.header);
      const m = new ListMenu(g.input, {
        items,
        cols: body ? 2 : 1,
        sound: this.sfx,
        back: hasCancel ? null : 'やめる',
        start: at,
        tapConfirm,
        list,
        onSide: onSide ? (d) => onSide(d, m) : null,
        onTab: onTab ? (d) => onTab(d, m) : null,
        onWide: onWide ? (d) => onWide(d, m) : null,
        preview: preview || body || foot || null,
        sideKeys,
        onMove: onMove || undefined,
        onSelect: (it) => done(it.value),
        onCancel: () => done(null),
      });
      if (note?.text) box.append(el('div', { class: `pick-note ${note.cls || ''}`, text: note.text }));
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
      this.popupOpen = true;
      m.focus();
      const done = (v) => {
        m.blur();
        back.remove();
        box.remove();
        this.popupOpen = false;
        resolve(v);
      };
    });
  }

  partyRefs(dead = false) {
    const g = this.game;
    const p = g.party;
    const out = [];
    const st = computeStats(g.me);
    const fmt = (name, hp, maxHp, mp, maxMp) => `${name}　HP ${hp}/${maxHp}　MP ${mp}/${maxMp}`;
    out.push({ label: fmt(g.me.name, g.me.hp, st.maxHp, g.me.mp, st.maxMp), value: 'self', hp: g.me.hp });
    for (const m of p?.members || []) if (m.sid !== g.sid) out.push({ label: fmt(m.name, m.hp, m.maxHp, m.mp, m.maxMp), value: 'sid:' + m.sid, hp: m.hp });
    for (const s of p?.supports || []) out.push({ label: fmt(s.name, s.hp, s.maxHp, s.mp, s.maxMp), value: 'sup:' + s.key, hp: s.hp });
    for (const gu of p?.guests || []) out.push({ label: `${gu.name}　HP ${gu.hp}/${gu.maxHp}`, value: 'guest:' + gu.id, hp: gu.hp });
    // 馬車の 仲間（馬車が いっしょの とき。洞窟・塔の 中では 入り口で 待っている）
    if (wagonHereClient(g)) for (const w of p?.wagon || []) out.push({ label: fmt(`${w.name}（馬車）`, w.hp, w.maxHp, w.mp, w.maxMp), value: 'wagon:' + w.key, hp: w.hp });
    return out.map((o) => ({ ...o, disabled: dead ? o.hp > 0 : o.hp <= 0 }));
  }

  // opts: pick の start（カーソルを おく 人）・note（使った けっか）
  pickTarget(title, dead = false, opts = {}) {
    return this.pick(title, [...this.partyRefs(dead), { label: 'やめる', value: null }], { cls: 'pick-target', ...opts });
  }

  // ───── じゅもん・とくぎ ─────
  // 呪文・技: 「覚えた技・今使える・お気に入り・ひらめき・合体技」の タブ。上下で えらび、左右で タブを かえる
  skillsView(active, who = 'self') {
    const g = this.game;
    const c = this.charOf(who) || g.me;
    const box = el('div', { class: 'skills-view' });
    if (c.companion) box.append(el('div', { class: 'gold small', text: `${c.name}の呪文・技　MP ${c.mp}` }));
    const learned = learnedAbilities(c);
    const detail = el('div', { class: 'detail' });
    // スマホ: タップで せつめい、もう一度で 使う（道具・戦いと おなじ。第27回）
    const touch = !!g.input.touch;
    // フィールドで 使える 技（回復・回復以外。第69回）
    const sealed = !!g.field?.map?.noSpells;
    const usable = splitFieldAbilities(fieldUsableAbilities(c, { mapKind: g.field?.map?.kind, noSpells: sealed }));
    // はじめは 回復（なければ 回復以外 → 覚えた技）。まえに 見た タブが あれば そこ（前の「今使える」は 回復）
    const first = usable.heal.length ? 'heal' : usable.other.length ? 'other' : 'list';
    const mode = SKILL_TABS.some(([k]) => k === this.skillMode) ? this.skillMode : this.skillMode === 'now' ? 'heal' : first;
    if (mode !== 'fav' || this.favGrab?.who !== who) this.favGrab = null;
    const go = (m) => { this.skillMode = m; this.favGrab = null; this.focusSub(this.skillsView(true, who)); };
    // 第78回 3-6: かんたん表示（設定。キャラごと〈自分の キャラの 設定。仲間の 画面も おなじ〉。shared/menu-view.js）。
    //   かくす だけ: 覚えた技の 見方・タブ／お気に入りの 動かす／えらぶ まどの「命令の一覧に出さない」。データは そのまま 効く
    const simple = menuSimple(g.me);
    // 第119回 R6: 上の タブは 6つ（L・R で 回る。skillTopKeys）。覚えた技の 見方の 切りかえ（第107回の 種類・職業の ボタン）は なくした
    const topKeys = skillTopKeys();
    const side = (d) => {
      const i = Math.max(0, topKeys.indexOf(mode));
      this.sfx?.('cursor');
      go(topKeys[(i + d + topKeys.length) % topKeys.length]);
    };
    // タブは スクロールしても 上に のこる
    const head = el('div', { class: 'sk-head' },
      el('div', { class: 'tabs' }, ...SKILL_TABS.map(([id, label]) => el('button', { class: `btn ${mode === id ? 'sel' : ''}`, text: label, onclick: () => go(id) }))),
      // 第106回: コントローラーは L・R（左右は 1画面）
      // 第107回: 2れつの 表（お気に入り）は 上下で 同じ れつ・左右で となり（はしで 1画面）
      active ? el('div', { class: 'tab-hint', text: g.input.pad?.on ? `コントローラー：L・Rでタブ・${mode === 'fav' ? PAD_GRID_HINT : '左右で1画面'}` : '◀ ▶（左右）でタブを切り替え' }) : null);
    box.append(head);
    if (simple) {
      this.favGrab = null;
      addSimpleCss();
      box.classList.add('sk-simple');
      head.append(el('div', { class: 'simple-note', text: SIMPLE_NOTE }));
    }
    // タブが 2行に なっても（せまい スマホ）えらんだ 行が タブの 下に かくれないように、見出しの 高さを はかる（CSS の scroll-margin-top）
    if (active && typeof ResizeObserver === 'function') {
      new ResizeObserver(() => { if (head.offsetHeight) box.style.setProperty('--sk-head-h', `${head.offsetHeight + 12}px`); }).observe(head);
    }
    // 上下で えらぶ リスト（左右で タブ）
    // 第71回 E: お気に入り・命令の 一覧・使う の あと（つくりなおした あと）も カーソルは おなじ 技に（前は いちばん 上に もどっていた）。
    //   カーソルの 技を this.skFocus に おぼえて、つぎに つくる ときに その 技から はじめる（おなじ 人・おなじ タブの とき）
    const list = (items, opts = {}) => {
      const f = this.skFocus;
      const at = f && f.who === who && f.mode === mode ? items.findIndex((it) => !it.header && it.value === f.id) : -1;
      const mv = opts.onMove;
      // 第106回: コントローラーの L・R は 上の タブ（onTab。左右は 1画面。キーボードの 左右は 今までどおり onSide）
      const m = this.mkSub({
        items, onSide: side, onTab: side, ...(at >= 0 ? { start: at } : {}), ...opts,
        onMove: (it, i) => {
          if (it && !it.header && it.value !== undefined && it.value !== 'back') this.skFocus = { who, mode, id: it.value };
          mv?.(it, i);
        },
      });
      box.append(m.root);
      return m;
    };
    const backOnly = () => list([{ label: 'もどる', value: 'back' }], { onSelect: () => this.back() });
    // ひらめき・合体技: 1つずつ 上下で 見られる（えらんでも なにも しない）
    const rows = (rs) => {
      if (active && rs.length) list(rs.map((r) => ({ html: r.html, value: r.id, cls: `sk-row ${r.cls || ''}` })), { onSelect: () => {} });
      else for (const r of rs) box.append(el('div', { class: `combo-row ${r.cls || ''}`, html: r.html }));
      if (active && !rs.length) backOnly();
    };
    // 使う（ルーラは 行き先、回復などは だれに を えらんで サーバーへ）。おわったら この タブに もどる
    const useSkill = async (id) => {
      const a = abilityFor(id, c);
      // ルーラ: 行き先を えらぶ（洞窟や 塔の 中では そのまま 唱えて 天井に ぶつかる）
      if (a.effect?.type === 'warp') {
        // 第108回: 町の 中（とまり木の島・月の都）・ダンジョンの 中の 里（ヒカリゴケの里 など）でも 唱えられる（data/rura-places.js）
        const inField = ruraCastOk(g.field.mapId, g.field.me.x, g.field.me.y, g.me?.flags);
        const place = inField ? await this.pick(`${a.name}：どこへ飛ぶ？`, [...this.warpChoices(), { label: 'やめる', value: null }], { list: true }) : '';
        if (place !== null) {
          g.net.send({ t: 'menu', action: 'cast', id, place, who });
          if (place) { this.close(); return; }
        }
        this.reSkills(who);
        return;
      }
      // リレミト: 洞窟の 中で 使えれば メニューを とじて 外を 見せる（みちびきの糸と 同じ。shared/world/field27.js）
      if (a.effect?.type === 'exit') {
        const r = await this.menuCall({ t: 'menu', action: 'cast', id, ref: 'self', who });
        if (r?.ok) return this.close();
        this.reSkills(who);
        return;
      }
      let ref = 'self';
      if (a.target === 'self' && c.companion) ref = 'sup:' + c.key;
      else if (a.target !== 'allies' && a.target !== 'self') ref = await this.pickTarget(`だれに${a.name}？`, a.target === 'deadAlly');
      if (ref) g.net.send({ t: 'menu', action: 'cast', id, ref, who });
      this.reSkills(who, 200);
    };
    if (mode === 'heal' || mode === 'other') {
      // 回復・回復以外: フィールドで 使える 技だけ（shared/fieldskills.js）。MPが 足りない 技は 出すが えらべない。えらぶと すぐ 使う
      // 呪文が ふうじられた 場所（王家のピラミッド 2階）: 呪文は 出すが えらべない（特技は 使える）
      // 第69回: 回復（弱い じゅん）と 回復以外（ルーラ・リレミトが 上。あとは 弱い じゅん）に わけた
      const now = usable[mode];
      const why = { mp: 'MPが足りない', dead: '死んでいる', seal: '呪文がふうじられている' };
      if (!now.length) {
        box.append(el('div', { class: 'muted', text: mode === 'heal' ? '今ここで使える回復の呪文・技はない。\n回復の呪文などを覚えると、ここからすぐ使える。' : '今ここで使える回復以外の呪文・技はない。\nルーラは外で、リレミトはダンジョンの中で使える。' }));
        if (active) backOnly();
        return box;
      }
      if (!active) {
        for (const x of now) box.append(el('div', { class: 'sk-mini' }, el('span', { class: x.ok ? 'nm' : 'nm muted', text: abilityFor(x.id, c).name }), el('span', { class: 'muted small', text: `　MP${x.cost}　${skillBrief(abilityFor(x.id, c))}` })));
        return box;
      }
      const showNow = (it) => {
        const x = now.find((n) => n.id === it?.value);
        detail.textContent = x ? `${abilityDetail(x.id, c)}${x.ok ? '' : `\n（${why[x.why]}）`}${touch ? '\n▶もう一度タップで「使う・お気に入り」' : ''}` : '';
      };
      // 第71回: えらぶと 小さな まど（使う・お気に入り・命令の一覧に出さない・やめる。skillAsk）。いちばん 上が「使う」（決定 2回で すぐ 使える）。
      //   使えない 技（MPが 足りない など）も えらべる（お気に入り・命令の 一覧の ため）。「使う」が うすく なって わけが 出る
      const m = list(now.map((x) => {
        const a = abilityFor(x.id, c);
        const tt = targetTag(a);
        const hid = this.cmdHidden(c, x.id);
        return {
          html: `${esc(a.name)}${tt ? `<span class="tag tgt t-${a.target}">${tt}</span>` : ''}${x.ok ? '' : `<span class="tag muted">${why[x.why]}</span>`}${hid ? '<span class="tag cmdhide">使わない</span>' : ''}<span class="sk-desc">${esc(skillBrief(a))}</span>`,
          right: `MP${x.cost}`,
          rightCls: x.ok ? '' : 'dis',
          value: x.id,
          cls: `k-${abilityRole(a)} sk${x.ok ? '' : ' dis'}`,
        };
      }), {
        tapConfirm: touch,
        onMove: showNow,
        onSelect: async (it) => {
          const x = now.find((n) => n.id === it.value);
          this.sub.blur();
          const act = await this.skillAsk(c, it.value, { use: { ok: !!x?.ok, why: why[x?.why] || '今は使えない' } });
          if (act === 'use') return useSkill(it.value);
          const did = await this.doSkillAct(c, who, it.value, act);
          this.reSkills(who, did === 'cmd' ? 200 : 0);
        },
      });
      showNow(m.current);
      box.append(el('div', { class: 'small muted', text: `${c.name}のMP ${c.mp}　選ぶと「使う」「お気に入り」などを選べる` }), detail);
      if (sealed) box.append(el('div', { class: 'small gold', text: 'ここでは呪文がふうじられている。特技と道具は使える。' }));
      return box;
    }
    if (mode === 'combo') {
      // ひらめき: 関係する 技を 何回も 使うと、使った しゅんかんに ひらめく
      // 第32回: 出すのは その 人が 今 ついている 職業の ひらめき技だけ（掛け合わせ技は その 職業で ひらめける もの。stats.js の hiraOfJob）
      const known = new Set(learned);
      const shown = hiraOfJob(c);
      // ひらめいた 技が 上（どちらも 弱い じゅん。第69回）
      const order = sortByStdPower(shown).sort((x, y) => (known.has(y) ? 1 : 0) - (known.has(x) ? 1 : 0));
      // 第107回: 3つの 段で 名前と 条件の 色を 分ける（ひらめいた・もうすぐ〈金色〉・回数を 重ねる〈うすい 色。条件は 1つずつ〉。hira-view.js）
      if (order.some((id) => !known.has(id))) box.append(el('div', { class: 'hira-legend', html: HIRA_LEGEND_HTML }));
      rows(order.map((id) => {
        const a = abilityFor(id, c);
        const whoText = a.kind === 'combo' ? `掛け合わせ技（${comboJobNames(id, c).join('・')}とその超級職）` : '';
        const r = hiraRow(c, id, known, { whoText, brief: skillBrief(a) });
        return { id, cls: r.cls, html: r.html };
      }));
      const jobName = jobLabel(c.job, c);
      if (!order.length) box.append(el('div', { class: 'muted', text: jobName ? `${jobName}でひらめく技はない。` : 'ひらめく技はない。' }));
      box.append(el('div', { class: 'detail', text: `${c.name}の今の職業（${jobName || 'なし'}）でひらめく技だけ出している。ほかの職業の技は、その職業についた時に出る。\n書いてある回数を超えると、その技を使ったしゅんかんに、ひらめくことがある。神殿の「ひらめきの賢者」がヒントを教えてくれる。` }));
      return box;
    }
    if (mode === 'fav') {
      // お気に入り: 戦いの 呪文・特技の「★」の タブに この じゅんで 出る
      // 第69回: 戦いと おなじ 見え方（呪文・特技の 見出し・戦いの コマンドの 列の 数〈設定の コマンドの 数〉）。
      //   えらぶと「動かす・はずす」。動かす: つかんで 十字キーで となりと 入れかえ（見出しの 中だけ）→ 決定で おく・Bで もとに もどす
      const favs = (c.favorites || []).filter((id) => abilityFor(id, c) && learned.includes(id));
      const secs = FAV_SECS.map(([k, label]) => ({ k, label, ids: favs.filter((id) => (favSection(abilityFor(id, c)) || 'skill') === k) })).filter((x) => x.ids.length);
      const cols = battleDensityPref() === 3 ? 3 : 2;
      const gr = this.favGrab;
      if (gr) {
        const sec = secs.find((x) => x.k === gr.sec);
        // お気に入りが かわった（ほかの 画面で はずした など）: つかむのを やめる
        if (!sec || sec.ids.length !== gr.orig.length || !sec.ids.every((id) => gr.orig.includes(id))) this.favGrab = null;
        else sec.ids = gr.ids;
      }
      const grab = this.favGrab;
      // 第114回 A1班: お気に入りは 職業ごとの セット（16こ まで）。今の 職業の 名前と 数（shared/favorites.js）
      // 第120回 R10: 呪文・技 それぞれの 数（16個ずつ）
      if (!c.species) box.append(el('div', { class: 'fav-count' }, el('span', { class: 'fc-job', text: `${jobLabel(c.job, c) || ''}のお気に入り` }), ` 呪文 ${favCount(favs, 'spell')}/${FAV_MAX}個・技 ${favCount(favs, 'skill')}/${FAV_MAX}個`, el('div', { class: 'small muted', text: '転職すると、その職業のお気に入りになる。' })));
      if (!favs.length) box.append(el('div', { class: 'muted', text: 'まだお気に入りはない。「覚えた技」で技を選んで「お気に入りに入れる」を選ぼう。' }));
      if (active && favs.length) {
        const items = [];
        for (const sec of secs) {
          items.push({ header: true, label: sec.label, cls: 'fav-h' });
          for (const id of sec.ids) {
            const a = abilityFor(id, c);
            const elm = a.effect?.element;
            const held = grab && grab.sec === sec.k && grab.ids[grab.pos] === id;
            const hid = this.cmdHidden(c, id);
            items.push({
              html: `${ELEMENT_NAMES[elm] ? `<span class="elem e-${elm}">${ELEMENT_NAMES[elm]}</span>` : ''}${esc(a.name)}${held ? '<span class="tag gold">つかんでいる</span>' : ''}`,
              right: a.effect?.type === 'mahouken' ? '▶' : `${mpCost(c, id)}`,
              value: id,
              sec: sec.k,
              cls: `k-${abilityRole(a)} fav${held ? ' grab' : ''}${grab && grab.sec !== sec.k ? ' dim' : ''}${hid ? ' cmd-off' : ''}`,
            });
          }
        }
        // 第120回 R10: さいごに「お任せの並びにもどす」（呪文・技 それぞれ 回復 → 強くする・弱くする → 攻撃1体 → 攻撃全体。今が お任せの 時は うすく）
        if (!grab && !simple) items.push({ label: FAV_AUTO_LABEL, value: '__auto', cls: 'fav-auto', disabled: favIsAuto(favs) });
        const at = grab ? items.findIndex((it) => it.value === grab.ids[grab.pos]) : -1;
        // 画面を つくりなおす（スクロールは そのまま。つかんだ 技が 見えるように）
        const redo = () => {
          const top = this.main.scrollTop;
          this.focusSub(this.skillsView(true, who));
          this.main.scrollTop = top;
          this.sub?.scrollToSel();
        };
        const endGrab = (ok) => {
          const gg = this.favGrab;
          this.favGrab = null;
          // おいた あとも その 技に カーソル
          this.favFocusId = gg ? gg.ids[gg.pos] : null;
          if (ok && gg && gg.ids.some((id, i) => id !== gg.orig[i])) {
            this.sendFavOrder(c, who, mergeSectionOrder(c.favorites || [], gg.orig, gg.ids));
            this.sfx('confirm');
          } else this.sfx(ok ? 'confirm' : 'cancel');
          redo();
        };
        const moveGrab = (dir) => {
          const gg = this.favGrab;
          const r = gg && moveInGrid(gg.ids, gg.pos, dir, cols);
          if (!r) { this.sfx('buzz'); return; }
          gg.ids = r.ids;
          gg.pos = r.pos;
          this.sfx('cursor');
          redo();
        };
        // 第71回: えらんでいる 技（つかんでいる 間は つかんだ 技）の せつめい。戦いの せつめいと おなじ 中身を みじかく（skillCardInfo）
        const info = el('div', { class: 'fav-info' });
        const showInfo = (id) => {
          info.innerHTML = '';
          if (id === '__auto') {
            info.append(el('div', { class: 'fi-h', text: FAV_AUTO_LABEL }), el('div', { class: 'fi-d', text: FAV_AUTO_INFO }));
            return;
          }
          const x = id && skillCardInfo(id, c);
          if (!x) return;
          const hid = this.cmdHidden(c, id);
          info.append(
            el('div', { class: 'fi-h' }, x.head, hid ? el('span', { class: 'fi-t', text: '使わない技' }) : null),
            x.pow ? el('div', { class: 'fi-p', text: x.pow }) : null,
            el('div', { class: 'fi-d', text: [x.desc, x.warn].filter(Boolean).join('') }),
          );
        };
        const m = list(items, grab ? {
          start: at,
          onSide: null,
          onTab: null,
          // タップ: おなじ 見出しの 技 → そこと 入れかえ・つかんでいる 技 → おく
          onSelect: (it) => {
            const gg = this.favGrab;
            if (!gg) return;
            const j = gg.ids.indexOf(it.value);
            if (j === gg.pos) return endGrab(true);
            if (j < 0) { this.sfx('buzz'); return redo(); }
            const ids = gg.ids.slice();
            [ids[gg.pos], ids[j]] = [ids[j], ids[gg.pos]];
            gg.ids = ids;
            gg.pos = j;
            this.sfx('cursor');
            redo();
          },
          onCancel: () => endGrab(false),
        } : {
          ...(this.favFocusId ? { start: items.findIndex((it) => it.value === this.favFocusId) } : {}),
          // 第71回: スマホは タップで せつめい、もう一度で「動かす・はずす」（ならべる 前に 技の 効果を 見られる）
          tapConfirm: touch,
          onMove: (it) => showInfo(it?.value),
          onSelect: async (it) => {
            // 第120回 R10: お任せの 並びに もどす（今の お気に入りを 並べなおして サーバーへ。op: 'order'）
            if (it.value === '__auto') {
              const ids = favAutoOrder(c.favorites || []);
              this.favFocusId = null;
              this.sendFavOrder(c, who, ids);
              this.sfx('confirm');
              return redo();
            }
            this.sub.blur();
            // 動かす・お気に入りからはずす・命令の一覧に出さない／出す（第71回）・やめる
            // かんたん表示は skillAsk が「動かす」を 出さない（ならびは そのまま）
            const op = await this.skillAsk(c, it.value, { pre: [{ label: '動かす', value: 'move' }] });
            if (op === 'move') {
              const sec = secs.find((x) => x.k === it.sec);
              this.favGrab = { who, sec: sec.k, orig: sec.ids.slice(), ids: sec.ids.slice(), pos: sec.ids.indexOf(it.value) };
              return redo();
            }
            // おわったら その 技に カーソル（はずした ときは 先頭）
            this.favFocusId = op === 'remove' ? null : it.value;
            const did = await this.doSkillAct(c, who, it.value, op);
            this.reSkills(who, did === 'cmd' ? 200 : 0);
          },
        });
        this.favFocusId = null;
        m.root.classList.add('fav-grid');
        m.root.style.setProperty('--fcols', String(cols));
        // 第72回: お気に入りが 多い（60こ まで）ときも せつめいが 見える ように 下に はりつく（つかんでいる 間は ▲▼◀▶ が ある ので そのまま）
        if (!grab) this.stickInfo(box, info);
        showInfo(grab ? grab.ids[grab.pos] : m.current?.value);
        box.append(info);
        if (grab) {
          // つかんでいる 間: 十字キーで うごかす・A（決定）で おく・B で もとに もどす
          m.nav = (a) => {
            if (a === 'a') return endGrab(true);
            if (a === 'b') return endGrab(false);
            if (['up', 'down', 'left', 'right'].includes(a)) moveGrab(a);
          };
          box.classList.add('fav-grabbing');
          // スマホ: 画面の ▲▼◀▶ と「おく」「やめる」
          if (touch) {
            const kb = (text, aria, fn, cls = '') => el('button', { class: `btn ${cls}`, text, 'aria-label': aria, onclick: (e) => { e.stopPropagation(); fn(); } });
            box.append(el('div', { class: 'fav-grab-bar' },
              el('div', { class: 'fg-cross' }, kb('▲', '上へ', () => moveGrab('up'), 'fg-up'), kb('◀', '左へ', () => moveGrab('left'), 'fg-left'), kb('▶', '右へ', () => moveGrab('right'), 'fg-right'), kb('▼', '下へ', () => moveGrab('down'), 'fg-down')),
              el('div', { class: 'fg-ab' }, kb('置く', 'ここに置く', () => endGrab(true), 'gold'), kb('やめる', 'やめる', () => endGrab(false)))));
          }
        }
        box.append(el('div', { class: grab ? 'small muted' : 'detail', text: grab
          ? `「${abilityFor(grab.ids[grab.pos], c).name}」をつかんでいる。${touch ? '▲▼◀▶で動かして「置く」。ほかの技をタップすると、そこと入れ替わる。' : '十字キーで動かして、決定でおく。Bでやめる（元にもどる）。'}`
          : simple ? '戦いで呪文・特技を開くと、初めにこの並びで出る（呪文・技の二つに分かれる）。選ぶと「お気に入りからはずす」を選べる。'
            : '戦いで呪文・特技を開くと、初めにこの並びで出る（呪文・技の二つに分かれる。戦いの中でも並び替えられる）。選ぶと「動かす」「外す」「使わない」を選べる。動かすと、つかんだ技を十字キーで動かせる。新しく入れた技は、お任せの並びで近い場所に入る。' }));
      } else if (favs.length) {
        for (const sec of secs) box.append(el('div', { class: 'small', text: `${sec.label}：${sec.ids.map((id) => abilityFor(id, c).name).join('、')}` }));
        box.append(el('div', { class: 'detail', text: '戦いで呪文・特技を開くと、初めにこの順で出る。' }));
      } else if (active) backOnly();
      return box;
    }
    if (mode === 'dual') {
      // 合体技: 2人の 番を 使う 技。出すのは 使った ことの ある 技と、今の パーティーに 関係する 技だけ（dual.js の dualRelated）
      // 第31回: 名前は 1行に 名前だけ（第71回: 大きさは ふつうの 技と おなじ。dualfx.js の CSS）。人数・MP・必要な 職業は 下の 行に
      addDualCss();
      const focus = this.partyFocus(c);
      const shownDual = DUAL_ORDER.filter((id) => dualKnown(c, id) || dualKnown(g.me, id) || dualRelated(id, focus.jobs, focus.skills));
      const hiddenDual = DUAL_ORDER.length - shownDual.length;
      // 2人技・3人技・4人技の じゅんに（同じ 人数の 中は DUAL_ORDER の じゅん）
      shownDual.sort((x, y) => DUAL_TECHS[x].need.length - DUAL_TECHS[y].need.length);
      // 名前は 見ている キャラ（その 組で ない ときは パーティー）むけ（男の子の 美少女戦士は タキシード仮面ふう）
      const mates = [g.me, ...(g.party?.members || []), ...(g.party?.supports || [])];
      // 第118回 R2（M6）: タグ（空×2 など）は 見せず、今の パーティーで いっしょに 出せる 人の 名前（dual.js の dualMateNames）
      const team = this.dualTeam(c);
      rows(shownDual.map((id) => {
        const t = dualForView(id, c, mates);
        const n = t.need.length;
        // はじめて 使う までは 効果は ひみつ
        const known = dualKnown(c, id) || dualKnown(g.me, id);
        return {
          id, cls: `dual-row n${n}${known ? '' : ' unknown'}`,
          html: `<span class="nm dual-nm">${esc(t.name)}</span><span class="ln">${esc(`${n}人技・MP ${t.mp.join('＋')}・${dualMateText(dualMateNames(id, team.me, team.mates))}`)}</span><span class="ln muted">${known ? esc(t.desc) : '効果は？？？（一度使うと分かる。まだ使っていない）'}</span>`,
        };
      }));
      if (!shownDual.length) box.append(el('div', { class: 'muted', text: '今のパーティーで出せそうな合体技は、まだない。' }));
      box.append(el('div', { class: 'detail', text: (hiddenDual > 0 ? `今のパーティーの職業に関係する合体技だけ出している（ほかにあと${hiddenDual}こ）。\n` : '') + '合体技は、2人・3人・4人で一緒に出す技。出せるかは、今ついている職業で決まる。出す人みんなの番を使う。自分のゲージがたまった時に「合体技」から選んでおく。一緒に出す仲間のゲージがたまっていればすぐ、まだの時は「予約」して、みんなのゲージがたまった時に一緒に出す（先にたまった仲間は、ほかの仲間を待つ）。\n予約で待っている間にダメージを受けると、その人のゲージは半分からやり直し。どんな効果かは、一度使うまで分からない。家族のキャラと出す時は、相手の画面に「参加する？」と出る。' }));
      return box;
    }
    // 第69回: 弱い じゅん（ダメージ・回復の 量。職業の ほせい なし。shared/skill-sort.js）
    const order = sortByStdPower(learned);
    if (!order.length) {
      box.append(el('div', { class: 'muted', text: 'まだ何も覚えていない。' }));
      if (active) backOnly();
      return box;
    }
    if (!active) {
      for (const id of order.slice(0, 12)) box.append(el('div', { class: 'sk-mini' }, el('span', { class: 'nm', text: abilityFor(id, c).name }), el('span', { class: 'muted small', text: `　${skillBrief(abilityFor(id, c))}` })));
      if (learned.length > 12) box.append(el('div', { class: 'small muted', text: `ほか${learned.length - 12}こ` }));
      box.append(el('div', { class: 'detail', text: '今の職業以外で覚えた技も、同じ威力・同じMPで使える。' }));
      return box;
    }
    // 第71回 E: 2列の わく（戦いの 技の 一覧・お気に入りと おなじ 列の 数と 色の わく）で、種類ごとの タブ（shared/skill-view.js の learnedKindTabs）
    //   呪文・特技 → 今の職業・攻撃1体・攻撃全体・回復・強くする・弱くする・そのほか（戦いの タブと おなじ）
    //   タブは L・R（Q・E）か タップ。タブは この 機械に おぼえる（learnPref）
    // 第119回 R6（家族の 声「職業と種類の切り分けが非常にやりづらい。職業はいらない」）: 「職業で見る」を なくした。いつも 種類で見る
    // 第78回 3-6: かんたん表示は タブを 出さない。強い じゅんの 1つの 一覧（2列だけ）。前に えらんだ タブ（learnPref）は そのまま
    const pref = this.learnPref();
    const view = 'kind';
    //   第78回 追加: 「今の職業の技」（強い じゅん）→「ほかの職業の技」（強い じゅん）の 見出しで 分ける（simpleLearnGroups）
    const groups = simple ? simpleLearnGroups(learned, c.species ? null : c.job, (id) => abilityFor(id, c)) : [];
    const tabs = simple ? [{ key: 'simple', id: 'simple', label: '', ids: groups.flatMap((gr) => gr.ids) }]
      : learnedKindTabs(learned, { abs: (id) => abilityFor(id, c), job: c.job });
    const cur = simple ? tabs[0] : pickLearnTab(tabs, pref.tab?.[view]);
    const cols = !simple && battleDensityPref() === 3 ? 3 : 2;
    const goTab = (t) => {
      if (!t || t.key === cur.key) return;
      const p = this.learnPref();
      p.tab = { ...(p.tab || {}), [view]: t.key };
      this.saveLearnPref(p);
      this.sfx('cursor');
      this.reSkills(who);
    };
    const chip = (text, on, fn, cls = '', dis = false) => el('button', { class: `btn ${on ? 'sel' : ''} ${cls}`, text, disabled: dis, onclick: (e) => { e.stopPropagation(); fn(); } });
    // 第72回: 家族の ねがい「覚えた技を一覧で見ているとき、上部の技カテゴリは見えるようにしていて」。
    //   呪文／特技・種類の タブも、上の タブと いっしょに 上に はりつく 見出し（.sk-head）の 中へ。
    //   技の わくだけが スクロールする（下の せつめいも はりつく）。見出しの 高さは はかって いる ので（--sk-head-h）、カーソルの 技は 見出しの 下に かくれない
    head.classList.add('lv-head');
    head.querySelector('.tab-hint')?.remove();
    // 第119回 R6: 見方の 名前（第107回の「種類で見る」の 字）と 切りかえは なくした。呪文／特技 と 種類の タブ だけ
    if (!simple) head.append(el('div', { class: 'lv-bar' },
      el('div', { class: 'lv-secs' }, ...LEARN_SECS.map(([k, label]) => {
        const first = tabs.find((t) => t.sec === k);
        return chip(label, cur.sec === k, () => goTab(first), 'lv-s', !first);
      }))));
    const subs = tabs.filter((t) => t.sec === cur.sec);
    if (!simple) {
      const subBar = el('div', { class: 'tabs lv-tabs' }, ...subs.map((t) => chip(t.label, t.key === cur.key, () => goTab(t), `lv-t${t.id === 'job' ? ' now' : ''}`)));
      head.append(subBar);
      // スマホは タップで えらぶ ので 書かない（見出しを ひくく して、技の わくを 広く）
      // 第79回: コントローラーが つながって いる 時は コントローラーの ボタンで 書く（スマホに つないだ 時も 出す）。
      //   Y は 左（Switch など）・上（Xbox など）の どちらの Y でも 効く（input.js）
      // 第106回: コントローラーは L・R で 上の タブ・L2・R2 で 種類（職業）・左右で 1画面
      // 第107回: 左右は となり（はしで 1画面）。第119回 R6: 見方（Y）は なくした
      if (g.input.pad?.on) head.append(el('div', { class: 'tab-hint pad-hint', text: `コントローラー：L・Rで上のタブ・L2・R2で種類・${PAD_GRID_HINT}` }));
      else if (!touch) head.append(el('div', { class: 'tab-hint', text: 'L・R（Q・E）で種類・◀ ▶（左右のはし）で上のタブを切り替え' }));
      // 選んでいる 種類の タブが 見えるように（横に ながい とき）
      requestAnimationFrame(() => subBar.querySelector('.btn.sel')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }));
    } else if (g.input.pad?.on) head.append(el('div', { class: 'tab-hint pad-hint', text: `今の職業の技が先（強い技が上）・L・Rで上のタブ・${PAD_GRID_HINT}` }));
    else if (!touch) head.append(el('div', { class: 'tab-hint', text: '今の職業の技が先（強い技が上）・◀ ▶（左右のはし）で上のタブを切り替え' }));
    // 技の わく: ★ … お気に入り / かくす … 命令の 一覧に 出さない（わくも 点線）
    const favSet = new Set(c.favorites || []);
    const row = (id) => {
      const a = abilityFor(id, c);
      const elm = a.effect?.element;
      const locked = a.kind === 'combo' && !comboAllowed(c, id);
      const hid = this.cmdHideable(a) && this.cmdHidden(c, id);
      return {
        html: `${favSet.has(id) ? '<span class="favmk">★</span>' : ''}${hid ? '<span class="tag cmdhide">使わない</span>' : ''}${ELEMENT_NAMES[elm] ? `<span class="elem e-${elm}">${ELEMENT_NAMES[elm]}</span>` : ''}${esc(a.name)}`,
        right: a.effect?.type === 'mahouken' ? '' : `${mpCost(c, id)}`,
        value: id,
        cls: `k-${abilityRole(a)} fav${hid ? ' cmd-off' : ''}${locked ? ' dis' : ''}`,
      };
    };
    // かんたん: 見出し（今の職業の技・ほかの職業の技）を はさむ（見出しは えらべない。お気に入りの わくと おなじ）
    const items = simple
      ? groups.flatMap((gr) => [...(gr.label ? [{ header: true, label: gr.label, cls: 'fav-h' }] : []), ...gr.ids.map(row)])
      : cur.ids.map(row);
    // えらんでいる 技の せつめい（お気に入りの まどと おなじ。skillCardInfo）
    const info = el('div', { class: 'fav-info lv-info' });
    const showInfo = (it) => {
      info.innerHTML = '';
      const id = it?.value;
      const x = id && skillCardInfo(id, c);
      if (!x) return;
      const a = abilityFor(id, c);
      const locked = a.kind === 'combo' && !comboAllowed(c, id);
      const hid = this.cmdHideable(a) && this.cmdHidden(c, id);
      info.append(
        el('div', { class: 'fi-h' }, x.head, favSet.has(id) ? el('span', { class: 'fi-t gold', text: '★お気に入り' }) : null, hid ? el('span', { class: 'fi-t', text: '使わない技' }) : null),
        x.pow ? el('div', { class: 'fi-p', text: x.pow }) : null,
        el('div', { class: 'fi-d', text: [x.desc, x.warn, locked ? '⚠掛け合わせ技（上級職で使える）' : ''].filter(Boolean).join('') }),
        ...(touch ? [el('div', { class: 'fi-l', text: '▶もう一度タップで「使う・お気に入り」' })] : []),
      );
    };
    const m = list(items, {
      tapConfirm: touch,
      onMove: showInfo,
      // 第71回 E: L・R（Q・E）で タブ（第119回 R6: Y の 見方は なくした）
      ...(simple ? {} : {
        onLR: (d) => goTab(nextLearnTab(tabs, cur.key, d)),
        // 第106回: コントローラーの L2・R2 … 種類の タブ（くわしい らんを 横に）
        onWide: (d) => goTab(nextLearnTab(tabs, cur.key, d)),
      }),
      onSelect: async (it) => {
        const a = abilityFor(it.value, c);
        const locked = a.kind === 'combo' && !comboAllowed(c, it.value);
        this.sub.blur();
        // 第71回: 使う・お気に入り・命令の一覧に出さない／出す・やめる（skillAsk）
        const act = await this.skillAsk(c, it.value, { use: a.field && !locked ? { ok: true } : null });
        const did = await this.doSkillAct(c, who, it.value, act);
        if (did) return this.reSkills(who, did === 'cmd' ? 200 : 0);
        if (act !== 'use') return this.reSkills(who);
        await useSkill(it.value);
      },
    });
    m.root.classList.add('fav-grid', 'learn-grid');
    m.root.style.setProperty('--fcols', String(cols));
    this.stickInfo(box, info);
    showInfo(m.current);
    box.append(info, el('div', { class: 'small muted', text: simple
      ? '今の職業の技が先で、その中は強い技が上。選ぶと「使う」「お気に入り」を選べる。★…お気に入り'
      : '選ぶと「使う」「お気に入り」「使わない」を選べる。★…お気に入り　使わない…戦いで使わない技（オートでも、自分で選ぶ時も出ない）' }));
    return box;
  }

  // 第72回: 下に はりつく せつめい（覚えた技・お気に入り）。その 高さを はかって、カーソルの 技が せつめいの 下に かくれない ように（--sk-info-h）
  stickInfo(box, info) {
    box.classList.add('sticky-info');
    info.classList.add('lv-info');
    // まどの 下の すきま（.main の padding）にも はりつく（すきまから うしろの 技が のぞかない ように）
    const pb = this.main ? parseFloat(getComputedStyle(this.main).paddingBottom) || 0 : 0;
    if (pb > 0) info.style.bottom = `${-pb}px`;
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => { if (info.offsetHeight) box.style.setProperty('--sk-info-h', `${info.offsetHeight + 12}px`); }).observe(info);
    }
  }

  // 第71回 E: つくりなおす（カーソルは おなじ 技・スクロールも そのまま。お気に入り・命令の 一覧・使う の あと）
  reSkills(who, delay = 0) {
    const run = () => {
      if (!this.root) return;
      const top = this.main.scrollTop;
      this.focusSub(this.skillsView(true, who));
      this.main.scrollTop = top;
      this.sub?.scrollToSel();
    };
    if (delay) setTimeout(run, delay);
    else run();
  }

  // 第71回 E: 覚えた技の タブ（この 機械に おぼえる。{ tab: { kind } }）
  // 第119回 R6: 見方（view。職業で見る）は なくした。前に おぼえた view・tab.job は 読んだ 時に すてる（職業で見る だった 人も 種類で見る に）
  learnPref() {
    try {
      const v = JSON.parse(localStorage.getItem('kizuna_learnview') || '{}');
      if (!v || typeof v !== 'object') return {};
      if ('view' in v || v.tab?.job !== undefined) {
        delete v.view;
        if (v.tab && typeof v.tab === 'object') delete v.tab.job;
        this.saveLearnPref(v);
      }
      return v;
    } catch { return {}; }
  }

  saveLearnPref(v) {
    try { localStorage.setItem('kizuna_learnview', JSON.stringify(v)); } catch { /* */ }
  }

  // 第69回: お気に入りの ならびを まとめて おくる（つかんで 動かした あと。画面の キャラにも すぐ 入れる）
  sendFavOrder(c, who, ids) {
    const list = Array.isArray(c.favorites) ? c.favorites : (c.favorites = []);
    list.splice(0, list.length, ...ids);
    this.game.net.send({ t: 'menu', action: 'favorite', who: who || 'self', op: 'order', ids });
  }

  // お気に入りを サーバーに おくる（画面の キャラにも すぐ 入れる）。もどりち: 入れた・はずした か
  // 第72回: 家族の ねがい「覚えた技からお気に入りにしても、お気に入りにならない」。
  //   ・まえは 30こ いっぱいの とき、画面は ★に しても サーバーが だまって すてていた（返事は「入れた」）
  //     → FAV_MAX こまで に ふやし、いっぱいの ときは 入れずに わけを 出す（shared/favorites.js の favApply。サーバーと おなじ きまり）
  //   ・まえは 200ミリ秒 まって 画面を つくりなおしていた。その 間に 前の 自分（self）が とどくと ★が 消え、
  //     サーバーの 新しい 自分が とどいても 画面は つくりなおさなかった（家族サーバー）
  //     → サーバーの 返事（menuRes。新しい 自分の あとに とどく）を まってから つくりなおす（menuCall）
  //   もどりちは Promise（返事が きたら true・false）
  sendFav(c, who, id, op) {
    const r = favApply(c.favorites, id, op, new Set(learnedAbilities(c)));
    if (!r.ok) {
      if (r.full) {
        toast(favFullText(id));
        this.sfx('buzz');
      }
      return Promise.resolve(false);
    }
    const list = Array.isArray(c.favorites) ? c.favorites : (c.favorites = []);
    list.splice(0, list.length, ...r.list);
    return this.menuCall({ t: 'menu', action: 'favorite', who: who || 'self', id, op }).then((res) => (res ? !!res.ok : true));
  }

  // ───── 第71回: 命令の 一覧に 出さない 技（cmdOff。shared/cmd-off.js）─────
  // 戦いの 命令の 一覧に 出る ことの ある 技か（ルーラなど フィールドだけの 技・きずな技は 出ない ので 切りかえも 出さない）
  cmdHideable(a) {
    return !!a && !a.fieldOnly && !a.hidden && a.kind !== 'bond';
  }

  // 今 命令の 一覧に 出さない ことに なっているか（同じ 名前の 技の どれかが 出さない なら 出さない。サーバーと おなじ）
  cmdHidden(c, id) {
    const off = cmdOffList(c);
    if (!off.length) return false;
    if (off.includes(id)) return true;
    const nm = abilityFor(id, c)?.name;
    return !!nm && off.some((x) => abilityFor(x, c)?.name === nm);
  }

  // 「命令の 一覧に 出す／出さない」を 切りかえる（サーバーの cmdSkill。画面の キャラにも すぐ 入れる）。もどりち: 出さない に したか
  toggleCmdOff(c, who, id) {
    const key = who || 'self';
    const hide = !this.cmdHidden(c, id);
    const nm = abilityFor(id, c)?.name;
    const same = learnedAbilities(c).filter((x) => x === id || abilityFor(x, c)?.name === nm);
    const cur = cmdOffList(c);
    this.setOffLocal(key, 'cmdOff', hide ? [...new Set([...cur, ...same])] : cur.filter((x) => !same.includes(x)));
    this.game.net.send({ t: 'menu', action: 'autoSkill', key, id, op: hide ? 'off' : 'on' });
    return hide;
  }

  // 画面の キャラ（自分・仲間）の autoOff・cmdOff を すぐ かえる（サーバーの 返事を またない）
  // 第118回 R2（M4）: 「使わない 技」は 1つ。2つの キーを いっしょに かえる（サーバーの setOffList と おなじ。field は 前の 呼び方の ため のこす）
  setOffLocal(key, field, list) {
    const g = this.game;
    const src = key === 'self' ? g.me : [...(g.party?.supports || []), ...(g.party?.wagon || [])].find((x) => x.key === key && x.owner === g.me.id);
    if (!src) return;
    src.autoOff = list.slice();
    src.cmdOff = list.slice();
  }

  // 第71回: 呪文・技の メニューで 技を えらんだ ときの 小さな まど（覚えた技・回復・回復以外・お気に入り）
  //   use: null … 「使う」を 出さない / { ok, why } … いちばん 上（カーソルも ここ。決定 2回で すぐ 使える）。使えない ときは うすく・わけ
  //   pre: 「お気に入り」の 前に 入れる 行（お気に入りの「動かす」）
  //   つぎ: お気に入りに入れる／はずす → 命令の一覧に出さない／出す（戦いに 出る 技だけ）→ やめる
  skillAsk(c, id, { use = null, pre = [] } = {}) {
    const a = abilityFor(id, c);
    const fav = (c.favorites || []).includes(id);
    const hidden = this.cmdHidden(c, id);
    // 第72回: お気に入りが いっぱい（FAV_MAX こ）の ときは 入れられない ことと わけを 出す（まえは だまって 入らなかった）
    // 第120回 R10: 呪文・技 それぞれ 16こ（その 技の まとまりで 見る）
    const full = !c.species && !fav && favFull(c.favorites, new Set(learnedAbilities(c)), id);
    // 第78回 3-6: かんたん表示は「使う／お気に入り／やめる」だけ（お気に入りの「動かす」・命令の 一覧の 切りかえを 出さない。
    //   前に 決めた ならび・命令に 出さない 技は そのまま 効く）。自分の キャラの 設定（仲間の 画面も おなじ）
    const simple = menuSimple(this.game.me);
    const items = [];
    if (use) items.push(use.ok ? { label: '使う', value: 'use' } : { label: `使う（${use.why}）`, value: 'use', disabled: true });
    if (!simple) items.push(...pre);
    if (full) items.push({ label: `★ お気に入りに入れる（${favGroup(id) === 'spell' ? '呪文' : '技'}は${FAV_MAX}個でいっぱい）`, value: 'add', disabled: true });
    else if (!c.species) items.push({ label: fav ? 'お気に入りからはずす' : '★ お気に入りに入れる', value: fav ? 'remove' : 'add' });
    // 第118回 R2（M4）: 「使わない 技」は 1つ（オートでも 自分で 選ぶ 時も 出ない）
    if (!simple && this.cmdHideable(a)) items.push({ label: hidden ? '戦いで使う' : '戦いで使わない', value: 'cmd' });
    items.push({ label: 'やめる', value: null });
    const note = [full ? favFullText(id) : '', hidden ? (simple ? '今は、戦いで使わない技にしている（詳しい表示で変えられる）。' : '今は、戦いで使わない技にしている（オートでも、自分で選ぶ時も出ない）。') : ''].filter(Boolean).join('\n');
    return this.pick(a.name, items, note ? { note: { text: note, cls: 'muted' } } : {});
  }

  // skillAsk の「お気に入り」「命令の一覧」を おこなう。もどりち: 'fav'（サーバーの 返事まで まった）・'cmd'・false（ほかの 答え）
  async doSkillAct(c, who, id, act) {
    if (act === 'add' || act === 'remove') {
      await this.sendFav(c, who, id, act);
      return 'fav';
    }
    if (act === 'cmd') {
      this.toggleCmdOff(c, who, id);
      return 'cmd';
    }
    return false;
  }

  // ───── そうび ─────
  equipView(active, who = 'self') {
    const g = this.game;
    const c = this.charOf(who) || g.me;
    const box = el('div');
    const detail = el('div', { class: 'detail' });
    const st = computeStats(c);
    const stats = el('div', { class: 'small', text: `攻撃 ${st.atk}　守備 ${st.dfn}　素早さ ${st.agi}　魔力 ${st.mag}　回復 ${st.heal}` });
    const mons = this.myMates().filter((x) => x.species).map((x) => ({ name: x.name, species: x.species }));
    // モンスターの なかまは しゅぞくで 装備できる 部位が きまる（ドラクエ5 ふう。今 何か 装備している 部位は 出す）
    const slots = c.species ? SLOTS.filter((sl) => monsterSlots(c.species).includes(sl) || c.equip?.[sl]) : SLOTS;
    // 第65回: れん金の 効果を 名前の よこに（［炎+3・追撃+5］）
    const fxTag = (id) => { const f = id ? [fxShort(fxListOf(c, id)), r88Short(id)].filter(Boolean).join('・') : ''; return f ? `<span class="muted small">［${esc(f)}］</span>` : ''; };
    const items = slots.map((sl) => ({ label: `${SLOT_NAMES[sl]}：${c.equip?.[sl] ? ITEMS[c.equip[sl]].name : 'なし'}`, html: `${SLOT_NAMES[sl]}：${c.equip?.[sl] ? rareNameHtml(c.equip[sl]) + fxTag(c.equip[sl]) : 'なし'}`, value: sl }));
    // ドラクエの「さいきょう装備」: ふくろの 中で いちばん 強い ものを まとめて 装備
    // （「みんなさいきょう装備」は だれの装備？ の 一覧に ある。whoView）
    items.push({ label: 'さいきょう装備', value: '__best' });
    // 第88回 G2班: 形を かえる 武器（鋼金暗器）を 装備して いるか、ふくろに ある とき
    const shapeSrc = shapeSource(c, g.me);
    if (shapeSrc) items.push({ label: `形を変える（${ITEMS[shapeSrc].name.split('・')[0]}）`, value: '__shape' });
    // 見た目装備（強さは かわらない。モンスターは 絵に 装備が 出ないので ない。lookView）
    if (!c.species) items.push({ label: '見た目装備', value: '__look' });
    if (c.companion) box.append(el('div', { class: 'gold small', text: `${c.name}の装備` }));
    // 魔物の 装備できる 物（リストの 下に。リストが 画面から はみ出さない ように）
    const gear = c.species ? el('div', { class: 'small muted', text: `装備できる物: ${gearText(c.species)}` }) : null;
    if (!active) {
      for (const it of items) box.append(el('div', { text: it.label }));
      box.append(stats, ...(gear ? [gear] : []));
      return box;
    }
    const m = this.mkSub({
      items,
      onMove: (it) => {
        if (it.value === '__best') detail.textContent = '袋の中から、攻撃力・守備力が一番上がる武器・よろい・たて・かぶとを選ぶ（アクセサリーはそのまま）\n何が何に変わるかを見てから、決められる';
        else if (it.value === '__look') detail.textContent = LOOK_HELP;
        else if (it.value === '__shape') detail.textContent = '武器の形を変える。その職業が持てる形だけ選べる（鍛えた回数・わくの効果はそのまま）';
        else {
          const eid = c.equip?.[it.value];
          // 第64回 ⑥c: れん金で つけた 効果（data/gear-fx.js）
          const fl = eid ? fxListOf(c, eid) : [];
          detail.textContent = eid ? `E ${ITEMS[eid].name}（装備している）${fl.length ? `\nわくの効果：${fl.map((x) => fxText(x.k, x.v)).join('・')}` : ''}\n${itemDetail(eid, mons, c)}` : '';
        }
      },
      onSelect: async (it) => {
        const slot = it.value;
        if (slot === '__look') return this.pushView(() => this.lookView(who));
        if (slot === '__shape') {
          this.sub.blur();
          const done = await this.shapeAsk(c, who);
          setTimeout(() => this.redraw(), done ? 250 : 0);
          return;
        }
        if (slot === '__best') {
          // いきなり 変えずに「何が 何に 変わるか」を 見せてから えらぶ
          this.sub.blur();
          const done = await this.bestEquipAsk(who);
          setTimeout(() => this.redraw(), done ? 250 : 0);
          return;
        }
        this.sub.blur();
        const changed = await this.pickGear(c, who, slot);
        // おなじ 部位に カーソルを おいた まま つくりなおす
        setTimeout(() => this.redraw(), changed ? 200 : 0);
      },
    });
    box.append(m.root, stats, ...(gear ? [gear] : []), detail);
    return box;
  }

  // 第88回 G2班: 形を かえる 武器の 形を えらぶ（持てない 形は えらべない）。かえたら true
  async shapeAsk(c, who) {
    const src = shapeSource(c, this.game.me);
    if (!src) return false;
    const cur = ITEMS[src];
    const worn = c.equip?.weapon === src;
    const rows = shapeForms(src).map((f) => {
      const nid = shapeTarget(src, f);
      const it = ITEMS[f];
      const can = !!nid && canEquipChar(c, nid);
      const now = worn && f === (cur.base || src);
      const cat = it.formCat ? `${it.formCat}・${WEAPON_CAT_NAMES[it.cat]}と同じ` : WEAPON_CAT_NAMES[it.cat] || '';
      return { label: `${it.form}（${cat}）${now ? '　今の形' : can ? '' : '　持てない'}`, value: f, disabled: now || !can };
    });
    rows.push({ label: 'やめる', value: null });
    const note = { text: worn ? `今：${cur.name}` : `袋の${cur.name}を、選んだ形にして装備する`, cls: 'muted' };
    const pick = await this.pick(`${cur.name.split('・')[0]}の形を変える`, rows, { note });
    if (!pick) return false;
    const r = await this.menuCall({ t: 'menu', action: 'shapeShift', who, to: pick });
    return !!r?.ok;
  }

  // 1つの 部位を えらぶ まど。出すのは その 人が 装備できる 物だけ（ふくろの 物と、ほかの 仲間が 装備している 物。shared/equip-plan.js の gearChoices）。
  // ならびは「入手順」（ふくろの じゅん）か「強さ順」（みんなさいきょう装備と おなじ くらべかた。いちばん 上が さいきょう装備で えらぶ 物）。
  // 上の ボタンか 左右で 切りかえ（この 端末に おぼえる）。「外す」「やめる」は いつも 下。
  // 仲間が 装備している 物を えらぶと「装備を入れかえる？」→ はい で 入れかえ（サーバーの swapEquip）。
  // 1つの 物を 2行で: 名前 ／ 変わる 強さ（上がる ものも 下がる ものも。いつも おなじ じゅん）。変えたら true
  async pickGear(c, who, slot) {
    const g = this.game;
    const cur = c.equip?.[slot] || null;
    const before = computeStats(c);
    const changes = (id) => statChanges(before, computeStats({ ...c, equip: { ...(c.equip || {}), [slot]: id } }));
    // 第64回: 1行に 装備 そのものの 強さ（白）と 今の 装備との 差（色）。強い 上から 3つに「おすすめ」
    const own = (id) => gearOwnStats(c, slot, id);
    // 第76回: きたえた・れん金の 物は 強さの よこに「もと+68」（きたえる 前の 強さ。shared/gear-base.js）。
    // 今は 弱いが もとの 強さが 今の 装備より 上の 物に「もとが強い」（きたえると 強く なるかも）
    const row = (nameHtml, tag, id, rec = false, baseUp = false) => `<span class="eq-nm">${nameHtml}${tag ? `<span class="tag eq-tag">${esc(tag)}</span>` : ''}${rec ? '<span class="tag eq-rec">おすすめ</span>' : ''}${baseUp ? '<span class="tag eq-baseup">もとが強い</span>' : ''}</span><span class="eq-sc">${gearRowHtml(own(id), changes(id), id && hasBoost(c, id) ? gearOwnBase(c, slot, id) : null)}</span>`;
    // 自分と 仲間（パーティー・馬車）が 装備している 物も 候補（入れかえ）
    const others = this.teamChars().filter((m) => m.key !== who);
    const nameOf = (key) => others.find((m) => m.key === key)?.char.name || '';
    const choices = gearChoices(c, slot, g.me, others);
    // おすすめ: 今の 装備より 強い 物の 上から 3つ（ふくろの 物だけ。同じ 物は 1つと 数える）
    const curScore = gearScore(c, slot, cur);
    const recs = new Set(sortGearChoices(choices, 'power').filter((x) => !x.from && x.id !== cur && x.score > curScore).slice(0, 3).map((x) => x.id));
    const baseUp = new Set(choices.filter((x) => x.id !== cur && x.score <= curScore && baseStronger(c, slot, cur, x.id)).map((x) => x.id));
    let mode = gearSortPref();
    const rank = gotRank(g.me);
    const rows = () => {
      const opts = sortGearChoices(choices, mode, { rank, old: gotOldPref() }).map((x) => (x.from
        ? { html: row(rareNameHtml(x.id), `${nameOf(x.from)}が装備中`, x.id, false, baseUp.has(x.id)), value: `swap:${x.from}`, cls: 'eq-opt eq-swap' }
        : { html: row(rareNameHtml(x.id), x.n > 1 ? `×${x.n}` : '', x.id, recs.has(x.id), baseUp.has(x.id)), value: x.id, cls: 'eq-opt' }));
      if (!opts.length) opts.push({ header: true, label: '装備できる物を持っていない', cls: 'eq-none' });
      if (cur) opts.push({ html: row(esc('外す'), '', null), value: '__off', cls: 'eq-opt' });
      opts.push({ label: 'やめる', value: null });
      return opts;
    };
    // 入手順・強さ順の 切りかえ（候補が 2つ いじょうの とき。切りかえたら カーソルは いちばん 上）
    const keys = Object.keys(GEAR_SORTS);
    let chips = null;
    const setMode = (k, m) => {
      if (!GEAR_SORTS[k] || (k === mode && k !== 'got')) return;
      if (k === mode) setGotOldPref(!gotOldPref()); // 第144回: 入手順を もう一度 選ぶと 逆
      mode = k;
      setGearSortPref(k);
      this.sfx('cursor');
      for (const b of chips?.querySelectorAll('.btn') || []) {
        b.classList.toggle('on', b.dataset.k === mode);
        b.textContent = b.dataset.k === 'got' && mode === 'got' ? gotLabel(GEAR_SORTS.got) : GEAR_SORTS[b.dataset.k];
      }
      m.setItems(rows(), false);
      m.root.scrollTop = 0;
      // 第106回: くらべる まども カーソルの 物に（前は 切りかえる 前の 物の まま だった）
      onMove(m.current);
    };
    const head = choices.length > 1 ? (m) => (chips = el('div', { class: 'tabs sort-tabs gear-sort' },
      el('span', { class: 'small muted', text: '並び' }),
      ...keys.map((k) => el('button', { class: `btn ${k === mode ? 'on' : ''}`, 'data-k': k, text: k === 'got' && mode === 'got' ? gotLabel(GEAR_SORTS.got) : GEAR_SORTS[k], onclick: (e) => { e.stopPropagation(); setMode(k, m); } })),
      // 左右の キー（スマホは ウインドウの 十字キー）でも 切りかえられる
      // 第106回: コントローラーは L・R（左右は 1画面）
      g.input.pad?.on ? el('span', { class: 'tab-hint', text: 'L・Rで切り替え' }) : !g.input.touch || g.input.padOn ? el('span', { class: 'tab-hint', text: '◀▶で切り替え' }) : null)) : null;
    const onSide = head ? (d, m) => setMode(keys[(keys.indexOf(mode) + d + keys.length) % keys.length], m) : null;
    // 第64回: くらべる まど（今の 装備 → えらんでいる 物。どちらも 装備 そのものの 強さ）
    // 第76回: 大きな まどに（よこ画面は 右・たて画面は 下）。今の 強さと もとの 強さ・同じだけ きたえると（client/ui/equip-compare.js）
    // 第106回: コントローラーの 時は 右スティックの 上下で スクロール（preview）・L2・R2 で らん（両方・今だけ・もとだけ。EQC_VIEWS）
    const foot = el('div', { class: 'eq-compare', 'data-preview': '' });
    let eqcView = 0;
    let lastIt = null;
    const onMove = (it) => {
      lastIt = it;
      const v = it?.value;
      const id = typeof v === 'string' && v.startsWith('swap:') ? others.find((x) => `swap:${x.key}` === v)?.char.equip?.[slot] : v === '__off' ? null : v;
      const top = foot.scrollTop;
      foot.innerHTML = equipCompareHtml(c, slot, cur, v === null || v === undefined ? undefined : v === '__off' ? null : id && ITEMS[id] ? id : undefined, EQC_VIEWS[eqcView][0]);
      if (g.input.pad?.on) foot.insertAdjacentHTML('beforeend', `<div class="eqc-view">L2・R2：らん（${EQC_VIEWS.map(([, n], i) => (i === eqcView ? `<b>${n}</b>` : n)).join('・')}）／右スティック：上下</div>`);
      foot.scrollTop = top;
    };
    const onWide = (d) => {
      eqcView = (eqcView + d + EQC_VIEWS.length) % EQC_VIEWS.length;
      this.sfx('cursor');
      onMove(lastIt);
    };
    // スマホ（タッチ）は 1回目の タップで くらべる まどに 出して、もう一度で 装備（くらべてから 決められる）
    const touch = !!g.input.touch;
    const title = `${c.companion ? c.name + 'の' : ''}${SLOT_NAMES[slot]}を選ぶ（今：${cur ? ITEMS[cur].name : 'なし'}）`;
    const pick = await this.pick(title, rows(), { wide: true, big: true, tapConfirm: touch, list: true, note: touch ? { text: 'タップで比べる・もう一度タップで装備', cls: 'info' } : null, cls: 'eq-pick', head, onSide, onTab: onSide, onWide, preview: foot, onMove, foot });
    if (!pick) return false;
    if (pick === '__off') {
      g.net.send({ t: 'menu', action: 'unequip', slot, who });
      return true;
    }
    if (pick.startsWith('swap:')) {
      const m = others.find((x) => `swap:${x.key}` === pick);
      const id = m?.char.equip?.[slot];
      if (!id) return false;
      // 相手は 自分の 今の 装備を 受けとる（装備できない ときは ふくろへ）
      const back = !!cur && canEquipChar(m.char, cur);
      const body = el('div', { class: 'eq-swap-body' },
        el('div', { text: `${c.name}：${cur ? ITEMS[cur].name : 'なし'} → ${ITEMS[id].name}` }),
        el('div', { text: `${m.char.name}：${ITEMS[id].name} → ${back ? ITEMS[cur].name : 'なし'}` }),
        ...(cur && !back ? [el('div', { class: 'muted small', text: `（${ITEMS[cur].name}は${m.char.name}には装備できないので、袋にしまう）` })] : []));
      const ok = await this.pick(`${m.char.name}が装備している。\n装備を入れ替える？`, [{ label: 'はい', value: 'yes' }, { label: 'いいえ', value: null }], { body, cls: 'eq-swap-pop' });
      if (ok !== 'yes') return false;
      g.net.send({ t: 'menu', action: 'swapEquip', slot, who, from: m.key });
      return true;
    }
    g.net.send({ t: 'menu', action: 'equip', id: pick, who });
    return true;
  }

  // ───── 見た目装備（強さは かわらない。shared/look-equip.js）─────
  // 部位ごとに「今の装備と同じ」「装備なし」「持っている 装備」から えらぶ。上に 見本（まえ・よこ）
  lookView(who = 'self') {
    const g = this.game;
    const c = this.charOf(who) || g.me;
    const box = el('div', { class: 'look-view' });
    box.append(el('div', { class: 'gold small', text: `${c.name}の見た目装備` }), this.lookPreview(c, shownEquip(c)));
    const items = LOOK_SLOTS.map((sl) => ({ html: `<span class="muted">${SLOT_NAMES[sl]}：</span>${esc(this.lookName(c, sl))}`, value: sl }));
    items.push({ label: '全部今の装備と同じにする', value: '__reset', disabled: !c.lookEquip });
    const detail = el('div', { class: 'detail', text: LOOK_HELP });
    const m = this.mkSub({
      items,
      onMove: (it) => { detail.textContent = it.value === '__reset' ? '見た目を、全部本当の装備と同じにもどす' : LOOK_HELP; },
      onSelect: async (it) => {
        this.sub.blur();
        if (it.value === '__reset') await this.menuCall({ t: 'menu', action: 'lookEquip', who, slot: 'all', id: null });
        else await this.pickLook(c, who, it.value);
        // おなじ 行に カーソルを おいた まま つくりなおす（新しい 見た目は 返事の 前に とどいている）
        this.redraw();
      },
    });
    box.append(m.root, detail);
    return box;
  }

  // 見た目装備の 部位の 今の ようす（「今の装備と同じ（鉄の剣）」「装備なし」「はがねの剣」）
  lookName(c, slot) {
    const v = c.lookEquip?.[slot];
    if (v === LOOK_NONE) return '装備なし';
    if (v && ITEMS[v]?.type === slot) return ITEMS[v].name;
    const real = c.equip?.[slot];
    return `今の装備と同じ（${real ? ITEMS[real].name : 'なし'}）`;
  }

  // 見本（まえ と よこ）。eq … 見せる 装備
  lookPreview(c, eq, cls = '') {
    const live = this.lookLive || (this.lookLive = heroPreview(64));
    const row = el('div', { class: `look-pv ${cls}` });
    for (const dir of ['down', 'left']) {
      const cv = el('canvas', { class: 'look-big hero-cv', width: PREVIEW_W, height: PREVIEW_H });
      const x = cv.getContext('2d');
      x.imageSmoothingEnabled = false;
      const draw = () => { x.clearRect(0, 0, PREVIEW_W, PREVIEW_H); live.draw(x, { look: c.look, job: c.job, eq, dir }); };
      draw();
      row.append(cv);
      // 立って 息を する・まばたき（画面から きえたら とめる）
      const timer = setInterval(() => { if (cv.isConnected) draw(); else clearInterval(timer); }, 60);
    }
    return row;
  }

  // 1つの 部位の 見た目を えらぶ まど。カーソルを うごかすと 見本が かわる。かえたら true
  //   えらべる 物は 持っている 物（ふくろ と、自分・仲間が 装備している 物）。職業の きまりは 関係ない
  async pickLook(c, who, slot) {
    const g = this.game;
    const ids = lookChoices(slot, g.me, this.teamChars().map((m) => m.char));
    const v0 = c.lookEquip?.[slot];
    const cur = v0 === LOOK_NONE ? LOOK_NONE : v0 && ITEMS[v0]?.type === slot ? v0 : 'same';
    const real = c.equip?.[slot];
    const mark = (v) => (v === cur ? '<span class="tag eq-tag">今</span>' : '');
    // 第144回: ならびかえ（入手順・レア度順・種類順・あいうえお順。上の ボタン・左右・L・R。もう一度 おすと 逆）
    let mode = LOOK_SORTS.includes(lookSortPref()) ? lookSortPref() : 'got';
    let rev = false;
    const rank = gotRank(g.me, baseItemId);
    const rows = () => [
      { html: `<span class="eq-nm">今の装備と同じ<span class="muted small">（${esc(real ? ITEMS[real].name : 'なし')}）</span>${mark('same')}</span>`, value: 'same', cls: 'look-opt' },
      { html: `<span class="eq-nm">装備なし${mark(LOOK_NONE)}</span>`, value: LOOK_NONE, cls: 'look-opt' },
      ...(ids.length ? [] : [{ header: true, label: `${SLOT_NAMES[slot]}を持っていない`, cls: 'eq-none' }]),
      ...sortGearList(ids, mode, { rank, rev: mode === 'got' ? gotOldPref() : rev }).map((id) => ({ html: `<span class="eq-nm">${rareNameHtml(id)}${mark(id)}</span>`, value: id, cls: 'look-opt' })),
      { label: 'やめる', value: null },
    ];
    const eqFor = (v) => shownEquip({ equip: c.equip || {}, lookEquip: { ...(c.lookEquip || {}), [slot]: v === 'same' ? undefined : v } });
    const pv = el('div', { class: 'look-pv-box' });
    const show = (v) => {
      pv.innerHTML = '';
      pv.append(this.lookPreview(c, eqFor(v), 'small'));
    };
    show(cur);
    const label = (k) => (k !== mode ? SORT_NAMES[k] : k === 'got' ? gotLabel(SORT_NAMES[k]) : `${SORT_NAMES[k]} ${rev ? '▲' : '▼'}`);
    const chips = el('div', { class: 'tabs sort-tabs look-sort' });
    const setMode = (k, m, side = false) => {
      if (k === mode && !side) {
        if (k === 'got') setGotOldPref(!gotOldPref());
        else rev = !rev;
      } else rev = false;
      mode = k;
      setLookSortPref(k);
      this.sfx('cursor');
      for (const b of chips.querySelectorAll('.btn')) {
        b.classList.toggle('on', b.dataset.k === mode);
        b.textContent = label(b.dataset.k);
      }
      m.setItems(rows(), false);
      m.root.scrollTop = 0;
      show(m.current?.value || cur);
    };
    const head = (m) => {
      if (ids.length < 2) return pv;
      chips.append(...LOOK_SORTS.map((k) => el('button', { class: `btn ${k === mode ? 'on' : ''}`, 'data-k': k, text: label(k), onclick: (e) => { e.stopPropagation(); setMode(k, m); } })));
      return el('div', {}, pv, chips);
    };
    const onSide = ids.length < 2 ? null : (d, m) => setMode(LOOK_SORTS[(LOOK_SORTS.indexOf(mode) + d + LOOK_SORTS.length) % LOOK_SORTS.length], m, true);
    const pick = await this.pick(`${c.companion ? c.name + 'の' : ''}${SLOT_NAMES[slot]}の見た目を選ぶ`, rows(), {
      wide: true, cls: 'look-pick', start: cur, head, list: true, onSide, onTab: onSide,
      onMove: (it) => { if (it.value) show(it.value); },
    });
    if (!pick || pick === cur) return false;
    const r = await this.menuCall({ t: 'menu', action: 'lookEquip', who, slot, id: pick === 'same' ? null : pick });
    return !!r?.ok;
  }

  // 自分と 自分の 仲間（パーティー・馬車）。装備の 入れかえで 使う
  teamChars() {
    return [{ key: 'self', char: this.game.me }, ...this.myMates().map((x) => ({ key: x.key, char: this.charOf(x.key) })).filter((m) => m.char)];
  }

  // さいきょう装備で きめる じゅんばん（サーバーの ownTeamChars と おなじ: 戦う 仲間を ならびの じゅんに → 馬車の 仲間）
  bestTeam() {
    const g = this.game;
    const mine = (list) => (list || []).filter((x) => x.owner === g.me.id && x.kind !== 'family')
      .map((x) => ({ key: x.key, char: this.charOf(x.key) })).filter((m) => m.char);
    return bestTeamOrder({ key: 'self', char: g.me }, mine(g.party?.supports), mine(g.party?.wagon), g.me.selfPos);
  }

  // さいきょう装備: 何が 何に 変わるかを 見せてから「これにする／変えない」（shared/equip-plan.js）。変えたら true
  async bestEquipAsk(who) {
    const g = this.game;
    const all = who === 'all';
    const team = all ? this.bestTeam() : [{ key: who, char: this.charOf(who) || g.me }];
    const plan = bestEquipPlan(team, g.me);
    if (!plan.length) {
      await this.pick(all ? 'みんな、もういちばん強い装備をしている。\n（変わる物はない）' : `${team[0].char.name}は、もういちばん強い装備をしている。\n（変わる物はない）`, [{ label: 'もどる', value: null }]);
      return false;
    }
    const body = el('div', { class: 'bp-body scroll' });
    for (const p of plan) {
      const sec = el('div', { class: 'bp-who' }, el('div', { class: 'bp-name', text: p.name }));
      // 武器：鉄の剣 → はがねの剣
      for (const x of p.changes) {
        sec.append(el('div', { class: 'bp-ch' }, el('span', { class: 'k', text: `${SLOT_NAMES[x.slot]}：` }),
          el('span', { class: 'from', text: x.from ? ITEMS[x.from].name : 'なし' }), el('span', { class: 'ar', text: '→' }), el('span', { class: 'to', text: ITEMS[x.to].name })));
      }
      // 強さ: 上がる ものも 下がる ものも
      sec.append(el('div', { class: 'bp-st', html: statChangesHtml(statChanges(p.before, p.after)) }));
      body.append(sec);
    }
    const ok = await this.pick(all ? 'みんなをさいきょう装備にすると、こう変わる' : `${team[0].char.name}をさいきょう装備にすると、こう変わる`,
      [{ label: 'これにする', value: 'ok' }, { label: '変えない', value: null }], { wide: true, cls: 'bp-pop', body });
    if (ok !== 'ok') return false;
    g.net.send({ t: 'menu', action: 'bestEquip', who });
    return true;
  }

  // ───── つよさ ─────
  // 読む だけの 画面（「もどる」と、上下で スクロール）
  readOnly(box) {
    this.mkSub({ items: [{ label: 'もどる', value: 'back' }], list: false, onSelect: () => this.back() });
    padScroll(this.sub, { ys: () => scrollerOf(box) || this.main });
    box.append(this.sub.root);
    return box;
  }

  statusView(who = 'self', active = false) {
    const c = this.charOf(who) || this.game.me;
    const st = computeStats(c);
    const box = el('div');
    // レベルは 180まで（stats.js の MAX_LEVEL。第111回 L班で 150 → 180）
    const next = c.level >= MAX_LEVEL ? null : expForLevel(c.level + 1) - (c.exp || 0);
    const kind = c.species ? `${MONSTERS[c.species]?.name || ''}（モンスター）` : jobLabel(c.job, c);
    box.append(el('h3', { text: `${c.name}　${kind}` }));
    const kv = (k, v, cls = '') => el('div', { class: 'kv' }, el('span', { class: 'k', text: k }), el('span', { class: cls, text: String(v) }));
    box.append(el('div', { class: 'twocol' },
      kv('レベル', c.level), kv('次のレベルまで', next === null ? `最大（Lv${MAX_LEVEL}）` : Math.max(0, next)),
      kv('HP', `${Math.max(0, c.hp)}/${st.maxHp}`), kv('MP', `${c.mp}/${st.maxMp}`),
      kv('力', st.str), kv('身の守り', st.def),
      kv('素早さ', st.agi), kv('攻撃魔力', st.mag),
      kv('回復魔力', st.heal), c.companion ? kv('作戦', TACTICS[c.tactics]?.name || '') : kv('ゴールド', c.gold),
      kv('攻撃力', st.atk, 'gold'), kv('守備力', st.dfn, 'gold')));
    if (c.species) {
      const f = MONSTER_FRIENDS[c.species];
      const learnList = el('div', { style: { marginTop: '0.6em' } }, el('div', { class: 'gold small', text: '覚える技（レベル）' }));
      for (const [l, id] of f?.learn || []) learnList.append(el('div', { class: `small ${c.level >= l ? 'good' : 'muted'}`, text: `Lv${l}　${ABILITIES[id]?.name || id}` }));
      // 第43回 B: 系統の おうぎ（Lv30・45・60。data/abilities-ougi.js）
      for (const [l, id] of ougiLearn(MONSTERS[c.species]?.race)) learnList.append(el('div', { class: `small ${c.level >= l ? 'good' : 'muted'}`, text: `Lv${l}　${ABILITIES[id]?.name || id}（おうぎ）` }));
      box.append(learnList, el('div', { class: 'small', style: { marginTop: '0.4em' }, text: `装備できる物: ${gearText(c.species)}` }), el('div', { class: 'detail', text: f?.note || '' }));
    } else {
      const jobs = el('div', { style: { marginTop: '0.6em' } }, el('div', { class: 'gold small', text: '職業レベル（勝った戦いの数で上がる）' }));
      for (const j of ALL_JOBS) {
        const info = c.jobs?.[j];
        if (!info) continue;
        const lt = jobLevelText(c, j);
        jobs.append(el('div', { class: 'kv small' },
          el('span', { class: j === c.job ? 'good' : '', text: `${jobLabel(j, c)}${JOBS[j].tier ? `（${TIER_NAMES[JOBS[j].tier]}）` : ''}` }),
          el('span', { class: lt.cls, text: lt.text })));
      }
      // 第38回 B: しょうごう・職業の試練の とちゅう（client/ui/job-trials.js）
      const tb = trialStatusBox(c, !c.companion);
      if (tb) jobs.append(tb);
      box.append(jobs, el('div', { class: 'detail', text: '1回の攻撃で終わってしまう戦いでは、職業の修行は半分しか進まない。' }));
      // 第112回 B班: 今 ついて いる 職業の ボーナスの 合計（1つの 一覧。わけの 言葉は 出さない。client/ui/job-bonus-view.js）
      const bb = nowBonusBox(c);
      if (bb) box.append(bb);
      // ひみつのダンジョンの 最高の 階（自分の キャラだけ。仲間には ない）
      const sd = sdRecordOf(c);
      if (sd.best > 0) box.append(el('div', { class: 'kv small' }, el('span', { class: 'k', text: 'ひみつのダンジョン' }), el('span', { class: 'gold', text: `最高は地下${sd.best}階` })));
    }
    // 素早さの 差は すこしだけ（shared/battle.js の ATB）。第135回 F4班:「約◯秒ごとに順番が来る」は、技の 動きや 待ち時間で
    //   本当の 戦いと 大きく ちがうので 書かない
    const speedNote = el('div', { class: 'detail', text: '素早さが高い人から、先に動く\n強化の技がなければ、行動の回数はほとんど同じ（一番速い人でも、約7回に1回、1回多く動けるくらい）。ピオリムなどの効き目は約1.25倍' });
    box.append(speedNote);
    // 第50回 C: コントローラーの 上下で 画面を スクロール
    return active ? this.readOnly(box) : box;
  }

  // ───── つよさ（全員を 一覧で くらべる） ─────
  allStatusView(active = false) {
    const g = this.game;
    const p = g.party || {};
    const cols = [];
    const add = (x, st, kind) => cols.push({
      name: x.name, level: x.level, hp: x.hp, mp: x.mp, maxHp: st.maxHp ?? x.maxHp, maxMp: st.maxMp ?? x.maxMp, st, kind,
      face: faceURL({ look: x.look, job: x.job, eq: shownEquip(x), mon: colorMon(x.species, x.color) }),
    });
    add(g.me, computeStats(g.me), jobLabel(g.me.job, g.me));
    for (const m of this.myMates()) {
      const c = this.charOf(m.key);
      if (c) add(m, computeStats(c), `${m.wagon ? '馬車・' : ''}${m.species ? MONSTERS[m.species]?.name || '' : jobLabel(m.job, m)}`);
    }
    // 家族（パーティーの ほかの 人）と その なかま、ゲスト
    for (const m of p.members || []) if (m.sid !== g.sid && m.st) add(m, m.st, jobLabel(m.job, m));
    for (const m of p.supports || []) if (m.owner !== g.me.id && m.st) add(m, m.st, m.species ? MONSTERS[m.species]?.name || '' : jobLabel(m.job, m));
    for (const m of p.guests || []) if (m.st) add(m, m.st, jobLabel(m.job, m));
    const rows = [
      ['レベル', (x) => x.level],
      ['HP', (x) => x.maxHp, (x) => `${Math.max(0, x.hp)}/${x.maxHp}`],
      ['MP', (x) => x.maxMp, (x) => `${Math.max(0, x.mp)}/${x.maxMp}`],
      ['力', (x) => x.st.str], ['身の守り', (x) => x.st.def], ['素早さ', (x) => x.st.agi],
      ['攻撃魔力', (x) => x.st.mag], ['回復魔力', (x) => x.st.heal],
      ['攻撃力', (x) => x.st.atk], ['守備力', (x) => x.st.dfn],
    ];
    const table = el('table', { class: 'allstat' });
    const head = el('tr', {}, el('th'));
    for (const x of cols) head.append(el('th', {}, el('img', { class: 'face', src: x.face, alt: '' }), el('div', { class: 'nm', text: x.name }), el('div', { class: 'jb', text: x.kind })));
    table.append(head);
    for (const [label, val, show] of rows) {
      const vals = cols.map(val);
      const best = cols.length > 1 ? Math.max(...vals) : null;
      const tr = el('tr', {}, el('th', { text: label }));
      cols.forEach((x, i) => tr.append(el('td', { class: vals[i] === best ? 'gold' : '', text: String(show ? show(x) : vals[i]) })));
      table.append(tr);
    }
    const box = el('div');
    const wrap = el('div', { class: 'allstat-wrap' }, table);
    box.append(el('h3', { text: '全員の強さ' }), wrap,
      el('div', { class: 'detail', text: '黄色は、その強さが一番高い人。' }));
    if (active) {
      this.mkSub({ items: [{ label: 'もどる', value: 'back' }], list: false, onSelect: () => this.back() });
      // 第50回 C: コントローラーの 上下で 画面を、左右で よこに 長い 表を スクロール
      padScroll(this.sub, { ys: () => scrollerOf(box) || this.main, xs: wrap });
      box.append(this.sub.root);
    }
    return box;
  }

  // ───── なかま ─────
  partyView(active) {
    const g = this.game;
    const p = g.party;
    const box = el('div');
    const iAmLeader = p?.leader === g.sid;
    const rows = [];
    const face = (x) => el('img', { class: 'face', src: faceURL({ look: x.look, job: x.job, eq: shownEquip(x), mon: colorMon(x.species, x.color) }), alt: '' });
    const row = (x, name, tag, cls = '') => el('div', { class: 'kv party-row' }, el('span', { class: cls }, face(x), name), el('span', { class: 'small muted', text: tag }));
    // ならびの じゅん（リーダーが きめる。先頭ほど 敵に ねらわれやすい）
    const memRows = (p?.members || []).map((m) => row(m, `${m.sid === p.leader ? '★' : ''}${m.name}（${jobLabel(m.job, m)} Lv${m.level}）`, `HP ${m.hp}/${m.maxHp}`, m.sid === p.leader ? 'gold' : ''));
    const supRows = (p?.supports || []).map((s) => {
      const kind = s.species ? `${MONSTERS[s.species]?.name}${s.plus ? `＋${s.plus}` : ''} Lv${s.level}` : `${jobLabel(s.job, s)} Lv${s.level}`;
      return row(s, `${s.name}（${kind}）`, s.family ? '家族サポート' : s.species ? 'モンスター' : '仲間');
    });
    const pos = Math.max(0, Math.min(supRows.length, p?.selfPos || 0));
    rows.push(...supRows.slice(0, pos), ...memRows, ...supRows.slice(pos));
    rows.forEach((r, i) => r.firstChild.prepend(el('span', { class: 'ord', text: `${i + 1}` })));
    for (const gu of p?.guests || []) rows.push(row(gu, gu.name, 'ゲスト'));
    // 馬車（リーダーの もの。ui/wagon.js）
    if (p?.wagon) {
      rows.push(el('div', { class: 'small gold', style: { marginTop: '0.4em' }, text: `馬車（${p.wagon.length}人）` }));
      for (const w of p.wagon) rows.push(row(w, `${w.name}（${w.species ? MONSTERS[w.species]?.name : jobLabel(w.job, w)} Lv${w.level}）`, w.hp > 0 ? `HP ${w.hp}/${w.maxHp}` : '死んでいる'));
    }
    box.append(...rows);
    if (!active) {
      box.append(el('div', { class: 'detail', text: `遊んでいる家族をパーティーにさそえる。仲間はルミナの町の酒場で探したり入れ替えたりできる。\n近くにいる仲間は一緒に戦う。離れている仲間も、戦っている場所へかけつけると、途中から参加できる。\n「並びを変える」で順番を変えられる（先頭ほど敵にねらわれやすい）。${g.me.wagon ? '\n「総入れ替え」で、戦う仲間（1〜4番目）と馬車の仲間（5〜8番目）をまとめて決められる。' : ''}` }));
      return box;
    }
    const acts = [];
    // 総入れかえ（1〜4番目が 戦う 仲間、5〜8番目が 馬車。ui/wagon.js）
    const mates = (g.me.partyKeys || []).length + (g.me.wagonKeys || []).length;
    if (g.me.wagon && (iAmLeader || !p) && mates) acts.push({ label: '総入れ替え', value: { a: 'arrange' } });
    if (iAmLeader && (p?.supports?.length || 0) >= 1) acts.push({ label: '並びを変える', value: { a: 'order' } });
    if (g.me.wagon) acts.push({ label: '馬車', value: { a: 'wagon' } });
    const others = (g.players || []).filter((x) => x.sid !== g.sid && x.partyId !== p?.id && !x.away);
    if (iAmLeader) for (const o of others) acts.push({ label: `${o.name}をさそう`, value: { a: 'invite', sid: o.sid } });
    if (iAmLeader) for (const s of p?.supports || []) acts.push({ label: `${s.name}に酒場で待っていてもらう`, value: { a: 'dismiss', key: s.key, name: s.name } });
    if (iAmLeader) for (const m of p?.members || []) if (m.sid !== g.sid) acts.push({ label: `${m.name}をリーダーにする`, value: { a: 'leader', sid: m.sid } });
    if (!iAmLeader && p) acts.push({ label: g.follow ? 'リーダーについていくのをやめる' : 'リーダーについていく（自動）', value: { a: 'follow' } });
    if ((p?.members.length || 1) > 1) acts.push({ label: 'パーティーをぬける', value: { a: 'leave' } });
    if (!acts.length) acts.push({ label: '（今遊んでいる家族はいないみたい）', value: null, disabled: true });
    const m = this.mkSub({
      items: acts,
      onSelect: async (it) => {
        const v = it.value;
        if (!v) return;
        // 馬車: 上に のせる（もどる で この リストの「馬車」に もどる）
        if (v.a === 'wagon') return this.pushView(() => wagonMenuView(this, true));
        if (v.a === 'arrange') {
          if (!wagonHereClient(g)) {
            toast('馬車は入り口で待っている。\n（洞窟や塔の中では乗り換えられない）');
            this.sfx('buzz');
            return;
          }
          this.sub.blur();
          const r = await menuArrange(this);
          // あたらしい ならびを 上から 見せる
          if (r) setTimeout(() => { if (this.root) this.main.scrollTop = 0; }, 300);
        } else if (v.a === 'order') {
          this.sub.blur();
          const order = await this.pickOrder();
          if (order) g.net.send({ t: 'menu', action: 'order', order });
        } else if (v.a === 'follow') {
          g.follow = !g.follow;
          toast(g.follow ? 'リーダーについていきます' : '自分で歩きます');
        } else if (v.a === 'dismiss') {
          this.sub.blur();
          const ok = await confirmBox(g.input, `${v.name}にルミナの町の酒場で待っていてもらう？\n（酒場でまた連れていけるよ）`, 'はい', 'いいえ', this.sfx);
          if (ok) g.net.send({ t: 'party', action: 'dismiss', key: v.key });
        } else g.net.send({ t: 'party', action: v.a, sid: v.sid, key: v.key });
        // カーソルは えらんだ ところの まま
        setTimeout(() => this.redraw(), 250);
      },
    });
    box.append(el('div', { style: { marginTop: '0.5em' } }, m.root));
    return box;
  }

  // ドラクエの ならびかえ: 1番目から じゅんに えらぶ（人の まとまりは いっしょに うごく）
  async pickOrder() {
    const p = this.game.party;
    const people = (p?.members || []).map((m) => m.name).join('・') || this.game.me.name;
    const pool = [{ label: people, value: 'self' }, ...(p?.supports || []).map((s) => ({ label: s.name, value: s.key }))];
    const order = [];
    while (pool.length > 1) {
      const v = await this.pick(`${order.length + 1}番目はだれにする？（先頭ほど敵にねらわれやすい）`, [...pool, { label: 'やめる', value: null }]);
      if (!v) return null;
      order.push(v);
      pool.splice(pool.findIndex((x) => x.value === v), 1);
    }
    order.push(pool[0].value);
    return order;
  }

  // ───── ずかん ─────
  zukanView(active) {
    const c = this.game.me;
    const bs = c.bestiary || {};
    const kills = c.kills || {};
    const order = zukanOrder();
    const st = (sp) => {
      const b = bs[sp] || {};
      const friend = (b.friend || 0) > 0;
      const bred = (b.bred || 0) > 0;
      return { seen: (b.seen || 0) > 0 || (kills[sp] || 0) > 0 || friend || bred, friend, bred, kills: kills[sp] || 0, raw: b };
    };
    const box = el('div', { class: active ? 'zukan-box' : '' });
    const count = (k) => order.filter((sp) => st(sp)[k]).length;
    box.append(el('div', { class: 'small gold', text: `見つけた ${count('seen')}/${order.length}　仲間にした ${count('friend')}　配合で生んだ ${count('bred')}` }));
    if (!active) {
      box.append(el('div', { class: 'detail', text: '出会ったモンスターがのる図鑑。\n仲間にしたモンスターや、配合で生まれたモンスターも記録される。\n「仲間になりやすさ」は4段階。魔物使いやモンスターマスターがいると、もっと仲間になりやすい。\n配合でしか生まれないモンスターもいるらしい…' }));
      return box;
    }
    const detail = el('div', { class: 'detail zukan-detail' });
    const showMon = (sp) => {
      detail.innerHTML = '';
      detail.scrollTop = 0;
      const M = MONSTERS[sp];
      if (!M) return;
      const s = st(sp);
      const cv = makeCanvas(1, 1);
      const paint = (src) => {
        cv.width = src.width;
        cv.height = src.height;
        const x = ctxOf(cv);
        x.drawImage(src, 0, 0);
        if (s.seen) return;
        // まだ であって いない: かげだけ
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = '#2a2440';
        x.fillRect(0, 0, cv.width, cv.height);
      };
      paint(monsterCanvas(sp, 0));
      monInto(sp, cv, paint);
      cv.className = 'zukan-mon';
      detail.append(cv);
      if (!s.seen) {
        detail.append(el('div', { class: 'gold', text: '？？？' }));
        if (M.breedOnly) detail.append(el('div', { class: 'small', text: `${EVOLVE_FROM[sp] ? '進化で会えるらしい…' : '配合で生まれるらしい…'}\nヒント: ${recipeHint(sp, MONSTERS)}${evolveNote(sp) ? `\n（${evolveNote(sp)}）` : ''}` }));
        else detail.append(el('div', { class: 'small muted', text: M.boss ? 'どこかにいる大きな魔物…' : 'まだ出会っていない' }));
        return;
      }
      // 配合でも 生まれる 魔物は ヒントも（ぷるりん騎士 など）
      const hint = recipeHint(sp, MONSTERS);
      // 仲間に なりやすさ（4段階。companions.js の JOIN_TIERS）。スマホでも 見えるように 名前の すぐ 下に 1行で
      const tier = M.boss ? null : joinTier(sp);
      const join = el('div', { class: 'small zukan-join' });
      if (M.breedOnly) join.append(el('span', { text: `${EVOLVE_FROM[sp] ? '進化で生まれる' : '配合で生まれる'}（${hint}）${evolveNote(sp) ? `・${evolveNote(sp)}` : ''}` }));
      else if (tier) {
        join.append(
          el('span', { class: 'muted', text: '仲間になりやすさ' }),
          el('span', { class: 'join-meter', 'aria-hidden': 'true' }, [1, 2, 3, 4].map((i) => el('i', { class: i <= tier.level ? 'on' : '' }))),
          el('span', { class: `join-t j${tier.level}`, text: tier.text }),
        );
      } else join.append(el('span', { text: '仲間にならない' }));
      if (s.friend) join.append(el('span', { class: 'good', text: '★仲間にした' }));
      if (s.bred) join.append(el('span', { class: 'good', text: '★配合で生んだ' }));
      // 第143回: 天気で 会いやすい 魔物
      if (wxMonHint(sp)) join.append(el('span', { class: 'wx-hint', text: wxMonHint(sp) }));
      // 第53回 D: 配合で 生んだ 色ちがい（図鑑の color_<しゅるい>）
      const colors = Object.keys(VARIANT_KINDS).filter((k) => s.raw[`color_${k}`] > 0);
      if (colors.length) join.append(el('span', { class: 'good', text: `★色違い：${colors.map((k) => VARIANT_KINDS[k].prefix).join('・')}` }));
      const notes = [
        tier && hint ? `配合でも生まれる（${hint}）` : '',
        // 第139回 M1: やせいの 魔物の 進化（ぷるりん など 6ぴき。何に なるかは 言わない）
        tier && evolveNote(sp) ? `仲間にすると、${evolveNote(sp)}` : '',
        // 森の主の あとの 夢（魔物の心）より 前
        tier && !c.flags?.monster_bond ? '今はまだ、魔物は仲間にならないようだ…' : '',
      ].filter(Boolean);
      detail.append(
        el('div', { class: 'zukan-title' },
          el('span', { class: 'gold', text: `${M.name}${M.boss ? '（ボス）' : ''}` }),
          el('span', { class: 'small muted', text: `${RACE_NAMES[M.race] || ''}${M.breedOnly ? '' : `　Lv${M.lv}`}　倒した数 ${s.kills}` })),
        join,
        ...notes.map((t) => el('div', { class: 'small', text: t })),
        el('div', { class: 'small', text: M.desc || '' }),
      );
      // 属性の 得手不得手（戦いで ためした ものだけ 分かる）
      const MARK = { weak: '◎', normal: '○', resist: '△', null: '×' };
      const affRow = el('div', { class: 'small zukan-aff' }, el('span', { class: 'muted', text: '属性 ' }));
      for (const e of ELEMENT_ORDER) {
        const known = !!s.raw[`el_${e}`];
        const aff = known ? affinityOf(M.resist?.[e] ?? 1) : null;
        affRow.append(el('span', { class: `zaff ${aff || 'unk'}` }, el('span', { class: `elem e-${e}`, text: ELEMENT_NAMES[e] }), el('span', { text: known ? MARK[aff] : '？' })));
      }
      detail.append(affRow, el('div', { class: 'small muted', text: '◎弱点 ○普通 △効きにくい ×効かない ？まだためしていない' }));
      // 落とす 物（手に 入れた ものだけ 名前が 分かる）
      const ORDER = { common: 0, mat: 0.5, rare: 1, brare: 1.5, boss: 2 };
      const drops = monsterDrops(sp).sort((p, q) => ORDER[p.kind] - ORDER[q.kind]);
      if (drops.length) {
        const KIND = { boss: '必ず', brare: '必ず', rare: 'レア', common: 'よく', mat: '素材' };
        const row = el('div', { class: 'small zukan-drops' }, el('span', { class: 'muted', text: '落とす物 ' }));
        for (const d of drops) {
          const known = !!s.raw[`drop_${d.item}`];
          row.append(el('span', { class: `zdrop ${d.kind} ${known ? '' : 'unk'}` }, el('span', { text: known ? ITEMS[d.item].name : '？？？' }), el('span', { class: 'tag', text: KIND[d.kind] })));
        }
        detail.append(row);
      }
    };
    const m = this.mkSub({
      items: order.map((sp, i) => {
        const s = st(sp);
        const M = MONSTERS[sp];
        return {
          html: `<span class="muted small">No.${String(i + 1).padStart(2, '0')}</span> ${s.seen ? esc(M.name) : '？？？'}`,
          right: [s.friend ? '仲間' : '', s.bred ? '配合' : ''].filter(Boolean).join('・') || (M.boss && s.seen ? 'ボス' : ''),
          rightCls: s.friend || s.bred ? 'good' : '',
          value: sp,
          cls: s.seen ? '' : 'muted',
        };
      }),
      onMove: (it) => showMon(it.value),
    });
    box.append(detail, el('div', { class: 'zukan-list scroll' }, m.root));
    return box;
  }

  // ───── さくせん ─────
  tacticsView(active) {
    const g = this.game;
    const c = g.me;
    const box = el('div');
    const bs = c.battleSettings || {};
    const tname = (t) => TACTICS[t]?.name || t;
    // 第118回 R2（M4）: 使わない 技の 数（前の「オートで 使わない」と「命令に 出さない」を 1つに。shared/cmd-off.js の offList）
    const offN = (x) => offList(x).length;
    const offTag = (x) => (offN(x) ? `（使わない技 ${offN(x)}）` : '');
    const items = [{ label: `${c.name}（オートのとき）：${tname(c.tactics || 'balanced')}${offTag(c)}`, value: { key: 'self', name: c.name, tac: c.tactics || 'balanced' } }];
    // 自分の 仲間（パーティー・馬車）
    for (const s of this.myMates()) {
      items.push({ label: `${s.name}${s.wagon ? '（馬車）' : ''}：${tname(s.tactics)}${offTag(s)}`, value: { key: s.key, name: s.name, tac: s.tactics }, face: faceURL({ look: s.look, job: s.job, eq: shownEquip(s), mon: colorMon(s.species, s.color) }) });
    }
    items.push({ label: `戦いの初めからオート：${bs.auto ? 'ON' : 'OFF'}`, value: { toggle: 'auto' } });
    if (!active) {
      for (const it of items) box.append(el('div', { text: it.label }));
      box.append(el('div', { class: 'detail', text: '仲間やオートのときの戦い方を決める。戦いで使わない技も選べる（自分も仲間も）。\n仲間を「命令させろ」にすると、仲間のコマンドも自分で選べる。' }));
      return box;
    }
    const m = this.mkSub({
      items,
      onSelect: async (it) => {
        const v = it.value;
        if (v.toggle === 'auto') {
          g.net.send({ t: 'menu', action: 'settings', auto: !bs.auto });
          setTimeout(() => this.redraw(), 250);
          return;
        }
        this.sub.blur();
        // 作戦を かえる か、技を えらぶ か（主人公も 仲間も）
        // 第118回 R2（M4）: 「オートで使う技」と「命令で出す技」の 2つの 画面を 1まいに（使う技を選ぶ。autoOff と cmdOff を いっしょに かえる）
        const what = await this.pick(v.name, [
          { label: '作戦を変える', value: 'tac' },
          { label: '使う技を選ぶ', value: 'skills' },
          { label: 'やめる', value: null },
        ]);
        if (what === 'skills') return this.pushView(() => this.autoSkillsView(v.key));
        if (what === 'tac') {
          // 第96回 T班: 作戦ごとの 1行の せつめいも 出す（tacticsItemHtml）
          const list = Object.entries(TACTICS).filter(([k]) => v.key !== 'self' || k !== 'manual').map(([k, x]) => ({ label: x.name, html: tacticsItemHtml(x), value: k, right: k === v.tac ? '今' : '' })); // 第100回 U1: 今の 作戦に「今」
          const t = await this.pick(v.key === 'self' ? 'オートのときの作戦' : `${v.name}の作戦`, [...list, { label: 'やめる', value: null }]);
          if (t) g.net.send({ t: 'menu', action: 'tactics', key: v.key, tactics: t, label: TACTICS[t].name });
          setTimeout(() => this.redraw(), t ? 250 : 0);
          return;
        }
        this.redraw();
      },
    });
    box.append(m.root, el('div', { class: 'detail', text: `${Object.values(TACTICS).map((x) => `${x.name}: ${x.desc}`).join('\n')}\n「使う技を選ぶ」で、戦いで使わない技を決められる。使わない技は、オートでも、自分で選ぶ時の技の一覧にも出ない（フィールドで使う時は出る）。` }));
    return box;
  }

  // 使う 技・使わない 技（作戦の「使う技を選ぶ」）。えらぶ たびに「使う／使わない」が かわる（サーバーの autoSkill・ai.js）
  // 第118回 R2（M4）: 使わない 技は オートでも 自分で 選ぶ 時（命令の 一覧）も 出ない（前の 2つの 画面〈オート・命令〉を 1まいに）
  autoSkillsView(key) {
    return this.skillOffView(key);
  }

  // 画面の なかみ。主人公も 仲間（どの 作戦でも）も えらべる。フィールドで 使う 一覧には 出る
  // 第111回 A班（家族の 声「使う技・使わない技で 全部オン・全部オフ」「技の 種類ごとにも」）: 一覧の 上に 2つの 段の ボタン
  //   ① 全部の技 … 「全部使う」「全部使わない」（出す・出さない）。覚えた 技 ぜんぶ
  //   ② 種類ごと … 「種類を選んで切りかえる」（種類で見る の 分け方〈呪文・特技 × 攻撃1体・回復・強くする など。shared/skill-view.js の
  //      learnedKindTabs〉の 一覧から えらぶ）と、「このタブを全部使う」「このタブを全部使わない」
  //      （今 見えて いる タブ。右に タブの 名前を 出す）
  //   その 下に 技 1つずつ。タブは L・R（コントローラー）・左右（キーボード。コントローラーは 1画面）・Q・E・タップ。行は A・Enter・タップ
  // 第119回 R9（家族の 答え 2026-12-08）: 見方の 切りかえ（種類で見る・職業で見る。上の ボタン・Y・ヒント）を なくした。
  //   上の タブは いつも「全て」と 種類ごと（呪文・回復 など。R6 の 呪文・技の 画面と 同じ）
  skillOffView(key) {
    const g = this.game;
    const c = this.charOf(key) || g.me;
    const box = el('div', { class: 'off-view' });
    const kind = 'auto';
    // 第118回 R2（M4）: autoOff と cmdOff を あわせた もの（前の セーブで どちらかに あった 技も 使わない）
    const off = new Set(offList(c));
    // 戦いで 使える 技だけ（ルーラなど フィールドだけの 技・きずな技は のぞく）
    // 同じ 名前の 技（大神官と 大賢者の ザオリク など）は 1つに まとめる（サーバーが いっしょに 切りかえる。第41回）
    const seen = new Set();
    const ids = sortByStdPower(learnedAbilities(c)).filter((id) => {
      const a = abilityFor(id, c);
      if (!a || a.fieldOnly || a.hidden || a.kind === 'bond' || seen.has(a.name)) return false;
      seen.add(a.name);
      return true;
    });
    // 同じ 名前の どれかが「使わない」なら「使わない」と 出す
    const offNames = new Set([...off].map((id) => abilityFor(id, c)?.name).filter(Boolean));
    const W = { yes: '使う', no: '使わない', all: '全部使う', none: '全部使わない', action: 'autoSkill', field: 'autoOff' };
    box.append(el('div', { class: 'gold small', text: `${c.name}が戦いで使う技` }));
    if (!ids.length) {
      box.append(el('div', { class: 'muted', text: 'まだ技を覚えていない。' }));
      this.mkSub({ items: [{ label: 'もどる', value: 'back' }], list: false, onSelect: () => this.back() });
      box.append(this.sub.root);
      return box;
    }
    const isOff = (id) => off.has(id) || offNames.has(abilityFor(id, c)?.name);
    const abs = (id) => abilityFor(id, c);
    // 種類の 分け方（覚えた技の 種類で見る と 同じ。名前は「呪文・回復」の ように）
    const secName = Object.fromEntries(LEARN_SECS);
    const kindTabs = learnedKindTabs(ids, { abs, job: c.job }).map((t) => ({ ...t, label: `${secName[t.sec]}・${t.label}` }));
    // タブ（いちばん 前は すべて）。画面ごとに おぼえる（this.offState）
    // 第119回 R9: 見方（view）は なくした。前に「職業で見る」だった 記録は view と 職業の タブ（job:…）を すてる（種類で見る に）
    this.offState = this.offState || {};
    const stt = this.offState[kind] || (this.offState[kind] = { tab: 'every' });
    if ('view' in stt || String(stt.tab).startsWith('job:')) {
      delete stt.view;
      if (String(stt.tab).startsWith('job:')) stt.tab = 'every';
    }
    const every = { key: 'every', label: '全て', ids };
    const tabs = [every, ...kindTabs];
    const cur = tabs.find((t) => t.key === stt.tab) || every;
    const shown = cur.ids;
    const remake = () => {
      this.sfx('cursor');
      this.showView(this.view, -1, 0);
    };
    const goTab = (d) => {
      const i = tabs.indexOf(cur);
      stt.tab = tabs[(i + d + tabs.length) % tabs.length].key;
      remake();
    };
    const tabBar = el('div', { class: 'item-tabs', role: 'tablist' },
      ...tabs.map((t) => el('button', {
        class: `btn ${t.key === cur.key ? 'sel' : ''}`,
        role: 'tab',
        text: t.label,
        onclick: (e) => {
          e.stopPropagation();
          if (t.key === cur.key) return;
          stt.tab = t.key;
          remake();
        },
      })));
    // まとめて 切りかえる（同じ 名前の 技も いっしょ。サーバーの onMany・offMany。すべて を 使う／出す は 前と 同じ 'all'）
    const applyMany = (list, on) => {
      if (on && list === ids) {
        this.setOffLocal(key, W.field, []);
        g.net.send({ t: 'menu', action: W.action, key, op: 'all' });
      } else {
        const names = new Set(list.map((x) => abs(x)?.name));
        const same = learnedAbilities(c).filter((x) => names.has(abs(x)?.name));
        const next = on ? [...off].filter((x) => !same.includes(x)) : [...new Set([...off, ...same])];
        this.setOffLocal(key, W.field, next);
        g.net.send({ t: 'menu', action: W.action, key, op: on ? 'onMany' : 'offMany', ids: list });
      }
    };
    const offCount = (list) => list.filter(isOff).length;
    const tally = (list) => `${W.no} ${offCount(list)}/${list.length}`;
    const st = powStats(c);
    const items = [
      { header: true, label: '全部の技', cls: 'off-hdr' },
      { label: W.all, value: '__allOn', right: '全て', cls: 'off-all', disabled: !offCount(ids) },
      { label: W.none, value: '__allOff', right: '全て', cls: 'off-all', disabled: offCount(ids) === ids.length },
      { header: true, label: '種類ごと', cls: 'off-hdr' },
      { label: '種類を選んで切り替える', value: '__kind', right: '▶', cls: 'off-all' },
      ...(cur === every ? [] : [
        { label: `このタブを${W.all}`, value: '__tabOn', right: cur.label, cls: 'off-all off-tab', disabled: !offCount(shown) },
        { label: `このタブを${W.none}`, value: '__tabOff', right: cur.label, cls: 'off-all off-tab', disabled: offCount(shown) === shown.length },
      ]),
      { header: true, label: `1つずつ（${cur.label}）`, cls: 'off-hdr' },
      ...shown.map((id) => {
        const a = abs(id);
        const no = isOff(id);
        // MPと 威力の 目安（今の 魔力で。強いか 弱いか わかる ように。第50回 N1）
        const mp = a.effect?.type === 'mahouken' ? '' : `MP${mpCost(c, id)}`;
        const pw = skillPowerLine(id, c, { st });
        return {
          html: `${esc(a.name)}${mp || pw ? `<span class="sk-pow">${esc([mp, pw].filter(Boolean).join('　'))}</span>` : ''}<span class="sk-desc">${esc(skillBrief(a))}</span>`,
          right: no ? W.no : W.yes,
          rightCls: no ? 'dis' : 'up',
          value: id,
          cls: `k-${abilityRole(a)} sk ${no ? 'auto-off' : ''}`,
        };
      }),
    ];
    const m = this.mkSub({
      items,
      onSide: goTab,
      onTab: goTab,
      onSelect: async (it) => {
        const v = it.value;
        if (v === '__allOn' || v === '__allOff') applyMany(ids, v === '__allOn');
        else if (v === '__tabOn' || v === '__tabOff') applyMany(shown, v === '__tabOn');
        else if (v === '__kind') {
          // 種類の 一覧から えらぶ → 全部使う／全部使わない（今の タブに よらない）
          this.sub.blur();
          const k = await this.pick('使うか、種類を選ぶ', [
            ...kindTabs.map((t) => ({ label: t.label, value: t.key, right: tally(t.ids) })),
            { label: 'やめる', value: null },
          ]);
          const t = kindTabs.find((x) => x.key === k);
          const how = t && await this.pick(`${t.label}（${t.ids.length}こ）`, [
            { label: `${t.label}を${W.all}`, value: 'on', disabled: !offCount(t.ids) },
            { label: `${t.label}を${W.none}`, value: 'off', disabled: offCount(t.ids) === t.ids.length },
            { label: 'やめる', value: null },
          ]);
          if (t && how) applyMany(t.ids, how === 'on');
        } else {
          const nm = abs(v)?.name;
          const same = learnedAbilities(c).filter((x) => abs(x)?.name === nm);
          const no = off.has(v) || offNames.has(nm);
          const next = no ? [...off].filter((x) => !same.includes(x)) : [...new Set([...off, ...same])];
          this.setOffLocal(key, W.field, next);
          g.net.send({ t: 'menu', action: W.action, key, id: v, op: no ? 'on' : 'off' });
        }
        this.redraw();
      },
    });
    // 操作の ヒント（コントローラー・キーボード・タッチ）
    const hint = el('div', { class: 'tab-hint', text: g.input.pad?.on ? 'コントローラー：L・Rでタブ・左右で1画面' : g.input.touch ? 'タブのボタンをタップ' : '◀ ▶（左右）でタブを切り替え' });
    box.append(tabBar, hint, m.root, el('div', { class: 'detail', text: `選ぶたびに「使う／使わない」が切り替わる。\n「使わない」にした技は、オートや作戦で戦う時も、自分で選ぶ時（主人公・「命令させろ」の仲間）の技の一覧にも出ない。フィールドで使う時は出る。\n「呪文・技」や、戦いの技の一覧でも切り替えられる。\n上の段の「${W.all}」「${W.none}」は全部の技、「種類を選んで切り替える」は選んだ種類の技、「このタブを…」は右に出ているタブの技。` }));
    requestAnimationFrame(() => tabBar.querySelector('.btn.sel')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }));
    return box;
  }

  // ───── クエスト ─────
  questDoing(max = 0, more = null) {
    const leader = this.game.visitingLeader?.();
    return questNow(leader ? jqSubQuests({}, (k) => !!this.game.worldFlagSet?.has(k)) : subQuests(this.game.me).filter((q) => !q.qv && !QV_PREP_NAMES.has(q.name)), leader?.name, max, more);
  }

  // 「クエスト」を えらんだ 後の 画面（困っている人・より道）の いちばん 上にも、受けて いる クエストを 出す（第135回 F3）
  withQuestNow(view) {
    // 「ほかに4つ ▶」を おす（キーボード・コントローラーは Y）と、受けて いる クエストを 全部 読める（もどる で ここへ。第135回 F6）
    const more = () => { this.sfx('ok'); this.pushView(() => this.readOnly(el('div', { class: 'quest-all' }, this.questDoing()))); };
    const now = view && this.questDoing(2, more);
    if (now?.classList.contains('has-more') && this.sub && !this.sub.onY) this.sub.onY = more;
    if (now) { view.classList.add('has-now'); view.prepend(now); }
    return view;
  }

  questView() {
    const c = this.game.me;
    const box = el('div');
    const leader = this.game.visitingLeader?.();
    // 第135回 F3: 受けて いる クエストと 次の 行き先（いちばん 上の 一まとまり。手伝って いる 時は リーダーの 職業クエスト）
    const doing = this.questDoing();
    if (doing) box.append(doing);
    if (leader) {
      box.append(el('h3', { text: `${leader.name}の目標（一緒に冒険中）` }), el('div', { text: this.game.party.objective || '（特になし）' }));
      box.append(el('div', { class: 'detail', text: `${leader.name}の冒険を手伝っているあいだは、自分のストーリーは進みません。\nレベル・お金・道具はそのままもらえるよ。パーティーをぬけると、自分の冒険の場所にもどります。` }));
    }
    box.append(el('h3', { text: leader ? '自分の目標' : '今の目標' }), el('div', { class: 'q-main' }, el('i', { class: 'qdot qmain' }), c.objective || '（特になし）'));
    const tgt = difficultyOf(c).mainMarks && OBJECTIVE_TARGETS[c.objective || ''];
    if (tgt) box.append(el('div', { class: 'small muted', text: `行き先: ${whereName(tgt[tgt.length - 1])}（地図の赤いひし形）` }));
    // たのまれごと（報告する 人は 地図に 青の 丸・報告できる ときは ✓）
    const f = (k) => !!c.flags[k];
    // より道 2.0 の 物（qv・先回りの 品）は 下の べつの まとまり（ui/quests-v2.js）
    const active = subQuests(c).filter((q) => !q.qv && !QV_PREP_NAMES.has(q.name));
    const done = [['q_mike_done', '迷子のねこミケ'], ['q_jelly_done', 'コックの特製ゼリー'], ['q_wolf_done', 'ウルフ退治'], ['q_bottle_done', 'びんの手紙']].filter(([k]) => f(k));
    done.push(...labDoneQuests(c).map((n) => [null, n]));
    box.append(el('h3', { style: { marginTop: '0.6em' }, text: 'たのまれごと' }));
    if (!active.length && !done.length) box.append(el('div', { class: 'muted small', text: 'まだない。町の人の話を聞くと、たのまれごとが見つかることがある。' }));
    for (const q of active) {
      box.append(el('div', { class: 'kv' }, el('span', {}, el('i', { class: `qdot ${q.ready ? 'ready' : 'sub'}` }), q.name), el('span', { class: q.ready ? 'good' : 'muted', text: q.text })));
    }
    for (const [, n] of done) box.append(el('div', { class: 'kv' }, el('span', { class: 'muted', text: n }), el('span', { class: 'good', text: 'クリア！' })));
    // より道 2.0: 受けている・見つけた（あとで）・おわった（ui/quests-v2.js）
    const qv = qvSection(this.game);
    if (qv) box.append(qv);
    // 第50回 N4: 困っている人（まだ 受けていない たのまれごと）
    box.append(askSection(this.game));
    // 第38回 B: 職業の試練（client/ui/job-trials.js）
    const tq = trialQuestBox(c);
    if (tq) box.append(tq);
    const chests = Object.keys(c.chests || {}).length;
    const total = Object.values(MAPS).reduce((s, m) => s + m.chests.length, 0);
    box.append(el('div', { class: 'detail', text: `宝箱 ${chests}/${total}　フィールドの宝箱 ${c.fieldChests || 0}こ　倒した魔物 ${Object.values(c.kills || {}).reduce((s, x) => s + x, 0)}ひき` }));
    // ひみつのダンジョンの 自分の 記録（data/secret.js）
    const sd = sdRecordOf(c);
    if (sd.best > 0 || sd.tries > 0) box.append(el('div', { class: 'kv' }, el('span', { class: 'muted', text: 'ひみつのダンジョン' }), el('span', { class: 'gold', text: sdRecordText(sd) })));
    const wallet = walletView(c);
    if (wallet) box.append(wallet);
    return box;
  }

  // ───── せってい ─────
  settingsView(active) {
    const g = this.game;
    const c = g.me;
    const bs = c.battleSettings || {};
    const cur = normBattleSettings(bs);
    // 第118回 R2（M5）: ウェイトは はじめから ON（自分で 切りかえた 人だけ その 値。shared/battle.js の waitOn）
    const wait = waitOn(bs);
    const STEP = ['とてもゆっくり', 'ゆっくり', '普通', '速い', 'とても速い'];
    const sp = STEP[BATTLE_SPEEDS.indexOf(cur.speed)] || '普通';
    const tsp = STEP[TEXT_SPEEDS.indexOf(cur.textSpeed)] || '普通';
    const bfs = { s: '小さい', m: '普通', l: '大きい' }[battleFontPref()];
    const bden = { 1: '少なめ（大きく）', 2: '普通', 3: '多め（3列）' }[battleDensityPref()];
    const vol = (v) => '■'.repeat(Math.round(v * 5)) + '□'.repeat(5 - Math.round(v * 5));
    const send = (patch) => g.net.send({ t: 'menu', action: 'settings', speed: cur.speed, textSpeed: cur.textSpeed, wait, auto: !!bs.auto, ...patch });
    // ゲームの 難しさ（キャラごと。difficulty.js）
    const dif = difficultyOf(c);
    const sendDif = (patch) => g.net.send({ t: 'menu', action: 'settings', difficulty: patch });
    // 敵の 強さ（ハード 1.2倍 など）。パーティーに さそわれて いる ときは リーダーの 設定で 戦う
    const lead = g.visitingLeader?.();
    const leadRate = lead && ENEMY_RATES.includes(g.party?.enemyRate) ? g.party.enemyRate : null;
    const items = [
      { header: true, label: 'ゲームの難しさ', cls: 'set-hdr' },
      { label: `目的地のしるし（メイン）：${dif.mainMarks ? '出す' : '出さない'}`, value: 'dMain' },
      { label: `目的地のしるし（たのまれごと）：${dif.subMarks ? '出す' : '出さない'}`, value: 'dSub' },
      { label: `もらえる経験値：${EXP_RATE_NAMES[dif.exp]}`, value: 'dExp' },
      { label: `敵の強さ：${foeName(dif.enemy)}`, value: 'dEnemy' },
      { header: true, label: '画面と音・戦い', cls: 'set-hdr' },
      { label: `戦いの速さ（エフェクト）：${sp}`, value: 'speed' },
      { label: `文字の速さ：${tsp}`, value: 'textSpeed' },
      { label: `戦いの文字の大きさ：${bfs}`, value: 'bfont' },
      { label: `戦いのコマンドの数：${bden}`, value: 'bdense' },
      { label: `選ぶ間は止まる（ウェイト）：${wait ? 'ON' : 'OFF'}`, value: 'wait' },
      // 第96回: 一覧の まどの タップ（OFF … 1回めで 選ぶ・同じ 所を もう1回で 決定。ON … 今までの 1回で 決定）。この 端末だけ（dom.js の tapOncePref）
      { label: `タップ1回で決定：${ListMenu.tapOnce ? 'ON' : 'OFF'}`, value: 'tap1' },
      { label: `音楽：${vol(g.audio.musicVol)}`, value: 'music' },
      { label: `効果音：${vol(g.audio.sfxVol)}`, value: 'sfx' },
      // 第77回: 音楽の 音（新しい音 ／ 前の音）・音の 重さ（きれい ／ かるい）・音楽を聞く
      { label: `音楽の音：${g.audio.engineMode === 'old' ? '前の音' : '新しい音'}`, value: 'engine' },
      { label: `音の重さ：${g.audio.quality === 'light' ? '軽い' : g.audio.autoLight ? 'きれい（今は自動で軽い）' : 'きれい'}`, value: 'quality' },
      // 第77回 C: まわりの音（町の ざわめき・波・風 など。kizuna_audio の amb）
      { label: `周りの音：${g.audio.ambOn === false ? 'なし' : 'あり'}`, value: 'amb' },
      { label: '音楽を聞く', value: 'soundtest' },
      { label: `文字の大きさ：${document.body.classList.contains('big-text') ? '大きい' : '普通'}`, value: 'text' },
      { label: `字の形：${UI_FONTS[uiFontPref()]}`, value: 'font' },
      { label: 'チャットのスタンプを変える', value: 'stamps' }, // 第50回 N7（ui/stamps.js）
      // 第78回 3-6: メニューの 表示（くわしい／かんたん。キャラごと。shared/menu-view.js）
      { label: `メニューの表示：${MENU_VIEWS[menuViewOf(c)]}`, value: 'menuView' },
    ];
    // 第50回 N3: 大事な物の すぐ使う ボタン（すぐ使える 大事な物を 持っている 人だけ。data/quick-item.js）
    if (quickList(c).length) {
      const qk = quickItemOf(c);
      items.push({ header: true, label: '大事な物のボタン', cls: 'set-hdr' },
        { label: `すぐ使う大事な物：${qk ? ITEMS[qk].name : 'なし'}`, value: 'quickItem' },
        { label: `コントローラーのボタン：${quickPadName(quickPadOf(c))}`, value: 'quickPad' });
    }
    if (g.field.constructor.webgl2()) items.splice(items.findIndex((x) => x.value === 'speed'), 0, { label: `画面：${g.field.view === '3d' ? '2.5D（立体）' : '2D（ドット）'}`, value: 'view' });
    // こまった とき（動けない・画面が 止まった）。不具合の 記録は 家族に コピーして 送れる
    items.push({ header: true, label: '困った時', cls: 'set-hdr' },
      { label: '動けない・画面が止まった時は（立てなおす）', value: 'rescue' },
      { label: `不具合の記録（${readErrLog().length}件）`, value: 'errlog' });
    if (g.input.touch) {
      items.push({ label: `ボタンの並び（たて持ち）：${loadLayout().tate ? '自分で決めた配置' : HAND_NAMES[handPref()]}`, value: 'hand' });
      // 第67回: 自分で ならべる（ui/layout.js。たて持ち・よこ持ち 別々。今の 向きを 決める）
      items.push({ label: 'ボタンの配置を自分で決める（指で動かす）', value: 'layout' });
      items.push({ label: `ウインドウの十字キー：${g.input.padOn ? '出す' : '出さない'}`, value: 'pad' });
      items.push({ label: `遊んでいる間は画面を消さない：${g.awakeOn ? 'ON' : 'OFF'}`, value: 'awake' });
      if (navigator.audioSession) items.push({ label: `マナーモードでも音を出す：${g.audio.silentPlay ? 'ON' : 'OFF'}`, value: 'silent' });
    }
    const box = el('div');
    if (!active) {
      for (const it of items) box.append(el('div', { class: it.header ? 'gold small' : '', text: it.label }));
      box.append(el('div', {
        class: 'detail',
        text: g.input.touch
          ? '操作: 画面の左側（左手用は右側、片手は下の半分）をさわるとそこにスティックが出る（指を動かして移動）。「ボタンの並び」で、たて持ちの時のボタンの場所を変えられる。「走る」ボタンで走る／歩くを切り替え。Aで話す・決定、Bでメニュー。メニューは右上の「✕ 閉じる」か、外をタップで閉じる\nメニューやお店などのウインドウは、直接タップするほかに、十字キー（▲▼◀▶）とA・Bでも選べる（「ウインドウの十字キー」で出さないこともできる）\n戦いの呪文・特技は、初めにお気に入りが出る。上の札をタップすると「ほかの技」とその種類が出る。技の一覧の左右のはしの◀▶で、次の（前の）技のまとまりへ\n戦いの作戦は、コマンドの「作戦」か、味方の強さの窓をタップで変えられる（ターンは使わない。コントローラーはSELECT・STARTでも）'
          : `操作: 矢印/WASDで移動、Shiftをおしながらで走る、Z/Enterで話す・決定、X/Escでメニュー・もどる、Mでマップ、Cでチャット${quickList(c).length ? `、Tで${quickLabel(quickItemOf(c)) || '大事な物'}（すぐ使う）` : ''}\n戦いの呪文・特技: 初めにお気に入りが出る。Q・E（コントローラーのL・R）でお気に入り・ほかの技の種類を切り替え。左右は、列のはしでおすと次の（前の）技のまとまりへ\n戦いの作戦: コマンドの「作戦」・Mキー（コントローラーはSELECT・START）・味方の強さの窓をクリックで変えられる（ターンは使わない）`,
      }));
      return box;
    }
    // 変えた あとは 作りなおす（カーソルは おなじ 行の まま）
    const again = (idx) => {
      if (!this.root) return;
      this.startIdx = idx;
      this.focusSub(this.settingsView(true));
    };
    const m = this.mkSub({
      items,
      onSelect: (it, idx) => {
        if (it.value === 'dMain') {
          sendDif({ mainMarks: !dif.mainMarks });
        } else if (it.value === 'dSub') {
          sendDif({ subMarks: !dif.subMarks });
        } else if (it.value === 'dExp') {
          // 5つの 倍率を せつめいつきで 見せて えらぶ
          this.sub.blur();
          this.pickExpRate(dif.exp).then(async (r) => {
            if (r && r !== dif.exp && this.root) await this.menuCall({ t: 'menu', action: 'settings', difficulty: { exp: r } });
            again(idx);
          });
          return;
        } else if (it.value === 'dEnemy') {
          // 4つの 強さを せつめいつきで 見せて えらぶ
          this.sub.blur();
          this.pickEnemyRate(dif.enemy, lead, leadRate).then(async (r) => {
            if (r && r !== dif.enemy && this.root) await this.menuCall({ t: 'menu', action: 'settings', difficulty: { enemy: r } });
            again(idx);
          });
          return;
        } else if (it.value === 'speed') {
          send({ speed: BATTLE_SPEEDS[(BATTLE_SPEEDS.indexOf(cur.speed) + 1) % BATTLE_SPEEDS.length] });
        } else if (it.value === 'textSpeed') {
          send({ textSpeed: TEXT_SPEEDS[(TEXT_SPEEDS.indexOf(cur.textSpeed) + 1) % TEXT_SPEEDS.length] });
        } else if (it.value === 'bfont') {
          setBattleFontPref({ s: 'm', m: 'l', l: 's' }[battleFontPref()]);
        } else if (it.value === 'bdense') {
          setBattleDensityPref({ 1: 2, 2: 3, 3: 1 }[battleDensityPref()]);
        } else if (it.value === 'wait') {
          send({ wait: !wait });
        } else if (it.value === 'tap1') {
          setTapOncePref(!tapOncePref());
        } else if (it.value === 'music') {
          g.audio.setVolumes((Math.round(g.audio.musicVol * 5) + 1) % 6 / 5, g.audio.sfxVol);
        } else if (it.value === 'sfx') {
          g.audio.setVolumes(g.audio.musicVol, (Math.round(g.audio.sfxVol * 5) + 1) % 6 / 5);
          g.audio.sfx('confirm');
        } else if (it.value === 'engine') {
          g.audio.setEngineMode(g.audio.engineMode === 'old' ? 'new' : 'old');
          g.audio.sfx('confirm');
        } else if (it.value === 'quality') {
          g.audio.setQuality(g.audio.quality === 'light' ? 'fine' : 'light');
          g.audio.sfx('confirm');
        } else if (it.value === 'amb') {
          g.audio.setAmbienceOn(g.audio.ambOn === false);
          g.audio.sfx('confirm');
        } else if (it.value === 'soundtest') {
          this.sub.blur();
          openSoundTest(g).then(() => again(idx));
          return;
        } else if (it.value === 'text') {
          document.body.classList.toggle('big-text');
          try { localStorage.setItem('kizuna_bigtext', document.body.classList.contains('big-text') ? '1' : ''); } catch { /* */ }
        } else if (it.value === 'font') {
          const keys = Object.keys(UI_FONTS);
          setUiFontPref(keys[(keys.indexOf(uiFontPref()) + 1) % keys.length]);
        } else if (it.value === 'view') {
          g.field.setView(g.field.view === '3d' ? '2d' : '3d', true).then((v) => {
            toast(v === '3d' ? '画面を2.5D（立体）にしました' : '画面を2D（ドット）にしました');
            again(idx);
          });
          return;
        } else if (it.value === 'hand') {
          // 第67回: たて持ちを 自分で ならべて いる ときは、まず 今までの ならびに もどす
          if (loadLayout().tate) {
            saveLayout('tate', null);
            toast('たて持ちのボタンを、もとの並びにもどしました');
          } else nextHand();
        } else if (it.value === 'layout') {
          // メニューを とじて ならべる 画面へ（ボタンが 見えるように）
          this.close();
          layoutEditor(g).then((saved) => { if (saved) toast('ボタンの配置を決めました'); });
          return;
        } else if (it.value === 'pad') {
          g.input.padOn = !g.input.padOn;
        } else if (it.value === 'awake') {
          g.awakeOn = !g.awakeOn;
        } else if (it.value === 'silent') {
          g.audio.silentPlay = !g.audio.silentPlay;
          g.audio.sfx('confirm');
        } else if (it.value === 'quickItem') {
          // すぐ使う 大事な物を えらぶ（なし も できる）
          this.sub.blur();
          const qk = quickItemOf(c);
          const list = quickList(c).map((k) => ({ label: ITEMS[k].name, right: k === qk ? '今' : '', value: k }));
          this.pick('すぐ使う大事な物', [...list, { label: 'なし（ボタンを出さない）', value: '' }, { label: 'やめる', value: null }], { start: qk || '' }).then(async (v) => {
            if (v !== null && v !== undefined && v !== (qk || '') && this.root) await this.menuCall({ t: 'menu', action: 'quickSet', id: v });
            again(idx);
          });
          return;
        } else if (it.value === 'quickPad') {
          const now = QUICK_PADS.findIndex((p) => p.b === quickPadOf(c));
          g.net.send({ t: 'menu', action: 'quickPad', pad: QUICK_PADS[(now + 1) % QUICK_PADS.length].b });
        } else if (it.value === 'menuView') {
          // サーバーの 返事を まって 作りなおす（かんたん の 時だけ キャラに 項目が のこる）
          this.sub.blur();
          const next = menuSimple(c) ? 'full' : 'simple';
          this.menuCall({ t: 'menu', action: 'settings', menuView: next }).then(() => again(idx));
          return;
        } else if (it.value === 'stamps') {
          this.sub.blur();
          openStampEditor(g).then(() => again(idx));
          return;
        } else if (it.value === 'rescue') {
          this.close();
          g.rescue();
          return;
        } else if (it.value === 'errlog') {
          this.errLogPopup().then(() => again(idx));
          return;
        }
        setTimeout(() => again(idx), 200);
      },
    });
    const foeNote = `敵の強さをハード（1.2倍）・ベリーハード（1.5倍）・スーパーハード（2倍）にすると、魔物のHP・MP・攻撃・守り・素早さ・魔力がその倍になる（もらえる経験値・ゴールド・落とす物は同じ）。パーティーでは、リーダーの設定で戦う。${lead ? `\n今は${lead.name}の設定で戦っている：${foeName(leadRate || 1)}` : ''}`;
    box.append(m.root, el('div', { class: 'detail', text: `ゲームの難しさ: 目的地のしるしを「出さない」にすると、地図のしるしと仲間の「行き先は〇〇のほう」が出なくなる。経験値を0.75倍・0.5倍・0.25倍・0.1倍にすると、レベルが上がりにくくなる（仲間・馬車の仲間も同じ）。\n${foeNote}\nウェイトがONの時は、コマンドを選ぶ間は戦いの時間が止まる（初めはON）。家族で戦う時は止まらない。家族の時は、選んでいる間も、次の行動ゲージが紫でたまる。OFFにすると、選ぶ間も時間が進む（ボスの大技の前触れの時だけは、選ぶまで待つ）\n「タップ1回で決定」がOFFの時は、道具や呪文などの一覧は、1回目のタップで選んで、同じ所をもう1回タップで決定（スクロールを指で止めても決まらない）。ONにすると、1回のタップで決定\n音楽の音を「前の音」にすると、前までの音楽の鳴り方にもどる。音の重さを「軽い」にすると、音のひびきと重ねを止めて、スマホが軽くなる。周りの音は、町のざわめきや波・風の音（新しい音の時だけ）\nメニューの表示を「簡単」にすると、「呪文・技」の画面が簡単になる（覚えた技は、今の職業の技が先で強い技が上。お気に入りの並びかえと、使わない技の切り替えは出さない。前に決めたことは、そのまま戦いで使われる）。キャラごとに決められる` +(quickList(c).length ? '\n大事な物のボタン: 時の砂時計などを、画面の右上のボタン（使える場所だけ出る）・コントローラーのボタン・キーボードのTで、すぐ使える。「道具」の「大事な物」からも選べる' : '') + (g.input.touch ? '\n画面が消えると家族との通信がとぎれやすいので「画面を消さない」はONがおすすめ' : '') }));
    return box;
  }

  // もらえる 経験値を えらぶ まど（5つの 倍率と みじかい せつめい。カーソルは 今の 倍率）。えらんだ 倍率（やめる なら null）
  pickExpRate(now) {
    const items = EXP_RATES.map((r) => ({
      html: `${esc(EXP_RATE_NAMES[r])}${r === now ? '<span class="tag gold">今</span>' : ''}<span class="sk-desc">${esc(EXP_RATE_NOTES[r])}</span>`,
      right: `${r}倍`,
      value: r,
      cls: 'sk',
    }));
    const note = '戦いでもらえる経験値が、この倍になる。\n仲間・馬車の仲間も同じ。ゴールド・落とす物は同じ。';
    return this.pick('もらえる経験値', [...items, { label: 'やめる', value: null }], { wide: true, cls: 'foe-pick', start: now, note: { text: note, cls: 'info' } });
  }

  // 敵の 強さを えらぶ まど（4つの 強さと みじかい せつめい。カーソルは 今の 強さ）。えらんだ 倍率（やめる なら null）
  // lead … パーティーに さそわれて いる ときの リーダー（その 人の 設定 leadRate で 戦う）
  pickEnemyRate(now, lead = null, leadRate = null) {
    const items = ENEMY_RATES.map((r) => ({
      html: `${esc(ENEMY_RATE_NAMES[r])}${r === now ? '<span class="tag gold">今</span>' : ''}<span class="sk-desc">${esc(ENEMY_RATE_NOTES[r])}</span>`,
      right: `${r}倍`,
      value: r,
      cls: 'sk',
    }));
    const lines = ['魔物のHP・MP・攻撃・守り・素早さ・魔力が、この倍になる。', 'もらえる経験値・ゴールド・落とす物は同じ。', 'パーティーでは、リーダーの設定で戦う。'];
    if (lead) lines.push(`今は${lead.name}の設定で戦っている：${foeName(leadRate || 1)}`);
    return this.pick('敵の強さ', [...items, { label: 'やめる', value: null }], { wide: true, cls: 'foe-pick', start: now, note: { text: lines.join('\n'), cls: 'info' } });
  }
}

// キャンバスの 字（設定の「字の形」に あわせる。まだ 読みこんで いない 字は 読みこんでおく）
function canvasFont(px, text) {
  const fam = uiFontFamily();
  const f = `${px}px ${fam}, sans-serif`;
  try { document.fonts?.load(f, text).catch(() => {}); } catch { /* */ }
  return f;
}

// ───────────── ぜんたいマップ ─────────────
const MAP_COLORS = {
  [T.GRASS]: '#5bab4b', [T.FLOWERS]: '#79c663', [T.TALLGRASS]: '#4a953f', [T.DIRT]: '#caa367', [T.SAND]: '#ead79c', [T.WATER]: '#3c80d6',
  [T.DEEP]: '#2a58a8', [T.TREE]: '#2f7a36', [T.PINE]: '#2a6a3a', [T.MOUNTAIN]: '#8f8270', [T.HILL]: '#6cb558', [T.ROCK]: '#8f8270',
  [T.BRIDGE_H]: '#a8733e', [T.BROKEN_BRIDGE]: '#3c80d6', [T.SWAMP]: '#6a4a7a', [T.FOREST_FLOOR]: '#3f7d3a', [T.STEPPING]: '#8a9ab8',
  [T.CAVE_FLOOR]: '#6a5a4a', [T.CAVE_WALL]: '#1d1714', [T.CAVE_WATER]: '#1f3f6e', [T.BOSS_FLOOR]: '#5a4870',
  [T.PIER]: '#a8733e', [T.WHIRLPOOL]: '#9a8ad8',
};

// 地図の 地面（1マス 1ドットの 絵。行った ことの ある 所 だけ）
function paintGround(f, m, cv, x0, y0, w, h) {
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const ctx = ctxOf(cv);
  ctx.fillStyle = '#0a0b1e';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const mx = x0 + x, my = y0 + y;
      if (mx < 0 || my < 0 || mx >= m.w || my >= m.h) continue;
      if (!f.isExplored(mx, my)) continue;
      const t = m.gates.length ? effectiveTile(m, mx, my, (fl) => f.gateFlag(fl)) : tileAt(m, mx, my);
      ctx.fillStyle = themeHex(MAP_COLORS[t] || TILE_INFO[t]?.mapColor || (t >= 30 && t < 70 ? '#c8bfae' : '#555'), m.theme, t);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return cv;
}

// 小さい 地図（84×84 の 絵として かく）・大きい 地図（full）
//   第142回 M: 画面の こまかさ（devicePixelRatio）で かく。しるしの 形（ひし形・✓・！・人）が スマホでも くっきり
const MINI = 84, MINI_PX = 2;
let miniGround = null;
export function renderMiniMap(game, canvas, full = false) {
  const f = game.field;
  const m = f.map;
  if (!m) return;
  const dpr = Math.max(1, Math.min(3, globalThis.devicePixelRatio || 1));
  let x0 = 0, y0 = 0, W = MINI, H = MINI, pxPer = MINI_PX, k, ground;
  if (!full) {
    const css = Math.max(90, Math.min(170, 0.18 * Math.min(innerWidth, innerHeight))); // css/style.css の .hud-map canvas と 同じ
    k = css * dpr / MINI;
    const n = MINI / MINI_PX;
    x0 = Math.floor(f.me.x - n / 2);
    y0 = Math.floor(f.me.y - n / 2);
    ground = miniGround = paintGround(f, m, miniGround || makeCanvas(n, n), x0, y0, n, n);
  } else {
    // 画面に ちょうど 入る 大きさ（css の max-width・max-height）。せまい 町の 地図は 大きく
    const box = canvas.isConnected ? getComputedStyle(canvas) : null;
    pxPer = Math.min(12, (parseFloat(box?.maxWidth) || innerWidth * 0.86) / m.w, Math.min(canvas.maxH || 9999, parseFloat(box?.maxHeight) || innerHeight * 0.72) / m.h);
    W = m.w * pxPer;
    H = m.h * pxPer;
    k = dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    // 地面は 2秒ごとに かき直す（しるしだけ こまめに）
    const g = canvas.ground;
    if (!g || g.id !== m.id || performance.now() - g.at > 2000) canvas.ground = { id: m.id, at: performance.now(), cv: paintGround(f, m, g?.cv || makeCanvas(m.w, m.h), 0, 0, m.w, m.h) };
    ground = canvas.ground.cv;
  }
  const cw = Math.round(W * k), ch = Math.round(H * k);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const ctx = ctxOf(canvas);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(ground, 0, 0, cw, ch);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  // お店の しるし（行ったことが ある ところ だけ）。しるしより 目立たない ように、小さく うすく
  const is = full ? Math.max(8, Math.min(13, pxPer * 2.6)) : 7;
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = full ? 0.72 : 0.6;
  for (const b of m.boards || []) {
    if (!f.isExplored(b.x, b.y)) continue;
    const px = (b.x + 0.5 - x0) * pxPer - is / 2, py = (b.y + 0.5 - y0) * pxPer - is / 2;
    if (px + is < 0 || py + is < 0 || px > W || py > H) continue;
    ctx.drawImage(mapIconCanvas(b.kind), px, py, is, is);
  }
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = false;
  // ばしょの なまえ（行ったことが ある ところ だけ）
  const taken = [];
  if (full) {
    for (const p of m.id === 'overworld' ? Object.values(PLACES) : m.labels || []) {
      if (!f.isExplored(p.x + Math.floor(p.w / 2), p.y + Math.floor(p.h / 2))) continue;
      const size = Math.max(10, Math.min(15, pxPer * 3.6));
      ctx.font = canvasFont(size, p.name);
      const w = ctx.measureText(p.name).width;
      const x = Math.max(2, Math.min(W - w - 2, p.x * pxPer)), y = Math.max(size + 1, p.y * pxPer - 3);
      mapText(ctx, p.name, x, y, '#ffffff');
      taken.push([x, y - size, w, size + 2]);
    }
  }
  drawTreasureDots(game, ctx, { width: W, height: H }, x0, y0, pxPer, full); // 第142回 T: 見つけた 宝の洞窟（階段の 形。まだ・クリア済み）
  if (m.c11c) drawC11cMini(game, ctx, x0, y0, pxPer, full); // 第103回 A班: アルゴルが 今 いる 台
  drawQuestMarks(game, ctx, { width: W, height: H }, x0, y0, pxPer, full, taken);
}
function mapText(ctx, text, x, y, col) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(8, 8, 20, 0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = col;
  ctx.fillText(text, x, y);
}

// 仲間会話（はなす）: 仲間が 1人ずつ 今の 目標の ヒントを 話す。さいごに 行き先の 方角
const DIR8 = ['東', '南東', '南', '南西', '西', '北西', '北', '北東'];
export function questDirection(game) {
  const f = game.field;
  const m = marksFor(game).marks.find((x) => x.kind === 'main');
  // 第108回: 地図の 出入り口では 行けない 時（別の 地方・雲の上・ルーラ）
  if (!m) {
    const hop = difficultyOf(game.me).mainMarks ? questHop(game.me, f.mapId, currentObjective(game)) : null;
    if (!hop) return '';
    return hop.how === 'rura' ? `次の行き先へは、ルーラ（帰り道の羽）で「${hop.name}」へ飛ぶと近い。` : `次の行き先へは、空をとんで「${hop.name}」へ行こう。`;
  }
  if (m.sky) return `次の行き先へは、この地方の${m.sky === 'north' ? '北' : '南'}のはしから、空をとんで行ける。`;
  const dx = m.x + 0.5 - f.me.x, dy = m.y + 0.5 - f.me.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) return m.via ? '次の行き先へは、すぐそこの出入り口から行ける。' : '次の行き先は、すぐ近くだ。';
  const i = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  const where = `ここから${DIR8[i]}${dist > 40 ? 'のずっと先' : 'のほう'}`;
  return m.via ? `次の行き先へは、${where}にある出入り口から行ける。` : `次の行き先は、${where}。`;
}
export async function partyTalk(game) {
  const g = game;
  const obj = currentObjective(g);
  const p = g.party;
  const speakers = [];
  for (const s of p?.supports || []) speakers.push(memberTalk({ key: s.key, name: s.name, species: s.species }, obj));
  for (const gu of p?.guests || []) speakers.push(memberTalk({ key: gu.id, name: gu.name }, obj));
  g.audio.sfx('confirm');
  if (!speakers.length) await g.script.say(g.me.name, talkFor(obj, 'self'));
  for (const sp of speakers.slice(0, 4)) await g.script.say(sp.mon ? '' : sp.name, sp.text);
  const dir = questDirection(g);
  if (dir) await g.script.say('', `――${dir}`);
  const side = sideQuestHint(g.me);
  if (side) await g.script.say('', side);
  g.script.closeDialog();
}

// 地図の しるし（第142回 M。色と 形は render/map-marks.js・何を 出すかは quest-eyes.js）
//   赤の ひし形＝次の 行き先、青の 丸＝受けて いる 物（✓ … 報告できる）、黄色の「！」＝これから 受けられる 物、緑の 人＝いっしょの 家族、白い 矢印＝自分
// 小さい 地図の 外に ある ときは ふちに 矢印（メイン 1つ・受けて いる 物の 近い 2つ・家族・自分で えらんだ 人）。「！」は 絵の 中に 入った 時だけ
export function currentObjective(game) {
  return game.visitingLeader?.() ? game.party?.objective : game.me?.objective;
}
// 小さい 地図（84×84 の 絵）の 左下で、時計に かくれる 大きさ（スマホで 16・パソコンで 20 ほど）と、矢じるしの 半分
const CLOCK_COVER = 20, ARROW_HALF = 6;
const underClock = (px, py, canvas, size) => px < size && py > canvas.height - size;
// 矢じるしが 時計に かくれる 時は、ふちに そって 時計の 外まで ずらす（向きは そのまま）
export function clearOfClock(px, py, canvas) {
  const size = CLOCK_COVER + ARROW_HALF;
  if (!underClock(px, py, canvas, size)) return [px, py];
  return px <= canvas.height - py ? [px, canvas.height - size] : [size, py];
}
const MARK_RANK = { main: 0, subReady: 1, sub: 2, fam: 3, ask: 4 };
function drawQuestMarks(game, ctx, canvas, x0, y0, pxPer, full, taken = []) {
  const f = game.field;
  const { width: W, height: H } = canvas;
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 480);
  const R = full ? Math.max(5.6, Math.min(8.5, pxPer * 1.7)) : 4.1;
  const at = (x, y) => ({ px: (x - x0) * pxPer, py: (y - y0) * pxPer });
  const me = at(f.me.x, f.me.y - 0.3);
  const items = [];
  for (const m of marksFor(game).marks) {
    // 人は、今 立って いる 所に（歩いて いる 人も）
    const s = m.npc && f.npcState.get(m.npc);
    items.push({ ...m, ...(s ? at(s.x, s.y - 0.3) : at(m.x + 0.5, m.y + 0.5)) });
  }
  let near = 0;
  for (const p of familyMarks(game)) {
    if (p.x === undefined) continue;
    const q = at(p.x, p.via ? p.y : p.y - 0.3);
    if (!p.mate) {
      if (q.px > 0 && q.py > 0 && q.px < W && q.py < H) drawMark(ctx, 'other', q.px, q.py, R);
      continue;
    }
    // すぐ そばの 家族は、自分の 矢印に かくれない ように 少し 外へ
    const dx = q.px - me.px, dy = q.py - me.py, d = Math.hypot(dx, dy), min = R * 2.1;
    if (d < min) {
      const a = d > 0.5 ? Math.atan2(dy, dx) : (near * 2 * Math.PI) / 5 - Math.PI / 2;
      q.px = me.px + Math.cos(a) * min;
      q.py = me.py + Math.sin(a) * min;
      near++;
    }
    items.push({ kind: 'fam', label: p.name, via: p.via, ...q });
  }
  items.sort((a, b) => MARK_RANK[a.kind] - MARK_RANK[b.kind]);
  const r = R * 1.1;
  let shown = [];
  const outs = [];
  for (const m of items) {
    // 第135回 F4班: 小さい 地図の 左下は 昼・夜の 時計（.hud-clock）の 下なので、そこの しるしも 矢印に する
    const out = m.px < r || m.py < r || m.px > W - r || m.py > H - r || (!full && underClock(m.px, m.py, canvas, CLOCK_COVER));
    if (!out) shown.push(m);
    // 第108回: 大きな 地図では、はしの 出入り口（地図の いちばん はしの マス）の しるしも 絵の 中に
    else if (full) shown.push({ ...m, px: Math.max(r + 1, Math.min(W - r - 1, m.px)), py: Math.max(r + 1, Math.min(H - r - 1, m.py)) });
    else outs.push(m);
  }
  // 重なる 時は「！2」に まとめる・少し ずらす。上から メイン → 青 → 緑 → 黄色 に なる ように 後ろから かく
  shown = spreadMarks(joinAsks(shown, R * 1.8), R, W, H, me);
  if (outs.length) drawEdges(ctx, outs, canvas, pulse, shown);
  for (const m of [...shown].reverse()) drawMark(ctx, m.kind, m.px, m.py, R, { n: m.n, pulse, pin: m.pin });
  drawMark(ctx, 'me', me.px, me.py, R, { dir: f.me.dir });
  if (full) drawMarkNames(ctx, shown, me, R, W, H, pxPer, taken);
}
// ふちの 矢印（小さい 地図）
function drawEdges(ctx, outs, canvas, pulse, shown) {
  const cx = canvas.width / 2, cy = canvas.height / 2, r = 3.1, pad = 9;
  const far = (m) => Math.hypot(m.px - cx, m.py - cy);
  const nearest = (list, n) => list.sort((a, b) => far(a) - far(b)).slice(0, n);
  const picks = [
    ...nearest(outs.filter((m) => m.kind === 'main'), 1),
    ...nearest(outs.filter((m) => m.kind === 'sub' || m.kind === 'subReady'), 2),
    ...outs.filter((m) => m.kind === 'fam'),
    ...outs.filter((m) => m.kind === 'ask' && m.pin),
  ];
  const done = shown.map((m) => [m.px, m.py]);
  for (const m of picks) {
    const ang = Math.atan2(m.py - cy, m.px - cx);
    const spot = (a) => {
      const k = Math.min((cx - pad) / Math.max(1e-6, Math.abs(Math.cos(a))), (cy - pad) / Math.max(1e-6, Math.abs(Math.sin(a))));
      return clearOfClock(cx + Math.cos(a) * k, cy + Math.sin(a) * k, canvas);
    };
    // 同じ 向きに いくつか ある 時は、ふちに そって ずらす
    let p = spot(ang);
    for (let i = 1; i < 9 && done.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < r * 3); i++) p = spot(ang + Math.ceil(i / 2) * 0.27 * (i % 2 ? 1 : -1));
    done.push(p);
    drawEdgeMark(ctx, m.kind, p[0], p[1], r, ang, { pulse: pulse * 0.6 });
  }
}
// 大きい 地図の しるしの 名前。ほかの 字や しるしに 重なる 時は、別の がわへ。どこにも 入らない「！」や 青は 字だけ はぶく
function drawMarkNames(ctx, shown, me, R, W, H, pxPer, taken) {
  const size = Math.max(10, Math.min(14, pxPer * 3));
  const boxes = [...taken, [me.px - R, me.py - R, R * 2, R * 2]];
  for (const m of shown) { const q = R * (MARK_SIZE[m.kind] || 1) * (m.n > 1 && m.kind === 'ask' ? 1.5 : 1); boxes.push([m.px - q, m.py - R, q * 2, R * 2]); }
  // e … すきま（はじめは ほかの しるしから 少し はなして さがす。どの しるしの 名前か 分かる ように）
  const hit = (b, e = 0) => boxes.some((o) => b[0] - e < o[0] + o[2] && o[0] < b[0] + b[2] + e && b[1] < o[1] + o[3] && o[1] < b[1] + b[3]);
  for (const m of shown) {
    const more = m.n > 1 && !(m.kind === 'ask' && m.via) ? ` ほか${m.n - 1}` : '';
    let label = m.via && m.kind !== 'ask' ? `${m.label}${more}（この先）` : `${m.label}${more}`;
    ctx.font = canvasFont(size, label);
    // 第108回: 小さな 地図で 字が 入りきらない 時は「（この先）」を はぶく
    if (ctx.measureText(label).width > W - 4) label = m.label;
    const w = ctx.measureText(label).width, g = R * 1.6;
    const clampX = (x) => Math.max(2, Math.min(W - w - 2, x));
    const spots = [[m.px + g, m.py - size / 2], [m.px - g - w, m.py - size / 2], [clampX(m.px - w / 2), m.py - R * 1.4 - size], [clampX(m.px - w / 2), m.py + R * 1.4], [clampX(m.px + g * 0.6), m.py - R * 1.3 - size], [clampX(m.px + g * 0.6), m.py + R * 1.2]];
    const inside = spots.map(([x, y]) => [x, y, w, size + 1]).filter((q) => q[0] >= 1 && q[1] >= 1 && q[0] + w <= W - 1 && q[1] + size <= H - 1);
    const b = inside.find((q) => !hit(q, R * 0.55)) || inside.find((q) => !hit(q))
      || (m.kind === 'main' || m.kind === 'fam' ? [clampX(m.px + g), Math.max(1, Math.min(H - size - 2, m.py - size / 2)), w, size + 1] : null);
    if (!b) continue;
    boxes.push(b);
    mapText(ctx, label, b[0], b[1] + size * 0.88, MARK_TEXT[m.kind]);
  }
}

// 地図の しるしの せつめい（行ったことが ある お店 だけ）
function mapLegend(game) {
  const f = game.field;
  const seen = new Map();
  for (const b of f.map.boards || []) if (f.isExplored(b.x, b.y) && !seen.has(b.kind)) seen.set(b.kind, b.name);
  if (!seen.size) return null;
  const box = el('div', { class: 'map-legend small' });
  for (const [kind, name] of seen) box.append(el('span', { class: 'lg' }, el('img', { src: boardIconURL(kind), alt: '' }), name));
  return box;
}

// しるしの せつめい（地図の 下・メニューの「地図」）。絵は css/style.css の .qdot（地図の しるしと 同じ 色と 形）
function markLegend(dif, { fam = false, other = false, col = false } = {}) {
  const lg = (cls, text) => el('span', { class: 'lg' }, el('i', { class: `qdot ${cls}` }), text);
  return el('div', { class: `map-legend marks${col ? ' col' : ' small'}` },
    ...(dif.mainMarks ? [lg('qmain', '次の行き先')] : []),
    ...(dif.subMarks ? [lg('sub', '受けているクエスト'), lg('ready', '報告できる'), lg('ask', '受けられるクエスト')] : []),
    ...(fam ? [lg('fam', '一緒の家族')] : []),
    lg('me', '自分'),
    ...(other ? [lg('other', 'ほかの家族')] : []));
}

export function openWorldMap(game) {
  if (document.querySelector('.worldmap')) return;
  const back = el('div', { class: 'modal-back' });
  const box = el('div', { class: 'win panel center-panel worldmap', style: { width: 'auto', maxWidth: '96vw' } });
  const cv = makeCanvas(10, 10);
  const head = el('div', { class: 'wm-head' }, el('span', { class: 'gold', text: game.field.map.name }),
    el('button', { class: 'btn closebtn', text: '✕ 閉じる', 'aria-label': '地図を閉じる' }));
  // しるしの せつめい（ゲームの 難しさで 出さない しるしは のせない）
  const dif = difficultyOf(game.me);
  const fams = familyMarks(game), mates = fams.filter((p) => p.mate);
  const qlg = markLegend(dif, { fam: mates.length > 0, other: fams.some((p) => !p.mate) });
  // 別の 地図に いる 家族は、名前と 場所も（緑の しるしは そこへの 出入り口。歩いて 行けない 所の 人は しるしが ない）
  const away = mates.filter((p) => p.map).map((p) => el('div', { class: 'fam-at' }, el('i', { class: 'qdot fam' }), `${p.name}は、今「${MAPS[p.map]?.name || 'どこか'}」にいる`));
  box.append(...[head, cv, qlg, ...away, treasureLegend(game), mapLegend(game)].filter(Boolean), el('div', { class: 'small muted', text: game.input.touch ? '（タップで閉じる）' : '（B/Xで閉じる）' }));
  document.getElementById('ui').append(back, box);
  renderMiniMap(game, cv, true);
  // せつめいが 長くて まどに 入りきらない 時は、その 分 地図を ひくく（横むきの スマホは 地図の 右に せつめい … css）
  const over = box.scrollHeight - box.clientHeight;
  if (over > 0 && getComputedStyle(box).display === 'flex') { cv.maxH = Math.max(200, cv.offsetHeight - over - 2); renderMiniMap(game, cv, true); }
  const iv = setInterval(() => renderMiniMap(game, cv, true), 200);
  const h = { el: box, onNav: (a) => { if (a === 'b' || a === 'a' || a === 'map') close(); } };
  const close = () => {
    clearInterval(iv);
    game.input.pop(h);
    back.remove();
    box.remove();
    game.audio.sfx('cancel');
  };
  box.addEventListener('click', close);
  back.addEventListener('click', close);
  game.input.push(h);
}

// 第78回 3-6: かんたん表示の CSS（css/style.css は ほかの 人も かえるので、ここで 入れる。はじめて かんたん表示を 出した 時に 1回だけ）
//   技の 画面の すみ（見出しの 右下）に「かんたん表示（設定で変えられます）」
let simpleCssOn = false;
function addSimpleCss() {
  if (simpleCssOn || typeof document === 'undefined') return;
  simpleCssOn = true;
  const st = document.createElement('style');
  st.textContent = '.skills-view .sk-head .simple-note { text-align: right; font-size: 0.72em; color: var(--muted, #aab); margin: 0.05em 0.2em 0.1em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }';
  document.head.append(st);
}
