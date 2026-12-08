// お店・転職・酒場・でんごんばん・ほしのかけら・きょうかい の がめん
import { el, ListMenu, toast, askText, confirmBox, esc, markProgScroll } from './dom.js?v=716af353c93b';
// 第106回: 転職の「だれが転職する？」の 帯の CSS
import './r106-css.js?v=716af353c93b';
import { ITEMS } from '../../shared/data/items.js?v=716af353c93b';
import { SUPER_ORDER, LEGEND_ORDER, TIER_NAMES, JOB_MAX_LEVEL, JOB_TOP_LEVEL, jobReqText, jobReqSets, jobBodyOk, BODY_NAMES, superMasteredCount } from '../../shared/data/jobs.js?v=716af353c93b';
import { ABILITIES } from '../../shared/data/abilities.js?v=716af353c93b';
import { abilityFor } from '../../shared/ability-label.js?v=716af353c93b';
import { jobFor, jobLabel, jobHint } from '../../shared/job-label.js?v=716af353c93b';
import { salonUI } from './salon.js?v=716af353c93b';
import { vehicleShopUI } from './vehicles.js?v=716af353c93b';
import { itemCount, learnedAbilities, jobUnlocked, jobProgress, jobKnown, jobMastered, canEquip } from '../../shared/stats.js?v=716af353c93b';
import { TRIALS } from '../../shared/data/job-trials.js?v=716af353c93b';
// 第118回 M9: 転職の 一覧を 段ごとに たたむ（shared/job-tier-view.js）
import { templeTiers, tierOpenByDefault } from '../../shared/job-tier-view.js?v=716af353c93b';
import './r118-css.js?v=716af353c93b';
// 第110回 P班: 職業レベルの ボーナスの 見せ方
import { bonusBox } from './job-bonus-view.js?v=716af353c93b';
import { MONSTERS } from '../../shared/data/monsters.js?v=716af353c93b';
// 第53回 D: 色ちがいの 仲間の 絵
import { colorMon, VARIANT_KINDS } from '../../shared/data/variants.js?v=716af353c93b';
// 第53回 A・D: 系統まぜ配合の うわさ・色の石
import { MIX_RUMOR } from '../../shared/data/breed-mix.js?v=716af353c93b';
import { ougiLearn } from '../../shared/data/abilities-ougi.js?v=716af353c93b';
import { MONSTER_FRIENDS, BREED_MIN_LEVEL, RACE_NAMES, breedOutcome, breedRumors, rankOf, monsterLevelCap, SPECIAL_KINDS } from '../../shared/data/companions.js?v=716af353c93b';
import { breedForecast, TREND_MARK } from '../../shared/breed-calc.js?v=716af353c93b';
import { TACTICS } from '../../shared/ai.js?v=716af353c93b';
import { itemDetail, gearText } from './info.js?v=716af353c93b';
import { playerSprite, followerSprite, faceURL } from '../field.js?v=716af353c93b';
import { shopUI, churchUI } from './shop.js?v=716af353c93b';
import { bankUI } from './bank.js?v=716af353c93b';
import { forgeUI } from './forge.js?v=716af353c93b';
import { tavernWagonItems, tavernWagonOpts, tavernWagonAct, tavernPlace, arrangeUI } from './wagon.js?v=716af353c93b';
import { casinoUI } from './casino.js?v=716af353c93b';
// 第50回 D3: 星のかけらの こうかんの 見せかた（なかまの 絵・NEW・こうかんの えんしゅつ）
import { starTradeRows, prizeInfo, prizeFx, useHint } from './prizes.js?v=716af353c93b';
import { sdBoardUI } from './secret.js?v=716af353c93b';
// 第37回 A: サファラ闘技場（かけ試合・王者のかべ）
import { arenaCardUI, arenaBoutUI, arenaWallUI } from './arena.js?v=716af353c93b';
// 第67回 A班: モンスター闘技場の 受付（ui/monarena.js）
import { monArenaUI } from './monarena.js?v=716af353c93b';
// 第88回 G4班: 作品の ガチャガチャ（ui/gacha-r88.js）
import { gachaUI } from './gacha-r88.js?v=716af353c93b';
import { shownEquip } from '../../shared/look-equip.js?v=716af353c93b';
import { jobAskText } from '../../shared/data/job-talk.js?v=716af353c93b';
import { sortRoster, rosterSortName, nextRosterSort } from '../../shared/roster-sort.js?v=716af353c93b';
import { rosterSortPref, setRosterSortPref } from '../prefs.js?v=716af353c93b';
// 第43回 C: 魔物あずかり所（ui/storage.js）と、仲間が いっぱいの 時の えらぶ文（shared/world/farewell.js）
import { storageUI } from './storage.js?v=716af353c93b';
import { canBreedRoom, canStore } from '../../shared/world/farewell.js?v=716af353c93b';
// 第51回 F: 幻の職業の 条件・うわさ（shared/data/phantom.js）
import { PHANTOM_JOBS, condNow, bigNum, phantomRumors } from '../../shared/data/phantom.js?v=716af353c93b';
// 第70回: 作れる 魔物から 選ぶ（親の いる ところの 名前。ui/monarena-team.js と 同じ）
import { WHERE_LABEL } from './monarena-team.js?v=716af353c93b';
// 第71回: さがし表の 絵（子・親）
import { kidArt, parentArt } from '../../shared/breed-finder.js?v=716af353c93b';

export function openServiceUI(game, kind, data) {
  switch (kind) {
    case 'shop': return shopUI(game, data);
    case 'jobChange': return jobUI(game);
    case 'tavern': return tavernUI(game, data);
    case 'storage': return storageUI(game, data);
    case 'salon': return salonUI(game, data);
    // 乗り物屋（第37回。ui/vehicles.js）
    case 'vehicles': return vehicleShopUI(game, data);
    case 'board': return boardUI(game, data);
    case 'starTrade': return starUI(game, data);
    case 'church': return churchUI(game, data);
    case 'bank': return bankUI(game, data);
    case 'forge': return forgeUI(game, data);
    // カジノ・メダル王（ui/casino.js）
    case 'casino': case 'medalKing': return casinoUI(game, kind, data);
    // ひみつのダンジョンの 家族の記録の板（ui/secret.js）
    case 'sdBoard': return sdBoardUI(game, data);
    case 'arenaCard': return arenaCardUI(game, data);
    case 'arenaBout': return arenaBoutUI(game, data);
    case 'arenaWall': return arenaWallUI(game, data);
    // 第67回 A班: モンスター闘技場（ランク戦・家族対戦・チームの 登録）
    case 'monarena': return monArenaUI(game, data);
    // 第88回 G4班: 作品の ガチャガチャ（ui/gacha-r88.js）
    case 'gacha': return gachaUI(game, data);
    default: return Promise.resolve();
  }
}

// サーバーの へんじを まつ
function request(game, msg) {
  return new Promise((resolve) => {
    game.svcWaiter = resolve;
    game.net.send({ t: 'svc', ...msg });
    setTimeout(() => {
      if (game.svcWaiter === resolve) {
        game.svcWaiter = null;
        resolve({ ok: false, text: '通信が遅れています' });
      }
    }, 6000);
  });
}

// お店などの まど。みぎうえの「✕ とじる」と そとの タップで とじる（s.onClose を よぶ）
function shell(title, extraCls = '') {
  const backdrop = el('div', { class: 'modal-back' });
  const root = el('div', { class: `panel center-panel svc-panel ${extraCls}` });
  const right = el('span', { class: 'svc-right' });
  const s = { root, right, onClose: null };
  const userClose = () => {
    if (!s.onClose) return;
    s.game?.audio.sfx('cancel');
    s.onClose();
  };
  const closeBtn = el('button', { class: 'btn closebtn', text: '✕ 閉じる', 'aria-label': '閉じる', onclick: userClose });
  const head = el('div', { class: 'win svc-head' }, el('span', { class: 'gold', text: title }), right, closeBtn);
  const body = el('div', { class: 'fmenu' });
  root.append(head, body);
  backdrop.addEventListener('click', userClose);
  document.getElementById('ui').append(backdrop, root);
  // s.root.remove() で うしろの まくも いっしょに けす
  const removeRoot = root.remove.bind(root);
  root.remove = () => {
    backdrop.remove();
    removeRoot();
  };
  return Object.assign(s, { head, body });
}

