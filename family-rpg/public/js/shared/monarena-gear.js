// 第142回 E班: モンスター闘技場の「貸し出し装備」（闘技場の 中だけの 装備。家族の ねがい「いちいち 装備を 変えるのが 面倒」）
//
// ・本当の 装備・持ち物は 1つも 動かさない。戦い用の 写し（battle-monarena.js の monFighterChar・monSnapshot）に だけ 着せる
//   （だから 戦いの とちゅうで 切れても、いつもの 装備の まま）
// ・貸し出せる 物 … 自分の ふくろ・自分と 仲間（あずかり中の 魔物も）が 装備している 物・預かり所（お金と 道具）の 物。
//   数は id ごとに 数える（きたえた 物 'sword+3' は べつの id。わくの 効果〈gearFx〉は 今までどおり「つけた 魔物」の 物）
// ・1つしか ない 物は、チームの 中で 1ぴきだけ。ほかの 魔物が 使っている 物は「〇〇から借りる」
// ・覚えかた … c.monArena.gear = { [魔物の key]: { [部位]: 品の id か null（つけない） } }。ない 部位は「いつもの装備」
//   （data/monarena.js の cleanMonGear が 読める 形に する）。売った・なくした 物は、次に チームを 選ぶ 時に「いつもの装備」に もどる
//
// 画面（client/ui/monarena-gear.js）と サーバー（world/monarena.js）の 両方で 使う。サーバーは teamWear だけを 信じる
//   （何を 覚えていても、teamWear を 通ると「持っている 数」を こえて 着る ことは ない）
import { uncapped } from './level-cap.js';
import { ITEMS, SLOTS, SLOT_NAMES } from './data/items.js';
import { SNAP_KEYS, monArenaRecord, setMonArena } from './data/monarena.js';
import { computeStats, canEquipMonster } from './stats.js';
import { bestEquipPlan, gearScore, weaponWeights } from './equip-plan.js';

// 「いつもの装備」に もどす しるし（サーバーへ 送る 時）
export const USUAL = '@';
const own = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k);
const itemOf = (id) => (typeof id === 'string' && own(ITEMS, id) ? ITEMS[id] : null);
const isGear = (id) => SLOTS.includes(itemOf(id)?.type);
export const gearName = (id) => itemOf(id)?.name || 'なし';
const slotsOf = (eq) => Object.fromEntries(SLOTS.map((s) => [s, isGear(eq?.[s]) ? eq[s] : null]));

// ───────────── 貸し出せる 物の 帳面 ─────────────
// { items: [[id, ふくろの 数, 預かり所の 数]], worn: [{ key（自分は 'self'）, name, eq }] }（そのまま 画面へ 送れる 形）
export function gearBook(c) {
  const m = new Map();
  const add = (list, i) => {
    for (const e of Array.isArray(list) ? list : []) {
      if (!isGear(e?.id) || !(e.n > 0)) continue;
      const r = m.get(e.id) || [e.id, 0, 0];
      r[i] += Math.floor(e.n);
      m.set(e.id, r);
    }
  };
  add(c.items, 1);
  add(c.bank?.items, 2);
  const worn = [];
  const wear = (key, ch) => {
    const eq = Object.fromEntries(Object.entries(slotsOf(ch?.equip)).filter(([, id]) => id));
    if (Object.keys(eq).length) worn.push({ key, name: String(ch.name || ''), eq });
  };
  wear('self', c);
  for (const e of [...(c.companions || []), ...(c.storage || [])]) if (e?.char) wear(e.key, e.char);
  return { items: [...m.values()], worn };
}

// id ごとの 数（帳面 ぜんぶ）
function totals(book) {
  const n = new Map();
  for (const [id, a, b] of book.items) n.set(id, (n.get(id) || 0) + a + b);
  for (const w of book.worn) for (const id of Object.values(w.eq)) n.set(id, (n.get(id) || 0) + 1);
  return n;
}

const fits = (species, slot, id) => itemOf(id)?.type === slot && canEquipMonster(species, id);

