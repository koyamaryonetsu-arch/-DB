// お店・やどや・きょうかい・転職・酒場・でんごんばん・メニュー操作
import { leftOf, useUp } from './fd-practice.js'; // 家族ダンジョンの 練習
import { clearWake } from './wake.js';
import { clearTrapPoison } from '../trap-poison.js';
import { markNewsRead } from '../data/news.js';
// 第50回 N4: 困っている人を 知らせた・見た 印
import { markAsks } from '../data/subquest-hints.js';
import { setStamps } from '../data/stamps.js';
import { SHOPS, revivePrice, CURE_PRICE, shopItems, shopHello } from '../data/shops.js';
import { normDifficulty } from '../data/difficulty.js';
import { ITEMS, sellPrice, SLOTS, SLOT_NAMES } from '../data/items.js';
import { renameGot } from '../got-order.js';
import { JOBS, ALL_JOBS, jobReqText, BODY_NAMES } from '../data/jobs.js';
import { ABILITIES } from '../data/abilities.js';
import { abilityFor, abilityLabel, isMasc } from '../ability-label.js';
import { jobLabel } from '../job-label.js';
import { addItem, returnItem, removeItem, itemCount, canEquipChar, changeJob, computeStats, learnedAbilities, mpCost, jobPower, fullHeal } from '../stats.js';
// 第50回 D4: 上の 職業の 技ほど 回復が 多い（フィールドでも おなじ。skill-tier.js）
import { skillMods } from '../skill-tier.js';
// 第87回 A班: 回復の 魔力の 伸び（戦いの 中の 味方と おなじ。頭打ちの あとも 3分の 1 で のびる。pow-scale.js）
import { powScaleOf } from '../pow-scale.js';
import { TACTICS, isTactic } from '../ai.js';
import { offList, setOffList, toggleOffList } from '../cmd-off.js';
import { FAV_MAX, favApply, favCount, favFullText } from '../favorites.js';
import { setMenuView } from '../menu-view.js';
import { tavernInfo, recruitNpc, companionJoin, companionWait, companionRelease, companionRename, companionOf, ensureCompanions, partyOf, setPartyOrder } from './party.js';
import { salonInfo, salonAction } from './salon.js';
import { breedMonsters, breedPreview, breedFinderLater, stopBreedFinder } from './breed.js';
import { farewellText } from './farewell.js';
// 第43回 C: 魔物あずかり所（world/storage.js）
import { storageInfo, storageAction, depositMonster, storeText } from './storage.js';
import { MONSTERS } from '../data/monsters.js';
import { BATTLE_SPEEDS, TEXT_SPEEDS, normBattleSettings, spellSealed, waitOn } from '../battle.js';
import { PLACES } from '../maps/overworld.js';
import { POS, SEA_PLACES, MAPS } from '../maps/index.js';
import { VILLAGES } from '../data/rura-places.js';
import { noRuraText, noNameText } from '../data/warp-kinds.js';
import { castRura, warpParty, placeName, useTimeBell, warpPlaces, warpOwner, PAST_WARP_TEXT, PRAY_PLACE, isPastMap, pastLanding } from './travel.js';
import { PAST_PLACES } from '../data/past-places.js';
// 第6章: 時の砂時計（world/time-glass-use.js）
import { useTimeGlass } from './time-glass-use.js';
// 第6章 Step 3・4: ミナモの 星読み（world/star-sight.js）
import { useStarSight } from './star-sight.js';
// 第6章 Step 5: 星読みの しおり（world/tokei-use.js）
import { useBookmark } from './tokei-use.js';
import { bankInfo, bankAction } from './bank.js';
import { forgeInfo, forgeAction } from './forge.js';
import { alchemyAction } from './alchemy.js';
import { FIELD27_EFFECTS, castField27, useAuraItem } from './field27.js';
import { wagonChurch, wagonRefChar, wagonTavernAction, wagonMenuAction, wagonHere, wagonHealEntries, ownWagonEntries } from './wagon.js';
import { holdOf } from './hold.js';
import { casinoOpen, casinoAction } from './casino.js';
import { useEscapeItem, noEscapeText } from './escape.js';
import { usePowder } from './powder.js';
import { bestEquipPlan, bestTeamOrder } from '../equip-plan.js';
// 第88回 G2班: 形を かえる 武器（鋼金暗器）
import { shiftShape } from '../gear-r88.js';
import { setLookEquip } from '../look-equip.js';
import { jobDoneText } from '../data/job-talk.js';
import { vehicleShopInfo, vehicleShopAction, vehicleMenuAction } from './vehicles.js';
// 第44回（ポケモン P1）: 進化の 石（world/evolve.js）
import { useEvoStone } from './evolve.js';
// 第50回 N6: 家族に 道具を あげる（world/gift.js）
import { giftTargets, giveItem } from './gift.js';
// 第50回 N3: 大事な物の すぐ使う ボタン
import { quickItemOf, quickUseOf, setQuickItem, setQuickPad } from '../data/quick-item.js';
// 第50回 D3: 景品（星のかけらの こうかん・乗り物券・よびぶえ・修行の書・経験の書。world/prizes-r50.js）
import { starTradeInfo, starTradeAction, usePrizeItem, PRIZE_USE } from './prizes-r50.js';
// 第51回 B: 家族のけいじ板（はじめて なった 職業を のせる）
import { boardJobChange } from './family-board.js';
// 第51回 F: 幻の職業（なる 条件の 文・はじめて なった 時の 掲示板）
import { PHANTOM_JOBS } from '../data/phantom.js';
import { phantomGot, phantomPeople } from './phantom.js';
// 第67回 B: モンスター闘技場（world/monarena.js）
import { monArenaAction } from './monarena.js';
// 第67回 C: その場の 対戦（world/monarena-live.js）
import { monLiveAction } from './monarena-live.js';
// 第88回 G4班: 作品の ガチャガチャ（world/gacha-r88.js）
import { gachaAction } from './gacha-r88.js';
// 第93回 A班: ふたごの道で スピカを よぶ（world/c9d-steps.js）
import { c9dCallMenu } from './c9d-steps.js';
// 第94回 A班: 溶岩から にげて いる 間は ルーラも 使えない（world/c10a-steps.js）
import { runningHere10a } from './c10a-steps.js';
// より道 2.0: クエストの 画面の「やめる」（world/quests-v2.js）
import { qvMenu } from './quests-v2.js';

export function openService(world, s, kind, arg) {
  switch (kind) {
    case 'shop': {
      const shop = SHOPS[arg];
      if (!shop) return null;
      s.openShop = arg;
      const has = world.hasFlagFn(s);
      return { shop: arg, name: shop.name, items: shopItems(shop, has), keeper: shop.keeper, hello: shopHello(shop, has), kind: shop.kind, prices: shop.prices };
    }
    case 'jobChange': return { jobs: ALL_JOBS };
    // 第43回 C: 魔物あずかり所（world/storage.js）
    case 'storage':
      s.openStorage = true;
      return storageInfo(world, s);
    case 'tavern': return tavernInfo(world, s);
    case 'salon': return salonInfo(world, s);
    // 乗り物屋（第37回。world/vehicles.js）
    case 'vehicles': return vehicleShopInfo(world, s);
    case 'board': return { posts: world.data.board || [] };
    case 'starTrade': return starTradeInfo(world, s);
    case 'church': return churchInfo(world, s);
    case 'bank': return bankInfo(world, s, arg);
    case 'forge': return forgeInfo(world, s, arg);
    // カジノ・メダル王（casino.js）
    case 'casino': case 'medalKing': return casinoOpen(world, s, kind, arg);
    default: return null;
  }
}

