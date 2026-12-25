// 戦いの 呪文・特技・道具の せつめい（カーソルを 合わせた とき、メッセージの まどに 出す。2026年10月 見なおし）
//   1行め: 種類と 属性（炎属性の ダメージの 呪文 など）・MP・相手（敵1体・敵全体・自分 など）
//   2行め: 威力・効果の 目安（ふつうの 攻撃の 何倍・ダメージ・回復の 量・何が 上がるか）
//   3行め: せつめい（data の desc）。職業レベル・上位の 技なども
// 相手を えらぶ 前（敵が 1体・自分に かける・全体の 技でも）に 見える。client/battle.js の abilityMenu・itemMenu
import { ABILITIES, abilityTypeText, abilityRole } from '../../shared/data/abilities.js';
import { abilityFor, abilityLabel } from '../../shared/ability-label.js';
import { ITEMS } from '../../shared/data/items.js';
import { JOBS } from '../../shared/data/jobs.js';
import { SKILL_UPS } from '../../shared/data/skill-ups.js';
import { mpCost, jobPower, comboAllowed } from '../../shared/stats.js';
import { targetText, itemDetail } from './info.js';
// 第38回 C: バフ・デバフは 3回行動のあいだ。じわじわ回復は 技なら 4回・道具は 3回（第118回 R1。shared/buff-acts.js）
import { REGEN_BASE, REGEN_SKILL } from '../../shared/buff-acts.js';
// 第50回 N1: 今の 魔力・回復魔力での 威力の 目安（shared/skill-power.js）
import { powStats, powMults, partPower, partPowerText } from '../../shared/skill-power.js';
export { powStats };
// 第50回 D4: 上の 職業の 技ほど 補助が 長く・2段階・回復が 多い（shared/skill-tier.js）。文は tierText だけで つくる
import { skillMods, TIER_MODS } from '../../shared/skill-tier.js';
import { stackMult } from '../../shared/battle.js';
// 第119回 R8: ためた 気で 強く なる 技（data/ki-r119.js）
import { kiSkill, KI_MAX } from '../../shared/data/ki-r119.js';

const STAT = { atk: '攻撃力', def: '守備力', agi: '素早さ', mag: '魔力', heal: '回復魔力', eva: 'かわしやすさ', dfn: '守備力', hit: '命中' };
const STATUS = { sleep: 'ねむり', paralyze: 'マヒ', confuse: '混乱', blind: 'まぼろし', silence: '呪文ふうじ', poison: '毒', stop: '動けない' };
const SEED = { str: '力', def: '身の守り', agi: '素早さ', mag: '攻撃魔力', hp: '最大HP', mp: '最大MP', heal: '回復魔力' };
const ITEM_TARGET = { self: '自分', ally: '味方1人', deadAlly: '死んだ味方1人', allies: '味方全員' };

const num = (x) => (Math.round(x * 10) / 10).toString();
const range = (b, k = 1) => (Array.isArray(b) ? `${Math.round(b[0] * k)}〜${Math.round(b[1] * k)}` : `${Math.round((b || 0) * k)}`);
const pct = (x) => `${Math.round(x * 100)}%`;

// 補助の 倍率と 回数（tm: 技の ランクの こうか。2段階の 技は 2段階めの 倍率）
//   基本職 … 攻撃力1.3倍・3回行動のあいだ ／ 伝説 … 攻撃力1.8倍（2段階）・5回行動のあいだ
function tierText(m, tm, acts = true) {
  const st = tm.stages >= 2 ? `${num(stackMult(m, tm.stages))}倍（${tm.stages}段階）` : `${num(m)}倍`;
  return acts ? `${st}・${tm.acts}回行動の間` : `${st}（${tm.acts}回行動）`;
}

