// ふしぎなかじ屋（ドラクエ風の カウンター）
//
// 「今日は何をする？」→ 作る／きたえる／やめる
//   作る:     レシピを えらぶ（みぎに 素材の 数・みんなの 強さが どう かわるか）→「〇〇と〇〇ゴールドがいる。作るか？」
//             →「すぐに装備するか？」→「だれが装備する？」
//   きたえる: 装備を えらぶ（E は 装備している 物）→ みぎに きたえる 前→あとの 強さと 素材
//             第35回: 店で 買える 装備（★1）は きたえられない ので 一覧に 出さない。
//             ただし 生まれ変わりの もとに なる 店の 武器（銅の剣 など 5つ）は 出して、れん金がまの レシピを 見せる
//             （第36回: かくさない。知らない 人には、本だな・メモ・親方で わかると 出す）
//             →「〇〇にきたえるには〇〇がいる。きたえるか？」→ カン！カン！カン！
//   第117回 G1班: 錬金がまを なくした。限界突破は 新しくは できない。
//   効果:     +3・+5 まで 鍛えた 装備の「効果の わく」に 素材を 入れる（data/forge-fx.js。素材で 効果が 決まる）
//             だれの → どの 装備（わくの ようす）→ どの わく → どの 素材（つく 効果・いる 物）→「入れるか？」→ トン、トン…キラリ！
import { sourcesFlow } from './sources.js?v=71877288ec11';
import { salvageOf } from '../../shared/data/salvage.js?v=71877288ec11';
import { el, esc } from './dom.js?v=71877288ec11';
import { Counter, compareTeam, itemInfo, whoItems, myTeam } from './counter.js?v=71877288ec11';
import { request } from './shop.js?v=71877288ec11';
import { rankText } from './info.js?v=71877288ec11';
import { rareNameHtml } from './rarity.js?v=71877288ec11';
import { ITEMS } from '../../shared/data/items.js?v=71877288ec11';
import { UPGRADE_TYPES, UPGRADE_MAX } from '../../shared/data/items-forge.js?v=71877288ec11';
import { recipeOf, upgradeCost, lackOf, canUpgrade, maxPlus, isShopForge, rebirthOf } from '../../shared/data/forge.js?v=71877288ec11';
// 第88回: 生まれ変わりの 条件（竜神の玉を 持つ など。shared/gear-r88.js）
import { rebirthNeedLack, rebirthNeedText } from '../../shared/gear-r88.js?v=71877288ec11';
import { REBIRTH_START } from '../../shared/data/items-alchemy.js?v=71877288ec11';
import { setForgeViewer } from '../../shared/data/forge.js?v=71877288ec11';
// 第117回 G1班: 効果の わく（shared/data/forge-fx.js）
import { GEAR_FX, fxText, fxListOf, baseOf } from '../../shared/data/gear-fx.js?v=71877288ec11';
import { FX_SLOT_PLUS, FX_SLOT_HELP, fxSlotCount, fxSlotsOpen, fxNextSlotPlus, fxMatsFor, fxSlotCost, fxSlotBlock, fxSlotV, fxPart } from '../../shared/data/forge-fx.js?v=71877288ec11';
import { computeStats, itemCount } from '../../shared/stats.js?v=71877288ec11';
import { boardIconURL } from '../render/boards.js?v=71877288ec11';

const BONUS_NAMES = { str: '力', def: '身の守り', agi: '素早さ', mag: '攻撃魔力', heal: '回復魔力', hp: '最大HP', mp: '最大MP' };

// きたえる 回数を 見る 人を 自分の キャラに（道具の 説明・かじ屋の 画面。shared/data/forge.js）
export function bindForgeViewer(game) {
  setForgeViewer(() => game.me || null);
}

const HINTS = {
  craft: '素材とゴールドで、店では売っていない物を作る。\n装備のほか、薬や素材も作れる。\n物語が進むと、作れる物が増える。',
  upgrade: `店では買えない装備（★2から）を鍛える。1回ごとに攻撃力や守備力が上がる。\n店の品（★1）は、鍛えられない。\n鍛えられる回数は、装備のランクで決まる。（最大+${UPGRADE_MAX}）\n+3からは星のかけらもいる。\n+${FX_SLOT_PLUS[0]}と+${FX_SLOT_PLUS[1]}で、効果のわくが1つずつ開く。`,
  fx: `${FX_SLOT_HELP}\n（今ついている効果は、そのまま）`,
  salvage: 'いらない装備（★2から）を分解して、素材にもどす。\n鍛える時に使う素材が手に入る。\n店の品（★1）・ボスの品・装備している物は分解できない。',
  exit: '',
};