// ───────────── 転職 ─────────────
function jobUI(game) {
  return new Promise((resolve) => {
    const s = shell('星の神殿 ― 転職', 'job-panel');
    s.game = game;
    const side = el('div', { class: 'win side scroll job-list' });
    const main = el('div', { class: 'win main scroll' });
    s.body.append(side, main);
    // だれが 転職する？（じぶん と 酒場の なかま。モンスターは 転職できない）
    let who = 'self';
    // 第118回 M9: ひらいた／とじた 段（人ごと。神殿を 出るまで おぼえる。選んで いない 段は tierOpenByDefault）
    const opened = new Map();
    const openOf = (k) => {
      if (!opened.has(k)) opened.set(k, {});
      return opened.get(k);
    };
    const tierInfo = {};
    const mates = () => (game.party?.supports || []).filter((x) => x.kind === 'npc' && x.owner === game.me.id);
    const target = () => {
      // 第65回: 幻の職業の やりこみの 記録（feats）も（幻の書と 同じ 数を 出す。前は 入れて いなくて 0 の ままだった）
      if (who === 'self') return { name: game.me.name, job: game.me.job, jobs: game.me.jobs, look: game.me.look, equip: game.me.equip, lookEquip: game.me.lookEquip, feats: game.me.feats };
      return mates().find((x) => x.key === who) || null;
    };
    // 第35回: だれが 転職するかを 一覧の いちばん上の 行でも かえられる（十字キーの 左右・A。コントローラーだけで えらべる）
    const people = () => [{ key: 'self', name: game.me.name }, ...mates()];
    // 第106回: 画面の 上に「だれが転職する？ ◀ 名前 ▶」の 帯（タップ・クリックで 前・次の 人。コントローラーは L・R か
    //   一らんの いちばん 上の 行で 左右）。ひとりの 時は 名前だけと「仲間も 転職できる」ひとこと。
    //   前は 右の まどの 上に 名前の ボタンを ならべて いた（who-list）が、帯に まとめた
    const band = el('div', { class: 'win job-band' });
    s.root.insertBefore(band, s.body);
    const renderBand = () => {
      band.innerHTML = '';
      const list = people();
      const c = target();
      const many = list.length > 1;
      const i = Math.max(0, list.findIndex((m) => m.key === who));
      const arrow = (d) => el('button', { class: `btn jb-btn ${d < 0 ? 'jb-prev' : 'jb-next'}`, text: d < 0 ? '◀' : '▶', 'aria-label': d < 0 ? '前の人' : '次の人', onclick: (e) => { e.stopPropagation(); nextWho(d); } });
      band.append(el('span', { class: 'jb-q', text: 'だれが転職する？' }));
      if (many) band.append(arrow(-1));
      band.append(el('span', { class: 'jb-name', text: c?.name || '' }));
      if (many) band.append(arrow(1), el('span', { class: 'jb-n', text: `${i + 1}/${list.length}` }));
      else band.append(el('div', { class: 'jb-note', text: '酒場の仲間をつれていると、仲間もここで転職できる' }));
      // コントローラーが つながって いる 時だけ 操作の ヒント
      if (many && game.input.pad?.on) band.append(el('div', { class: 'jb-key', text: 'コントローラー：L・Rで人を変える・右スティックでせつめい' }));
    };
    // 人を かえる（カーソルは おなじ 職業の まま。せつめい・すがたは その 人の 物に）
    const nextWho = (d) => {
      const list = people();
      if (list.length < 2) return;
      const i = Math.max(0, list.findIndex((m) => m.key === who));
      const keep = menu.current?.value;
      who = list[(i + d + list.length) % list.length].key;
      game.audio.sfx('cursor');
      const items = render();
      const at = keep ? items.findIndex((it) => !it.header && it.value === keep) : -1;
      if (at >= 0) menu.idx = at;
      menu.setItems(items, at >= 0);
      const v = menu.current?.value;
      showJob(v && v !== '__who' ? v : target().job);
    };
    const render = () => {
      if (!target()) who = 'self';
      const c = target();
      s.right.textContent = `${c.name}: ${jobLabel(c.job, c)}`;
      renderBand();
      const out = [];
      // 第106回: side … この 行では コントローラーの 左右も 人を かえる（dom.js の ListMenu）
      if (people().length > 1) out.push({ html: `だれが転職する？<b class="gold">◀ ${esc(c.name)} ▶</b>`, value: '__who', cls: 'job-who', side: true });
      // 第118回 M9: 段ごとに たたむ。見出しを 選ぶと ひらく／とじる（左右でも。side）。今の 職業の 段と、
      //   上級職より 上で まだ なった ことの ない「なれる」職業が ある 段は はじめから ひらく（shared/job-tier-view.js）
      //   段の 中は なれる 職業が 上・🔒 が 下。作品の 職業の まとまりは 小さな 見出し
      const op = openOf(who);
      for (const t of templeTiers(c)) {
        const isOpen = op[t.key] ?? tierOpenByDefault(t);
        tierInfo[t.key] = t;
        out.push({
          html: `<span class="jt-mark">${isOpen ? '▼' : '▶'}</span>${esc(t.name)}${t.cur ? '<span class="tag jt-cur">今</span>' : ''}${t.key !== 'base' && t.fresh ? '<span class="tag good jt-new">なれる！</span>' : ''}`,
          right: t.key === 'base' ? `${t.total}` : `なれる ${t.open}/${t.total}`,
          value: `__tier:${t.key}`,
          cls: `job-tier ${isOpen ? 'open' : ''}`,
          side: true,
          tap1: true,
        });
        if (!isOpen) continue;
        for (const sec of t.sections) {
          if (sec.work) out.push({ header: true, label: `${sec.name}の職業`, cls: 'job-work-h' });
          for (const { id: j, ok } of sec.jobs) {
            const lv = c.jobs?.[j]?.lv || 0;
            out.push({
              // 職業の 名前は 転職する 人 むけ（男の子の 美少女戦士は「仮面のしんし」。shared/job-label.js）
              html: ok ? esc(jobLabel(j, c)) : `<span class="muted">🔒 ${esc(jobLabel(j, c))}</span>`,
              // 第38回 B: 職業の試練で Lv10 より 上（★Lv12 など）
              right: !ok ? '' : lv > JOB_MAX_LEVEL ? `★Lv${lv}` : lv >= JOB_MAX_LEVEL ? '★マスター' : lv ? `Lv${lv}` : '初めて',
              rightCls: lv >= JOB_MAX_LEVEL ? 'gold' : '',
              value: j,
              disabled: !ok,
              cls: `job-in ${j === c.job ? 'good' : ''}`,
            });
          }
        }
        // 超級職は ヒントが 出るまで ひみつ
        if (t.secret) out.push({ html: `<span class="muted">？？？　×${t.secret}</span>`, right: 'ひみつ', value: '__secret', disabled: true, cls: 'job-in' });
      }
      return out;
    };
    // 第118回 M9: 段の 見出しを ひらく／とじる（on … true ひらく・false とじる・undefined 入れかえ）。カーソルは 見出しの まま
    const tierKey = (v) => (typeof v === 'string' && v.startsWith('__tier:') ? v.slice(7) : '');
    const toggleTier = (k, on) => {
      const t = tierInfo[k];
      const op = openOf(who);
      const now = op[k] ?? tierOpenByDefault(t);
      const next = on === undefined ? !now : on;
      if (next === now) return;
      op[k] = next;
      game.audio.sfx('cursor');
      const items = render();
      const at = items.findIndex((x) => x.value === `__tier:${k}`);
      if (at >= 0) menu.idx = at;
      menu.setItems(items, at >= 0);
      showJob(`__tier:${k}`);
      // ひらいた 時は 見出しを 一覧の 上に（中の 職業が 見える ように。プログラムの スクロールは タップの じゃまに しない）
      if (next && at >= 0) {
        markProgScroll();
        menu.root.children[at]?.scrollIntoView?.({ block: 'start' });
      }
    };
    const firstItems = render();
    // はじめの カーソルは 今の 職業（なければ いちばん 上の 見出し）
    const startAt = Math.max(0, firstItems.findIndex((x) => x.value === target()?.job));
    const menu = new ListMenu(game.input, {
      items: firstItems,
      start: startAt,
      list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）。段の 見出しは 1回で ひらく（tap1）
      sound: (x) => game.audio.sfx(x),
      onMove: (it) => showJob(it.value === '__who' ? target().job : it.value),
      // 左右で せつめいの まどを スクロール（覚える技を 最後まで 見られる）。だれの 行では 人を かえる
      // 第106回: コントローラーは 右スティックの 上下で せつめい（preview）・L・R で 人（onTab）・左右は 1画面（だれの 行は 人）
      // 第118回 M9: 段の 見出しでは 左 … とじる・右 … ひらく
      onSide: (d) => {
        if (menu.current?.value === '__who') return nextWho(d);
        const k = tierKey(menu.current?.value);
        if (k) return toggleTier(k, d > 0);
        main.scrollBy({ top: d * main.clientHeight * 0.7, behavior: 'smooth' });
      },
      onTab: people().length > 1 ? (d) => nextWho(d) : null,
      preview: main,
      onSelect: async (it) => {
        if (it.value === '__who') return nextWho(1);
        if (tierKey(it.value)) return toggleTier(tierKey(it.value));
        const c = target();
        if (!c) return;
        if (it.value === c.job) {
          toast('今の職業です');
          return;
        }
        menu.blur();
        // 第27回: かくにんは 1行（今の 職業の レベルが のこる ことは 下の せつめいに ある）
        const ok = await confirmBox(game.input, jobAskText(jobLabel(it.value, c), who === 'self' ? null : c.name), 'はい', 'いいえ', (x) => game.audio.sfx(x));
        if (ok) {
          const r = await request(game, { kind: 'jobChange', job: it.value, who });
          if (r.ok) {
            game.audio.sfx('join');
            if (who === 'self') game.field.flashLocal?.();
          }
          toast(r.text || '');
          // なかまの じょうほうが とどくのを すこし まつ
          setTimeout(() => {
            const items = render();
            const at = items.findIndex((x) => x.value === it.value);
            if (at >= 0) menu.idx = at;
            menu.setItems(items, at >= 0);
            showJob(it.value);
          }, 150);
        }
        menu.focus();
      },
      back: null,
      onCancel: () => close(),
    });
    const close = () => {
      menu.blur();
      s.root.remove();
      resolve();
    };
    s.onClose = close;
    side.append(menu.root);
    const showJob = (j) => {
      const c = target();
      // 第118回 M9: 段の 見出し … その 段の ようす（なれる 数・ひらき方）
      const tk = tierKey(j);
      if (tk && c) {
        const t = tierInfo[tk];
        if (!t) return;
        const isOpen = openOf(who)[tk] ?? tierOpenByDefault(t);
        main.innerHTML = '';
        main.append(el('h3', { text: t.name }), el('div', { class: 'detail', text: t.note }),
          el('div', { class: 'small', text: `なれる職業 ${t.open}/${t.total}${t.secret ? `（秘密 ${t.secret}）` : ''}${t.key !== 'base' && t.fresh ? `\nまだなったことがない、なれる職業が${t.fresh}つある！` : ''}${t.cur ? `\n今の職業（${jobLabel(c.job, c)}）は、この中にある。` : ''}` }));
        const works = t.sections.filter((x) => x.work).map((x) => x.name);
        if (works.length) main.append(el('div', { class: 'small muted', text: `作品の職業：${works.join('・')}` }));
        main.append(el('div', { class: 'small gold', text: game.input.pad?.on || !game.input.touch ? `${isOpen ? '選ぶか左で、閉じる' : '選ぶか右で、開く'}` : `${isOpen ? 'タップで、閉じる' : 'タップで、開く'}` }));
        return;
      }
      if (j === '__secret' && c) {
        main.innerHTML = '';
        main.append(el('h3', { text: '？？？' }), el('div', { class: 'small gold', text: TIER_NAMES.slice(2).join('・') }),
          el('div', { class: 'detail', text: 'まだだれも知らない、秘密の職業。\n上級職をマスターすると、その先の職業のヒントがここに出てくる。\n（幻の職業の条件は、メニューの「冒険」→「幻の書」でも見られる）' }));
        // うわさ: もとの 職業を はじめた ひみつの 職業だけ（名前は ださない）
        // 第51回: 幻の職業は きわめておく 職業を 1つでも はじめた とき（data/phantom.js の phantomRumors）
        const rumors = [...SUPER_ORDER, ...LEGEND_ORDER].filter((s) => jobHint(s, c) && jobBodyOk(s, c.look) && !jobKnown(c, s)
          && jobReqSets(s).some((set) => set.some((r) => c.jobs?.[r]))).map((s) => jobHint(s, c));
        rumors.push(...phantomRumors(c));
        if (rumors.length) {
          const box = el('div', { class: 'small job-rumor' }, el('div', { class: 'gold', text: '神殿のうわさ' }));
          for (const s of rumors) box.append(el('div', { class: 'jl-desc', text: `・${s}` }));
          main.append(box);
        }
        return;
      }
      // 名前・かな・説明は 転職する 人 むけ（job-label.js の jobFor）
      const job = jobFor(j, c);
      if (!job || !c) return;
      const lv = c.jobs?.[j]?.lv || 0;
      const open = jobUnlocked(c, j);
      main.innerHTML = '';
      // その 職業で そうびできない ものは はずした すがた（転職した あとの みため）
      // 見た目装備は 職業に 関係なく そのまま（shared/look-equip.js）
      const eq = shownEquip({ equip: Object.fromEntries(Object.entries(c.equip || {}).map(([k, v]) => [k, v && canEquip(j, v) ? v : null])), lookEquip: c.lookEquip });
      const pv = playerSprite(c.look, j, 'down', 0, eq);
      const img = el('canvas', { width: pv.width, height: pv.height, style: { width: '64px', height: '84px', imageRendering: 'pixelated', float: 'right', opacity: open ? '1' : '0.45' } });
      img.getContext('2d').drawImage(pv, 0, 0);
      main.append(img, el('h3', { text: `${job.name}（${job.kana}）` }), el('div', { class: 'small gold', text: TIER_NAMES[job.tier || 0] }), el('div', { class: 'detail', text: job.desc }));
      // なる ための じょうけん・しゅぎょうの すすみぐあい
      // （まだ なれない 超級職は、マスターしていない じょうけんを ？？？？ に する）
      // 第51回: 幻の職業は きわめておく 職業を 両方 見せる（幻の書と おなじ。技の 名前は なれるまで ひみつ）
      const secretSkills = (job.tier || 0) >= 2 && !open;
      const secretReq = secretSkills && job.tier !== 4;
      const reqName = (r) => (secretReq && !jobMastered(c, r) ? '？？？？' : jobLabel(r, c));
      if (job.req) {
        const req = el('div', { class: 'small', style: { margin: '0.4em 0' } });
        req.append(el('div', { class: open ? 'good' : 'warn', text: open ? `なれる！（${jobReqText(j, (r) => jobLabel(r, c))}）` : `なるには: ${jobReqText(j, reqName)}` }));
        if (job.body !== undefined) req.append(el('div', { class: 'muted', text: `（${BODY_NAMES[job.body]}だけがなれる職業）` }));
        jobReqSets(j).forEach((set, i) => {
          if (i) req.append(el('div', { class: 'muted', text: '　または' }));
          for (const r of set) {
            const rl = c.jobs?.[r]?.lv || 0;
            const state = rl >= JOB_MAX_LEVEL ? '★マスター' : secretReq ? '' : rl ? `Lv${rl}/${JOB_MAX_LEVEL}` : 'まだなったことがない';
            req.append(el('div', { class: rl >= JOB_MAX_LEVEL ? 'good' : 'muted', text: `　${reqName(r)}　${state}` }));
          }
        });
        // 伝説の職業（ロトの勇者・スーパーサイヤ人3・ニカ）: ほかに マスターした 超級職の かず
        if (job.reqSuper) {
          const n = superMasteredCount(c.jobs, j);
          req.append(el('div', { class: n >= job.reqSuper ? 'good' : 'muted', text: `　ほかの超級職のマスター　${Math.min(n, job.reqSuper)}/${job.reqSuper}` }));
        }
        // 第51回: 幻の職業の やりこみの 条件（どの 職業の 時でも 数える。data/phantom.js）
        if (job.tier === 4 && PHANTOM_JOBS[j]) {
          req.append(el('div', { class: 'muted', text: '　やりこみの条件（どの職業の時でも数える）' }));
          for (const x of PHANTOM_JOBS[j].conds) {
            const now = Math.min(condNow(c, x), x.goal);
            req.append(el('div', { class: now >= x.goal ? 'good' : 'muted', text: `　${x.text}　${bigNum(now)}/${bigNum(x.goal)}` }));
          }
        }
        main.append(req);
      }
      if (open && lv) {
        const pg = jobProgress(c, j);
        main.append(el('div', { class: 'small', text: pg.done ? `職業レベル ${lv}（${lv > JOB_MAX_LEVEL ? `★上限Lv${pg.cap}` : '★マスター'}）` : `職業レベル ${lv}${pg.cap > JOB_MAX_LEVEL ? `/${pg.cap}` : ''}　次まであと${pg.next}回勝つ` }));
      }
      // 第38回 B: 超級職・伝説の職業は 職業の試練で 上限が 上がる（Lv11〜 は 得意な 数値が 少し のびる）
      if ((job.tier || 0) >= 2) main.append(el('div', { class: 'small muted', text: `職業の試練（この神殿の「試練の番人」）を越えると、上限が${TRIALS.map((T) => `Lv${T.cap}`).join('・')}に上がる。\nLv11からは技を覚えないので、レベルが上がるたびに職業レベルのボーナスが増える。` }));
      // 第112回 B班: 職業の ボーナス（のびる 物・この 職業に なったら の 合計・次の 職業Lv・マスターしたら どの 職業でも。client/ui/job-bonus-view.js）
      if (!secretSkills) main.append(bonusBox(c, j, { name: (r) => jobLabel(r, c) }));
      // のびざかり（学校の 職業）
      if (job.passive?.train > 1) main.append(el('div', { class: 'small good', text: `のびざかり：戦いに1回勝つと、${job.passive.train}回分の修行になる` }));
      // 覚える技（全部。どんな 技か 短い せつめいつき）→ 強さの かたむき の じゅん
      const learn = el('div', { class: 'small job-learn' });
      learn.append(el('div', { class: 'gold', text: `覚える技（職業レベル）　全${job.learn.length}こ` }));
      for (const [l, id] of job.learn) {
        // 転職する 人 むけの 名前（男の子の 美少女戦士は タキシード仮面ふう。shared/ability-label.js）
        const a = abilityFor(id, c);
        const got = lv >= l;
        const row = el('div', { class: `jl-row ${got ? 'good' : 'muted'}` },
          el('span', { class: 'jl-lv', text: `Lv${l}` }),
          el('span', { class: 'jl-name', text: `${secretSkills ? '？？？' : a.name}${got ? '（覚えた）' : ''}` }));
        if (!secretSkills && a?.desc) row.append(el('div', { class: 'jl-desc', text: a.desc }));
        learn.append(row);
      }
      main.append(learn);
      const bars = el('div', { class: 'statbars', style: { margin: '0.5em 0' } });
      for (const [k, n] of [['hp', 'HP'], ['mp', 'MP'], ['str', '力'], ['def', '身の守り'], ['agi', '素早さ'], ['mag', '魔力'], ['heal', '回復']]) {
        const v = job.mods[k];
        bars.append(el('span', { text: n }), el('div', { class: 'b' }, el('i', { style: { width: `${Math.min(100, v / 1.5 * 100)}%` } })), el('span', { class: v > 1 ? 'up' : v < 1 ? 'down' : '', text: `${Math.round(v * 100)}%` }));
      }
      main.append(el('div', { class: 'small gold', text: '強さのかたむき' }), bars);
      main.append(el('div', { class: 'detail', text: `職業レベルは戦いに勝つと上がる（最大${JOB_MAX_LEVEL}。超級職からは職業の試練で${JOB_TOP_LEVEL}まで）。職業ごとに別で、転職しても今の職業のレベルは残る。ただし、1回の攻撃で終わってしまう戦いでは、修行は半分しか進まない。\n基本職を2つマスターすると上級職、上級職をマスターすると超級職になれる（超級職は、上級職をマスターするとヒントが出る）。超級職を極めた先には、伝説の職業もある（ロトの勇者・ニカ・竜魔人・総理大臣・ポケモンマスターなど、${LEGEND_ORDER.length}こ。どの超級職も、伝説か幻の職業につながっている）。\nさらにその上には、幻の職業もある（2つの職業を極めて、やりこみの条件をみたすとなれる。メニューの「冒険」→「幻の書」で見られる）。\n呪文の掛け合わせは、元の職業を合わせ持つ上級職以上で使える。\n他の職業で覚えた技も、同じ威力・同じMPで使える。\n酒場の仲間もここで転職できる。\n${game.input.pad?.on ? '（右スティックの上下で、このせつめいをスクロールできる）' : '（十字キーの左右で、このせつめいをスクロールできる）'}` }));
      // 下に つづく ときの しるし
      const more = el('div', { class: 'scroll-more', text: '▼ 下に続く' });
      main.append(more);
      const upd = () => { more.hidden = main.scrollTop + main.clientHeight >= main.scrollHeight - 4; };
      main.onscroll = upd;
      requestAnimationFrame(upd);
    };
    menu.focus();
  });
}