// 1つの 効果の 威力の 目安（pm: 職業レベルを かけた 威力の 倍率。own: 技〈じわじわ回復は REGEN_SKILL 回〉。道具は false）
// st: 今の 魔力・回復魔力（{ mag, heal }。あれば 魔力で 上がる 呪文は 今の 魔力での ダメージ・回復を 出す。第50回 N1）
// tm: 技の ランクの こうか（skill-tier.js。道具・ランク0は TIER_MODS[0]。第50回 D4）
function partText(e, pm, own = false, st = null, tm = TIER_MODS[0]) {
  if (!e) return '';
  switch (e.type) {
    case 'phys': {
      const m = (e.mult ?? 1) * pm;
      const hits = e.hits > 1 ? `×${e.hits}回${e.random ? '（ランダム）' : ''}` : '';
      const extra = [e.ignoreDef ? `守りを${pct(e.ignoreDef)}むし` : '', e.status ? `${STATUS[e.status.status] || ''}（${pct(e.status.chance ?? 1)}）` : '', e.debuff ? `${STAT[e.debuff.stat] || ''}${tierText(e.debuff.mult, tm, false)}` : ''].filter(Boolean).join('・');
      return `普通の攻撃の約${num(m)}倍${hits}${extra ? `・${extra}` : ''}`;
    }
    case 'magic':
      if (st) return `${nowText(e, pm, st)}${e.status ? `・${STATUS[e.status.status] || ''}` : ''}`;
      return `ダメージ約${range(e.base, pm)}${e.stat === 'heal' ? '（回復魔力で上がる）' : (e.thr ?? 20) < 99 ? '（魔力で上がる）' : ''}${e.status ? `・${STATUS[e.status.status] || ''}` : ''}`;
    case 'heal': return st && !e.fixed ? `今の回復魔力でHPを約${range(nowRange(e, pm, st), tm.healMul)}回復` : `HPを約${range(e.base, pm * tm.healMul)}回復`;
    case 'regen': return st && !e.fixed ? `毎ターンの初めにHPを${range(nowRange(e, pm, st), tm.healMul)}回復・${own ? REGEN_SKILL : REGEN_BASE}回（今の回復魔力で）` : `毎ターンの初めにHPを${range(e.base, tm.healMul)}回復・${own ? REGEN_SKILL : REGEN_BASE}回`;
    // 推理（弱点の 属性で 攻撃）・ミナデイン（仲間の MPを 集める）
    case 'deduce':
    case 'gather': return e.base ? (st ? nowText(e, pm, st) : `ダメージ約${range(e.base, pm)}`) : '';
    // 第72回: 元気玉（集めたHP×倍率。戦いの 中は 今の みんなで どれくらいか。shared/skill-power.js）
    case 'genki': return partPowerText(partPower(e, pm, st));
    case 'mpHeal': return `MPを約${range(e.base)}回復`;
    case 'buff': {
      const st = (e.stats || [e.stat]).map((s) => STAT[s] || s).join('・');
      const foe = e.target === 'enemy' || e.target === 'enemies' ? '敵の' : '';
      if (e.add) return `${foe}${st}+${pct(Math.min(0.6, e.add * tm.stages))}${tm.stages >= 2 ? `（${tm.stages}段階）` : ''}・${tm.acts}回行動の間`;
      return `${foe}${st}${tierText(e.mult, tm)}`;
    }
    case 'debuff': return `敵の${(e.stats || [e.stat]).map((s) => STAT[s] || s).join('・')}${tierText(e.mult, tm)}${e.chance ? `（${pct(e.chance)}）` : ''}`;
    case 'status': return `${STATUS[e.status] || e.status}にする（${pct(e.chance ?? 1)}）${e.also ? `・${STATUS[e.also.status] || ''}` : ''}`;
    case 'atbSet': return `敵の動きを止める（${pct(e.chance ?? 1)}）`;
    case 'cure': return `${(e.statuses || []).map((s) => STATUS[s] || s).join('・')}を治す`;
    case 'revive': return `生き返らせる（HP${pct(Math.min(1, (e.hpRatio || 0.25) * tm.healMul))}）`;
    case 'reviveAll': return '倒れた味方みんなを生き返らせる';
    case 'charge': return e.mult > 1 ? `次の一撃の力が${num(e.mult)}倍` : ''; // 第135回: ためは 当たった 最初の 1回だけに のる（mult 1 は ためない 技）
    case 'drainHp': return `普通の攻撃の約${num((e.mult ?? 1) * pm)}倍・HPを吸い取る`;
    case 'drainMp': return `MPを${range(e.amount)}吸い取る`;
    case 'cover': return `味方をかばう・${TIER_MODS[0].acts}回行動の間${e.defMult ? `（守備力${num(e.defMult)}倍）` : ''}`;
    case 'steal': return `物をぬすむ（${pct(e.chance ?? 1)}）`;
    case 'dispel': return '敵の強化を消す';
    case 'escape': return '戦いからにげる';
    case 'seed': return `${SEED[e.stat] || ''}が${range(e.amount)}上がる（ずっと）`;
    case 'multi': return (e.parts || []).map((p) => partText(p, pm, own, st, tm)).filter(Boolean).join('＋');
    default: return '';
  }
}