const hint = (text) => (text ? el('div', { class: 'detail', text }) : null);

// 生まれ変わりの もとに なる 店の 武器（銅の剣 など。items-alchemy.js の REBIRTH_START）
const REBIRTH_FROM = new Set(REBIRTH_START.map((x) => x.from));
const isRebirthSeed = (id) => REBIRTH_FROM.has(ITEMS[id]?.base || id);
const seedOf = (id) => REBIRTH_START.find((x) => x.from === (ITEMS[id]?.base || id));

// 「鉄のかけら2個・星のかけら1個」
export function matsText(mats) {
  return mats.map(([id, n]) => `${ITEMS[id]?.name || id}${n}個`).join('・');
}

// 必要な 素材と ゴールド（いる数・持っている数。たりない ものは 赤）
function costBlock(game, cost) {
  const me = game.me;
  const box = el('div', { class: 'forge-cost' },
    el('span', { class: 'hd', text: '必要な物' }), el('span', { class: 'hd n', text: 'いる' }), el('span', { class: 'hd n', text: '持っている' }));
  const row = (name, need, have, ok) => box.append(
    el('span', { class: 'nm', text: name }), el('span', { class: 'n', text: need }), el('span', { class: `n ${ok ? 'ok' : 'ng'}`, text: have }));
  for (const [id, n] of cost.mats) {
    const have = itemCount(me, id);
    row(ITEMS[id]?.name || id, `${n}`, `${have}`, have >= n);
  }
  row('ゴールド', `${cost.gold}`, `${me.gold}`, me.gold >= cost.gold);
  return box;
}

export async function forgeUI(game, data) {
  bindForgeViewer(game);
  ensureFxCss();
  const ct = new Counter(game, { title: data.name || '不思議な鍛冶屋', keeper: data.keeper || '鍛冶屋', icon: boardIconURL('smith') });
  let line = data.hello || 'ここは不思議な鍛冶屋だ。\n今日は何をする？';
  while (!ct.closed) {
    await ct.say(line);
    ct.info(hint(HINTS.craft));
    const cmd = await ct.pick([
      { label: '作る', value: 'craft' },
      { label: '鍛える', value: 'upgrade' },
      { label: '効果', value: 'fx' },
      { label: '分解する', value: 'salvage' },
      { label: 'やめる', value: 'exit' },
    ], { back: null, onMove: (x) => ct.info(hint(HINTS[x?.value])) });
    if (ct.closed) return;
    if (!cmd || cmd.value === 'exit') break;
    if (cmd.value === 'craft') await craftLoop(game, ct, data);
    else if (cmd.value === 'salvage') await salvageLoop(game, ct);
    else if (cmd.value === 'fx') await fxLoop(game, ct);
    else await upgradeLoop(game, ct);
    line = 'ほかに何かするか？';
  }
  if (ct.closed) return;
  ct.list(null);
  ct.info(null);
  await ct.say('またいつでも来てくれ。\n良い素材が手に入ったら、見せてくれよ。');
  await ct.tap(1400);
  ct.close();
}

// ───────────── 第64回 ⑥b: 分解する（ふくろの 装備 → 素材。data/salvage.js）─────────────
async function salvageLoop(game, ct) {
  let line = 'どれを分解する？\n（袋の装備だけ。店の品は分解できない）';
  let idx = 0;
  while (!ct.closed) {
    const list = (game.me.items || []).filter((e) => e.n > 0 && salvageOf(e.id));
    if (!list.length) {
      ct.list(null);
      ct.info(null);
      await ct.say('おや？分解できる装備を持っていないようだな。\n店の品（★1）や、装備している物は分解できないんだ。');
      await ct.tap(2000);
      return;
    }
    await ct.say(line);
    const rows = list.map((e, i) => ({ value: i, label: ITEMS[e.id].name, html: `${rareNameHtml(e.id)}${e.n > 1 ? `<span class="cnt">×${e.n}</span>` : ''}`, right: '分解' }));
    const pick = await ct.pick(rows, {
      start: Math.min(idx, rows.length - 1),
      onMove: (x) => ct.info(x ? hint(`分解すると：${matsText(salvageOf(list[x.value].id))}\n（${ITEMS[list[x.value].id].name}はなくなる）`) : null),
    });
    if (ct.closed || !pick) return;
    idx = pick.value;
    const id = list[pick.value].id;
    const yes = await ct.ask(`${ITEMS[id].name}を分解すると、\n${matsText(salvageOf(id))}になる。\n分解するか？`);
    if (ct.closed) return;
    if (yes !== 0) { line = 'ほかに分解する物はあるか？'; continue; }
    game.audio.sfx('hammer');
    const res = await request(game, { kind: 'forge', action: 'salvage', id });
    await ct.say(res.text || '');
    await ct.tap(1600);
    line = 'ほかに分解する物はあるか？';
  }
}

