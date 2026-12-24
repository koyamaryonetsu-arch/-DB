// 第4部 第3章 第1幕「霧の向こう」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 16-3・さいごの「実装メモ（第3章 第1幕 B班 … 戦いと 品）」
//
// ・中ボス「大ネズミのガブロク」（monsters-c14a.js の c14a.kind 'rat'）
//   1. 本体が call.first（その あと call.every）回 動くと、つぎの 番は 前ぶれ「笛の音に、耳をすませた…」（攻撃 しない。
//      つぎの 番まで call.wait だけ 長い ＝ 止める ための 間）
//   2. つぎの 番に 子ネズミ（c14a_pup）を call.n ひき 呼ぶ（いっしょに call.max ひきまで。いっぱいの 時は 子ネズミの 力が 上がる）
//   3. 前ぶれの 間に 味方が ねむり・沈黙・音の 技（QUIET）を 使うと、笛の 音が 聞こえなく なる → 呼ばない・つぎの 番は きょろきょろ（何も しない）
//      （しくみは これ 1つ。技の 当たり はずれは かんけい ない … 使えば 止まる）
//   4. HP が 1 に なると 目が 覚める（たおさない。子ネズミも いなく なる。勝ち）
// ・幕の ボス「笛吹きフエフキン」（c14a.kind 'piper'）
//   1. 本体が song.first（その あと song.every）回 動くと、つぎの 番は 前ぶれ「○○の曲を、吹き始めた！」（攻撃 しない。つぎの 番まで song.wait 長い）。
//      曲は 3つ（続けて 同じ 曲は 吹かない）。つぎの 本体の 番に:
//      行進 march … みんなに 物理の 大きな ダメージ。その 時 守って いる 人・前ぶれの 間に 守りの 技を かけて もらった 人は song.guardCut ばい
//      子守歌 lull … 前ぶれの 間に 動いた（防御 いがいの 行動を した）人は 平気。ほかの 人は ねむる
//      踊り dance … 前ぶれの 時に 名前を よばれた 1人が、つられて 仲間を なぐる（song.dance）。その 人が 守って いれば ふんばる
//   2. HP が 1 に なると 笛を 下ろす（たおさない。勝ち）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート（完全オートの 人・自動の 仲間も。だれでも）:
//   ガブロク … 前ぶれの 間は、音を 消す 技が 使える 人が 1人だけ それを 使う（ほかの 人は ふつう）。知って いる 人は ふだん 子ネズミを 先に
//   フエフキン … 行進は 身を 守る・子守歌は 防御を やめて 攻撃する・踊りは 名前の 人だけ 守る。HP の へった 仲間が いる 時の 回復・生き返りは そのまま
// ・人数で 合わせる（few・bare・solo・monK）は 前の 幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { C14A_PUP, C14A_SONGS, RAT_NAME, RAT_SHORT, PIPER_NAME, PIPER_SHORT } from './data/monsters-c14a.js';
import { LISTEN, CALL, DAZE, SONG, SONG_ACT } from './data/abilities-c14a.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { pub } from './battle.js';

const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const prim = (a) => partsOf(a?.effect)[0] || {};
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);

// 音を 消す 技（ガブロク）: ねむり・沈黙に する 技か、名前に 音・歌・さけび が ある 技
const LOUD = /歌|うた|曲|笛|太鼓|ドラム|ラッパ|リコーダー|警笛|鐘|ベル|オーケストラ|メロディ|ララ|音|ほえ|おたけび|さけび|叫び|掛け声|早くねなさい/;
export function isQuiet(a) {
  if (!a) return false;
  if (LOUD.test(a.name || '')) return true;
  return FOES.has(a.target) && partsOf(a.effect).some((e) => ['sleep', 'silence'].includes(e.status?.status || e.status));
}
// 守りの 技（フエフキンの 行進）: 味方の 守りを 上げる・かばう
const isGuard = (a) => !!a && !FOES.has(a.target) && partsOf(a.effect).some((e) => e.type === 'cover' || (e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))));

// 曲（前ぶれの ことば・起きる こと・そなえ方）
export const SONGS = {
  march: { name: '行進の曲', aim: 'みんながふみつぶされる！身を守ろう！', tag: '行進の曲：みんなで守れ！' },
  lull: { name: '子守歌', aim: 'じっとしていると、ねむってしまう！守らずに、動こう！', tag: '子守歌：守らずに動け！' },
  dance: { name: '踊りの曲', aim: 'の足が、勝手に動き出した！その人だけ、身を守ろう！', tag: '踊りの曲：名前の人だけ守れ！' },
};