function churchInfo(world, s) {
  const p = partyOf(world, s);
  const dead = [];
  const poisoned = [];
  for (const sid of p?.members || []) {
    const m = world.sessions.get(sid);
    if (!m) continue;
    if (m.char.hp <= 0) dead.push({ ref: 'sid:' + sid, name: m.char.name, price: revivePrice(m.char.level) });
    else if (m.char.status?.poison) poisoned.push({ ref: 'sid:' + sid, name: m.char.name, price: CURE_PRICE });
  }
  for (const sup of p?.supports || []) {
    if (sup.char.hp <= 0) dead.push({ ref: 'sup:' + sup.key, name: sup.char.name, price: revivePrice(sup.char.level) });
    else if (sup.char.status?.poison) poisoned.push({ ref: 'sup:' + sup.key, name: sup.char.name, price: CURE_PRICE });
  }
  for (const g of p?.guests || []) {
    if (g.char.hp <= 0) dead.push({ ref: 'guest:' + g.id, name: g.char.name, price: revivePrice(g.char.level) });
    else if (g.char.status?.poison) poisoned.push({ ref: 'guest:' + g.id, name: g.char.name, price: CURE_PRICE });
  }
  // 馬車の 仲間も（world/wagon.js）
  wagonChurch(world, s, dead, poisoned, revivePrice, CURE_PRICE);
  return { dead, poisoned };
}

function refChar(world, s, ref) {
  if (!ref || ref === 'self') return s.char;
  // 家族ダンジョンの 練習（終わると HP・道具が もどる）: いっしょに 練習して いる 人どうし だけ
  const q = ref.startsWith('sid:') && world.sessions.get(ref.slice(4));
  if (s.prac ? !q?.prac : q?.prac) return null;
  if (ref.startsWith('sid:')) {
    const p = partyOf(world, s);
    const sid = ref.slice(4);
    if (!p?.members.includes(sid)) return null;
    return world.sessions.get(sid)?.char || null;
  }
  if (ref.startsWith('sup:')) {
    const p = partyOf(world, s);
    return p?.supports.find((x) => x.key === ref.slice(4))?.char || null;
  }
  if (ref.startsWith('guest:')) {
    const p = partyOf(world, s);
    return p?.guests.find((x) => x.id === ref.slice(6))?.char || null;
  }
  if (ref.startsWith('wagon:')) return wagonRefChar(world, s, ref);
  return null;
}

// じぶん か じぶんの なかま（そうび・転職・じゅもん など）。家族の サポートは えらべない
function ownChar(s, who) {
  if (!who || who === 'self') return s.char;
  const e = companionOf(ensureCompanions(s.char), who);
  return e ? e.char : null;
}

// 第69回: お気に入りの ならびを まとめて かえる（op: 'order'）。ids が 今の お気に入りと おなじ 技の くみ（FAV_MAX こまで・かさならない）の ときだけ
//   あたらしい 配列を かえす（だめな ときは null）。第120回 R10: 呪文・技 それぞれ FAV_MAX こ まで・おまかせに もどす 時も これ
export function favoriteOrder(cur, ids) {
  const now = Array.isArray(cur) ? cur.filter((x) => ABILITIES[x]) : [];
  if (!Array.isArray(ids) || ids.length !== now.length) return null;
  if (ids.some((x) => typeof x !== 'string') || new Set(ids).size !== ids.length) return null;
  // 第120回 R10: 呪文・技 それぞれ FAV_MAX こ まで
  if (favCount(ids, 'spell') > FAV_MAX || favCount(ids, 'skill') > FAV_MAX) return null;
  const set = new Set(now);
  if (!ids.every((x) => set.has(x))) return null;
  return ids.slice();
}

// お気に入りを 戦いの 中の 人にも（つぎの 知らせで 前に もどらない）
function syncFavs(world, who) {
  for (const ctx of world.battles?.values?.() || []) {
    for (const b of ctx.battle?.combatants || []) {
      if (b.side === 'ally' && (ctx.actorMap?.[b.id]?.char === who || (who.id && b.charId === who.id))) b.favs = who.favorites.slice();
    }
  }
}