// 今の 魔力での ダメージ（「今の魔力でダメージ約120〜150」。相手の 耐性は 考えない）
function nowText(e, pm, st) {
  return partPowerText(partPower(e, pm, st));
}
function nowRange(e, pm, st) {
  const p = partPower(e, pm, st);
  return p ? [p.min, p.max] : e.base;
}

// リストの 2行めに 出す 威力の みじかい 文（第50回 N1。オートで 使う 技・メニューの「呪文・技」）
//   物理「威力×1.8」・魔力「今の魔力でダメージ約120〜150」・回復「今の回復魔力で約80〜95回復」・そのほかは 効果の 文
// st: 今の 魔力（{ mag, heal }。たくさん ならべる ときは 先に powStats で 1回だけ 出して わたす）
export function skillPowerLine(id, pc, { who = pc, st = powStats(pc) } = {}) {
  const a = abilityFor(id, who);
  if (!a?.effect) return '';
  const { pm } = powMults(pc, id);
  // 第50回 D4: 上の 職業の 技は 回復が 多い（ランクの 倍率）
  const tm = skillMods(pc, id);
  const one = (e) => {
    if (e?.type === 'multi') return (e.parts || []).map(one).filter(Boolean).join('＋');
    const heal = e?.type === 'heal' || e?.type === 'regen';
    const p = partPower(e, heal ? pm * tm.healMul : pm, st);
    return p ? partPowerText(p) : partText(e, pm, true, st, tm);
  };
  return one(a.effect);
}

// 第71回: メニューの お気に入り（ならびかえ）で えらんでいる 技の せつめい。戦いの せつめいと おなじ 中身を みじかく
//   head: 【種類（属性）】MP・相手 / pow: 威力の 目安（skillPowerLine）/ desc: せつめい / warn: ''（第118回 R1: 転職の ペナルティの ⚠ は なくした。形は のこす）
export function skillCardInfo(id, pc, who = pc) {
  const a = abilityFor(id, who);
  if (!a) return null;
  const cost = a.effect?.type === 'mahouken' ? null : pc ? mpCost(pc, id) : a.mp || 0;
  return {
    head: `【${abilityTypeText(a)}】${cost === null ? '' : `MP${cost}・`}${targetText(a) || '—'}`,
    pow: skillPowerLine(id, pc, { who }),
    desc: a.desc || '',
    warn: '',
  };
}

// 技の 効果の 目安（メニューの「呪文・技」にも 出す）
export function skillEffectText(id, pc, who = pc) {
  const a = abilityFor(id, who);
  if (!a) return '';
  return partText(a.effect, pc ? jobPower(pc, id) : 1, true, powStats(pc), skillMods(pc, id));
}

