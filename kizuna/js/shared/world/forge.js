// ふしぎなかじ屋（作る・きたえる・効果の わく・分解）の そうさ
//   第117回 G1班: 錬金がまを なくした（かまを もらう・レシピを 教わる は ない）。限界突破は 新しくは できない。
//                 +3・+5 まで 鍛えると 効果の わくが 開き、素材で 効果を つける（action 'fx'。data/forge-fx.js）
import { ITEMS } from '../data/items.js?v=87900a092179';
import { FORGES } from '../data/facilities.js?v=87900a092179';
import { RECIPES, recipeOf, recipeOpen, openRecipes, upgradeCost, lackOf, maxPlus, isShopForge } from '../data/forge.js?v=87900a092179';
import { addItem, removeItem, itemCount, canEquipChar, computeStats } from '../stats.js?v=87900a092179';
import { partyOf } from './party.js?v=87900a092179';
import { BAG_STACK } from './bank.js?v=87900a092179';
// 第117回 G1班: 効果の わく（data/forge-fx.js）
import { GEAR_FX, fxText, baseOf } from '../data/gear-fx.js?v=87900a092179';
import { fxSlotBlock, fxSlotCost, fxOfMat, fxSlotV, setFxSlot, FX_SLOT_PLUS } from '../data/forge-fx.js?v=87900a092179';
import { salvageOf, salvageBlock } from '../data/salvage.js?v=87900a092179';
// 第88回: 生まれ変わりの 条件（shared/gear-r88.js）
import { rebirthNeedLack } from '../gear-r88.js?v=87900a092179';

export function forgeInfo(world, s, place) {
  const f = FORGES[place] || FORGES.town;
  const open = openRecipes(world.hasFlagFn(s)).map((r) => r.id);
  const at = FORGES[place] ? place : 'town';
  return { place: at, name: f.name, keeper: f.keeper, hello: f.hello, recipes: open, locked: RECIPES.length - open.length };
}

function pay(c, cost) {
  c.gold -= cost.gold;
  for (const [id, n] of cost.mats) removeItem(c, id, n);
}

