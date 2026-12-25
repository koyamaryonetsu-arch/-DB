// 「踏んで待つ」仲間（サーバーの きまり）。場面の 表は data/holds.js
//
// ・リーダーの キャラの c.hold（{ f, who }）だけが もと。仲間の ならび・馬車・ゲスト・装備には さわらない ＝ 仲間が いなく なる ことは ない
// ・holdOf が「今 本当に 待って いるか」を いつも 見なおす。1つでも 合わなければ（階が ちがう・もう 開いた・仲間が いない・
//   リーダーで ない・フラグが ない）待って いない ことに なって、その 人は ふつうに パーティーに いる
// ・のこった しるしは tidyHold（syncParty の はじめ・階を うつった 時・はじめる 時）が 消して「もどってきた」と 知らせる
//   → 階だん・ルーラ・導きの糸・全滅・リーダー交代・さそわれて ほかの パーティーへ・酒場へ もどす … の どれでも 必ず もどる
// ・同じ 階で 切れた・閉じた 時は、入り直しても 待った まま（階が ちがえば もどる）
// ・待って いる 間も、戦った 仲間と 同じ 経験値が 入る（battles.js の finishBattle）
import { HOLDS, HOLD_FLAGS, holdDef } from '../data/holds.js';
import { JOBS } from '../data/jobs.js';
import { GUESTS } from '../data/shops.js';
import { MONSTERS } from '../data/monsters.js';
import { computeStats } from '../stats.js';
import { partyOf, syncParty, companionOf, famCopy, humanCharIds } from './party.js';
import { wagonEntries } from './wagon.js';

const N = (...t) => t.map((x) => ['say', null, x]);
const S = (who, ...t) => t.map((x) => ['say', who, x]);
const isGuest = (who) => who.startsWith('guest:');
const isFam = (who) => who.startsWith('fam:');

// その 人が まだ いっしょに 旅を して いるか（ならびに いる・本人が パーティーに 来て いない）
function stillMine(world, p, c, who) {
  if (isGuest(who)) return (c.guests || []).includes(who.slice(6));
  if (![...(c.partyKeys || []), ...(c.wagonKeys || [])].includes(who)) return false;
  if (!isFam(who)) return !!companionOf(c, who);
  return !!world.data.characters[who.slice(4)] && !humanCharIds(world, p).has(who.slice(4));
}

// パーティーの だれが どこで 待って いるか（{ f, who, def } ／ null）。どこからでも 呼べる（何も かえない）
export function holdOf(world, p) {
  const s = p && world.sessions.get(p.leader);
  const c = s?.char, h = c?.hold;
  if (!h) return null;
  const def = holdDef(h.f);
  if (!def || typeof h.who !== 'string' || !c.flags?.[h.f] || c.flags[def.open] || !def.maps.includes(s.map) || !stillMine(world, p, c, h.who)) return null;
  return { f: h.f, who: h.who, def };
}

function nameOf(world, c, who) {
  if (isGuest(who)) return GUESTS[who.slice(6)]?.name || '';
  if (isFam(who)) return world.data.characters[who.slice(4)]?.name || '';
  return companionOf(c, who)?.char.name || '';
}

// 待って いる 人の キャラ（{ key, kind, owner, char, def } ／ null）。経験値・絵・もどった あとの ため
export function heldEntry(world, p) {
  const h = holdOf(world, p);
  if (!h) return null;
  const c = world.sessions.get(p.leader).char;
  if (isGuest(h.who)) {
    const g = p.heldGuest?.id === h.who.slice(6) ? p.heldGuest : null;
    return g ? { key: h.who, kind: 'guest', owner: c.id, char: g.char, def: h.def } : null;
  }
  const char = isFam(h.who) ? famCopy(world, p, c, h.who) : companionOf(c, h.who)?.char;
  return char ? { key: h.who, kind: isFam(h.who) ? 'family' : companionOf(c, h.who).kind, owner: c.id, char, def: h.def } : null;
}

