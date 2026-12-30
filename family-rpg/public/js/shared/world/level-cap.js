// 家族と 一緒の 冒険の レベルの 上限（きまりと 計算は shared/level-cap.js）を、パーティーの 人に つける・はずす
//   ・人が 2人 いじょうの パーティー: リーダー いがいの 人と、リーダーの 仲間（酒場・魔物・家族の うつし。馬車・石で 待つ 人も）は、
//     リーダーの 本当の レベルの 1.2倍まで（capFor）。リーダー・上限 いかの 人・ゲストは そのまま
//   ・1人の 時・パーティーを ぬけた 時・待っている 酒場の 仲間は 上限なし
//   ・applyCaps は「今 こう なって いる はず」を ぜんぶの パーティーから 作りなおして 合わせる。いつ・何回 呼んでも 同じ
//     （sendParty・戦いの はじめと 終わり・ワールドに 入る 時・出る 時に 呼ぶ）
//   ・戦いの とちゅうの 人は かえない（終わって HP・MP を もどした あとで 合わせる）
//   ・HP・MP は 割合で 合わせ、もどす 時は 前の 数に。セーブには 本当の 強さの 時の 数を 書く（realData）
import { computeStats } from '../stats.js';
import { CAP, capFor, capOf, uncapped } from '../level-cap.js';
import { KIT, unworn } from '../worn.js';
import { wagonEntries } from './wagon.js';
import { heldEntry } from './hold.js';

// かえる 前の HP・MP（もどした 時に 1も 損を しない ように）: char → { hp, mp, h, m, max, mmax }（h・m … 上限の 中での 数）
const kept = new WeakMap();
// 割合で 合わせる（満タンは 満タンの まま・生きて いる 人は 1 いじょう）
const part = (v, a, b, min) => (v >= a ? b : v <= 0 ? 0 : Math.max(min, Math.min(b, Math.round((v * b) / Math.max(1, a)))));

//   kit … 家族ダンジョンで 選んだ 職業と 装備（shared/worn.js の KIT。なければ null）。レベルの 上限と 同じ しくみで 重ねる
const setCap = (ch, cap) => setMarks(ch, cap, ch[KIT] || null);
function setMarks(ch, cap, kit) {
  const was = ch[CAP] || 0, want = cap > 0 && ch.level > cap ? cap : 0, old = ch[KIT] || null;
  if (was === want && old === kit) return false;
  const a = computeStats(ch);
  if (!was && !old) kept.set(ch, { hp: ch.hp, mp: ch.mp });
  const real = realPools(ch, a); // 本当の 強さの 時の HP・MP（もとが 分かれば その まま）
  if (want) ch[CAP] = want; else delete ch[CAP];
  if (kit) ch[KIT] = kit; else delete ch[KIT];
  const b = computeStats(ch);
  if (!want && !kit) {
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
  if (!ch[CAP] && !ch[KIT]) return { hp: ch.hp, mp: ch.mp };
  const r = computeStats(uncapped(unworn(ch))), k = kept.get(ch);
  const back = (v, seen, before, max, rmax, min) => (v >= max ? rmax : k && v === seen && before <= rmax ? before : part(v, max, rmax, min));
  return { hp: back(ch.hp, k?.h, k?.hp, now.maxHp, r.maxHp, 1), mp: back(ch.mp, k?.m, k?.mp, now.maxMp, r.maxMp, 0) };
}

// 家族ダンジョンの 職業と 装備を 重ねる・はずす（kit … shared/fd-kit.js の kitOf。null で はずす。いつ・何回 呼んでも 同じ）。かわったら true
export const setKit = (ch, kit) => setMarks(ch, ch[CAP] || 0, kit || null);

// ───── 家族ダンジョンの 練習（world/fd-practice.js）: 入る 前の HP・MP・毒を 取って おく。その 間の セーブには 前の 数を 書く ─────
const held = new WeakMap(), POOL = ['status'];
export function holdPools(ch) {
  if (!ch || held.has(ch)) return;
  setKit(ch, null); // 取って おくのは、重ねて いない 時の 数
  const k = kept.get(ch);
  held.set(ch, { cap: ch[CAP] || 0, hp: ch.hp, mp: ch.mp, real: realPools(ch), k: k && { ...k }, more: Object.fromEntries(POOL.filter((x) => ch[x] !== undefined).map((x) => [x, structuredClone(ch[x])])) });
}
function heldPools(ch, h) {
  const out = { ...ch, ...h.real, ...structuredClone(h.more) };
  for (const x of POOL) if (!(x in h.more)) delete out[x];
  return out;
}
export function freePools(ch) {
  const h = held.get(ch);
  if (!h) return;
  setKit(ch, null);
  held.delete(ch);
  for (const x of POOL) if (x in h.more) ch[x] = h.more[x]; else delete ch[x];
  const cap = ch[CAP] || 0;
  if (cap && cap === h.cap) { ch.hp = h.hp; ch.mp = h.mp; if (h.k) kept.set(ch, h.k); return; }
  // その 間に 上限が かわった（パーティーに 入った など）: 本当の 強さの 数に もどしてから、今の 上限に 合わせる
  delete ch[CAP]; kept.delete(ch);
  ch.hp = h.real.hp; ch.mp = h.real.mp;
  if (cap) setCap(ch, cap);
}

// ───── セーブ・引っこしコード・合わせる 時に 出す 形（本当の 強さの HP・MP）。上限が なければ その まま ─────
export function realChar(ch) {
  const inList = (l) => Array.isArray(l) && l.some((e) => e?.char?.[CAP]);
  const h = ch && held.get(ch);
  if (!ch || (!h && !ch[CAP] && !ch[KIT] && !inList(ch.companions) && !inList(ch.storage))) return ch;
  const out = h ? heldPools(ch, h) : { ...ch, ...(ch[CAP] || ch[KIT] ? realPools(ch) : {}) };
  delete out[CAP]; delete out[KIT];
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
    world.send(s, { t: 'toast', text: now ? `リーダーに合わせて、\nレベル${now}になった` : `元のレベル${s.char.level}にもどった` });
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