// ───────────── 作る ─────────────
function recipeBox(game, id) {
  const r = recipeOf(id);
  const box = itemInfo(game, id);
  if (!box || !r) return box;
  box.insertBefore(costBlock(game, r), box.children[2] || null);
  return box;
}

async function craftLoop(game, ct, data) {
  let line = '何を作る？';
  let idx = 0;
  while (!ct.closed) {
    await ct.say(line);
    const rows = (data.recipes || []).filter((id) => ITEMS[id] && recipeOf(id)).map((id) => {
      const lack = lackOf(game.me, recipeOf(id));
      return {
        value: id,
        label: ITEMS[id].name,
        html: `${esc(ITEMS[id].name)}${lack.ok ? '<span class="tag up">作れる</span>' : ''}`,
        right: `${recipeOf(id).gold}G`,
        rightCls: lack.ok ? 'gold' : 'dis',
      };
    });
    if (data.locked) rows.push({ value: '__locked', html: `<span class="muted">？？？　×${data.locked}</span>`, right: 'ひみつ', disabled: true });
    const pick = await ct.pick(rows, {
      start: idx,
      onMove: (x) => ct.info(x?.value === '__locked' ? hint('物語が進むと、作れる物が増える。\n新しい素材を見つけたら、また来てくれ。') : x ? recipeBox(game, x.value) : null),
    });
    if (ct.closed || !pick) return;
    idx = rows.findIndex((r) => r.value === pick.value);
    line = await craftOne(game, ct, pick.value);
  }
}

async function craftOne(game, ct, id) {
  const it = ITEMS[id];
  const r = recipeOf(id);
  const AGAIN = 'ほかに作る物はあるか？';
  const lack = lackOf(game.me, r);
  if (lack.mats.length) {
    await ct.say(`${it.name}を作るには、\n${matsText(r.mats)}がいる。\n素材が足りないようだな。`);
    await ct.tap(2400);
    await sourcesFlow(game, ct, lack.mats); // 第64回 ⑥a: 入手先
    return AGAIN;
  }
  if (lack.gold) {
    await ct.say(`${it.name}を作るには、${r.gold}ゴールドいる。\nおや？ゴールドが足りないようだな。`);
    await ct.tap(2000);
    return AGAIN;
  }
  const yes = await ct.ask(`${it.name}を作るには、\n${matsText(r.mats)}と${r.gold}ゴールドがいる。\n作るか？`);
  if (ct.closed || yes !== 0) return AGAIN;
  let who = null;
  const rows = compareTeam(game, id);
  if (rows.some((x) => x.can && !x.same)) {
    const now = await ct.ask('完成したら、すぐに装備するか？');
    if (ct.closed) return AGAIN;
    if (now === 0) {
      await ct.say('だれが装備する？');
      const w = await ct.pick(whoItems(rows), { box: 'info', back: '装備しない' });
      if (w) who = w.value;
    }
  }
  if (ct.closed) return AGAIN;
  game.audio.sfx('hammer');
  const res = await request(game, { kind: 'forge', action: 'craft', id, who });
  ct.updGold();
  if (!res.ok) {
    await ct.say(res.text || 'おや？何かおかしいようだな。');
    await ct.tap(2000);
    return AGAIN;
  }
  setTimeout(() => game.audio.sfx(who ? 'buff' : 'item'), 700);
  ct.info(recipeBox(game, id));
  await ct.say(res.text, { narr: true });
  await ct.tap(2600);
  return `いい仕上がりだろう？\n${AGAIN}`;
}

// ───────────── きたえる ─────────────
// きたえられる 装備（装備している 物 → ふくろの 物）。まものの 仲間が 武器や よろいを 装備しても おなじ
function candidates(game) {
  const out = [];
  // 店で 買える 装備（★1）は きたえられない ので 出さない。生まれ変わりの もとの 店の 武器だけ（seed）出す（第35回）
  // 第88回: 店の 品でも かじ屋で 生まれ変わる 品（rebirthOf の shop。木刀）は ふつうに 出す
  const shown = (id) => !isShopForge(id) || isRebirthSeed(id) || !!rebirthOf(id);
  const isSeed = (id) => isShopForge(id) && !rebirthOf(id);
  for (const m of myTeam(game)) {
    for (const slot of UPGRADE_TYPES) {
      const id = m.char.equip?.[slot];
      if (id && ITEMS[id] && shown(id)) out.push({ id, who: m.key, whoName: m.name, char: m.char, seed: isSeed(id) });
    }
  }
  for (const e of game.me.items || []) {
    // 第88回 G2班: 生まれ変わる アクセ（オリハルコンの像）も 出す
    if (e.n > 0 && (UPGRADE_TYPES.includes(ITEMS[e.id]?.type) || (ITEMS[e.id]?.type === 'acc' && rebirthOf(e.id))) && shown(e.id)) out.push({ id: e.id, who: null, n: e.n, seed: isSeed(e.id) });
  }
  return out;
}

