// 第37回 B: ルーレットの まど（カジノの 左下の 台）
//   玉が 止まる 数と コインの 計算は サーバー（shared/world/casino.js の 'roulette'）。ここは 見せるだけ
//   チップ（1・10・100枚）を 選んで、かけたい 所を タップ（いくつでも）→「回す」
//   十字キー・A・B: ボタンや 数字の マスを えらぶ（ui/padnav.js）。A で チップを おく・B で 閉じる
//   たての 画面（スマホ）: 円ばんが 上・数字の 表は たて ならび / よこの 画面: 円ばんが 左・表は よこ ならび
//   第50回 N5: 「間・角にかける」を オンに すると、数と 数の 間（18倍）・4つの 数の 角（9倍）にも おける
//     （表の マスの 上に すきとおった ボタンを ならべる。十字キーでも 数→間→数 と うごける）
//   第141回: 回る 間は 円ばんが 切れ目なく 大きく・立体に なって、止まると 同じ 道を もどる（render/roulette-stage.js。1回の 長さは 同じ）
//   回る 演出（玉の 光の 尾・ふちの ランプ・止まる まえの ドキドキ・出た 数の 大写し）と 当たりの 演出（casino-fx.js）
import { el } from './dom.js';
import { request } from './shop.js';
import { padNav } from './padnav.js';
import { casinoShell, countUp, fmt, sendClose } from './casino.js';
import { celebrate, stopFx, winTier, casinoSfx } from './casino-fx.js';
import { drawWheel, W, TRACK, POCKET, STEP, WIDX } from '../render/roulette-wheel.js';
import { WheelStage, spinPlan, SPIN } from '../render/roulette-stage.js';
import { ROULETTE_CHIPS, ROULETTE_MAX_TOTAL, ROULETTE_MAX_SPOTS, WHEEL, numColor, BET_KINDS, betKey, betName, parseBetKey, betNums, SPLIT_VALS, CORNER_VALS } from '../../shared/data/roulette.js';
import { coinsOf } from '../../shared/data/casino.js';

const COLOR_NAME = { red: '赤', black: '黒', green: '緑' };
const DPR = () => ((globalThis.devicePixelRatio || 1) > 2 ? 3 : 2); // 円ばんの こまかさ

// チップの 色（1〜・10〜・100〜・1000〜 で ちがう）と 山の 高さ（1〜3まい）
const chipKind = (n) => (n >= 1000 ? 4 : n >= 100 ? 3 : n >= 10 ? 2 : 1);
const stackOf = (n) => { const d = Math.floor(n / 10 ** (chipKind(n) - 1)); return d >= 5 ? 3 : d >= 2 ? 2 : 1; };

// 表の マス（v… たての 表の 行・列 / h… よこの 表の 行・列。span は いくつぶん）
function tableCells() {
  const cells = [];
  const put = (k, v, vr, vc, hr, hc, o = {}) => cells.push({ k, v, key: betKey(k, v), vr, vc, hr, hc, vrs: o.vrs || 1, vcs: o.vcs || 1, hrs: o.hrs || 1, hcs: o.hcs || 1 });
  put('num', 0, 1, 2, 1, 1, { vcs: 3, hrs: 3 });
  for (let n = 1; n <= 36; n++) {
    const row = Math.ceil(n / 3); // 1〜12
    const col = ((n - 1) % 3) + 1; // 1〜3
    put('num', n, row + 1, col + 1, 4 - col, row + 1);
  }
  for (let d = 1; d <= 3; d++) put('dozen', d, (d - 1) * 4 + 2, 1, 4, (d - 1) * 4 + 2, { vrs: 4, hcs: 4 });
  ['low', 'even', 'red', 'black', 'odd', 'high'].forEach((k, i) => put(k, null, i * 2 + 2, 5, 5, i * 2 + 2, { vrs: 2, hcs: 2 }));
  return cells;
}