// お店などの そうさ
export function serviceAction(world, s, msg) {
  if (s.prac && msg.kind !== 'phantomBook') return world.send(s, { t: 'svcRes', ok: false, text: '練習中はできない。\n（広間へ出るとできる）' }); // 家族ダンジョンの 練習: 店・交換・預かり所・教会 など、売り買いの 道は 全部
  const c = s.char;
  // へんじより さきに 新しい じょうたいを おくる（がめんの ゴールドや 装備が すぐ かわるように）
  const reply = (ok, text, extra = {}) => {
    world.sendSelf(s);
    world.send(s, { t: 'svcRes', ok, text, ...extra });
    world.markDirty();
  };
  if (msg.action !== 'breedFinder') stopBreedFinder(s); // 第135回 F4班: 調べて いる 途中で 店を 出た など（おくれた 返事が ほかの 店の 返事に まざらない）
  switch (msg.kind) {
    case 'casino': case 'medal': return casinoAction(world, s, msg);
    // 第66回: 幻の書（パーティーの みんなの ぶん。world/phantom.js の phantomPeople）。見るだけ なので 記録は かえない
    case 'phantomBook': return world.send(s, { t: 'svcRes', ok: true, text: '', people: phantomPeople(world, s) });
    case 'storage': return storageAction(world, s, msg, reply);
    // 第67回 B: モンスター闘技場（world/monarena.js）
    case 'monarena': return monArenaAction(world, s, msg, reply);
    case 'monlive': return monLiveAction(world, s, msg);
    // 第88回 G4班: 作品の ガチャガチャ（world/gacha-r88.js）
    case 'gacha': return gachaAction(world, s, msg, reply);
    case 'shop': {
      const shop = SHOPS[s.openShop];
      if (msg.action === 'buy') {
        const it = ITEMS[msg.id];
        const equipable = SLOTS.includes(it?.type);
        const qty = equipable ? 1 : Math.max(1, Math.min(99, Math.floor(msg.qty || 1)));
        // prices … その 店だけの ねだん（ひみつのダンジョンの お店の レア装備。data/secret-shop.js）
        const price = shop?.prices?.[msg.id] ?? it?.price;
        if (!shop || !shopItems(shop, world.hasFlagFn(s)).includes(msg.id) || !it || !(price > 0)) return reply(false, 'その品物はありません');
        const cost = price * qty;
        if (c.gold < cost) return reply(false, 'おや？ゴールドが足りないようですね。');
        // だれが 装備する？（じぶん か じぶんの なかま。むかしの 'equip: true' は じぶん）
        const whoKey = msg.who || (msg.equip ? 'self' : null);
        const who = whoKey && equipable ? ownChar(s, whoKey) : null;
        if (whoKey && equipable && (!who || !canEquipChar(who, msg.id))) return reply(false, 'その人は装備できないようですね。');
        c.gold -= cost;
        addItem(c, msg.id, qty);
        const lines = [`${it.name}${qty > 1 ? `を${qty}個` : 'を'}買った！`];
        if (who) {
          const old = who.equip[it.type];
          equipItem(who, msg.id, c);
          lines.push(`${who.name}は${it.name}を装備した！`);
          if (old && msg.sellOld && sellPrice(old) > 0 && removeItem(c, old, 1)) {
            c.gold += sellPrice(old);
            lines.push(`今まで装備していた${ITEMS[old].name}を${sellPrice(old)}ゴールドで売った。`);
          } else if (old) {
            lines.push(`${ITEMS[old].name}は、袋に入れた。`);
          }
          if (who !== c) world.sendParty(partyOf(world, s));
        } else {
          lines.push(`${it.name}は、袋に入れた。`);
        }
        return reply(true, lines.join('\n'), { equipped: !!who });
      }
      if (msg.action === 'sell') {
        const it = ITEMS[msg.id];
        const qty = Math.max(1, Math.min(99, Math.floor(msg.qty || 1)));
        if (!it || it.type === 'key' || sellPrice(msg.id) <= 0) return reply(false, 'それは引き取れません。');
        if (itemCount(c, msg.id) < qty) return reply(false, '持っていないようですね。');
        const price = sellPrice(msg.id);
        removeItem(c, msg.id, qty);
        c.gold += price * qty;
        return reply(true, `${it.name}を${price * qty}ゴールドで売った！`);
      }
      return reply(false, '');
    }
    case 'jobChange': {
      if (!JOBS[msg.job]) return reply(false, '');
      const who = ownChar(s, msg.who);
      if (!who || who.species) return reply(false, 'モンスターは転職できない');
      if (who.job === msg.job) return reply(false, '今の職業と同じです');
      const first = !who.jobs?.[msg.job];
      const firstTime = !who.jobs?.[msg.job];
      const r = changeJob(who, msg.job);
      // 体で なれない 職業（フルーツジッパーは 女性、アラシは 男性だけ）
      // 職業の 名前は なる 人 むけ（男の子の 美少女戦士は「仮面のしんし」。job-label.js）
      const jn = (j) => jobLabel(j, who);
      if (r.body !== undefined) return reply(false, `${jn(msg.job)}には、${BODY_NAMES[r.body]}しかなれない…`);
      if (r.locked) {
        // 幻の職業は やりこみの 条件も（data/phantom.js）
        const more = PHANTOM_JOBS[msg.job] ? `\n${PHANTOM_JOBS[msg.job].conds.map((x) => `・${x.text}`).join('\n')}` : '';
        return reply(false, `まだ${jn(msg.job)}に離れない…\n（${jobReqText(msg.job, jn)}が必要）${more}`);
      }
      if (!r.ok) return reply(false, '');
      // 第51回 F: はじめて 幻の職業に なった（自分の キャラ。家族の 掲示板へ）
      if (firstTime && who === c && JOBS[msg.job].tier === 4) phantomGot(world, who, msg.job);
      // なかまが はずした そうびは ふくろへ
      if (who !== c) {
        for (const e of who.items || []) returnItem(c, e.id, e.n);
        who.items = [];
      }
      const removed = r.removed.map((id) => ITEMS[id]?.name).filter(Boolean);
      world.sendParty(partyOf(world, s));
      boardJobChange(world, who, msg.job, first);
      return reply(true, jobDoneText(who.name, jn(msg.job), removed, msg.job, isMasc(who)), { jobChanged: true, who: msg.who || 'self' });
    }
    case 'tavern': {
      let r;
      let text = '';
      switch (msg.action) {
        case 'recruit': {
          // 酒場が いっぱい: farewell の 仲間と さよならしてから（world/farewell.js。第35回）
          let bye = '';
          if (msg.farewell) {
            if (!tavernInfo(world, s).recruits.some((x) => x.key === msg.key)) return reply(false, '見つかりません');
            const f = companionRelease(world, s, String(msg.farewell));
            if (!f.ok) return reply(false, f.reason, { tavern: tavernInfo(world, s) });
            bye = `${farewellText(f)}\n`;
          }
          // 酒場が いっぱい: store の 魔物を あずかり所へ 送ってから（world/storage.js。第43回 C）
          if (msg.store && !msg.farewell) {
            if (!tavernInfo(world, s).recruits.some((x) => x.key === msg.key)) return reply(false, '見つかりません');
            const f = depositMonster(world, s, String(msg.store));
            if (!f.ok) return reply(false, f.reason, { tavern: tavernInfo(world, s) });
            bye = `${storeText(f)}\n`;
          }
          // パーティー → 馬車 → 入れかわり（party.js の placeMember）
          r = recruitNpc(world, s, String(msg.key || ''), { swap: msg.swap ? String(msg.swap) : null, join: msg.join !== false });
          if (r.ok) text = bye + (r.joined ? `${r.name}が仲間に加わった！${r.where === 'wagon' ? `\n${r.name}は馬車に乗り込んだ。` : ''}${r.benchedName ? `\n${r.benchedName}は酒場で待っている。` : ''}${stowText(r.stowed)}` : `${r.name}が仲間になった！\n（今は酒場で待っている）`);
          break;
        }
        case 'join':
          r = companionJoin(world, s, String(msg.key || ''), msg.swap ? String(msg.swap) : null);
          if (r.ok) text = `${r.where === 'wagon' ? `${r.name}が仲間に加わって、馬車に乗り込んだ！` : `${r.name}がパーティーに加わった！`}${r.benchedName ? `\n${r.benchedName}は酒場で待っている。` : ''}${stowText(r.stowed)}`;
          break;
        case 'wait':
          r = companionWait(world, s, String(msg.key || ''));
          if (r.ok) text = `${r.name}は酒場で待っている。${stowText(r.stowed)}`;
          break;
        case 'release':
          r = companionRelease(world, s, String(msg.key || ''));
          if (r.ok) text = farewellText(r);
          break;
        case 'rename':
          r = companionRename(world, s, String(msg.key || ''), msg.name);
          if (r.ok) text = `${r.old}の名前を${r.name}に変えた！`;
          break;
        case 'breedPreview': {
          // みるだけ（なにも かわらない）
          const pv = breedPreview(ensureCompanions(s.char), String(msg.a || ''), String(msg.b || ''), msg.child ? String(msg.child) : null);
          world.send(s, { t: 'svcRes', ok: pv.ok, text: pv.ok ? '' : pv.reason, preview: pv.ok ? pv : null });
          return;
        }
        case 'breedFinder': {
          // 第70回: 作れる 魔物から 選ぶ（みるだけ。world/breed.js の breedFinder）
          //   第135回 F4班: 数が 多い 時は 少しずつ 計算して、できたら 返事
          breedFinderLater(world, s, { child: msg.child ? String(msg.child) : null, low: !!msg.low, room: !!msg.room },
            (f) => world.send(s, { t: 'svcRes', ok: f.ok, text: f.ok ? '' : f.reason, finder: f }));
          return;
        }
        case 'breed':
          r = breedMonsters(world, s, { a: String(msg.a || ''), b: String(msg.b || ''), child: msg.child ? String(msg.child) : null, inherit: msg.inherit ?? null, name: msg.name, color: msg.color ? String(msg.color) : null });
          // 第53回 D: 色の石を 使うと 色ちがいの 子（colorName）
          if (r.ok) text = `${r.itemName ? `${r.itemName}が光に包まれた…！\n` : ''}${r.color ? '色の石がにじ色に光った…！\n' : ''}${r.name}（${r.colorName || MONSTERS[r.species].name}＋${r.plus}・ランク${r.rank}）が生まれた！${r.newEntry ? `\n${MONSTERS[r.species].name}が図鑑にのった！` : ''}${r.joined ? '' : `\n${r.name}は酒場で待っている。`}`;
          break;
        default:
          // 馬車の 乗りかえ（world/wagon.js）
          r = wagonTavernAction(world, s, msg);
          if (!r) return;
          text = r.text;
      }
      // あずかり中の 親から 生まれた 子は あずかり所に いる（world/breed.js。第43回 C）
      if (msg.action === 'breed' && r.ok && r.stored) text = `${text.replace(`\n${r.name}は酒場で待っている。`, '')}\n${r.name}は預かり所にいる。`;
      if (!r.ok) return reply(false, r.reason || 'できません', { full: !!r.full, tavern: tavernInfo(world, s) });
      // 第63回: 配合で 生まれた 子（クライアントが 姿を 見せてから「名前をつける？」と たずねる）
      const born = msg.action === 'breed' ? { key: r.key, name: r.name, species: r.species, color: r.color || null } : undefined;
      return reply(true, text, { tavern: tavernInfo(world, s), ...(born ? { born } : {}) });
    }
    case 'board': {
      if (msg.action === 'post') {
        const text = String(msg.text || '').replace(/[<>]/g, '').slice(0, 120).trim();
        if (!text) return reply(false, 'メッセージを入れてね');
        world.data.board = world.data.board || [];
        world.data.board.unshift({ from: c.name, text, time: Date.now() });
        world.data.board = world.data.board.slice(0, 40);
        world.broadcast({ t: 'board', posts: world.data.board });
        return reply(true, '掲示板に書き込んだ！', { posts: world.data.board });
      }
      return;
    }
    case 'salon': return salonAction(world, s, msg, reply);
    case 'vehicles': return vehicleShopAction(world, s, msg, reply);
    // 馬車の 総入れかえ（メニューから。へんじを まてるように お店と おなじ 形で。world/wagon.js）
    case 'wagon': {
      if (s.busy) return reply(false, '今はできません');
      const r = wagonMenuAction(world, s, msg);
      return reply(r.ok, r.ok ? r.text : r.reason, { same: !!r.same });
    }
    // 第50回 D3: お話が 進むと ふえる（world/prizes-r50.js）
    case 'starTrade': return starTradeAction(world, s, msg, reply);
    case 'church': {
      if (msg.action === 'record') {
        // さそわれて 手伝っている ときは、自分の いのりの場所は そのまま（自分の 冒険は かわらない）
        const host = world.hostOf?.(s);
        if (host) reply(true, `神のご加護がありますように。\n今は${host.char.name}の冒険を手伝っているので、\n祈りの場所は${host.char.name}と同じです。`);
        else {
          // lv … マップの レイアウトの 版（world.js の posOf・layoutFix。ひろげた ダンジョンの 前の 版の いのりの場所を 見分ける）
          c.spawn = { map: s.map, x: s.x, y: s.y, ...(MAPS[s.map]?.layoutVer ? { lv: MAPS[s.map].layoutVer } : {}) };
          clearWake(c); // 第135回 F4班: お祈りした 所が 先（world/wake.js）
          reply(true, '神のご加護がありますように。\nここを祈りの場所として記録しました。');
        }
        world.saveNow({ urgent: true });
        return;
      }
      const target = refChar(world, s, msg.ref);
      if (!target) return reply(false, '');
      if (msg.action === 'revive') {
        if (target.hp > 0) return reply(false, 'その人は生きています');
        const price = revivePrice(target.level);
        if (c.gold < price) return reply(false, 'ゴールドが足りないようですね');
        c.gold -= price;
        target.hp = computeStats(target).maxHp;
        const info = churchInfo(world, s);
        world.sendParty(partyOf(world, s));
        for (const sid of partyOf(world, s)?.members || []) world.sendSelf(world.sessions.get(sid));
        return reply(true, `おお神よ…${target.name}を生き返らせたまえ！\n${target.name}は生き返った！`, { church: info });
      }
      if (msg.action === 'cure') {
        if (!target.status?.poison) return reply(false, '毒にはかかっていません');
        if (c.gold < CURE_PRICE) return reply(false, 'ゴールドが足りないようですね');
        c.gold -= CURE_PRICE;
        target.status = {};
        world.sendParty(partyOf(world, s));
        return reply(true, `${target.name}の毒が消えた！`, { church: churchInfo(world, s) });
      }
      return;
    }
    // 預かり所（bank.js）・ふしぎなかじ屋（forge.js）
    case 'bank': return bankAction(world, s, msg, reply);
    case 'forge': return forgeAction(world, s, msg, reply, { equipItem, ownChar });
    // れん金がま（第117回 G1班: もう 使えない。world/alchemy.js）
    case 'alchemy': return alchemyAction(world, s, msg, reply, { ownChar: (who) => ownChar(s, who) });
    default:
  }
}

