// 第37回 B: すごろく場の まど（受付 → すごろくの 盤）
//   さいころ・マスの できごと・こまの 場所は サーバー（shared/world/sugoroku.js）。ここは 見せるだけ
//   受付（Counter）: すごろくで あそぶ・すごろく券を 買う・あそび方
//   盤（casinoShell）: 盤の 絵（render/sugoroku.js）と、さいころ・分かれ道・宝部屋・お店・戦いの ボタン
//   戦いの マスで「戦う！」→ まどを とじる → 戦い（サーバーの だいほん）→ 終わると また この まどが 開く（盤は そのまま）
//   十字キー・A・B: ボタンを えらぶ（ui/padnav.js）。A で 決定・B で 閉じる（ことばは A・B・タップで すすむ）
// 第50回 D2: 豪華な えんしゅつ（render/sugoroku.js）・すごろくの 音（sfx-sugoroku.js）・あたらしい マス（ルーレット・宝探し・
//   すごろく商人・おみやげ・応援・落とし穴）・ゴールの 景品を 1つずつ 見せる。うごいて いる ときに タップ／A で 早おくり
import { el } from './dom.js';
import { itemInfo } from './counter.js';
import { request } from './shop.js';
import { padNav } from './padnav.js';
import { CasinoCounter, casinoShell, fmt, sendClose, helpBox } from './casino.js';
import { celebrate, stopFx } from './casino-fx.js';
import { boardIconURL } from '../render/boards.js';
import { iconURL } from '../render/casino.js';
import { SgBoardView, SQ_LOOK, DRAGON } from '../render/sugoroku.js';
import { squareURL, chestURL } from '../render/sugoroku-icons.js';
import { itemArtURL } from '../render/sugoroku-items.js';
import { cardsOf, showCards, hideBox, bigSlot, openChests, showFoes, goalBoard, CARD_CSS } from './sugoroku-cards.js';
import { sgSound } from '../sfx-sugoroku.js';
import { MONS } from '../render/mon-fine-cache.js';
import { playerSprite } from '../field.js';
import { heroStill } from '../render/hero-preview.js';
import { shownEquip } from '../../shared/look-equip.js';
import { ITEMS } from '../../shared/data/items.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { itemCount } from '../../shared/stats.js';
import { coinsOf, medalsHeld } from '../../shared/data/casino.js';
import { BOARD_BY_ID, DICE, TICKET_ITEM, SQ_NAME, squareText, WHEEL } from '../../shared/data/sugoroku.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DIR = (b, from, to) => {
  const a = b.sq[from], t = b.sq[to];
  if (!a || !t) return '';
  if (t.x > a.x) return '→';
  if (t.x < a.x) return '←';
  return t.y > a.y ? '↓' : '↑';
};

// サーバーの へんじ（すごろくの ようす）を 受けとる
const sgReq = (game, msg) => request(game, { kind: 'casino', ...msg });

export async function sugorokuUI(game, data) {
  ensureSgStyle();
  let info = { ...data };
  // まどを 開いた ときの ようす（つなぎなおしで 古い まどの データが とどく ことが あるので、サーバーに 聞きなおす）
  const fresh = await sgReq(game, { action: 'sgState' });
  if (fresh.ok) info = { ...info, run: fresh.sg, tickets: fresh.tickets, medals: fresh.medals, coins: fresh.coins ?? info.coins, after: [...(info.after || []), ...(fresh.after || [])] };
  let result = 'close';
  for (let guard = 0; guard < 200; guard++) {
    if (!document.getElementById('ui')) break;
    if (info.run) {
      const r = await boardScreen(game, info);
      info.after = [];
      if (r === 'fight') { result = 'fight'; break; }
      if (r === 'close') break;
      // おわった・やめた → 受付へ
      const st = await sgReq(game, { action: 'sgState' });
      info = { ...info, run: st.sg ?? null, tickets: st.tickets ?? info.tickets, medals: st.medals ?? info.medals, last: null };
      if (st.clears) info.boards = info.boards.map((b) => ({ ...b, clears: st.clears[b.id] || 0 }));
      continue;
    }
    const r = await deskUI(game, info);
    if (!r) break;
    info = { ...info, run: r.sg, tickets: r.tickets, medals: r.medals, startOps: r.ops, last: null };
  }
  sendClose(game);
  return result;
}

// ───────────── 受付 ─────────────
class SgCounter extends CasinoCounter {
  updGold() {
    const me = this.game.me;
    if (!me || !this.goldEl) return;
    this.goldEl.innerHTML = '';
    this.goldEl.append(
      el('span', { class: 'cs-purse' }, el('img', { class: 'cs-ico', src: iconURL('coin'), alt: '' }), `${fmt(coinsOf(me))}枚`),
      el('span', { class: 'cs-purse sg-tk', text: `券 ${itemCount(me, TICKET_ITEM)}まい` }),
      el('span', { class: 'cs-purse' }, el('img', { class: 'cs-ico', src: iconURL('medal'), alt: '' }), `${medalsHeld(me)}まい`),
    );
  }
}