// ───────────── チームの 1ぴきずつが 着る 物 ─────────────
// team: [{ key, species, equip（いつもの 装備） }]（チームの じゅん）/ gear: 覚えている 装備
// かえす もの: { now: { [key]: { [部位]: id か null } }, fail: [{ key, slot, id, why }] }
//   why … 'lost'（もう 持っていない）・'cant'（装備できない）・'busy'（数が 足りない。前の 魔物が 使う）
//   いつもの 装備の 魔物が 先（いつもの 装備を 取られて はだかに なる ことは ない）→ 覚えている 装備を チームの じゅんに。
//   着られない 部位は「いつもの装備」に して、はじめから 数えなおす
export function teamWear(book, team, gear) {
  const all = totals(book);
  const fail = [];
  const usual = new Set();
  const at = (k, s) => `${k}\n${s}`;
  for (const m of team) {
    for (const slot of SLOTS) {
      const g = gear?.[m.key];
      if (!own(g, slot)) usual.add(at(m.key, slot));
      else if (g[slot] !== null && !(all.get(g[slot]) > 0)) {
        fail.push({ key: m.key, slot, id: g[slot], why: 'lost' });
        usual.add(at(m.key, slot));
      } else if (g[slot] !== null && !fits(m.species, slot, g[slot])) {
        fail.push({ key: m.key, slot, id: g[slot], why: 'cant' });
        usual.add(at(m.key, slot));
      }
    }
  }
  for (;;) {
    const left = new Map(all);
    const now = {};
    const take = (id) => (left.get(id) > 0 ? (left.set(id, left.get(id) - 1), true) : false);
    for (const m of team) {
      const eq = slotsOf(m.equip);
      now[m.key] = {};
      for (const slot of SLOTS) if (usual.has(at(m.key, slot))) now[m.key][slot] = eq[slot] && take(eq[slot]) ? eq[slot] : null;
    }
    let bad = null;
    for (const m of team) {
      for (const slot of SLOTS) {
        if (bad || usual.has(at(m.key, slot))) continue;
        const id = gear[m.key][slot];
        if (id === null || take(id)) now[m.key][slot] = id;
        else bad = { key: m.key, slot, id, why: 'busy' };
      }
    }
    if (!bad) return { now, fail };
    fail.push(bad);
    usual.add(at(bad.key, bad.slot));
  }
}

const teamOf = (entries) => entries.map((e) => ({ key: e.key, species: e.char.species, equip: e.char.equip }));

// 戦い用・写し用: 闘技場の 装備を 着た 魔物（[{ key, real: もとの キャラ, char: 着た 写し }]。もとは かえない）
export function monDress(c, entries) {
  const { gear } = monArenaRecord(c);
  if (!entries.some((e) => gear[e.key])) return entries.map((e) => ({ ...e, real: e.char, char: uncapped(e.char) }));
  const { now } = teamWear(gearBook(c), teamOf(entries), gear);
  return entries.map((e) => ({ ...e, real: e.char, char: { ...uncapped(e.char), equip: now[e.key] } }));
}

const countOf = (g) => Object.keys(g || {}).length;
const statRow = (ch) => {
  const st = computeStats(uncapped(ch)); // 闘技場は 本当の レベルで（level-cap.js）
  return { hp: st.maxHp, mp: st.maxMp, atk: st.atk, def: st.dfn, agi: st.agi };
};

// 受付の 一覧の 強さ（その 1ぴきだけで 着た とき）。gear … いつもと ちがう 部位の 数
export function monGearRows(c) {
  const { gear } = monArenaRecord(c);
  let book = null;
  return (e) => {
    const n = countOf(gear[e.key]);
    if (!n) return statRow(e.char);
    book ||= gearBook(c);
    const { now, fail } = teamWear(book, teamOf([e]), gear);
    return { ...statRow({ ...e.char, equip: now[e.key] }), gear: n - fail.length || undefined, ...(fail.length ? { gearOn: true } : {}) }; // gearOn … なくした 物が ある（画面が 知らせる）
  };
}

// ───────────── 画面へ わたす もの ─────────────
export function monGearInfo(c, entries) {
  const { gear } = monArenaRecord(c);
  const book = gearBook(c);
  const { now, fail } = teamWear(book, teamOf(entries), gear);
  const row = monGearRows(c);
  const mons = entries.map((e) => {
    const m = { key: e.key };
    for (const k of SNAP_KEYS) if (e.char[k] !== undefined && e.char[k] !== null) m[k] = e.char[k];
    m.name = String(e.char.name || '');
    m.equip = slotsOf(e.char.equip); // いつもの 装備
    m.now = now[e.key]; // 闘技場の 装備
    m.row = { ...statRow({ ...e.char, equip: m.now }), gear: countOf(gear[e.key]) - fail.filter((f) => f.key === e.key).length || undefined };
    m.solo = row(e);
    return m;
  });
  return { ...book, mons };
}