function statLines(id) {
  const it = ITEMS[id];
  const out = new Map();
  if (it.type === 'weapon') out.set('atk', ['攻撃力', it.atk || 0]);
  else out.set('def', ['守備力', it.def || 0]);
  for (const [k, v] of Object.entries(it.bonus || {})) out.set(k, [BONUS_NAMES[k] || k, v]);
  return out;
}

const signed = (k, v) => (k === 'atk' || k === 'def' ? `${v}` : `${v > 0 ? '+' : ''}${v}`);

// きたえる 前 → あと
function upgradeBox(game, cand) {
  const it = ITEMS[cand.id];
  const cost = upgradeCost(cand.id);
  const box = el('div', { class: 'ct-item forge-up' });
  // 第35回: 生まれ変わりの もとに なる 店の 武器 … きたえられないが、れん金がまで 生まれ変わる（第36回: かくさない）
  if (cand.seed) {
    const x = seedOf(cand.id);
    const to = ITEMS[x?.to]?.name || '？？？';
    box.append(el('div', { class: 'hd' }, el('span', { class: 'gold', text: `${it.name} → ${to}` }), el('span', { class: 'rk', text: rankText(cand.id) })));
    if (cand.who) box.append(el('div', { class: 'small muted', text: `${cand.whoName}が装備している` }));
    // 第117回 G1班: 錬金がまの かわりに 鍛冶屋の「作る」で（shared/data/alchemy-move.js）
    const how = `「作る」で、${[x.from, x.mat, 'star_shard'].map((m) => ITEMS[m]?.name || m).join('と')}から、${to}が作れるぞ！\n（カモメ港に着いたころから）`;
    box.append(el('div', { class: 'small forge-reborn forge-seed', style: { whiteSpace: 'pre-line' }, text: `店の品なので、鍛えられない。\n…でも、${it.name}が、かすかに光っている。\n${how}` }));
    return box;
  }
  // 生まれ変わる: 何に なるかも 見せる（第36回: かくさない）
  const title = cost ? `${it.name} → ${ITEMS[cost.to]?.name || '？？？'}` : it.name;
  box.append(el('div', { class: 'hd' }, el('span', { class: 'gold', text: title }), el('span', { class: 'rk', text: rankText(cand.id) })));
  if (!cost) {
    if (cand.who) box.append(el('div', { class: 'small muted', text: `${cand.whoName}が装備している` }));
    box.append(el('div', { class: 'detail', text: UPGRADE_TYPES.includes(it.type) ? `これ以上は鍛えられない。\n（この装備は+${maxPlus(cand.id)}まで。ランクが高い装備ほど、たくさん鍛えられる）` : 'これは鍛えられない。' }));
    box.append(slotLine(cand.id, cand.char));
    return box;
  }
  if (cost.reborn) {
    box.append(el('div', { class: 'detail forge-reborn', text: `${it.name}が、不思議な光をはなっている…。\nもう1回鍛えると、${ITEMS[cost.to]?.name || '新しい武器'}に生まれ変わる！` }));
    // 第88回: 生まれ変わる 条件
    if (cost.need) {
      const lack = rebirthNeedLack(game.me, cost.need);
      box.append(el('div', { class: `small ${lack ? 'dis' : 'gold'}`, text: `生まれ変わるには: ${rebirthNeedText(cost.need)}${lack ? '（まだ）' : '（できる！）'}` }));
    }
    box.append(costBlock(game, cost));
    return box;
  }
  // きたえられる 回数（ランクで きまる ＋ 前に れん金で ふやした 回数）。生まれ変わる 武器は 上限を こえても きたえられる
  //   第117回 G1班: 限界突破は 新しくは できない
  box.append(el('div', { class: 'small muted forge-limit', text: cost.over
    ? `この装備は+${maxPlus(cand.id)}まで…のはずだが、\nまだ鍛えられそうだ。（今は+${it.plus || 0}）`
    : `この装備は+${maxPlus(cand.id)}まで鍛えられる。（今は+${it.plus || 0}）` }));
  const before = statLines(cand.id);
  const after = statLines(cost.to);
  const tbl = el('div', { class: 'forge-stats' });
  for (const k of new Set([...before.keys(), ...after.keys()])) {
    const [name] = before.get(k) || after.get(k);
    const a = after.get(k)?.[1] ?? 0;
    const bv = before.get(k)?.[1] ?? 0;
    tbl.append(el('div', { class: `forge-stat ${a !== bv ? 'chg' : ''}` },
      el('span', { class: 'nm', text: name }), el('span', { class: 'b', text: signed(k, bv) }), el('span', { class: 'ar', text: '→' }),
      el('span', { class: `a ${a > bv ? 'up' : ''}`, text: signed(k, a) })));
  }
  box.append(tbl);
  // 第117回 G1班: 効果の わく（+3・+5 で 開く）
  box.append(slotLine(cand.id, cand.char, cost.n));
  // 装備している 人の 強さ
  if (cand.char) {
    const slot = it.type;
    const s0 = computeStats(cand.char);
    const s1 = computeStats({ ...cand.char, equip: { ...(cand.char.equip || {}), [slot]: cost.to } });
    const key = slot === 'weapon' ? 'atk' : 'dfn';
    box.append(el('div', { class: 'small forge-who' }, `E ${cand.whoName}の${slot === 'weapon' ? '攻撃力' : '守備力'} ${s0[key]} → `,
      el('span', { class: 'up', text: `${s1[key]}` })));
  }
  box.append(costBlock(game, cost));
  return box;
}