async function deskUI(game, info) {
  const ct = new SgCounter(game, { title: 'すごろく場', keeper: 'すごろく場の受付', icon: boardIconURL('casino'), purse: 'coins' });
  const t = info.tier || { tier: 0, clears: 0, left: 3 };
  const next = (info.boards || []).find((b) => !b.open);
  const note = next ? `\n（宝の地図をあと${next.left}こクリアすると「${next.name}」が現れます）` : '';
  let line = `いらっしゃいませ！すごろく場へようこそ。\nすごろく券で、さいころのすごろくが遊べます。${note}`;
  // 負けて おわった（戦いの あと）: さいごの けっか
  if (info.last && info.last.reason === 'lose') {
    for (const a of info.last.after || []) {
      await ct.say(a, { narr: true });
      await ct.tap(2400);
    }
    line = `おかえりなさい。おつかれさまでした！${note}`;
  }
  let out = null;
  while (!ct.closed && !out) {
    await ct.say(line);
    ct.info(helpBox([
      `宝の地図をクリアした数: ${t.clears}こ（${t.name || ''}）`,
      'すごろく券は、コイン100枚で1まい。小さなメダル1まいで2まい。',
      'さいころをふれる回数がなくなるか、ゴールしたらおしまい。手に入れた物は持って帰れる。',
    ]));
    const cmd = await ct.pick([
      { label: 'すごろくで遊ぶ', value: 'play' },
      { label: 'すごろく券を買う', value: 'buy' },
      { label: '遊び方を聞く', value: 'help' },
      { label: 'やめる', value: 'exit' },
    ], { back: null });
    if (ct.closed || !cmd || cmd.value === 'exit') break;
    if (cmd.value === 'help') {
      await howTo(ct);
      line = 'ほかに何かご用はありますか？';
      continue;
    }
    if (cmd.value === 'buy') {
      await buyTickets(game, ct, info);
      line = 'ほかに何かご用はありますか？';
      continue;
    }
    // すごろくを 選ぶ
    await ct.say('どのすごろくで遊びますか？');
    const tk = itemCount(game.me, TICKET_ITEM);
    const rows = (info.boards || []).map((b) => ({
      value: b.id, label: b.name, b,
      right: b.open ? `券${b.tickets}まい` : `地図あと${b.left}こ`, rightCls: !b.open || tk < b.tickets ? 'dis' : 'gold',
    }));
    const pick = await ct.pick(rows, { back: 'もどる', onMove: (x) => ct.info(x ? boardInfo(x.b) : null) });
    if (ct.closed) break;
    if (!pick) { line = 'ほかに何かご用はありますか？'; continue; }
    const b = pick.b;
    if (!b.open) {
      game.audio.sfx('buzz');
      await ct.say(`「${b.name}」は、宝の地図をあと${b.left}こクリアすると、遊べるようになります。\n宝探しのダイゴさんのところへ行ってみては？`);
      await ct.tap(2600);
      line = 'ほかに何かご用はありますか？';
      continue;
    }
    if (itemCount(game.me, TICKET_ITEM) < b.tickets) {
      game.audio.sfx('buzz');
      const yes = await ct.ask(`「${b.name}」には、すごろく券が${b.tickets}まいいります。\n（今${itemCount(game.me, TICKET_ITEM)}まい）すごろく券を買いますか？`);
      if (ct.closed) break;
      if (yes === 0) await buyTickets(game, ct, info);
      line = 'ほかに何かご用はありますか？';
      continue;
    }
    const yes = await ct.ask(`「${b.name}」ですね。\nすごろく券を${b.tickets}まい使います。よろしいですか？`);
    if (ct.closed) break;
    if (yes !== 0) { line = 'ほかに何かご用はありますか？'; continue; }
    const r = await sgReq(game, { action: 'sgStart', board: b.id });
    ct.updGold();
    if (!r.ok || !r.sg) {
      game.audio.sfx('buzz');
      await ct.say(r.text || 'おや？何かおかしいようですね。');
      await ct.tap(2000);
      line = 'ほかに何かご用はありますか？';
      continue;
    }
    game.audio.sfx('confirm');
    await ct.say('それでは、いってらっしゃいませ！\nよい目が出ますように！');
    await ct.tap(1200);
    out = r;
  }
  if (!ct.closed && !out) {
    ct.list(null);
    ct.info(null);
    await ct.say('またのおこしをお待ちしております。');
    await ct.tap(1200);
  }
  ct.close();
  return out;
}

function boardInfo(b) {
  const B = BOARD_BY_ID[b.id];
  const lines = [b.desc, `さいころ: ${b.rolls}回 ／ すごろく券: ${b.tickets}まい`, b.open ? `ゴールした回数: ${b.clears}回` : `宝の地図をあと${b.left}こクリアすると、遊べる`];
  if (B?.goal?.first && !b.clears && b.open) lines.push(`初めてゴールすると「${ITEMS[B.goal.first]?.name}」ももらえる！`);
  if (B?.bosses?.length) lines.push(`ボス: ${B.bosses.map((x) => x.name).join('・')}`);
  return helpBox(lines);
}