// bag: どうぐを だしいれ する ふくろ（なかまの そうびは じぶんの ふくろから）
export function equipItem(c, id, bag = c) {
  const it = ITEMS[id];
  if (!it) return false;
  const slot = it.type;
  if (!SLOTS.includes(slot)) return false;
  if (!canEquipChar(c, id)) return false;
  if (itemCount(bag, id) < 1) return false;
  const old = c.equip[slot];
  removeItem(bag, id, 1);
  if (old) returnItem(bag, old, 1);
  c.equip[slot] = id;
  const st = computeStats(c);
  c.hp = Math.min(c.hp, st.maxHp);
  c.mp = Math.min(c.mp, st.maxMp);
  return true;
}

// メニュー（フィールドで つかう どうぐ・じゅもん・そうび）
// 酒場で まつ なかまの 装備を ふくろに しまった ことを 知らせる
function stowText(list) {
  return list?.length ? `\n（装備していた${list.slice(0, 3).join('・')}${list.length > 3 ? 'など' : ''}は袋にしまった）` : '';
}

export function menuAction(world, s, msg) {
  const c = s.char;
  // 新しい ようす（自分・パーティー）を 先に おくってから 返事（menuRes）。
  // メニューは 返事が とどいた ときに、新しい HP・MP・道具の 数で 画面を 作りなおす（client/ui/menu.js の 道具を 続けて 使う）
  const reply = (ok, text) => {
    world.sendSelf(s);
    const p = partyOf(world, s);
    if (p) world.sendParty(p);
    world.send(s, { t: 'menuRes', ok, text });
    world.markDirty();
  };
  // お気に入りは 戦いの 中でも 変えられる
  if (s.busy && msg.action !== 'favorite') return reply(false, '今はできません');
  switch (msg.action) {
    case 'equip': {
      const who = ownChar(s, msg.who);
      if (!who) return reply(false, '');
      if (!equipItem(who, msg.id, c)) return reply(false, who.species ? `${who.name}には装備できない` : 'その職業では装備できない');
      return reply(true, `${who === c ? '' : who.name + 'は'}${ITEMS[msg.id].name}を装備した！`);
    }
    case 'unequip': {
      const who = ownChar(s, msg.who);
      if (!who || !SLOTS.includes(msg.slot)) return reply(false, '');
      const id = who.equip[msg.slot];
      if (!id) return reply(false, '');
      who.equip[msg.slot] = null;
      returnItem(c, id, 1);
      const st = computeStats(who);
      who.hp = Math.min(who.hp, st.maxHp);
      who.mp = Math.min(who.mp, st.maxMp);
      return reply(true, `${who === c ? '' : who.name + 'の'}${ITEMS[id].name}を外した。`);
    }
    // 第88回 G2班: 形を かえる 武器（鋼金暗器）。msg.to … 形の id。装備して いる 物か、ふくろの 物を その 形で 装備
    case 'shapeShift': {
      const who = ownChar(s, msg.who);
      if (!who || typeof msg.to !== 'string') return reply(false, '');
      const r = shiftShape(who, c, msg.to, { canEquip: canEquipChar, addItem: returnItem, removeItem, equip: equipItem, renamed: (a, b) => renameGot(c, a, b, itemCount(c, a) > 0) });
      return reply(r.ok, r.text);
    }
    // 仲間（自分も）が 装備している 物と 入れかえる（メニューの 装備。client/ui/menu.js の pickGear）
    //   who が from の 装備を 受けとり、from は who の 今の 装備を 受けとる（装備できない ときは ふくろへ）
    case 'swapEquip': {
      const who = ownChar(s, msg.who);
      const from = ownChar(s, msg.from);
      const slot = msg.slot;
      if (!who || !from || who === from || !SLOTS.includes(slot)) return reply(false, '');
      const id = from.equip?.[slot];
      if (!id || !ITEMS[id]) return reply(false, '');
      if (!canEquipChar(who, id)) return reply(false, who.species ? `${who.name}には装備できない` : 'その職業では装備できない');
      const mine = who.equip[slot] || null;
      who.equip[slot] = id;
      from.equip[slot] = null;
      let note = '';
      if (mine) {
        if (canEquipChar(from, mine)) from.equip[slot] = mine;
        else {
          returnItem(c, mine, 1);
          note = `\n（${ITEMS[mine].name}は${from.name}には装備できないので、袋にしまった）`;
        }
      }
      for (const x of [who, from]) {
        const st = computeStats(x);
        x.hp = Math.min(x.hp, st.maxHp);
        x.mp = Math.min(x.mp, st.maxMp);
      }
      const text = mine && from.equip[slot] === mine ? `${who.name}と${from.name}の${SLOT_NAMES[slot]}を入れ替えた！` : `${who.name}は${from.name}の${ITEMS[id].name}を装備した！`;
      return reply(true, text + note);
    }
    // 見た目装備（強さは かわらない。えらべるのは 持っている 物だけ。shared/look-equip.js）
    //   msg.slot … 'weapon'・'armor'・'shield'・'head'（'all' で ぜんぶ もどす）
    //   msg.id … null（今の装備と同じ）・'none'（装備なし）・品物の ID
    // 乗り物を えらぶ・乗らない（第37回。world/vehicles.js）
    case 'vehicle': {
      const r = vehicleMenuAction(world, s, msg);
      return reply(r.ok, r.text);
    }
    case 'lookEquip': {
      const who = ownChar(s, msg.who);
      if (!who) return reply(false, '');
      const r = setLookEquip(who, c, msg.slot, msg.id ?? null);
      return reply(r.ok, r.text);
    }
    case 'discard': {
      const it = ITEMS[msg.id];
      if (!it || it.type === 'key') return reply(false, 'それは捨てられない');
      if (!removeItem(c, msg.id, Math.max(1, msg.n || 1))) return reply(false, '');
      return reply(true, `${it.name}を捨てた。`);
    }
    // 第50回 N6: 家族に 道具を あげる（world/gift.js）。giftList … あげる 相手の 一覧（返事の family）
    case 'giftList':
      return world.send(s, { t: 'menuRes', ok: true, text: '', family: giftTargets(world, s) });
    case 'gift': {
      const r = giveItem(world, s, msg);
      return reply(r.ok, r.text);
    }
    case 'useItem': {
      const it = ITEMS[msg.id];
      if (!it || it.type !== 'use' || !it.field) return reply(false, '今は使えない');
      if (leftOf(s, msg.id) < 1) return reply(false, '持っていない');
      const eff = it.effect;
      // 聖水・魔物よせの笛（あとから 使った ほうが 効く。world/field27.js）
      if (eff.type === 'repel' || eff.type === 'lure') return useAuraItem(world, s, msg.id, reply);
      // 仲間の粉（data/friend-powder.js）
      if (eff.type === 'befriendBoost') return usePowder(world, s, c, msg.id, reply);
      if (eff.type === 'warp') {
        // 第6章: 千年前では 使えない（行き先の 町が まだ ない。world/travel.js の PAST_WARP_TEXT）
        // 第59回: 「最後にお祈りしたところ」へは 千年前からも 飛べる
        // 第67回: 千年前では 千年前の 町へ（data/past-places.js）
        const past = isPastMap(s.map);
        if (past && msg.place !== PRAY_PLACE && !PAST_PLACES[msg.place]) return reply(false, PAST_WARP_TEXT(`${c.name}は${it.name}を空に投げた！`));
        // 使えない 所（ひみつのダンジョン・溶岩から にげて いる 間・物語の とちゅうの 所）: 道具は へらない。行き先を えらぶ 前に 知らせる。
        // ほかは 洞窟の 中でも 使える（ルーラと ちがう 所。前の まま）
        if (MAPS[s.map]?.noEscape) return reply(false, noEscapeText(it.name, MAPS[s.map]));
        const wait = noRuraText(MAPS[s.map], warpOwner(world, s)?.flags);
        if (wait) return reply(false, `${c.name}は${it.name}を使おうとした…。\n（${wait}）`);
        // 行き先は リーダーと おなじ（パーティーで リーダーの 冒険に 来ている ときは リーダーの きろく。travel.js）
        const dest = msg.place && warpPlaces(warpOwner(world, s), past).includes(msg.place) ? msg.place : null;
        if (!dest) return reply(false, 'どこへ行く？');
        const to = dest === PRAY_PLACE ? world.prayDest(s) : PAST_PLACES[dest] ? pastLanding(dest) : warpDest(dest);
        if (!to) return reply(false, 'どこへ行く？');
        const num = noNameText(s.map, to.map, warpOwner(world, s)?.flags); // 番号の 大地の 中どうし（道具は へらない）
        if (num) return reply(false, `${c.name}は${it.name}を使おうとした…。\n（${num}）`);
        removeItem(c, msg.id, 1);
        // 「ついていく」なかまも いっしょに（travel.js。ルーラと おなじ）
        warpParty(world, s, to, { name: placeName(dest) });
        return reply(true, `${c.name}は帰り道の羽を空に投げた！`);
      }
      // 夜明けのすず・夕焼けのすず（travel.js）
      if (eff.type === 'timeBell') return useTimeBell(world, s, msg.id, reply);
      // みちびきの糸（洞窟・塔から 入り口の 外へ。escape.js）
      if (eff.type === 'exit') return useEscapeItem(world, s, msg.id, reply);
      if (String(msg.ref || '').startsWith('wagon:') && !wagonHere(s.map)) return reply(false, '馬車は入り口で待っている…');
      const target = refChar(world, s, msg.ref);
      if (!target) return reply(false, '');
      // 第44回: 進化の 石（イーブイに 使うと 進化。world/evolve.js）
      if (eff.type === 'evoStone') return useEvoStone(world, s, msg.id, target, reply);
      // 第50回 D3: 景品の 道具（乗り物券・よびぶえ・修行の書・経験の書。world/prizes-r50.js）
      if (PRIZE_USE.has(eff.type)) return usePrizeItem(world, s, msg.id, target, reply);
      const r = applyFieldEffect(world, c, target, eff);
      if (!r.ok) return reply(false, r.text);
      if (s.prac) useUp(s, msg.id); else removeItem(c, msg.id, 1); // 練習: 道具は へらない（回復だけ 使える。種 などは pracMenuNo が ことわる）
      return reply(true, `${c.name}は${it.name}を使った！\n${r.text}`);
    }
    // 第6章: 時の砂時計（大事な物。メニューの「道具」から）
    case 'timeGlass': return useTimeGlass(world, s, reply);
    case 'starSight': return useStarSight(world, s, reply);
    case 'bookmark': return useBookmark(world, s, reply);
    // 第93回 A班: ふたごの道で スピカを よぶ（HUD の ボタン。world/c9d-steps.js）
    case 'c9dCall': return c9dCallMenu(world, s, reply);
    // 第50回 N3: すぐ使う ボタン（HUD・コントローラー・T キー。data/quick-item.js）。メニューの「使う」と おなじ
    case 'quickUse': {
      const id = quickItemOf(c);
      if (!id) return reply(false, 'すぐ使う大事な物がない。\n（メニューの「道具」→「大事な物」で選べる）');
      const use = quickUseOf(id);
      if (use === 'timeGlass') return useTimeGlass(world, s, reply);
      if (use === 'starSight') return useStarSight(world, s, reply);
      if (use === 'bookmark') return useBookmark(world, s, reply);
      return reply(false, '今は使えない');
    }
    case 'quickSet': {
      const r = setQuickItem(c, msg.id ?? null);
      return reply(r.ok, r.text);
    }
    case 'quickPad': {
      const r = setQuickPad(c, msg.pad);
      return reply(r.ok, r.text);
    }
    // 第50回 N7: チャットの スタンプを 変える（data/stamps.js。知らせは なし）
    case 'stamps': {
      const r = setStamps(c, msg.list);
      return reply(r.ok, r.text);
    }
    case 'cast': {
      const caster = ownChar(s, msg.who);
      if (!caster) return reply(false, '');
      if (s.prac && caster !== c) return reply(false, '仲間たちは、広間で待っている。');
      if (caster.hp <= 0) return reply(false, `${caster.name}は死んでいる…`);
      const held = holdOf(world, partyOf(world, s)); // 石の 上で 待って いる 仲間は ここに いない
      if (held && s.char.hold?.who === held.who && msg.who === held.who) return reply(false, `${caster.name}は、${held.def.place}で待っている。`);
      // 馬車の 仲間が 唱えるのも、相手が 馬車の 仲間なのも、馬車が いっしょの ときだけ
      const inWagon = (c.wagonKeys || []).includes(msg.who) || String(msg.ref || '').startsWith('wagon:');
      if (inWagon && !wagonHere(s.map)) return reply(false, '馬車は入り口で待っている…');
      const a = abilityFor(msg.id, caster);
      if (!a || !a.field || !learnedAbilities(caster).includes(msg.id)) return reply(false, '今は使えない');
      // 呪文が ふうじられた 場所（王家のピラミッド 2階）: 呪文は 使えない（MPは へらない。特技は 使える）
      if (MAPS[s.map]?.noSpells && spellSealed(a)) return reply(false, `${caster.name}は${a.name}を唱えた！\nしかし呪文の力が、吸い込まれてしまった…\n（ここでは呪文が使えない。特技や道具を使おう）`);
      // ルーラ（行った 町へ 仲間と 飛ぶ。travel.js）
      if (a.effect?.type === 'warp' && runningHere10a(world, s)) return reply(false, `${caster.name}は${a.name}を唱えた！\nしかし、溶岩の熱で、うまく飛べない！\n（走って、上へ、にげよう）`);
      if (a.effect?.type === 'warp') return castRura(world, s, caster, msg.id, msg, reply);
      // リレミト・トヘロス・マモノヨセ（world/field27.js）
      if (FIELD27_EFFECTS.has(a.effect?.type)) return castField27(world, s, caster, msg.id, reply);
      const cost = mpCost(caster, msg.id);
      if (caster.mp < cost) return reply(false, 'MPが足りない！');
      const pen = { powMult: jobPower(caster, msg.id) };
      const targets = a.target === 'allies' ? allRefs(world, s).map((r) => refChar(world, s, r)).filter(Boolean) : [refChar(world, s, msg.ref)].filter(Boolean);
      if (!targets.length) return reply(false, '');
      const texts = [];
      let any = false;
      for (const t of targets) {
        const r = applyFieldEffect(world, caster, t, a.effect, pen.powMult, skillMods(caster, msg.id).healMul);
        if (r.ok) any = true;
        texts.push(r.text);
      }
      if (!any) return reply(false, texts[0] || '効果がなかった');
      caster.mp -= cost;
      return reply(true, `${caster.name}は${a.name}を唱えた！\n${texts.filter(Boolean).slice(0, 3).join('\n')}`);
    }
    case 'tactics': {
      const t = isTactic(msg.tactics) ? msg.tactics : null;
      if (!t) return reply(false, '');
      if (msg.key === 'self') {
        if (t === 'manual') return reply(false, '');
        c.tactics = t;
        return reply(true, `作戦を「${TACTICS[t].name}」にした。`);
      }
      const p = partyOf(world, s);
      const own = companionOf(ensureCompanions(c), msg.key);
      const sup = p?.supports.find((x) => x.key === msg.key && x.owner === c.id);
      const target = own?.char || sup?.char;
      if (!target) return reply(false, '');
      target.tactics = t;
      return reply(true, `${target.name}の作戦を「${TACTICS[t].name}」にした。`);
    }
    // オートの ときに 使う 技・使わない 技（作戦の「オートで使う技を選ぶ」）。char.autoOff に 使わない 技を おぼえる（ai.js）
    //   key: 'self' か 自分の 仲間 / op: 'on'（使う）・'off'（使わない）・'all'（全部 使う）
    // 第71回: 命令の 一覧に 出さない 技（作戦の「命令で出す技を選ぶ」・呪文・技の メニュー）は 別の char.cmdOff（cmdSkill。shared/cmd-off.js）
    // 第118回 R2（M4）: 2つを 1つの「使わない 技」に まとめた。autoSkill も cmdSkill も 同じ（autoOff と cmdOff を いっしょに かえる。setOffList）。
    //   cmdSkill は 前の クライアント（呪文・技の メニュー）の ため のこす
    case 'autoSkill':
    case 'cmdSkill': {
      const p = partyOf(world, s);
      const own = msg.key === 'self' ? null : companionOf(ensureCompanions(c), msg.key);
      const sup = msg.key === 'self' ? null : p?.supports.find((x) => x.key === msg.key && x.owner === c.id);
      const targets = msg.key === 'self' ? [c] : [...new Set([own?.char, sup?.char].filter(Boolean))];
      if (!targets.length) return reply(false, '');
      const t0 = targets[0];
      // 第111回 A班: op 'onMany'・'offMany' … msg.ids を まとめて（全部使う・全部使わない。今 見えて いる タブの 技）
      const list = toggleOffList(offList(t0), learnedAbilities(t0), msg.op, msg.id, msg.ids);
      if (!list) return reply(false, '');
      for (const t of targets) setOffList(t, list);
      if (msg.op === 'onMany' || msg.op === 'offMany') {
        const on = msg.op === 'onMany';
        return reply(true, `${t0.name}は、この技を${on ? '全部使う' : '全部使わない'}。`);
      }
      if (msg.op !== 'all') return reply(true, '');
      return reply(true, `${t0.name}は、どの技も使う。`);
    }
    // さいきょう装備（ドラクエ風）: ふくろの 中から 攻撃力・守備力が いちばん 上がる ものを 装備する
    // モンスターの なかまも（しゅぞくで 装備できる 物だけ）
    case 'bestEquip': {
      const team = msg.who === 'all' ? ownTeamChars(world, s) : [ownChar(s, msg.who || 'self')].filter(Boolean);
      // equip-plan.js で 見こみを 出して、その とおりに 装備する（メニューの「何が 何に 変わるか」と おなじ 計算）
      const plan = bestEquipPlan(team.map((ch, i) => ({ key: i, char: ch })), c);
      const lines = [];
      for (const p of plan) {
        const who = team[p.key];
        const got = p.changes.filter((x) => equipItem(who, x.to, c)).map((x) => ITEMS[x.to].name);
        if (got.length) lines.push(`${who.name}: ${got.join('・')}`);
      }
      if (!lines.length) return reply(false, 'もういちばん強い装備をしている');
      return reply(true, `さいきょう装備にした！\n${lines.slice(0, 4).join('\n')}`);
    }
    // まんたん: 呪文で（MPの むだが 少ない じゅんに）か 道具で、みんなの HPを 満タンに
    case 'fullHeal': {
      const r = msg.mode === 'item' ? fullHealByItems(world, s) : fullHealBySpells(world, s);
      return reply(r.ok, r.text);
    }
    // 馬車の 乗りかえ（world/wagon.js）
    case 'wagon': {
      const r = wagonMenuAction(world, s, msg);
      return reply(r.ok, r.ok ? r.text : r.reason);
    }
    // パーティーの ならびかえ（先頭ほど 敵に ねらわれやすい）
    case 'order': {
      const r = setPartyOrder(world, s, msg.order);
      return reply(r.ok, r.ok ? '並びを変えた。' : r.reason);
    }
    // 技の お気に入り（ならびも おぼえる）。who: 'self' か 自分の 仲間
    case 'favorite': {
      const who = ownChar(s, msg.who || 'self');
      const id = msg.id;
      if (!who || who.species) return reply(false, '');
      // 第69回: ならびを まとめて（メニューの お気に入りで つかんで うごかした あと）。今の お気に入りと おなじ 技の くみ だけ
      if (msg.op === 'order') {
        const r = favoriteOrder(who.favorites, msg.ids);
        if (!r) return reply(false, '');
        who.favorites = r;
        syncFavs(world, who);
        return reply(true, '並びを変えた。');
      }
      if (!ABILITIES[id]) return reply(false, '');
      // 第72回: まえは 30こ いっぱいの とき だまって 入れなかった（返事は「入れた」）。
      //   今は FAV_MAX こまで。いっぱいなら 覚えていない 技を すてて、それでも いっぱいなら わけを 返す（shared/favorites.js）
      const r = favApply(who.favorites, id, msg.op, new Set(learnedAbilities(who)));
      // 第120回 R10: いっぱいの 知らせは 呪文・技 それぞれ（「呪文のお気に入りは16個まで」など）
      if (!r.ok) return reply(false, r.full ? favFullText(id) : '');
      who.favorites = r.list;
      // 戦いの 中（長おしで お気に入り。第27回）: 戦いの 人の お気に入りも（つぎの 知らせで 前に もどらない）
      syncFavs(world, who);
      return reply(true, msg.op === 'add' ? `${abilityLabel(id, who)}をお気に入りに入れた。` : msg.op === 'remove' ? `${abilityLabel(id, who)}をお気に入りからはずした。` : '並びを変えた。');
    }
    case 'settings': {
      const old = c.battleSettings || {};
      const cur = normBattleSettings(old);
      // 第118回 R2（M5）: ウェイトは はじめから ON（waitOn）。今と ちがう 値が 来た ＝ 自分で 切りかえた（waitSet。それからは その 値）
      const w0 = waitOn(old);
      const flip = msg.wait !== undefined && !!msg.wait !== w0;
      c.battleSettings = {
        ...old,
        sv: 2,
        speed: BATTLE_SPEEDS.includes(msg.speed) ? msg.speed : cur.speed,
        textSpeed: TEXT_SPEEDS.includes(msg.textSpeed) ? msg.textSpeed : cur.textSpeed,
        wait: flip ? !!msg.wait : w0,
        auto: msg.auto === undefined ? !!old.auto : !!msg.auto,
      };
      if (flip) c.battleSettings.waitSet = true;
      // ゲームの むずかしさ（difficulty.js）。ぜんぶ ふつうなら のこさない
      if (msg.difficulty && typeof msg.difficulty === 'object') {
        const d = normDifficulty(c.difficulty, msg.difficulty);
        if (d) c.difficulty = d;
        else delete c.difficulty;
      }
      // 第78回 3-6: メニューの 表示（くわしい／かんたん。キャラごと。かんたん の 時だけ 項目が のこる。shared/menu-view.js）
      if (msg.menuView !== undefined) setMenuView(c, msg.menuView);
      return reply(true, '設定を変えた。');
    }
    // 第35回: お知らせを 読んだ（data/news.js。返事の 知らせ・音は なし）
    case 'newsRead': {
      if (markNewsRead(c, msg.ids)) {
        world.sendSelf(s);
        world.markDirty();
      }
      return;
    }
    // より道 2.0: クエストの 画面で「やめる」（world/quests-v2.js）
    case 'qv':
      return qvMenu(world, s, msg, reply);
    // 第50回 N4: 困っている人を 知らせた（told）・クエストの 画面で 見た（seen）。返事の 知らせ・音は なし
    case 'subAsk': {
      if (markAsks(c, msg.kind, msg.ids)) {
        world.sendSelf(s);
        world.markDirty();
      }
      return;
    }
    default:
      return reply(false, '');
  }
}