// しかけの 数（人数で 合わせた もの）
export function c14aConf(species, b = null) {
  b = counted(b, '14a'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c14a || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    call: { first: 2, every: 3, wait: 300, n: 2, max: 4, hp: 0.07, cheer: 1.2, ...(c.call || {}) },
    song: { first: 2, every: 3, wait: 420, march: 0.6, guardCut: 0.35, sleep: [2, 3], dance: 0.7, ...(c.song || {}) },
  };
}
export const c14aState = (b) => b?.c14a || null;
export const bodyOf = (b) => (b?.c14a ? b.get(b.c14a.body) : null);
export const pupsOf = (b) => (b?.c14a?.kind === 'rat' ? b.enemies.filter((e) => e.c14pup) : []);
export const pupsUp = (b) => pupsOf(b).filter((e) => e.alive);
// 前ぶれの 間か
export const listenWarn = (b) => !!(b?.c14a?.kind === 'rat' && !b.c14a.won && b.c14a.warn && bodyOf(b)?.alive);
export const songNow = (b) => (b?.c14a?.kind === 'piper' && !b.c14a.won && bodyOf(b)?.alive ? b.c14a.song : null);
// 行進に そなえて いるか（今 身を 守って いる・前ぶれの 間に 守りの 技が かかった）
export const guardedNow = (b, a) => !!(a?.defending || b?.c14a?.guard?.includes(a?.id));
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC13d の あと）─────────────
// かえす 値: スピカを 出すか（どちらの 戦いも かならず）
export function setupC14a(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c14a);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  const cf = c14aConf(body.species, b);
  scale(body, cf);
  hide(body, '_b14a', b);
  if (cf.kind === 'rat') {
    b.c14a = { kind: 'rat', won: false, body: body.id, acts: 0, next: cf.call.first, warn: false, daze: false, listens: 0, calls: 0, stops: 0, pups: 0, cheers: 0, autoQuiet: 0 };
    lines.push(
      `${RAT_SHORT}「笛…また、笛の音でい…」`,
      `${RAT_SHORT}の目が、ぐるぐる、うずまきになっている！`,
      '（耳をすませたら、仲間を呼ぶ合図だ！音の技や、ねむり・沈黙の技で、笛の音を消そう！）',
    );
  } else {
    b.c14a = {
      kind: 'piper', won: false, body: body.id, acts: 0, next: cf.song.first, song: null, last: null, who: null, moved: [], guard: [],
      songs: 0, marches: 0, hits: 0, kept: 0, lulls: 0, slept: 0, awake: 0, dances: 0, held: 0, bumps: 0, autoReady: 0,
    };
    lines.push(
      `${PIPER_SHORT}「おや、お客さん。1曲、いかが？」`,
      `${PIPER_SHORT}「約束のお代を、まだ、もらっていないんでね」`,
      '（曲の名前を、よく聞こう！曲ごとに、次に起きることが決まっている！）',
    );
  }
  b.tell = c14aTell(b);
  return true;
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// ガブロク: 'listen' … 耳を すませて いる・'bigrat' … いつも 待つ ／ フエフキン: 'song' … 曲を 吹いて いる・'piper' … いつも 待つ
export function c14aTell(b) {
  const st = b?.c14a;
  if (!st || st.won || !bodyOf(b)?.alive) return null;
  if (st.kind === 'rat') return st.warn ? 'listen' : 'bigrat';
  return st.song ? 'song' : 'piper';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter。味方・敵 どちらも）─────────────
export function c14aAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c14a;
  if (!st || st.won || !c || c.side !== 'ally' || b.pendingEnd || b.over) return;
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (st.kind === 'rat') {
    if (st.warn && isQuiet(a)) hush(b, c, ev);
    return;
  }
  if (!st.song) return;
  // 子守歌: 防御 いがいの 行動を した 人は 目が さえて いる
  if (cmd && cmd.type !== 'defend' && !st.moved.includes(c.id)) st.moved.push(c.id);
  // 行進: 守りの 技が かかった 人
  if (isGuard(a)) for (const t of guardTargets(b, c, cmd, a)) if (!st.guard.includes(t.id)) st.guard.push(t.id);
}
function guardTargets(b, c, cmd, a) {
  if (partsOf(a.effect).some((e) => e.type === 'cover')) return [c];
  if (a.target === 'self') return [c];
  if (a.target === 'ally') { const t = b.get(cmd.target); return t?.alive ? [t] : []; }
  return b.aliveAllies();
}
// ── ガブロク: 笛の 音が 聞こえなく なる ──
function hush(b, c, ev) {
  const st = b.c14a, body = bodyOf(b);
  st.warn = false;
  st.daze = true;
  st.stops++;
  if (body?.telegraph === CALL) body.telegraph = null;
  if (!ev) return;
  post(ev).push(`${c.name}の技で、笛の音が、聞こえなくなった！`, `${RAT_SHORT}「…ちゅ？笛が、聞こえねえ…？」`);
  ev.c14aHush = { id: body?.id, by: c.id };
  ev.warn = true;
  if (body) ev.upd.push(body);
}
// ── ガブロク: 目が 覚める（勝ち）──
function ratDown(b, body, ev) {
  const st = b.c14a;
  st.won = true;
  st.warn = false;
  body.telegraph = null;
  b.killed.push(body.species);
  const pups = pupsUp(b);
  for (const p of pups) Object.assign(p, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  if (ev) {
    post(ev).push(
      `${RAT_SHORT}の頭に、チーズが、ぽこんと落ちてきた！`,
      `${RAT_SHORT}「…はっ！おれさま、何してたんでい？」`,
      `${RAT_SHORT}の目が、ぱっちりと覚めた！${pups.length ? '子ネズミたちも、ほっとして、帰っていった。' : ''}`,
    );
    ev.c14aDown = { kind: 'rat', id: body.id };
    ev.upd.push(body, ...pups);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
// ── フエフキン: 笛を 下ろす（勝ち）──
function piperDown(b, body, ev) {
  const st = b.c14a;
  st.won = true;
  st.song = null;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${PIPER_SHORT}の笛から、ぷすん…と、変な音がした。`,
      `${PIPER_SHORT}「…やれやれ。まいった、まいった」`,
      `${PIPER_SHORT}は、笑って、笛を下ろした。`,
    );
    ev.c14aDown = { kind: 'piper', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c14aTurnStart(b, c, ev, stuck) {
  const st = b.c14a;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  if (st.kind === 'rat') {
    if (st.daze) { st.daze = false; c.telegraph = DAZE; return; }
    if (st.warn) { c.telegraph = CALL; return; }
    if (stuck) return;
    if (st.acts >= st.next) {
      st.acts = 0;
      st.next = c14aConf(c.species, b).call.every;
      c.telegraph = LISTEN;
      return;
    }
    st.acts++;
    return;
  }
  if (st.song) { c.telegraph = SONG_ACT[st.song]; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c14aConf(c.species, b).song.every;
    c.telegraph = SONG;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c14aEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c14aListen': listen(b, c, ev); return true;
    case 'c14aCall': callPups(b, c, ev); return true;
    case 'c14aDaze': daze(b, c, ev); return true;
    case 'c14aSong': startSong(b, c, ev); return true;
    case 'c14aMarch': march(b, c, ev); return true;
    case 'c14aLull': lull(b, c, ev); return true;
    case 'c14aDance': dance(b, c, ev); return true;
    default: return false;
  }
}
const selfFx = (c, ev, anim = 'charge') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim, actor: c.id, targets: [c.id], side: 'enemy' }; };
function listen(b, c, ev) {
  const st = b.c14a;
  selfFx(c, ev);
  if (st?.kind !== 'rat' || st.won) { ev.lines.push(`${c.name}は、耳をぴくぴくさせた。`); return; }
  st.warn = true;
  st.listens++;
  ev.lines.push(`${RAT_SHORT}が、笛の音に、耳をすませた…！`, '（子ネズミを呼ぶつもりだ！音の技か、ねむり・沈黙の技で、笛の音を消そう！）');
  ev.c14aListen = { id: c.id };
  ev.warn = true;
  // 耳を すませて いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ 止める ための 間）
  ev.atbAfter = -c14aConf(c.species, b).call.wait;
  ev.upd.push(c);
}
function callPups(b, c, ev) {
  const st = b.c14a;
  selfFx(c, ev);
  if (st?.kind !== 'rat' || !st.warn) { ev.lines.push(`${c.name}は、しっぽをふった。`); return; }
  const cf = c14aConf(c.species, b);
  st.warn = false;
  st.calls++;
  const up = pupsUp(b);
  // 2人（いか）の パーティーは 1ぴきずつ
  const few = peopleOf10(counted(b, '14a')) <= 2 && counted(b, '14a').allies.length <= 3;
  const n = Math.min(few ? 1 : cf.call.n, (few ? 2 : cf.call.max) - up.length);
  if (n <= 0) {
    st.cheers++;
    for (const e of up) e.buffs.atk = { mult: cf.call.cheer, left: 4 };
    ev.lines.push(`${RAT_SHORT}「チュチューーッ！」`, '子ネズミたちが、一斉に、はりきり出した！');
    ev.fx.targets = up.map((e) => e.id);
    ev.upd.push(c, ...up);
  } else {
    const hp = Math.max(1, Math.round(c.maxHp * cf.call.hp));
    // たおれた 子ネズミが いれば また 出てくる。足りない 分は 新しく
    const back = pupsOf(b).filter((e) => !e.alive).slice(0, n), fresh = n - back.length > 0 ? b.addEnemies(Array(n - back.length).fill(C14A_PUP)) : [];
    for (const e of fresh) { e.c14pup = true; hide(e, '_b14a', b); if (cf.atk !== 1) e.dmgRate = cf.atk; }
    if (fresh.length) ev.joined = (ev.joined || []).concat(fresh.map((e) => pub(e)));
    const list = [...back, ...fresh];
    for (const e of list) Object.assign(e, { alive: true, maxHp: hp, hp, atb: b.rng.float(0, 30), ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {}, recent: [] });
    st.pups += list.length;
    ev.lines.push(`${RAT_SHORT}「チュウーーーッ！」`, `笛の音につられて、子ネズミが${list.length}ひき、出てきた！`);
    ev.c14aCall = { id: c.id, n: list.length };
    ev.upd.push(c, ...list);
  }
  ev.warn = true;
}
function daze(b, c, ev) {
  selfFx(c, ev);
  ev.lines.push(`${RAT_SHORT}は、消えた笛の音を探して、きょろきょろしている…。`);
  ev.c14aDaze = { id: c.id };
  ev.upd.push(c);
}
function startSong(b, c, ev) {
  const st = b.c14a;
  selfFx(c, ev);
  if (st?.kind !== 'piper' || st.won) { ev.lines.push(`${c.name}は、笛をくるりと回した。`); return; }
  // 前と ちがう 曲。踊りは 味方が 2人 いじょう いる 時だけ
  const alive = freeAllies(b);
  const pool = C14A_SONGS.filter((k) => k !== st.last && (k !== 'dance' || alive.length >= 2));
  const song = pool[b.rng.int(0, pool.length - 1)];
  st.song = song;
  st.last = song;
  st.songs++;
  st.moved = [];
  st.guard = [];
  st.who = song === 'dance' ? b.rng.pick(alive).id : null;
  const S = SONGS[song], nm = st.who ? b.get(st.who).name : '';
  ev.name = S.name;
  ev.fxAs = `m14p_song_${song}`; // 曲ごとの 絵（client/render/skfx-m4.js）
  ev.lines.push(`${PIPER_SHORT}は、${S.name}を、吹き始めた！`, `（${nm}${S.aim}）`);
  ev.c14aSong = { id: c.id, song, who: st.who };
  ev.warn = true;
  // 吹いて いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ そなえる ための 間）
  ev.atbAfter = -c14aConf(c.species, b).song.wait;
  ev.upd.push(c);
}
function endSong(st) { st.song = null; st.who = null; st.moved = []; st.guard = []; }
function march(b, c, ev) {
  const st = b.c14a, targets = freeAllies(b);
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'quake', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
  if (st?.kind !== 'piper' || st.song !== 'march') { ev.lines.push(`${c.name}は、足踏みをした。`); return; }
  const cf = c14aConf(c.species, b), kept = [];
  st.marches++;
  ev.lines.push('ザッ、ザッ、ザッ、ザッ！おもちゃの兵隊の大行進が、通り抜けた！');
  for (const t of targets) {
    const g = guardedNow(b, t);
    st.hits++;
    if (g) { kept.push(t); st.kept++; }
    b.physHit(c, t, { mult: cf.song.march * (g ? cf.song.guardCut : 1), acc: 9 }, ev, 'phys');
  }
  if (kept.length) post(ev).push(`${kept.length === targets.length ? 'みんな' : kept.map((t) => t.name).join('と')}は、身を守って、ふんばった！`);
  ev.c14aDo = { id: c.id, song: 'march', kept: kept.map((t) => t.id), n: targets.length };
  ev.warn = true;
  endSong(st);
  ev.upd.push(c);
}
function lull(b, c, ev) {
  const st = b.c14a, targets = freeAllies(b);
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'void', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
  if (st?.kind !== 'piper' || st.song !== 'lull') { ev.lines.push(`${c.name}は、大きなあくびをした。`); return; }
  const cf = c14aConf(c.species, b), zzz = [];
  st.lulls++;
  ev.lines.push('ねんねん、ころり…優しい笛の音が、流れてきた。');
  const quiet = { lines: [], upd: ev.upd };
  for (const t of targets) {
    if (st.moved.includes(t.id)) { st.awake++; continue; }
    if (b.tryStatus(c, t, { status: 'sleep', chance: 1, turns: cf.song.sleep, quiet: true }, quiet)) { zzz.push(t); st.slept++; }
  }
  if (zzz.length) ev.lines.push(`じっとしていた${zzz.map((t) => t.name).join('と')}は、すやすや、ねむってしまった！`);
  else ev.lines.push('みんな、体を動かしていたので、ねむくならなかった！');
  ev.c14aDo = { id: c.id, song: 'lull', slept: zzz.map((t) => t.id), n: targets.length };
  ev.warn = true;
  endSong(st);
  ev.upd.push(c, ...targets);
}
function dance(b, c, ev) {
  const st = b.c14a;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'smash', actor: c.id, targets: [], side: 'enemy' };
  const who = b.get(st?.who);
  if (st?.kind !== 'piper' || st.song !== 'dance' || !who?.alive) {
    ev.fx.targets = [c.id];
    ev.lines.push(`${PIPER_SHORT}は、1人で、くるくる踊った。`);
    if (st?.song) endSong(st);
    return;
  }
  const cf = c14aConf(c.species, b);
  st.dances++;
  const mates = freeAllies(b).filter((x) => x !== who);
  if (guardedNow(b, who) || !mates.length) {
    st.held++;
    ev.fx.targets = [who.id];
    ev.lines.push('タラッタ、タラッタ、タッタラッタ！', `${who.name}は、足にぐっと力を入れて、踊り出すのを、がまんした！`);
    ev.c14aDo = { id: c.id, song: 'dance', who: who.id, held: true };
  } else {
    const t = b.rng.pick(mates);
    st.bumps++;
    ev.fx.targets = [t.id];
    ev.lines.push('タラッタ、タラッタ、タッタラッタ！', `${who.name}の体が、勝手に踊って…${t.name}に、ごっつんこ！`);
    b.physHit(c, t, { mult: cf.song.dance, acc: 9 }, ev, 'phys');
    ev.c14aDo = { id: c.id, song: 'dance', who: who.id, hit: t.id };
  }
  ev.warn = true;
  endSong(st);
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c14aDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c14a;
  if (!st || st.won || t.id !== st.body) return dmg;
  void info;
  // HP 1 で 止まる（勝ち）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    if (st.kind === 'rat') ratDown(b, t, ev);
    else piperDown(b, t, ev);
  }
  return dmg;
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c14aPlan(b, c, decide, bestHit) {
  const st = b.c14a;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind === 'rat') {
    if (listenWarn(b) && !someoneQuiet(b)) {
      const cmd = base(b, c, decide);
      if (careCmd(b, cmd)) return cmd;
      const q = quietCmd(b, c);
      if (q) { st.autoQuiet++; return q; }
      return cmd;
    }
    const up = know ? pupsUp(b) : [];
    if (!up.length) return null;
    return aimAt(b, c, base(b, c, decide), up.slice().sort((x, y) => x.hp - y.hp)[0], bestHit);
  }
  const song = songNow(b);
  if (!song) return null;
  const cmd = base(b, c, decide);
  if (careCmd(b, cmd)) return cmd;
  if (song === 'march') {
    if (guardedNow(b, c)) return cmd;
    const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
    if (isGuard(a) && guardTargets(b, c, cmd, a).includes(c)) return cmd;
    st.autoReady++;
    return (know && guardAll(b, c)) || { type: 'defend' };
  }
  if (song === 'lull') {
    if (st.moved.includes(c.id) || cmd?.type !== 'defend') return cmd;
    st.autoReady++;
    const body = bodyOf(b);
    return (bestHit && bestHit(b, c, body)) || { type: 'attack', target: body.id };
  }
  if (st.who === c.id && !guardedNow(b, c)) { st.autoReady++; return { type: 'defend' }; }
  return cmd;
}
const usable = (b, c, id) => {
  const a = ABILITIES[id];
  return a && !a.noAuto && !c.autoOff?.includes(id) && b.validate(c, { type: 'ability', id, target: firstTarget(b, c, a) }).ok;
};
const firstTarget = (b, c, a) => (a.target === 'enemy' || a.target === 'group' ? bodyOf(b)?.id : a.target === 'ally' ? c.id : undefined);
// 音を 消す 技（いちばん MP の 少ない もの）
export function quietCmd(b, c) {
  const id = (c.abilities || []).filter((x) => isQuiet(ABILITIES[x]) && usable(b, c, x)).sort((x, y) => (ABILITIES[x].mp || 0) - (ABILITIES[y].mp || 0))[0];
  return id ? { type: 'ability', id, target: firstTarget(b, c, ABILITIES[id]) } : null;
}
// もう だれかが 音を 消す 技を えらんで いる
const someoneQuiet = (b) => b.queue.some((q) => q.cmd?.type === 'ability' && isQuiet(ABILITIES[q.cmd.id]) && b.get(q.id)?.side === 'ally');
function guardAll(b, c) {
  if (freeAllies(b).filter((x) => !guardedNow(b, x)).length < 2) return null;
  const id = (c.abilities || []).find((x) => { const a = ABILITIES[x]; return isGuard(a) && a.target === 'allies' && !partsOf(a.effect).some((e) => e.type === 'cover') && usable(b, c, x); });
  return id ? { type: 'ability', id } : null;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
// HP の へった 仲間（いちばん 少ない 人が さいだいHP の 2わり5分 いか）か、たおれた 仲間が いる
const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && !a.status?.rift && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};
// 知って いる 人の ねらい（ガブロク … 子ネズミ〈HP の 少ない 方〉・いなければ 本体 ／ フエフキン … 本体）
export function knowTarget(b) {
  const st = b.c14a;
  if (!st || st.won) return null;
  const up = pupsUp(b).slice().sort((x, y) => x.hp - y.hp)[0];
  return up || (bodyOf(b)?.alive ? bodyOf(b) : null);
}
function base(b, c, decide) {
  b.c9Inner = true;
  try {
    return decide(b, c);
  } finally {
    b.c9Inner = false;
  }
}
const isCare = (a) => a && ['heal', 'revive', 'reviveAll', 'buff', 'buffAll', 'cure'].includes(prim(a).type);
// ねらいを かえる（1体を ねらう 技・戦う は ねらいを t に。全体の 技は そのまま）
function aimAt(b, c, cmd, t, bestHit) {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (!t || isCare(a) || cmd?.type === 'defend' || cmd?.type === 'item') return cmd;
  if (cmd?.type === 'attack') return { type: 'attack', target: t.id };
  if (a && a.target === 'enemy') return { ...cmd, target: t.id };
  if (a && ['enemies', 'group'].includes(a.target)) return cmd;
  return (bestHit && bestHit(b, c, t)) || cmd;
}
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）… この 幕は tools/sim-ch14.mjs の NEED9_HOOKS で 見る
export function c14aBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// ガブロク: c14aKind 'rat'・listen14（耳を すませて いる）・daze14（きょろきょろ）・wake14（目が 覚めた）
// フエフキン: c14aKind 'piper'・song14（吹いて いる 曲 'march'|'lull'|'dance'。ない 時 ''）・who14（踊りで よばれた 人の id）・done14（笛を 下ろした）
export function c14aPub(c, b = c?._b14a) {
  const o = {};
  const st = b?.c14a;
  if (!st || c.id !== st.body) return o;
  o.c14aKind = st.kind;
  if (st.kind === 'rat') {
    o.listen14 = st.warn && !st.won ? 1 : 0;
    o.daze14 = (st.daze || c.telegraph === DAZE) && !st.won ? 1 : 0;
    o.wake14 = st.won ? 1 : 0;
  } else {
    o.song14 = st.won ? '' : st.song || '';
    o.who14 = st.won ? '' : st.who || '';
    o.done14 = st.won ? 1 : 0;
  }
  return o;
}
void RAT_NAME; void PIPER_NAME;