// マスの 絵と 名前の 表（遊び方の 右の わく）
const LEGEND = ['start', 'goal', 'gold', 'item', 'chest', 'inn', 'trap', 'event', 'fwd', 'back', 'bonus', 'gift', 'cheer', 'battle', 'boss', 'wheel', 'hunt', 'warp', 'switch', 'dice', 'merchant', 'shop', 'slot', 'vault', 'hole', 'ladder', 'star', 'dragon', 'sand', 'none'];
const legend = () => el('div', { class: 'sg-legend' }, ...LEGEND.map((t) => el('span', {}, el('span', { class: 'sg-lgi', style: `background-color:${SQ_LOOK[t].c}` }, el('img', { src: squareURL(t), alt: '' })), SQ_NAME[t])));

async function howTo(ct) {
  ct.info(legend());
  const lines = [
    'すごろくは、さいころをふって、自分のこまを進めるあそびです。\nゴールにつくと、大きな景品がもらえます！',
    'さいころをふれる回数には、限りがあります。\nなくなると、そこでおしまい。それまでに手に入れた物は持って帰れます。',
    'マスの絵と名前は、この表のとおり。\nゴールド・道具・宿屋・わな・前へ／後ろへ・？？？などがあります。\n？？？は、止まった時のおたのしみ！',
    '宝の地図をたくさんクリアすると、大きなすごろくが現れます。\n分かれ道・戦い・ワープ・スイッチ・ボス・宝部屋・お店…\n上のすごろくほど、しかけもいっぱい！',
    'ボーナスチャンス・ルーレット・宝探し・すごろく商人・\n魔物のお土産・家族の応援・落とし穴の下の地下の道…\n楽しいマスもたくさん！ゴールの景品もすごいですよ。',
    'うごいているときに画面をタップするか、Aボタンをおすと、\nはや送りできます。',
    '戦いのマスでは、本当に魔物と戦います。\n負けるとすごろくは終わりですが、お金はへりません。',
  ];
  for (const l of lines) {
    await ct.say(l);
    await ct.tap(6000);
    if (ct.closed) return;
  }
}

async function buyTickets(game, ct, info) {
  const price = info.ticketCoins || 100;
  const per = info.medalTickets || 2;
  const how = await ct.pick([
    { label: `コインで買う（1まい ${price}枚）`, value: 'coins', right: `${fmt(coinsOf(game.me))}枚`, rightCls: coinsOf(game.me) < price ? 'dis' : 'gold' },
    { label: `小さなメダルとこうかん（1まいで${per}まい）`, value: 'medal', right: `${medalsHeld(game.me)}まい`, rightCls: medalsHeld(game.me) < 1 ? 'dis' : 'gold' },
  ], { back: 'もどる' });
  if (ct.closed || !how) return;
  const coins = coinsOf(game.me);
  const max = how.value === 'coins' ? Math.min(info.buyMax || 20, Math.floor(coins / price), 99 - itemCount(game.me, TICKET_ITEM))
    : Math.min(10, medalsHeld(game.me), Math.floor((99 - itemCount(game.me, TICKET_ITEM)) / per));
  if (max < 1) {
    game.audio.sfx('buzz');
    await ct.say(how.value === 'coins' ? `コインが足りないようです。\nすごろく券は1まい${price}枚です。` : '小さなメダルを持っていないようです。');
    await ct.tap(2200);
    return;
  }
  const n = how.value === 'coins'
    ? await ct.qty('何まい買いますか？', max, null, `1まいでコイン${price}枚`)
    : await ct.qty('小さなメダルを何まいこうかんしますか？', max, null, `メダル1まいで、すごろく券${per}まい`);
  if (!n || ct.closed) return;
  const r = await sgReq(game, { action: 'sgBuy', pay: how.value, n });
  ct.updGold();
  if (!r.ok) {
    game.audio.sfx('buzz');
    await ct.say(r.text || 'おや？何かおかしいようですね。');
    await ct.tap(2000);
    return;
  }
  game.audio.sfx('coin');
  await ct.say(r.text, { narr: true });
  await ct.tap(2000);
}