// 呪文・特技の せつめい（pc: 使う 人。{ job, jobs }。touch: タッチの とき「もう一度タップで使う」）
// who: 名前・説明を きめる 人（look を 見る。男の子の 美少女戦士などは かわる。ability-label.js。look の ない pc なら もとの まま）
// compact: スマホの たてむき（第61回）。3行まで: 見出し・威力・せつめいの 1文め（⚠だけ そえる。「もう一度タップ」は 出さない）
export function battleSkillText(id, pc, { touch = false, who = pc, compact = false } = {}) {
  const a = abilityFor(id, who);
  if (!a) return '';
  const lines = [];
  const pm = pc ? jobPower(pc, id) : 1;
  // 見出し（「炎属性のダメージの呪文」など。属性も ここに 入る）・MP・相手
  const cost = a.effect?.type === 'mahouken' ? null : pc ? mpCost(pc, id) : a.mp || 0;
  // compact: 「炎属性のダメージの呪文」→「炎・ダメージの呪文」、「今の魔力でダメージ約22〜30」→「ダメージ約22〜30」
  const type = compact ? abilityTypeText(a).replace(/属性の/, '・') : abilityTypeText(a);
  lines.push(`【${type}】${cost === null ? '' : `MP${cost}・`}${targetText(a) || '—'}`);
  const role = abilityRole(a);
  const pw0 = partText(a.effect, pm, true, powStats(pc), skillMods(pc, id));
  const pw = compact && pw0 ? pw0.replace(/^今の[^で、]{1,8}で/, '') : pw0;
  if (pw) lines.push(`${role === 'dmg' ? '威力' : '効果'}：${pw}`);
  // 第119回 R8: 戦いの 中で 気を ためる 技を 覚えて いる 人（pub の pow.ki）には、気で 強く なる 技に 今の 気の 数
  const kiLine = kiInfoLine(a, pc);
  if (kiLine) lines.push(kiLine);
  const notes = [];
  if (pm > 1 && role !== 'sup') notes.push(`職業レベルで威力+${Math.round((pm - 1) * 100)}%`);
  if (SKILL_UPS[id] && ABILITIES[SKILL_UPS[id]]) notes.push(`${abilityLabel(SKILL_UPS[id], who)}の上位の技`);
  if (a.kind === 'combo' && pc?.job && JOBS[pc.job] && !comboAllowed(pc, id)) notes.push('⚠今の職業では使えない');
  if (compact) {
    const warn = notes.filter((n) => n.startsWith('⚠'));
    // 第114回 A2班: 型・場面の ある 技（マスター技）は 説明の 1行（何で 強く なるか・とくいな 場面）を 出す（data/master-r114.js の idLine）
    lines.push([a.idLine || firstSentence(a.desc), warn.length ? `（${warn.join('・')}）` : ''].filter(Boolean).join(''));
    return lines.filter(Boolean).join('\n');
  }
  lines.push([a.desc || '', notes.length ? `（${notes.join('・')}）` : ''].filter(Boolean).join(''));
  if (touch) lines.push('▶もう一度タップで使う');
  return lines.filter(Boolean).join('\n');
}

// 第119回 R8: 「気：2／3（この技は気で強くなる）」（気を ためる 技を 覚えて いない 人・気で 強く ならない 技は ''）
export function kiInfoLine(a, pc) {
  const n = pc?.pow?.ki;
  if (!Number.isFinite(n) || !kiSkill(a)) return '';
  return `気：${n}／${KI_MAX}（この技は気で強くなる）`;
}

// せつめいの 1文め（「。」まで。かっこの 中の 「。」では 切らない）
export function firstSentence(desc) {
  const t = String(desc || '');
  let depth = 0;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '（' || ch === '「' || ch === '(') depth++;
    else if ((ch === '）' || ch === '」' || ch === ')') && depth > 0) depth--;
    else if (ch === '。' && depth === 0) return t.slice(0, i + 1);
  }
  return t;
}

// 戦いの 呪文・特技の 一覧: 長おし・Yキーで お気に入り（第27回）の ひとこと を そえる
// 第106回: pad … コントローラーが つながって いる（L・R で 種類・左右で 1画面・右スティックで この せつめい）
export function favHint(text, touch = false, pad = false) {
  if (!text) return text;
  if (touch) return text.replace('▶もう一度タップで使う', '▶もう一度タップで使う・長おしでお気に入り');
  // 第69回: 種類（タブ）は L・R（キーボードの Q・E）で かえる
  // 第107回: 技の 一らんは 2れつ（上下 … 同じ れつ・左右 … となり・はしで 1画面。docs/plan-r107-grid.md）
  // 第114回 A1班: L・R は ★お気に入り と ほかの技の 種類を 回る
  if (pad) return `${text}\n（L・Rでお気に入り・ほかの技・左右でとなり（はしで1画面）・右スティックでせつめい）\n（長おし・Yキーでお気に入り）`;
  return `${text}\n（L・R〈Q・E〉でお気に入り・ほかの技を切り替え）\n（長おし・Yキーでお気に入り）`;
}