// ───── さいきょう装備 ─────
// 自分と 自分の 仲間（戦う 仲間を ならびの じゅんに → 馬車の 仲間。equip-plan.js の bestTeamOrder）
function ownTeamChars(world, s) {
  const p = partyOf(world, s);
  const sups = (p?.supports || []).filter((x) => x.owner === s.char.id && x.kind !== 'family').map((x) => x.char);
  return bestTeamOrder(s.char, sups, ownWagonEntries(world, s).map((e) => e.char), s.char.selfPos);
}

// ───── まんたん ─────
// 回復の 見こみ（applyFieldEffect と おなじ 式の まんなか）
function expectedHeal(user, eff, powMult = 1) {
  let amt = (eff.base[0] + eff.base[1]) / 2;
  if (!eff.fixed) amt *= powScaleOf(computeStats(user).heal, eff, true);
  return amt * powMult;
}

// HPが へっている 生きた 仲間
function hurtRefs(world, s) {
  return allRefs(world, s).map((ref) => ({ ref, ch: refChar(world, s, ref) })).filter(({ ch }) => ch && ch.hp > 0 && ch.hp < computeStats(ch).maxHp);
}
const lack = (ch) => computeStats(ch).maxHp - ch.hp;

function fullHealSummary(world, s, used) {
  const left = hurtRefs(world, s);
  const lines = [];
  if (used.length) lines.push(used.join('、'));
  if (!left.length) lines.push('みんなのHPが満タンになった！');
  else lines.push(`まだ回復しきれていない: ${left.slice(0, 3).map(({ ch }) => `${ch.name} ${ch.hp}/${computeStats(ch).maxHp}`).join('、')}`);
  return lines.join('\n');
}