// ───────────── 酒場 ─────────────
// 第31回: 入口で「人間の仲間／モンスターの仲間／モンスターの配合」を えらぶ（人間と モンスターを 同じ 一覧に しない）
//   人間の仲間 … いっしょに いる 人・馬車・酒場で 待つ 人・新しい 仲間（レベル1から）・家族の キャラ
//   モンスターの仲間 … いっしょに いる 魔物・馬車・酒場で 待つ 魔物
//   モンスターの配合 … 配合だけの 画面。1ぴきめを えらぶと しるしが つき、2ひきめを えらぶと 配合へ
//     （2ひきめ から あとで やめても 1ぴきめは えらんだ まま。もどる で 1ぴきめを はずす）
function tavernUI(game, data) {
  return new Promise((resolve) => {
    const s = shell('仲間の酒場', 'tavern-panel');
    s.game = game;
    const titleEl = s.head.firstChild;
    const side = el('div', { class: 'win side scroll tavern-list' });
    const main = el('div', { class: 'win main scroll' });
    s.body.append(side, main);
    let info = data;
    const sfx = (x) => game.audio.sfx(x);
    const face = (e) => faceURL({ look: e.look, job: e.job, eq: shownEquip(e), mon: colorMon(e.species, e.color) });
    const who = (e) => (e.species ? `${MONSTERS[e.species]?.name || ''} Lv${e.level}` : `${jobLabel(e.job, e)} Lv${e.level}`);
    const plusTag = (e) => (e.plus ? `<span class="plus">+${e.plus}</span>` : '');
    const ARRANGE_KEY = '#arrange';
    const SORT_KEY = '#sort';
    const V_HUMAN = '#v-human', V_MON = '#v-monster', V_BREED = '#v-breed';
    // 第70回: 作れる 魔物から 選ぶ（'find' 子の 一覧 → 'findKid' その 子の 親の 組）
    const FIND_KEY = '#find', FIND_LOW = '#find-low';
    const TITLES = { top: '仲間の酒場', human: '酒場 ― 人間の仲間', monster: '酒場 ― モンスターの仲間', breed: '酒場 ― モンスターの配合', find: '酒場 ― 作れる魔物', findKid: '酒場 ― 配合の組み合わせ' };
    // いまの 画面（'top' 入口 / 'human' / 'monster' / 'breed'）と 配合の 1ぴきめ
    let view = 'top';
    let topIdx = -1;
    let parentA = null;
    let sortMode = rosterSortPref();
    // 第43回 C: 配合して あける モード（room.name … まっている 仲間。戦いの あと〈data.makeRoom・台本の breedOpen〉か、酒場で 人を さそう 時〈room.done〉）
    let room = data.makeRoom ? { name: data.makeRoom.name } : null;
    let shut = false;
    // 第70回: さがし表（サーバーの world/breed.js の breedFinder の へんじ）。finder … 子の 一覧 / finderKid … えらんだ 子の 組
    //   findLow … ランクが 下がる 子も 見る / findAt … 一覧に もどる ときの カーソル（子の しゅぞく）
    let finder = null, finderKid = null, findLow = false, findAt = null;
    const byKey = () => {
      const m = new Map();
      // あずかり中の 魔物（配合の 親だけ。人間・モンスターの 一覧には 出さない）
      for (const e of info.stored || []) m.set(e.key, { ...e, sec: 'stored' });
      for (const e of info.roster) m.set(e.key, { ...e, sec: 'roster' });
      for (const e of info.family) m.set(e.key, { ...e, sec: 'family' });
      for (const e of info.recruits) m.set(e.key, { ...e, sec: 'recruit' });
      return m;
    };
    let entries = byKey();
    const partyKeys = () => [...entries.values()].filter((e) => e.inParty).map((e) => e.key);
    const mons = () => info.roster.filter((e) => e.species);
    // 配合の 親に なれる 魔物（あずかり中も。第43回 C）
    const breedMons = () => [...mons(), ...(info.stored || []).map((e) => ({ ...e, sec: 'stored' }))];
    const ready = () => breedMons().filter((e) => e.level >= BREED_MIN_LEVEL);
    // 人間（酒場の 仲間・家族の キャラ）か モンスターか で わけた 一覧
    const ofKind = (monster) => new Map([...entries].filter(([, e]) => !!e.species === monster && e.sec !== 'stored'));
    const rowOf = (e, tags = '') => ({ face: face(e), html: `${esc(e.name)}${plusTag(e)} <span class="muted small">${who(e)}</span>${tags}`, value: e.key });
    const sortRow = (n) => (n > 1 ? [{ html: `並び：<span class="gold">${rosterSortName(sortMode)}</span> <span class="muted small">（選ぶと変わる）</span>`, value: SORT_KEY }] : []);
    // 馬車の 仲間（ui/wagon.js）。人間・モンスターの 画面ごとに その 人だけ
    const wagonRows = (map, label) => {
      const out = tavernWagonItems(info, map, { face, who, plusTag });
      if (out[0]?.header) out[0].label = `${label}（${[...map.values()].filter((e) => e.inWagon).length}）　馬車${info.wagon.keys.length}/${info.wagon.max}`;
      return out;
    };
    const topItems = () => {
      const humans = info.roster.filter((e) => !e.species).length + info.family.length;
      const out = [
        { html: '<span class="gold">人間の仲間</span>', right: `${humans}人${info.recruits.length ? '・NEW' : ''}`, value: V_HUMAN },
        { html: '<span class="gold">モンスターの仲間</span>', right: `${mons().length}ひき`, value: V_MON },
        { html: '<span class="gold">モンスターの配合</span>', right: `Lv${BREED_MIN_LEVEL}+ ${ready().length}ひき`, value: V_BREED },
      ];
      const inParty = [...entries.values()].filter((e) => e.inParty);
      // 総入れかえ（パーティーと 馬車の ならびを まとめて 決める。ui/wagon.js）
      if (info.wagon && info.isLeader && inParty.length + info.wagon.keys.length > 0) {
        out.push({ html: '総入れ替え <span class="muted small">（まとめて決める）</span>', value: ARRANGE_KEY });
      }
      return out;
    };
    const humanItems = () => {
      const map = ofKind(false);
      const list = [...map.values()];
      const out = [];
      const inParty = list.filter((e) => e.inParty);
      out.push({ header: true, label: `一緒にいる人間の仲間（${inParty.length}）` });
      if (!inParty.length) out.push({ label: '（今はだれもいない）', value: null, disabled: true });
      for (const e of inParty) out.push(rowOf(e, `${e.family ? `<span class="tag gold">${e.here ? '本人が一緒' : '家族'}</span>` : ''}${!e.active && !e.here ? '<span class="tag muted">今は待つ</span>' : ''}`));
      out.push(...wagonRows(map, '馬車の人間の仲間'));
      const waiting = sortRoster(info.roster.filter((e) => !e.species && !e.inParty && !e.inWagon), sortMode);
      if (waiting.length) {
        out.push({ header: true, label: `酒場で待っている仲間（${waiting.length}）` }, ...sortRow(waiting.length));
        for (const e of waiting) out.push(rowOf(e, e.hp <= 0 ? '<span class="tag warn">休んでいる</span>' : ''));
      }
      if (info.recruits.length) {
        out.push({ header: true, label: '新しい仲間を探す（レベル1から）' });
        for (const e of info.recruits) out.push(rowOf(e, '<span class="tag good">NEW</span>'));
      }
      const fam = info.family.filter((e) => !e.inParty && !e.inWagon);
      if (fam.length) {
        out.push({ header: true, label: '家族のキャラクター（サポート）' });
        for (const e of fam) out.push(rowOf(e));
      }
      return out;
    };
    const monsterItems = () => {
      const map = ofKind(true);
      const list = [...map.values()];
      const out = [];
      const inParty = list.filter((e) => e.inParty);
      out.push({ header: true, label: `一緒にいるモンスター（${inParty.length}）` });
      if (!inParty.length) out.push({ label: '（今はいない）', value: null, disabled: true });
      for (const e of inParty) out.push(rowOf(e, !e.active ? '<span class="tag muted">今は待つ</span>' : ''));
      out.push(...wagonRows(map, '馬車のモンスター'));
      const waiting = sortRoster(list.filter((e) => !e.inParty && !e.inWagon), sortMode);
      out.push({ header: true, label: `酒場で待っているモンスター（${waiting.length}）　仲間${info.roster.length}/${info.rosterMax || info.roster.length}` });
      if (!list.length) out.push({ label: '（まだモンスターの仲間はいない）', value: null, disabled: true });
      out.push(...sortRow(waiting.length));
      for (const e of waiting) out.push(rowOf(e, e.hp <= 0 ? '<span class="tag warn">休んでいる</span>' : ''));
      return out;
    };
    // 2ひきめの 一覧の みほん（えらぶ 前に 見える）: 生まれる 子・ランク・めやす（↑→↓。弱く なる 時は 赤い 字）
    //   o … おすすめの 子（data/companions.js の breedOutcome）、f … めやす（shared/breed-calc.js の breedForecast）
    const pairInfo = (A, X, pick = null) => {
      const o = breedOutcome(A, X, MONSTERS, game.me, pick);
      return { o, f: breedForecast(A, X, o.child, o.plus), can: o.items.some((it) => SPECIAL_KINDS.slice(0, 2).includes(it.kind)) };
    };
    const TREND_CLS = { up: 'good', same: '', down: 'danger' };
    const breedItems = () => {
      const A = parentA && entries.get(parentA);
      if (parentA && !A) parentA = null;
      const all = sortRoster(breedMons(), sortMode);
      const out = [{ header: true, label: A ? `2ひきめ：${A.name}の相手を選んでね` : '1ぴきめの親を選んでね' }];
      // 第70回: 作れる 魔物から 選ぶ（1ぴきめを えらぶ 前だけ。いちばん 上）
      if (!A && ready().length >= 2) out.unshift({ html: '<span class="gold">★ 作れる魔物から選ぶ</span>', right: '一覧', rightCls: 'good', value: FIND_KEY });
      // 配合して あける モード: まっている 仲間（第43回 C）
      if (room) out.unshift({ header: true, label: `${room.name}がまっている（配合すると1ぴきあく）` });
      if (ready().length < 2) out.push({ label: `レベル${BREED_MIN_LEVEL}以上のモンスターが2ひき必要だよ`, value: null, disabled: true });
      const rows = [], can = [];
      for (const e of all) {
        const low = e.level < BREED_MIN_LEVEL;
        const isA = e.key === parentA;
        const row = {
          face: face(e), html: `${isA ? '<span class="good">●</span> ' : ''}${esc(e.name)}${plusTag(e)} <span class="muted small">${who(e)}</span>`, value: e.key,
          disabled: low, right: isA ? '1ぴきめ' : low ? `Lv${BREED_MIN_LEVEL}から` : '', rightCls: isA ? 'good' : '', cls: isA ? 'breed-a' : '',
        };
        // あずかり中の しるし（第43回 C）。あける モードでは あずかり中 どうしの 配合は できない（仲間が あかない）
        if (e.sec === 'stored') row.html += '<span class="tag muted">預かり中</span>';
        if (room && A?.sec === 'stored' && e.sec === 'stored' && !isA) {
          row.disabled = true;
          row.right = '仲間はあかない';
          rows.push(row);
          continue;
        }
        if (A && !isA && !low) {
          const { o, f, can: sp } = pairInfo(A, e);
          row.html += ` <span class="small ${f.trend === 'down' ? 'danger' : 'muted'}">→${o.unseen ? '？？？' : esc(MONSTERS[o.child]?.name || '')}</span>`;
          row.right = `${o.rank}${TREND_MARK[f.trend]}`;
          row.rightCls = TREND_CLS[f.trend];
          if (sp) { can.push(row); continue; }
        } else if (!A) row.right = row.right || rankOf(e.species, MONSTERS);
        rows.push(row);
      }
      // 4体配合・素材配合が できる 相手は 上に（第43回 A: ランク配合は やめた）
      if (can.length) out.push({ header: true, label: '★ 特別な配合ができる！' }, ...can, { header: true, label: 'そのほかの相手' });
      out.push(...rows);
      // ならびは いちばん 下（カーソルは さいしょの 魔物から）
      out.push(...sortRow(all.length));
      return out;
    };
    // 第70回: 作れる 魔物の 一覧・その 子の 親の 組
    const KIND_TAG = { four: '4体配合', material: '素材配合', special: '特別', recipe: '特別', same: '新生配合', mix: 'まぜ配合' };
    const kidName = (k) => (k.unseen ? '？？？' : MONSTERS[k.sp]?.name || k.sp);
    const kindTag = (kind) => (KIND_TAG[kind] ? `<span class="tag ${SPECIAL_KINDS.includes(kind) ? 'gold' : 'muted'}">${KIND_TAG[kind]}</span>` : '');
    const itemTag = (id) => (id ? `<span class="tag warn">${esc(ITEMS[id]?.name || '')}を使う</span>` : '');
    const findItems = () => {
      const f = finder;
      if (!f) return [{ label: '調べている…', value: null, disabled: true }];
      const out = [{ header: true, label: `作れる魔物 ${f.kids.length}種（${f.count}ひきの親から）` }];
      if (room) out.unshift({ header: true, label: `${room.name}がまっている（配合すると1ぴきあく）` });
      out.push({ html: `ランクが下がる子も見る：<span class="gold">${findLow ? '見る' : '見ない'}</span>`, right: !findLow && f.hidden ? `ほかに${f.hidden}種` : '', value: FIND_LOW });
      if (!f.kids.length) out.push({ label: f.count < 2 ? `レベル${BREED_MIN_LEVEL}以上のモンスターが2ひき必要だよ` : '今の仲間で作れる魔物はいない', value: null, disabled: true });
      for (const k of f.kids) {
        out.push({
          // 第71回: 子の 絵を 大きめに（find-kid。見た ことが ない 子は かげ）
          face: artFace(kidArt(k)), value: `kid:${k.sp}`, cls: 'find-kid',
          html: `${esc(kidName(k))} <span class="muted small">ランク${k.rank}</span>${k.unseen ? '<span class="tag good">NEW</span>' : ''}${kindTag(k.kind)}${itemTag(k.item)}${k.lowOnly ? '<span class="tag warn">ランク↓</span>' : ''}`,
          right: `${k.count}組`, rightCls: k.special ? 'good' : '',
        });
      }
      return out;
    };
    // 親の 名前・レベル・いる ところ（サーバーの へんじ。配合の あとで いなく なった 親でも 出せる）
    const parOf = (key) => finderKid?.parents?.[key] || finder?.parents?.[key] || entries.get(key) || { name: '？', level: 0 };
    // 第71回: 親の 絵（小さく。名前の 前）
    const parFace = (key) => {
      const u = artFace(parentArt(parOf(key)));
      return u ? `<img class="pface" src="${u}" alt="">` : '';
    };
    const parHtml = (key) => {
      const p = parOf(key);
      const where = WHERE_LABEL[p.where] || '';
      return `${parFace(key)}${esc(p.name)}${p.plus ? `<span class="plus">+${p.plus}</span>` : ''} <span class="muted small">Lv${p.level}${where ? `・${where}` : ''}</span>`;
    };
    const findKidItems = () => {
      const f = finderKid;
      if (!f?.child) return [{ label: '調べている…', value: null, disabled: true }];
      const k = f.child;
      const out = [{ header: true, label: `${kidName(k)}が生まれる組み合わせ（${f.pairs.length + (f.more || 0)}組）` }];
      if (room) out.unshift({ header: true, label: `${room.name}がまっている（配合すると1ぴきあく）` });
      f.pairs.forEach((p, i) => {
        out.push({
          value: `pair:${i}`, cls: 'find-pair',
          html: `${parHtml(p.a)}<br>＋${parHtml(p.b)}${kindTag(p.kind)}${itemTag(p.item)}${p.low ? '<span class="tag warn">ランク↓</span>' : ''}`,
          right: `＋${p.plus}${TREND_MARK[p.trend]}`, rightCls: TREND_CLS[p.trend],
        });
      });
      if (f.more) out.push({ label: `ほかに${f.more}組（よい組が先）`, value: null, disabled: true });
      return out;
    };
    const items = () => (view === 'human' ? humanItems() : view === 'monster' ? monsterItems() : view === 'breed' ? breedItems()
      : view === 'find' ? findItems() : view === 'findKid' ? findKidItems() : topItems());
    const partyText = () => {
      const n = Math.min(4, (info.humans || 1) + info.used);
      const wg = info.wagon ? `　馬車 ${info.wagon.keys.length}/${info.wagon.max}人` : '';
      return `パーティー ${n}/4人${wg}${info.isLeader ? '' : '（リーダーの仲間がついてくる）'}`;
    };
    const spName = (sp) => MONSTERS[sp]?.name || '？';
    // ランク・＋・レベルの 上限・血統（両親と 祖父母。world/breed.js の lineage）
    const monLines = (e) => {
      const out = [`ランク${rankOf(e.species, MONSTERS)}${e.plus ? `　＋${e.plus}` : ''}${e.ranked ? `　レベルの上限 ${monsterLevelCap(e, MONSTERS)}` : ''}`];
      // 第43回 A: 配合の あとの 追いつき（world/party.js の companionInfo）
      if (e.catchUp > e.level) out.push(`追いつき中：Lv${e.catchUp}まで経験値3倍`);
      const p = e.lineage?.p;
      if (e.parents || p) out.push(`両親: ${[0, 1].map((i) => `${e.parents?.[i] || ''}${p?.[i] ? `（${spName(p[i])}）` : ''}`).join(' ＋ ')}`);
      const g = e.lineage?.g;
      if (g && (g[0] || g[1])) out.push(`祖父母: ${g.map((x) => (x ? x.map(spName).join('・') : '野生')).join(' ／ ')}`);
      return out;
    };
    // 第67回: 強さと 技（酒場の 仲間・配合の 親。家族が ねがった「強さが 見えないと 決められない」）
    const STAT_ROWS = [['攻撃力', 'atk'], ['守備力', 'dfn'], ['力', 'str'], ['身の守り', 'def'], ['素早さ', 'agi'], ['攻撃魔力', 'mag'], ['回復魔力', 'heal']];
    const statBox = (e) => {
      const box = el('div', { class: 'tv-stats' });
      const kv = (k, v, cls = '') => el('div', { class: 'kv' }, el('span', { class: 'k', text: k }), el('span', { class: cls, text: String(v) }));
      if (e.maxHp) box.append(kv('HP', `${Math.max(0, e.hp ?? e.maxHp)}/${e.maxHp}`), kv('MP', `${Math.max(0, e.mp ?? e.maxMp)}/${e.maxMp}`));
      if (e.st) for (const [nm, k] of STAT_ROWS) box.append(kv(nm, e.st[k] ?? '－', k === 'atk' || k === 'dfn' ? 'gold' : ''));
      return box;
    };
    const skillLine = (e) => {
      const learned = e.abilities || (e.species ? learnedAbilities({ species: e.species, level: e.level }) : []);
      return el('div', { class: 'small', text: `技: ${learned.map((id) => ABILITIES[id]?.name).filter(Boolean).join('・') || 'なし'}` });
    };
    // 配合の 親 2ひきを ならべて くらべる（えらんでいる 相手の 強さと 技も 見える。スマホでも 見える ように 1人 1〜2行）
    const shortStats = (e) => (e.st ? `HP${e.maxHp} 攻${e.st.atk} 守${e.st.dfn} 速${e.st.agi} 魔${e.st.mag} 回${e.st.heal}` : '');
    const parentsBox = (A, X) => {
      const line = (e, label) => el('div', { class: 'tv-par' },
        el('div', { class: 'small' }, el('span', { class: 'gold', text: `${label} ${e.name}${e.plus ? `＋${e.plus}` : ''} Lv${e.level}　` }), el('span', { text: shortStats(e) })),
        el('div', { class: 'small muted', text: `技: ${(e.abilities || learnedAbilities({ species: e.species, level: e.level })).map((id) => ABILITIES[id]?.name).filter(Boolean).join('・') || 'なし'}` }));
      return el('div', { class: 'tv-pars' }, line(A, '1ぴきめ'), line(X, '2ひきめ'));
    };
    const KIND_TEXT = {
      four: '★ 4体配合！', material: '★ 素材配合！', rank: '★ ランク配合！', special: '★ めずらしい組み合わせ！', recipe: '★ めずらしい組み合わせ！',
      same: '★ 新生配合（「+」が大きく上がる）',
      // 第53回 A: ちがう 系統どうしの まぜの 子
      mix: '★ まぜ配合（ちがう系統の子）',
    };
    const trendText = (f) => `${TREND_MARK[f.trend]} ${f.lowRank ? 'ランクが下がる' : f.trend === 'down' ? '親より弱くなるかも' : f.trend === 'up' ? '育てると親より強くなる' : '育てると親と同じくらい'}`;
    const breedRules = () => el('div', { class: 'detail', text: [
      `レベル${BREED_MIN_LEVEL}以上のモンスター2ひきを掛け合わせて、新しいモンスターを生み出す。`,
      '・子のランクは、高いほうの親と同じか1つ上（親を育てると1つ上も）',
      '・子はレベル1から。親の強さの1/4ずつと、技を4つまで受け継ぐ',
      '・「+」が多いほどよく育ち、レベルの上限も上がる',
      '・同じ種類の2ひきだと、同じ魔物のまま「+」が大きく上がる',
      '・生まれる子が何種類かある時は、自分で選べる。どちらを1ぴきめにしても同じ',
      `・${MIX_RUMOR}`,
      '・色の石を持っていると、色違いの子が生まれることがある',
      '・親の2ひきは旅立っていく（装備は袋にもどる）',
    ].join('\n') });
    // 配合の 画面の 右（スマホの たてでは 下）: 1ぴきめ・2ひきめ と 生まれる 子の みほん
    const showBreed = (key) => {
      const A = parentA && entries.get(parentA);
      const X = key && key !== parentA ? entries.get(key) : null;
      main.append(el('div', { class: 'breed-slots' },
        el('span', { class: A ? 'gold' : 'muted', text: `1ぴきめ：${A ? A.name : '？'}` }),
        el('span', { class: A && X ? 'gold' : 'muted', text: `2ひきめ：${A && X ? X.name : '？'}` })));
      if (A && X) {
        // 第67回: 親 2ひきの 強さと 技（生まれる 子の 上に）
        main.append(parentsBox(A, X));
        const top = el('div', { class: 'breed-pv' });
        main.append(top);
        if (X.level < BREED_MIN_LEVEL) top.append(el('div', { class: 'small muted', text: `${X.name}はレベル${BREED_MIN_LEVEL}になると配合できる` }));
        else breedPreviewBox(top, A, X);
        main.append(el('div', { class: 'small muted', text: '選ぶと配合する（受け継ぐ技と名前を決める）。\n「もどる」で1ぴきめを選びなおせる。' }));
        if (A.sec === 'stored' || X.sec === 'stored') main.append(el('div', { class: 'small muted', text: '預かり中の親から生まれた子は、預かり所に入る。' }));
        return;
      }
      const e = (key && entries.get(key)) || A;
      if (e && e.species) {
        main.append(el('div', { class: 'small gold', text: `${e.name}${e.plus ? ` ＋${e.plus}` : ''}（${who(e)}）` }));
        main.append(statBox(e), skillLine(e));
        main.append(...monLines(e).map((t) => el('div', { class: 'small muted', text: t })));
        main.append(el('div', { class: 'small muted', text: A ? '2ひきめにカーソルを合わせると、生まれる子がここに出る' : '選ぶと1ぴきめになる' }));
      }
      if (!A) {
        main.append(breedRules());
        // 酒場の うわさ（まだ 見たことがない 配合だけの 魔物の ヒント）
        const rumors = breedRumors(game.me, MONSTERS, 3);
        main.append(el('div', { class: 'small gold', text: '酒場のうわさ' }), el('div', { class: 'small detail', text: [`・${MIX_RUMOR}`, ...rumors.map((h) => `・？？？ … ${h}`)].join('\n') }));
      }
    };
    const TOP_TEXT = {
      [V_HUMAN]: '人間の仲間と家族のキャラクター。連れていく・待ってもらう・新しい仲間を探す（レベル1から）。',
      [V_MON]: '魔物の仲間。連れていく・待ってもらう・名前を変える・別れる。',
      [V_BREED]: `レベル${BREED_MIN_LEVEL}以上のモンスター2ひきを掛け合わせて、新しいモンスターを生み出す。\n子のランクは親より下がらない。生まれる子は選べる。`,
    };
    // 第70回: 作れる 魔物の 画面の 右（スマホの たてでは 下）
    const showFind = (key) => {
      if (key === FIND_KEY) {
        main.append(el('h3', { text: '作れる魔物から選ぶ' }), el('div', { class: 'detail', text: [
          '今の仲間で生まれる魔物を、まとめて見られる。',
          '・生まれる子を選ぶと、どの2ひきを配合すればいいかが分かる',
          '・組み合わせを選ぶと、いつもの配合に進む（技・色の石・確かめ）',
          '・預かり所の魔物も親になれる',
        ].join('\n') }));
        return;
      }
      if (key === FIND_LOW) {
        main.append(el('h3', { text: 'ランクが下がる子' }), el('div', { class: 'detail', text: `親より1つ下のランクの子も、配合で生まれることがある。\nふだんは隠している。${findLow ? '今は見せている。' : '今は隠している。'}\n選ぶと「見る・見ない」が変わる。` }));
        return;
      }
      if (typeof key === 'string' && key.startsWith('kid:')) {
        const k = finder?.kids.find((x) => x.sp === key.slice(4));
        if (!k) return;
        const top = el('div', { class: 'breed-pv find-pv' });
        top.append(childImg(k.sp, k.unseen, { class: 'breed-pv-img' }), el('div', { class: 'breed-pv-txt' },
          el('div', { class: 'small gold', text: `${kidName(k)}（ランク${k.rank}・${RACE_NAMES[MONSTERS[k.sp]?.race] || ''}）` }),
          k.unseen ? el('div', { class: 'small good', text: '★ まだ見たことがない魔物！' }) : k.know < 2 ? el('div', { class: 'small good', text: '★ 初めて仲間になる！' }) : null,
          KIND_TEXT[k.kind] ? el('div', { class: 'small good', text: `${KIND_TEXT[k.kind]}${k.item ? `（${ITEMS[k.item]?.name || ''}を使う）` : ''}` }) : null));
        main.append(...[top,
          el('div', { class: 'small', text: `${k.count}組の組み合わせで生まれる` }),
          el('div', { class: `small ${TREND_CLS[k.best.trend]}`, text: `一番よい組：＋${k.best.plus} ${TREND_MARK[k.best.trend]}` }),
          k.lowOnly ? el('div', { class: 'small warn', text: 'どの組でもランクが下がる' }) : k.lowCount && !findLow ? el('div', { class: 'small muted', text: `ランクが下がる組は${k.lowCount}組（隠している）` }) : null,
          el('div', { class: 'small muted', text: '選ぶと、親の組み合わせが出る' })].filter(Boolean));
        return;
      }
      if (typeof key === 'string' && key.startsWith('pair:')) {
        const p = finderKid?.pairs?.[Number(key.slice(5))];
        const A = p && entries.get(p.a), B = p && entries.get(p.b);
        if (!A || !B) return;
        // 生まれる 子が 先（スマホの たてでも 見える ように）→ 親 2ひきの 強さと 技
        const top = el('div', { class: 'breed-pv find-pv' });
        main.append(top);
        breedPreviewBox(top, A, B, finderKid.child.sp);
        main.append(parentsBox(A, B));
        const gone = [A, B].filter((e) => e.inParty || e.inWagon).map((e) => e.name);
        if (gone.length) main.append(el('div', { class: 'small warn', text: `${gone.join('と')}は一緒に旅をしている（配合すると旅立っていく）` }));
        if (A.sec === 'stored' || B.sec === 'stored') main.append(el('div', { class: 'small muted', text: '預かり中の親から生まれた子は、預かり所に入る。' }));
        main.append(el('div', { class: 'small muted', text: '選ぶと配合する（受け継ぐ技を決める）。' }));
      }
    };
    const show = (key) => {
      main.innerHTML = '';
      if (view === 'find' || view === 'findKid') return showFind(key);
      if (view === 'breed' && key !== SORT_KEY && key !== FIND_KEY) return showBreed(key);
      if (key === FIND_KEY) return showFind(key);
      if (TOP_TEXT[key]) {
        main.append(el('h3', { text: { [V_HUMAN]: '人間の仲間', [V_MON]: 'モンスターの仲間', [V_BREED]: 'モンスターの配合' }[key] }), el('div', { class: 'detail', text: TOP_TEXT[key] }));
        // 第51回 F: 人間の 仲間の 所に、幻の職業の うわさ（2つまで。data/phantom.js）
        const pr = key === V_HUMAN ? phantomRumors(game.me).slice(0, 2) : [];
        if (pr.length) main.append(el('div', { class: 'small gold', text: '酒場のうわさ' }), el('div', { class: 'small detail', text: pr.map((h) => `・${h}`).join('\n') }));
        if (key === V_BREED) {
          const rumors = breedRumors(game.me, MONSTERS, 3);
          main.append(el('div', { class: 'small gold', text: '酒場のうわさ' }), el('div', { class: 'small detail', text: [`・${MIX_RUMOR}`, ...rumors.map((h) => `・？？？ … ${h}`)].join('\n') }));
        }
        return;
      }
      if (key === ARRANGE_KEY) {
        main.append(el('h3', { text: '総入れ替え' }), el('div', { class: 'detail', text: [
          'パーティーと馬車にいるみんなを、1番目から順番に選びなおす。',
          '・1〜4番目が戦う仲間（自分は必ずここに入る）',
          '・5〜8番目は馬車で待つ仲間（戦わなくても経験値をもらえる。洞窟や塔の中では半分）',
          '・酒場で待っている仲間とは、一人ずつ入れ替えよう',
        ].join('\n') }));
        return;
      }
      if (key === SORT_KEY) {
        main.append(el('h3', { text: '待っている仲間の並び' }), el('div', { class: 'detail', text: `今は「${rosterSortName(sortMode)}」。\n選ぶたびに、仲間になった順→種類順→レベル順と変わる。\n・種類順は、魔物は図鑑の順で、同じ種類はレベルの高い順\n・仲間は${info.rosterMax || 40}人（ひき）まで。いっぱいの時は、酒場でだれかと別れると、また仲間になる` }));
        return;
      }
      const e = entries.get(key);
      if (!e) {
        main.append(el('div', { class: 'detail', text: view === 'monster'
          ? `モンスターの仲間も、連れていくと一緒に戦ってくれる。\n待っている間の装備は袋にもどる。${info.wagon ? `\n馬車には${info.wagon.max}人（ひき）まで乗れる。` : ''}`
          : `仲間を連れていくと一緒に戦ってくれる。\n連れていけるのは3人まで。待っている仲間とはいつでも入れ替えられる（待っている間の装備は袋にもどる）。\n別れた人間の仲間は、後でまたさそえる（レベル1から）。${info.wagon ? `\n馬車には${info.wagon.max}人まで乗れる（装備はそのまま。戦わなくても経験値をもらえる。洞窟や塔の中では半分）。家族のキャラも乗れる。\nパーティーがいっぱいの時は、連れていく仲間は馬車に乗る。` : ''}` }));
        return;
      }
      const pv = e.species ? followerSprite({ mon: colorMon(e.species, e.color) }, 'down', 0) : playerSprite(e.look, e.job, 'down', 0, shownEquip(e));
      const img = el('canvas', { width: pv.width, height: pv.height, class: e.species ? 'tv-face' : 'tv-face hero' });
      img.getContext('2d').drawImage(pv, 0, 0);
      main.append(img, el('h3', { text: `${e.name}${e.plus ? ` ＋${e.plus}` : ''}` }), el('div', { class: 'small gold', text: e.sec === 'recruit' ? `${who(e)}（仲間になるとこのレベル）` : who(e) }));
      // 第67回: 強さ（HP・MP・攻撃力・守備力・力 など）
      if (e.maxHp) main.append(statBox(e));
      if (e.tactics) main.append(el('div', { class: 'small', text: `作戦: ${TACTICS[e.tactics]?.name || ''}` }));
      if (e.sec === 'roster' && e.species) {
        main.append(skillLine(e));
        main.append(el('div', { class: 'small', text: `装備できる物: ${gearText(e.species)}` }));
        main.append(...monLines(e).map((t) => el('div', { class: 'small muted', text: t })));
        if (e.level < BREED_MIN_LEVEL) main.append(el('div', { class: 'small muted', text: `レベル${BREED_MIN_LEVEL}になると配合できる` }));
      }
      main.append(el('div', { class: 'detail', text: e.desc || '' }));
      if (e.sec === 'roster' && e.inParty && !e.active) main.append(el('div', { class: 'detail', text: '今はパーティーの人数がいっぱいなので待っている。' }));
      if (e.inWagon) main.append(el('div', { class: 'detail', text: e.family ? '馬車に乗っている。本人にも経験値のおすそわけが少し届く。' : '馬車に乗っている。戦いに出なくても、戦った仲間と同じ経験値をもらえる（洞窟や塔の中では半分）。' }));
      if (e.here) main.append(el('div', { class: 'detail', text: '今は本人が一緒に遊んでいるので、うつしは待っている。' }));
    };
    const menu = new ListMenu(game.input, {
      items: items(),
      list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
      sound: sfx,
      onMove: (it) => show(it?.value),
      onSelect: (it) => act(it.value),
      back: null,
      onCancel: () => back(),
    });
    const refresh = (r) => {
      if (r?.tavern) {
        info = r.tavern;
        entries = byKey();
      }
      menu.setItems(items());
      s.right.textContent = partyText();
      show(menu.current?.value);
    };
    // 画面を かえる（入口に もどる ときは 前に えらんだ 行に）
    const setView = (v) => {
      if (view === 'top') topIdx = menu.idx;
      view = v;
      if (v !== 'breed') parentA = null;
      titleEl.textContent = TITLES[v];
      menu.back = v === 'top' ? null : 'もどる';
      menu.setItems(items(), false);
      if (v === 'top' && topIdx >= 0 && topIdx < menu.items.length) {
        menu.idx = topIdx;
        menu.render();
      }
      side.scrollTop = 0;
      show(menu.current?.value);
    };
    // 第70回: カーソルを その 行へ（なければ そのまま）
    const putCursor = (pred) => {
      const i = menu.items.findIndex((it) => !it.header && !it.disabled && pred(it));
      if (i >= 0) {
        menu.idx = i;
        menu.render();
      }
      show(menu.current?.value);
    };
    // 第70回: 作れる 魔物（サーバーの world/breed.js の breedFinder。みるだけ）
    const askFinder = (child = null) => request(game, { kind: 'tavern', action: 'breedFinder', child, low: findLow, room: !!room });
    const openFinder = async (at = null, row = null) => {
      menu.blur();
      const r = await askFinder();
      if (shut) return;
      menu.focus();
      if (!r.ok || !r.finder) {
        toast(r.text || '調べられなかった');
        return;
      }
      finder = r.finder;
      finderKid = null;
      setView('find');
      // カーソルは 前の 行 → 前に えらんだ 子 → いちばん 上の 子
      if (row) putCursor((it) => it.value === row);
      else if (at && finder.kids.some((k) => k.sp === at)) putCursor((it) => it.value === `kid:${at}`);
      else putCursor((it) => String(it.value).startsWith('kid:'));
    };
    const openKid = async (sp) => {
      menu.blur();
      const r = await askFinder(sp);
      if (shut) return;
      menu.focus();
      if (!r.ok || !r.finder?.child) {
        toast(r.text || '調べられなかった');
        return;
      }
      findAt = sp;
      finderKid = r.finder;
      setView('findKid');
    };
    // 組を えらんだ: いつもの 配合へ（1ぴきめ・2ひきめ・子は きまった まま。技・色の石・たしかめは いつもと 同じ）
    const pickPair = async (i) => {
      const p = finderKid?.pairs?.[i];
      if (!p) return;
      menu.blur();
      const r = await breedWith(p.a, p.b, finderKid.child.sp);
      if (shut) return;
      refresh();
      menu.focus();
      if (!r?.ok) return;
      // 配合して あける モード: 配合が すんだら、まっている 仲間の ところへ（第43回 C）
      if (room) return endRoom(true);
      // 親が 旅立ったので、一覧を 作りなおす（同じ 子が まだ 作れれば その 行に）
      await openFinder(findAt);
    };
    // もどる: 配合の 1ぴきめを はずす → 入口 → とじる
    const back = () => {
      // 第70回: 親の 組 → 作れる 魔物の 一覧（えらんでいた 子に）→ 配合の 画面（「作れる魔物から選ぶ」に）
      if (view === 'findKid') {
        finderKid = null;
        setView('find');
        putCursor((it) => it.value === `kid:${findAt}`);
        return;
      }
      if (view === 'find') {
        finder = null;
        findAt = null;
        setView('breed');
        putCursor((it) => it.value === FIND_KEY);
        return;
      }
      if (view === 'breed' && parentA) {
        // 第67回: 1ぴきめを はずしたら、カーソルは その 1ぴきめに もどす
        const was = parentA;
        parentA = null;
        refresh();
        const i = menu.items.findIndex((it) => it.value === was);
        if (i >= 0) {
          menu.idx = i;
          menu.render();
          show(menu.current?.value);
        }
        return;
      }
      // 配合して あける モード: もどる ＝ えらぶ文に もどる（第43回 C）
      if (room) return endRoom(false);
      if (view !== 'top') return setView('top');
      close();
    };
    const ask = (title, opts) => choose(game, title, opts);
    const doReq = async (msg) => {
      const r = await request(game, { kind: 'tavern', ...msg });
      toast(r.text || '');
      if (r.ok) sfx(msg.action === 'wait' || msg.action === 'release' ? 'leave' : msg.action === 'breed' ? 'bond' : 'join');
      refresh(r);
      return r;
    };
    // パーティーも 馬車も いっぱいの ときは だれと いれかわるか えらぶ（その 人は 酒場へ）
    const pickSwap = async (name) => {
      const cur = partyKeys().map((k) => entries.get(k)).filter(Boolean);
      const wg = (info.wagon?.keys || []).map((k) => entries.get(k)).filter(Boolean);
      const where = (w) => (info.wagon ? `・${w}` : '');
      return ask(`${info.wagon ? 'パーティーも馬車もいっぱい！' : 'パーティーがいっぱい！'}\n${name}と入れ替わりにだれが酒場で待つ？`, [
        ...cur.map((e) => ({ face: face(e), label: `${e.name}（${who(e)}${where('パーティー')}）`, value: e.key })),
        ...wg.map((e) => ({ face: face(e), label: `${e.name}（${who(e)}${where('馬車')}）`, value: e.key })),
        { label: 'やめる', value: null },
      ]);
    };
    // 別れる 前の たしかめ（人間の 仲間は あとで 酒場で また さそえる。レベル1から）
    const byeText = (x) => (x.species
      ? `本当に${x.name}と別れますか？\n（もう会えなくなるよ。装備は袋にもどる）`
      : `本当に${x.name}と別れますか？\n（後で酒場でまたさそえる。レベル1から。装備は袋にもどる）`);
    // 仲間が いっぱいの とき: だれと さよならするか（酒場で 待っている 仲間が 先・レベルの 低い じゅん。world/farewell.js と 同じ）
    const pickFarewell = async (name) => {
      const busy = (x) => (x.inParty || x.inWagon ? 1 : 0);
      const list = info.roster.map((x, i) => ({ x, i })).sort((p, q) => busy(p.x) - busy(q.x) || p.x.level - q.x.level || p.i - q.i).map(({ x }) => x);
      const key = await ask(`仲間がいっぱい！（${info.roster.length}/${info.rosterMax}）\nだれかとさよならして、${name}を仲間にする？`, [
        ...list.map((x) => ({ face: face(x), label: `${x.name}（${who(x)}${busy(x) ? '・いっしょ' : ''}）`, value: x.key })),
        { label: 'やめる', value: null },
      ]);
      const x = key && entries.get(key);
      if (!x) return null;
      return (await confirmBox(game.input, byeText(x).replace('別れますか', 'さよならしますか'), 'さよならする', 'やめる', sfx)) ? x : null;
    };
    // 総入れかえ（ui/wagon.js の arrangeUI。酒場からも サーバーの へんじを まつ）
    const arrange = async () => {
      const r = await arrangeUI(game, { send: (party, wagon) => request(game, { kind: 'tavern', action: 'arrange', party, wagon }) });
      if (r) refresh(r);
    };
    // はいごう: うまれる こを みる → うけつぐ わざ → なまえ
    // 第43回 B: 両方の 親から 4つずつ（あわせて 8つ）。2つの 列（親の 名前の 見出し・それぞれの おまかせ）。
    //   十字キーは 上下で 列の 中・左右で となりの 列。えらんだ ものは { a: [], b: [] } で かえす（やめたら null）
    const pickSkills = (pv) => new Promise((resolve) => {
      const SIDES = ['a', 'b'];
      const sel = { a: new Set(pv.auto.a), b: new Set(pv.auto.b) };
      const back = el('div', { class: 'modal-back', style: { zIndex: 6 } });
      const box = el('div', { class: 'win panel center-panel choose-pop breed-pick', style: { width: 'min(94vw, 480px)', zIndex: 7 } });
      const img = childImg(pv.child, pv.unseen, { style: { height: '3.6em', width: 'auto', imageRendering: 'pixelated', flex: 'none' } });
      // まだ 見たことがない 子は、生まれるまで ひみつ
      const own = pv.unseen ? '？？？' : (MONSTER_FRIENDS[pv.child]?.learn || []).map(([lv, id]) => `Lv${lv} ${ABILITIES[id]?.name || id}`).join('・');
      const ougi = pv.unseen ? '？？？' : ougiLearn(MONSTERS[pv.child]?.race).map(([lv, id]) => `Lv${lv} ${ABILITIES[id]?.name || id}`).join('・');
      box.append(
        el('div', { style: { display: 'flex', gap: '0.6em', alignItems: 'flex-start' } },
          el('div', { style: { flex: '1', minWidth: '0' } },
            el('div', { class: 'small gold', style: { whiteSpace: 'pre-line' }, text: `生まれる子: ${childLabel(pv)}（ランク${pv.rank}・${RACE_NAMES[MONSTERS[pv.child]?.race] || ''}）＋${pv.plus}${pv.unseen ? '\n★ まだ見たことがない魔物！' : ''}${KIND_TEXT[pv.kind] ? `\n${KIND_TEXT[pv.kind]}` : ''}` }),
            el('div', { class: 'small muted', text: `自分で覚える技: ${own || 'なし'}` }),
            ougi ? el('div', { class: 'small muted', text: `系統のおうぎ: ${ougi}` }) : null,
            el('div', { class: 'small muted', text: `装備できる物: ${pv.unseen ? '？？？' : gearText(pv.child)}` })),
          img),
        el('div', { class: 'small', text: `親から受け継ぐ技を、それぞれ${pv.max}つまで選んでね（あわせて${pv.total || pv.max * 2}つまで）` }));
      const desc = el('div', { class: 'small detail', style: { minHeight: '2.4em' } });
      const gap = (label = '') => ({ header: true, label, cls: 'pk-gap' });
      const cell = (side, id) => (id
        ? { html: `${sel[side].has(id) ? '●' : '○'} ${esc(ABILITIES[id]?.name || id)}`, right: ABILITIES[id]?.mp ? `MP${ABILITIES[id].mp}` : '', value: `${side}:${id}`, cls: sel[side].has(id) ? 'good' : '' }
        : gap());
      // 2列の ならび（左が 親A・右が 親B。行ごとに 左・右の じゅん）
      const rows = () => {
        const out = [{ html: `これで決定 <span class="muted small">（${sel.a.size + sel.b.size}/${pv.total || pv.max * 2}）</span>`, value: '#ok' }, { label: 'やめる', value: null }];
        for (const k of SIDES) out.push({ header: true, label: `${pv.names?.[k] || ''}から（${sel[k].size}/${pv.max}）`, cls: 'pk-hdr' });
        for (const k of SIDES) out.push(pv.skills[k].length ? { label: 'おまかせ', value: `#auto:${k}` } : gap('受け継げる技はない'));
        const n = Math.max(pv.skills.a.length, pv.skills.b.length);
        for (let i = 0; i < n; i++) for (const k of SIDES) out.push(cell(k, pv.skills[k][i]));
        return out;
      };
      const done = (v) => {
        m.blur();
        back.remove();
        box.remove();
        resolve(v);
      };
      const m = new ListMenu(game.input, {
        items: rows(),
        list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
        cols: 2,
        // 第106回: 左右は となりの 親の 列（意味が ある ので コントローラーでも 今までどおり。dom.js の ListMenu）
        sideKeys: true,
        fit: true,
        sound: sfx,
        back: null,
        onMove: (it) => {
          const id = typeof it?.value === 'string' && /^[ab]:/.test(it.value) ? it.value.slice(2) : null;
          desc.textContent = id ? ABILITIES[id]?.desc || '' : it?.value?.startsWith?.('#auto:') ? `${pv.names?.[it.value.slice(6)] || ''}の強い技から${pv.max}つ選ぶ` : '';
        },
        onSelect: (it) => {
          if (it.value === '#ok') return done({ a: [...sel.a], b: [...sel.b] });
          if (it.value === null) return done(null);
          if (it.value.startsWith('#auto:')) {
            const k = it.value.slice(6);
            sel[k] = new Set(pv.auto[k]);
            m.setItems(rows());
            return;
          }
          const k = it.value[0], id = it.value.slice(2);
          if (sel[k].has(id)) sel[k].delete(id);
          else if (sel[k].size < pv.max) sel[k].add(id);
          else { toast(`${pv.names?.[k] || ''}から受け継げる技は${pv.max}つまで`); return; }
          m.setItems(rows());
        },
        onCancel: () => done(null),
      });
      back.onclick = () => { sfx('cancel'); done(null); };
      box.append(m.root, desc);
      document.getElementById('ui').append(back, box);
      m.focus();
    });
    // 生まれる 子の え（hidden … まだ 図鑑に のっていない 子は かげ だけ。ui/menu.js の 図鑑と おなじ いろ）
    const childImg = (sp, hidden, attrs) => {
      const cv = followerSprite({ mon: sp }, 'down', 0);
      const img = el('canvas', { width: cv.width, height: cv.height, ...attrs });
      const x = img.getContext('2d');
      x.drawImage(cv, 0, 0);
      if (hidden) {
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = '#2a2440';
        x.fillRect(0, 0, img.width, img.height);
      }
      return img;
    };
    const childLabel = (pv) => (pv.unseen ? '？？？' : MONSTERS[pv.child]?.name || '');
    // 生まれる 子の みほん（おすすめの 子。サーバーの breedPreview と おなじ 計算: data/companions.js の breedOutcome・shared/breed-calc.js）
    const breedPreviewBox = (top, A0, B0, pick = null) => {
      const { o, f } = pairInfo(A0, B0, pick);
      const img = childImg(o.child, o.unseen, { class: 'breed-pv-img' });
      top.append(img, el('div', { class: 'breed-pv-txt' },
        // 「（ランクB）＋3」は 行の とちゅうで わかれない ように
        el('div', { class: 'small gold' }, `生まれる子: ${childLabel(o)}`,
          el('span', { style: { whiteSpace: 'nowrap' }, text: `（ランク${o.rank}）＋${o.plus}` })),
        el('div', { class: `small ${TREND_CLS[f.trend]}`, text: `${trendText(f)}（生まれた時 HP${f.born.maxHp} 力${f.born.str}）` }),
        o.unseen ? el('div', { class: 'small good', text: '★ まだ見たことがない魔物！' })
          : o.firstFriend ? el('div', { class: 'small good', text: '★ 初めて仲間になる！' }) : null,
        KIND_TEXT[o.kind] ? el('div', { class: 'small good', text: `${KIND_TEXT[o.kind]}${o.item ? `（${ITEMS[o.item]?.name || ''}を使う）` : ''}` }) : null,
        o.count > 1 && !pick ? el('div', { class: 'small muted', text: `生まれる子は${o.count}種から選べる` }) : null));
    };
    // 子を えらぶ（候補が 2つ いじょう）。見たことが ない 子は かげと NEW。↓は 親より 弱く なるかも
    const faceCache = new Map();
    const childFace = (sp, hidden) => {
      if (!hidden) return faceURL({ mon: sp });
      if (!faceCache.has(sp)) {
        let u = '';
        try { u = childImg(sp, true, {}).toDataURL(); } catch { u = ''; }
        faceCache.set(sp, u);
      }
      return faceCache.get(sp);
    };
    // 第71回: さがし表の 絵（shared/breed-finder.js の kidArt・parentArt → 絵の URL。おなじ 絵は 1回だけ つくる）
    const artFace = (a) => (a ? childFace(a.mon, a.hidden) : '');
    const pickChild = (pv) => {
      const note = el('div', { class: 'small good', style: { minHeight: '1.3em' } });
      const say = (ch) => { note.textContent = ch ? `${KIND_TEXT[ch.kind] || ''}${ch.item ? `（${ITEMS[ch.item]?.name || ''}がなくなる）` : ''}` : ''; };
      say(pv.choices[0]);
      return choose(game, `生まれる子を選んでね（${pv.choices.length}種）\n↓…親より弱くなるかも　ランク↓…ランクが1つ下`, [
        ...pv.choices.map((ch) => ({
          face: childFace(ch.sp, ch.unseen), value: ch.sp,
          html: `${ch.unseen ? '？？？' : esc(MONSTERS[ch.sp]?.name || '')} <span class="muted small">ランク${ch.rank} ＋${ch.plus}</span>${ch.unseen ? '<span class="tag good">NEW</span>' : ''}${ch.low ? '<span class="tag warn">ランク↓</span>' : ''}`,
          right: TREND_MARK[ch.trend], rightCls: TREND_CLS[ch.trend],
        })),
        { label: 'やめる', value: null },
      ], { top: note, onMove: (it) => say(pv.choices.find((x) => x.sp === it?.value)) });
    };
    // 2ひきを きめた あと: 受けつぐ 技 → 名前 → たしかめ → 配合。やめても 1ぴきめは えらんだ まま
    //   第70回: want … 作れる 魔物から 選んだ 子（子を えらぶ まどは 出さない。ほかの たしかめは いつもと 同じ）
    const breedWith = async (a, b, want = null) => {
      const ask = (child) => request(game, { kind: 'tavern', action: 'breedPreview', a, b, child });
      let r = await ask(want);
      if (!r.ok || !r.preview) {
        toast(r.text || '配合できない');
        return null;
      }
      let pv = r.preview;
      // 生まれる 子が 2つ いじょう: えらぶ（いちばん 上が おすすめ）
      if (!want && pv.choices?.length >= 2) {
        const sp = await pickChild(pv);
        if (!sp) return null;
        if (sp !== pv.child) {
          r = await ask(sp);
          if (!r.ok || !r.preview) {
            toast(r.text || '配合できない');
            return null;
          }
          pv = r.preview;
        }
      }
      // 第53回 D: 色の石が あって、色ちがいが ある 子なら、使うか えらぶ（色の石は 配合した ときだけ なくなる）
      let color = null;
      if (pv.stone > 0 && pv.colors?.length) {
        const v = await choose(game, `色の石を使う？（残り${pv.stone}こ）\n色違いの子は、属性の強さ・弱さが変わる`, [
          { label: '使わない', value: '#none' },
          ...pv.colors.map((x) => ({ label: pv.unseen ? `${VARIANT_KINDS[x.kind]?.prefix || ''}？？？` : x.name, value: x.kind, right: '色の石' })),
          { label: 'やめる', value: null },
        ]);
        if (!v) return null;
        if (v !== '#none') color = pv.colors.find((x) => x.kind === v) || null;
      }
      const inherit = pv.skills.a.length || pv.skills.b.length ? await pickSkills(pv) : { a: [], b: [] };
      if (!inherit) return null;
      // まだ 見たことがない 子は 名前も ひみつ
      const label = childLabel(pv);
      const A = entries.get(a), B = entries.get(b);
      const ok = await confirmBox(game.input, `${A.name}と${B.name}を配合しますか？\n→ ${color && !pv.unseen ? color.name : label}（ランク${pv.rank} ＋${pv.plus}）が生まれる\n※ ${A.name}と${B.name}は旅立っていく（装備は袋にもどる）${pv.itemName ? `\n※ ${pv.itemName}を使う（なくなる）` : ''}${color ? '\n※ 色の石を使う（なくなる）' : ''}`, '配合する', 'やめる', sfx);
      if (!ok) return null;
      // 第63回: 名前は 生まれて 姿を 見てから（さいしょは 種族の 名前。サーバーの world/breed.js）
      const res = await request(game, { kind: 'tavern', action: 'breed', a, b, child: pv.child, inherit, name: '', color: color?.kind || null });
      if (!res.ok) {
        toast(res.text || '配合できない');
        refresh(res);
        return res;
      }
      sfx('bond');
      refresh(res);
      if (res.born) await bornName(res);
      return res;
    };
    // 第63回: 「〜が生まれた！」の まど（姿・せつめい）→「名前をつける？」→ 名前を 書く
    const bornName = async (r) => {
      const b = r.born;
      const img = childImg(colorMon(b.species, b.color), false, { style: { height: '5em', width: 'auto', imageRendering: 'pixelated' } });
      const yes = await new Promise((resolve) => {
        const back = el('div', { class: 'modal-back', style: { zIndex: 20 } });
        const menu = new ListMenu(game.input, {
          items: [{ label: '名前をつける', value: true }, { label: `${b.name}のままでいい`, value: false }],
          sound: sfx,
          back: null,
          onSelect: (it) => finish(it.value),
          onCancel: () => finish(false),
        });
        const box = el('div', { class: 'win panel center-panel born-pop', style: { width: 'min(90vw, 520px)', zIndex: 21, background: 'var(--win-solid)' } },
          el('div', { style: { display: 'flex', justifyContent: 'center', margin: '0.2em 0 0.4em' } }, img),
          el('div', { style: { whiteSpace: 'pre-line', marginBottom: '0.3em' }, text: r.text || `${b.name}が生まれた！` }),
          el('div', { class: 'gold', style: { marginBottom: '0.3em' }, text: '名前をつける？' }),
          menu.root);
        const finish = (v) => {
          menu.blur();
          back.remove();
          box.remove();
          resolve(v);
        };
        document.getElementById('ui').append(back, box);
        menu.focus();
      });
      if (!yes) return;
      const nm = await askText(game.input, { title: `${b.name}の名前`, max: 8, initial: b.name });
      if (nm && nm !== b.name) await doReq({ action: 'rename', key: b.key, name: nm });
    };
    // 配合の 画面で えらんだ: 1ぴきめ → 2ひきめ（配合へ）。1ぴきめを もう一度 えらぶと はずす
    const breedPick = async (key) => {
      const x = entries.get(key);
      if (!x?.species) return;
      if (x.level < BREED_MIN_LEVEL) {
        sfx('buzz');
        toast(`レベル${BREED_MIN_LEVEL}になると配合できる`);
        return;
      }
      if (!parentA || parentA === key) {
        parentA = parentA === key ? null : key;
        refresh();
        // 1ぴきめを えらんだら、カーソルは いちばん 上の 相手へ（とくべつな 配合が できる 相手が 先）
        if (parentA) {
          const i = menu.items.findIndex((it) => !it.header && !it.disabled && it.value && it.value !== parentA && it.value !== SORT_KEY);
          if (i >= 0) {
            menu.idx = i;
            menu.render();
            show(menu.current?.value);
          }
        }
        return;
      }
      menu.blur();
      const r = await breedWith(parentA, key);
      if (r?.ok) parentA = null;
      refresh();
      menu.focus();
      // 配合して あける モード: 配合が すんだら、まっている 仲間の ところへ（第43回 C）
      if (r?.ok && room) endRoom(true);
    };
    // 配合して あける モードを おわる（ok … 配合した）。戦いの あとは 画面を とじる（サーバーが つづける）
    const endRoom = (ok) => {
      const done = room?.done;
      room = null;
      if (!done) return close();
      parentA = null;
      setView('human');
      done(ok);
    };
    // 酒場で 人を さそう 時: 配合して あける（配合したら true・やめたら false）
    const breedRoom = (name) => new Promise((resolve) => {
      room = { name, done: resolve };
      parentA = null;
      setView('breed');
      menu.focus();
    });
    // あずかり所へ 送る 魔物（酒場で 待っている 魔物が 先・レベルの 低い じゅん。world/farewell.js の storeList と 同じ）
    const pickStore = async () => {
      const busy = (x) => (x.inParty || x.inWagon ? 1 : 0);
      const list = info.roster.filter((x) => x.species).map((x, i) => ({ x, i })).sort((p, q) => busy(p.x) - busy(q.x) || p.x.level - q.x.level || p.i - q.i).map(({ x }) => x);
      const key = await ask('だれを預かり所へ送る？\n（預かり所の魔物は、後で酒場にもどせる）', [
        ...list.map((x) => ({ face: face(x), label: `${x.name}（${who(x)}${busy(x) ? '・いっしょ' : ''}）`, value: x.key })),
        { label: 'もどる', value: null },
      ]);
      return (key && entries.get(key)) || null;
    };
    // 仲間が いっぱいの 時: 配合して あける・あずかり所へ 送る・さよなら・やめる（world/farewell.js の befriendFullSteps と 同じ）
    //   もどりち: { farewell } / { store } / { bred: true } / null（やめる）
    const pickFull = async (e) => {
      for (;;) {
        const me = game.me || {};
        const opts = [];
        if (canBreedRoom(me)) opts.push({ label: '配合してあける', value: 'breed' });
        if (canStore(me)) opts.push({ label: '預かり所へ送る', value: 'store' });
        opts.push({ label: 'だれかとさよならする', value: 'bye' }, { label: 'やめる', value: null });
        const a = await ask(`仲間がいっぱい！（${info.roster.length}/${info.rosterMax}）\n${e.name}のために、どうする？`, opts);
        if (!a) return null;
        if (a === 'bye') {
          const x = await pickFarewell(e.name);
          if (x) return { farewell: x };
        } else if (a === 'store') {
          const x = await pickStore();
          if (x) return { store: x };
        } else if (a === 'breed') {
          const ok = await breedRoom(e.name);
          if (shut) return null;
          menu.blur();
          if (ok && info.roster.length < info.rosterMax) return { bred: true };
          if (ok) toast('預かり中の魔物どうしの配合では、仲間はあかない…');
        }
      }
    };
    const act = async (key) => {
      if (key === V_HUMAN) return setView('human');
      if (key === V_MON) return setView('monster');
      if (key === V_BREED) return setView('breed');
      if (key === SORT_KEY) {
        // ならびを かえる（仲間に なった順 → 種類順 → レベル順）。カーソルは この 行の まま
        sortMode = nextRosterSort(sortMode);
        setRosterSortPref(sortMode);
        refresh();
        return;
      }
      if (key === ARRANGE_KEY) {
        menu.blur();
        await arrange();
        menu.focus();
        return;
      }
      // 第70回: 作れる 魔物から 選ぶ
      if (key === FIND_KEY) {
        findAt = null;
        return openFinder();
      }
      if (key === FIND_LOW) {
        findLow = !findLow;
        return openFinder(null, FIND_LOW);
      }
      if (typeof key === 'string' && key.startsWith('kid:')) return openKid(key.slice(4));
      if (typeof key === 'string' && key.startsWith('pair:')) return pickPair(Number(key.slice(5)));
      if (view === 'breed') return breedPick(key);
      const e = entries.get(key);
      if (!e) return;
      menu.blur();
      // つれていく ところ: パーティー → 馬車 → どちらも いっぱいなら 入れかわり（ui/wagon.js）
      const place = tavernPlace(info, partyKeys().length);
      const full = place.full;
      if (e.sec === 'recruit') {
        // 仲間が いっぱい: だれかと さよならして 入れる？（world/farewell.js。第35回）
        let bye = null;
        let store = null;
        if (info.roster.length >= (info.rosterMax || info.roster.length + 1)) {
          // 配合して あける・あずかり所へ 送る・さよなら（第43回 C の pickFull）
          const how = await pickFull(e);
          if (!how) {
            if (!shut) menu.focus();
            return;
          }
          bye = how.farewell || null;
          store = how.store || null;
        }
        const gone = bye || store;
        const full2 = tavernPlace(info, partyKeys().length).full && !(gone && (gone.inParty || gone.inWagon));
        const farewell = bye?.key || null;
        const a = await ask(`${e.name}（${who(e)}）を仲間にする？`, [
          { label: full2 ? '仲間にして入れ替わる' : `仲間にして連れていく${place.note}`, value: 'join' },
          { label: '仲間にして酒場で待ってもらう', value: 'wait' },
          { label: 'やめる', value: null },
        ]);
        if (a === 'join') {
          let swap = null;
          if (full2) swap = await pickSwap(e.name);
          if (!full2 || swap) await doReq({ action: 'recruit', key, swap, farewell, store: store?.key || null });
        } else if (a === 'wait') await doReq({ action: 'recruit', key, join: false, farewell, store: store?.key || null });
      } else if (e.inWagon) {
        const opts = [...tavernWagonOpts(info, e)];
        if (e.sec === 'roster') opts.push({ label: '名前を変える', value: 'rename' });
        if (e.sec === 'roster') opts.push({ label: '別れる', value: 'release' });
        opts.push({ label: 'やめる', value: null });
        const a = await ask(`${e.name}をどうする？`, opts);
        if (a === 'rename') await rename(e);
        else if (a === 'release') {
          const ok = await confirmBox(game.input, byeText(e), '別れる', 'やめる', sfx);
          if (ok) await doReq({ action: 'release', key });
        } else if (a) await tavernWagonAct(wagonCtx(), e, a);
      } else if (e.inParty) {
        const opts = [...tavernWagonOpts(info, e), { label: '酒場で待っていてもらう', value: 'wait' }];
        if (e.sec === 'roster') opts.push({ label: '名前を変える', value: 'rename' });
        opts.push({ label: 'やめる', value: null });
        const a = await ask(`${e.name}をどうする？`, opts);
        if (a === 'wait') await doReq({ action: 'wait', key });
        else if (a === 'rename') await rename(e);
        else if (a) await tavernWagonAct(wagonCtx(), e, a);
      } else {
        const opts = [{ label: `連れていく${place.note}`, value: 'join' }, ...tavernWagonOpts(info, e)];
        if (e.sec === 'roster') opts.push({ label: '名前を変える', value: 'rename' });
        if (e.sec === 'roster') opts.push({ label: '別れる', value: 'release' });
        opts.push({ label: 'やめる', value: null });
        const a = await ask(`${e.name}をどうする？`, opts);
        if (a === 'join') {
          let swap = null;
          if (full) swap = await pickSwap(e.name);
          if (!full || swap) await doReq({ action: 'join', key, swap });
        } else if (a === 'rename') await rename(e);
        else if (a === 'release') {
          const ok = await confirmBox(game.input, byeText(e), '別れる', 'やめる', sfx);
          if (ok) await doReq({ action: 'release', key });
        } else if (a) await tavernWagonAct(wagonCtx(), e, a);
      }
      menu.focus();
    };
    const wagonCtx = () => ({ info, entries, ask, doReq, face, who });
    const rename = async (e) => {
      const nm = await askText(game.input, { title: `${e.name}の新しい名前`, max: 8, initial: e.name });
      if (nm) await doReq({ action: 'rename', key: e.key, name: nm });
    };
    const close = () => {
      menu.blur();
      s.root.remove();
      // 酒場で 人を さそう とちゅうで とじた（第43回 C の breedRoom）
      shut = true;
      room?.done?.(false);
      room = null;
      resolve();
    };
    s.onClose = close;
    side.append(menu.root);
    // 戦いの あとの 配合して あける モードは 配合の 画面から（第43回 C）
    if (room) setView('breed');
    s.right.textContent = partyText();
    show(menu.current?.value);
    menu.focus();
  });
}