// ───────────── 盤 ─────────────
function boardScreen(game, info) {
  return new Promise((resolve) => {
    const B = BOARD_BY_ID[info.run.board];
    const sh = casinoShell(game, { title: B.name, cls: 'sugoroku-panel' });
    let coinsNow = game.me ? coinsOf(game.me) : info.coins || 0; // 今の 枚数（casino.js の coinsNow と 同じ わけ）
    sh.setCoins(coinsNow);
    let run = info.run;
    let busy = false;
    let closed = false;
    let picking = null; // 数を 選ぶ さいころ（'pick' | 'gold'）
    let summary = null;
    let msgDone = null;

    const cv = el('canvas', { class: 'sg-canvas' });
    const wrap = el('div', { class: 'sg-wrap' }, cv);
    const hud = el('div', { class: 'sg-hud' });
    const msgText = el('div', { class: 'sg-msgtext' });
    const msgMore = el('div', { class: 'ct-more sg-more', text: '▼' });
    const msg = el('div', { class: 'cs-msg sg-msg', onclick: () => msgDone?.() }, msgText, msgMore);
    const extra = el('div', { class: 'sg-extra' });
    const controls = el('div', { class: 'cs-controls sg-controls' });
    const side = el('div', { class: 'win sg-side' }, hud, msg, extra, controls);
    sh.body.classList.add('sg-body');
    sh.body.append(el('div', { class: 'win sg-boardbox' }, wrap), side);
    const me = game.me;
    const eq = shownEquip(me);
    const view = new SgBoardView(cv, B, { sprite: (dir, f) => ((window.devicePixelRatio || 1) >= 2 ? heroStill(me.look, me.job, eq, dir, f) : playerSprite(me.look, me.job, dir, f, eq)) });
    view.setRun(run, { snap: true });
    // この 盤に 出る 魔物の こまかい 絵を、うらで 先に かいて おく（ボス・竜 → 戦いの 相手 → おみやげ）
    const soon = [...(B.bosses || []).flatMap((x) => x.group.map(([sp]) => sp)), ...(B.sq.some((s) => s.t === 'dragon') ? [DRAGON] : []), ...(B.battles || []).flatMap((g) => g.map(([sp]) => sp)), ...(B.giftMons || [])];
    const early = setTimeout(() => { if (!closed && MONS.on()) for (const sp of new Set(soon)) MONS.small(sp, 0, 40, { first: false }); }, 400);

    // 盤を タップ: 光っている マス（分かれ道・竜の背）を 選ぶ・ほかの マスは 説明
    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect();
      // うごいて いる ときは 早おくり
      if (busy) { hurry(); return; }
      const s = view.squareAt(e.clientX - r.left, e.clientY - r.top);
      if (!s) return;
      const k = view.hl.indexOf(s.i);
      if (k >= 0 && run?.pending) return choose(k);
      if (!msgDone) setMsg(`${SQ_NAME[s.t]}のマス: ${squareText(B, s)}`);
    });

    const hurry = () => { view.speed = 3; msgDone?.(); };
    const setMsg = (t) => { msgText.textContent = t; msgMore.hidden = true; };
    // ことば（A・B・タップで すすむ。ms で じどう）
    const say = (t, ms = 2600) => new Promise((res) => {
      if (view.speed > 1) ms = Math.min(ms, 900);
      msgText.textContent = t;
      msgMore.hidden = false;
      let timer = null;
      const done = () => {
        if (msgDone !== done) return;
        clearTimeout(timer);
        msgDone = null;
        msgMore.hidden = true;
        res();
      };
      msgDone = done;
      timer = setTimeout(done, ms);
    });

    const renderHud = () => {
      hud.innerHTML = '';
      if (!run) return;
      // のこりの 回数・ゴールまで・ボーナスは 盤の 上（render/sugoroku.js）。ここは 手に入れた 物
      const items = [
        el('span', { class: 'sg-chip gold', text: `+${fmt(run.gold)}G` }),
      ];
      if (run.bonus) items.push(el('span', { class: 'sg-chip bonus', text: '×2' }));
      if (B.stars.length) items.push(el('span', { class: 'sg-chip star', text: `★ ${run.stars.length}/${B.stars.length}` }));
      if (B.sq.some((s) => s.t === 'switch')) items.push(el('span', { class: 'sg-chip', text: `スイッチ ${run.sw ? 'ON' : 'OFF'}` }));
      const got = run.got.reduce((a, [, n]) => a + n, 0);
      if (got) items.push(el('span', { class: 'sg-chip', text: `手に入れた物 ${got}こ` }));
      if (run.coins) items.push(el('span', { class: 'sg-chip', text: `コイン+${fmt(run.coins)}` }));
      hud.append(...items);
    };

    const btn = (text, act, cls = '', disabled = false) => el('button', { class: `btn ${cls}`, text, disabled, onclick: () => { if (!busy) act(); } });

    let foes = null; // 戦いの マスの 相手（盤の 上）
    const renderControls = () => {
      controls.innerHTML = '';
      view.hl = [];
      if (foes && run?.pending?.kind !== 'battle') { hideBox(foes); foes = null; }
      const add = (...b) => controls.append(...b);
      // おわった あとは けっか（extra）を のこす
      if (summary) {
        add(btn('受付にもどる', () => finish('desk'), 'primary cs-big'));
        refreshNav();
        return;
      }
      extra.innerHTML = '';
      if (!run) return;
      const p = run.pending;
      if (!p) {
        if (picking) {
          const max = picking === 'gold' ? 12 : 6;
          setMsg(`${DICE[picking].name}！\n進みたい数を選んでね。`);
          for (let n = 1; n <= max; n++) add(btn(String(n), () => roll(picking, n), 'sg-num'));
          add(btn('もどる', () => { picking = null; renderControls(); }, 'sg-small'));
        } else {
          add(btn('さいころをふる', () => roll('normal'), 'primary cs-big sg-roll'));
          for (const d of ['double', 'pick', 'gold']) {
            const n = run.dice?.[d] || 0;
            if (!n) continue;
            const b = el('button', { class: `btn sg-die ${d}`, onclick: () => { if (busy) return; if (d === 'double') roll('double'); else { picking = d; renderControls(); } } },
              el('img', { src: itemArtURL(d === 'gold' ? '$golddie' : `$${d}`), alt: '' }), `${DICE[d].name} ×${n}`);
            add(b);
          }
          add(btn(view.mode === 'all' ? 'こまを見る' : 'ぜんたいを見る', () => { view.mode = view.mode === 'all' ? 'follow' : 'all'; renderControls(); }, 'sg-small'));
          add(btn('やめる', () => quit(), 'sg-small'));
        }
      } else if (p.kind === 'branch' || p.kind === 'dragon') {
        view.hl = p.options.slice();
        p.options.forEach((to, k) => {
          const s = B.sq[to];
          const lab = `${k + 1}. ${p.kind === 'branch' ? DIR(B, p.at, to) : '竜で'} ${SQ_NAME[s.t]}${p.kind === 'branch' ? 'の道' : 'のマスへ'}`;
          const b = btn(lab, () => choose(k), 'sg-opt');
          b.prepend(el('span', { class: 'sg-lgi', style: `background-color:${SQ_LOOK[s.t].c}` }, el('img', { src: squareURL(s.t, s.n || 0), alt: '' })));
          add(b);
        });
      } else if (p.kind === 'vault' || p.kind === 'hunt') {
        for (let k = 0; k < (p.n || 3); k++) add(el('button', { class: `btn sg-box ${p.kind}`, style: `animation-delay: ${k * 0.15}s`, onclick: () => { if (!busy) pickBox(k); } }, el('img', { class: 'sg-boxart', src: chestURL(0), alt: '' }), `宝箱${k + 1}`));
      } else if (p.kind === 'shop') {
        p.items.forEach((it, k) => {
          const ok = (game.me.gold || 0) >= it.price;
          const b = btn(`${ITEMS[it.id]?.name || it.id} ${fmt(it.price)}G${it.was ? `（もとは${fmt(it.was)}G）` : ''}`, () => buy(k), `sg-opt ${ok ? '' : 'dis'} ${it.was ? 'sale' : ''}`);
          b.prepend(el('img', { class: 'sg-itart', src: itemArtURL(it.id), alt: '' }));
          b.addEventListener('focus', () => showItem(it.id));
          b.addEventListener('mouseenter', () => showItem(it.id));
          add(b);
        });
        add(btn('買わない', () => buy(-1), 'sg-small'));
        extra.append(el('div', { class: 'small muted', text: `所持金 ${fmt(game.me.gold)}G` }));
      } else if (p.kind === 'battle') {
        if (!foes) foes = showFoes(wrap, p.mons || [], p.boss !== null && p.boss !== undefined ? p.name || 'ボス' : '');
        add(btn(p.boss !== null && p.boss !== undefined ? 'ボスと戦う！' : '戦う！', () => fight(), 'primary cs-big'));
      }
      refreshNav();
    };

    const showItem = (id) => {
      extra.innerHTML = '';
      const node = itemInfo(game, id);
      if (node) extra.append(node);
    };

    // 音（sg_ … すごろくの 音。sfx-sugoroku.js）
    const sgs = (name, arg) => { if (!sgSound(game.audio, name, arg)) game.audio.sfx(name); };
    // ことばの 音と、盤の えんしゅつ（サーバーの sfx の なまえで きめる）
    const SAY_FX = {
      coin: ['sg_coins', 'coins'], chest: ['sg_chest', 'chest'], item: ['item', 'item'], heal: ['heal', 'heal'], hurt: ['sg_trap', 'trap'],
      buzz: ['buzz', 'buzz'], sparkle: ['sg_star', 'star'], win: ['win', 'star'], key: ['key', null], jackpot: [null, 'jackpot'],
      sg_bonus: ['sg_bonus', 'bonus'], sg_merchant: ['sg_merchant', 'merchant'], sg_gift: ['sg_gift', null], sg_cheer: ['sg_cheer', null],
      // うごく 音は つぎの jump で ならす
      warp: [null, null], sg_fall: [null, null], sg_ladder: [null, null],
    };
    const sfx = (name, opt = {}) => {
      if (!name) return;
      // 第50回 N5: 当たりは コインの 雨と 光も（casino-fx.js）。ゴールは 盤の 花火（view.celebrate）だけ
      if (name === 'fanfare') {
        game.audio.play('jackpot');
        sgs('sg_fanfare');
        view.onPop = () => sgs('sg_firework');
        view.celebrate();
        return;
      }
      if (name === 'jackpot') { game.audio.play('jackpot'); celebrate(game, { level: 'big', sound: false }); }
      else if (name === 'win') celebrate(game, { level: 'small', sound: false });
      const [snd, fx] = SAY_FX[name] || [name, null];
      if (snd) sgs(snd);
      if (fx) view.burst(fx, opt);
    };
    const JUMP_SND = { fall: 'sg_fall', climb: 'sg_ladder', dragon: 'sg_warp', warp: 'sg_warp' };

    // サーバーの できごとを じゅんに 見せる
    let stage = null; // 盤の 上の スロット・宝箱
    let goal = null; // ゴールの 景品
    // 手に入れた 分を すぐ 札に 足す（さいごに サーバーの ようすで そろう）
    const gain = (cards) => {
      if (!run || !cards.length) return;
      for (const c of cards) {
        if (c.id === '$gold') run = { ...run, gold: (run.gold || 0) + c.n };
        else if (c.id === '$coin') { run = { ...run, coins: (run.coins || 0) + c.n }; coinsNow += c.n; sh.setCoins(coinsNow); } else if (c.id === '$roll') { run = { ...run, rolls: run.rolls + c.n }; view.setRun(run); } else if (c.id[0] !== '$') run = { ...run, got: [...run.got.filter(([id]) => id !== c.id), [c.id, (run.got.find(([id]) => id === c.id)?.[1] || 0) + c.n]] };
      }
      renderHud();
    };
    const playOps = async (ops = []) => {
      let cut = 0;
      for (const op of ops) {
        if (closed) return;
        switch (op.op) {
          case 'dice':
            // のこりの 回数は すぐ へらす（さいごに サーバーの ようすで そろう）
            if (run) { run = { ...run, rolls: Math.max(0, run.rolls - 1) }; view.setRun(run); }
            await view.rollDice(op.dice, op.die === 'gold' ? 12 : 6, sgs);
            setMsg(op.dice.length > 1 ? `${op.dice.join('と')}で${op.total}！` : `${op.total}が出た！`);
            view.hideDice();
            break;
          case 'move':
            await view.moveAlong(op.path, (n) => sgs('sg_step', op.back ? 0 : n));
            sgs('sg_land');
            break;
          case 'jump':
            sgs(JUMP_SND[op.how] || 'sg_warp');
            await view.jumpTo(op.to, op.how || 'warp');
            break;
          case 'switch':
            if (run) run.sw = op.sw;
            view.burst('switch');
            break;
          case 'slot':
            hideBox(stage);
            stage = await bigSlot(wrap, op.reels, { speed: () => view.speed, stop: () => game.audio.sfx('reel'), closed: () => closed });
            break;
          case 'wheel':
            await view.spinWheel(WHEEL.map((w) => w.k), op.pick, sgs);
            break;
          case 'vault':
          case 'hunt':
            extra.innerHTML = '';
            hideBox(stage);
            stage = await openChests(wrap, op.boxes, op.picked, B, { speed: () => view.speed, sound: () => sgs(op.hit === 0 ? 'buzz' : 'sg_chest') });
            cut = 520; // ふるえた 分は つぎの 文から ひく
            if (op.hit === 0) view.burst('buzz');
            break;
          case 'gift':
            view.burst('gift', { sp: op.sp });
            break;
          case 'cheer':
            view.burst('cheer', { name: op.name });
            break;
          case 'say': {
            // ゴールの あとは、景品を 1つずつ 大きく（文と いっしょに すすむ）
            if (op.sfx === 'fanfare') goal = goalBoard(wrap, { first: !!ops.find((o) => o.op === 'over')?.first });
            const cards = cardsOf(op.text, B);
            const g = cards.find((c) => c.id === '$gold');
            sfx(stage?.classList.contains('sgx') && op.sfx === 'buzz' ? null : op.sfx, g ? { text: `+${g.name}` } : {});
            gain(cards);
            let box = null;
            if (goal && op.sfx !== 'fanfare') {
              goal.add(cards, op.sfx === 'jackpot' ? (/初めて/.test(op.text) ? '初めて！' : /星のかけら/.test(op.text) ? '星のおまけ' : '大景品') : '');
              if (cards.length) sgs('sg_reveal');
            } else if (!stage?.classList.contains('sgx')) box = showCards(wrap, cards, { low: stage ? true : view.tokenHigh() });
            await say(op.text, (goal ? 1700 : 2600) - cut);
            cut = 0;
            hideBox(box);
            hideBox(stage);
            stage = null;
            break;
          }
          case 'over':
            summary = op;
            break;
          default:
        }
      }
    };

    // へんじを うけとって 見せる
    const apply = async (r) => {
      if (!r.ok) {
        game.audio.sfx('buzz');
        if (r.text) await say(r.text, 2200);
        if ('sg' in r) run = r.sg;
        return;
      }
      await playOps(r.ops);
      if (closed) return;
      run = r.sg ?? null;
      view.setRun(run, { snap: true });
      coinsNow = r.coins ?? coinsOf(game.me);
      sh.setCoins(coinsNow);
      goal?.done();
      if (!run && summary) showSummary();
    };

    const act = async (msgObj) => {
      if (busy || closed) return;
      busy = true;
      sh.lock(true);
      controls.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      view.speed = 1;
      const r = await sgReq(game, msgObj);
      if (closed) return;
      await apply(r);
      view.speed = 1;
      busy = false;
      sh.lock(false);
      renderHud();
      renderControls();
      if (run?.pending) promptPending(true);
      else if (run && !summary) setMsg(`残り${run.rolls}回。\nさいころをふろう！`);
    };

    // fresh … いま 止まった（戦いの ひかり）
    const promptPending = (fresh = false) => {
      const p = run.pending;
      if (fresh && p.kind === 'battle') {
        view.burst('battle');
        sgs('sg_battle');
      }
      if (p.kind === 'branch') setMsg('分かれ道だ！\nどちらへ進む？（光っているマスをタップしてもよい）');
      else if (p.kind === 'dragon') { // 行き先が ぜんぶ 見える ように
        if (view.mode !== 'all') { view.mode = 'all'; view.back = 'follow'; }
        setMsg('竜の背！\nどこへ連れていってもらう？');
      }
      else if (p.kind === 'vault') setMsg('宝部屋！\n3つの宝箱から、1つだけ選んで開けよう。');
      else if (p.kind === 'hunt') setMsg('宝探し！\nお宝が入っているのは、どの箱かな？');
      else if (p.kind === 'shop') setMsg(p.sale ? 'すごろく商人！\nどれでも半額。ゴールドで買える。' : 'お店のマス！\nすごろくの中だけの品。ゴールドで買える。');
      else if (p.kind === 'battle') setMsg(p.name ? `${p.name}が立ちはだかる！` : `${(p.mons || []).map((sp) => MONSTERS[sp]?.name).filter(Boolean).join('と')}が現れた！`);
    };

    const roll = (die, n) => {
      picking = null;
      setMsg('えいっ！');
      return act({ action: 'sgRoll', die, ...(n ? { n } : {}) });
    };
    const choose = (i) => {
      if (view.back) { view.mode = view.back; view.back = null; }
      return act({ action: 'sgChoose', i });
    };
    const pickBox = (i) => act({ action: 'sgPick', i });
    const buy = (i) => act({ action: 'sgShop', i });
    const quit = async () => {
      if (busy) return;
      controls.innerHTML = '';
      setMsg('すごろくをやめますか？\n（今までに手に入れた物は持って帰れる。すごろく券はもどらない）');
      controls.append(btn('やめる', () => act({ action: 'sgQuit' }), 'sg-opt'), btn('続ける', () => { renderControls(); setMsg('さいころをふろう！'); }, 'primary'));
      refreshNav();
    };
    const fight = async () => {
      if (busy) return;
      busy = true;
      const r = await sgReq(game, { action: 'sgFight' });
      busy = false;
      if (!r.ok) { renderControls(); return; }
      game.audio.sfx('encounter');
      finish('fight');
    };

    const showSummary = () => {
      const s = summary;
      extra.innerHTML = '';
      const L = [];
      const why = { goal: 'ゴール！', rolls: 'さいころがなくなった', lose: '力尽きた', quit: 'とちゅうでやめた' }[s.reason] || '';
      L.push(el('div', { class: 'gold sg-sumhead', text: `結果: ${why}` }));
      L.push(el('div', { text: `ゴールド +${fmt(s.gold)}G${s.coins ? `／コイン +${fmt(s.coins)}枚` : ''}` }));
      for (const [id, n] of s.got || []) L.push(el('div', { class: `sg-sumit ${s.prizes?.includes(id) ? 'gold' : ''}` }, el('img', { class: 'sg-itart', src: itemArtURL(id), alt: '' }), `${ITEMS[id]?.name || id}${n > 1 ? ` ×${n}` : ''}`));
      extra.append(el('div', { class: 'sg-sum scroll' }, ...L));
      setMsg(s.reason === 'goal' ? 'おめでとう！\n景品は袋に入れておいたよ。' : 'おつかれさま！\n手に入れた物は、袋に入っているよ。');
      renderHud();
      renderControls();
    };

    // ───── キー・パッド ─────
    let nav = null;
    const refreshNav = () => {
      if (!nav) return;
      nav.refresh();
    };
    nav = padNav(sh.root, { onB: () => close(), sound: (x) => game.audio.sfx(x) });
    const h = {
      el: sh.root,
      onNav: (a) => {
        if (msgDone && (a === 'a' || a === 'b')) { msgDone(); return; }
        // うごいて いる ときの A は 早おくり
        if (busy) { if (a === 'a') hurry(); return; }
        nav.onNav(a);
      },
    };
    game.input.push(h);

    const finish = (why) => {
      if (closed) return;
      closed = true;
      clearTimeout(early);
      view.destroy();
      stopFx();
      game.input.pop(h);
      sh.remove();
      resolve(why);
    };
    const close = () => {
      if (busy || closed) return;
      game.audio.sfx('cancel');
      finish(summary ? 'desk' : 'close');
    };
    sh.onClose = close;

    // はじめ（つづきから・戦いの あと）
    (async () => {
      busy = true;
      sh.lock(true);
      renderHud();
      const after = info.after || [];
      const startOps = info.startOps || [];
      info.startOps = null;
      if (startOps.length) await playOps(startOps);
      else if (!after.length) await say(run.turn ? `${B.name}の続きから！\n残り${run.rolls}回。` : `${B.name}、スタート！`, 1600);
      for (const a of after) {
        const box = showCards(wrap, cardsOf(a, B), { low: view.tokenHigh() });
        if (/を倒した/.test(a)) { view.burst('jackpot'); sgs('sg_fanfare'); } else if (box) sgs('sg_coins');
        await say(a);
        hideBox(box);
      }
      busy = false;
      sh.lock(false);
      renderHud();
      renderControls();
      if (run?.pending) promptPending();
      else setMsg(`残り${run.rolls}回。\nさいころをふろう！`);
    })();
  });
}