function fullHealBySpells(world, s) {
  if (!hurtRefs(world, s).length) return { ok: false, text: 'みんなのHPは満タンだ' };
  // 呪文が ふうじられた 場所では 回復の 特技だけ（呪文は つかわない）
  const sealed = !!MAPS[s.map]?.noSpells;
  const p = partyOf(world, s);
  const casters = [s.char, ...(s.prac ? [] : [...(p?.supports || []).filter((x) => x.owner === s.char.id && x.kind !== 'family').map((x) => x.char),
    ...wagonHealEntries(world, s, true).map((e) => e.char)])].filter((ch) => ch.hp > 0);
  const count = new Map(); // 「名前|呪文」→ 回数
  const mpUsed = new Map();
  let any = false;
  for (let guard = 0; guard < 80; guard++) {
    const hurt = hurtRefs(world, s);
    if (!hurt.length) break;
    // 1ばん へっている 人から
    hurt.sort((a, b) => lack(b.ch) - lack(a.ch));
    const tgt = hurt[0];
    const need = lack(tgt.ch);
    const totalNeed = hurt.reduce((a, h) => a + lack(h.ch), 0);
    let best = null;
    for (const ch of casters) {
      for (const id of learnedAbilities(ch)) {
        const a = ABILITIES[id];
        if (!a?.field || a.effect?.type !== 'heal' || !['ally', 'allies'].includes(a.target)) continue;
        if (sealed && spellSealed(a)) continue;
        const cost = mpCost(ch, id);
        if (ch.mp < cost) continue;
        const pen = { powMult: jobPower(ch, id) };
        const hm = skillMods(ch, id).healMul;
        const amt = expectedHeal(ch, a.effect, pen.powMult * hm);
        // 役に立つ 回復量（あふれた ぶんは むだ）
        const useful = a.target === 'allies' ? hurt.reduce((x, h) => x + Math.min(lack(h.ch), amt), 0) : Math.min(need, amt);
        if (a.target === 'allies' && hurt.length < 2) continue;
        // MPあたりの 回復が 多い もの。1回で たりる なら 少ない MPの ものを えらぶ
        const enough = a.target === 'allies' ? useful >= totalNeed * 0.8 : amt >= need;
        const score = useful / Math.max(1, cost) + (enough ? 1000 / Math.max(1, cost) : 0);
        if (!best || score > best.score) best = { ch, id, a, cost, pen, hm, score };
      }
    }
    if (!best) break;
    const targets = best.a.target === 'allies' ? hurt.map((h) => h.ch) : [tgt.ch];
    let ok = false;
    for (const t of targets) if (applyFieldEffect(world, best.ch, t, best.a.effect, best.pen.powMult, best.hm).ok) ok = true;
    if (!ok) break;
    best.ch.mp -= best.cost;
    any = true;
    const key = `${best.ch.name}|${best.a.name}`;
    count.set(key, (count.get(key) || 0) + 1);
    mpUsed.set(best.ch.name, (mpUsed.get(best.ch.name) || 0) + best.cost);
  }
  if (!any && sealed) return { ok: false, text: 'ここでは呪文がふうじられている…\n（回復の特技か、道具で回復しよう）' };
  if (!any) return { ok: false, text: 'HPを回復できる呪文を使える人がいない…\n（MPが足りないか、回復の呪文を覚えていない）' };
  const byWho = new Map();
  for (const [k, n] of count) {
    const [who, sp] = k.split('|');
    if (!byWho.has(who)) byWho.set(who, []);
    byWho.get(who).push(`${sp}×${n}`);
  }
  const used = [...byWho].map(([who, list]) => `${who}: ${list.join('・')}（MP${mpUsed.get(who)}）`);
  return { ok: true, text: fullHealSummary(world, s, used) };
}