// ───────────── 生まれ変わり ─────────────
const REBORN_CSS = `
.reborn-flash { position: fixed; inset: 0; z-index: 30; pointer-events: none; background: radial-gradient(circle at 50% 45%, #fff 0%, #fff6c8 30%, rgba(255, 214, 107, 0.4) 60%, rgba(255, 214, 107, 0) 80%); animation: reborn-flash 1.6s ease-out forwards; }
@keyframes reborn-flash { 0% { opacity: 0; } 12% { opacity: 1; } 100% { opacity: 0; } }
.ct-item.reborn { border: 2px solid #ffd66b; border-radius: 8px; padding: 0.4em; box-shadow: 0 0 14px rgba(255, 214, 107, 0.55); animation: reborn-glow 1.8s ease-in-out infinite alternate; }
.ct-item.reborn .rb-hd { color: #ffd66b; font-size: 1.1em; text-align: center; margin-bottom: 0.2em; }
@keyframes reborn-glow { from { box-shadow: 0 0 6px rgba(255, 214, 107, 0.35); } to { box-shadow: 0 0 18px rgba(255, 214, 107, 0.85); } }
`;
let rebornCss = false;
async function rebornScene(game, ct, res) {
  if (!rebornCss) {
    rebornCss = true;
    document.head.append(el('style', { text: REBORN_CSS }));
  }
  const flash = el('div', { class: 'reborn-flash' });
  document.getElementById('ui').append(flash);
  setTimeout(() => flash.remove(), 1700);
  game.audio.sfx('hirameki');
  setTimeout(() => game.audio.sfx('sparkle'), 900);
  const box = itemInfo(game, res.upgraded);
  if (box) {
    box.classList.add('reborn');
    box.prepend(el('div', { class: 'rb-hd', text: '✦ 生まれ変わった！ ✦' }));
  }
  ct.info(box);
  await ct.say(res.text, { narr: true });
  await ct.tap(4200);
}

