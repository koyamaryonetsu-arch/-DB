// 第6部 第1章「帰らずの嵐」の 中ボス・ボスの 強さを 見る（docs/part6-c18a.md）※ ネタバレ注意
// 作りは tools/sim-ch15.mjs と おなじ（中の 戦いは tools/sim-ch9.mjs の ch9Run）
//   物さし … 超級職 4人・職業Lv10・系統マスター・店の いちばん よい 品（ランク 26）・Lv180・2秒で えらぶ・えらぶ 間は 待つ
//   ★ コマンドで 動かす 時は、旗（PART6_C18A_OPEN）だけ true に した 物を 読んで はかる（店の ランク 26 の 品も 着る）。ファイルの 旗は かえない
//     tsuna・koe（第2幕）と zako の b は、PART6_C18B_OPEN も 開けて 読む。綱切りは 行商に 会う 前なので ランク 26・声集めは ランク 27
//     hikui・hokorobi（第3幕）と zako の c は、PART6_C18C_OPEN も。どちらも 町の 市の ランク 28
//     karisu・ikizumari・ooiki（第4幕）と zako の d は、PART6_C18D_OPEN も。ツギの 店の ランク 29（借り巣は 店の 前なので 28）
//     neko（ねこそぎ）・ame（ながあめ）と zako の e は 第2章 第1幕（PART6_C19A_OPEN も）。オクミの 店の ランク 30
//     nari（鳴りやまず）・kusu（くすぶり）・naru（寄り道3）と zako の f は 第2章 第2幕（PART6_C19B_OPEN も）。オクミの 店の ランク 31
//   つかいかた:
//     node tools/sim-ch18.mjs win [回数] [ikari,nomi,tsuna,koe,hikui,hokorobi] [やり方,…]   … 勝ちやすさの 表
//       やり方 … p4:know 知っている 4人・p4:first 初めての 4人・p4:plain しくみの 命令を 一度も 使わない・p4:auto・k1fam／k1npc:know 1人と 自動の 仲間・k2npc・p2・p3・p5・solo
//     node tools/sim-ch18.mjs dmg [回数] [ikari,nomi]   … ボスの 技ごとの ダメージ
//     node tools/sim-ch18.mjs zako [回数] [a|b|c] [夜の山番の 組の 数]  … ふだんの 魔物（出現表ごと。4人 オート。b は 第2幕・c は 第3幕。組の 数を 2 に すると 2組ぶんを 1つの 群れに〈4ひきまで〉）
//     LOG=1 BOSS=nomi MODE=know SEED=1 PARTY=p4 node tools/sim-ch18.mjs … 1回だけ ようすを 出す
//   めやす: 知って いる 4人 8わり5分・5〜6分／初めての 4人 5わり前後／1人と 自動の 仲間でも 最後まで
// ・初めての 人（first）… 命令「ふんばる」を、だれかが 1回 飲まれるまで 知らない。知った あとも、4回に 1回は 気づかない。胸が 開く 時を 待たない・ふだんの えらび方は「しくみなし」の 人
//     綱切り … 荷が 1回 落ちるまで「引く」を 知らない。声集め … 一度 開くまで 声の 事を 気に しない。知った あとも 4回に 1回は 気づかない
//     借り巣 … 三回 移るまで「先に入る」を ためさない・ふさがない 方が よい 細い枝も、時々 ふさぐ。息づまり … 一度 むせるまで「息を吐く」を ためさない・知った あとも 4回に 1回は 気づかない・時々 重ねる
//     灯食い … 3回 攻撃を 受けるまで「かかげる」を ためさない。続けて 同じ 人が かかげて 食われる 事も ある。ほころび … 一度 引き裂かれるまで「押さえる」を 知らない。知った あとも、早く 代わりすぎる 事が ある
//     ねこそぎ … 一度 食べられるまで「つむ」を ためさない・知った あとも 4回に 1回は だれも 気づかない（1人ずつ 0.29）・時々 芽や つぼみを つむ。ながあめ … どしゃ降りを 一度 受けるまで「かさを開く」を ためさない・その次の 雷に、2回に 1回 気づかない
//     鳴りやまず … 一度 返るまで「だまる」を ためさない・知った あとも、時々 気づかない。くすぶり … はぜ火を 一度 受けるまで「あおぐ」を ためさない・知った あとも、時々 気づかない・ボスへ 二つとも 送るのは、一度 せきこむのを 見るまで まれ
import { spawnSync } from 'node:child_process';
const ACT = (re, z) => re.test(`${process.argv[4] || ''} ${process.env.BOSS || ''}`) || (process.argv[2] === 'zako' && process.argv[4] === z);
const ACT6 = ACT(/nari|kusu|naru/, 'f'), ACT5 = ACT(/neko|ame/, 'e'), ACT4 = ACT(/karisu|ikizumari|ooiki/, 'd'), ACT3 = ACT(/hikui|hokorobi/, 'c'), ACT2 = ACT(/tsuna|koe/, 'b');
if (process.argv[1]?.endsWith('sim-ch18.mjs') && !process.env.C18A_SIM) {
  const r = spawnSync(process.execPath, ['--no-warnings', '--import', new URL(ACT6 ? '../test/c19b-open-hook.mjs' : ACT5 ? '../test/c19a-open-hook.mjs' : ACT4 ? '../test/c18d-open-hook.mjs' : ACT3 ? '../test/c18c-open-hook.mjs' : ACT2 ? '../test/c18b-open-hook.mjs' : '../test/c18a-open-hook.mjs', import.meta.url).href, ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, C18A_SIM: '1' } });
  process.exit(r.status ?? 1);
}
const S15 = await import('./sim-ch15.mjs');
const { ACT9_AS, CH9_IDS, LV9, CH9_KIT, MODES9, NEED9_HOOKS, STATS9_HOOKS, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { dualPlan } = await import('./sim-ch6.mjs');
const { easyBase } = await import('./sim-easy.mjs');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');
const { decideAlly } = await import('../public/js/shared/ai.js');
const { ABILITIES } = await import('../public/js/shared/data/abilities.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { C18A_BATTLE, C18A_LV } = await import('../public/js/shared/maps/c18a-flags.js');
const { C18B_BATTLE, C18B_LV } = await import('../public/js/shared/maps/c18b-flags.js');
const { C18C_BATTLE, C18C_LV } = await import('../public/js/shared/maps/c18c-flags.js');
const { C18D_BATTLE, C18D_LV } = await import('../public/js/shared/maps/c18d-flags.js');
const { C19A_BATTLE, C19A_LV, C19A_TABLE } = await import('../public/js/shared/maps/c19a-flags.js');
const { PICK, KASA } = await import('../public/js/shared/data/abilities-c19a.js');
const { soundOf } = await import('../public/js/shared/battle-c19b.js');
const { DAMARU } = await import('../public/js/shared/data/abilities-c19b.js');
const { T19B } = await import('../public/js/shared/data/encounters-c19b.js');
const { ENTER, BLOW } = await import('../public/js/shared/data/abilities-c18d.js');
const { RAISE, HOLD } = await import('../public/js/shared/data/abilities-c18c.js');
const { BRACE } = await import('../public/js/shared/data/abilities-c18a.js');
const { c18State, body18, needs18 } = await import('../public/js/shared/battle-c18.js');

// 決まった 戦い … ikari 中ボス「錨鳴らし」・nomi ボス「船呑み」／第2幕 tsuna 中ボス「綱切り」・koe ボス「声集め」／第3幕 hikui 中ボス「灯食い」・hokorobi ボス「ほころび」（どれも Lv180 で）
export const CH18_IDS = { ikari: C18A_BATTLE.ikari, nomi: C18A_BATTLE.funanomi, tsuna: C18B_BATTLE.tsuna, koe: C18B_BATTLE.koe, hikui: C18C_BATTLE.hikui, hokorobi: C18C_BATTLE.hokorobi, karisu: C18D_BATTLE.karisu, ikizumari: C18D_BATTLE.ikizumari, ooiki: C18D_BATTLE.ooiki, neko: C19A_BATTLE.nekosogi, ame: C19A_BATTLE.nagaame, nari: 'c19b_nariyamazu', kusu: 'c19b_kusuburi', naru: 'c19b_naru' };
export const CH18_LV = { ikari: C18A_LV.ikari, nomi: C18A_LV.funanomi, tsuna: C18B_LV.tsuna, koe: C18B_LV.koe, hikui: C18C_LV.hikui, hokorobi: C18C_LV.hokorobi, karisu: C18D_LV.karisu, ikizumari: C18D_LV.ikizumari, ooiki: C18D_LV.ooiki, neko: C19A_LV.nekosogi, ame: C19A_LV.nagaame, nari: 180, kusu: 180, naru: 180 };
export const CH18_FLAGS = [...S15.CH15_FLAGS, 'c15_act1', 'c15_act2', 'c15_act3', 'c15_clear', 'c17d_morning', 'c18a_start'];
export function registerCh18() {
  for (const [boss, id] of Object.entries(CH18_IDS)) { CH9_IDS[boss] = id; LV9[boss] = CH18_LV[boss]; CH9_KIT[boss] = S15.CH15_KIT.zero; }
}
registerCh18();
Object.assign(ACT9_AS, { ikari: '18a', nomi: '18a', tsuna: '18a', koe: '18b', karisu: '18c' }); // 行商（ランク 27）に 会うのは、綱切りの 後。あとの 幕の 旗を 開けて 読んだ 時も、その 時の 店の 品で
if (process.env.SHOPAS) for (const boss of Object.keys(CH18_IDS)) ACT9_AS[boss] = process.env.SHOPAS; // その 幕までの 店の 品で はかる（SHOPAS=18b … ランク 27）
export function ch18Run(boss, lv, mode, seed, opts = {}) {
  registerCh18();
  return ch9Run(boss, lv ?? CH18_LV[boss], mode, seed, { flags: CH18_FLAGS, kit: process.env.KIT === 'star' ? true : 'shop', react: 2000, ...opts });
}
// 知って いる 人: しかけの 用 → 合体技 → ふだんの えらび方は「初めての 人」と 同じ（ちがいは しかけを 知って いる 事だけ）
//   錨を 下ろして いる 間は 回復を 早めに・大技を ためて おく。引き上げた あと 弱って いたら 身を 守る
const act15 = MODES9.know.act;
const healNow = (b, a) => { const was = a.tactics; a.tactics = 'heal'; try { const cmd = decideAlly(b, a); return cmd?.type === 'ability' && /heal|revive|regen/.test(JSON.stringify(ABILITIES[cmd.id]?.effect || {}).slice(0, 90)) ? cmd : null; } finally { a.tactics = was; } };
const asCmd = (x) => (typeof x === 'string' ? { type: 'ability', id: x } : x); // needs18 は 技の id か、命令そのもの
const put = (b, a, cmd) => !!cmd && !!b.command(a.id, cmd, a.controller)?.ok;
MODES9.know.act = (b, a, boss) => {
  const st = c18State(b);
  if (!st || st.won) return act15(b, a, boss);
  const id = needs18(b, a, decideAlly);
  if (id && put(b, a, asCmd(id))) return true;
  if (st.kind === 'ikari' && st.mode === 'down') { if (b.aliveAllies().some((x) => x.hp / x.maxHp < 0.8) && put(b, a, healNow(b, a))) return true; return false; }
  if (st.kind === 'ikari' && st.mode === 'lift' && a.hp / a.maxHp < 0.6) return put(b, a, healNow(b, a)) || put(b, a, { type: 'defend' });
  // 灯食い: 高い 所に いる 間は、攻撃を ためて おく（いやしは する。だれも かかげられない 時は 打つ）／ほころび: 次の 一針で ふさがる 時は、大きな 技を 待つ
  const saveUp = st.kind === 'hikui' ? st.mode === 'high' && b.aliveAllies().some((x) => x !== a && !st.ate[x.id] && x.id !== st.prev) : st.kind === 'hokorobi' && !st.shut && !!st.hold && !st.gasp && st.seams + Math.min(3, st.streak + 1) >= st.need;
  if (saveUp) { if (b.aliveAllies().some((x) => x.hp / x.maxHp < 0.75) && put(b, a, healNow(b, a))) return true; if ((a.save18 = (a.save18 || 0) + 1) <= 3) return true; } // true で 何も しない ＝ もう 2秒 待つ（3回まで）
  a.save18 = 0;
  if (st.kind === 'hikui' && !st.rest && b.aliveAllies().some((x) => x.hp / x.maxHp < 0.6) && put(b, a, healNow(b, a))) return true; // 迷って いない 間に 立て直す
  const dual = st.kind !== 'hikui' && (st.kind !== 'karisu' || !!st.fell || st.at === 'futoi') && (!st.mune || st.loose > 1 || !st.mune[a.id]) && (st.kind !== 'hokorobi' || !!st.shut); // 合体技は 相手を 待つ あいだ 二人とも しかけに 手が 回らない → 灯食いでは 使わない・ほころびでは 口が ふさがった 時だけ
  return (dual && dualPlan(b, a, body18(b).species, null)) || firstAct(b, a, true);
};
// 初めての 人
function firstAct(b, a, know = false) {
  const st = c18State(b), g = body18(b);
  if (!know && st && !st.won && st.kind === 'nomi' && st.eaten > 0) {
    a.sim18 = a.sim18 || {};
    const k = `${st.breaths}`;
    if (a.sim18.k !== k) a.sim18 = { k, see: b.rng.chance(0.75) };
    if (a.sim18.see && needs18(b, a) && b.command(a.id, { type: 'ability', id: BRACE }, a.controller)?.ok) return true;
  }
  if (!know && st && !st.won && ((st.kind === 'tsuna' && st.falls > 0) || (st.kind === 'koe' && st.opens + st.chords > 0))) {
    const k = st.kind === 'tsuna' ? `${st.falls}` : `${st.opens}/${st.chords}/${st.jars.length}/${st.mode}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.75) };
    const id = a.sim18.see && needs18(b, a, decideAlly);
    if (id && put(b, a, asCmd(id))) return true;
  }
  if (!know && st && !st.won && st.kind === 'hikui' && st.acts18 >= 3) {
    const k = `${st.raises}/${st.bites}/${st.acts18}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.75), slip: b.rng.chance(0.25) };
    if (st.mode === 'high' && (st.prev === a.id ? a.sim18.slip : st.prev ? a.sim18.see && (st.losts > 0 || a.sim18.slip) : a.sim18.see) && a.hp / a.maxHp > 0.35 && !b.queue.some((q) => q.cmd?.id === RAISE) && put(b, a, asCmd(RAISE))) return true; // 代われば 迷う 事は、一度 見るまで あまり 気づかない・同じ 人が 続ける 事も ある
  }
  if (!know && st && !st.won && st.kind === 'hokorobi') {
    const k = `${st.sewn}/${st.rips}/${st.shuts}/${st.gasp}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.75), slip: b.rng.chance(0.2) };
    if (st.hold === a.id || (st.rips > 0 && a.sim18.see)) { const id = needs18(b, a, decideAlly); if (id && put(b, a, asCmd(id))) return true; }
    if (st.rips > 0 && a.sim18.slip && st.hold && st.hold !== a.id && b.get(st.hold).hp / b.get(st.hold).maxHp < 0.6 && put(b, a, asCmd(HOLD))) return true; // 早く 代わりすぎる
  }
  if (!know && st && !st.won && st.kind === 'karisu' && st.n_futoi + st.n_ha + st.n_hoso >= 4) {
    const k = `${st.n_futoi}/${st.n_ha}/${st.n_hoso}/${st.phase}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.18), slip: b.rng.chance(0.06) };
    const n = st.route[0];
    if (n && !st.fell && !st.shut[n] && (st.at === 'hoso' || n !== 'hoso' ? a.sim18.see : a.sim18.slip) && !b.queue.some((q) => q.cmd?.id === ENTER) && a.hp / a.maxHp > 0.35 && put(b, a, asCmd(ENTER))) return true;
  }
  if (!know && st && !st.won && st.mune && st.chokes > 0) {
    const n = st.mune[a.id] || 0, k = `${st.acts}/${st.chokes}/${n}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.75), slip: b.rng.chance(0.08) };
    if (n > 1 && a.sim18.slip && put(b, a, asCmd(BLOW))) return true; // 重ねる・早く 吐く
    const id = a.sim18.see && needs18(b, a, decideAlly);
    if (id && put(b, a, asCmd(id))) return true;
  }
  if (!know && st && !st.won && st.kind === 'nekosogi' && st.eats > 0) {
    const k = `${st.s}/${st.reach}/${st.eats}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.15), urge: b.rng.chance(0.29), slip: b.rng.chance(0.06) };
    const full = st.s.indexOf(3), some = st.s.findIndex((v) => v === 1 || v === 2), taken = (i) => b.queue.some((q) => q.cmd?.id === PICK[i]);
    if (st.reach != null && a.sim18.urge && !taken(st.reach) && put(b, a, asCmd(PICK[st.reach]))) return true;
    if (full >= 0 && a.sim18.see && !st.big[a.id] && !taken(full) && put(b, a, asCmd(PICK[full]))) return true;
    if (some >= 0 && a.sim18.slip && !taken(some) && put(b, a, asCmd(PICK[some]))) return true;
  }
  if (!know && st && !st.won && st.kind === 'nagaame' && st.n.zaa > 0) {
    const k = `${st.sky}/${st.hits}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.45), miss: b.rng.chance(0.5) };
    if (st.sky[1] === 'zaa' && (st.sky[2] !== 'kami' || a.sim18.miss) && a.sim18.see && !Object.values(st.kasa).some((x) => x.in === a.id) && !st.kasa[a.id] && !b.queue.some((q) => q.cmd?.id === KASA) && put(b, a, asCmd(KASA))) return true;
  }
  if (!know && st && !st.won && st.kind === 'nariyamazu' && st.backs[0] + st.backs[1] + st.backs[2] > 0) {
    const k = `${st.mimi}/${st.backs}/${st.hibis}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.45) };
    if (st.mimi && a.sim18.see && put(b, a, b.rng.chance(0.7) ? asCmd(DAMARU) : { type: 'defend' })) return true;
  }
  if (!know && st && !st.won && st.kind === 'kusuburi' && st.bangs > 0) {
    const k = `${st.iro}/${st.akas}/${st.sekis}/${st.kemu}`;
    if (a.sim18?.k !== k) a.sim18 = { k, see: b.rng.chance(0.4), both: b.rng.chance(st.sekis ? 0.25 : 0.06) };
    const id = (st.iro === 'aka' ? a.sim18.see : a.sim18.both) && needs18(b, a, decideAlly);
    if (id && put(b, a, asCmd(id))) return true;
  }
  // 鳴りやまず: 「続けると、強くなる」を 見て、同じ 音を 続けたがる（だれでも。前の 番と 同じ 命令。弱った 人が いる 時・前ぶれの 後は ふだん通り）
  if (st && !st.won && st.kind === 'nariyamazu' && !st.mimi) {
    const last = a.keep18;
    if (last && st.oto[a.id] && soundOf(last) === st.oto[a.id][0] && !['iya', 'mamo'].includes(st.oto[a.id][0]) && b.allies.every((x) => x.fled || (x.alive && x.hp / x.maxHp > 0.55)) && b.rng.chance(0.7) && put(b, a, last)) return true;
  }
  const cmd = easyBase(b, a, { revive: true });
  a.keep18 = cmd;
  if (b.command(a.id, cmd, a.controller)?.ok) return true;
  if (g && b.command(a.id, { type: 'attack', target: g.id }, a.controller)?.ok) return true;
  return !!b.command(a.id, { type: 'defend' }, a.controller)?.ok;
}
if (!MODES9.first) Object.defineProperty(MODES9, 'first', { value: { label: '初めての人　', know: true, act: (b, a) => firstAct(b, a) }, enumerable: false });
NEED9_HOOKS.push((b, a) => !!c18State(b) && !!needs18(b, a, decideAlly));
STATS9_HOOKS.push((b) => {
  const st = c18State(b), g = st && body18(b);
  if (!st) return {};
  const hp = st.won || !g?.alive ? 0 : Math.max(0, g.hp) / g.maxHp;
  if (st.kind === 'ikari') return { x18: 'ikari', aDrop: st.drops, aLift: st.lifts, aSwing: st.swings, aOpen: st.opened / g.maxHp, aHp: hp };
  if (st.kind === 'tsuna') return { x18: 'tsuna', aFall: st.falls, aHit: st.hit, aBack: st.back, aHeap: st.heaped, aPull: st.pulled, aHp: hp };
  if (st.kind === 'koe') return { x18: 'koe', aChord: st.chords, aOpen: st.opens, aAtk: st.corks.atk, aHeal: st.corks.heal, aDef: st.corks.def, aHp: hp };
  if (st.kind === 'hikui') return { x18: 'hikui', aRaise: st.raises, aBite: st.bites, aLost: st.losts, aSoft: st.softs, aEat: st.eaten, aHp: hp };
  if (st.kind === 'karisu') return { x18: 'karisu', aFutoi: st.n_futoi, aHa: st.n_ha, aHoso: st.n_hoso, aEnter: st.enters, aPoke: st.pokes, aFall: st.falls, aHp: hp };
  if (st.kind === 'nekosogi') return { x18: 'neko', aP1: st.picks[0], aP2: st.picks[1], aP3: st.picks[2], aEat: st.eats, aBig: st.bigs, aHp: hp };
  if (st.kind === 'nagaame') return { x18: 'ame', aZaa: st.n.zaa, aKami: st.n.kami, aHare: st.n.hare, aOpen: st.opens, aBurn: st.burns, aSelf: st.selfs, aHp: hp };
  if (st.kind === 'nariyamazu') return { x18: 'nari', aB1: st.backs[0], aB2: st.backs[1], aB3: st.backs[2], aDama: st.damas, aHibi: st.hibis, aHp: hp };
  if (st.kind === 'kusuburi') return { x18: 'kusu', aF0: st.fans[0], aF1: st.fans[1], aSeki: st.sekis, aAka: st.akas, aBang: st.bangs, aSave: st.saves, aHp: hp };
  if (st.mune) return { x18: 'iki', aB1: st.blows[0], aB2: st.blows[1], aB3: st.blows[2], aClash: st.clashes, aChoke: st.chokes, aHp: hp };
  if (st.kind === 'hokorobi') return { x18: 'hokorobi', aHold: st.holds, aSwap: st.swaps, aSewn: st.sewn, aShut: st.shuts, aRip: st.rips, aSaved: st.saved, aNeedle: st.needle ? 1 : 0, aHp: hp };
  const n = st.near.reduce((s, x) => s + x, 0) || 1;
  return { x18: 'nomi', aBreath: st.breaths, aEaten: st.eaten, aSpit: st.spits, aBrace: st.braces, aHold: st.holds, aFar: st.near[0] / n, aNear: st.near[1] / n, aMouth: st.near[2] / n, aHp: hp };
});
export function c18Text(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length, f = (k) => avg(k).toFixed(1), p = (k) => `${(avg(k) * 100).toFixed(0)}%`, die = `死${avg('deaths').toFixed(1)}`;
  if (res[0]?.x18 === 'ikari') return `  下ろした${f('aDrop')} 振り下ろし${f('aSwing')} 開いた時に${p('aOpen')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'tsuna') return `  落ちた${f('aFall')}回 人の上${f('aHit')} 送った${f('aBack')} 重ねた${f('aHeap')} 引く${f('aPull')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'koe') return `  響き合い${f('aChord')} びんが開いた${f('aOpen')} 声 攻め${f('aAtk')} いやし${f('aHeal')} 守り${f('aDef')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'hikui') return `  かかげた${f('aRaise')} かじられた${f('aBite')} 迷った${f('aLost')} 少し${f('aSoft')} 食われた${f('aEat')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'karisu') return `  太い枝${f('aFutoi')} 葉${f('aHa')} 細い枝${f('aHoso')} 入った${f('aEnter')} つつかれた${f('aPoke')} 落ちた${f('aFall')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'neko') return `  つんだ 芽${f('aP1')} つぼみ${f('aP2')} 実${f('aP3')} 食べられた${f('aEat')} 大きい一撃${f('aBig')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'ame') return `  どしゃ降り${f('aZaa')} 雷${f('aKami')} 晴れ間${f('aHare')} 開いた${f('aOpen')} かさに落ちた${f('aBurn')} 自分に落ちた${f('aSelf')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'nari') return `  返った 一つ${f('aB1')} 二つ${f('aB2')} 三つ${f('aB3')} だまる${f('aDama')} ひびいた${f('aHibi')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'kusu') return `  あおいだ 人へ${f('aF0')} ボスへ${f('aF1')} せきこんだ${f('aSeki')} 赤い${f('aAka')} 当たった${f('aBang')} かくれた${f('aSave')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'iki') return `  吐いた 弱${f('aB1')} 強${f('aB2')} 胸いっぱい${f('aB3')} ぶつかった${f('aClash')} むせた${f('aChoke')} ${die} のこりHP${p('aHp')}`;
  if (res[0]?.x18 === 'hokorobi') return `  押さえた${f('aHold')} 代わった${f('aSwap')} ぬい目${f('aSewn')} ふさがった${f('aShut')} 引き裂く${f('aRip')} 防いだ${f('aSaved')} 針${f('aNeedle')} ${die} のこりHP${p('aHp')}`;
  return `  息${f('aBreath')} ふんばる${f('aBrace')} 飲まれた${f('aEaten')} はき出した${f('aSpit')} 打った所 遠${p('aFar')} 近${p('aNear')} 口前${p('aMouth')} ${die} のこりHP${p('aHp')}`;
}
export const RUNS18 = ['p4:know', 'p4:first', 'p4:plain', 'p4:auto', 'k1fam:know', 'k1npc:know', 'k1npc:first', 'k2npc:know', 'p2:know', 'p3:know', 'p5:know', 'solo:know'];
export function runBatch18(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch18Run(boss, LV9[boss], mode, 9090 + i * 7919, { party, react: Number(process.env.REACT || 2000), ...opts }));
  return { ...summary9(res), res };
}
const nameOf = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH18_IDS[boss]].group[0][0]].name;

// ───── ふだんの 魔物 ─────
export async function zako18(N, table, lv = 180, party = 'p4', packs = 1) {
  const { ENCOUNTER_TABLES } = await import('../public/js/shared/data/encounters.js');
  const { ch9Allies } = await import('./sim-ch9.mjs');
  const { Battle } = await import('../public/js/shared/battle.js');
  const { makeRng } = await import('../public/js/shared/rng.js');
  registerCh18();
  const out = { win: 0, sec: 0, hp: 0, die: 0 };
  for (let i = 0; i < N; i++) {
    const rng = makeRng(77 + i * 7919);
    const enemies = Array.from({ length: packs }, () => rng.weighted(ENCOUNTER_TABLES[table])).flatMap((row) => row.group.flatMap(([sp, a, z]) => Array.from({ length: rng.int(a, z) }, () => sp))).slice(0, packs > 1 ? 4 : 99);
    const b = new Battle({ rng, allies: ch9Allies('nomi', lv, party, 'shop').map((x) => ({ char: x.char, kind: 'player', controller: 'sim', auto: true })), enemies, speed: 0.85, textSpeed: 0.8 });
    let ms = 0;
    while (!b.over && ms < 600000) { b.tick(50); ms += 50; }
    out.win += b.result?.outcome === 'win' ? 1 : 0; out.sec += ms / 1000;
    out.hp += b.allies.reduce((s, x) => s + Math.max(0, x.hp), 0) / b.allies.reduce((s, x) => s + x.maxHp, 0); out.die += b.allies.filter((x) => !x.alive).length;
  }
  for (const k of Object.keys(out)) out[k] /= N;
  return out;
}

if (process.argv[1]?.endsWith('sim-ch18.mjs')) {
  const cmd = process.argv[2] || 'win', N = Number(process.argv[3] || 20);
  const bosses = !process.argv[4] || process.argv[4] === 'all' ? ['ikari', 'nomi'] : process.argv[4].split(',');
  if (process.env.LOG) {
    const boss = process.env.BOSS || 'nomi';
    console.log(ch18Run(boss, Number(process.env.LV || LV9[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4' }));
  } else if (cmd === 'one') {
    const [party, mode] = process.argv[5].split(':'), r = runBatch18(bosses[0], mode, party, N);
    console.log(JSON.stringify({ boss: bosses[0], run: process.argv[5], rate: r.rate, sec: r.sec, text: c18Text(r.res) }));
  } else if (cmd === 'zako') {
    const { C18A_TABLE } = await import('../public/js/shared/maps/c18a-flags.js'), { C18B_TABLE } = await import('../public/js/shared/maps/c18b-flags.js'), { C18C_TABLE } = await import('../public/js/shared/maps/c18c-flags.js'), { C18D_TABLE } = await import('../public/js/shared/maps/c18d-flags.js');
    for (const t of Object.values(ACT6 ? T19B : ACT5 ? C19A_TABLE : ACT4 ? C18D_TABLE : ACT3 ? C18C_TABLE : ACT2 ? C18B_TABLE : C18A_TABLE)) { const r = await zako18(N, t, 180, process.env.PARTY || 'p4', Number(process.argv[5] || 1)); console.log(`${t}  勝ち${(r.win * 100).toFixed(0)}% ${r.sec.toFixed(0)}秒 のこりHP${(r.hp * 100).toFixed(0)}% 倒れた${r.die.toFixed(2)}人`); }
  } else if (cmd === 'dmg') {
    const { dmgBatch } = await import('./sim-r110.mjs');
    for (const boss of bosses) {
      const r = dmgBatch(boss, N);
      console.log(`■ ${nameOf(boss)}（${boss}） 死${(r.killRate * 100).toFixed(1)}%`);
      for (const x of r.rows) console.log(`    ${x.kind === 'one' ? '単体' : '全体'} ${x.type} ${x.key}  大賢者${x.dk == null ? ' -' : (x.dk * 100).toFixed(0)}%  いちばん${(x.worst * 100).toFixed(0)}%  さいだい${(x.max * 100).toFixed(0)}%  ${x.n}回`);
    }
  } else {
    const { spawn } = await import('node:child_process');
    const runs = process.argv[5] ? process.argv[5].split(',') : RUNS18, jobs = bosses.flatMap((boss) => runs.map((run) => ['one', String(N), boss, run])), out = [];
    await Promise.all(Array.from({ length: Number(process.env.PAR || 1) }, async () => {
      while (jobs.length) {
        const args = jobs.shift();
        await new Promise((done) => {
          const ch = spawn(process.execPath, [...process.execArgv, process.argv[1], ...args], { env: process.env });
          let t = '';
          ch.stdout.on('data', (d) => (t += d));
          ch.stderr.on('data', (d) => process.stderr.write(d));
          ch.on('close', () => { try { out.push(JSON.parse(t.trim().split('\n').pop())); } catch { console.error('bad', args.join(' '), t.slice(-300)); } done(); });
        });
      }
    }));
    for (const boss of bosses) {
      console.log(`■ ${nameOf(boss)}（${boss}・Lv${LV9[boss]}・${N}回）`);
      for (const run of runs) {
        const r = out.find((x) => x.boss === boss && x.run === run);
        if (r) console.log(`  ${run.padEnd(11)} 勝率 ${String(Math.round(r.rate * 100)).padStart(3)}%（勝ち${(r.sec / 60).toFixed(1)}分）${r.text}`);
      }
    }
  }
}