// ───────────── 見た目 ─────────────
// たて画面の 下の 段（236px）の 高さは いつも おなじ（ボタンの 数で 盤の 大きさが かわらない）。ボタンが 多い 時は 盤の 上に のびる
let styled = false;
function ensureSgStyle() {
  if (styled || typeof document === 'undefined') return;
  styled = true;
  const st = document.createElement('style');
  st.id = 'sugoroku-style';
  st.textContent = `
.cs-body.sg-body { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); }
.sg-boardbox { padding: 4px; min-height: 0; display: flex; }
.sg-wrap { container-type: size; position: relative; flex: 1 1 auto; min-height: 0; min-width: 0; overflow: hidden; border-radius: 4px; }
.sg-canvas { position: absolute; left: 0; top: 0; display: block; touch-action: manipulation; }
.sg-side { display: flex; flex-direction: column; gap: 0.4em; min-height: 0; overflow-y: auto; }
.sg-hud { display: flex; flex-wrap: wrap; gap: 0.3em; }
.sg-chip { display: inline-flex; align-items: center; gap: 0.25em; padding: 0.1em 0.45em; border-radius: 1em; background: rgba(255,255,255,0.1); font-size: var(--fs-small); white-space: nowrap; }
.sg-chip img { width: 1.2em; height: 1.2em; }
.sg-chip.gold { color: var(--accent); }
.sg-chip.star { color: #ffe84a; }
.sg-msg { position: relative; text-align: left; min-height: 4.4em; padding: 0.3em 0.5em; background: rgba(0,0,0,0.25); border-radius: 4px; cursor: pointer; }
.sg-msgtext { white-space: pre-line; line-height: 1.45; }
.sg-more { position: absolute; right: 0.4em; bottom: 0.1em; }
.sg-controls { justify-content: flex-start; }
.sg-controls .btn { min-height: 44px; }
.sg-roll { min-width: 8em; }
.sg-die { display: inline-flex; align-items: center; gap: 0.3em; font-size: var(--fs-small); }
.sg-die img { width: 1.5em; height: 1.5em; }
.sg-die.gold { border-color: #ffd84a; color: #ffe89a; }
.sg-num { min-width: 2.8em; }
.sg-opt { flex: 1 1 100%; display: flex; align-items: center; text-align: left; line-height: 1.25; }
.sg-opt.dis { opacity: 0.6; }
.sg-small { font-size: var(--fs-small); }
.sg-box { display: inline-flex; flex-direction: column; align-items: center; min-width: 5em; }
.sg-boxart { width: 3.4em; height: 3.4em; margin: -0.3em 0 -0.2em; }
.sg-itart { width: 1.9em; height: 1.9em; margin: -0.35em 0.35em -0.35em -0.15em; vertical-align: middle; }
.sg-sumit { display: flex; align-items: center; }
.sg-sumit .sg-itart { margin: 0 0.3em 0 0; }
.sg-lgi { display: inline-flex; flex: none; width: 1.9em; height: 1.9em; margin-right: 0.4em; border-radius: 0.4em; vertical-align: middle; box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.55); }
.sg-lgi img { width: 100%; height: 100%; }
.sg-opt .sg-lgi { margin-top: -0.35em; margin-bottom: -0.35em; }
.sg-legend { display: grid; grid-template-columns: repeat(auto-fill, minmax(10.4em, 1fr)); gap: 0.35em 0.5em; font-size: var(--fs-small); }
.sg-legend > span { display: flex; align-items: center; white-space: nowrap; }
.sg-sum { max-height: 30vh; overflow-y: auto; font-size: var(--fs-small); line-height: 1.5; }
.sg-sumhead { font-size: 1.05em; }
.sg-tk { color: #ffe89a; }
.sg-chip.bonus { background: #e04a9a; color: #fff6a0; animation: sg-blink 0.6s ease-in-out infinite alternate; }
@keyframes sg-blink { from { filter: brightness(1); } to { filter: brightness(1.35); } }
.sg-box:not(:disabled) { animation: sg-wobble 1.2s ease-in-out infinite; }
@keyframes sg-wobble { 0%, 70%, 100% { transform: rotate(0); } 76% { transform: rotate(-6deg); } 84% { transform: rotate(6deg); } 92% { transform: rotate(-3deg); } }
.sg-opt.sale { border-color: #ff8ab0; }
.sugoroku-panel .btn.pad-focus { outline: 3px solid #fff; outline-offset: 1px; }
@media (min-aspect-ratio: 1/1) and (min-height: 521px) {
  .sugoroku-panel { width: min(96vw, 1320px); height: calc(100% - 12px - 2vh - var(--safe-t) - var(--safe-b)); }
  .cs-body.sg-body { grid-template-columns: minmax(0, 1fr) minmax(290px, 26vw); }
}
@media (max-aspect-ratio: 1/1) {
  .cs-body.sg-body { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) 236px; }
  .cs-body.sg-body > .sg-side { align-self: end; min-height: 236px; max-height: 54vh; z-index: 2; }
  .sugoroku-panel { height: calc(100% - 12px - 2vh - var(--safe-t) - var(--safe-b)); }
  .sg-msg { min-height: 3.3em; font-size: 0.92em; }
  .sg-controls .btn { min-height: 42px; }
}
@media (max-height: 520px) and (orientation: landscape) {
  .cs-body.sg-body { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); }
  .sg-msg { min-height: 3.1em; font-size: 0.85em; }
  .sg-controls .btn { min-height: 36px; }
  .sg-roll.cs-big { min-height: 40px; }
  .sg-hud { gap: 0.2em; }
  .sg-sum { max-height: 52vh; }
  .sg-chip { font-size: 0.75em; }
}
${CARD_CSS}`;
  document.head.append(st);
}