// ちいさな えらぶ まど（Promise で えらんだ value。やめたら null）
// top: タイトルの 下に 出す まど（えらぶ 前の みほん など）、onMove: カーソルを うごかした とき
export function choose(game, title, items, { top = null, onMove = null } = {}) {
  return new Promise((resolve) => {
    const back = el('div', { class: 'modal-back', style: { zIndex: 6 }, onclick: () => { game.audio.sfx('cancel'); done(null); } });
    const box = el('div', { class: 'win panel center-panel choose-pop', style: { width: 'min(90vw, 440px)', zIndex: 7 } }, el('div', { class: 'small gold', style: { whiteSpace: 'pre-line' }, text: title }), top);
    const hasCancel = items.some((i) => i.value === null);
    const m = new ListMenu(game.input, {
      items,
      sound: (x) => game.audio.sfx(x),
      back: hasCancel ? null : 'やめる',
      onMove: onMove ? (it) => onMove(it) : undefined,
      onSelect: (it) => done(it.value),
      onCancel: () => done(null),
    });
    box.append(m.root);
    document.getElementById('ui').append(back, box);
    m.focus();
    const done = (v) => {
      m.blur();
      back.remove();
      box.remove();
      resolve(v);
    };
  });
}

// ───────────── でんごんばん ─────────────
function boardUI(game, data) {
  return new Promise((resolve) => {
    const s = shell('掲示板');
    s.game = game;
    const main = el('div', { class: 'win main scroll', style: { gridColumn: '1 / -1' } });
    s.body.append(main);
    let posts = data.posts || [];
    const render = () => {
      main.innerHTML = '';
      if (!posts.length) main.append(el('div', { class: 'muted', text: 'まだ何も書かれていない。' }));
      for (const p of posts.slice(0, 20)) {
        main.append(el('div', { class: 'combo-row' }, el('span', { class: 'gold', text: p.from }), el('span', { class: 'muted small', text: `　${ago(p.time)}` }), el('div', { text: p.text })));
      }
    };
    render();
    const menu = new ListMenu(game.input, {
      items: [{ label: '書き込む', value: 'post' }, { label: '閉じる', value: 'close' }],
      cols: 2,
      sound: (x) => game.audio.sfx(x),
      onSelect: async (it) => {
        if (it.value === 'close') return close();
        menu.blur();
        const text = await askText(game.input, { title: '掲示板に書く', placeholder: '今日は洞窟まで行ったよ！', max: 120 });
        if (text) {
          const r = await request(game, { kind: 'board', action: 'post', text });
          toast(r.text || '');
          if (r.posts) posts = r.posts;
          render();
        }
        menu.focus();
      },
      back: null,
      onCancel: () => close(),
    });
    main.before(menu.root);
    const close = () => {
      menu.blur();
      s.root.remove();
      resolve();
    };
    s.onClose = close;
    menu.focus();
  });
}