// ───────────── もどる ─────────────
// 合わなく なった しるしを 消す（syncParty の はじめ など）。
//   フラグだけ のこって いる 前の 版の セーブも ここで きれいに なる（もう 一度 たのめば よい）
//   back … 知らせる 文を 入れる ならび（はじめる 時。まだ 画面が ない）。なければ その 場で 知らせる
export function tidyHold(world, p, back = null) {
  for (const sid of p?.members || []) {
    const s = world.sessions.get(sid), c = s?.char;
    if (!c?.flags) continue;
    const ok = sid === p.leader ? holdOf(world, p) : null;
    const left = HOLD_FLAGS.filter((f) => c.flags[f] && f !== ok?.f);
    const h = c.hold;
    // 知らない 場面の 物（あとの 版の セーブ）は さわらない
    const gone = h && !ok && holdDef(h.f) ? h : null;
    if (!left.length && !gone) continue;
    for (const f of left) delete c.flags[f];
    if (gone) delete c.hold;
    // もう 仲間で ない（別れた・酒場へ もどった・本人が 来た）人の ことは 言わない
    const name = gone && stillMine(world, p, c, gone.who) ? nameOf(world, c, gone.who) : '';
    const text = name ? `${name}が、もどってきた。` : !gone && left.some((f) => HOLDS[f].maps.includes(s.map)) ? '待っていた仲間が、もどってきた。\n（もう一度、待ってもらえるよ）' : '';
    s.evoCheck ||= true;
    world.markDirty();
    if (back) { if (text) back.push(text); continue; }
    if (text) for (const id of sid === p.leader ? p.members : [sid]) world.send(world.sessions.get(id), { t: 'toast', text });
    world.sendSelf(s);
  }
}

// 階を うつった（world.placeSession から。階だん・ルーラ・糸・全滅・台本 … どの 移動も 通る）
export function noteHoldMove(world, s) {
  if (!s.char?.hold) return;
  const p = partyOf(world, s);
  if (!p || holdOf(world, p)) return;
  refresh(world, p);
}

function refresh(world, p) {
  syncParty(world, p);
  world.sendParty(p);
  world.markDirty();
}

// もどって もらう（とびらが 開いた・「もどってもらう」）。もどり値 … もどった 人の 名前。知らせは 台本の 文で
export function holdOff(world, s) {
  const c = s?.char;
  if (!c) return '';
  const name = c.hold ? nameOf(world, c, c.hold.who) : '';
  if (holdDef(c.hold?.f)) delete c.hold;
  for (const f of HOLD_FLAGS) delete c.flags[f];
  s.evoCheck ||= true;
  const p = partyOf(world, s);
  if (p) refresh(world, p);
  return name;
}

// ───────────── 待ってもらう ─────────────
// たのめる 人（パーティーの 仲間 → ゲスト → 馬車の 仲間）
export function holdCandidates(world, p) {
  if (!p) return [];
  const c = world.sessions.get(p.leader)?.char;
  if (!c) return [];
  const one = (who, char, wagon = false) => ({ who, char, name: char.name, wagon });
  return [
    ...p.supports.map((x) => one(x.key, x.char)), ...p.guests.map((g) => one('guest:' + g.id, g.char)),
    ...wagonEntries(world, c, p).map((e) => one(e.key, e.char, true)),
  ];
}

// 待ちはじめる（s … リーダー）。たのめない 時（階を はなれた・もう 開いた・いない）は false で、何も かえない
export function holdOn(world, s, f, who) {
  const def = holdDef(f), p = partyOf(world, s), c = s?.char;
  if (!def || !p || p.leader !== s.id || c.flags[def.open] || !def.maps.includes(s.map)) return false;
  if (!holdCandidates(world, p).some((x) => x.who === who)) return false;
  for (const g of HOLD_FLAGS) delete c.flags[g];
  c.flags[f] = true;
  c.hold = { f, who };
  refresh(world, p);
  return !!holdOf(world, p);
}

// ───────────── 台本から ─────────────
// 今 その 石で 待って いる 人の 名前（いなければ ''）。owner … ものがたりの もちぬし（リーダー）
export function heldName(run, f) {
  const p = partyOf(run.world, run.owner), h = holdOf(run.world, p);
  return h?.f === f ? nameOf(run.world, run.owner.char, h.who) : '';
}
// とびらが 開く 時の 1歩（['flag', open] の となりに おく）
export const holdBack = () => ['call', (run) => { holdOff(run.world, run.owner); }];

async function pick(run, title, options) {
  let got = -1;
  await run.runSteps([['choice', title, options, options.map((_, i) => [['call', () => { got = i; }]])]]);
  return run.aborted ? -1 : got;
}

// 待って いる 人に 話しかけた・その 石に のった（8か所 とも 同じ）
export async function holdTalk(run) {
  const w = run.world, p = partyOf(w, run.owner), h = holdOf(w, p);
  if (!h) return;
  const name = nameOf(w, run.owner.char, h.who);
  await run.runSteps(h.def.talk && isGuest(h.who) ? S(name, h.def.talk) : N(`${name}が、${h.def.place}で待っている。`));
  const i = await pick(run, `${name}に、もどってもらう？`, ['そのまま待ってもらう', 'もどってもらう']);
  if (i !== 1 || holdOf(w, p)?.f !== h.f) return;
  await run.runSteps([holdBack(), ['sync'], ...N(`${name}が、もどってきた。`)]);
}

