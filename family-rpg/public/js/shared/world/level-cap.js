// 家族と 一緒の 冒険の レベルの 上限（きまりと 計算は shared/level-cap.js）を、パーティーの 人に つける・はずす
//   ・人が 2人 いじょうの パーティー: リーダー いがいの 人と、リーダーの 仲間（酒場・魔物・家族の うつし。馬車・石で 待つ 人も）は、
//     リーダーの 本当の レベルの 1.5倍（切り上げ）まで。リーダー・上限より 下の 人・ゲストは そのまま
//   ・1人の 時・パーティーを ぬけた 時・待っている 酒場の 仲間は 上限なし
//   ・applyCaps は「今 こう なって いる はず」を ぜんぶの パーティーから 作りなおして 合わせる。いつ・何回 呼んでも 同じ
//     （sendParty・戦いの はじめと 終わり・ワールドに 入る 時・出る 時に 呼ぶ）
//   ・戦いの とちゅうの 人は かえない（終わって HP・MP を もどした あとで 合わせる）
//   ・HP・MP は 割合で 合わせ、もどす 時は 前の 数に。セーブには 本当の 強さの 時の 数を 書く（realData）
import { computeStats } from '../stats.js';
import { CAP, capFor, capOf, uncapped } from '../level-cap.js';
import { wagonEntries } from './wagon.js';
import { heldEntry } from './hold.js';

// かえる 前の HP・MP（もどした 時に 1も 損を しない ように）: char → { hp, mp, h, m, max, mmax }（h・m … 上限の 中での 数）
const kept = new WeakMap();
// 割合で 合わせる（満タンは 満タンの まま・生きて いる 人は 1 いじょう）
const part = (v, a, b, min) => (v >= a ? b : v <= 0 ? 0 : Math.max(min, Math.min(b, Math.round((v * b) / Math.max(1, a)))));

function setCap(ch, cap) {
  const was = ch[CAP] || 0, want = cap > 0 && ch.level > cap ? cap : 0;
  if (was === want) return false;
  const a = computeStats(ch);
  if (!was) kept.set(ch, { hp: ch.hp, mp: ch.mp });
  const real = realPools(ch, a); // 本当の 強さの 時の HP・MP（もとが 分かれば その まま）
  if (want) ch[CAP] = want; else delete ch[CAP];
  const b = computeStats(ch);
  if (!want) {
    if (Number.isFinite(ch.hp)) ch.hp = real.hp;
    if (Number.isFinite(ch.mp)) ch.mp = real.mp;
    kept.delete(ch);
    return true;
  }
  if (Number.isFinite(ch.hp)) ch.hp = part(ch.hp, a.maxHp, b.maxHp, 1);
  if (Number.isFinite(ch.mp)) ch.mp = part(ch.mp, a.maxMp, b.maxMp, 0);
  kept.set(ch, { hp: real.hp, mp: real.mp, h: ch.hp, m: ch.mp });
  return true;
}
// 本当の 強さの 時の HP・MP: 上限の 中で 1度も かわって いなければ もとの 数、かわって いれば 割合
function realPools(ch, now = computeStats(ch)) {
  if (!ch[CAP]) return { hp: ch.hp, mp: ch.mp };
  const r = computeStats(uncapped(ch)), k = kept.get(ch);
  const back = (v, seen, before, max, rmax, min) => (v >= max ? rmax : k && v === seen && before <= rmax ? before : part(v, max, rmax, min));
  return { hp: back(ch.hp, k?.h, k?.hp, now.maxHp, r.maxHp, 1), mp: back(ch.mp, k?.m, k?.mp, now.maxMp, r.maxMp, 0) };
}

// ───── セーブ・引っこしコード・合わせる 時に 出す 形（本当の 強さの HP・MP）。上限が なければ その まま ─────
export function realChar(ch) {
  const inList = (l) => Array.isArray(l) && l.some((e) => e?.char?.[CAP]);
  if (!ch || (!ch[CAP] && !inList(ch.companions) && !inList(ch.storage))) return ch;
  const out = { ...ch, ...(ch[CAP] ? realPools(ch) : {}) };
  delete out[CAP];
  for (const k of ['companions', 'storage']) if (inList(ch[k])) out[k] = ch[k].map((e) => (e?.char?.[CAP] ? { ...e, char: realChar(e.char) } : e));
  return out;
}
export function realData(data) {
  let chars = null;
  for (const [id, c] of Object.entries(data?.characters || {})) {
    const r = realChar(c);
    if (r !== c) (chars ||= { ...data.characters })[id] = r;
  }
  return chars ? { ...data, characters: chars } : data;
}

// ───── つける・はずす ─────
// 今 つけて いる はずの 上限（char → レベル）
function wanted(world) {
  const want = new Map();
  for (const p of world.parties.values()) {
    if (p.members.length < 2) continue;
    const lead = world.sessions.get(p.leader), lc = lead?.char;
    if (!lc) continue;
    const cap = capFor(lc.level);
    for (const sid of p.members) {
      const m = world.sessions.get(sid);
      if (m?.char && m !== lead && !m.capFree) want.set(m.char, cap);
    }
    if (lead.capFree) continue;
    for (const x of p.supports) if (x?.char) want.set(x.char, cap);
    const held = heldEntry(world, p);
    if (held && held.kind !== 'guest') want.set(held.char, cap);
    for (const e of wagonEntries(world, lc, p)) want.set(e.char, cap);
  }
  return want;
}

// quiet … 知らせない（すごろくの 戦いの 間だけ はずす 時）
export function applyCaps(world, { quiet = false } = {}) {
  const want = wanted(world), on = (world.capped ||= new Set());
  if (!want.size && !on.size) return;
  const fighting = new Set();
  for (const ctx of world.battles.values()) for (const who of Object.values(ctx.actorMap || {})) if (who?.char) fighting.add(who.char);
  const moved = new Set();
  for (const ch of new Set([...on, ...want.keys()])) {
    if (fighting.has(ch)) { if (ch[CAP]) on.add(ch); continue; }
    if (setCap(ch, want.get(ch) || 0)) moved.add(ch);
    if (ch[CAP]) on.add(ch); else on.delete(ch);
  }
  if (!moved.size) return;
  for (const s of world.sessions.values()) {
    if (!s.inWorld || !s.char) continue;
    const mine = moved.has(s.char);
    if (mine || (s.char.companions || []).some((e) => moved.has(e?.char))) world.sendSelf(s);
    if (!mine || quiet) continue;
    const now = capOf(s.char);
    world.send(s, { t: 'toast', text: now ? `リーダーに合わせて、\n今はレベル${now}の強さで冒険するよ` : `レベル${s.char.level}の強さにもどったよ` });
  }
}

// その 間だけ 上限を はずす（すごろくの 戦い … 敵が 自分の 本当の レベルに 合わせて 出る）
export async function withoutCap(world, s, fn) {
  s.capFree = true;
  applyCaps(world, { quiet: true });
  try {
    return await fn();
  } finally {
    s.capFree = false;
    applyCaps(world, { quiet: true });
  }
}