export function ago(t) {
  const d = (Date.now() - t) / 1000;
  if (d < 60) return 'たった今';
  if (d < 3600) return `${Math.floor(d / 60)}分前`;
  if (d < 86400) return `${Math.floor(d / 3600)}時間前`;
  return `${Math.floor(d / 86400)}日前`;
}

// ───────────── ほしのかけら ─────────────
function starUI(game, data) {
  return new Promise((resolve) => {
    const s = shell('星のかけらこうかん');
    s.game = game;
    const main = el('div', { class: 'win main scroll', style: { gridColumn: '1 / -1' } });
    const detail = el('div', { class: 'detail' });
    s.body.append(main);
    const upd = () => { s.right.textContent = `星のかけら ${itemCount(game.me, 'star_shard')}個`; };
    upd();
    // 第50回 D3: なかまの 絵・NEW・装備の くらべ・こうかんの えんしゅつ（ui/prizes.js）。お話が 進むと ふえる
    const rows = () => starTradeRows(game, data);
    const show = (it) => {
      detail.innerHTML = '';
      if (!it || it.header) return;
      detail.append(el('div', { text: itemDetail(it.value) }));
      // 装備の くらべ・魔物の 絵・乗り物の せつめい（名前と せつめいは 上と おなじなので はぶく）
      const box = prizeInfo(game, it.value);
      box.querySelector('.hd')?.remove();
      box.querySelector('.detail')?.remove();
      detail.append(box);
    };
    const menu = new ListMenu(game.input, {
      items: rows(),
      list: true, // 第96回: 一覧の まど（タップ 1回め … カーソル・同じ 行を もう1回 … 決定。dom.js）
      sound: (x) => game.audio.sfx(x),
      onMove: (it) => show(it),
      onSelect: async (it) => {
        const t = it.trade;
        if (!t) return;
        menu.blur();
        if (await confirmBox(game.input, `星のかけら${t.shards}個で${ITEMS[t.item].name}とこうかんする？`, 'はい', 'いいえ', (x) => game.audio.sfx(x))) {
          const r = await request(game, { kind: 'starTrade', item: t.item });
          if (r.ok) prizeFx(game, t.item, { big: t.shards >= 30 });
          else game.audio.sfx('buzz');
          toast(`${r.text || ''}${r.ok ? useHint(t.item) : ''}`);
          setTimeout(() => {
            upd();
            menu.setItems(rows(), true);
          }, 100);
        }
        menu.focus();
      },
      back: null,
      onCancel: () => close(),
    });
    const close = () => {
      menu.blur();
      s.root.remove();
      resolve();
    };
    s.onClose = close;
    main.append(menu.root, detail);
    if (data.more) main.append(el('div', { class: 'detail muted', text: '（旅が進むと、こうかんできる品が増えるよ）' }));
    menu.focus();
  });
}
