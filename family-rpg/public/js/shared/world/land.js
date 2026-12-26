// 第150回: 名前をつける（サーバーの 側。名前の 形と 文は shared/land-names.js）
//   台本の 1歩 ['nameLand', かぎ, { by … だれが つけるか 聞く（ふつう true）, skip … 「後で」が ある, rename … かえる }]
//   ・いっしょに いる 家族が 2人 いじょうなら「だれが 名前を 付ける？」→ えらばれた 人の 画面に だけ 名前の 窓。ほかの 人は 待つ
//   ・2組が 同時に 同じ 所へ 来た 時: 先に 決めた 人の 名前が のこる。あとの 人の 名前は「またの名」に なる（消えない）
//   ・とちゅうで 切れた 時: えらばれた 人が 切れたら 台本を 始めた 人が かわりに つける。始めた 人が 切れたら 台本は 止まり、
//     場面の しるしは つかない（次に 来た 時に 名前の 所から つづく）。名前が ついた あとで 切れた 時は、もう 聞かない
//   ・かえるのは 1つに つき 1回だけ（家族の だれでも。その時の 前の 名前は「またの名」に）
import { LAND, NAME_MAX, PLACE_KEYS, cleanLand, cleanLandName, mergeLand, useLand, landEntry, landDefault, landPlate, pairKey, pairHead, splitPair } from '../land-names.js';
import { partyOf } from './party.js';

export function landOf(world) {
  const d = world.data;
  return { names: d.names || {}, buddy: d.buddy || null };
}
// 送る 形（まだ 何も 名前が なければ 送らない … 閉じて いる 間は 前と 1文字も かわらない）
export function landMsg(world) {
  const d = world.data;
  return d.names || d.buddy ? { land: landOf(world) } : {};
}
// 世界を 読んだ 時: 正しい 形に して、場所の 名前の 関数が 読める ように
export function loadLand(world) {
  setLand(world, cleanLand(world.data));
}
function setLand(world, land) {
  const d = world.data;
  if (land && Object.keys(land.names).length) d.names = land.names; else delete d.names;
  if (land?.buddy) d.buddy = land.buddy; else delete d.buddy;
  useLand(landOf(world));
}
function tellLand(world) {
  useLand(landOf(world));
  world.markDirty();
  world.saveNow({ urgent: true });
  world.broadcast({ t: 'land', land: landOf(world) });
  world.broadcast({ t: 'chars', chars: world.charList() });
}

// 引っこし・スマホとの 合わせで とどいた 名前を まぜる。かわった 所の 文を かえす
export function mergeLandInto(world, raw) {
  const inc = cleanLand(raw);
  if (!inc) return [];
  const before = JSON.stringify(landOf(world));
  const mine = cleanLand(world.data);
  const next = mergeLand(mine, inc);
  setLand(world, next);
  if (JSON.stringify(landOf(world)) === before) return [];
  tellLand(world);
  const lines = [];
  for (const k of ['buddy', ...PLACE_KEYS]) {
    const now = landEntry(k, next), was = landEntry(k, mine);
    if (now && was && now.n !== was.n) lines.push(`${LAND[k].kind}の名前は、「${now.n}」になりました（またの名「${was.n}」）`);
  }
  if (!lines.length) lines.push('地図の名前を、合わせました');
  return lines;
}