async function upgradeLoop(game, ct) {
  let line = 'どれを鍛える？';
  let idx = 0;
  const AGAIN = 'ほかに鍛える物はあるか？';
  while (!ct.closed) {
    const list = candidates(game);
    if (!list.length) {
      ct.list(null);
      ct.info(null);
      await ct.say('おや？鍛えられる装備を持っていないようだな。\n店の品（★1）は、鍛えられないんだ。');
      await ct.tap(1800);
      return;
    }
    await ct.say(line);
    const rows = list.map((c, i) => {
      const cost = upgradeCost(c.id);
      const lack = cost ? lackOf(game.me, cost) : null;
      return {
        value: i,
        label: ITEMS[c.id].name,
        html: `${c.who ? '<span class="tag e">E</span>' : ''}${rareNameHtml(c.id)}${c.who ? `<span class="cnt">${esc(c.whoName)}</span>` : c.n > 1 ? `<span class="cnt">×${c.n}</span>` : ''}`,
        right: c.seed ? '？？？' : cost ? (cost.reborn ? '？？？' : `+${cost.n}へ${cost.over ? '？' : ''}`) : '最大',
        rightCls: !cost ? 'muted' : lack.ok ? 'gold' : 'dis',
        disabled: !canUpgrade(c.id),
      };
    });
    const pick = await ct.pick(rows, { start: Math.min(idx, rows.length - 1), onMove: (x) => ct.info(x ? upgradeBox(game, list[x.value]) : null) });
    if (ct.closed || !pick) return;
    idx = pick.value;
    const cand = list[pick.value];
    const it = ITEMS[cand.id];
    const cost = upgradeCost(cand.id);
    if (!cost) continue;
    const lack = lackOf(game.me, cost);
    if (!lack.ok) {
      await ct.say(`${it.name}を${cost.reborn ? 'もう1回' : `+${cost.n}に`}鍛えるには、\n${matsText(cost.mats)}と${cost.gold}ゴールドがいる。\n${lack.mats.length ? '素材が足りないようだな。' : 'ゴールドが足りないようだな。'}`);
      await ct.tap(2600);
      if (lack.mats.length) await sourcesFlow(game, ct, lack.mats); // 第64回 ⑥a: 入手先
      line = AGAIN;
      continue;
    }
    const yes = await ct.ask(cost.reborn
      ? `${it.name}をもう1回鍛えるには、\n${matsText(cost.mats)}と${cost.gold}ゴールドがいる。\n…何かが起こりそうだ。鍛えるか？`
      : `${it.name}を+${cost.n}に鍛えるには、\n${matsText(cost.mats)}と${cost.gold}ゴールドがいる。\n鍛えるか？`);
    if (ct.closed) return;
    if (yes !== 0) {
      line = AGAIN;
      continue;
    }
    game.audio.sfx('hammer');
    const res = await request(game, { kind: 'forge', action: 'upgrade', id: cand.id, who: cand.who });
    ct.updGold();
    if (!res.ok) {
      await ct.say(res.text || 'おや？何かおかしいようだな。');
      await ct.tap(2000);
      line = AGAIN;
      continue;
    }
    // 生まれ変わり（かくし要素）の 場面
    if (res.reborn) {
      await rebornScene(game, ct, res);
      line = `なんと…！こんなことがあるなんて！\n${AGAIN}`;
      continue;
    }
    setTimeout(() => game.audio.sfx('sparkle'), 800);
    // きたえた あとの 品を みぎに（つぎの 回へ）
    const next = candidates(game).find((c) => c.id === res.upgraded && c.who === cand.who);
    if (next) ct.info(upgradeBox(game, next));
    await ct.say(res.text, { narr: true });
    await ct.tap(2600);
    line = `うむ、いい出来だ。\n${AGAIN}`;
  }
}

// ───────────── 第117回 G1班: 効果の わく（shared/data/forge-fx.js）─────────────
const FX_CSS = `
.forge-fx .fx-slots { display: flex; flex-direction: column; gap: 0.25em; margin: 0.3em 0; }
.forge-fx .fx-slot { display: grid; grid-template-columns: auto 1fr; gap: 0 0.5em; align-items: baseline; border: 1px solid rgba(255, 214, 107, 0.55); border-radius: 6px; padding: 0.2em 0.5em; }
.forge-fx .fx-slot .no { color: #ffd66b; white-space: nowrap; }
.forge-fx .fx-slot.empty { border-style: dashed; color: var(--muted); }
.forge-fx .fx-slot.shut { border-style: dotted; border-color: rgba(255, 255, 255, 0.25); color: var(--muted); }
.forge-fx .fx-slot.pick { border-color: #8fe08f; box-shadow: 0 0 6px rgba(143, 224, 143, 0.45); }
.forge-fx .fx-new { color: #8fe08f; }
.forge-slot-line { color: #ffd66b; }
`;
let fxCss = false;
function ensureFxCss() {
  if (fxCss || typeof document === 'undefined') return;
  fxCss = true;
  document.head.append(el('style', { id: 'forge-fx-css', text: FX_CSS }));
}

const PART_NAME = { weapon: '武器', armor: '防具' };
// 鍛える 画面の 1行（「効果のわく 1/2（+5で もう1つ）」）。next … これから 鍛える 回数（その 時に 開く なら 知らせる）
function slotLine(id, char, next = null) {
  const open = fxSlotsOpen(id);
  const count = char ? fxSlotCount(char, id) : open;
  const nxt = fxNextSlotPlus(id);
  const fx = char ? fxListOf(char, id) : [];
  let text = count ? `効果のわく：${count}つ${fx.length ? `（${fx.map((x) => `${GEAR_FX[x.k]?.short || ''}+${x.v}`).join('・')}）` : '（空き）'}` : '効果のわく：なし';
  if (next && FX_SLOT_PLUS.includes(next)) text += `\n→ +${next}にすると、わくが1つ開く！`;
  else if (nxt) text += `（+${nxt}で開く）`;
  return el('div', { class: 'small forge-slot-line', style: { whiteSpace: 'pre-line' }, text });
}