// 第71回: 戦いの 技の せつめいの ☆お気に入り ボタンの 下の ひとこと（どう おせば お気に入りに できるか）
//   スマホ: 長おし / キーボード・ゲームパッド: Y（on: もう お気に入り → はずす）
// 第131回 R131U: sort … ★お気に入りの 一覧（長おし・Y の まどに「並び替え」も ある）
export function favKeyHint(touch = false, on = false, sort = false) {
  return `${touch ? '長おし' : 'Y'}：${on ? '外す' : 'お気に入り'}${sort ? '・並び替え' : ''}`;
}

// 第111回 A班: 戦いの 技の 一覧の「オートで 使わない」の 印・せつめいの ボタンと、ボタンの 下の ひとこと（どう おせば 切りかわるか）
//   スマホ: ボタンを タップ / コントローラー: L2・R2 / キーボード: O キー
// 第118回 R2（M4）: 「使わない 技」は 1つ（オートでも 自分で 選ぶ 時も 出ない）ので「オート」の 文字を とった
export const AUTO_OFF_TAG = '使わない';
export const AUTO_OFF_TITLE = '使わない技（オートでも、自分で選ぶ時も出ない）';
export const AUTO_OFF_BTN = '×使わない';
export const AUTO_ON_BTN = '○使う';
export function autoKeyHint(touch = false, pad = false) {
  if (pad) return 'L2・R2：切り替え';
  return touch ? 'タップ：切り替え' : 'Oキー：切り替え';
}

// 道具の せつめい（戦いの 中）
export function battleItemText(id, { touch = false } = {}) {
  const it = ITEMS[id];
  if (!it) return '';
  const lines = itemLines(it);
  if (touch) lines.push('▶もう一度タップで使う');
  return lines.join('\n');
}

// 道具の 1〜3行め（だれに・効果・せつめい）。戦いと メニューで おなじ 文
function itemLines(it) {
  const lines = [`【道具】${ITEM_TARGET[it.target] || '自分'}`];
  const pw = partText(it.effect, 1);
  if (pw) lines.push(`効果：${pw}`);
  if (it.desc) lines.push(it.desc);
  return lines;
}

// どこで 使えるか（第27回 メニューの 道具）
export function itemWhereText(it) {
  if (!it || it.type !== 'use') return '';
  // 場所が 変わる 道具: 使える 地図の きまりは shared/data/warp-kinds.js
  if (it.effect?.type === 'warp') return '使える所：外・町・洞窟や塔の中・地下や空の上の世界（戦いと秘密のダンジョンでは使えない）';
  if (it.effect?.type === 'exit') return '使える所：ダンジョン・空に浮かぶ島・地下の世界';
  if (it.battle && it.field) return '使える所：戦い・フィールド';
  if (it.battle) return '使える所：戦いだけ';
  if (it.field) return '使える所：フィールドだけ（戦いでは使えない）';
  return '';
}

// メニューの「道具」の せつめい（第27回）。使う 道具は 戦いと おなじ 文（だれに・効果・せつめい）＋ 使える所。
// 装備・素材・大事な物は info.js の itemDetail（強さ・装備できる 人）。touch: スマホで「もう一度タップで…」
const GEAR = ['weapon', 'armor', 'shield', 'head', 'acc'];
export function menuItemText(id, { touch = false, mons = null } = {}) {
  const it = ITEMS[id];
  if (!it) return '';
  const lines = it.type === 'use' && it.effect ? [...itemLines(it), itemWhereText(it)] : [itemDetail(id, mons)];
  if (touch && it.type !== 'key') lines.push(`▶もう一度タップで${it.type === 'use' && it.field ? '「使う」など' : GEAR.includes(it.type) ? '「装備する」など' : '「捨てる」など'}`);
  return lines.filter(Boolean).join('\n');
}