// 名前を 1つ 決める。もどり値: { ok, entry, first }（first … 先に ついて いた 名前。こちらは またの名）
export function putLandName(world, key, text, by, { rename = false } = {}) {
  if (!LAND[key]) return { ok: false };
  const n = cleanLandName(text) || landDefault(key);
  const land = landOf(world);
  const now = landEntry(key, land);
  const put = (e) => {
    if (key === 'buddy') world.data.buddy = e;
    else world.data.names = { ...(world.data.names || {}), [key]: e };
    tellLand(world);
    return e;
  };
  if (rename) {
    if (!now || now.ch) return { ok: false, entry: now };
    if (now.n === n) return { ok: false, same: true, entry: now };
    return { ok: true, entry: put({ n, by, t: world.now(), ch: 1, alt: { n: now.n, by: now.by } }) };
  }
  if (now) {
    if (!now.alt && now.n !== n) put({ ...now, alt: { n, by } });
    return { ok: true, first: true, entry: landEntry(key, landOf(world)), mine: n };
  }
  return { ok: true, entry: put({ n, by, t: world.now(), ch: 0 }) };
}
// 2つで 1組の 名前（第158回）: 2つを 1度に 書いて、1度だけ 知らせる（とちゅうで 切れても 片方だけに ならない）。もう 片方だけ ある 時は、ない 方だけ
function putPair(world, key, [a, b], by) {
  const names = world.data.names || {}, k2 = pairKey(key), t = world.now(), e = (n) => ({ n, by, t, ch: 0 });
  world.data.names = { ...names, [key]: names[key] || e(a), [k2]: names[k2] || e(b) };
  tellLand(world);
}
// 1組の 名前を かえる（1回だけ。2つ いっしょに。前の 名前は「またの名」に のこる）
function renamePair(world, key, [a, b], by) {
  const names = world.data.names || {}, k2 = pairKey(key), t = world.now();
  const e = (now, n) => (now.n === n ? { ...now, ch: 1 } : { n, by, t, ch: 1, alt: { n: now.n, by: now.by } });
  world.data.names = { ...names, [key]: e(names[key], a), [k2]: e(names[k2], b) };
  tellLand(world);
}
// 同じ 名前の 所が もう あるか（場所どうし だけ。ルーラの 一らんで まよわない ように）
function usedBy(world, key, n, mate = null) {
  if (!PLACE_KEYS.includes(key)) return null;
  const names = world.data.names || {};
  return PLACE_KEYS.find((k) => k !== key && k !== mate && names[k]?.n === n) || null;
}

// その 人が 名前を つけた 数（知っている 場所だけ。まけて「またの名」に なった 名前・かえる 前の 名前も 数える）
export function namedBy(land) {
  const out = new Map();
  for (const e of [...Object.entries(land.names || {}).filter(([k]) => LAND[k]).map(([, v]) => v), land.buddy]) for (const by of e ? [e.by, e.alt?.by] : []) if (by) out.set(by, (out.get(by) || 0) + 1);
  return out;
}

const N = (text) => ['say', null, text];