function fullHealByItems(world, s) {
  if (!hurtRefs(world, s).length) return { ok: false, text: 'みんなのHPは満タンだ' };
  const c = s.char;
  const count = new Map();
  let any = false;
  for (let guard = 0; guard < 99; guard++) {
    const hurt = hurtRefs(world, s);
    if (!hurt.length) break;
    hurt.sort((a, b) => lack(b.ch) - lack(a.ch));
    const tgt = hurt[0];
    const need = lack(tgt.ch);
    // たりる 中で いちばん 小さい 薬。たりなければ いちばん 大きい 薬
    const heals = c.items.filter((e) => leftOf(s, e.id) > 0 && ITEMS[e.id]?.type === 'use' && ITEMS[e.id].field && ITEMS[e.id].effect?.type === 'heal' && ITEMS[e.id].target === 'ally')
      .map((e) => ({ id: e.id, amt: expectedHeal(c, ITEMS[e.id].effect) }));
    if (!heals.length) break;
    const enough = heals.filter((h) => h.amt >= need).sort((a, b) => a.amt - b.amt);
    const pick = enough[0] || heals.sort((a, b) => b.amt - a.amt)[0];
    if (!applyFieldEffect(world, c, tgt.ch, ITEMS[pick.id].effect).ok) break;
    if (s.prac) useUp(s, pick.id); else removeItem(c, pick.id, 1);
    any = true;
    count.set(pick.id, (count.get(pick.id) || 0) + 1);
  }
  if (!any) return { ok: false, text: 'HPを回復する道具を持っていない…' };
  const used = [`${[...count].map(([id, n]) => `${ITEMS[id].name}×${n}`).join('・')}を使った`];
  return { ok: true, text: fullHealSummary(world, s, used) };
}