// わくの ようす（info の まど）。pick … えらんで いる わくの 番号
function slotsBox(game, cand, pick = -1, preview = null) {
  const it = ITEMS[cand.id];
  const box = el('div', { class: 'ct-item forge-fx' });
  box.append(el('div', { class: 'hd' }, el('span', { html: rareNameHtml(cand.id) }), el('span', { class: 'rk', text: rankText(cand.id) })));
  box.append(el('div', { class: 'small muted', text: `${cand.whoName}が装備している（${PART_NAME[fxPart(cand.id)] || ''}）` }));
  const raw = Array.isArray(cand.char.gearFx?.[baseOf(cand.id)]) ? cand.char.gearFx[baseOf(cand.id)] : [];
  const count = fxSlotCount(cand.char, cand.id);
  const list = el('div', { class: 'fx-slots' });
  for (let i = 0; i < FX_SLOT_PLUS.length; i++) {
    const x = raw[i];
    const shut = i >= count;
    const cls = `fx-slot${shut ? ' shut' : x && GEAR_FX[x.k] ? '' : ' empty'}${i === pick ? ' pick' : ''}`;
    let text = shut ? `+${FX_SLOT_PLUS[i]}まで鍛えると開く` : x && GEAR_FX[x.k] ? fxText(x.k, x.v) : '（空き）';
    if (i === pick && preview) text = `${x && GEAR_FX[x.k] ? `${GEAR_FX[x.k].name} → ` : ''}${fxText(preview.k, preview.v)}`;
    list.append(el('div', { class: cls }, el('span', { class: 'no', text: `わく${i + 1}` }), el('span', { class: i === pick && preview ? 'fx-new' : '', text })));
  }
  box.append(list);
  box.append(el('div', { class: 'small muted', text: `入れた効果の強さ：+${fxSlotV(cand.id)}（★で決まる。鍛えると少し上がる）` }));
  if (!count) box.append(el('div', { class: 'detail', text: `+${FX_SLOT_PLUS[0]}まで鍛えると、効果のわくが開く。（今は+${it.plus || 0}）` }));
  return box;
}

// わくの ある 装備（いっしょに いる 人が 装備して いる 武器・よろい・たて・頭。わくが 1つも ない 物も 出す ＝ 何回で 開くか 見せる）
function fxCandidates(game) {
  const out = [];
  for (const m of myTeam(game)) {
    for (const slot of UPGRADE_TYPES) {
      const id = m.char.equip?.[slot];
      if (!id || !ITEMS[id] || !fxPart(id) || isShopForge(id)) continue;
      out.push({ id, slot, who: m.key, whoName: m.name, char: m.char });
    }
  }
  return out;
}

async function fxLoop(game, ct) {
  let line = 'どの装備のわくに、素材を入れる？\n（装備している物だけ）';
  let idx = 0;
  const AGAIN = 'ほかに効果をつける物はあるか？';
  while (!ct.closed) {
    const list = fxCandidates(game);
    if (!list.length) {
      ct.list(null);
      ct.info(el('div', { class: 'detail', text: HINTS.fx }));
      await ct.say('おや？店では買えない装備（★2から）を、\n装備していないようだな。\n鍛えてわくを開けたら、また来てくれ。');
      await ct.tap(2200);
      return;
    }
    await ct.say(line);
    const rows = list.map((c, i) => {
      const n = fxSlotCount(c.char, c.id);
      return {
        value: i,
        label: ITEMS[c.id].name,
        html: `<span class="tag e">E</span>${rareNameHtml(c.id)}<span class="cnt">${esc(c.whoName)}</span>`,
        right: n ? `わく${n}` : `+${FX_SLOT_PLUS[0]}で`,
        rightCls: n ? 'gold' : 'dis',
        disabled: !n,
      };
    });
    const pick = await ct.pick(rows, { start: Math.min(idx, rows.length - 1), onMove: (x) => ct.info(x ? slotsBox(game, list[x.value]) : null) });
    if (ct.closed || !pick) return;
    idx = pick.value;
    const r = await fxOne(game, ct, list[pick.value]);
    if (r === 'close') return;
    line = r || AGAIN;
  }
}