function failText(entries, f) {
  const name = entries.find((e) => e.key === f.key)?.char.name || '';
  const it = itemOf(f.id)?.name || SLOT_NAMES[f.slot];
  if (f.why === 'lost') return `${name}が借りていた${it}は、もう持っていないので、いつもの装備にもどしたよ。`;
  if (f.why === 'cant') return `${name}は、${it}を装備できなくなったので、いつもの装備にもどしたよ。`;
  return `${it}は、ほかの魔物が使うので、${name}はいつもの装備で出るよ。`;
}

function save(c, gear) {
  // いなくなった 魔物の ぶんは けす
  const keys = new Set([...(c.companions || []), ...(c.storage || [])].map((e) => e?.key));
  setMonArena(c, { gear: Object.fromEntries(Object.entries(gear).filter(([k, g]) => keys.has(k) && countOf(g))) });
}

// ───────────── サーバーの 窓口（world/monarena.js の monArenaAction から）─────────────
// msg.action: 'gear'（見る。なくした 物は ここで もどす）/ 'setGear' { gear: { [key]: { [部位]: id・null・'@' } } } / 'resetGear' { keys? }
//   entries … たしかめた チーム（自分の 魔物 だけ）。かえす もの: { ok, text, gear: monGearInfo }
export function monGearAction(c, entries, msg) {
  const old = monArenaRecord(c).gear;
  const book = gearBook(c);
  const team = teamOf(entries);
  const by = new Map(entries.map((e) => [e.key, e]));
  const done = (ok, text) => ({ ok, text, gear: monGearInfo(c, entries) });
  const was = teamWear(book, team, old).fail;
  if (msg.action === 'gear') {
    // なくした・装備できなくなった 物は わすれる（「ほかの 魔物が 使う」は、チームが かわれば 使えるので のこす）
    const gone = was.filter((f) => f.why !== 'busy');
    if (gone.length) {
      for (const f of gone) delete old[f.key][f.slot];
      save(c, old);
    }
    return done(true, was.map((f) => failText(entries, f)).join('\n'));
  }
  // 1つでも おかしければ 何も かえない
  const patch = {};
  if (msg.action === 'resetGear') {
    const keys = Array.isArray(msg.keys) ? msg.keys : entries.map((e) => e.key);
    for (const k of keys) if (by.has(k)) patch[k] = Object.fromEntries(SLOTS.map((s) => [s, USUAL]));
  } else {
    const src = msg.gear && typeof msg.gear === 'object' && !Array.isArray(msg.gear) ? msg.gear : {};
    for (const [k, g] of Object.entries(src)) {
      if (!by.has(k) || !g || typeof g !== 'object') return done(false, 'その魔物の装備は選べないよ');
      patch[k] = { ...g };
    }
  }
  if (!Object.keys(patch).length) return done(false, '装備を選んでね');
  const all = totals(book);
  const gear = JSON.parse(JSON.stringify(old));
  let back = false;
  for (const [k, g] of Object.entries(patch)) {
    const e = by.get(k);
    gear[k] ||= {};
    for (const [slot, v] of Object.entries(g)) {
      if (!SLOTS.includes(slot)) return done(false, 'そこには装備できないよ');
      const usual = slotsOf(e.char.equip)[slot];
      if (v !== USUAL && v !== null) {
        if (!isGear(v)) return done(false, 'それは装備できないよ');
        if (!(all.get(v) > 0)) return done(false, `${gearName(v)}は、持っていないよ`);
        if (!fits(e.char.species, slot, v)) return done(false, `${e.char.name}は、${gearName(v)}を装備できないよ`);
      }
      if (v === USUAL || v === usual) {
        delete gear[k][slot];
        if (v === USUAL) back = true;
      } else gear[k][slot] = v;
    }
  }
  const notes = [];
  for (const f of teamWear(book, team, gear).fail) {
    if (was.some((x) => x.key === f.key && x.slot === f.slot && x.id === f.id) && !own(patch[f.key], f.slot)) continue;
    // いつもの 装備に もどした 物を、ほかの 魔物が 借りていた → 返して もらう
    if (back && !own(patch[f.key], f.slot)) {
      delete gear[f.key][f.slot];
      notes.push(`${gearName(f.id)}は、持ち主に返したよ。（${by.get(f.key).char.name}も、いつもの装備にもどった）`);
      continue;
    }
    return done(false, `${gearName(f.id)}は、数が足りないよ`);
  }
  save(c, gear);
  return done(true, notes.join('\n'));
}

// ───────────── 画面の 計算（info … monGearInfo）─────────────
const monOf = (info, key) => info.mons.find((m) => m.key === key);