function allRefs(world, s) {
  const p = partyOf(world, s);
  const refs = ['self'];
  for (const sid of p?.members || []) if (sid !== s.id) refs.push('sid:' + sid);
  for (const sup of p?.supports || []) refs.push('sup:' + sup.key);
  for (const g of p?.guests || []) refs.push('guest:' + g.id);
  // 馬車の 仲間（馬車が いっしょの とき）
  for (const e of wagonHealEntries(world, s)) refs.push('wagon:' + e.key);
  return refs;
}

// hm … 回復の 量の 倍率（技の ランク。skill-tier.js）
function applyFieldEffect(world, user, target, eff, powMult = 1, hm = 1) {
  const st = computeStats(target);
  switch (eff.type) {
    case 'heal': {
      if (target.hp <= 0) return { ok: false, text: `${target.name}は死んでいる…` };
      if (target.hp >= st.maxHp) return { ok: false, text: `${target.name}のHPは満タンだ` };
      let amt = world.rng.int(eff.base[0], eff.base[1]);
      if (!eff.fixed) amt *= powScaleOf(computeStats(user).heal, eff, true);
      amt = Math.round(amt * powMult * hm);
      const real = Math.min(st.maxHp - target.hp, amt);
      target.hp += real;
      return { ok: true, text: target.hp >= st.maxHp ? `${target.name}のキズがすっかり回復した！` : `${target.name}のHPが${real}回復した！` };
    }
    case 'mpHeal': {
      if (target.mp >= st.maxMp) return { ok: false, text: `${target.name}のMPは満タンだ` };
      const d = Math.min(st.maxMp - target.mp, world.rng.int(eff.base[0], eff.base[1]));
      target.mp += d;
      return { ok: true, text: `${target.name}のMPが${d}回復した！` };
    }
    case 'cure': {
      const tp = eff.statuses.includes('poison') && clearTrapPoison(target); // わなの 毒（shared/trap-poison.js）
      if (!tp && (!target.status?.poison || !eff.statuses.includes('poison'))) return { ok: false, text: 'しかし何も起こらなかった' };
      if (target.status?.poison) target.status = {};
      return { ok: true, text: `${target.name}の毒が消えた！` };
    }
    case 'revive': {
      if (target.hp > 0) return { ok: false, text: `${target.name}は生きている` };
      target.hp = Math.max(1, Math.min(st.maxHp, Math.round(st.maxHp * (eff.hpRatio || 0.25) * hm)));
      return { ok: true, text: `なんと${target.name}が生き返った！` };
    }
    case 'seed': {
      const n = world.rng.int(eff.amount[0], eff.amount[1]);
      target.seeds = target.seeds || {};
      target.seeds[eff.stat] = (target.seeds[eff.stat] || 0) + n;
      const names = { str: '力', def: '身の守り', agi: '素早さ', mag: '攻撃魔力', hp: '最大HP', mp: '最大MP', heal: '回復魔力' };
      return { ok: true, text: `${target.name}の${names[eff.stat]}が${n}上がった！` };
    }
    case 'multi': {
      // いくつかの 効き目（回復と 治す など）: 1つでも 効けば 使えた ことに する
      const rs = (eff.parts || []).map((p) => applyFieldEffect(world, user, target, p, powMult, hm)).filter((r) => r.ok);
      return rs.length ? { ok: true, text: rs.map((r) => r.text).join('\n') } : { ok: false, text: target.hp <= 0 ? `${target.name}は死んでいる…` : `${target.name}は元気だ` };
    }
    default:
      return { ok: false, text: '今は使えない' };
  }
}

export function warpPos(place) {
  if (place === 'village') return [PLACES.village.x + 16.5, PLACES.village.y - 1.5];
  if (place === 'town') return [PLACES.town.x + 24, PLACES.town.y + 37];
  return POS.villagePlaza;
}

// 帰り道の羽の 行き先（マップと いち）
export function warpDest(place) {
  const sp = SEA_PLACES[place] || VILLAGES[place];
  if (sp) return { map: sp.map, x: sp.x + 0.5, y: sp.y + 0.5 };
  const [x, y] = warpPos(place);
  return { map: 'overworld', x, y };
}