// この 人が 待つと、リーダーが 1人に なるか（同じ 所に いる 家族も、残る 仲間も いない）
function leavesAlone(world, p, who) {
  const L = world.sessions.get(p.leader), def = holdOf(world, p)?.def;
  const rest = holdCandidates(world, p).filter((x) => !x.wagon);
  if (def || !rest.some((x) => x.who === who)) return false; // 馬車の 人が 待つ: 戦う 人数は かわらない
  const near = p.members.some((sid) => { const m = world.sessions.get(sid); return m && m !== L && m.inWorld && !m.away && m.map === L.map; });
  return rest.length === 1 && !near;
}
// 1人に なる 時は 先に 聞く（true … たのんで よい）
async function okAlone(run, who) {
  if (!leavesAlone(run.world, partyOf(run.world, run.owner), who)) return true;
  await run.runSteps(N(`（その間、${run.owner.char.name}は1人になる。\n魔物とも、1人で戦う事になる）`));
  return (await pick(run, '1人になるけど、いい？', ['いい', 'やめる'])) === 0;
}

const jobOf = (ch) => (ch.species ? MONSTERS[ch.species]?.name : JOBS[ch.job]?.name) || '';
// だれに 待ってもらうか えらぶ（大地の神殿・影の城）。before … 先に 見せる 文 / lines(name) … 待ちはじめた 時の 文
export async function askHold(run, f, before, lines) {
  const w = run.world, p = partyOf(w, run.owner);
  const list = holdCandidates(w, p);
  if (!list.length) return false;
  await run.runSteps(before);
  let who = list[0];
  if (list.length === 1) {
    if ((await pick(run, `${who.name}に、ここで待っていてもらう？`, ['待っていてもらう', 'やめる'])) !== 0) return false;
  } else {
    const rows = list.map((x) => ({
      label: `${x.name}（${x.wagon ? '馬車・' : ''}${jobOf(x.char)}）`,
      right: x.char.hp > 0 ? `HP${x.char.hp}/${computeStats(x.char).maxHp}` : 'たおれている',
    }));
    const i = await pick(run, 'だれに、ここで待っていてもらう？', [...rows, 'やめる']);
    if (i < 0 || i >= list.length) return false;
    who = list[i];
  }
  return startHold(run, f, who, [['sfx', 'rumble'], ...(who.wagon ? N(`${who.name}が、馬車からかけつけてくれた！`) : []), ...lines(who.name)]);
}
// ゲストに たのむ（第6章・第7章）。title … 「ミナモに待ってもらう？」/ lines … 待ちはじめた 時の 文
export async function askGuestHold(run, f, id, before, title, lines) {
  await run.runSteps(before);
  if ((await pick(run, title, ['たのむ', 'やめる'])) !== 0) return false;
  return startHold(run, f, { who: 'guest:' + id }, lines);
}
async function startHold(run, f, x, lines) {
  if (!(await okAlone(run, x.who)) || run.aborted) return false;
  let ok = false;
  await run.runSteps([['call', () => { ok = holdOn(run.world, run.owner, f, x.who); }]]);
  if (!ok) return false;
  await run.runSteps([['sync'], ...lines]);
  return true;
}
// ゲストに たのめるか（リーダーと いっしょに その 地図に いる）
export function guestHere(run, f, id) {
  const p = partyOf(run.world, run.owner);
  if (!p || run.owner.map !== HOLDS[f].at.map || !(run.owner.char.guests || []).includes(id)) return false;
  if (!p.guests.some((g) => g.id === id) && !holdOf(run.world, p)) syncParty(run.world, p); // ならびの 知らせが まだの 時
  return p.guests.some((g) => g.id === id);
}

// 画面から: 石の 上の 人に 話しかけた（{ t: 'interact', kind: 'hold' }。world.js の onInteract）。もどり値 … 話の もちぬし（リーダー）／ null
//   ※ scripts.js は ここで 読まない（scripts.js → 台本 → この ファイル と 輪に なり、サーバーが 立ち上がらなく なる）
export function holdTalkOwner(world, s) {
  const p = partyOf(world, s), h = holdOf(world, p), L = p && world.sessions.get(p.leader);
  if (!h || s.busy || h.def.at.map !== s.map || Math.hypot(h.def.at.x + 0.5 - s.x, h.def.at.y + 0.5 - s.y) > 3) return null;
  return L;
}

// 画面へ（パーティーの 知らせ。party.js の partyState）: 石の 上に 立つ 人
export function holdState(world, p) {
  const e = heldEntry(world, p);
  if (!e) return null;
  const { char: ch, def } = e;
  return {
    key: e.key, name: ch.name, look: ch.look, job: ch.job, equip: ch.equip, lookEquip: ch.lookEquip, species: ch.species || null, color: ch.color || undefined,
    level: ch.level, hp: ch.hp, maxHp: computeStats(ch).maxHp, place: def.place, map: def.at.map, x: def.at.x, y: def.at.y,
  };
}