// reply(ok, text, extra) で こたえる。helpers: { equipItem, ownChar }（services.js）
export function forgeAction(world, s, msg, reply, { equipItem, ownChar }) {
  const c = s.char;
  switch (msg.action) {
    case 'craft': {
      const r = recipeOf(msg.id);
      const it = r && ITEMS[r.id];
      if (!it || !recipeOpen(r, world.hasFlagFn(s))) return reply(false, 'それは、まだ作れないな。');
      const lack = lackOf(c, r);
      if (lack.mats.length) return reply(false, `素材が足りないようだ。\n（${lack.mats.map((m) => `${ITEMS[m.id]?.name || m.id}があと${m.need - m.have}個`).join('・')}）`);
      if (lack.gold) return reply(false, 'おや？ゴールドが足りないようだな。');
      if (itemCount(c, r.id) >= BAG_STACK) return reply(false, `${it.name}は、もう持ちきれないようだ。`);
      // だれが 装備する？（じぶん か じぶんの 仲間）
      const who = msg.who ? ownChar(s, msg.who) : null;
      if (msg.who && (!who || !canEquipChar(who, r.id))) return reply(false, 'その人は装備できないようだ。');
      pay(c, r);
      addItem(c, r.id, 1);
      const lines = [`${it.name}が完成した！`];
      if (who) {
        const old = who.equip[it.type];
        equipItem(who, r.id, c);
        lines.push(`${who.name}は${it.name}を装備した！`);
        if (old) lines.push(`${ITEMS[old]?.name || old}は、袋に入れた。`);
        if (who !== c) world.sendParty(partyOf(world, s));
      } else {
        lines.push(`${it.name}は、袋に入れた。`);
      }
      return reply(true, lines.join('\n'), { made: r.id, equipped: !!who });
    }
    case 'upgrade': {
      // れん金で ふやした 回数は 持ち主（自分）の きろく
      const cost = upgradeCost(msg.id, c);
      if (!cost) {
        // 第35回: 店で 買える 装備（★1）は きたえられない
        if (isShopForge(msg.id)) return reply(false, 'それは店で売っている品だな。\n店の品（★1）は、鍛えられないんだ。');
        const top = maxPlus(msg.id, c);
        if (top && (ITEMS[msg.id]?.lb || 0) >= 1) return reply(false, `それは、もう限界突破してある品だな。\nこれ以上は、わしにもむりだ。`);
        return reply(false, top ? `それは、これ以上鍛えられないな。\n（その装備は+${top}まで。ランクが高い装備ほど、たくさん鍛えられる）` : 'それは、鍛えられないな。');
      }
      // who … 装備している 人（じぶん か じぶんの 仲間）。ない ときは ふくろの 品
      const owner = msg.who ? ownChar(s, msg.who) : null;
      const slot = ITEMS[msg.id].type;
      if (msg.who) {
        if (!owner || owner.equip?.[slot] !== msg.id) return reply(false, 'その装備は見当たらないな。');
      } else {
        if (itemCount(c, msg.id) < 1) return reply(false, 'それは持っていないようだな。');
        if (itemCount(c, cost.to) >= BAG_STACK) return reply(false, `${ITEMS[cost.to].name}は、もう持ちきれないようだ。`);
      }
      if (cost.reborn && owner && !canEquipChar(owner, cost.to)) return reply(false, 'その人は、生まれ変わった武器を装備できないようだ。');
      // 第88回: 生まれ変わる 条件（竜神の玉を 持つ など）
      const needLack = cost.reborn ? rebirthNeedLack(c, cost.need) : null;
      if (needLack) return reply(false, `…なにかが足りないようだ。\n生まれ変わるには、${needLack.join('・')}。`);
      const lack = lackOf(c, cost);
      if (lack.mats.length) return reply(false, `素材が足りないようだ。\n（${lack.mats.map((m) => `${ITEMS[m.id]?.name || m.id}があと${m.need - m.have}個`).join('・')}）`);
      if (lack.gold) return reply(false, 'おや？ゴールドが足りないようだな。');
      pay(c, cost);
      if (owner) {
        owner.equip[slot] = cost.to;
        const st = computeStats(owner);
        owner.hp = Math.min(owner.hp, st.maxHp);
        owner.mp = Math.min(owner.mp, st.maxMp);
        if (owner !== c) world.sendParty(partyOf(world, s));
      } else {
        removeItem(c, msg.id, 1);
        addItem(c, cost.to, 1);
      }
      // 生まれ変わり（かくし要素）
      if (cost.reborn) return reply(true, `カン！カン！カン！\n…なんと！\n${ITEMS[msg.id].name}は、${ITEMS[cost.to].name}に生まれ変わった！`, { upgraded: cost.to, who: msg.who || null, reborn: true, from: msg.id });
      // 第117回 G1班: +3・+5 で 効果の わくが 開く
      const opened = FX_SLOT_PLUS.includes(cost.n) ? `\n（効果のわくが開いた！鍛冶屋の「効果」で、素材を入れられる）` : '';
      return reply(true, `カン！カン！カン！\n${ITEMS[msg.id].name}は、${ITEMS[cost.to].name}になった！${opened}`, { upgraded: cost.to, who: msg.who || null, ...(opened ? { slotOpen: true } : {}) });
    }
    // 第117回 G1班: 効果の わくに 素材を 入れる（who … 装備して いる 人・slot … 部位・index … わくの 番号・mat … 素材）
    case 'fx': {
      const who = msg.who && msg.who !== 'self' ? ownChar(s, String(msg.who)) : c;
      const part = String(msg.slot || '');
      const id = who?.equip?.[part];
      if (!who || !id || !ITEMS[id]) return reply(false, 'その装備は見当たらないな。');
      const i = Number(msg.index);
      const mat = String(msg.mat || '');
      const block = fxSlotBlock(who, id, i, mat);
      if (block) return reply(false, block);
      const cost = fxSlotCost(id, mat);
      const lack = lackOf(c, cost);
      if (lack.mats.length) return reply(false, `素材が足りないようだ。\n（${lack.mats.map((m) => `${ITEMS[m.id]?.name || m.id}があと${m.need - m.have}個`).join('・')}）`, { lack: lack.mats });
      if (lack.gold) return reply(false, 'おや？ゴールドが足りないようだな。');
      pay(c, cost);
      const base = baseOf(id);
      const k = fxOfMat(mat, id);
      const fx = { k, v: fxSlotV(id, mat) };
      if (!who.gearFx || typeof who.gearFx !== 'object' || Array.isArray(who.gearFx)) who.gearFx = {};
      const old = Array.isArray(who.gearFx[base]) ? who.gearFx[base][i] : null;
      who.gearFx[base] = setFxSlot(who.gearFx[base], i, fx);
      if (who !== c) world.sendParty(partyOf(world, s));
      world.markDirty();
      const was = old && GEAR_FX[old.k] ? `${GEAR_FX[old.k].name}の力が消えて、\n` : '';
      return reply(true, `トン、トン…キラリ！\n${who.name}の${ITEMS[base].name}のわく${i + 1}に、${ITEMS[mat].name}を入れた。\n${was}${fxText(k, fx.v)}の力が宿った！`, { fxNow: who.gearFx[base], fxSet: { k, v: fx.v, index: i } });
    }
    // 第64回 ⑥b: 分解（ふくろの 装備 1つ → 素材。data/salvage.js）
    case 'salvage': {
      const id = String(msg.id || '');
      const block = salvageBlock(id);
      if (block) return reply(false, block);
      if (itemCount(c, id) < 1) return reply(false, 'それは持っていないようだな。\n（装備している物は、外してから分解してくれ）');
      const mats = salvageOf(id);
      const full = mats.find(([m, n]) => itemCount(c, m) + n > BAG_STACK);
      if (full) return reply(false, `${ITEMS[full[0]].name}は、もう持ちきれないようだ。`);
      removeItem(c, id, 1);
      for (const [m, n] of mats) addItem(c, m, n);
      return reply(true, `トン、トン、トン…\n${ITEMS[id].name}を分解した！\n${mats.map(([m, n]) => `${ITEMS[m].name}を${n}個`).join('・')}手に入れた！`, { salvaged: id, mats });
    }
    default:
      return reply(false, '');
  }
}