// id の 貸し出しの ようす: { free: のこりの 数, from: 次の 1つは だれの 物か（'' … ふくろ）, users: 使っている 魔物の key }
export function gearLoan(info, id) {
  const inTeam = new Set(info.mons.map((m) => m.key));
  const src = [];
  const it = info.items.find((x) => x[0] === id);
  for (let i = 0; i < (it?.[1] || 0); i++) src.push({ who: null, from: '' });
  const worn = info.worn.filter((w) => Object.values(w.eq).includes(id)).map((w) => ({ who: w.key, from: w.name }));
  src.push(...worn.filter((w) => !inTeam.has(w.who)));
  for (let i = 0; i < (it?.[2] || 0); i++) src.push({ who: null, from: '預かり所' });
  src.push(...worn.filter((w) => inTeam.has(w.who)));
  const users = info.mons.filter((m) => m.now[itemOf(id)?.type] === id).map((m) => m.key);
  const usedFrom = {};
  // いつもの 装備を そのまま 使っている 魔物は 自分の 物から
  const rest = users.filter((k) => {
    const i = src.findIndex((s) => s.who === k);
    if (i >= 0) src.splice(i, 1);
    return i < 0;
  });
  for (const k of rest) usedFrom[k] = src.shift()?.from || '';
  return { free: src.length, from: src[0]?.from || '', users, usedFrom };
}

// その 部位の 候補（[{ id, n, from, tag, score }]。from … その 物を 使っている チームの 魔物の key。のこりが ある 時は null）
//   今 着ている 物・いつもの 装備（べつの 行に 出す）は のぞく
export function gearLoanChoices(info, key, slot) {
  const m = monOf(info, key);
  const ch = { ...m, equip: m.now };
  const w = weaponWeights(ch);
  const ids = new Set([...info.items.map((x) => x[0]), ...info.worn.map((x) => x.eq[slot]).filter(Boolean)]);
  const out = [];
  for (const id of ids) {
    if (!fits(m.species, slot, id) || id === m.equip[slot]) continue;
    const { free, from, users } = gearLoan(info, id);
    if (!free && m.now[slot] === id) continue;
    if (!free && !users.length) continue;
    out.push({ id, n: free, from: free ? null : users[users.length - 1], tag: free ? from : '', score: gearScore(ch, slot, id, w) });
  }
  return out;
}

// チームの 魔物 from から 借りる（相手は こちらの 今の 物。着られなければ いつもの 装備か、なし）
export function borrowPatch(info, key, slot, id, from) {
  const m = monOf(info, key), x = monOf(info, from);
  const cur = m.now[slot];
  const usual = x.equip[slot];
  const back = cur && fits(x.species, slot, cur) ? cur : usual && usual !== id && gearLoan(info, usual).free > 0 ? USUAL : null;
  return { patch: { [key]: { [slot]: id }, [from]: { [slot]: back } }, back: back === USUAL ? usual : back };
}

// おまかせ（強い装備）: チームの じゅんに、貸し出せる 物の 中から（shared/equip-plan.js の さいきょう装備と おなじ くらべかた。アクセサリーは そのまま）
//   keys … きめる 魔物（ほかの 魔物が 使っている 物は 取らない）。かえす もの: { patch, rows: [{ key, name, changes: [{ slot, from, to }], before, after }] }
export function autoGear(info, keys) {
  const team = keys.map((k) => monOf(info, k)).filter(Boolean).map((m) => ({ key: m.key, char: { ...m, equip: { ...m.now } } }));
  const start = new Map(team.map((t) => [t.key, { ...t.char.equip }]));
  const n = totals(info);
  for (const m of info.mons) for (const id of Object.values(m.now)) if (id) n.set(id, n.get(id) - 1);
  for (let i = 0; i < 4; i++) {
    const plan = bestEquipPlan(team, { items: [...n].map(([id, k]) => ({ id, n: k })) });
    if (!plan.length) break;
    for (const p of plan) {
      const t = team.find((x) => x.key === p.key);
      for (const ch of p.changes) {
        n.set(ch.to, n.get(ch.to) - 1);
        if (ch.from) n.set(ch.from, (n.get(ch.from) || 0) + 1);
        t.char.equip[ch.slot] = ch.to;
      }
    }
  }
  const patch = {}, rows = [];
  for (const t of team) {
    const was = start.get(t.key);
    const changes = SLOTS.filter((s) => was[s] !== t.char.equip[s]).map((slot) => ({ slot, from: was[slot], to: t.char.equip[slot] }));
    if (!changes.length) continue;
    patch[t.key] = Object.fromEntries(changes.map((x) => [x.slot, x.to]));
    rows.push({ key: t.key, name: t.char.name, changes, before: computeStats({ ...t.char, equip: was }), after: computeStats(t.char) });
  }
  return { patch, rows };
}