// 台本の 1歩（world/scripts.js から）。もどり値 … false は 台本が 止まった
export async function nameLandStep(run, key0, opt = {}) {
  const key = pairHead(key0);
  const w = run.world;
  const L = LAND[key];
  if (!L) return true;
  const now = () => landEntry(key, landOf(w));
  const what = key === 'buddy' ? 'この子' : `この${L.kind}`;
  run.lastLand = null;
  const two = pairKey(key), mate = () => (two ? landEntry(two, landOf(w)) : null); // 2つで 1組
  if (two && !opt.rename && now() && mate()) {
    await run.runSteps([N(`もう、名前がある。\n「${now().n}」と「${landEntry(two, landOf(w)).n}」`)]);
    return !run.aborted;
  }
  if (!two && !opt.rename && now()) {
    // ほかの 家族が もう つけて いた
    await run.runSteps([N(`${what}には、もう、名前がある。\n「${now().n}」（付けた人：${now().by || 'だれか'}）`)]);
    return !run.aborted;
  }
  if (opt.rename && (!now() || now().ch || (two && (!mate() || mate().ch)))) {
    await run.runSteps([N(now() && (!two || mate()) ? '名前は、もう一度、変えた後だ。' : 'まだ、名前がない。')]);
    return !run.aborted;
  }
  // だれが つける？（いっしょに 見て いる 家族）
  let who = run.init;
  //   まだ 名前を つけて いない 人（つけた 数の 少ない 人）から ならべる。えらぶのは だれでも よい
  const count = namedBy(landOf(w));
  const people = run.everyone.filter((m) => !m.away).map((m, i) => ({ m, i, n: count.get(m.char.name) || 0 })).sort((a, b) => a.n - b.n || a.i - b.i).map((e) => e.m);
  if (people.length > 1 && opt.by !== false) {
    let pick = 0;
    await run.runSteps([['choice', opt.rename ? 'だれが、名前を変える？' : 'だれが、名前を付ける？', people.map((m) => m.char.name), people.map((_, i) => [['call', () => { pick = i; }]])]]);
    if (run.aborted) return false;
    who = people[pick];
  }
  for (let tries = 0; ; tries++) {
    const text = await run.askTurn(who, ['nameLand', key, { who: who.char.name, skip: !!opt.skip, rename: !!opt.rename, now: two && opt.rename ? `${now().n}・${mate().n}` : now()?.n || '', max: NAME_MAX, ...(two ? { pair: two } : {}) }]);
    if (run.aborted) return false;
    if (text !== undefined) who = run.answered || who; // 始めた 人の 続きを 引きついだ 時は、引きついだ 人が 付けた
    if (text === undefined) {
      // えらばれた 人の 通信が 切れた・画面を 閉じて いる → 台本を 始めた 人が つける
      await run.runSteps([N(`${who.char.name}の${who.hidden && !who.away && w.sessions.has(who.id) ? '画面が、閉じている' : '通信が、途切れた'}。\n代わりに、${run.init.char.name}が名前を付けよう。`)]);
      if (run.aborted) return false;
      who = run.init;
      continue;
    }
    if (text === '' && opt.skip) return true; // また 今度
    if (two) {
      let [p, q] = splitPair(key, text);
      if (opt.rename) { const [a, b] = String(text).split('|').map((s) => cleanLandName(s)); p = a || now().n; q = b || mate().n; } // 書かなかった 方は、今の まま
      const bad = usedBy(w, key, p, opt.rename ? two : null) ? p : usedBy(w, two, q, opt.rename ? key : null) ? q : null;
      if ((bad || p === q) && tries < 20) {
        await run.runSteps([N(bad ? `「${bad}」は、もう、ほかの場所の名前だ。\n別の名前にしよう。` : '二つとも、同じ名前だ。\n少しだけ、変えてみよう。')]);
        if (run.aborted) return false;
        continue;
      }
      if (opt.rename) {
        if (p === now().n && q === mate().n) { await run.runSteps([N('同じ名前の、ままにした。')]); return !run.aborted; }
        if (now().ch || mate().ch) { await run.runSteps([N('名前は、もう一度、変えた後だ。')]); return !run.aborted; } // えらんで いる 間に、ほかの 家族が かえた
        renamePair(w, key, [p, q], who.char.name);
      } else if (!(now() && mate())) putPair(w, key, [p, q], who.char.name);
      const e1 = now(), e2 = landEntry(two, landOf(w)); run.lastLand = e1;
      await run.runSteps([['sfx', 'join'], ['landShown', key, `${e1.n}・${e2.n}`, e1.by]]);
      return !run.aborted;
    }
    const n = cleanLandName(text) || landDefault(key);
    const used = usedBy(w, key, n);
    if (used && tries < 20) {
      await run.runSteps([N(`「${n}」は、もう、${LAND[used].kind}の名前だ。\n別の名前にしよう。`)]);
      if (run.aborted) return false;
      continue;
    }
    const r = putLandName(w, key, n, who.char.name, { rename: !!opt.rename });
    run.lastLand = r.entry;
    if (r.same) { await run.runSteps([N('同じ名前の、ままにした。')]); return !run.aborted; }
    if (!r.ok) { await run.runSteps([N('名前は、もう一度、変えた後だ。')]); return !run.aborted; }
    if (r.first) {
      await run.runSteps([N(`一足先に、${r.entry.by || 'だれか'}が名前を付けていた！\n「${r.entry.n}」`),
        ...(r.entry.alt?.n === r.mine ? [N(`「${r.mine}」は、またの名として、\n立て札に、書いておこう。`)] : [])]);
      return !run.aborted;
    }
    await run.runSteps([['sfx', 'join'], ['landShown', key, r.entry.n, r.entry.by]]);
    return !run.aborted;
  }
}
export { landPlate };