export function rouletteUI(game, data) {
  ensureRouletteStyle();
  return new Promise((resolve) => {
    const sh = casinoShell(game, { title: 'ルーレット', cls: 'roulette-panel' });
    const chips = data.chips || ROULETTE_CHIPS;
    const maxTotal = data.maxTotal || ROULETTE_MAX_TOTAL;
    let coins = data.coins ?? coinsOf(game.me);
    let chip = coins >= 10 ? 10 : 1;
    let bets = {}; // key → 枚数
    let undo = []; // おいた じゅん（とりけし 用）
    let last = null; // まえの かけ（もう一度 おなじ かけ）
    let spinning = false;
    let closed = false;
    let hit = null; // 当たった 数（表を 光らせる）
    let hitKeys = [];
    const history = [];
    sh.setCoins(coins);

    // ───── 円ばん ─────
    const fineK = DPR();
    const cv = el('canvas', { class: 'rl-wheel', width: W * fineK, height: W * fineK });
    const ctx = cv.getContext('2d');
    ctx.scale(fineK, fineK);
    const msg = el('div', { class: 'cs-msg rl-msg', text: 'チップを選んで、\nかけたい所をタップ！\nいくつでもかけられるよ。' });
    const histEl = el('div', { class: 'rl-hist' });
    const wrap = el('div', { class: 'rl-wheelwrap' }, cv, histEl);
    const totalEl = el('div', { class: 'rl-total' });
    const chipBtns = chips.map((c) => el('button', { class: `btn cs-bet rl-chip rl-k${chipKind(c)}`, 'aria-label': `${c}枚`, onclick: () => setChip(c) }, el('i', { class: 'rl-coin' }), el('span', { text: `${c}枚` })));
    const spinBtn = el('button', { class: 'btn primary cs-big rl-spin', text: '回す', onclick: () => spin() });
    const undoBtn = el('button', { class: 'btn rl-small', text: '一つもどす', onclick: () => undoBet() });
    const clearBtn = el('button', { class: 'btn rl-small', text: '全部もどす', onclick: () => clearBets() });
    const againBtn = el('button', { class: 'btn rl-small', text: 'まえと同じ', onclick: () => sameAgain() });
    const help = el('div', { class: 'detail rl-help', text: `数字は36倍・数と数の間は18倍・4つの数の角は9倍・12ずつは3倍・ほかは2倍。\n0が出ると、0の数字いがいは外れ。1回に${fmt(maxTotal)}枚まで。` + (game.input.touch ? '' : '\n十字キー: 選ぶ／Z: チップをおく・決定／X: 閉じる') });
    // 「間・角にかける」は 表の あいている 所（よこ: 0 の 下・たて: 0 の 右）
    const midBtn = el('button', { class: 'rl-midbtn', 'aria-label': '間・角にかける', onclick: () => setMid(!midMode) }, el('span', { text: '間・角に' }), el('span', { text: 'かける' }));
    const wheelBox = el('div', { class: 'win rl-left' },
      wrap, msg,
      el('div', { class: 'cs-controls rl-chips' }, el('span', { class: 'small muted', text: 'チップ' }), ...chipBtns),
      el('div', { class: 'cs-controls rl-acts' }, spinBtn, totalEl),
      el('div', { class: 'cs-controls rl-acts2' }, undoBtn, clearBtn, againBtn));

    // ───── かける 表 ─────
    const table = el('div', { class: 'rl-table' });
    const cellEls = new Map();
    for (const c of tableCells()) {
      const color = c.k === 'num' ? numColor(c.v) : c.k === 'red' ? 'red' : c.k === 'black' ? 'black' : 'out';
      const label = el('span', { class: 'rl-lab', text: c.k === 'num' ? String(c.v) : betName(c.k, c.v) });
      const badge = el('span', { class: 'rl-badge' });
      const b = el('button', {
        class: `rl-cell rl-${color}${c.k === 'num' ? ' rl-num' : ' rl-out'}`, 'aria-label': betName(c.k, c.v),
        style: `--vr:${c.vr};--vc:${c.vc};--vrs:${c.vrs};--vcs:${c.vcs};--hr:${c.hr};--hc:${c.hc};--hrs:${c.hrs};--hcs:${c.hcs}`,
        onclick: () => place(c.key),
      }, label, badge);
      cellEls.set(c.key, { b, badge, c });
      table.append(b);
    }
    // 数と 数の 間・4つの 数の 角（すきとおった ボタン。場所は マスから 計算する）
    const zones = [];
    for (const [k, list] of [['split', SPLIT_VALS], ['corner', CORNER_VALS]]) {
      for (const v of list) {
        const key = betKey(k, v);
        const badge = el('span', { class: 'rl-badge' });
        const b = el('button', { class: `rl-zone rl-${k} no-pad`, 'aria-label': `${betName(k, v)}の${k === 'split' ? '間' : '角'}`, onclick: () => place(key) }, badge);
        b.addEventListener('pointerenter', () => cover(betNums(k, v)));
        b.addEventListener('pointerleave', () => cover([]));
        const c = { k, v, key, nums: betNums(k, v) };
        cellEls.set(key, { b, badge, c });
        zones.push({ b, c });
        table.append(b);
      }
    }
    table.append(midBtn);
    const numEl = (n) => cellEls.get(betKey('num', n)).b;
    const layoutZones = () => {
      for (const z of zones) {
        const rs = z.c.nums.map((n) => { const e = numEl(n); return { x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2, w: e.offsetWidth, h: e.offsetHeight }; });
        const xs = rs.map((r) => r.x), ys = rs.map((r) => r.y);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        const dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
        // 間: マスの 半分の 大きさ（マスの まん中は 数の ため に のこす）。角: たて・よこ とも 半分
        const w = Math.max(dx > 1 ? dx * 0.5 : rs[0].w * 0.5, 18), h = Math.max(dy > 1 ? dy * 0.5 : rs[0].h * 0.5, 18);
        Object.assign(z.b.style, { left: `${cx - w / 2}px`, top: `${cy - h / 2}px`, width: `${w}px`, height: `${h}px` });
      }
    };
    let midMode = false;
    let coverOn = [];
    const cover = (list) => {
      for (const n of coverOn) numEl(n).classList.remove('cover');
      coverOn = list;
      for (const n of coverOn) numEl(n).classList.add('cover');
    };
    const setMid = (on) => {
      if (spinning) return;
      stopFx();
      midMode = on;
      table.classList.toggle('mid', on);
      for (const z of zones) z.b.classList.toggle('no-pad', !on);
      if (!on) cover([]);
      layoutZones();
      game.audio.sfx('cursor');
      msg.textContent = on ? '数と数の間（18倍）や、\n4つの数の角（9倍）をタップ！' : 'チップを選んで、\nかけたい所をタップ！\nいくつでもかけられるよ。';
      render();
    };
    const tableBox = el('div', { class: 'win rl-right' }, table, help);
    sh.body.classList.add('rl-body');
    sh.body.append(wheelBox, tableBox);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layoutZones()) : null;
    ro?.observe(table);
    requestAnimationFrame(layoutZones);

    const total = () => Object.values(bets).reduce((a, x) => a + x, 0);
    const render = () => {
      chipBtns.forEach((b, i) => b.classList.toggle('on', chips[i] === chip));
      for (const [key, e] of cellEls) {
        const n = bets[key] || 0;
        e.badge.textContent = n ? fmt(n) : '';
        e.badge.className = `rl-badge${n ? ` rl-k${chipKind(n)} rl-s${stackOf(n)}` : ''}`;
        e.b.classList.toggle('bet', n > 0);
        e.b.classList.toggle('hit', hitKeys.includes(key));
        e.b.classList.toggle('won', e.c.k === 'num' && e.c.v === hit);
      }
      midBtn.classList.toggle('on', midMode);
      midBtn.disabled = spinning;
      const t = total();
      totalEl.textContent = t ? `かけた数 ${fmt(t)}枚` : 'まだかけていない';
      spinBtn.disabled = spinning;
      undoBtn.disabled = spinning || !undo.length;
      clearBtn.disabled = spinning || !t;
      againBtn.disabled = spinning || !last || !!t;
      sh.lock(spinning);
    };
    const setChip = (c) => {
      if (spinning) return;
      chip = c;
      game.audio.sfx('cursor');
      render();
    };
    const place = (key) => {
      if (spinning) return;
      stopFx();
      wrap.classList.remove('zoom');
      if (hit !== null) { hit = null; hitKeys = []; }
      const t = total();
      if (!bets[key] && Object.keys(bets).length >= ROULETTE_MAX_SPOTS) {
        game.audio.sfx('buzz');
        msg.textContent = `かけられるのは${ROULETTE_MAX_SPOTS}か所まで。`;
        return;
      }
      const add = Math.min(chip, maxTotal - t, coins - t);
      if (add <= 0) {
        game.audio.sfx('buzz');
        msg.textContent = coins - t <= 0 ? 'コインが足りない。\nコイン売り場（左のカウンター）で買える。' : `1回にかけられるのは${fmt(maxTotal)}枚まで。`;
        render();
        return;
      }
      bets[key] = (bets[key] || 0) + add;
      undo.push([key, add]);
      game.audio.sfx('coin');
      const p = cellEls.get(key).c;
      const where = p.k === 'split' ? 'の間' : p.k === 'corner' ? 'の角' : '';
      msg.textContent = `${betName(p.k, p.v)}${where}に${fmt(add)}枚かけた。（${BET_KINDS[p.k].mult}倍）\n「回す」で勝負！`;
      if (p.nums) { cover(p.nums); clearTimeout(coverT); coverT = setTimeout(() => cover([]), 700); }
      render();
    };
    let coverT = 0;
    const undoBet = () => {
      const u = undo.pop();
      if (!u) return;
      bets[u[0]] -= u[1];
      if (bets[u[0]] <= 0) delete bets[u[0]];
      game.audio.sfx('cancel');
      render();
    };
    const clearBets = () => {
      bets = {};
      undo = [];
      game.audio.sfx('cancel');
      msg.textContent = 'チップを全部もどした。';
      render();
    };
    const sameAgain = () => {
      if (!last) return;
      stopFx();
      const need = Object.values(last).reduce((a, x) => a + x, 0);
      if (need > coins) {
        game.audio.sfx('buzz');
        msg.textContent = `まえと同じかけ方には、コインが${fmt(need)}枚いる。`;
        return;
      }
      bets = { ...last };
      undo = Object.entries(bets);
      game.audio.sfx('coin');
      msg.textContent = `まえと同じに${fmt(need)}枚かけた。\n「回す」で勝負！`;
      render();
    };

    // ───── 回す ─────
    let lastNow = performance.now();
    const anim = { wheel: 0, ball: -Math.PI / 2, ballR: 0, landed: 0, t0: 0, from: null, to: null, skip: false, lastTick: 0 };
    const spin = async () => {
      if (spinning || closed) return;
      const t = total();
      if (!t) {
        game.audio.sfx('buzz');
        msg.textContent = 'まず、チップをかけてね。\n数字や「赤」「黒」などをタップ！';
        return;
      }
      if (t > coins) {
        game.audio.sfx('buzz');
        msg.textContent = 'コインが足りない。';
        return;
      }
      spinning = true;
      hit = null;
      hitKeys = [];
      stopFx();
      cover([]);
      const placed = { ...bets };
      coins -= t;
      sh.setCoins(coins);
      msg.textContent = 'ルーレットが回る…\n玉はどこに止まるかな？';
      render();
      game.audio.sfx('confirm');
      const list = Object.entries(placed).map(([key, c]) => {
        const { k, v } = parseBetKey(key);
        return v === null ? { k, c } : { k, v, c };
      });
      const res = await request(game, { kind: 'casino', action: 'roulette', bets: list });
      if (closed) return;
      if (!res.ok || !Number.isInteger(res.n)) {
        spinning = false;
        coins = res.coins ?? coinsOf(game.me);
        sh.setCoins(coins);
        game.audio.sfx('buzz');
        msg.textContent = res.text || 'うまく回らなかった…';
        render();
        return;
      }
      // 円ばんと 玉の 動き（さいごに 当たりの 数が 上の 三角の ところへ）
      const idx = WIDX[res.n];
      const wEnd = -idx * STEP;
      let dw = wEnd - anim.wheel;
      dw = ((dw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) + Math.PI * 4;
      anim.ball = anim.wheel + anim.landed * STEP - Math.PI / 2; // 今 玉が いる ポケット
      let db = -Math.PI / 2 - anim.ball;
      db = -((((-db) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI * 8;
      Object.assign(anim, { x: 0, from: { w: anim.wheel, b: anim.ball }, to: { w: anim.wheel + dw, b: anim.ball + db }, skip: null, result: res, placed, trail: [], bye: anim.pop && { n: anim.pop.n, t0: performance.now() }, pop: null, beat: 0, win: 0, t: 0, r: POCKET - 1.5 });
      wrap.classList.remove('zoom');
      openStage(placed);
    };

    // 大きな 円ばん: かけた 数を 光らせる（1つの 数は つよく・赤や 1〜12 などは ふちどり）
    let stage = null;
    const openStage = (placed) => {
      const nums = new Map(), names = [];
      for (const [key, n] of Object.entries(placed)) {
        const { k, v } = parseBetKey(key), list = WHEEL.filter((q) => BET_KINDS[k].wins(q, v));
        for (const q of list) nums.set(q, Math.max(nums.get(q) || 0, list.length <= 4 ? 1 : 0.5));
        names.push([n, betName(k, v)]);
      }
      names.sort((a, b) => b[0] - a[0]);
      const more = names.length > 4 ? ` ほか${names.length - 4}か所` : '';
      stage?.remove();
      stage = new WheelStage(cv, fineK, nums, `かけた所：${names.slice(0, 4).map((x) => x[1]).join('・')}${more}`);
      stage.el.addEventListener('click', skipSpin);
      stage.say(msg.textContent.replace('\n', ' '));
      stage.draw(anim, 0, performance.now(), 16);
      lastNow = performance.now(); // 作る 時間は 数えない
      cv.style.visibility = 'hidden'; // 同じ 所に 同じ 絵が 出て いる
    };
    const closeStage = () => {
      cv.style.visibility = '';
      stage?.remove();
      stage = null;
    };
    // とばす: 今の 所から すぐ 止まって、もとの 大きさへ もどる
    const skipSpin = () => {
      if (!spinning || !anim.to || anim.skip || anim.t > SPIN.out) return;
      anim.skip = { t: anim.t, x: anim.x, e: spinPlan(anim.t).e };
    };
    // 玉が 止まった: 数を 見せる（コインや 文は 円ばんが もどってから）
    const landed = () => {
      anim.landed = WIDX[anim.result.n];
      anim.pop = { n: anim.result.n, t0: performance.now() };
      anim.bye = null;
      stage?.say(`${anim.result.n}（${COLOR_NAME[numColor(anim.result.n)]}）！`);
      casinoSfx(game, 'pop');
    };

    const finishSpin = () => {
      const res = anim.result;
      anim.to = null;
      if (!anim.pop) landed();
      anim.wheel = -anim.landed * STEP;
      anim.r = undefined; // 玉は ポケットの 中
      anim.trail = [];
      closeStage();
      spinning = false;
      hit = res.n;
      hitKeys = res.hits || [];
      last = anim.placed;
      bets = {};
      undo = [];
      history.unshift(res.n);
      history.length = Math.min(history.length, 8);
      renderHistory();
      const col = COLOR_NAME[numColor(res.n)];
      wrap.classList.add('zoom');
      if (res.win > 0) {
        msg.textContent = `${res.n}（${col}）！\nコインを${fmt(res.win)}枚手に入れた！`;
        const level = winTier(res.win / res.bet);
        anim.win = level === 'tiny' ? 1 : level === 'small' ? 2 : 3;
        const title = { tiny: '', small: '当たり！', big: '大当たり！', mega: '超大当たり！', jackpot: 'ジャックポット！' }[level];
        celebrate(game, { level, title, sub: `${res.n}（${col}）コイン${fmt(res.win)}枚`, at: msg });
        countUp(sh, coins, res.coins, () => game.audio.sfx('coin'));
      } else {
        msg.textContent = `${res.n}（${col}）…\nざんねん、外れ。`;
        casinoSfx(game, 'lose');
        sh.setCoins(res.coins);
      }
      coins = res.coins;
      render();
    };

    const renderHistory = () => {
      histEl.innerHTML = '';
      for (const n of history) histEl.append(el('span', { class: `rl-h rl-${numColor(n)}`, text: String(n) }));
    };

    // ───── 絵 ─────
    let raf = 0;
    const tick = (now) => {
      if (closed || !sh.root.isConnected) { closeStage(); return; }
      const real = Math.max(0, Math.min(250, now - lastNow)); // おそい 画面でも おなじ 時間で 止まる
      const dt = Math.min(50, real);
      lastNow = now;
      if (anim.to) {
        // 時間 → 玉の すすみ x と カメラ e（きまりは render/roulette-stage.js の spinPlan）
        anim.t += real;
        const p = spinPlan(anim.t, anim.skip), x = p.x;
        anim.x = x;
        anim.e = p.e;
        anim.wheel = anim.from.w + (anim.to.w - anim.from.w) * (1 - (1 - x) ** 3);
        anim.ball = anim.from.b + (anim.to.b - anim.from.b) * (1 - (1 - x) ** 2.4);
        // 玉: ポケットから 外の 道へ → 道を 回る → 落ちて はずんで ポケットへ
        const up = Math.min(1, x / 0.1), down = x < 0.7 ? 0 : (x - 0.7) / 0.3;
        anim.r = x >= 1 ? POCKET - 1.5 : POCKET - 1.5 + (TRACK - POCKET + 1.5) * Math.min(up * (2 - up), 1 - down);
        anim.hop = down > 0 && down < 1 ? Math.abs(Math.sin(down * Math.PI * 4.5)) * 13 * (1 - down) : 0;
        if (x < 1) {
          anim.trail.unshift([Math.cos(anim.ball) * anim.r, Math.sin(anim.ball) * anim.r]); // 玉の 光の 尾
          anim.trail.length = Math.min(anim.trail.length, 9);
        } else anim.trail.length = Math.max(0, anim.trail.length - 1);
        // カラカラ（玉が ポケットを こえる 音）
        if (now - anim.lastTick > 60 + x * 260) {
          anim.lastTick = now;
          if (x < 0.97) casinoSfx(game, 'tick');
        }
        // 止まる まえ: ドクン…ドクン…
        if (x > 0.72 && x < 1 && !anim.skip) {
          if (!anim.beat) { msg.textContent = '玉が止まる…！'; stage?.say(msg.textContent); }
          if (now - anim.beat > 520) { anim.beat = now; casinoSfx(game, 'heart'); }
        }
        if (x >= 1 && !anim.pop) landed();
        if (p.done) finishSpin();
      } else {
        anim.wheel += dt * 0.00025; // ゆっくり 回っている
      }
      anim.now = now;
      if (stage) stage.draw(anim, anim.e, now, real);
      else drawWheel(ctx, anim, fineK);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    render();
    const nav = padNav(sh.root, {
      onB: () => close(), sound: (x) => game.audio.sfx(x), start: () => spinBtn,
      onFocus: (e) => { const z = zones.find((q) => q.b === e); cover(z ? z.c.nums : []); },
    });
    const h = {
      el: sh.root,
      onNav: (a) => {
        if (spinning) {
          if (a === 'a' || a === 'b') skipSpin();
          return;
        }
        nav.onNav(a);
      },
    };
    game.input.push(h);
    const close = () => {
      if (closed || spinning) return;
      closed = true;
      cancelAnimationFrame(raf);
      clearInterval(sh.countTimer);
      clearTimeout(coverT);
      ro?.disconnect();
      stopFx();
      closeStage();
      game.input.pop(h);
      game.audio.sfx('cancel');
      sh.remove();
      sendClose(game);
      resolve();
    };
    sh.onClose = close;
    // 回っている ときに 円ばんを タップすると すぐ 止まる（見た目だけ。結果は もう きまっている）
    cv.addEventListener('click', () => skipSpin());
  });
}

// ───────────── 見た目 ─────────────
let styled = false;
function ensureRouletteStyle() {
  if (styled || typeof document === 'undefined') return;
  styled = true;
  const st = document.createElement('style');
  st.id = 'roulette-style';
  st.textContent = `
.cs-body.rl-body { grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.4fr); }
.rl-left > * { flex: none; }
.rl-left { display: flex; flex-direction: column; align-items: center; gap: 0.35em; min-height: 0; overflow-y: auto; }
.rl-wheelwrap { position: relative; width: min(100%, 320px, 40vh); }
.rl-wheel { display: block; width: 100%; height: auto; aspect-ratio: 1 / 1; transition: filter 0.6s; position: relative; z-index: 1; }
/* 回る間の大きな輪（画面いっぱいの1枚。押すと早送り） */
#ui > .rl-stage { position: absolute; inset: 0; z-index: 70; pointer-events: auto; cursor: pointer; overflow: hidden; touch-action: manipulation; }
.rl-stage-veil { position: absolute; inset: 0; opacity: 0; background: radial-gradient(ellipse at 50% 45%, rgba(20, 60, 44, 0.94), rgba(10, 26, 26, 0.97) 45%, rgba(4, 3, 14, 0.98) 85%); }
.rl-stage-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
.rl-stage-cap { position: absolute; left: 8px; right: 8px; min-height: 38px; opacity: 0; text-align: center; color: #fff; font-size: 0.95em; line-height: 1.3; text-shadow: 0 1px 3px #000; }
.rl-stage-bet { color: #ffe27a; font-size: 0.82em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rl-wheelwrap.zoom .rl-wheel { filter: drop-shadow(0 0 10px rgba(255, 216, 74, 0.9)); }
.rl-hist { display: flex; gap: 2px; justify-content: center; flex-wrap: wrap; min-height: 1.3em; margin-top: 2px; }
.rl-h { min-width: 1.6em; text-align: center; font-size: var(--fs-small); border-radius: 3px; padding: 0 0.15em; color: #fff; }
.rl-h:first-child { outline: 2px solid var(--accent); }
.rl-msg { min-height: 2.9em; font-size: 0.95em; }
.rl-chips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.3em; width: 100%; }
.rl-chips > span { display: none; }
.rl-chips .rl-chip { flex-direction: column; gap: 0.25em; min-width: 0; padding: 0.25em 0; font-size: 0.85em; line-height: 1.1; white-space: nowrap; }
.rl-total { font-size: var(--fs-small); color: var(--accent); min-width: 7em; text-align: center; }
.rl-acts2 { flex-wrap: nowrap; }
.rl-small { white-space: nowrap; min-height: 40px; font-size: var(--fs-small); padding-left: 0.5em; padding-right: 0.5em; }
.rl-right { display: flex; flex-direction: column; gap: 0.4em; min-height: 0; overflow: auto; }
.rl-table { flex: 1 1 auto; min-height: 220px; display: grid; gap: 3px; grid-template-columns: repeat(13, minmax(0, 1fr)); grid-template-rows: repeat(5, minmax(36px, 1fr)); }
.rl-cell { grid-row: var(--hr) / span var(--hrs); grid-column: var(--hc) / span var(--hcs); position: relative; border: 1px solid rgba(255, 230, 160, 0.55);
  border-radius: 4px; color: #fff; font: inherit; font-size: 0.95em; padding: 0; min-width: 0; min-height: 0; cursor: pointer; touch-action: manipulation;
  display: flex; align-items: center; justify-content: center; }
.rl-cell.rl-red { background: linear-gradient(#d8384a, #a81c30); }
.rl-cell.rl-black { background: linear-gradient(#37324c, #1b1828); }
.rl-cell.rl-green { background: linear-gradient(#2a9e50, #14703a); }
.rl-cell.rl-out { background: linear-gradient(#1d6a48, #13492f); font-size: 0.85em; }
.rl-cell.rl-out.rl-red { background: linear-gradient(#d8384a, #a81c30); }
.rl-cell.rl-out.rl-black { background: linear-gradient(#37324c, #1b1828); }
.rl-cell:active { filter: brightness(1.3); }
.rl-cell.bet { box-shadow: inset 0 0 0 2px #ffd84a; }
.rl-cell.hit { box-shadow: inset 0 0 0 3px #fff; }
.rl-cell.won { animation: rl-won 0.8s ease-in-out infinite; }
@keyframes rl-won { 50% { filter: brightness(1.6); } }
.rl-cell.pad-focus, .roulette-panel .btn.pad-focus { outline: 3px solid #fff; outline-offset: -1px; z-index: 1; }
.rl-badge { position: absolute; right: 1px; bottom: 1px; min-width: 1.4em; padding: 0 0.2em; border-radius: 0.7em; background: #ffd84a; color: #3a1a08;
  font-size: 0.7em; line-height: 1.35; text-align: center; font-variant-numeric: tabular-nums; }
/* チップの山: 色は大きさ・重なりは数 */
.rl-k1 { --ck: #f6f2ea; --ckd: #a49c90; --ckt: #2a2034; --cks: #4a7ac8; }
.rl-k2 { --ck: #4a94f0; --ckd: #1c4a9c; --ckt: #ffffff; --cks: #ffffff; }
.rl-k3 { --ck: #f04a62; --ckd: #9a1634; --ckt: #ffffff; --cks: #ffffff; }
.rl-k4 { --ck: #ffcc40; --ckd: #a86c14; --ckt: #3a1a08; --cks: #8a2450; }
.rl-badge { background: linear-gradient(90deg, var(--cks) 0 12%, transparent 12% 88%, var(--cks) 88%), var(--ck); color: var(--ckt); min-width: 2.2em; padding: 0 0.42em; font-weight: bold; border: 1px solid #2a1024; }
.rl-badge.rl-s1 { box-shadow: 0 2px 0 var(--ckd), 0 3px 0 #2a1024; }
.rl-badge.rl-s2 { box-shadow: 0 2px 0 var(--ckd), 0 3px 0 var(--ck), 0 5px 0 var(--ckd), 0 6px 0 #2a1024; transform: translateY(-3px); }
.rl-badge.rl-s3 { box-shadow: 0 2px 0 var(--ckd), 0 3px 0 var(--ck), 0 5px 0 var(--ckd), 0 6px 0 var(--ck), 0 8px 0 var(--ckd), 0 9px 0 #2a1024; transform: translateY(-5px); }
.rl-badge:empty { display: none; }
.rl-chip { display: inline-flex; align-items: center; justify-content: center; gap: 0.3em; }
.rl-coin { flex: none; width: 1.15em; height: 1.15em; border-radius: 50%; border: 1px solid #1a0c1e; box-shadow: 0 2px 0 var(--ckd), 0 3px 0 #1a0c1e; box-sizing: border-box; transform: translateY(-1px);
  background: radial-gradient(circle, var(--ck) 0 34%, var(--ckd) 35% 42%, transparent 43%), repeating-conic-gradient(from 15deg, var(--cks) 0 30deg, var(--ck) 30deg 60deg); }
.rl-help { margin: 0; }
.rl-table { position: relative; padding: 6px; border-radius: 8px; border: 2px solid #c8903a; box-shadow: inset 0 0 0 2px #5a3410, inset 0 0 26px rgba(0, 0, 0, 0.45);
  background: radial-gradient(circle at 25% 30%, rgba(255, 255, 255, 0.05) 0 1px, transparent 1.6px) 0 0 / 5px 5px, linear-gradient(#17704a, #0e4a32); }
.rl-cell.cover { filter: brightness(1.45); box-shadow: inset 0 0 0 3px #7af0ff; }
.rl-zone { position: absolute; z-index: 2; padding: 0; margin: 0; border: 0; background: transparent; min-width: 0; min-height: 0; font: inherit; color: inherit;
  pointer-events: none; touch-action: manipulation; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.rl-zone .rl-badge { position: static; font-size: 0.66em; }
.rl-table.mid .rl-zone { pointer-events: auto; }
.rl-table.mid .rl-zone::before { content: ''; position: absolute; left: 50%; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%;
  background: rgba(122, 240, 255, 0.35); border: 2px solid rgba(160, 250, 255, 0.95); box-sizing: border-box; }
.rl-table.mid .rl-zone.rl-split::before { width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 2px; }
.rl-table.mid .rl-zone:active::before, .rl-table.mid .rl-zone:hover::before { background: rgba(122, 240, 255, 0.8); }
.rl-table.mid .rl-zone.bet::before { display: none; }
.rl-table.mid .rl-cell.rl-num { filter: saturate(0.6) brightness(0.8); }
.rl-table.mid .rl-cell.rl-num.cover { filter: brightness(1.45); }
.rl-zone.hit::after { content: ''; position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%;
  background: #fff6a0; box-shadow: 0 0 0 2px #fff, 0 0 12px 4px #ffd84a; animation: rl-zhit 0.5s steps(2) infinite; }
@keyframes rl-zhit { 50% { transform: scale(1.4); background: #ffd84a; } }
.rl-num .rl-badge { position: static; margin-left: 0.15em; }
.rl-cell.rl-num { flex-wrap: wrap; align-content: center; }
.rl-midbtn { grid-row: 4 / span 2; grid-column: 1; writing-mode: vertical-rl; display: flex; align-items: center; justify-content: center; padding: 0; min-width: 0; min-height: 0;
  font: inherit; font-size: 0.8em; letter-spacing: 0.05em; color: #b8f8ff; background: #173a4a; border: 2px dashed rgba(160, 250, 255, 0.7); border-radius: 4px; cursor: pointer; touch-action: manipulation; }
.rl-midbtn span { display: inline; }
.rl-midbtn.on { color: #13252c; background: #7af0ff; border-style: solid; box-shadow: 0 0 10px rgba(122, 240, 255, 0.8); }
.rl-midbtn:disabled { opacity: 0.5; }
.rl-midbtn.pad-focus { outline: 3px solid #fff; outline-offset: -1px; }
.rl-zone.pad-focus { outline: 3px solid #fff; outline-offset: -2px; border-radius: 4px; }

@media (max-aspect-ratio: 1/1) {
  .cs-body.rl-body { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
  .rl-left { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); grid-template-rows: auto auto auto auto; align-items: center; overflow: visible; }
  .rl-wheelwrap { grid-row: 1 / span 3; width: 100%; max-width: 190px; justify-self: center; }
  .rl-msg { grid-column: 2; font-size: 0.85em; min-height: 3.6em; }
  .rl-chips { grid-column: 2; gap: 0.25em; }
  .rl-acts { grid-column: 2; }
  .rl-acts2 { grid-column: 1 / span 2; }
  .rl-chips .rl-chip { gap: 0.3em; padding: 0.2em 0; font-size: 0.8em; letter-spacing: -0.03em; }
  .rl-spin.cs-big { min-width: 5em; min-height: 46px; }
  .rl-table { flex: 1 0 auto; grid-template-columns: repeat(5, minmax(0, 1fr)); grid-template-rows: repeat(13, minmax(30px, 1fr)); min-height: 0; }
  .rl-cell { grid-row: var(--vr) / span var(--vrs); grid-column: var(--vc) / span var(--vcs); }
  .rl-midbtn { grid-row: 1; grid-column: 5; writing-mode: horizontal-tb; flex-direction: column; line-height: 1.2; font-size: 0.72em; }
  .rl-midbtn span { display: block; }
  .rl-help { font-size: 0.8em; }
}
@media (max-height: 520px) and (orientation: landscape) {
  .cs-body.rl-body { grid-template-columns: minmax(0, 1fr) minmax(0, 1.22fr); }
  .rl-left { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); align-items: center; align-content: center; column-gap: 0.4em; }
  .rl-wheelwrap { grid-row: 1 / span 4; width: 100%; max-width: min(250px, calc(100vh - 110px)); justify-self: center; }
  .rl-msg { grid-column: 2; font-size: 0.74em; min-height: 4.35em; letter-spacing: -0.02em; }
  .rl-chips, .rl-acts, .rl-acts2 { grid-column: 2; }
  .rl-chips { grid-template-columns: 1fr 1fr; gap: 0.25em; }
  .rl-chips .rl-chip { flex-direction: row; min-height: 36px; padding: 0 0.1em; font-size: 0.78em; letter-spacing: -0.03em; white-space: nowrap; }
  .rl-acts2 { gap: 0.25em; flex-wrap: wrap; }
  .rl-small { min-height: 34px; font-size: 0.75em; }
  .rl-spin.cs-big { min-width: 4.5em; min-height: 40px; }
  .rl-table { grid-template-rows: repeat(5, minmax(30px, 1fr)); min-height: 0; }
  .rl-help { display: none; }
}
`;
  document.head.append(st);
}