// 1つの 装備: わくを えらぶ → 素材を えらぶ → 入れる
async function fxOne(game, ct, cand) {
  const count = fxSlotCount(cand.char, cand.id);
  let slot = 0;
  if (count > 1) {
    await ct.say('どのわくに入れる？\n（入っている効果は、入れ替わる）');
    const raw = cand.char.gearFx?.[baseOf(cand.id)] || [];
    const rows = Array.from({ length: count }, (_, i) => ({ value: i, label: `わく${i + 1}`, right: raw[i] && GEAR_FX[raw[i].k] ? `${GEAR_FX[raw[i].k].short}+${raw[i].v}` : '空き', rightCls: raw[i] ? 'gold' : 'muted' }));
    const p = await ct.pick(rows, { list: false, onMove: (x) => ct.info(slotsBox(game, cand, x ? x.value : -1)) });
    if (ct.closed) return 'close';
    if (!p) return null;
    slot = p.value;
  }
  // 持って いる 素材（入れられる 数）を 先に
  const enough = (m) => itemCount(game.me, m.mat) >= fxSlotCost(cand.id, m.mat).mats[0][1];
  const mats = fxMatsFor(cand.id).sort((a, b) => enough(b) - enough(a));
  await ct.say(`わく${slot + 1}に、どの素材を入れる？\n（素材で効果が決まる）`);
  const rows = mats.map((m, i) => {
    const cost = fxSlotCost(cand.id, m.mat);
    const lack = lackOf(game.me, cost);
    const block = fxSlotBlock(cand.char, cand.id, slot, m.mat);
    return {
      value: i,
      label: ITEMS[m.mat].name,
      html: `${esc(ITEMS[m.mat].name)}<span class="cnt">×${itemCount(game.me, m.mat)}</span>`,
      right: GEAR_FX[m.k].name,
      rightCls: block ? 'muted' : lack.ok ? 'gold' : 'dis',
    };
  });
  const info = (i) => {
    const m = mats[i];
    const block = fxSlotBlock(cand.char, cand.id, slot, m.mat);
    // 入れられない 時は 前と 後を 見せない（わくの 今の ようす だけ）
    const box = slotsBox(game, cand, slot, block ? null : { k: m.k, v: fxSlotV(cand.id, m.mat) });
    box.append(el('div', { class: 'small', text: `${ITEMS[m.mat].name}を入れると：${GEAR_FX[m.k].desc}` }));
    if (block) box.append(el('div', { class: 'small dis', text: block }));
    box.append(costBlock(game, fxSlotCost(cand.id, m.mat)));
    return box;
  };
  const p = await ct.pick(rows, { onMove: (x) => ct.info(x ? info(x.value) : null) });
  if (ct.closed) return 'close';
  if (!p) return null;
  const m = mats[p.value];
  const cost = fxSlotCost(cand.id, m.mat);
  const block = fxSlotBlock(cand.char, cand.id, slot, m.mat);
  if (block) {
    await ct.say(block);
    await ct.tap(2000);
    return null;
  }
  const lack = lackOf(game.me, cost);
  if (!lack.ok) {
    await ct.say(`わくに${ITEMS[m.mat].name}を入れるには、\n${matsText(cost.mats)}と${cost.gold}ゴールドがいる。\n${lack.mats.length ? '素材が足りないようだな。' : 'ゴールドが足りないようだな。'}`);
    await ct.tap(2400);
    if (lack.mats.length) await sourcesFlow(game, ct, lack.mats); // 第64回 ⑥a: 入手先
    return null;
  }
  const yes = await ct.ask(`${cand.whoName}の${ITEMS[cand.id].name}のわく${slot + 1}に、\n${matsText(cost.mats)}と${cost.gold}ゴールドで、\n${fxText(m.k, fxSlotV(cand.id, m.mat))}をつけるか？`);
  if (ct.closed) return 'close';
  if (yes !== 0) return null;
  game.audio.sfx('hammer');
  const res = await request(game, { kind: 'forge', action: 'fx', who: cand.who, slot: cand.slot, index: slot, mat: m.mat });
  ct.updGold();
  if (!res.ok) {
    await ct.say(res.text || 'おや？何かおかしいようだな。');
    await ct.tap(2000);
    return null;
  }
  setTimeout(() => game.audio.sfx('sparkle'), 600);
  const next = fxCandidates(game).find((c) => c.id === cand.id && c.who === cand.who);
  if (next) ct.info(slotsBox(game, next));
  await ct.say(res.text, { narr: true });
  await ct.tap(2600);
  return 'いい光り方だ。\nほかに効果をつける物はあるか？';
}
