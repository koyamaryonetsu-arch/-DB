// バトルエンジン（リアルタイム・ターン制）
//
// ・ひとりひとりに「こうどうゲージ」があり、すばやさが 高いほど はやく たまる
// ・ゲージが たまった キャラクターから コマンドを えらんで こうどうする
// ・コマンドを えらんでいる あいだも 時間は すすむ（ウェイトモードを のぞく）
// ・こうどうの えんしゅつ中は ゲージが とまる（メッセージが よめるように）
//
// サーバー（家族サーバー）でも ブラウザ（ひとりモード）でも おなじ コードが うごく

import { fightLevel } from './level-cap.js'; // 家族と 一緒の 時の 今の 強さの レベル
import { worn } from './worn.js';
import { fdHeld, fdDamage, fdPhase, fdPub } from './battle-fd.js'; // 家族ダンジョン
import { makeRng } from './rng.js';
// 第53回 D: 色ちがいの 仲間の 絵（data/variants.js）
import { colorMon } from './data/variants.js';
import { ABILITIES, ELEMENT_ORDER, ELEMENT_NAMES } from './data/abilities.js';
// 第114回 A1班: お気に入りの 数（1セット 16こ）
import { favCap } from './favorites.js';
// 推理（deduce）で ねらう 属性（第26回の 探ていの 技）
import { deduceElement } from './data/abilities-jobs6.js';
import { HIRAMEKI, hiraChance, hiraRatio } from './data/hirameki.js';
import { hiraSoonOf } from './hira-soon.js';
// 合体技（2人・3人・4人。battle-dual.js）
import { TEMPO, syncTempo, readyFirst, startGauges, turnActs } from './battle-tempo.js';
import { actLock, fullLock, flowOk, flowSteps, foeRest, foeTurn, foeActs } from './battle-pace.js';
import { optionsFor, validateDual, startDual, checkWaits, waitStillOk, fireWait, endWait, releasePartners, answerDual, endInvite, performDual, partnersOf, dualHurt, dualRecharged } from './battle-dual.js';
import { MONSTERS } from './data/monsters.js';
// 第110回 T班: 時代ごとの 敵の 強さの 倍率（data/era-r110.js）
import { eraOn, eraScale } from './data/era-r110.js';
import { ITEMS } from './data/items.js';
import { JOBS } from './data/jobs.js';
import { computeStats, learnedAbilities, jobPower, mpCost, weaponOk, comboAllowed, hiraAllowed, battleAbilityOk } from './stats.js';
// 第110回 P班: 職業レベルの ボーナスの 見えない 値（job-bonus.js）
import { SPELL_CRIT_MULT } from './job-bonus.js';
import { decideMonster, decideAlly, normTactic } from './ai.js';
import { ENEMY_RATES, strengthenEnemy } from './data/difficulty.js';
// 第4章の しかけ（まぼろしの分身・月の鏡・そうびしたまま 使う 道具）
import { setupMirage, mirageHit, mirageVanish, mirageDown, mirageSync, mirageRemake, ch4ItemCheck, ch4UseItem, mirrorSnap } from './battle-ch4.js';
import { gearFxActor, gearAfterAttack, gearRegen, gearCounterNote, gearUseCheck, gearUse, attackMods, atkWkOf } from './battle-gearfx.js';
// 第88回: 作品の 品の とどく 広さ・そろい（パーティー）（battle-r88.js）
import { reachFor, falloffCat, multiAttackLine, applyPartySets } from './battle-r88.js';
// 第88回 G13班: ふんばる・百味ビーンズ・スーパースター（battle-r88.js）
import { r88Endure, r88BattleStart, r88ActEnd, r88StatusBlock } from './battle-r88.js';
// 第4章 Step 6 の 砂に もぐる（ねらえない。battle-ch4.js）
import { scoldBlock } from './battle-c14b.js';
import { shareBlock } from './battle-c14d.js';
import { burrowStart, burrowWarn, burrowBlock, hiddenFrom } from './battle-ch4.js';
import { shownEquipKey } from './look-equip.js';
// 第4章 Step 7 の 砂の底の神殿と モルガナ（呪文を はね返す・鏡写し・水の衣・大波・水のろう・水の守りの歌・鏡のうつし身。battle-temple.js）
import { setupTemple, templeTurnStart, prisonTurn, reflectSpell, templeEffect, templeEst, templeDamage, templeKill, templePub, templeSnap } from './battle-temple.js';
// 第5章 Step 2 の 星の塔と 星の番人アルゴス（見通しの目。battle-ch5.js）
import { towerTurnStart, foreseeCheck, towerEffect, towerKill, towerPub } from './battle-ch5.js';
// 第5章 Step 4 の ガイアイーター（多部位の 戦い。battle-gaia.js）
import { setupGaia, gaiaDamage } from './battle-gaia.js';
// 第5章 Step 5 の ノクトの影（職業の まね・合体技の よやくを こわす。battle-nocto.js）
import { setupNocto, noctoDamage } from './battle-nocto.js';
// 第5章 Step 6・7 の ノクト（1回目）と 大地の神殿の 魔物（地われ・手をのばす・HP半分で 終わる・まもる・おこる。battle-earth.js）
import { setupEarth, earthDamage, earthStop, riftTurn, reachOk, reach } from './battle-earth.js';
// 第5章 Step 9 の ノクト（本気）と 魔王ソリトゥス（3つの 段階・ひとりにする・よびかける・家族の きずな技。battle-final.js）
import { setupFinal, finalDamage, finalPhase, finalCmdOk, finalCmd, aloneBlock } from './battle-final.js';
// 第5章 Step 8 の 影の城の 3人の まぼろし（はじめの ことば・水かさ・風のかべ。battle-phantom.js）
import { setupPhantom, phantomDamage, phantomEst } from './battle-phantom.js';
// 第2部 第6章 Step 1・2 の サンドクロック（砂が落ちきると…）・ギアドン（まき戻し）。battle-ch6.js
import { setupCh6, ch6Damage } from './battle-ch6.js';
// 第2部 第6章 Step 6: ゼンマイの 2だんめ（歯車・文字ばんの 針。battle-tokei6.js）
import { tokei6Phase } from './battle-tokei6.js';
// 第33回: 3年B組の担任は 学校の 仲間が いると 技が 強く なる（battle-r33.js）
import { classmateMult } from './battle-r33.js';
// 第51回 C3: 幻の職業の しかる・消す・装備の 作りかえ・観客（battle-phantom-c.js）と 戦いの 天気（battle-weather.js）
import { phantomCEffect, phantomCDamage } from './battle-phantom-c.js';
import { weatherMult, weatherTick, weatherSnap, skillWeather } from './battle-weather.js';
import { skyDamage } from './battle-sky.js';
// 第66回 C班: 会長の 黄金のボディーガード（お金で 守る）・働き方改革の星の 定時の 回復（battle-r66c.js）
import { goldGuard, r66cTurnStart } from './battle-r66c.js';
// 第37回 A: サファラ闘技場の 王者の しかけ（属性の よろい。battle-arena.js）
import { setupArena, arenaDamage } from './battle-arena.js';
// 第33回: 男の子の 美少女戦士・セーラームーンは タキシード仮面ふうの 技の 名前・セリフ・えんしゅつ（強さは おなじ）
import { abilityFor, isMasc, dualMasc } from './ability-label.js';
// 第48回: 大技（ax_〜）の 時間（ためて はなつ あいだ つぎの 行動を まつ。shared/ax-time.js）
import { axMarkEvent } from './ax-time.js';
import { DUAL_TECHS } from './data/dual.js';
// 第38回 C: バフ・デバフ・かばう は 行動の 回数で 切れる・じわじわ回復は 行動の はじめに（buff-acts.js）
import { BUFF_ACTS, renewLeft, leftOf, REGEN_SKILL, REGEN_BASE } from './buff-acts.js';
export { BUFF_ACTS } from './buff-acts.js';
import { bossDmgRate } from './data/boss-r38.js';
// 第50回 D4: 上の 職業の 技ほど 補助が 長く・2だんかい・回復が 多い（skill-tier.js。ev.tier に 入れて つかう）
import { skillMods, evMods } from './skill-tier.js';
// 第51回 F: 幻の職業の 記録（家族の キャラの 技の タグの 回数・ダメージ・回復・会心。c.feat → world/phantom.js の addFeats）
import { abilityTags, newFeat, BIG_HIT } from './data/phantom.js';
// 第51回 C1: 幻の職業の 物理の 技（仲間の 数・ためた 気・影分身で 強く なる。battle-phantom-a.js）
import { phantomAPhys } from './battle-phantom-a.js';
// 第119回 R8: ためた 気で ドラゴンボールの 技 ぜんぶが 強く なる・気の 札（battle-ki.js）
import { kiAbility, kiPub } from './battle-ki.js';
// 第51回 C2: 幻の職業の 先読み・バリア・二重呪文・剣気（battle-r51b.js）
import { r51bEffect, r51bPerform, r51bAfterCast, barrierDamage, kenkiCrit, kenkiMult, kenkiGain, r51bPub } from './battle-r51b.js';
// 第66回 A: ポケモンマスターの 仲間の 魔物と いっしょの 技（monPal。battle-r66a.js）
import { r66aMonPal } from './battle-r66a.js';
// 第72回: 元気玉（みんなの HPを 少しずつ 集める。battle-genki.js）
import { genkiAct } from './battle-genki.js';
// 第66回 E2: セーブと ロード（ゲームの神）・楽天ポイント（楽天ゴールド・ブラックカードマン）。battle-r66e2.js
import { r66e2Effect, cardPtMult } from './battle-r66e2.js';
// 第82回 B班: YAIBA の 系統の 玉がえ・きょだい化・雷神の守り・四つ玉斬り（battle-r82b.js）
import { r82bPhys, r82bEffect, r82bTurnStart, r82bElement, r82bDamage, r82bPub, tamaBlock } from './battle-r82b.js';
import { sameNameOff, offList } from './cmd-off.js';
// 第82回 A: 犬夜叉の 系統（ようかい化・おすわり！・風の技・ばくりゅうは。battle-r82a.js）
import { r82aTurnStart, r82aEffect, r82aPhysMult, r82aDamage, r82aResolve, r82aPub } from './battle-r82a.js';
// 第83回 B班: ぬ〜べ〜の 系統（生徒を 守る・おにの手・おふだ・体をはって守る・生徒たちの声。battle-r83b.js）
import { r83bTurnStart, r83bCover, r83bEffect, r83bPhysMult, r83bMagicMult, r83bDamage, r83bShieldCut, r83bPub } from './battle-r83b.js';
// 第83回 A班: 封神演義の 系統（作戦・強化ふうじ・太極図・先読みの策・軍師の号令・ほう神計画。battle-r83a.js）
import { r83aEffect, r83aTurnStart, r83aDamage, r83aBuffBlock, r83aSpeed, r83aPub } from './battle-r83a.js';
// 第84回 B班: らんま1/2 の 系統（水と お湯の すがた・飛竜しょう天は・かけひき・敵前だい逃亡・心の水。battle-r84b.js）
import { r84bTurnStart, r84bPhys, r84bEffect, r84bPhysMult, r84bEva, r84bSpeed, r84bDamage, r84bResolve, r84bPub, r84bTaunt } from './battle-r84b.js';
// 第84回 A班: 幽☆遊☆白書の 系統（れい丸の 数・1回だけ 立ち上がる・仲間のために。battle-r84a.js）
import { r84aPhys, r84aPhysMult, r84aEffect, r84aTurnStart, r84aRise, r84aPub, reiOk, reiReason } from './battle-r84a.js';
// 第85回 B班: 烈火の炎の 系統（火竜をよぶ・まどかの けっかい・るいの まぼろし・晴れで 炎が 強い・姫を守る忍び。battle-r85b.js）
import { r85bTurnStart, r85bEffect, r85bEva, r85bDamage, r85bCut, r85bFloor, r85bPub } from './battle-r85b.js';
// 第85回 A班: スレイヤーズの 系統（となえる・大砲の 呪文・ギガ・スレイブ・ラグナ・ブレード・とう賊たいじ・早口。battle-r85a.js）
import { r85aLocked, r85aMagic, r85aEffect, r85aTurnStart, r85aAfter, r85aDamage, r85aPub, LOCK_REASON as R85A_LOCK } from './battle-r85a.js';
// 第3部 第1章 第1幕: 星の子の ほのかな光（味方が みんな 動いた あと）・ともしび・がめんへ（battle-c9a.js）
import { c9aAfter, c9aPub, c9aSnap, c9aHealMul } from './battle-c9a.js';
// 第3部 第1章 第2幕: 暗い 所の 魔物の「見えにくい」（スピカの てらすで 消える。battle-c9b.js）
import { c9bEva } from './battle-c9b.js';
import { c18Block, c18Chosen, c18Hold, c18Needle } from './battle-c18.js'; // 第6部
// 第3部 第1章 第4幕: おかし（動けない・受ける ダメージが ふえる。魔人ムウの おかしビーム。battle-c9d.js）
import { c9dTaken, c9dIncap } from './battle-c9d.js';
// 第3部 第2章 第1幕: のぼせた・きのこ・炎で あつく なる・カビで 回復が へる（battle-c10a.js）
import { c10Stuck, c10aIncap, c10aTaken, c10aHealTo } from './battle-c10a.js';
// 第92回 第3便: 前ぶれの 間は、えらぶ 人を 待つ（battle-tell.js）
import { tellHold } from './battle-tell.js';
import { isTalkEvent, talkBegin, talkAfter, talkHold, talkRead, talkJoin } from './battle-talk.js';
// 第86回 B班: 幻の職業 天下一の格闘王（れい丸・しょう天は・カウンターで れい丸が もどる）・混とんの大軍師（みんなでとなえる・太極・ギガ・スレイブ。battle-r86b.js）
import { r86bEffect, r86bMagic, r86bResolve, r86bPub } from './battle-r86b.js';
// 第86回 A班: 幻の職業 2つ（人とようかいのかけ橋〈ためた力・自動で かばう・きずなの力・人とようかいのきずな〉・竜神の剣士〈2つの 属性の 剣〉。battle-r86a.js）
import { r86aTurnStart, r86aCover, r86aEffect, r86aPhys, r86aElement, r86aPhysMult, r86aDamage, r86aMark, r86aCut, r86aStore, r86aResolve, r86aPub } from './battle-r86a.js';
// 第88回 G3班: まぼろしの回廊の ライバルの 大技（battle-rival-fx-r88.js）
import { rivalSigEffect } from './battle-rival-fx-r88.js';
// 第88回 M1班: 魔王の ひらめき技 天地魔闘の構え（受ける ダメージ 半分・手刀の 反撃・とける 時に 火の 鳥）
import { r88mTurnStart, r88mEffect, r88mMark, r88mCut, r88mNote, r88mResolve, r88mPub } from './battle-r88m.js';
// 第88回 G15班: 呪文を はね返す・動けなく する・光魔のつえ・まじんのかなづち（battle-r88-dq.js）
import { r88dqEffect, r88MirrorSpell, r88dqAcc, r88dqAfterAttack } from './battle-r88-dq.js';
// 第88回 G17班: 服従のてんびん（魔力くらべ）・鏡れん華の そろい（2人だけ。battle-r88-fr.js）
import { r88frEffect, applyPairSets } from './battle-r88-fr.js';
// 第88回 G16班: オボンのみ・いのちのたま（battle-r88-pokemon.js）
import { r88pkActEnd } from './battle-r88-pokemon.js';
// 第88回 G19班: 変装のマスク（battle-r88-g19.js）
import { r88DodgeTake } from './battle-r88-g19.js';
// 第87回 A班: 呪文・回復の 魔力の 伸び（味方は 頭打ちの あとも 3分の 1 の 速さで のびる。pow-scale.js）
import { powScaleFor } from './pow-scale.js';
// 第114回 A2班: 技の 個性（型・場面）と 弱点の しるし（skill-identity.js・data/master-r114.js）
import { typeMult, sceneMult, capScene, skillMark, wkToken, ATK_KEY, LUCK_CHANCE } from './skill-identity.js';
// 第134回 B1: 何回も 当たる 攻撃の 文を 1体ずつ まとめる
import { hitMark, missLine, takeHitLead, mergeHits, shiftHits } from './battle-hits.js';
// 第134回 B1: 次の 行動に 効く 状態（分身・力ため など）の 文と 札
import { stateR134Pub, chargeLine, chargeUsedLine, calcPhysCharge, chantIsSpell, chantWord, isBunshinName } from './battle-state-r134.js';

// 第31回: きずなゲージ・きずな技（ミナデイン）は なくなった（ミナデインは 合体技に。data/dual.js の dt_minadein）
// 合体技の 2人の 強さの 合わせかた（dualProxy）: 強い ほうの 強さ ＋ 弱い ほうの この わりあい
export const DUAL_MIX = 0.5;
// 合体技の 強さ・さそいを まつ 時間は battle-dual.js
export { DUAL_POWER, DUAL_ASK_MS } from './battle-dual.js';
const COMBO_WINDOW = 6000;
const LETTERS = 'ABCDEFGH';

// ───────────── バフ・デバフの かさねがけ ─────────────
// 同じ つよさを もう一度 上げる（下げる）と 2だんかいめ（効き目が 2倍）。それより 上は かさならない（のこりの 回数だけ もどる）
// 第38回 C: 時間では なく、かかった 人が BUFF_ACTS 回 行動したら 切れる（left … のこりの 回数。ずっと つづく ものは Infinity）
export const BUFF_STACK = 2;
// base … 1回ぶんの 倍率（1.3 など。下げる ときは 0.75 など）、lv … だんかい
// （大防御の ような とても 強い こうかは、2だんかいめで ふえる ぶんを ひかえめに: 上げる ときは +0.5、下げる ときは −0.25 まで）
export function stackMult(base, lv) {
  if (lv <= 1) return base;
  return base >= 1 ? Math.min(1 + (base - 1) * lv, base + 0.5) : Math.max(0.25, 1 - (1 - base) * lv, base - 0.25);
}
// map（c.buffs か c.debuffs）の st に base の こうかを かさねる。もどりち: { lv, max }（max … もう かさならなかった）
// left … のこりの 行動の 回数（かけ直すと left に もどる。ずっと つづく こうかに かさねた ときは ずっと）
// n … 1回で 上げる だんかい（第50回 D4: 超級職・伝説の 技は 2。skill-tier.js）
export function stackBuff(map, st, base, left = BUFF_ACTS, n = 1) {
  const cur = map[st];
  // 前より 強い こうかなら そちらを もとに する（上げる ときは 大きい ほう、下げる ときは 小さい ほう）
  const b0 = cur?.base ?? cur?.mult;
  const keep = b0 !== undefined && (base >= 1 ? b0 >= base : b0 <= base);
  const b = keep ? b0 : base;
  const was = cur ? (cur.lv || 1) : 0;
  const lv = Math.min(BUFF_STACK, was + n);
  // のこりは 長い ほう（伝説の 技の 5回の あとに 基本職の 技を かけ直しても へらない）
  const rest = Number.isFinite(cur?.left) ? cur.left : 0;
  map[st] = { mult: stackMult(b, lv), base: b, lv, left: Math.max(renewLeft(cur, left), rest) };
  return { lv, max: was >= BUFF_STACK };
}

// 合体技を 出す 2人の 力を 合わせた かげ: 攻撃力・魔力・回復魔力は「強い ほう ＋ 弱い ほうの 半分」
// （2人の つよさ・かけている バフも そのまま 合わせる。強い 2人ほど 強い 合体技に なる）
export function dualProxy(c, p) {
  const proxy = Object.create(c);
  const mix = (x, y) => Math.round(Math.max(x || 0, y || 0) + Math.min(x || 0, y || 0) * DUAL_MIX);
  // 攻撃力は バフ・デバフを ふくめた 強さで 合わせる（effAtk）。合わせた あとに もう一度 かからない ように バフは けす
  proxy.atk = mix(effAtk(c), effAtk(p));
  proxy.mag = mix(c.mag, p.mag);
  proxy.healPow = mix(c.healPow, p.healPow);
  proxy.buffs = { ...c.buffs, atk: undefined };
  proxy.debuffs = { ...c.debuffs, atk: undefined };
  proxy.charge = 1;
  return proxy;
}

// 戦いの 速さ（ゲージと エフェクト）と 文字の 速さ。5だん。まんなかが ふつう（前の 版より すこし ゆっくり）
export const BATTLE_SPEEDS = [0.6, 0.75, 0.85, 1, 1.25];
export const TEXT_SPEEDS = [0.55, 0.7, 0.8, 1, 1.25];
export const DEFAULT_BATTLE_SPEED = 0.85;
export const DEFAULT_TEXT_SPEED = 0.8;
// 第118回 R2（M5。家族の 答え）: ウェイト（選ぶ 間は 止まる）は はじめから ON。
//   設定で 自分で 切りかえた ことの ある 人（battleSettings.waitSet）だけ その 値。まだの 人・新しい キャラは ON
//   （前の セーブの wait: false は「さわって いない」と 見分けが つかない ので ON に なる）。docs/plan-r118-trim.md
export const waitOn = (bs) => (bs && bs.waitSet ? !!bs.wait : true);
// 第118回 R4（家族の 答え「家族では 止めない」）: 人が 動かす 家族の キャラ（kind 'player'。酒場の 仲間・魔物の 仲間・ゲストは 数えない）が
//   2人 以上 いる 戦いは「家族の 戦い」。ウェイトの 設定に かかわらず 選ぶ 間も ゲージが たまる（止めない）。
//   1人の 時だけ ウェイトの 設定（waitOn）が きく。とちゅう参加・馬車への 入れかえで 人数が かわれば その 時から かわる。
//   list … 戦いの 味方（サーバーの Battle の allies・画面の combatants の どちらでも。side・kind・controller・fled を 見る）
export const familyFight = (list) => {
  let n = 0;
  for (const a of list || []) if (a.side === 'ally' && a.kind === 'player' && a.controller && !a.fled) n++;
  return n >= 2;
};
// セーブの 設定を 今の 形に（前の 版の「ふつう」1 は 新しい ふつうに）
export function normBattleSettings(bs = {}) {
  const near = (list, v, d) => (Number.isFinite(v) ? list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)) : d);
  const v2 = bs.sv === 2;
  return {
    speed: v2 ? near(BATTLE_SPEEDS, bs.speed, DEFAULT_BATTLE_SPEED) : (bs.speed && bs.speed < 1 ? 0.75 : bs.speed > 1 ? 1.25 : DEFAULT_BATTLE_SPEED),
    textSpeed: near(TEXT_SPEEDS, bs.textSpeed, DEFAULT_TEXT_SPEED),
  };
}

// 敵の 呪文・息・回復は 数が きまっているので、みかたの HP の のび（レベルでは ひかえめ）に あわせて よわめる
export function enemyFixedScale(c) {
  if (c?.side !== 'enemy' || !c.species) return 1;
  return clamp(1 - 0.016 * ((c.lv || 1) - 4), 0.7, 1);
}

// ───────────── 第110回 P班: 職業レベルの ボーナスの 見えない 値（job-bonus.js。味方の jb）─────────────
// 回復量: 自分の 呪文（spellHeal）・特技（skillHeal）で 回復した 時（道具は 入らない）
export function jbHealMul(c, ev) {
  const a = c?.jb && ev?.ability && ev.id === c.id ? ABILITIES[ev.ability] : null;
  if (!a) return 1;
  return 1 + ((a.kind === 'spell' || a.spellLike ? c.jb.spellHeal : c.jb.skillHeal) || 0);
}
// 弱点を ついた 時の ダメージ（属性の 効きが 1.2 いじょう。ふつうの 攻撃・技・呪文の ダメージの 計算で。きずな技 など 決まった ダメージには かけない）
export function jbWeak(c, t, element) {
  const w = c?.jb?.weak || 0;
  if (!w || !element || element === 'phys' || c.side === t?.side || (t?.resist?.[element] ?? 1) < 1.2) return 1;
  return 1 + w;
}
// 行動ごとの MP回復（最大MPの わりあい。はしたは つぎの 行動に もちこす）
export function jbMpRegen(c) {
  const r = c?.jb?.mpRegen || 0;
  if (!r || !c.alive || c.side !== 'ally' || c.mp >= c.maxMp) return;
  c.jbMp = (c.jbMp || 0) + c.maxMp * r;
  const n = Math.floor(c.jbMp);
  if (n <= 0) return;
  c.jbMp -= n;
  c.mp = Math.min(c.maxMp, c.mp + n);
}

// ───────────── こうどうゲージの はやさ ─────────────
// すばやさの 差は「すこしだけ」効く（すばやさ 15 と 45 で 約1.2倍。素早い 人ばかりが 動く ことに ならない）
//   ゲージが たまる 時間 = base ÷（すばやさの 倍率 × ピオリムなどの 倍率）
//   すばやさの 倍率 = (すばやさ ÷ ref) の power じょう（すばやさ 30 で 1）
//   ピオリムなどは すばやさとは べつに 倍率で かける（buff: 1.35 → 約1.25倍、0.7 → 約0.8倍）
//   第138回: 戦いの 中では、みんなの へいきんの 速さを もとに 差だけを 縮める（いちばん 速い 人と 遅い 人で 約1.17倍 まで。battle-tempo.js）
//   head: たたかいの はじめの ゲージ（みんなの へいきんが 速い 戦いほど 少し 早く 始まる）
//   boss: ボスの ゲージの 速さ（ボスは 2回 動いたり 強い 技が あるので すこし ゆっくり。monsters の speed で うわがき できる）
export const ATB = { base: 3300, ref: 30, power: 0.17, buff: 0.72, head: 20, headMax: 12, boss: 0.7 };

export function agiFactor(agi) {
  return Math.pow(Math.max(1, agi || 0) / ATB.ref, ATB.power);
}

// すばやさ いがいの はやさの 倍率（ピオリム・ボスの とくべつな 速さ など）
export function speedMult(c) {
  // 第110回 P班: 職業レベルの ボーナスの 行動ゲージの はやさ（job-bonus.js）
  return liveMult(c) * (1 + (c?.jb?.speed || 0));
}
// 職業ボーナス いがい（戦いの とちゅうで かわる 物。差を 縮めない）
function liveMult(c) {
  let m = c?.speed || 1;
  if (c?.buffs?.agi) m *= 1 + (c.buffs.agi.mult - 1) * ATB.buff;
  if (c?.debuffs?.agi) m *= 1 - (1 - c.debuffs.agi.mult) * ATB.buff;
  // 第6章 Step 3・4: ペンデュラの 時のふりこ（左右で 速さが かわる・時止めは 0。battle-road.js）
  m *= c?.tmul ?? 1;
  // 第83回 A班: 速攻の 作戦（battle-r83a.js）
  m *= r83aSpeed(c);
  // 第84回 B班: 水の すがた（battle-r84b.js）
  m *= r84bSpeed(c);
  return m;
}

// ゲージが たまるまでの じかん（ミリびょう。戦いの 速さの 設定を かける まえ）
export function fillTime(agi, mult = 1) {
  return ATB.base / (agiFactor(agi) * mult);
}

// 1ミリびょうで たまる ゲージ（100で まんたん）
//   c.tempo … 戦いの みんなと ならした 速さ（battle-tempo.js。ない 時・ボスは もとの 速さ）
export function atbRate(c) {
  return c.tempo > 0 ? 100 * c.tempo * liveMult(c) / ATB.base : 100 / fillTime(c.agi, speedMult(c));
}
// もとの 速さ（素早さ × 職業ボーナス）
const baseTempo = (c) => agiFactor(c.agi) * (1 + (c.jb?.speed || 0));
const headOf = (f) => clamp(ATB.head * (f - 0.8), 0, ATB.headMax);

// つよさの 画面の「約〇びょうごとに 順番が 来る」（戦いの 速さの 設定も かける）
export function turnSeconds(agi, battleSpeed = DEFAULT_BATTLE_SPEED) {
  return fillTime(agi) / 1000 / (battleSpeed || 1);
}

// ───────────── ぶきで かわる ふつうの 攻撃の 相手 ─────────────
// ムチ: えらんだ 敵の グループ（えらんだ 1体から じゅんに）。ブーメラン: 敵全体（左から じゅんに）
// 2体め いこうは ダメージが へる（会心は 1体ずつ きまる）
export const WEAPON_REACH = { whip: 'group', boomerang: 'enemies' };
export const REACH_FALLOFF = {
  whip: [1, 0.85, 0.7, 0.55, 0.45],
  boomerang: [1, 0.8, 0.65, 0.5, 0.4],
};
export function attackReach(weaponCat) {
  return WEAPON_REACH[weaponCat] || 'enemy';
}
// i 体めの ダメージの 倍率（0 から かぞえる）
export function reachFalloff(weaponCat, i) {
  const f = REACH_FALLOFF[weaponCat];
  return f ? f[Math.min(i, f.length - 1)] : 1;
}

const STATUS_NAMES = {
  sleep: 'ねむり', paralyze: 'マヒ', confuse: '混乱', blind: 'マヌーサ', silence: 'マホトーン', poison: '毒', okashi: 'おかし', nobose: 'のぼせ', kinoko: 'きのこ',
};

export class Battle {
  constructor(opts = {}) {
    this.id = opts.id || 'b' + Math.floor(Math.random() * 1e9);
    this.rng = opts.rng || makeRng();
    this.hooks = opts.hooks || {};
    this.time = 0; // たたかいの 時間（えんしゅつ中は すすまない）
    this.lock = 0;
    this.queue = [];
    this.events = [];
    this.combatants = [];
    // ためした 属性（'まもの|属性'）。たたかいの あとで 図鑑に のこす
    this.tried = new Set();
    this.over = false;
    this.result = null;
    this.pendingEnd = null;
    this.speed = opts.speed || 1;
    this.textSpeed = opts.textSpeed || 1;
    this.wait = !!opts.wait;
    // 第105回: 会話の イベントで 読み終わりを 待つ（家族が 遊ぶ 戦いだけ。テスト・はかる 道具は 待たない。shared/battle-talk.js）
    this.talkWait = !!opts.talkWait;
    this.talk = null;
    this.talkSeq = 0;
    // 第143回: フィールドの 天気（ふつうの 魔物との 戦いだけ。sky … 少しだけ 効く 天気・skyLook … 絵。battle-sky.js）
    this.sky = opts.sky || null;
    this.skyLook = opts.skyLook || null;
    this.canFlee = opts.canFlee !== false;
    this.boss = !!opts.boss;
    // 呪文が ふうじられた 場所（第4章 Step 4 の 王家のピラミッド 2階）: みかたも 敵も 呪文が 使えない（特技・道具は 使える）
    this.noSpells = !!opts.noSpells;
    // 第87回 D班: この 戦いで もう 出した 1度だけの 合体技（ミナデイン。battle-dual.js の onceUsed）。戦いの 中だけ
    this.dualUsed = new Set();
    this.bg = opts.bg || 'grass';
    this.bgm = opts.bgm || 'battle';
    this.combo = { count: 0, actor: null, element: null, time: -99999 };
    this.fleeBonus = 0;
    // 合体技の さそい（家族が こたえるのを まっている もの）
    this.invites = new Map();
    this.inviteSeq = 0;
    this.gaugeTimer = 0;
    this.poisonTimer = 0;
    this.killed = [];
    this.fledEnemies = [];
    this.nextId = 1;
    this.turnCount = 0;
    // なかまが こうどうした 回数（ワンパンチで おわった たたかいは 職業の 修行が 半分。world/battles.js）
    this.allyActs = 0;
    this.preemptive = opts.preemptive || null;
    for (const a of opts.allies || []) this.addAlly(a);
    applyPartySets(this); // 第88回: そろい（パーティーで つけた 数）
    applyPairSets(this); // 第88回 G17班: そろい rule 'pair'（つけた 2人だけ。battle-r88-fr.js）
    r88BattleStart(this); // 第88回 G13班: 百味ビーンズ
    this.enemyMod = opts.enemyMod || null; // 敵の 強さを かえる（宝の洞窟）
    // 設定の「敵の強さ」（1・1.2・1.5・2倍。data/difficulty.js）。とちゅうで 来る 魔物にも かける
    this.enemyRate = ENEMY_RATES.includes(opts.enemyRate) ? opts.enemyRate : 1;
    // 第110回 T班: 第1部・第2部の ボスと フィールドの 魔物の 倍率を かけるか（第3部の ボス戦・人の いない 戦いは かけない。data/era-r110.js）
    this.eraOn = eraOn(this.allies, opts.enemies, MONSTERS, !!opts.boss);
    this.addEnemies(opts.enemies || []);
    // 第38回 C: バフが 3回行動に なった ぶん、強い ボスの ダメージを 少し へらす（data/boss-r38.js）
    this.bossDmg = bossDmgRate(opts.enemies);
    // 鏡のうつし身・水の衣・水の守りの歌（battle-temple.js）
    setupTemple(this, opts);
    setupGaia(this);
    setupNocto(this);
    setupEarth(this);
    setupFinal(this);
    setupArena(this);
    // まぼろしの分身（おなじ 魔物の 1体だけが 本物。battle-ch4.js）
    setupMirage(this);
    // 影の城の まぼろし: はじめの ことば・水かさ（battle-phantom.js）
    setupPhantom(this);
    // 第6章の ボス: 砂・大歯車（battle-ch6.js）
    setupCh6(this);
    this.initAtb();
  }

  // ───────────── さんかしゃ ─────────────
  addAlly(init) {
    const c = allyFromCharacter(init.char, init);
    c.id = 'a' + this.combatants.filter((x) => x.side === 'ally').length;
    c.slot = this.combatants.filter((x) => x.side === 'ally').length;
    this.combatants.push(c);
    return c;
  }

  // たたかいの とちゅうから なかまが かけつける
  joinAlly(init) {
    const c = this.addAlly(init);
    c.atb = this.rng.float(0, 40);
    talkJoin(this, c.controller); // 第105回: とちゅうから 来た 人は 今の 会話を 見て いない（待たない）
    this.emit({ t: 'msg', lines: [`${c.name}がかけつけた！`], joined: [pub(c)], dur: 900 });
    return c;
  }

  // 馬車の 仲間と 入れかわる: outId の 人は 戦いから ぬけ（fled・out）、init の 人が おなじ 場所に 入る
  // （メッセージは よびだす がわ。world/wagon.js）
  swapAlly(outId, init) {
    const t = this.get(outId);
    if (!t || t.side !== 'ally' || t.fled) return null;
    this.queue = this.queue.filter((q) => q.id !== t.id);
    Object.assign(t, { fled: true, out: true, ready: false, queued: false, defending: false, cover: null });
    const c = this.addAlly(init);
    c.slot = t.slot;
    c.atb = this.rng.float(0, 40);
    return c;
  }

  addEnemies(list) {
    // list: ['pururin', 'pururin', 'goblin']
    const counts = {};
    for (const sp of list) counts[sp] = (counts[sp] || 0) + 1;
    const used = {};
    for (const e of this.combatants) if (e.side === 'enemy') used[e.species] = (used[e.species] || 0) + 1;
    const added = [];
    for (const sp of list) {
      const m = enemyFromSpecies(sp);
      if (this.enemyMod) this.enemyMod(m);
      if (this.eraOn) eraScale(m);
      // 第110回 T班: 第3部の ボスの ダメージの 倍率（dmgK）が 人数の 表の 時は、この 戦いの 人数で 1つに 決める（dmgKFor）
      if (m.dmgK && typeof m.dmgK === 'object') m.dmgK = dmgKFor(m.dmgK, this.allies);
      // 第110回 T班: 人数で かわる 速さの 倍率（data/boss-r110.js の spdK。ひとりの 時は ボスを おそく など）
      if (m.spdK && typeof m.spdK === 'object') m.speed = (m.speed || 1) * dmgKFor(m.spdK, this.allies);
      // 敵の 強さ（ハードなど）: はじめの 魔物も、仲間を呼ぶ・ボスが 呼んだ 手下も おなじ 倍率
      if (this.enemyRate > 1) strengthenEnemy(m, this.enemyRate);
      const total = (counts[sp] || 0) + (used[sp] || 0);
      const idx = used[sp] || 0;
      used[sp] = idx + 1;
      if (total > 1) {
        m.letter = LETTERS[idx % LETTERS.length];
        m.name = m.baseName + m.letter;
      }
      m.id = 'e' + (this.nextId++);
      m.slot = this.combatants.filter((x) => x.side === 'enemy').length;
      this.combatants.push(m);
      added.push(m);
    }
    // あとから きた なかまと なまえを そろえる
    for (const sp of Object.keys(used)) {
      const same = this.combatants.filter((x) => x.side === 'enemy' && x.species === sp);
      if (same.length > 1) {
        same.forEach((m, i) => {
          if (!m.letter) {
            m.letter = LETTERS[i % LETTERS.length];
            m.name = m.baseName + m.letter;
          }
        });
      }
    }
    return added;
  }

  initAtb() {
    // 第138回: 素早い 人から 順に 番が 来る。運は 速さの ほうに 少しだけ（battle-tempo.js）
    const luck = this.combatants.map((c) => { const r = this.rng.float(-1, 1); c.tluck = r * TEMPO.luck; return r; });
    syncTempo(this, baseTempo);
    const start = new Map(startGauges(this, TEMPO.head + headOf(this.tempoMean || 1)));
    this.combatants.forEach((c, i) => {
      c.atb = c.head18 ? -c.head18 : start.get(c) ?? TEMPO.head + headOf(agiFactor(effAgi(c))) + luck[i] * TEMPO.bossLuck; // head18 … 第6部の ボスの、最初の 一手だけの おくれ（battle-c18.js）
      if (this.preemptive === 'ally' && c.side === 'ally') c.atb = 100;
      if (this.preemptive === 'enemy' && c.side === 'enemy') c.atb = 100;
      if (c.atb >= 100) c.atb = 99.9;
    });
  }

  // 馬車に もどった 人（fled）は のぞく
  get allies() { return this.combatants.filter((c) => c.side === 'ally' && !c.fled); }
  get enemies() { return this.combatants.filter((c) => c.side === 'enemy' && !c.fled); }
  aliveAllies() { return this.allies.filter((c) => c.alive); }
  aliveEnemies() { return this.enemies.filter((c) => c.alive); }
  get(id) { return this.combatants.find((c) => c.id === id); }
  humans() { return this.allies.filter((c) => c.controller && !c.auto); }
  // 第118回 R4: 家族の 戦い（人が 動かす 家族の キャラが 2人 以上）か。家族の 戦いは ウェイトで 止めない（familyFight）。
  //   魔物の 闘技場の その場の 対戦（2人の 人が 戦う）は いつも 家族の 戦い（world/monarena-live.js の MonLiveBattle）
  family() { return familyFight(this.allies); }
  // 今 ウェイトが きいて いるか（設定が ON で、家族の 戦い で ない）
  waitNow() { return this.wait && !this.family(); }

  // 第48回の 大技（shared/ax-time.js）: 男の子の 版・合体技・2回目を 見て ev.fx.ax と ev.extraLock
  axMark(c, ev) {
    if (!ev.fx) return null;
    const masc = ev.dual ? dualMasc(DUAL_TECHS[ev.dual.id], (ev.dual.m || [ev.dual.a, ev.dual.b]).map((id) => this.get(id))) : isMasc(c);
    return axMarkEvent(ev, c, { masc, used: this.axUsed || (this.axUsed = new Set()), speed: this.speed });
  }

  // ───────────── イベント ─────────────
  emit(ev) {
    // 第105回: 会話の イベント（せりふ・場面）に しるし（ev.talk … 番号）。talkWait の 戦いは 読み終わりを 待つ（shared/battle-talk.js）
    // 第134回 B1: 何回も 当たった 文を 1体ずつ まとめる（行動の 時間は まとめる 前の 行の 数。battle-hits.js）
    if (ev.hitMarks || ev.hitLead !== undefined) mergeHits(ev);
    if (ev.t === 'act' || ev.t === 'msg') {
      if (isTalkEvent(ev, this)) talkBegin(this, ev);
      else {
        if (ev.talk === false) delete ev.talk;
        talkAfter(this);
      }
    }
    this.events.push(ev);
  }
  // 第105回: 読み終わった（その 人。seq … 読んだ 会話の 番号）
  talkRead(who, seq) { talkRead(this, who, seq); }
  flush() {
    const e = this.events;
    this.events = [];
    return e;
  }

  // ───────────── じかんを すすめる ─────────────
  tick(dtReal) {
    if (this.over) return this.flush();
    // 第105回: 会話の 読み終わりを 待って いる 間は 何も すすめない（ゲージ・どく・前ぶれ・合体技の さそい・時間。battle-talk.js）
    if (this.talk && talkHold(this)) return this.flush();
    const dt = dtReal * this.speed;
    // 合体技の さそいは リアル時間で まつ（えんしゅつ中も へる）
    if (this.invites.size && !this.hold18) {
      for (const inv of [...this.invites.values()]) {
        inv.remaining -= dtReal;
        if (inv.remaining <= 0) this.endInvite(inv, '時間切れ');
      }
    }
    if (this.lock > 0) {
      this.lock -= dtReal;
      if (this.lock > 0) return this.flush();
      this.lock = 0;
    }
    if (this.pendingEnd) {
      this.endBattle(this.pendingEnd);
      return this.flush();
    }
    // 第6部: ほころびの 針の 場面（家族 みんなの ボタン。その間 戦いは 止まる。さそいの 時間も。battle-c18c.js）
    if (this.hold18 && c18Hold(this, dtReal, pub)) return this.flush();
    if (this.queue.length) {
      this.executeNext();
      return this.flush();
    }
    // ウェイトモード: だれかが コマンドを えらんでいる あいだは とまる
    // 第118回 R4: 家族の 戦い（人が 動かす 家族の キャラが 2人 以上）は ウェイトの 設定に かかわらず 止めない（waitNow）
    const fam = this.family();
    const choosing = this.wait && !fam && this.humans().some((h) => h.alive && h.ready);
    // 第92回 第3便: 前ぶれの 間は、えらぶ 人を 待つ（battle-tell.js）
    // 第118回 R2（M5）: 1人の 戦いは 前ぶれ待ちを ウェイトに まとめた。ウェイト ON なら 上の choosing で 止まる（べつの 待ちは ない）。
    //   ウェイト OFF でも、しくみの ある ボスの 前ぶれ（b.tell）の 間は ウェイトと 同じに 止まる（かぎりは ない）
    // 第118回 R4: 家族の 戦いは R2 より 前の 形（1つの まどに つき TELL_HOLD_MAX まで。tellAll の ボスは 味方も、ほかは 敵の ゲージだけ 止める）
    const hold = tellHold(this, dtReal, choosing, fam);
    if (!choosing && !hold) {
      this.advance(dt);
      // 第135回 F5: だれも 選んで いない 間は ゲージを 早送り（同じ きざみを もう 1回。動く じゅんばんは かわらない。battle-pace.js）
      for (let n = flowSteps(this); n > 0 && flowOk(this); n--) this.advance(dt);
    }
    else if (hold && fam && !this.tellAll) this.advance(dt, true);
    this.gaugeTimer += dtReal;
    if (this.gaugeTimer >= 200) {
      this.gaugeTimer = 0;
      this.emitGauges();
    }
    return this.flush();
  }

  // えんしゅつの じかん: エフェクトは 戦いの 速さ、文字は 文字の 速さで
  pace(fxMs, lineMs, lines, min = 0) {
    return Math.round(Math.max(min / this.speed, fxMs / this.speed + (lineMs * lines) / this.textSpeed));
  }

  emitGauges() {
    const g = {};
    for (const c of this.combatants) if (c.alive && !c.fled) g[c.id] = Math.round(c.atb * 10) / 10;
    this.emit({ t: 'g', g });
  }

  advance(dt, hold = false) {
    this.time += dt;
    // バフ・デバフ・かばう・じわじわ回復は 行動の 回数で 数える（第38回 C。executeNext の actStart・actEnd）
    // どく（4びょうごと）
    this.poisonTimer += dt;
    if (this.poisonTimer >= 4000) {
      this.poisonTimer = 0;
      const lines = [];
      const upd = [];
      for (const c of this.combatants) {
        if (!c.alive || !c.status.poison) continue;
        const d = Math.max(1, Math.min(c.side === 'ally' ? 12 : 20, Math.floor(c.maxHp / 12)));
        c.hp = Math.max(0, c.hp - d);
        lines.push(c.side === 'ally' ? `${c.name}は毒で${d}のダメージを受けた！` : `${c.name}は毒で${d}のダメージ！`);
        if (c.hp <= 0) lines.push(...this.kill(c));
        upd.push(pub(c));
      }
      if (lines.length) {
        this.emit({ t: 'msg', lines, upd, fx: { type: 'poison' } });
        this.lock = this.pace(500, 300, lines.length);
        this.checkEnd();
      }
    }
    // ゲージ
    syncTempo(this, baseTempo);
    for (const c of readyFirst(this.combatants, dt, atbRate)) {
      // 合体技の よやくで まっている 人は ゲージが すすまない（ダメージで みだれて ためなおしている 間は すすむ。battle-dual.js）
      if (!c.alive || c.fled || c.ready || c.queued || (c.waitDual && !c.waitDual.slow) || c.dualHold) continue;
      if (c.fd && fdHeld(this, c, dt, pub)) continue; // 家族ダンジョンの 主が 目を 回して いる（battle-fd.js）
      // 前ぶれの 間に 人が えらんで いる（battle-tell.js）
      if (hold && c.side === 'enemy') continue;
      c.atb += atbRate(c) * dt;
      if (c.atb >= 100) {
        c.atb = 100;
        // 第135回 F6: 味方の 番が 来る 前に、敵だけが つづけて 動きすぎない（職業クエストの ボス。battle-pace.js の foeRest）
        if (foeRest(this, c)) continue;
        if (dualRecharged(this, c)) continue;
        // 合体技を よやくして まっている 仲間が いれば、この 番で いっしょに 出す
        if (c.dualTarget && this.fireWait(this.get(c.dualTarget), c)) continue;
        this.onReady(c);
      }
    }
    // 砂に もぐった 敵の 前ぶれ「砂がもり上がった…！」（battle-ch4.js）
    burrowWarn(this, pub);
    // 合体技の よやく
    this.checkWaits();
  }

  onReady(c) {
    const acts = c.actEach ? turnActs(c) : foeActs(this, c); // この 番に 動く 回数（職業クエストの ボスは、さいしょの 味方の 番までは 1回。battle-pace.js）
    foeTurn(this, c);
    // ねむり・まひ・水のろう・地われ（のみこまれ）・おかし（battle-c9d.js）は じゅんばんが とばされる
    if (c.status.sleep || c.status.paralyze || c.status.prison || c.status.rift || c.status.okashi || c10Stuck(c)) {
      this.enqueue(c, { type: 'incapacitated' });
      return;
    }
    if (c.side === 'enemy') {
      for (let i = 0; i < acts; i++) this.enqueue(c, { type: 'ai' }, i === acts - 1);
      return;
    }
    if (c.controller && !c.auto && !c.status.confuse) {
      c.ready = true;
      this.emit({ t: 'ready', id: c.id });
      return;
    }
    this.enqueue(c, { type: 'ai' });
    this.emit({ t: 'queued', id: c.id });
  }

  enqueue(c, cmd, last = true) {
    c.queued = true;
    c.ready = false;
    this.queue.push({ id: c.id, cmd, last });
  }

  // プレイヤーの コマンド
  command(actorId, cmd, controller) {
    const c = this.get(actorId);
    if (cmd?.type === 'needle18') return c18Needle(this, c, controller); // 第6部: 倒れて いる 人・番で ない 人も 押せる
    if (!c || !c.alive || this.over) return { ok: false, reason: 'no' };
    if (controller !== undefined && c.controller !== controller) return { ok: false, reason: 'notyours' };
    // 前の 版の きずな技（なくなった）
    if (cmd?.type === 'bondJoin') return { ok: false, reason: 'no' };
    if (cmd?.type === 'dualAnswer') return this.answerDual(actorId, cmd);
    // 合体技の よやくを やめる
    if (cmd?.type === 'dualCancel') {
      if (!c.waitDual) return { ok: false, reason: 'no' };
      this.endWait(c, null);
      return { ok: true };
    }
    if (!c.ready) return { ok: false, reason: 'notready' };
    const v = this.validate(c, cmd);
    if (!v.ok) return v;
    // 合体技に さそっていた ときは、とりやめて ほかの コマンドに
    if (c.inviting) {
      const inv = this.invites.get(c.inviting);
      if (inv) this.endInvite(inv, 'やめた');
    }
    if (cmd.type === 'dual') return this.startDual(c, cmd);
    // 見通しの目に 読まれている 人の 防御は、じゅんばんに ならべて たしかめる（battle-ch5.js）
    if (cmd.type === 'defend' && !c.foresee) {
      c.ready = false;
      c.atb = 0;
      c.defending = true;
      // 防御も 1回の 行動（じわじわ回復・バフの のこり。第38回 C）
      const ev = { t: 'act', id: c.id, name: '防御', lines: [], upd: [], fx: { type: 'defend', actor: c.id } };
      const held = this.heldEffects(c);
      this.actStart(c, ev);
      // 第83回 B班: 防御も 自分の 番（おにの手が 強く なり HP が へる・体をはって守る が おわる。battle-r83b.js）
      r83bTurnStart(this, c, ev);
      // 第83回 A班: 身を 守るのも 1回の 行動（先読みの策・ほう神計画の のこり。battle-r83a.js）
      r83aTurnStart(this, c, ev);
      // 第84回 B班: 身を 守るのも 1回の 行動（心の水・敵前だい逃亡・かまえ。battle-r84b.js）
      r84bTurnStart(this, c, ev);
      // 第84回 A班: 仲間のために・立ち上がった あとの 力の のこり（battle-r84a.js）
      r84aTurnStart(this, c, ev);
      // 第85回 B班: 身を 守るのも 1回の 行動（まどかの けっかい・るいの まぼろしの のこり。battle-r85b.js）
      r85bTurnStart(this, c, ev);
      // 第85回 A班: 身を 守るのも 1回の 行動（となえた 力の のこり。battle-r85a.js）
      r85aTurnStart(this, c, ev);
      // 第86回 A班: 身を 守るのも 1回の 行動（人とようかいのきずなの 2だん目・きずなの力の のこり。battle-r86a.js）
      r86aTurnStart(this, c, ev);
      // 第88回 M1班: 天地魔闘の構えが とける（さいごに 攻撃して きた 敵に 火の 鳥。battle-r88m.js）
      r88mTurnStart(this, c, ev);
      ev.lines.push(`${c.name}は身を守っている。`);
      r85aAfter(this, c, ev);
      this.lastCmd = cmd; // 第3部 第2章 第1幕: あつさ（battle-c10a.js）
      c9aAfter(this, c, ev); // 第3部 第1章 第1幕: 星の子の ほのかな光
      if (ev.postLines) ev.lines.push(...ev.postLines);
      delete ev.postLines;
      this.actEnd(c, held, ev);
      ev.upd = [...new Set([c, ...ev.upd])].map((x) => (x.id ? pub(x) : x));
      this.emit(ev);
      return { ok: true };
    }
    this.enqueue(c, cmd);
    this.emit({ t: 'queued', id: c.id });
    if (this.c18) c18Chosen(this, cmd, pub); // 第6部
    return { ok: true };
  }

  setAuto(actorId, on) {
    const c = this.get(actorId);
    if (!c) return;
    c.auto = !!on;
    if (c.auto && c.inviting) {
      const inv = this.invites.get(c.inviting);
      if (inv) this.endInvite(inv, 'やめた');
    }
    // 合体技に さそわれていた 人が オートに した: 参加する（オートの 仲間は すぐ 参加する）
    if (c.auto && c.invited) this.answerDual(c.id, { invite: c.invited, ok: true });
    if (c.auto && c.ready) {
      c.ready = false;
      this.onReady(c);
    }
    this.emit({ t: 'auto', id: c.id, auto: c.auto });
  }

  // コマンドが つかえるか
  validate(c, cmd) {
    if (!cmd || !cmd.type) return { ok: false, reason: 'bad' };
    // 第6部: いまは 選べない しかけの 命令・両手が ふさがって いる 人（battle-c18b.js・battle-c18c.js）
    const no18 = this.c18 && c18Block(this, cmd, c);
    if (no18) return { ok: false, reason: no18 };
    switch (cmd.type) {
      case 'attack': case 'defend': return { ok: true };
      case 'flee':
        if (!this.canFlee) return { ok: false, reason: '逃げられない！' };
        return { ok: true };
      case 'ability': {
        const a = ABILITIES[cmd.id];
        if (!a || !c.abilities.includes(cmd.id)) return { ok: false, reason: 'まだ覚えていない' };
        if (a.effect.type === 'mahouken') return { ok: false, reason: 'bad' };
        if (a.kind === 'combo' && !comboAllowed(c.penChar, cmd.id)) return { ok: false, reason: '今の職業では使えない' };
        if (!weaponOk(a, c.weaponCat)) return { ok: false, reason: '武器が合わない' };
        // フィールドだけの 呪文・かくれた 技（コマンドに 出す 技と おなじ きまり。stats.js の battleAbilityOk）
        if (!battleAbilityOk(c.penChar, cmd.id, c.weaponCat)) return { ok: false, reason: '戦いでは使えない' };
        if (this.noSpells && spellSealed(a)) return { ok: false, reason: SEALED_REASON };
        // 第85回 A班: 大砲の 呪文は 先に となえる（battle-r85a.js）
        if (r85aLocked(c, a)) return { ok: false, reason: R85A_LOCK };
        if (mpCost(c.penChar, cmd.id) > c.mp) return { ok: false, reason: 'MPが足りない' };
        // 第84回 A班: れい丸が 足りない（battle-r84a.js）
        if (!reiOk(c, a)) return { ok: false, reason: reiReason(c, a) };
        // 第119回 R8: 玉がえは YAIBA の 職業の 時 だけ（battle-r82b.js）
        if (tamaBlock(c, a)) return { ok: false, reason: tamaBlock(c, a) };
        return { ok: true };
      }
      case 'mahouken': {
        if (!c.abilities.includes('mahouken')) return { ok: false, reason: 'まだ覚えていない' };
        if (this.noSpells) return { ok: false, reason: SEALED_REASON };
        if (!comboAllowed(c.penChar, 'mahouken')) return { ok: false, reason: '今の職業では使えない' };
        const sp = ABILITIES[cmd.spell], sk = ABILITIES[cmd.skill];
        if (!sp?.attackSpell || !sk?.sword || !c.abilities.includes(cmd.spell) || !c.abilities.includes(cmd.skill)) return { ok: false, reason: 'bad' };
        if (!weaponOk({ weapon: 'blade' }, c.weaponCat)) return { ok: false, reason: '剣が必要' };
        if (mpCost(c.penChar, cmd.spell) + mpCost(c.penChar, cmd.skill) > c.mp) return { ok: false, reason: 'MPが足りない' };
        return { ok: true };
      }
      case 'item': {
        // 月の鏡・そうびしたまま 使う 道具（battle-ch4.js）
        const special = ch4ItemCheck(this, c, cmd.id) || gearUseCheck(this, c, cmd.id); // 第64回 ⑥c: 装備の「使う」効果
        if (special) return special;
        const it = ITEMS[cmd.id];
        if (!it || it.type !== 'use' || !it.battle) return { ok: false, reason: '使えない' };
        if (this.hooks.hasItem && !this.hooks.hasItem(c, cmd.id)) return { ok: false, reason: '持っていない' };
        return { ok: true };
      }
      case 'dual': return validateDual(this, c, cmd);
      // 手をのばす（地われ・のみこまれ の 仲間を 助ける。battle-earth.js）
      case 'reach': return reachOk(this, c, cmd);
      // よびかける（ひとりの 仲間を もどす）・家族の きずな技（ソリトゥスの 第3段階。battle-final.js）
      case 'call': case 'bond': return finalCmdOk(this, c, cmd);
      default: return { ok: false, reason: 'bad' };
    }
  }

  // ───────────── こうどうの じっこう ─────────────
  executeNext() {
    const q = this.queue.shift();
    const c = this.get(q.id);
    if (!c || !c.alive || c.fled) {
      if (c) c.queued = false;
      if (q.cmd?.type === 'dual') this.releasePartners(q.cmd);
      return;
    }
    if (q.last) {
      c.queued = false;
      c.defending = false;
    }
    let cmd = q.cmd;
    // ねむりが ダメージで さめていたら ふつうに こうどうできる
    if (cmd.type === 'incapacitated' && !c.status.sleep && !c.status.paralyze && !c.status.prison && !c.status.rift && !c.status.okashi && !c10Stuck(c)) {
      if (c.controller && !c.auto) {
        c.queued = false;
        c.ready = true;
        this.emit({ t: 'ready', id: c.id });
        return;
      }
      cmd = { type: 'ai' };
    }
    const ev = { t: 'act', id: c.id, lines: [], upd: [], fx: null };
    this.cur = ev;
    this.turnCount++;
    // 行動の はじめ: じわじわ回復。この 行動の 前から かかっている バフ・デバフ・かばう を おぼえる（おわりに 1回 へらす。第38回 C）
    // 合体技は いっしょに 出す 仲間も 1回 行動した ことに なる
    const actors = [c, ...(q.cmd?.type === 'dual' ? partnersOf(q.cmd).map((id) => this.get(id)).filter((x) => x && x !== c) : [])];
    const held = actors.map((x) => this.heldEffects(x));
    this.actStart(c, ev);
    // 第82回 A: ばくりゅうはの かまえが とける・ようかい化の はじまりと おわり（battle-r82a.js）
    r82aTurnStart(this, c, ev);
    // 第84回 B班: 飛竜しょう天はの かまえが とける・心の水・敵前だい逃亡・いかりの のこり・天気で すがたが かわる（battle-r84b.js）
    r84bTurnStart(this, c, ev);
    // 第85回 B班: まどかの けっかい・るいの まぼろしの のこり（battle-r85b.js）
    r85bTurnStart(this, c, ev);
    // 第86回 A班: 人とようかいのきずなの 2だん目（ためた力の 風）・きずなの力の のこり（battle-r86a.js）
    r86aTurnStart(this, c, ev);
    // 第88回 M1班: 天地魔闘の構えが とける（さいごに 攻撃して きた 敵に 火の 鳥。battle-r88m.js）
    r88mTurnStart(this, c, ev);
    // 反撃の構えは つぎの 自分の 番で とける
    if (c.stance) {
      c.stance = null;
      ev.lines.push(`${c.name}は、反撃の構えをといた。`);
      ev.upd.push(c);
    }
    // 呪文を はね返す 光が 消える など（battle-temple.js）
    templeTurnStart(this, c, ev);
    towerTurnStart(this, c, ev, cmd);
    // 第51回 C3: 天気の のこり（かけた 側の 行動で へる。battle-weather.js）
    weatherTick(this, c, ev);
    // 第66回 C班: 働き方改革の星は 定時で 休んで 回復（battle-r66c.js）
    r66cTurnStart(this, c, ev);
    // 第82回 B班: きょだい化・雷神の守りの のこり（battle-r82b.js）
    r82bTurnStart(this, c, ev);
    // 第83回 B班: おにの手（番ごとに 強く なり HP が へる）・体をはって守る の おわり（battle-r83b.js）
    r83bTurnStart(this, c, ev);
    // 第83回 A班: 先読みの策・強化ふうじ・守りの旗の のこり・作戦が とぎれる（battle-r83a.js）
    r83aTurnStart(this, c, ev);
    // 第84回 A班: 仲間のために・立ち上がった あとの 力の のこり（battle-r84a.js）
    r84aTurnStart(this, c, ev);
    // 第85回 A班: となえた 力の のこり・ねむり・マヒ・呪文ふうじで 消える（battle-r85a.js）
    r85aTurnStart(this, c, ev);
    if (cmd.type === 'incapacitated') {
      this.doIncapacitated(c, ev);
    } else {
      if (c.side === 'ally') this.allyActs++;
      // こんらん
      let confused = false;
      if (c.status.confuse) {
        const s = c.status.confuse;
        s.turns--;
        if (s.turns <= 0) {
          delete c.status.confuse;
          ev.lines.push(`${c.name}は正気にもどった！`);
        } else {
          confused = true;
          ev.lines.push(`${c.name}は混乱している！`);
          const pool = this.combatants.filter((x) => x.alive && x !== c && !x.fled && !hiddenFrom(c, x));
          cmd = { type: 'attack', target: this.rng.pick(pool)?.id, confused: true };
        }
      }
      if (!confused && cmd.type === 'ai') {
        cmd = c.side === 'enemy' ? decideMonster(this, c) : decideAlly(this, c);
        // 第84回 B班: かけひきで おこった 敵は、おこらせた 人を ねらいやすい（前ぶれの 大技は かえない。battle-r84b.js）
        if (c.side === 'enemy') cmd = r84bTaunt(this, c, cmd);
      }
      // 遊び人は ときどき かってに 遊びだす（にげる・合体技の ときは まじめ）
      const goof = !confused && c.side === 'ally' && cmd.type !== 'flee' && cmd.type !== 'dual' ? (JOBS[c.job]?.passive?.goof || 0) : 0;
      if (goof && ABILITIES.js_asobu && this.rng.chance(goof)) {
        ev.name = '遊ぶ';
        ev.goof = true;
        ev.lines.push(`${c.name}は遊んでいる！`);
        this.applyAbility(c, ABILITIES.js_asobu, {}, ev, 1);
      } else {
        this.actCmd = cmd; // 第3部 第2章 第2幕: ねらった 相手（まぼろしの シロフクロウ。battle-c10b.js）
        this.perform(c, cmd, ev);
      }
      this.resolveCounters(ev);
      // 第88回 M1班: 天地魔闘の構えの 手刀の 反撃（battle-r88m.js）
      r88mResolve(this, ev);
      // 第82回 A: ばくりゅうはで 受けとめた 力を 風で 返す（battle-r82a.js）
      r82aResolve(this, ev);
      // 第86回 B班: れい丸・しょう天は（れい丸を のせた 竜巻）・カウンターが 決まると 格闘王の れい丸が もどる（r84bResolve より 先。battle-r86b.js）
      r86bResolve(this, ev);
      // 第84回 B班: 飛竜しょう天はの かまえに 当たった 人が 竜巻で やり返す（battle-r84b.js）
      r84bResolve(this, ev);
      // 第86回 A班: のせた ためた力は 0 に もどる（battle-r86a.js）
      r86aResolve(this, ev);
      this.tickStatus(c, 'blind', ev);
      this.tickStatus(c, 'silence', ev);
    }
    // 第85回 A班: 3回 動いたら となえた 力が 消える（battle-r85a.js）
    r85aAfter(this, c, ev);
    this.lastCmd = cmd; // 第3部 第2章 第1幕: あつさ（battle-c10a.js）
    c9aAfter(this, c, ev); // 第3部 第1章 第1幕: 星の子の ほのかな光（battle-c9a.js）
    if (ev.postLines) ev.lines.push(...ev.postLines);
    delete ev.postLines;
    // 行動の おわり: バフ・デバフ・かばう の のこりを 1回 へらす（合体技は 出した 仲間も）
    actors.forEach((x, i) => { if (i === 0 || ev.dual?.m?.includes(x.id)) this.actEnd(x, held[i], ev); });
    // 合体技が 出なかった（混乱した など）: 相手を もとに もどす
    if (q.cmd?.type === 'dual' && !ev.dual) this.releasePartners(q.cmd);
    // てきが うごいたら れんけいは とぎれる
    if (c.side === 'enemy') this.combo = { count: 0, actor: null, element: null, time: -99999 };
    if (q.last || ev.forceLast) {
      c.queued = false;
      c.atb = ev.atbAfter ?? 0;
    }
    if (c.mpRegen && c.alive && c.side === 'ally') c.mp = Math.min(c.maxMp, c.mp + c.mpRegen); // レア装備: 行動ごとの MP回復
    jbMpRegen(c); // 第110回 P班: 職業レベルの ボーナスの 行動ごとの MP回復（最大MPの わりあい。job-bonus.js）
    gearRegen(this, c, ev); // 第64回 ⑥c: れん金の いやし
    r88ActEnd(this, c, ev); // 第88回 G13班: スーパースターの のこり
    r88pkActEnd(this, c, ev); // 第88回 G16班: オボンのみ・いのちのたま（battle-r88-pokemon.js）
    if (!ev.upd.includes(c)) ev.upd.push(c);
    ev.upd = [...new Set(ev.upd)].map((x) => (x.id ? pub(x) : x));
    // 第48回の 大技: ためて はなつ 時間だけ ev.extraLock を のばす（2回目は ため 半分。ev.fx.ax で クライアントに つたえる）
    // 第138回: 同じ 形の 文を まとめて、大技は 絵の 間に 文を すすめる（battle-pace.js の fullLock）
    const plan = this.axMark(c, ev);
    const full = fullLock(this, c, ev, plan);
    // 第135回 F5: 軽い 行動（ふつうの 攻撃・ミス・小さい 呪文や 回復）の 後の 間は 短く（battle-pace.js）
    this.lock = plan ? full : actLock(this, c, ev, full);
    ev.dur = this.lock;
    delete ev.extraLock;
    delete ev.atbAfter;
    delete ev.tier;
    this.emit(ev);
    this.cur = null;
    this.checkEnd();
    // 戦いの さいごの 行動は 今までの 長さ（読んでから 終わる）
    if (this.pendingEnd && this.lock < full) this.lock = ev.dur = full;
  }

  doIncapacitated(c, ev) {
    // 水のろうに とじこめられている（battle-temple.js）
    if (c.status.prison) return prisonTurn(this, c, ev);
    // 地われに 落ちている・のみこまれている（battle-earth.js）
    if (c.status.rift) return riftTurn(this, c, ev);
    // おかし（魔人ムウの おかしビーム。battle-c9d.js）
    if (c.status.okashi && c9dIncap(this, c, ev)) return;
    // のぼせた・きのこ（battle-c10a.js）
    if (c10Stuck(c) && c10aIncap(this, c, ev)) return;
    if (c.status.sleep) {
      const s = c.status.sleep;
      s.turns--;
      if (s.turns <= 0) {
        delete c.status.sleep;
        ev.lines.push(`${c.name}は目を覚ました！`);
        ev.atbAfter = 60;
      } else ev.lines.push(`${c.name}はねむっている。`);
      ev.name = 'ねむり';
      ev.fx = { type: 'sleep', actor: c.id };
    } else if (c.status.paralyze) {
      const s = c.status.paralyze;
      s.turns--;
      if (s.turns <= 0) {
        delete c.status.paralyze;
        ev.lines.push(`${c.name}の体のしびれが取れた！`);
        ev.atbAfter = 60;
      } else ev.lines.push(`${c.name}は体がしびれて動けない！`);
      ev.name = 'マヒ';
      ev.fx = { type: 'paralyze', actor: c.id };
    }
  }

  tickStatus(c, st, ev) {
    const s = c.status[st];
    if (!s || !c.alive) return;
    s.turns--;
    if (s.turns <= 0) {
      delete c.status[st];
      const msg = {
        blind: `${c.name}のまぼろしが消えた！`,
        silence: `${c.name}の呪文の封印が解けた！`,
      }[st];
      if (msg) ev.lines.push(msg);
    }
  }

  perform(c, cmd, ev) {
    // 見通しの目に 読まれた 種類の 行動（battle-ch5.js）
    if (foreseeCheck(this, c, cmd, ev)) return;
    // 名探てい王に 先読みされた 敵（battle-r51b.js）
    if (r51bPerform(this, c, cmd, ev)) return;
    // 敵が みんな 砂の 中に もぐっている（ねらえない。battle-ch4.js）
    if (burrowBlock(this, c, cmd, ev)) return;
    // 第4部 第3章 第2幕: 大皿を かばって いる 間に なぐると しかられる（battle-c14b.js）
    if (this.c14b && scoldBlock(this, c, cmd, ev)) return;
    // 第4部 第3章 第4幕: わける 番は もう 戦わない（battle-c14d.js）
    if (this.c14d && shareBlock(this, c, cmd, ev)) return;
    // ためてから 出す 大技（ai.js の decideMonster が big を つける）。天才しせつ管理者が いると ダメージが へる（foreseeCut）
    if (cmd.big && c.side === 'enemy') ev.big = true;
    const cast = (tmpl, t) => tmpl.replaceAll('{a}', c.name).replaceAll('{t}', t ? t.name : '');
    switch (cmd.type) {
      case 'attack': {
        // ふつうの 攻撃も 回数を かぞえる（ひらめきの もと）
        if (c.side === 'ally' && !cmd.confused) {
          this.countUse(c, '@atk');
          const hid = this.rollHirameki(c, '@atk', cmd);
          if (hid) {
            this.doHirameki(c, hid, cmd, ev);
            break;
          }
        }
        ev.name = cmd.confused ? '混乱' : '攻撃';
        // 第115回: 弱点の しるしの きろく（たたかうで 当てた 敵の 種類。noteWk。混乱の 時は つけない）
        if (c.side === 'ally' && !cmd.confused) ev.wk = ATK_KEY;
        // ムチ（グループ）・ブーメラン（全体）
        const reach = cmd.confused || c.side !== 'ally' ? 'enemy' : reachFor(c) || attackReach(c.weaponCat);
        if (reach !== 'enemy') {
          this.multiAttack(c, cmd, ev, reach);
          break;
        }
        ev.lines.push(`${c.name}の攻撃！`);
        const t = this.resolveTarget(c, 'enemy', cmd.target);
        this.pushCoverMsg(ev);
        if (!t) break;
        ev.fx = { type: 'attack', actor: c.id, targets: [t.id], weapon: c.weaponCat, weaponId: c.weaponId || undefined, side: c.side };
        // 第65回: れん金の 属性の 力・キラー（ふつうの 攻撃の 属性と 倍率。battle-gearfx.js）
        const gm = attackMods(c, t);
        const dmg = this.physHit(c, t, { mult: gm.mult, acc: r88dqAcc(c) }, ev, gm.element); // G15班: まじんのかなづちは 外れやすい
        if (c.onHit && t.alive) this.tryStatus(c, t, { status: c.onHit.status, chance: c.onHit.chance, turns: [2, 3] }, ev, 1);
        gearAfterAttack(this, c, t, dmg, ev, true); // 第64回 ⑥c: れん金の 効果（追撃・HP吸収・MP吸収）
        r88dqAfterAttack(this, c, ev); // 第88回 G15班: 光魔のつえは 攻撃の たびに MPが へる
        this.afterDamage(c, ev, 'phys');
        break;
      }
      case 'defend': {
        c.defending = true;
        ev.lines.push(`${c.name}は身を守っている。`);
        ev.fx = { type: 'defend', actor: c.id };
        break;
      }
      case 'flee': {
        if (!this.canFlee) {
          ev.lines.push('しかし逃げられない！');
          break;
        }
        const pa = avg(this.aliveAllies().map(effAgi));
        const ea = avg(this.aliveEnemies().map(effAgi));
        const chance = clamp(0.55 + (pa - ea) / 100 + this.fleeBonus, 0.25, 0.95);
        ev.lines.push(`${c.name}たちは逃げ出した！`);
        // sureFlee … かならず にげられる（第139回 幻の主。encounters の sureFlee。world/battles.js の setup）
        if (this.sureFlee || this.rng.chance(chance)) {
          ev.fx = { type: 'flee' };
          this.pendingEnd = { outcome: 'flee' };
        } else {
          this.fleeBonus += 0.12;
          ev.lines.push('しかし回り込まれてしまった！');
        }
        break;
      }
      case 'item': this.useItem(c, cmd, ev); break;
      case 'mahouken': this.doMahouken(c, cmd, ev); break;
      case 'dual': this.performDual(c, cmd, ev); break;
      case 'reach': reach(this, c, cmd, ev); break;
      case 'call': case 'bond': finalCmd(this, c, cmd, ev); break;
      case 'ability': {
        // 使う 人 むけの 技（男の子の 美少女戦士・セーラームーンは 名前・セリフ・えんしゅつが かわる。ability-label.js）
        const a = abilityFor(cmd.id, c);
        if (!a) break;
        ev.name = a.name;
        ev.ability = cmd.id;
        const isSpell = a.kind === 'spell' || a.spellLike;
        // MP
        const cost = c.side === 'ally' ? mpCost(c.penChar, cmd.id) : (a.kind === 'monster' ? 0 : (a.mp || 0));
        const targets = this.targetsFor(c, a, cmd);
        const firstTarget = ['enemy', 'group', 'ally', 'deadAlly'].includes(a.target) ? targets[0] : null;
        // 使った 回数を かぞえて、ひらめきの チャンス（ふうじられて いない・MP が たりる とき）
        if (c.side === 'ally' && !(isSpell && (c.status.silence || this.noSpells)) && cost <= c.mp) {
          this.countUse(c, cmd.id);
          const hid = this.rollHirameki(c, cmd.id, cmd);
          if (hid) {
            this.doHirameki(c, hid, cmd, ev);
            break;
          }
        }
        // 第114回 A2班: 弱点の しるしの きろく（この 技で 当てた 敵の 種類。noteWk。ひらめいた 時は つけない）
        if (c.side === 'ally') ev.wk = cmd.id;
        ev.lines.push(cast(a.cast || `{a}は${a.name}を使った！`, firstTarget));
        this.pushCoverMsg(ev);
        if (isSpell && this.noSpells) {
          ev.lines.push('しかし呪文の力が、吸い込まれてしまった！');
          ev.fx = { type: 'fizzle', actor: c.id };
          break;
        }
        if (isSpell && c.status.silence) {
          ev.lines.push('しかし呪文はふうじこめられている！');
          ev.fx = { type: 'fizzle', actor: c.id };
          break;
        }
        if (cost > c.mp) {
          ev.lines.push('しかしMPが足りない！');
          break;
        }
        c.mp -= cost;
        // 技の ランクの こうか（職業の ある 人だけ。skill-tier.js）
        if (c.side === 'ally') ev.tier = { by: c.id, ...skillMods(c.penChar, cmd.id) };
        if (a.weapon && c.side === 'ally' && !weaponOk(a, c.weaponCat)) {
          ev.lines.push('しかし武器が合わずうまくいかなかった！');
          break;
        }
        // 職業レベルの 威力（第118回 R1: 転職の ペナルティは なくした）
        const pen = { powMult: c.side === 'ally' ? jobPower(c.penChar, cmd.id) : 1 };
        // 光っている 敵・鏡写し: 呪文を はね返す（battle-temple.js）
        if (reflectSpell(this, c, a, cmd, ev, pen.powMult, targets)) break;
        // 第88回 G15班: シャハルの鏡・天空のたての 光の かべが 敵の 呪文を はね返す（battle-r88-dq.js）
        if (r88MirrorSpell(this, c, a, cmd, ev, pen.powMult, targets)) break;
        const pow = pen.powMult * classmateMult(this, c);
        this.applyAbility(c, a, cmd, ev, pow, targets);
        // 第114回 A2班: 反動（次の 番が おそい・うでが いたむ。自分は たおれない）
        this.idnRecoil(c, a, ev);
        // 第51回: 天候をあやつる者の 技は 空も かえる（battle-weather.js）
        skillWeather(this, c, a, ev);
        // 大魔導王の 二重呪文（battle-r51b.js）
        r51bAfterCast(this, c, a, ev, pow, (p) => this.applyAbility(c, a, cmd, ev, p, this.targetsFor(c, a, cmd)));
        break;
      }
      default:
        ev.lines.push(`${c.name}は様子を見ている。`);
    }
    // 第114回 A2班: 使った 回数（同じ 戦いで 使う たびに・つづけて 使う たびに）・はじめの 番（skill-identity.js の 場面）
    if (c.side === 'ally') this.idnAfterAct(c, cmd.type === 'ability' ? cmd.id : `@${cmd.type}`);
  }

  // ───────────── 第114回 A2班: 技の 個性（型・場面）と 弱点の しるし（skill-identity.js）─────────────
  // 型・場面の ある 技の しるし（味方の 技だけ。idnOff … 道具で 前の 計算と くらべる 時）
  idnOf(c, eff) {
    return c?.side === 'ally' && eff?.idn && this.idnOff !== true ? eff.idn : null;
  }
  // 型の ための ようす（生きて いる 仲間の 数）
  idnState(c) {
    return { allyN: this.sideOf(c, true).filter((x) => x.alive && !x.fled).length };
  }
  // 場面の 倍（idnOff === 'scene' … 場面を 見ない。物さしの「ふつうの 時」を はかる）
  idnScene(c, t, idn, opts = {}) {
    if (this.idnOff === 'scene') return 1;
    const mates = this.sideOf(c, true).filter((x) => x !== c && !x.fled);
    const allyLow = mates.length ? Math.min(...mates.map((x) => (x.alive && x.maxHp > 0 ? x.hp / x.maxHp : 0))) : 1;
    const k = this.combo;
    const chainOn = !!(k?.actor && k.actor !== c.id && this.time - k.time <= COMBO_WINDOW);
    const foes = this.sideOf(c, false).filter((x) => x.alive && !x.fled);
    const s = { enemies: foes.length, allyLow };
    // 第117回 S班: 前ぶれ（omen）・仲間の 数（alone）・職業の 系統（party）・運（luck）
    if (idn.scene === 'omen') s.omen = foes.some((x) => x.telegraph);
    if (idn.scene === 'alone') s.allyN = this.idnState(c).allyN;
    if (idn.scene === 'party') s.families = new Set(this.sideOf(c, true).filter((x) => x.alive && !x.fled).map((x) => (x.monster || !JOBS[x.job] ? 'monster' : JOBS[x.job].family))).size;
    const lucky = idn.scene === 'luck' && !opts.estimate && this.rng.chance(LUCK_CHANCE);
    return sceneMult(s, c, t, idn, {
      lucky,
      ...opts,
      uses: c.idnUse?.[idn.key] || 0,
      chain: c.idnLast === idn.key ? c.idnChain || 0 : 0,
      first: !c.idnActed,
      chainOn,
      weatherUp: weatherMult(this, c.side, opts.element) > 1,
    });
  }
  // 行動の あと: 使った 回数・つづけて 使った 回数・はじめの 番が すんだ
  idnAfterAct(c, key) {
    c.idnActed = true;
    if (key && !key.startsWith('@')) {
      c.idnUse = c.idnUse || {};
      c.idnUse[key] = (c.idnUse[key] || 0) + 1;
    }
    c.idnChain = c.idnLast === key ? (c.idnChain || 0) + 1 : 1;
    c.idnLast = key;
  }
  // 反動: slow … 次の 番が おそい／hurt … 最大HPの 1わり（HP は 1 より へらない）
  idnRecoil(c, a, ev) {
    const parts = a.effect?.type === 'multi' ? a.effect.parts || [] : [a.effect];
    const rc = parts.find((p) => p?.idn?.recoil)?.idn?.recoil;
    if (!rc || c.side !== 'ally' || !c.alive || !(ev.dealt > 0)) return;
    if (rc === 'slow') {
      ev.atbAfter = Math.min(ev.atbAfter ?? 0, -40);
      ev.lines.push(`${c.name}の体が、小さくなってしまった…（次の番がおそくなる）`);
    } else if (rc === 'hurt') {
      const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * 0.1)));
      if (d <= 0) return;
      c.hp -= d;
      (ev.results = ev.results || []).push({ id: c.id, dmg: d });
      ev.lines.push(`${c.name}の腕が痛む…${d}のダメージを受けた！`);
      ev.upd.push(c);
    }
  }
  // 弱点の しるしの きろく: この 技で この 敵の 種類に 当てた（しるしが 出る 組だけ。もどりち: はじめて なら 1）
  //   第115回: たたかう（ATK_KEY）は 武器を かえると 倍が かわる ので、当てた 種類 みんな（443しゅるい まで）
  noteWk(c, t, ev) {
    if (!ev?.wk || c?.side !== 'ally' || c.id !== ev.id || t?.side !== 'enemy' || !t.species || t.clone) return 0;
    const m = MONSTERS[t.species];
    if (!m) return 0;
    if (ev.wk !== ATK_KEY) {
      const a = ABILITIES[ev.wk];
      if (!a || !skillMark(a.effect, { resist: m.resist || {}, race: m.race, flying: !!m.flying, boss: !!t.boss })) return 0;
    }
    const tok = wkToken(t.species, ev.wk);
    c.wkHit = c.wkHit || new Set();
    if (c.wkHit.has(tok)) return 0;
    c.wkHit.add(tok);
    return 1;
  }

  // ムチ・ブーメランの ふつうの 攻撃（何体にも あたる。じゅんに ダメージが へる）
  multiAttack(c, cmd, ev, reach) {
    ev.lines.push(multiAttackLine(c, reach));
    const plan = this.attackPlan(c, cmd.target);
    if (!plan.length) return;
    ev.fx = { type: 'attack', actor: c.id, targets: plan.map((p) => p.t.id), weapon: c.weaponCat, weaponId: c.weaponId || undefined, side: c.side, reach };
    // 力ため・気合いためは あたる 敵 みんなに のる（ぜんぶ よけられたら のこる）
    const charge = c.charge || 1;
    let used = false;
    let dealt = 0;
    for (const { t, mult } of plan) {
      if (!t.alive) continue;
      c.charge = charge;
      const gm = attackMods(c, t);
      dealt += this.physHit(c, t, { mult: mult * gm.mult }, ev, gm.element) || 0;
      if (charge > 1 && c.charge === 1) used = true;
      if (c.onHit && t.alive) this.tryStatus(c, t, { status: c.onHit.status, chance: c.onHit.chance, turns: [2, 3], quiet: true }, ev, 1);
    }
    c.charge = used ? 1 : charge;
    gearAfterAttack(this, c, null, dealt, ev, false); // 第64回 ⑥c: HP吸収・MP吸収（追撃は 1体の 時だけ）
    this.afterDamage(c, ev, 'phys');
  }

  // ふつうの 攻撃で あたる 敵と ダメージの 倍率 [{ t, mult }]（ムチ＝えらんだ 敵の グループ、ブーメラン＝全体）
  attackPlan(c, wanted) {
    const reach = c.side === 'ally' ? reachFor(c) || attackReach(c.weaponCat) : 'enemy';
    const foes = this.sideOf(c, false).filter((x) => x.alive);
    let list;
    if (reach === 'enemies') list = foes.filter((x) => !x.noArea || x.id === wanted);
    else {
      const t = this.peekTarget(c, 'enemy', wanted);
      list = !t ? [] : reach === 'group' ? this.groupOf(c, t) : [t];
    }
    return list.map((t, i) => ({ t, mult: reach === 'enemy' ? 1 : reachFalloff(falloffCat(c, reach), i) }));
  }

  // t と おなじ グループ（おなじ 種類）の 敵。t が さいしょ、あとは 左から
  groupOf(c, t) {
    const same = this.sideOf(c, false).filter((x) => x.alive && x !== t && x.species && x.species === t.species && !x.noArea);
    return [t, ...same];
  }

  // ねらいの きめかた
  peekTarget(c, kind, wanted) {
    const t = this.get(wanted);
    if (kind === 'deadAlly') {
      const pool = this.sideOf(c, true).filter((x) => !x.alive && !x.fled);
      return (t && pool.includes(t)) ? t : pool[0] || null;
    }
    const foes = kind === 'ally' ? this.sideOf(c, true).filter((x) => x.alive) : this.sideOf(c, false).filter((x) => x.alive);
    if (t && foes.includes(t)) return t;
    return foes.length ? this.rng.pick(foes) : null;
  }

  resolveTarget(c, kind, wanted) {
    let t = this.peekTarget(c, kind, wanted);
    // 第86回 A班: もとの ねらい（かけ橋が かばったかを 見る。battle-r86a.js）
    const t0 = t;
    // かばう
    if (t && (kind === 'enemy' || kind === 'group') && t.side === 'ally' && c.side === 'enemy') t = this.coverRedirect(t);
    // 第83回 B班: 生徒を 守る（弱った 仲間への 攻撃を 先生が 自動で かばう。battle-r83b.js）
    if (t && (kind === 'enemy' || kind === 'group') && t.side === 'ally' && c.side === 'enemy') t = r83bCover(this, c, t);
    // 第86回 A班: かけ橋が かばった（ためた力に なる）・弱った 仲間を 自動で かばう（先生が かばえる 時は 先生。battle-r86a.js）
    if (t && (kind === 'enemy' || kind === 'group') && t.side === 'ally' && c.side === 'enemy') t = r86aCover(this, c, t0, t);
    return t;
  }

  coverRedirect(t) {
    const cover = this.allies.find((x) => x.alive && x !== t && x.cover && (x.cover.target === 'all' || x.cover.target === t.id)
      && !x.status.sleep && !x.status.paralyze && !x.status.rift && !x.status.okashi && !c10Stuck(x));
    if (cover) {
      if (this.cur) this.cur.coverMsg = `${cover.name}が${t.name}をかばった！`;
      return cover;
    }
    return t;
  }

  pushCoverMsg(ev) {
    if (ev.coverMsg) {
      ev.lines.push(ev.coverMsg);
      delete ev.coverMsg;
    }
  }

  // side: true=みかた側 false=てき側（c から みて）
  sideOf(c, same) {
    const side = same ? c.side : (c.side === 'ally' ? 'enemy' : 'ally');
    // 砂に もぐった 敵は ねらえない（battle-ch4.js）
    return this.combatants.filter((x) => x.side === side && !x.fled && !hiddenFrom(c, x));
  }

  targetsFor(c, a, cmd) {
    const kind = a.target;
    if (kind === 'self') return [c];
    if (kind === 'allies') return this.sideOf(c, true).filter((x) => x.alive);
    if (kind === 'deadAllies') return this.sideOf(c, true).filter((x) => !x.alive && !x.fled);
    if (kind === 'enemies') return this.sideOf(c, false).filter((x) => x.alive && !x.noArea); // noArea … ねらった 時だけ 当たる 物（金の卵。battle-c14b.js）
    if (kind === 'ally' || kind === 'deadAlly') {
      const t = this.peekTarget(c, kind, cmd.target);
      return t ? [t] : [];
    }
    if (kind === 'group') {
      // モンスターの グループ呪文は みかた全員に
      if (c.side === 'enemy') return this.sideOf(c, false).filter((x) => x.alive);
      const t = this.peekTarget(c, 'enemy', cmd.target);
      if (!t) return [];
      return this.groupOf(c, t);
    }
    const t = this.resolveTarget(c, 'enemy', cmd.target);
    return t ? [t] : [];
  }

  applyAbility(c, a, cmd, ev, powMult, givenTargets) {
    // 第119回 R8: ためた 気（c.ki）が あれば ドラゴンボールの 攻撃の 技に のせる（battle-ki.js）
    if (c.ki > 0) a = kiAbility(this, c, a, ev);
    const eff = a.effect;
    // 第3部 第1章 第3幕: こたえる の えらんだ 答え（cmd.choice。battle-c9c.js）
    this.curCmd = cmd;
    const targets = givenTargets || this.targetsFor(c, a, cmd);
    this.pushCoverMsg(ev);
    ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: targets.map((t) => t.id), side: c.side, element: eff.element };
    if (!targets.length && !['callHelp', 'flee', 'nothing', 'telegraph', 'stance', 'charge', 'escape', 'goldThrow', 'reviveAll', 'multi', 'mirage', 'burrow'].includes(eff.type)) {
      ev.lines.push('しかし効果がなかった！');
      return;
    }
    switch (eff.type) {
      case 'phys': {
        if (eff.monPal) { r66aMonPal(this, c, a, cmd, ev, powMult, targets); break; }
        // 第82回 B班: YAIBA の 系統の 剣の 技（今の 玉の 属性・きょだい化・四つ玉斬り。battle-r82b.js）
        if (eff.yb) { r82bPhys(this, c, a, cmd, ev, powMult, targets); break; }
        // 第84回 B班: 乱れ打ち・手数の 技・自信の気だん（すがたで かわる。battle-r84b.js）
        if (eff.r84b) { r84bPhys(this, c, a, cmd, ev, powMult, targets); break; }
        // 第84回 A班: れい丸の 技（れい丸を 使う・のこりを ぜんぶ うつ。battle-r84a.js）
        if (eff.rei) { r84aPhys(this, c, a, cmd, ev, powMult, targets); break; }
        // 第86回 A班: 竜神の剣士の 剣（今の 玉の 属性と 炎の、よく 効く 方。battle-r86a.js）
        if (eff.r86a) { r86aPhys(this, c, a, cmd, ev, powMult, targets); break; }
        if (eff.crew || eff.ki || eff.dance || eff.will) { phantomAPhys(this, c, a, cmd, ev, powMult, targets); break; }
        const hits = eff.hits || 1;
        if (eff.random) {
          for (let i = 0; i < hits; i++) {
            const pool = this.sideOf(c, false).filter((x) => x.alive);
            if (!pool.length) break;
            this.physHit(c, this.rng.pick(pool), eff, ev, eff.element || 'phys', powMult);
          }
        } else {
          for (const t of targets) {
            for (let i = 0; i < hits; i++) {
              if (!t.alive) break;
              this.physHit(c, t, eff, ev, eff.element || 'phys', powMult);
            }
            if (eff.debuff && t.alive) this.applyDebuff(c, t, eff.debuff, ev, powMult);
            if (eff.status && t.alive) this.tryStatus(c, t, eff.status, ev, powMult);
            if (eff.dispel && t.alive) this.dispel(t, ev);
          }
        }
        if (eff.atbAfter) ev.atbAfter = eff.atbAfter;
        // 50-50 など: こうげきの あとで ぬすむ
        if (eff.steal && targets[0]) this.trySteal(c, targets[0], ev, eff.steal);
        // ポイントバック（楽天カード！）: 当てた 敵の お金の points 倍が、たおさなくても もらえる
        if (eff.points) this.givePoints(c, targets, eff, ev);
        // もろばぎり: じぶんも ダメージを うける
        if (eff.recoil && ev.dealt > 0 && c.alive) {
          const r = Math.max(1, Math.round(ev.dealt * eff.recoil));
          c.hp = Math.max(0, c.hp - r);
          ev.lines.push(`${c.name}も${r}のダメージを受けた！`);
          ev.results = ev.results || [];
          ev.results.push({ id: c.id, dmg: r });
          if (c.hp <= 0) ev.lines.push(...this.kill(c));
          ev.upd.push(c);
        }
        this.afterDamage(c, ev, eff.element || 'phys');
        break;
      }
      case 'magic': {
        // 第83回 A班: ほう神（敵の HPが 少ないほど 大きい・たおすと MP。battle-r83a.js）
        if (eff.r83aHoshin) { r83aEffect(this, c, a, { ...eff, type: 'r83aHoshin' }, ev, targets, cmd, powMult); break; }
        // 第86回 B班: 太極・ギガ・スレイブ（敵の 強化を 消して から のこりの MP を 全部。r85aMagic より 先。battle-r86b.js）
        if (r86bMagic(this, c, a, cmd, ev, powMult, targets)) break;
        // 第85回 A班: 大砲の 呪文・となえた あとの 呪文・ギガ・スレイブ・ラグナ・ブレード・フレア・アロー・とう賊たいじ（battle-r85a.js）
        if (r85aMagic(this, c, a, cmd, ev, powMult, targets)) break;
        for (const t of targets) {
          this.magicHit(c, t, eff, ev, powMult);
          if (eff.status && t.alive) this.tryStatus(c, t, eff.status, ev, powMult);
          if (eff.debuff && t.alive) this.applyDebuff(c, t, eff.debuff, ev, powMult);
          if (eff.dispel && t.alive) this.dispel(t, ev);
        }
        this.afterDamage(c, ev, eff.element);
        break;
      }
      case 'mpHeal': {
        for (const t of targets) {
          if (!t.alive) continue;
          const d = Math.min(t.maxMp - t.mp, this.rng.int(eff.base[0], eff.base[1]));
          t.mp += d;
          ev.lines.push(d > 0 ? `${t.name}のMPが${d}回復した！` : `${t.name}のMPは満タンだ。`);
          ev.upd.push(t);
        }
        break;
      }
      case 'random': {
        // うんめいの カード: どれか ひとつが おこる
        const pick = this.rng.pick(eff.options || []);
        const sub = ABILITIES[pick];
        if (!sub) break;
        ev.sub = sub.name;
        ev.lines.push(sub.cast.replaceAll('{a}', c.name));
        this.applyAbility(c, sub, { ...cmd, target: undefined }, ev, powMult);
        break;
      }
      case 'heal': {
        for (const t of targets) this.heal(c, t, eff, ev, powMult);
        break;
      }
      case 'revive': {
        for (const t of targets) {
          if (t.alive) {
            ev.lines.push(`しかし${t.name}は死んでいない！`);
            continue;
          }
          t.alive = true;
          // 第110回 P班: 生き返らせた 時の HP（職業レベルの ボーナス。job-bonus.js）
          t.hp = Math.max(1, Math.min(t.maxHp, Math.round(t.maxHp * (eff.hpRatio || 0.25) * (0.5 + powMult / 2) * evMods(c, ev).healMul * (1 + (c.jb?.revive || 0)))));
          t.atb = 0;
          t.status = {};
          ev.lines.push(`なんと${t.name}が生き返った！`);
          ev.upd.push(t);
        }
        break;
      }
      case 'buff': {
        for (const t of targets) this.applyBuff(c, t, eff, ev, powMult);
        break;
      }
      case 'debuff': {
        for (const t of targets) this.applyDebuff(c, t, eff, ev, powMult);
        break;
      }
      case 'status': {
        // also … もう1つの じょうたい いじょう（王の呪い: 毒と マヌーサ）
        for (const t of targets) {
          this.tryStatus(c, t, eff, ev, powMult);
          if (eff.also && t.alive) this.tryStatus(c, t, eff.also, ev, powMult);
        }
        break;
      }
      case 'cure': {
        for (const t of targets) {
          let any = false;
          for (const st of eff.statuses) {
            if (t.status[st]) {
              delete t.status[st];
              any = true;
              ev.lines.push(`${t.name}の${STATUS_NAMES[st]}が治った！`);
            }
          }
          // いくつかの こうかの 技（回復＋治す など）の とちゅうでは 言わない（回復は できているので）
          if (!any && targets.length === 1 && !ev.inMulti) ev.lines.push('しかし何も起こらなかった！');
          ev.upd.push(t);
        }
        break;
      }
      case 'charge': {
        // 第83回 A班: 強化ふうじの 間は 力を ためられない（battle-r83a.js）
        if (r83aBuffBlock(this, c, c, ev)) break;
        const chgWas = c.charge || 1;
        c.charge = Math.max(c.charge || 1, eff.mult);
        // 第134回 B1: 次の 攻撃が 何倍か（battle-state-r134.js）
        chargeLine(c, chgWas, ev, eff.mult);
        // 残業: 体をけずって 力を ためる
        if (eff.hpCost && c.hp > 1) {
          const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * eff.hpCost)));
          c.hp -= d;
          ev.lines.push(`${c.name}は${d}のダメージを受けた…`);
          ev.upd.push(c);
        }
        break;
      }
      case 'atbSet': {
        // 行動ゲージを かえる（非常ブレーキ＝敵を 止める、鶴の一声＝味方が すぐ 動く）
        // 敵には chance（成功の わりあい）・sub（ゲージを へらす 量）。ボスは 効きにくく、止まりかたも 半分（ゼロには ならない）
        for (const t of targets) {
          if (!t.alive || t.fled) continue;
          // まぼろしの 分身に 当たると 消える（battle-ch4.js）
          if (mirageHit(this, c, t, ev)) continue;
          const foe = t.side !== c.side;
          if (foe && eff.chance !== undefined) {
            const ch = eff.chance * (t.resist?.atb ?? 1) * (t.boss ? 0.5 : 1) * (0.6 + 0.4 * Math.min(1, powMult));
            if (!this.rng.chance(ch)) {
              ev.lines.push(fmtLine(eff.failMsg || 'しかし{t}には効かなかった！', c, t));
              continue;
            }
          }
          let next;
          if (eff.sub !== undefined) next = Math.max(0, (t.atb || 0) - eff.sub * (foe && t.boss ? 0.5 : 1));
          else if (eff.value !== undefined) next = foe && t.boss && eff.value === 0 ? Math.max(0, (t.atb || 0) - 50) : eff.value;
          else next = Math.min(100, (t.atb || 0) + (eff.add || 0));
          if (t === c) ev.atbAfter = next;
          else if (t.side === 'enemy') {
            this.queue = this.queue.filter((q) => q.id !== t.id);
            t.queued = false;
            t.atb = next;
          } else if (!t.ready && !t.queued) t.atb = next;
          ev.lines.push(fmtLine(eff.msg || (t.side === 'enemy' ? '{t}の動きが止まった！' : '{t}はすぐに動けそうだ！'), c, t));
          ev.upd.push(t);
        }
        // 第135回 F6: みんなを 止めた 敵は、その ぶん 1回 多く つづけて 動ける（battle-pace.js の foeRest）
        if (c.rest) this.foeRun = (this.foeRun || 0) - (c.turns || 1);
        break;
      }
      case 'overtime': {
        // サービス残業・休日出勤（社ちく）: 自分の HPを けずって、すぐに もう一度 動く（HPは 1より へらない）。
        // HPが 1 なら もう けずれないので、つぎの 番も ふつうに まつ（ただで 何回も 動けない ように）
        const d = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * (eff.hpCost ?? 0.1))));
        if (d > 0) {
          c.hp -= d;
          (ev.results = ev.results || []).push({ id: c.id, dmg: d });
          ev.lines.push(`${c.name}は${d}のダメージを受けた…`);
          ev.lines.push(fmtLine(eff.msg || '{a}は、すぐに次の仕事に取りかかった！', c, c));
          ev.atbAfter = eff.atb ?? 100;
        } else ev.lines.push(`${c.name}は、もうへとへとだ…。少し休まないと動けない。`);
        ev.upd.push(c);
        break;
      }
      case 'destroy': {
        // はかい（はかい神）: 敵を けしさる（たおした ことに なる。経験値も 入る）。
        // ボスと メタルには 効かず、かわりに 大きな ダメージ（bossMult）
        for (const t of targets) {
          if (!t.alive || t.fled) continue;
          if (mirageHit(this, c, t, ev)) continue;
          if (t.boss || t.metal) {
            ev.lines.push(fmtLine(eff.bossMsg || '{t}は、破壊の力にたえた！', c, t));
            this.physHit(c, t, { mult: eff.bossMult || 2 }, ev, 'phys', powMult);
            continue;
          }
          const chance = (eff.chance ?? 0.7) * (t.resist?.destroy ?? 1) * Math.min(1, 0.6 + 0.4 * powMult);
          if (!this.rng.chance(chance)) {
            ev.lines.push(fmtLine(eff.failMsg || 'しかし{t}は、破壊の力を跳ね返した！', c, t));
            continue;
          }
          const d = t.hp;
          t.hp = 0;
          ev.lines.push(fmtLine(eff.msg || '{t}は、ちりとなって消えた！', c, t));
          (ev.results = ev.results || []).push({ id: t.id, dmg: d });
          ev.lines.push(...this.kill(t, null, ev));
          ev.upd.push(t);
        }
        this.afterDamage(c, ev, 'phys');
        break;
      }
      case 'scan': {
        // 見える化（天才しせつ管理者）: 敵の 弱点と 効かない 属性が ぜんぶ わかる。
        // results の aff で 画面も おぼえ、図鑑にも のこる（tried）
        const told = new Set();
        for (const t of targets) {
          if (!t.alive || !t.species) continue;
          if (mirageHit(this, c, t, ev)) continue;
          ev.results = ev.results || [];
          for (const el of ELEMENT_ORDER) ev.results.push({ id: t.id, element: el, aff: this.noteTried(t, el), scan: true });
          if (told.has(t.species)) continue;
          told.add(t.species);
          const name = MONSTERS[t.species]?.name || t.name;
          const list = (kind) => ELEMENT_ORDER.filter((el) => affinityOf(t.resist?.[el] ?? 1) === kind).map((el) => ELEMENT_NAMES[el]);
          const weak = list('weak'), none = list('null');
          ev.lines.push(weak.length ? `${name}の弱点は、${weak.join('・')}！` : `${name}には、弱点がない…。`);
          if (none.length) ev.lines.push(`${name}には、${none.join('・')}が効かない！`);
        }
        break;
      }
      case 'deduce': {
        // 推理（探ていの 技）: 敵の いちばんの 弱点を 見ぬいて、その 属性で 攻撃（弱点が なければ 属性なし）。
        // ことばは 敵の しゅるいごとに 1回
        const told = new Set();
        let last = null;
        for (const t of targets) {
          if (!t.alive) continue;
          const el = deduceElement(t);
          if (t.species && !t.clone && !told.has(t.species)) {
            told.add(t.species);
            const name = MONSTERS[t.species]?.name || t.name;
            ev.lines.push(el ? `${name}の弱点は…${ELEMENT_NAMES[el]}だ！` : `${name}には、弱点がない…！`);
          }
          this.magicHit(c, t, { ...eff, type: 'magic', element: el || undefined }, ev, powMult);
          last = el || last;
        }
        this.afterDamage(c, ev, last);
        break;
      }
      case 'banish': {
        // 回送電車・異動命令: 敵を 戦いから おいだす（ボスには 効かない）
        for (const t of targets) {
          if (!t.alive || t.fled) continue;
          if (mirageHit(this, c, t, ev)) continue;
          if (t.boss || !this.rng.chance((eff.chance ?? 0.5) * (t.resist?.banish ?? 1))) {
            ev.lines.push(fmtLine(eff.failMsg || 'しかし{t}には効かなかった！', c, t));
            continue;
          }
          t.fled = true;
          t.alive = false;
          t.queued = false;
          t.ready = false;
          this.queue = this.queue.filter((q) => q.id !== t.id);
          this.fledEnemies.push(t.species);
          ev.lines.push(fmtLine(eff.msg || '{t}はどこかへ行ってしまった！', c, t));
          if (eff.gold && this.hooks.gainGold) {
            const g = this.hooks.gainGold(c, t.species, eff.gold);
            if (g > 0) ev.lines.push(`${g}ゴールドを手に入れた！`);
          }
          ev.upd.push(t);
        }
        break;
      }
      case 'goldThrow': {
        // 銭投げ: お金を 投げて 敵全体に ダメージ（守りは 関係ない）
        const want = Math.round((eff.base || 50) + (c.lv || 1) * (eff.perLv || 10));
        const paid = this.hooks.spendGold ? this.hooks.spendGold(c, want) : 0;
        if (!paid) {
          ev.lines.push('しかしお金が足りない！');
          break;
        }
        ev.lines.push(`${paid}ゴールドを投げつけた！`);
        const each = Math.max(1, Math.round(paid * (eff.mult || 1) * (0.5 + powMult / 2)));
        for (const t of targets) if (t.alive) this.damage(c, t, t.metal ? this.rng.int(0, 1) : each, ev, {});
        this.afterDamage(c, ev, 'phys');
        break;
      }
      // 第66回 C班: お金を はらって 守る（会長。battle-r66c.js）
      case 'goldGuard': goldGuard(this, c, a, eff, ev, targets, powMult); break;
      case 'steal': {
        if (targets[0]) this.trySteal(c, targets[0], ev, eff.chance ?? 0.6);
        break;
      }
      case 'escape': {
        // 定時ダッシュ: かならず にげられる（にげられない 戦いは だめ）
        if (!this.canFlee) {
          ev.lines.push('しかし逃げられない！');
          break;
        }
        ev.lines.push(`${c.name}たちは逃げ出した！`);
        ev.fx = { type: 'flee' };
        this.pendingEnd = { outcome: 'flee' };
        break;
      }
      case 'cover': {
        if (eff.all) {
          c.cover = { target: 'all', left: BUFF_ACTS };
          if (eff.defMult) c.buffs.def = { mult: eff.defMult, left: BUFF_ACTS };
          ev.lines.push(`${c.name}は仲間全員を守る構えだ！`);
        } else {
          const t = targets[0];
          if (t === c) {
            ev.lines.push('しかし自分をかばうことはできない！');
            break;
          }
          c.cover = { target: t.id, left: BUFF_ACTS };
        }
        ev.upd.push(c);
        break;
      }
      case 'regen': {
        // じわじわ 回復（料理人の スープ など）: かかった 人の 行動の はじめに 回復（actStart）。
        // 回数は 仲間の 技なら REGEN_SKILL 回（道具・合体技・敵の 技は REGEN_BASE 回。buff-acts.js）。強い ほう・多い ほうが のこる
        const times = this.regenTimesOf(c, ev);
        for (const t of targets) {
          if (!t.alive) continue;
          const amt = this.healAmountOf(c, eff, powMult * evMods(c, ev).healMul);
          t.regen = { amt: Math.max(amt, t.regen?.amt || 0), left: Math.max(times, t.regen?.left || 0) };
          ev.lines.push(`${t.name}は、少しずつ回復する力に包まれた！`);
          ev.upd.push(t);
        }
        break;
      }
      case 'hurt': {
        // 自分たちも 少し ダメージ（炎上）。たおれない（HPは 1より へらない）
        const hurt = [];
        for (const t of targets) {
          if (!t.alive) continue;
          const d = Math.min(t.hp - 1, this.rng.int(eff.base[0], eff.base[1]));
          if (d <= 0) continue;
          t.hp -= d;
          hurt.push(t.name);
          (ev.results = ev.results || []).push({ id: t.id, dmg: d });
          ev.upd.push(t);
        }
        // ことばは 1回（「ソラとミーナも少しやけどした…」）
        if (hurt.length) ev.lines.push((eff.msg || '{t}も少しダメージを受けた…').replaceAll('{a}', c.name).replaceAll('{t}', hurt.join('と')));
        break;
      }
      case 'dispel': {
        // 敵には つよく なる こうかを けす（ツッコミ）、みかたには よわく なる こうかを けす
        for (const t of targets) {
          if (!t.alive) continue;
          if (t.side !== c.side) {
            // まぼろしの 分身なら 消えるだけ。quiet … 消す 力が ない 人には 何も 言わない（職業クエストの 大つむじ風。ダメージと いっしょの 技）
            if (!mirageHit(this, c, t, ev)) this.dispel(t, ev, !eff.quiet);
          } else if (Object.keys(t.debuffs || {}).length) {
            t.debuffs = {};
            ev.lines.push(`${t.name}の弱くなっていた力が元にもどった！`);
            ev.upd.push(t);
          } else if (targets.length === 1) ev.lines.push('しかし何も起こらなかった！');
        }
        break;
      }
      case 'multi': {
        // いくつかの こうかを じゅんに（スタミナ料理＝回復＋攻撃力アップ など）。parts の target が ちがう ときは その あいて
        const hit = new Set(targets.map((t) => t.id));
        const outer = ev.inMulti;
        ev.inMulti = true;
        for (const part of eff.parts || []) {
          const ab = { ...a, effect: part, target: part.target || a.target };
          const ts = part.target && part.target !== a.target ? this.targetsFor(c, ab, cmd) : targets.filter((t) => t.alive || ['revive', 'reviveAll'].includes(part.type));
          if (!ts.length && !['charge', 'goldThrow'].includes(part.type)) continue;
          this.applyAbility(c, ab, cmd, ev, powMult, ts);
          for (const t of ts) hit.add(t.id);
        }
        if (outer) ev.inMulti = outer;
        else delete ev.inMulti;
        ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [...hit], side: c.side, element: eff.parts?.[0]?.element };
        break;
      }
      case 'allMp': {
        // マダンテ: のこりの MPを ぜんぶ つかって、敵 みんなに 大きな ダメージ（守りも 属性も 関係ない）
        // paid … となえる ときに 先に はらった MP（それも 力に なる）
        const used = c.mp + (eff.paid || 0);
        c.mp = 0;
        ev.upd.push(c);
        if (used < (eff.min || 1)) {
          ev.lines.push('しかしMPが足りず、何も起こらなかった…');
          break;
        }
        ev.lines.push(`${c.name}は、残りのMPを全て解き放った！`);
        for (const t of targets) {
          if (!t.alive) continue;
          const d = Math.max(1, Math.round(used * (eff.mult || 3) * Math.min(1.2, powMult) * this.rng.float(0.95, 1.05) * (t.metal ? 0 : 1)));
          this.damage(c, t, t.metal ? this.rng.int(0, 1) : d, ev, { element: eff.element });
        }
        this.afterDamage(c, ev, eff.element);
        break;
      }
      case 'genki': genkiAct(this, c, eff, ev, powMult, targets, mirageHit); break;
      case 'gather': {
        // 仲間から MPを 少しずつ 集めて 大きな 呪文（集まった 人数ぶん 強く なる。第72回 までの 元気玉。今は 使う 技なし。元気玉は 上の genki）
        let count = 0;
        for (const x of this.sideOf(c, true)) {
          if (!x.alive || x === c || x.mp < (eff.take || 10)) continue;
          x.mp -= eff.take || 10;
          count++;
          ev.upd.push(x);
        }
        if (count) ev.lines.push(`仲間${count}人の力が集まった！`);
        const more = (eff.per || 0) * count;
        const boosted = { ...eff, type: 'magic', base: [eff.base[0] + more, eff.base[1] + more] };
        for (const t of targets) this.magicHit(c, t, boosted, ev, powMult);
        this.afterDamage(c, ev, eff.element);
        break;
      }
      case 'drainHp': {
        const t = targets[0];
        const before = t.hp;
        this.physHit(c, t, { mult: eff.mult || 1, ...(eff.idn ? { idn: eff.idn } : {}) }, ev, 'phys', powMult);
        const got = before - t.hp;
        if (got > 0) {
          const h = Math.min(c.maxHp - c.hp, Math.ceil(got / 2));
          if (h > 0) {
            c.hp += h;
            ev.lines.push(`${c.name}のHPが${h}回復した！`);
          }
        }
        break;
      }
      case 'drainMp': {
        const t = targets[0];
        if (mirageHit(this, c, t, ev)) break;
        const d = Math.min(t.mp, this.rng.int(eff.amount[0], eff.amount[1]));
        t.mp -= d;
        ev.lines.push(d > 0 ? `${t.name}のMPが${d}減った！` : `しかし${t.name}には効かなかった！`);
        ev.upd.push(t);
        break;
      }
      case 'callHelp': {
        this.callHelp(c, eff, ev);
        break;
      }
      case 'stance': {
        // 反撃の構え: つぎの 自分の 番まで、物理で こうげきして きた 相手に やりかえす（resolveCounters）
        c.stance = { kind: eff.stance || 'counter', mult: eff.mult ?? 1.3, ignoreDef: eff.ignoreDef || 0 };
        ev.fx = { type: 'stance', actor: c.id, stance: c.stance.kind };
        ev.warn = true;
        ev.lines.push('（今なぐりかかると、反撃されそうだ…！）');
        // このターンの のこりの こうどうは とりやめ（構えて まつ。みんなが 作戦を かえる じかん）
        this.queue = this.queue.filter((q) => q.id !== c.id);
        ev.forceLast = true;
        ev.atbAfter = 0;
        ev.upd.push(c);
        break;
      }
      case 'reviveAll': {
        // よみがえりの呪文（ミイラの王アンク）: たおれた なかまの 魔物（species）が みんな 生き返る
        const back = this.sideOf(c, true).filter((x) => !x.alive && !x.fled && x !== c && (!eff.species || x.species === eff.species));
        if (!back.length) {
          ev.lines.push('しかし、何も起こらなかった…。');
          break;
        }
        for (const t of back) {
          Object.assign(t, { alive: true, hp: Math.max(1, Math.round(t.maxHp * (eff.hpRatio ?? 1))), status: {}, buffs: {}, debuffs: {}, ready: false, queued: false, telegraph: null, stance: null, chant: null });
          t.atb = this.rng.float(0, 30);
          // 経験値は 1回 たおした ぶんだけ（生き返った ぶんは かぞえなおす）
          const k = this.killed.lastIndexOf(t.species);
          if (k >= 0) this.killed.splice(k, 1);
          ev.upd.push(t);
        }
        ev.fx = { type: 'ability', anim: 'revive', actor: c.id, targets: back.map((t) => t.id), side: c.side, revive: true };
        ev.lines.push(`${back.map((t) => t.name).join('と')}が生き返った！`);
        break;
      }
      case 'mirage': {
        // まぼろしを 作りなおす（分身が もどり、ならびが いれかわる。battle-ch4.js）
        mirageRemake(this, c, ev);
        break;
      }
      // 砂に もぐる（つぎの 番まで ねらえない。battle-ch4.js）
      case 'burrow': burrowStart(this, c, eff, ev); break;
      case 'telegraph': {
        c.telegraph = eff.next;
        ev.fx = { type: 'telegraph', actor: c.id, ...(eff.banner ? { banner: eff.banner } : {}) }; // banner … その 前ぶれに 合う 大きな 知らせ（ない 時は いつもの）
        ev.warn = true;
        // となえる 呪文（よみがえりの呪文）: つぎの 番までに 最大HPの eff.chant ぶんの ダメージで とぎれる（damage）
        if (eff.chant) {
          c.chant = { need: Math.max(1, Math.round(c.maxHp * eff.chant)), dmg: 0, spell: chantIsSpell(ABILITIES[eff.next]) };
          ev.fx.chant = true;
          ev.fx.chantSpell = c.chant.spell; // 第135回 F2: 呪文では ない 技（投球 など）は「技」
          ev.lines.push(`（${c.name}に大きなダメージを与えれば、${chantWord(c.chant.spell)}を止められそうだ…！）`);
          ev.upd.push(c);
        }
        // このターンの のこりの こうどうは とりやめ（みんなが そなえる じかんを つくる）。
        // windup … つぎの 番までの ゲージを その ぶん ながく する（となえる 呪文を 止める じかん）
        this.queue = this.queue.filter((q) => q.id !== c.id);
        ev.forceLast = true;
        ev.atbAfter = -(eff.windup || 0);
        break;
      }
      case 'flee': {
        c.fled = true;
        c.alive = false;
        this.fledEnemies.push(c.species);
        ev.fx = { type: 'enemyFlee', actor: c.id };
        ev.upd.push(c);
        break;
      }
      case 'nothing': break;
      // 先読み・バリア・二重呪文・剣気（幻の職業。battle-r51b.js）
      case 'yomi': case 'barrier': case 'twinCast': case 'kenki': r51bEffect(this, c, a, eff, ev, targets); break;
      // セーブ・ロード・楽天ポイント（第66回 E2。battle-r66e2.js）
      case 'savePoint': case 'loadPoint': case 'cardPoint': r66e2Effect(this, c, a, eff, ev); break;
      // おすわり！・よう力をおさえる・大よう化・ばくりゅうは（第82回 A。battle-r82a.js）
      case 'osuwari': case 'youkaiCalm': case 'daiyoukai': case 'bakuryu': r82aEffect(this, c, a, eff, ev, targets, powMult); break;
      // 玉がえ・きょだい化・雷神の守り（第82回 B。battle-r82b.js）
      case 'tamagae': case 'kyodai': case 'raiGuard': r82bEffect(this, c, a, eff, ev, cmd); break;
      // おにの手を出す・かくせい・ふういん・体をはって守る・生徒たちの声（第83回 B。battle-r83b.js）
      case 'oniHand': case 'oniAwake': case 'oniSeal': case 'teShield': case 'teKoe': r83bEffect(this, c, a, eff, ev, targets); break;
      // 作戦・強化ふうじ・太極図・守りの旗・軍師の号令・先読みの策・ほう神・ほう神計画・宝箱（第83回 A。battle-r83a.js）
      case 'r83aSakusen': case 'r83aSeal': case 'r83aTaikyoku': case 'r83aHata': case 'r83aGorei': case 'r83aSaki': case 'r83aHoshin': case 'r83aKeikaku': case 'r83aTreasure': r83aEffect(this, c, a, eff, ev, targets, cmd, powMult); break;
      // 水をかぶる／お湯をかぶる・飛竜しょう天は・かけひき・敵前だい逃亡・心の水（第84回 B。battle-r84b.js）
      case 'r84bForm': case 'r84bHiryu': case 'r84bKakehiki': case 'r84bToubou': case 'r84bKokoro': r84bEffect(this, c, a, eff, ev, targets, cmd, powMult); break;
      // れい力をためる・とう気をねる・仲間のために（第84回 A。battle-r84a.js）
      case 'r84aCharge': case 'r84aNakama': r84aEffect(this, c, a, eff, ev); break;
      // 火竜をよぶ・姫を守る忍び・まどかの けっかい・るいの まぼろし（第85回 B。battle-r85b.js）
      case 'r85bRyu': case 'r85bHime': case 'r85bMadoka': case 'r85bRui': r85bEffect(this, c, a, eff, ev, targets, cmd, powMult); break;
      // となえる（第85回 A。battle-r85a.js）
      case 'r85aChant': r85aEffect(this, c, a, eff, ev); break;
      // れい丸・しょう天は・みんなでとなえる（第86回 B。battle-r86b.js）
      case 'r86bReiHiryu': case 'r86bChantAll': r86bEffect(this, c, a, eff, ev, targets, cmd, powMult); break;
      // きずなの守り・きずなの力・人とようかいのきずな（第86回 A。battle-r86a.js）
      case 'r86aKabau': case 'r86aKizuna': case 'r86aSig': r86aEffect(this, c, a, eff, ev, targets, powMult); break;
      // まぼろしの回廊の ライバルの 大技（最大HPの わりあい。身を 守ると へる。第88回 G3班。battle-rival-fx-r88.js）
      case 'r88Rival': rivalSigEffect(this, c, a, eff, ev, targets); break;
      // 天地魔闘の構え（第88回 M1。battle-r88m.js）
      case 'r88mTenchi': r88mEffect(this, c, a, eff, ev); break;
      // 呪文を はね返す 光の かべ・動けなく する（第88回 G15班。battle-r88-dq.js）
      case 'r88dq': r88dqEffect(this, c, a, eff, ev, targets, powMult); break;
      // 服従のてんびん（第88回 G17班。battle-r88-fr.js）
      case 'r88fr': r88frEffect(this, c, a, eff, ev, targets); break;
      // 呪文を はね返す・水の衣・大波の 前ぶれ・水のろう など（battle-temple.js）
      default: if (!templeEffect(this, c, a, eff, ev, targets) && !phantomCEffect(this, c, a, eff, ev, targets, powMult)) towerEffect(this, c, a, eff, ev, targets); break;
    }
  }

  // ぬすむ（1体に つき 1回）
  trySteal(c, t, ev, chance = 0.6) {
    if (!t?.alive || t.side !== 'enemy') return;
    if (mirageHit(this, c, t, ev)) return;
    if (t.stolen) {
      ev.lines.push(`${t.name}はもう何も持っていない。`);
      return;
    }
    const got = this.rng.chance(chance) && this.hooks.steal ? this.hooks.steal(c, t.species) : null;
    if (got) {
      t.stolen = true;
      ev.lines.push(`${c.name}は${got}をぬすんだ！`);
    } else ev.lines.push('しかし何もぬすめなかった！');
  }

  // ───────────── ダメージ計算 ─────────────
  physHit(c, t, eff, ev, element, powMult = 1) {
    // 第134回 B1: この 1回の 文の はじめ（追撃！ など。何回も 当たる 文を まとめる。battle-hits.js）
    const from = takeHitLead(ev);
    if (!t.alive) return 0;
    // まぼろしの 分身は 当たると 消える（battle-ch4.js）
    if (mirageHit(this, c, t, ev)) return 0;
    this.noteCounter(c, t, ev);
    const chg0 = c.charge > 1;
    const res = this.calcPhys(c, t, eff, powMult, element);
    ev.fx = ev.fx || { type: 'attack', actor: c.id, targets: [t.id], side: c.side };
    // 第134回 B1: ためた 力を 使った（battle-state-r134.js）
    if (chg0 && !res.miss && !(c.charge > 1)) chargeUsedLine(c, ev);
    if (res.miss) {
      // 第134回 B1: 分身の術で よけた
      const bs = t.buffs?.eva?.bunshin ? '分身だった！' : '';
      ev.lines.push(t.side === 'enemy' ? `ミス！${bs}${missLine(t)}` : `${bs}${t.name}はひらりと身をかわした！`);
      ev.results = ev.results || [];
      ev.results.push({ id: t.id, miss: true });
      hitMark(ev, { from: Math.min(from, ev.lines.length - 1), main: ev.lines.length - 1, to: ev.lines.length, id: t.id, name: t.name, side: t.side, miss: true, ...(missLine(t).includes('すり抜けた') ? { air: true } : {}) });
      return 0;
    }
    if (res.crit) ev.lines.push(c.side === 'ally' ? '会心の一撃！' : 'つうこんの一撃！');
    // 天下むそうの剣聖: 会心で 剣気が 上がる（battle-r51b.js）
    if (res.crit) kenkiGain(c, ev);
    // phys … 物理の 当たり（影の城の 風のかべ。battle-phantom.js）
    this.damage(c, t, res.dmg, ev, { crit: res.crit, element, nonLethal: eff.nonLethal, phys: true, hitFrom: from });
    if (eff.forceCrit !== undefined || res.crit) { /* noop */ }
    return res.dmg;
  }

  // 反撃の構えの 相手を 物理で こうげきした（あたっても はずれても。1回の こうどうに 1回だけ やりかえされる）
  noteCounter(c, t, ev) {
    // 第64回 ⑥c: れん金の 反撃（ときどき。battle-gearfx.js）
    if (t.stance?.kind !== 'counter') {
      gearCounterNote(this, c, t, ev);
      return;
    }
    if (t.side === c.side) return;
    ev.counters = ev.counters || [];
    if (!ev.counters.some((k) => k.by === t.id && k.on === c.id)) ev.counters.push({ by: t.id, on: c.id });
  }

  // 反撃: こうどうの あとで まとめて やりかえす（ねむり・マヒの 間は できない）
  resolveCounters(ev) {
    const list = ev.counters;
    delete ev.counters;
    for (const { by, on, gear } of list || []) {
      const t = this.get(by), a = this.get(on);
      if (!t?.alive || (!gear && t.stance?.kind !== 'counter') || !a?.alive || t.status.sleep || t.status.paralyze || t.status.okashi || c10Stuck(t)) continue;
      ev.lines.push(`${t.name}の反撃！`);
      ev.counter = (ev.counter || []).concat({ actor: t.id, target: a.id });
      // 第135回 F2: 反撃で ためた 力を 使った 文。反撃した 人も 画面に 知らせる（外れた 時も。battle-state-r134.js）
      const res = calcPhysCharge(this, t, a, gear ? { mult: gear } : { mult: t.stance.mult, ignoreDef: t.stance.ignoreDef }, ev);
      if (!ev.upd.includes(t)) ev.upd.push(t);
      if (res.miss) {
        ev.lines.push(`${a.buffs?.eva?.bunshin ? '分身だった！' : ''}${a.name}はひらりと身をかわした！`); // 第134回 B1
        ev.results = ev.results || [];
        ev.results.push({ id: a.id, miss: true });
        continue;
      }
      if (res.crit) ev.lines.push('つうこんの一撃！');
      this.damage(t, a, res.dmg, ev, { crit: res.crit, element: 'phys' });
    }
  }

  calcPhys(c, t, eff, powMult = 1, element = 'phys', estimate = false) {
    // 第82回 B班: 今の 玉の 属性に なる 技（オートの みつもり。battle-r82b.js）
    element = r82bElement(c, eff, element);
    // 第86回 A班: 竜神の剣士の 剣は 玉の 属性と 炎の よく 効く 方（オートの みつもり。battle-r86a.js）
    element = r86aElement(this, c, t, eff, element);
    const acc = (eff.acc ?? 1) * (c.status.blind ? 0.4 : 1);
    // 第84回 B班: 水の すがた・敵前だい逃亡（前ぶれの 大技は よけられない。battle-r84b.js）
    // 第85回 B班: るいの まぼろし（今の よけと 合わせて 上限まで。前ぶれの 大技は よけられない。battle-r85b.js）
    const eva = (t.buffs.eva?.add || 0) + (t.gearEva || 0) + (t.flying ? 0.04 : 0) + clamp((effAgi(t) - effAgi(c)) / 500, 0, 0.1) + r84bEva(this, c, t) + r85bEva(this, c, t) + c9bEva(this, c, t) + (t.jb?.evade || 0);
    const hit = clamp(0.97 * acc - eva, 0.05, 0.99);
    if (r88DodgeTake(c, t, estimate)) return { miss: true, dmg: 0 }; // 第88回 G19班: 変装のマスク（次の 1回は かならず かわす。battle-r88-g19.js）
    if (!estimate && !this.rng.chance(hit)) return { miss: true, dmg: 0 };
    let critChance = (c.side === 'enemy' ? 1 / 64 : (c.job === 'monk' ? 1 / 14 : 1 / 28)) + (eff.critBonus || 0) + (c.crit || 0) + (c.jb?.crit || 0) + kenkiCrit(c);
    const crit = !estimate && (eff.forceCrit || this.rng.chance(critChance));
    // atkFrom: 'def' … 攻撃力と 守備力の まんなかで なぐる（ガーディアンの ようさいの一撃 など。守りが かたいほど 強い）
    const base0 = eff.atkFrom === 'def' ? (effAtk(c) + effDfn(c)) / 2 : effAtk(c);
    // HPが 少ないほど 強い（社ちく。gritMult）
    // 第114回 A2班: 型（何で 強く なるか）は 力の もとに かける（skill-identity.js）
    const idn = this.idnOf(c, eff);
    const grit = gritMult(c);
    const tm = idn ? typeMult(c, idn, 'phys', grit, this.idnState(c)) : 1;
    const charged = !!(c.charge && c.charge > 1);
    const atk = base0 * tm * (charged ? c.charge : 1) * grit;
    if (!estimate && c.charge > 1) c.charge = 1;
    let dmg;
    if (crit) {
      dmg = atk * (estimate ? 1 : this.rng.float(0.95, 1.05));
    } else {
      const dfn = effDfn(t) * (t.metal ? 1 : (1 - (eff.ignoreDef || 0)));
      const base = atk / 2 - dfn / 4;
      if (base < 1) dmg = estimate ? 0.5 : this.rng.int(0, 1);
      else dmg = base * (estimate ? 1 : this.rng.float(0.875, 1.125));
    }
    dmg *= (eff.mult ?? 1) * powMult * kenkiMult(c, eff);
    // 楽天ポイントが たまるほど 強い 技（第66回 E2。battle-r66e2.js）
    dmg *= cardPtMult(c, eff);
    // 風の技（強くして いる 敵に 強い）・ようかい化の 間に 強い 技（第82回 A。battle-r82a.js）
    dmg *= r82aPhysMult(c, t, eff);
    // おにの手を 出して いる 間・生徒たちの声（第83回 B。battle-r83b.js）
    dmg *= r83bPhysMult(c);
    // お湯の すがた・飛竜こうりんだん（敵の 強化の 数で 強い。第84回 B。battle-r84b.js）
    dmg *= r84bPhysMult(c, t, eff);
    // 仲間のために・立ち上がった あとの 力・のこりを ぜんぶ うつ 技の みつもり（第84回 A。battle-r84a.js）
    dmg *= r84aPhysMult(this, c, t, eff, estimate);
    // きずなの力（ようかい化・おにの手と 足さない。第86回 A。battle-r86a.js）
    dmg *= r86aPhysMult(c);
    // 第114回 A2班: 場面（とくいな 場面。型 × 場面 は 2倍 まで）
    if (idn) dmg *= capScene(tm, this.idnScene(c, t, idn, { crit, kind: 'phys', element, estimate, charged }));
    if (eff.vsRace?.[t.race]) dmg *= eff.vsRace[t.race];
    if (eff.vsElement) for (const [el, m] of Object.entries(eff.vsElement)) if ((t.resist[el] ?? 1) < 1) dmg *= m;
    if (element && element !== 'phys') dmg *= (t.resist[element] ?? 1) * jbWeak(c, t, element);
    if (t.defending) dmg *= 0.5;
    if (t.metal && !crit) dmg = estimate ? 0.5 : this.rng.int(0, 1);
    if (!estimate) dmg *= this.comboMult(c);
    // オートの みつもり: 水の衣（battle-temple.js）・風のかべ（battle-phantom.js）
    else dmg *= templeEst(this, c, t, element) * phantomEst(c, t);
    const final = Math.max(0, Math.round(dmg));
    return { dmg: final, crit, hit };
  }

  calcMagic(c, t, eff, powMult = 1, estimate = false) {
    const [mn, mx] = eff.base;
    const base = estimate ? (mn + mx) / 2 : this.rng.int(mn, mx);
    // stat: 'heal' … 回復魔力で 強く なる 光の 技（大神官の ホーリーライト など。いやし手の 攻撃）
    // 魔力は バフ・デバフ（魔力が 上がる 技）も かかる
    const pow = eff.stat === 'heal' ? (c.healPow || 0) : effMag(c);
    const scale = powScaleFor(c, pow, eff);
    const grit = gritMult(c);
    let dmg = base * scale * powMult * enemyFixedScale(c) * grit;
    // 第114回 A2班: 型と 場面（呪文は ダメージに かける。skill-identity.js）
    const idn = this.idnOf(c, eff);
    if (idn) {
      const tm = typeMult(c, idn, 'magic', grit, this.idnState(c));
      dmg *= tm * capScene(tm, this.idnScene(c, t, idn, { kind: 'magic', element: eff.element, estimate }));
    }
    // 第83回 B班: 魔物の 種類に 強い 呪文（おふだ。battle-r83b.js）
    dmg *= r83bMagicMult(c, t, eff);
    let r = eff.element ? (t.resist[eff.element] ?? 1) : 1;
    // 第114回 A2班: 呪文の「かたい 敵に 強い」は 属性の 耐性を 半分 むし
    if (idn?.scene === 'pierce' && r < 1 && this.idnOff !== 'scene') r += (1 - r) / 2;
    dmg *= r * jbWeak(c, t, eff.element);
    if (t.defending) dmg *= 0.75;
    if (eff.breath && t.buffs.breath) dmg *= 0.5;
    if (!estimate) dmg *= this.comboMult(c);
    else dmg *= templeEst(this, c, t, eff.element);
    return { dmg: Math.max(0, Math.round(dmg)), resisted: r === 0 };
  }

  magicHit(c, t, eff, ev, powMult) {
    const from = takeHitLead(ev); // 第134回 B1（battle-hits.js）
    if (!t.alive) return 0;
    if (mirageHit(this, c, t, ev)) return 0;
    const res = this.calcMagic(c, t, eff, powMult);
    if (res.resisted || res.dmg === 0) {
      ev.lines.push(t.side === 'enemy' ? `しかし${t.name}には効かなかった！` : `${t.name}はダメージを受けない！`);
      ev.results = ev.results || [];
      ev.results.push({ id: t.id, miss: true, element: eff.element, aff: this.noteTried(t, eff.element) || undefined, wk: this.noteWk(c, t, ev) || undefined });
      hitMark(ev, { from: Math.min(from, ev.lines.length - 1), main: ev.lines.length - 1, to: ev.lines.length, id: t.id, name: t.name, side: t.side, dmg: 0 });
      return 0;
    }
    // 第110回 P班: 呪文の 会心（魔力の暴走。職業レベルの ボーナス。job-bonus.js）
    let dmg = res.dmg;
    if (c.jb?.spellCrit > 0 && this.rng.chance(c.jb.spellCrit)) {
      dmg = Math.round(dmg * SPELL_CRIT_MULT);
      ev.lines.push('魔力が暴走した！');
    }
    this.damage(c, t, dmg, ev, { element: eff.element, spellCrit: dmg !== res.dmg || undefined, hitFrom: from });
    return dmg;
  }

  // 第134回 B1: 1回 当たる ごとに しるしを つける（何回も 当たる 文を 1体ずつ まとめる。battle-hits.js の mergeHits）
  damage(c, t, dmg, ev, info = {}) {
    const from = Number.isInteger(info.hitFrom) ? info.hitFrom : takeHitLead(ev);
    delete info.hitMain;
    delete info.hitDmg;
    this.damageCore(c, t, dmg, ev, info);
    if (Number.isInteger(info.hitMain) && t && ev) hitMark(ev, { from: Math.min(from, info.hitMain), main: info.hitMain, to: ev.lines.length, id: t.id, name: t.name, side: t.side, dmg: info.hitDmg || 0 });
  }

  damageCore(c, t, dmg, ev, info = {}) {
    ev.results = ev.results || [];
    if (mirageHit(this, c, t, ev)) return;
    // 第83回 B班: 全体の 攻撃で 弱った 仲間 1人ぶんを 先生が かわりに 受ける・体をはって守る（battle-r83b.js）
    const nd = r83bDamage(this, c, t, dmg, info, ev);
    if (nd === null) return;
    dmg = nd;
    // 第86回 A班: ためた力を のせる・人とようかいのきずな と 自動で かばう（敵全体の 攻撃。battle-r86a.js）
    const kd = r86aDamage(this, c, t, dmg, info, ev);
    if (kd === null) return;
    dmg = kd;
    // 水の衣（半分・炎は 効かない・雷で はじける）・水の守りの歌（battle-temple.js）
    const td = templeDamage(this, c, t, dmg, info, ev);
    if (td === null) return;
    dmg = td;
    // ガイアイーターの 頭（体に まもられる）・体（かたい こうら）。battle-gaia.js
    dmg = gaiaDamage(this, c, t, dmg, info, ev);
    // ノクトの影: まねられた 人の 攻撃は 見切られて 半分（battle-nocto.js）
    dmg = noctoDamage(this, c, t, dmg, info, ev);
    // まもり兵が かばう・ダンゴムシの こうらと いかり・ノクトは HP半分で 戦いを やめる（battle-earth.js）
    const ed = earthDamage(this, c, t, dmg, info, ev);
    if (ed === null) return;
    dmg = ed;
    // ソリトゥス: ひとりの 人への ダメージが 大きい・1回の 攻撃で 2つの 段階を とばない（battle-final.js）
    dmg = finalDamage(this, c, t, dmg, info, ev);
    // 影の城の まぼろし: 風のかべ（物理は はばまれる）・水の衣が はじけると 水かさが 下がる（battle-phantom.js）
    dmg = phantomDamage(this, c, t, dmg, info, ev);
    // 第6章の ボス: 氷で 砂が こおる・雷で 大歯車が こわれる（battle-ch6.js）
    dmg = ch6Damage(this, c, t, dmg, info, ev);
    // 闘技場の 七色の魔導王: よろいと おなじ 属性は すいこむ・弱点で くだける（battle-arena.js）
    const ad = arenaDamage(this, c, t, dmg, info, ev);
    if (ad === null) return;
    dmg = ad;
    // 第82回 B班: 雷神の守り（雷を すいこんで 回復。battle-r82b.js）
    const yd = r82bDamage(this, c, t, dmg, info, ev);
    if (yd === null) return;
    dmg = yd;
    // 第51回 C3: 天気（味方と 敵で 属性の 強さが かわる）・夢のスタジアム鉄道の 観客（battle-phantom-c.js）
    dmg = phantomCDamage(this, c, t, dmg, info, ev);
    // 第143回: その 日の 天気の 属性が 1わり 強い（battle-sky.js）
    dmg = skyDamage(this, c, t, dmg, info);
    // 第85回 B班: 晴れの 天気で 烈火の炎の 系統の 炎の 技が ×1.3（今の 天気の 倍と 足さない。battle-r85b.js）
    dmg = r85bDamage(this, c, t, dmg, info, ev);
    // 第3部 第1章 第4幕: おかしの 人は 受ける ダメージが ふえる（battle-c9d.js）
    dmg = c9dTaken(this, c, t, dmg, ev);
    // 第3部 第2章 第1幕: 炎の 攻撃を 受けると あつさ ＋1（battle-c10a.js）
    dmg = c10aTaken(this, c, t, dmg, info, ev);
    // 第38回 B: 与える ダメージの 倍率（職業の試練の 師しょうのまぼろし。プレイヤーの 技を 使う ので 弱める。battle-trial.js）
    if (c?.dmgRate > 0 && c.side !== t.side && dmg > 0) dmg = Math.max(1, Math.round(dmg * c.dmgRate));
    // 第110回 T班: 第3部の ボスの ダメージの 倍率（魔物の 表の dmgK。新しい 物さしで 合わせた。人数の 表〈few・bare・solo〉とは べつに かかる）
    if (c?.dmgK > 0 && c.side === 'enemy' && t.side === 'ally' && dmg > 0) dmg = Math.max(1, Math.round(dmg * c.dmgK));
    // 第110回 P班: 職業レベルの ボーナス（job-bonus.js）… 受ける ダメージへり（弱点の ダメージは calcPhys・calcMagic の jbWeak）
    if (t.jb?.guard > 0 && c?.side !== t.side && dmg > 0) dmg = Math.max(1, Math.round(dmg * (1 - t.jb.guard)));
    // 天才しせつ管理者の 予兆保全: 敵の 大技の ダメージが 小さく なる（jobs.js の passive.foresee）
    if (ev.big && c.side === 'enemy' && t.side === 'ally' && dmg > 0) dmg = this.foreseeCut(dmg, ev);
    // 第38回 C: バフが 3回行動に なった ぶんの ボスの 調整（data/boss-r38.js）
    if (this.bossDmg < 1 && c.side === 'enemy' && t.side === 'ally' && dmg > 0) dmg = Math.max(1, Math.round(dmg * this.bossDmg));
    // 銀河の女王の バリア: 敵からの ダメージを すいとる（battle-r51b.js）
    const bd = barrierDamage(this, c, t, dmg, ev);
    if (bd === null) return;
    dmg = bd;
    // 第83回 A班: 攻めと 守りの 作戦・先読みの策・守りの旗（battle-r83a.js）
    // 第85回 B班: まどかの 炎の けっかい（受ける ダメージが へる。下げすぎ ふせぎは 下の r85bFloor。battle-r85b.js）
    // 第86回 A班: 人とようかいのきずなの 下限の ため、へらす 前の ダメージを おぼえる（battle-r86a.js）
    r86aMark(t, dmg, info);
    // 第88回 M1班: 天地魔闘の構えの 下限の ため、へらす 前の ダメージを おぼえる（battle-r88m.js）
    r88mMark(c, t, dmg, info);
    dmg = r85bCut(this, c, t, dmg, info, ev);
    dmg = r83aDamage(this, c, t, dmg, info, ev);
    // 第83回 B班: 体をはって守る（作戦・先読みと 合わせても 下限より 下げない。battle-r83b.js）
    dmg = r83bShieldCut(t, dmg, info);
    // 第85回 B班: まどかと 作戦・先読みの策・守りの旗・体をはって守る を 合わせても 下限まで（battle-r85b.js）
    dmg = r85bFloor(t, dmg, info);
    // 第86回 A班: 人とようかいのきずなで 受ける ダメージが へる（ほかと 合わせても 下限まで。battle-r86a.js）
    dmg = r86aCut(t, dmg, info);
    // 第88回 M1班: 天地魔闘の構え（地）で 受ける ダメージが 半分（ほかと 合わせても 下限まで。battle-r88m.js）
    dmg = r88mCut(t, dmg, info, ev);
    // 第84回 B班: お湯の 守り・おこった 敵・属性で すがたが かわる・飛竜しょう天はの かまえ（battle-r84b.js）
    dmg = r84bDamage(this, c, t, dmg, info, ev);
    // 第85回 A班: たおれると となえた 力が 消える（battle-r85a.js）
    dmg = r85aDamage(this, c, t, dmg, info, ev);
    // 第82回 A: おすわり！で 半分・ばくりゅうはで 受けとめる（battle-r82a.js）
    dmg = r82aDamage(this, c, t, dmg, info, ev);
    // 第86回 B班: 太極・ギガ・スレイブの 1体の 上限（作戦や 天気で 上がっても こえない。battle-r86b.js）
    if (info.r86bCap > 0 && dmg > info.r86bCap) dmg = info.r86bCap;
    // 第86回 A班: かばって 受けた ダメージの 半分を ためた力に（battle-r86a.js）
    r86aStore(this, c, t, dmg, info, ev);
    // 第88回 M1班: 天地魔闘の構え（天）の 手刀の よやく・さいごに 攻撃して きた 敵（魔）を おぼえる（battle-r88m.js）
    r88mNote(this, c, t, dmg, info, ev);
    // 第135回 F6: 職業クエストの ボスの、前ぶれの ない 攻撃は、満タンの 人を 1発で たおさない（softHit。下の 関数）。前ぶれの ある 大技は 強く できる（tellK）
    if (c?.side === 'enemy' && t.side === 'ally' && dmg > 0 && (c.soft || c.tellK)) dmg = softHit(c, t, dmg, ev);
    if (t.fd) dmg = fdDamage(t, dmg); // 家族ダンジョンの 主（battle-fd.js）
    // 峰打ち: たおさずに HP を 1 のこす
    if (info.nonLethal && dmg >= t.hp) {
      dmg = Math.max(0, t.hp - 1);
      if (dmg <= 0) {
        info.hitMain = ev.lines.length;
        info.hitDmg = 0;
        ev.lines.push(`${c.name}は手加減した。`);
        ev.results.push({ id: t.id, dmg: 0 });
        return;
      }
    }
    if (dmg <= 0) {
      info.hitMain = ev.lines.length;
      info.hitDmg = 0;
      ev.lines.push(t.side === 'enemy' ? `ミス！${t.name}にダメージを与えられない！` : `ミス！${t.name}はダメージを受けない！`);
      ev.results.push({ id: t.id, dmg: 0 });
      return;
    }
    if (t.side === 'ally') t.r88WasFull = t.hp >= t.maxHp; // 第88回 G16班: きあいのタスキ（HPが 満タンの 時だけ ふんばる。battle-r88.js の r88Endure）
    t.hp = Math.max(0, t.hp - dmg);
    // 第117回 S班: この 戦いで ダメージを 受けた（無傷の 場面。skill-identity.js の unhurt）
    if (t.side === 'ally') t.idnHurt = true;
    if (t.shade) mirageSync(this, t);
    if (t.side === 'enemy' && c?.side === 'ally') this.featDmg(c, dmg, info, ev);
    info.hitMain = ev.lines.length;
    info.hitDmg = dmg;
    ev.lines.push(t.side === 'enemy' ? `${t.name}に${dmg}のダメージ！` : `${t.name}は${dmg}のダメージを受けた！`);
    // 属性の 効きぐあい（敵だけ。ためした 属性は 図鑑に のこる）
    const aff = this.noteTried(t, info.element);
    if (aff === 'weak') ev.lines.push('弱点をついた！');
    else if (aff === 'resist') ev.lines.push(`${t.name}には、あまり効いていない…`);
    ev.results.push({ id: t.id, dmg, crit: !!info.crit, element: info.element, aff: aff || undefined, wk: this.noteWk(c, t, ev) || undefined });
    ev.upd.push(t);
    ev.dealt = (ev.dealt || 0) + dmg;
    ev.lastTarget = t;
    // 合体技の よやくで まっている 人は、ゲージが 半分から やり直し（battle-dual.js）
    if (t.side === 'ally') dualHurt(this, t, ev);
    // 呪文を となえて いる 敵（よみがえりの呪文）: ダメージが たまると とぎれる
    if (t.chant && t.hp > 0) {
      t.chant.dmg += dmg;
      if (t.chant.dmg >= t.chant.need) {
        const spell = t.chant.spell;
        t.chant = null;
        t.telegraph = null;
        ev.lines.push(spell ? `${t.name}の呪文がとぎれた！` : `${t.name}の技が止まった！`);
        ev.chantSpell = spell;
        ev.chantBreak = t.id;
      }
    }
    // ねむりは ダメージで おきることがある
    if (t.status.sleep && t.hp > 0 && this.rng.chance(0.5)) {
      delete t.status.sleep;
      ev.lines.push(`${t.name}は目を覚ました！`);
    }
    // 第84回 A班: 1回だけ 立ち上がる（うら飯ゆう助・魔界の王の子。たおれる 前に。battle-r84a.js）
    if (t.hp <= 0) r84aRise(this, t, ev);
    if (t.hp <= 0) r88Endure(this, t, ev); // 第88回 G13班: ふんばる（1つの 戦いで 1回 HP1 で のこる。battle-r88.js）
    if (t.hp <= 0) ev.lines.push(...this.kill(t, info.element, ev));
    else if (t.boss) this.checkPhase(t, ev);
  }

  // ポイントバック（楽天カードマン）: 当てた 敵（分身は のぞく）の お金の eff.points 倍を もらう（hooks.gainGold）
  givePoints(c, targets, eff, ev) {
    if (c.side !== 'ally' || !this.hooks.gainGold) return 0;
    let g = 0;
    for (const t of targets) if (t.side === 'enemy' && t.species && !t.clone && !t.fled) g += this.hooks.gainGold(c, t.species, eff.points) || 0;
    if (g > 0) ev.lines.push(`ポイントバック！${g}ゴールドを手に入れた！`);
    return g;
  }

  // 大技の 予兆を 見ぬく 仲間（天才しせつ管理者）が 戦っていれば、ダメージを へらす（ことばは 1回の こうどうで 1回）
  foreseeCut(dmg, ev) {
    const g = this.allies.find((x) => x.alive && JOBS[x.job]?.passive?.foresee);
    if (!g) return dmg;
    if (!ev.foreseen) {
      ev.foreseen = true;
      ev.lines.push(`${g.name}は、大技の予兆を見抜いていた！`);
    }
    return Math.max(1, Math.round(dmg * JOBS[g.job].passive.foresee));
  }

  // 敵に 属性の 技を あてた: 効きぐあいを かえす（weak / resist / null / normal）
  noteTried(t, element) {
    if (t.side !== 'enemy' || !element || element === 'phys' || !t.species) return null;
    this.tried.add(`${t.species}|${element}`);
    return affinityOf(t.resist?.[element] ?? 1);
  }

  // element … とどめの 属性（ミイラ兵は 炎・光で とどめを さされると 起き上がれない）
  // ev … その こうどうの イベント（ボスと いっしょに くずれおちる 手下も ev.upd に のせる）
  kill(t, element = null, ev = null) {
    // まぼろしの 分身は 消えるだけ（たおした ことに ならない。battle-ch4.js）
    const vanished = mirageVanish(this, t, ev);
    if (vanished) return vanished;
    // 水のろうが こわれる（中の 人が 出る。battle-temple.js）
    const tk = templeKill(this, t, ev);
    if (tk) return tk;
    towerKill(this, t, ev);
    // 1回だけ 起き上がる 魔物（ミイラ兵。monsters の revive）
    const rv = t.side === 'enemy' && !t.revived ? MONSTERS[t.species]?.revive : null;
    if (rv && !(rv.not || []).includes(element)) {
      t.revived = true;
      t.hp = Math.max(1, Math.round(t.maxHp * (rv.hp ?? 0.5)));
      t.status = {};
      return [`${t.name}を倒した…と思ったら、包帯をまき直して起き上がった！`];
    }
    const blocked = rv && (rv.not || []).includes(element) ? [`${t.name}の包帯が、${element === 'fire' ? 'もえつきた' : 'くずれさった'}！`] : [];
    t.alive = false;
    t.hp = 0;
    t.ready = false;
    t.queued = false;
    t.status = {};
    t.buffs = {};
    t.debuffs = {};
    t.cover = null;
    t.telegraph = null;
    t.stance = null;
    t.chant = null;
    t.regen = null;
    for (const q of this.queue) if (q.id === t.id && q.cmd?.type === 'dual') this.releasePartners(q.cmd);
    this.queue = this.queue.filter((q) => q.id !== t.id);
    for (const inv of [...this.invites.values()]) if (inv.from === t.id || inv.to === t.id || inv.partners?.includes(t.id)) this.endInvite(inv, '倒れた');
    if (t.side === 'enemy') {
      this.killed.push(t.species);
      const out = [...blocked, `${t.name}を倒した！`];
      // ボスの 力で うごいていた 手下は、ボスが たおれると いっしょに くずれおちる（ミイラの王アンクと 王のミイラ兵。monsters の minionsFall）
      const fall = MONSTERS[t.species]?.minionsFall;
      const minions = fall ? this.enemies.filter((m) => m.alive && m !== t && fall.includes(m.species)) : [];
      for (const m of minions) {
        this.kill(m);
        if (ev) ev.upd.push(m);
      }
      if (minions.length) out.push(MONSTERS[t.species].fallMsg || '手下の魔物たちも、くずれおちた！');
      // 本物が たおれると、まぼろしの 分身も 消える
      out.push(...mirageDown(this, t, ev));
      return out;
    }
    return [`${t.name}は死んでしまった！`];
  }

  heal(c, t, eff, ev, powMult) {
    if (!t.alive) return;
    // 地われ・のみこまれ の 間は 回復が とどかない（battle-earth.js）
    if (t.status.rift) {
      ev.lines.push(`${t.name}には、回復が届かない！`);
      return;
    }
    const [mn, mx] = eff.base;
    let amt = this.rng.int(mn, mx);
    // ofMax … 最大HPの わりあいで 回復（第139回 千年桜の主の 満開。戦う 人数で HPが かわる ので）
    if (eff.ofMax) amt = (t.maxHp * eff.ofMax) / enemyFixedScale(c);
    else if (!eff.fixed) amt *= powScaleFor(c, c.healPow, eff);
    // 第51回 C3: 雨の 天気は かけた 側の 回復が 強い（battle-weather.js）
    amt = Math.round(amt * powMult * evMods(c, ev).healMul * enemyFixedScale(c) * weatherMult(this, c.side, 'heal') * c9aHealMul(this, c) * c10aHealTo(this, t) * jbHealMul(c, ev));
    const real = Math.min(t.maxHp - t.hp, amt);
    t.hp += real;
    // 第51回 F: 自分の 技・呪文で 回復した ぶん（道具は ev.ability が ない ので 入らない）
    if (real > 0 && ev.ability && ev.id === c.id) {
      const f = this.featOf(c);
      if (f) f.heal += real;
    }
    ev.results = ev.results || [];
    ev.results.push({ id: t.id, heal: real });
    ev.upd.push(t);
    if (t.hp >= t.maxHp) ev.lines.push(`${t.name}のキズがすっかり回復した！`);
    else ev.lines.push(`${t.name}のHPが${real}回復した！`);
  }

  // つよく する こうか（バイキルト・スクルト など）
  // powMult が 1 より 小さい 時だけ 上がりかたが へる（第118回 R1: 転職の ペナルティは なくしたので、仲間の 技では へらない）
  applyBuff(c, t, eff, ev, powMult = 1) {
    if (!t.alive) return;
    // ソリトゥスに ひとりに された 人には、仲間の 補助が とどかない（battle-final.js）
    if (aloneBlock(c, t, ev)) return;
    // 第83回 A班: 強化ふうじの 間は 強化できない（battle-r83a.js）
    if (r83aBuffBlock(this, c, t, ev)) return;
    const k = Math.min(1, powMult);
    // 第38回 C: かかった 人が BUFF_ACTS 回 行動するまで（かけ直すと もどる。前の 版の 時間〈dur〉は つかわない）
    // 第50回 D4: 上の 職業の 技は 回数が のび、超級職から 1回で 2だんかい（skill-tier.js）
    const tm = evMods(c, ev);
    const stats = eff.stats || [eff.stat];
    const mult = eff.mult >= 1 ? 1 + (eff.mult - 1) * k : eff.mult;
    // 2回目は さらに 上がる（2だんかいまで。stackBuff）
    let top = 0, up = 0, maxed = true, evaWas = 0;
    for (const st of stats) {
      if (st === 'eva') {
        const was = t.buffs.eva?.lv || 0;
        evaWas = was;
        const lv = Math.min(BUFF_STACK, was + tm.stages);
        if (!(was >= BUFF_STACK)) maxed = false;
        // 第134回 B1: 分身の術・影分身の術の かわしやすさは「分身」の 札（battle-state-r134.js）
        const bunshin = !!t.buffs.eva?.bunshin || (c === t && isBunshinName(ev?.name));
        t.buffs.eva = { add: Math.min(0.6, (eff.add || 0) * k * lv), lv, left: Math.max(renewLeft(t.buffs.eva, tm.acts), Number.isFinite(t.buffs.eva?.left) ? t.buffs.eva.left : 0), ...(bunshin ? { bunshin: true } : {}) };
        top = Math.max(top, lv);
        up = Math.max(up, lv - was);
      } else {
        const was = t.buffs[st] ? t.buffs[st].lv || 1 : 0;
        const r = stackBuff(t.buffs, st, mult, tm.acts, tm.stages);
        if (!r.max) maxed = false;
        top = Math.max(top, r.lv);
        up = Math.max(up, r.lv - was);
      }
    }
    const names = stats.map(statLabel).join('と');
    // 第134回 B1: 分身の術（かわしやすさだけ）は 分身の 文
    if (stats.length === 1 && stats[0] === 'eva' && t.buffs.eva?.bunshin && !maxed) {
      ev.lines.push(evaWas > 0 ? `${t.name}の分身が、さらに増えた！` : `${t.name}は分身で、攻撃をかわしやすくなった！`);
      ev.upd.push(t);
      return;
    }
    ev.lines.push(maxed ? `${t.name}の${names}は、もうこれ以上上がらない！` : up >= 2 ? `${t.name}の${names}がぐーんと上がった！` : top >= 2 ? `${t.name}の${names}がさらに上がった！` : `${t.name}の${names}が上がった！`);
    ev.upd.push(t);
  }

  // 敵の つよく なる こうかを けす（ツッコミ など）: バフと 力ため。前ぶれ・構え・呪文は けさない
  dispel(t, ev, loud = false) {
    const had = Object.keys(t.buffs || {}).length > 0 || t.charge > 1;
    if (!had) {
      if (loud) ev.lines.push(`しかし${t.name}には、消す力がなかった！`);
      return false;
    }
    t.buffs = {};
    t.charge = 1;
    ev.lines.push(`${t.name}の強くなっていた力が消えた！`);
    ev.upd.push(t);
    return true;
  }

  // じわじわ 回復の 1回ぶん（heal と おなじ 式）
  healAmountOf(c, eff, powMult = 1) {
    const [mn, mx] = eff.base || [5, 8];
    let amt = this.rng.int(mn, mx);
    if (!eff.fixed) amt *= powScaleFor(c, c.healPow, eff);
    return Math.max(1, Math.round(amt * powMult * enemyFixedScale(c)));
  }

  applyDebuff(c, t, d, ev, powMult = 1) {
    if (!t.alive) return;
    if (mirageHit(this, c, t, ev)) return;
    const r = t.resist.debuff ?? 1;
    const chance = (d.chance ?? 0.9) * r * (0.6 + 0.4 * powMult) * (t.boss ? 0.7 : 1);
    if (!this.rng.chance(chance)) {
      ev.lines.push(fmtLine(d.failMsg || 'しかし{t}には効かなかった！', c, t)); // failMsg … その 技だけの 文（第159回: サビマル）
      return;
    }
    // 2回目は さらに 下がる（2だんかいまで。stackBuff）。第50回 D4: 上の 職業の 技は 回数・だんかいが ふえる
    const tm = evMods(c, ev);
    const was = t.debuffs[d.stat] ? t.debuffs[d.stat].lv || 1 : 0;
    const sb = stackBuff(t.debuffs, d.stat, d.mult, tm.acts, tm.stages);
    ev.lines.push(sb.max ? `${t.name}の${statLabel(d.stat)}は、もうこれ以上下がらない！` : sb.lv - was >= 2 ? `${t.name}の${statLabel(d.stat)}ががくんと下がった！` : sb.lv >= 2 ? `${t.name}の${statLabel(d.stat)}がさらに下がった！` : `${t.name}の${statLabel(d.stat)}が下がった！`);
    ev.upd.push(t);
  }

  tryStatus(c, t, eff, ev, powMult = 1) {
    if (!t.alive) return false;
    if (mirageHit(this, c, t, ev)) return false;
    if (r88StatusBlock(this, c, t, eff, ev)) return false; // 第88回 G13班: スーパースターの 間・ボスに きかない 技（battle-r88.js）
    const st = eff.status;
    const r = t.resist[st] ?? 1;
    // 第110回 P班: 状態異常を かける 率（かける 人）・かからない 率（かけられる 人。職業レベルの ボーナス。job-bonus.js）
    const add = c?.side !== t.side ? c?.jb?.inflict || 0 : 0;
    const chance = ((eff.chance ?? 0.5) + add) * r * (0.6 + 0.4 * powMult) * (1 - (c?.side !== t.side ? t.jb?.ward || 0 : 0));
    if (t.status[st] || !this.rng.chance(chance)) {
      if (!eff.quiet && ev.lines.length < 12) ev.lines.push(`しかし${t.name}には効かなかった！`);
      return false;
    }
    const turns = eff.turns ? this.rng.int(eff.turns[0], eff.turns[1]) : 3;
    t.status[st] = { turns };
    const msg = {
      sleep: `${t.name}はねむってしまった！`,
      paralyze: `${t.name}は体がしびれて動けなくなった！`,
      confuse: `${t.name}は混乱した！`,
      blind: `${t.name}はまぼろしに包まれた！`,
      silence: `${t.name}の呪文がふうじこめられた！`,
      poison: `${t.name}は毒におかされた！`,
    }[st];
    ev.lines.push(msg);
    ev.upd.push(t);
    if (t.ready && (st === 'sleep' || st === 'paralyze')) {
      t.ready = false;
      t.atb = 0;
    }
    return true;
  }

  // ───────────── れんけい・合体 ─────────────
  comboMult(c) {
    if (c.side !== 'ally' || !this.cur) return 1;
    if (this.cur.comboCount === undefined) {
      const k = this.combo;
      const chain = k.actor && k.actor !== c.id && this.time - k.time <= COMBO_WINDOW;
      this.cur.comboCount = chain ? k.count + 1 : 1;
    }
    const n = this.cur.comboCount;
    // 2れんけい=1.1ばい、3=1.15、4=1.2、5いじょう=1.25
    return n >= 2 ? Math.min(1.25, 1.05 + 0.05 * (n - 1)) : 1;
  }

  afterDamage(c, ev, element) {
    if (c.side === 'enemy') {
      this.combo = { count: 0, actor: null, element: null, time: -99999 };
      return;
    }
    if (!ev.dealt) return;
    const n = ev.comboCount || 1;
    if (n >= 2) {
      ev.combo = n;
      // 1つの 技で 2回 ダメージの 部品が ある ときも 1行だけ（第138回 V9）
      if (!ev.lines.includes(`れんけい${n}！`)) {
        ev.lines.splice(1, 0, `れんけい${n}！`);
        shiftHits(ev, 1, 1); // 第134回 B1: 何回も 当たった 文の しるしも ずらす（battle-hits.js）
      }
    }
    this.combo = { count: n, actor: c.id, element: element || 'phys', time: this.time };
  }


  // ───────────── 行動の 回数で 数える こうか（第38回 C。buff-acts.js）─────────────
  // この 行動の 前から かかっている バフ・デバフ・かばう（この 行動で かけた ものは、つぎの 行動から 数える）
  heldEffects(c) {
    return new Set([...Object.values(c.buffs || {}), ...Object.values(c.debuffs || {}), c.cover].filter(Boolean));
  }

  // 行動の はじめ: じわじわ回復（のこりの 回数を 1 へらして 回復。地われ・のみこまれ の 間は 回復を 受けられない。battle-earth.js）
  actStart(c, ev) {
    const r = c.regen;
    if (!r || !c.alive) return;
    r.left = leftOf(r) - 1;
    if (r.left <= 0) c.regen = null;
    ev.upd.push(c);
    if (c.status.rift) return;
    const h = Math.min(c.maxHp - c.hp, r.amt);
    if (h <= 0) return;
    c.hp += h;
    ev.lines.push(`${c.name}のHPが${h}回復した！`);
    // 画面: 回復した 人の まどを みどりに 光らせる（client/battle.js）
    (ev.regenHeal = ev.regenHeal || []).push({ id: c.id, heal: h });
  }

  // 行動の おわり: held（行動の 前から かかっていた もの）の のこりを 1 へらす。0 に なったら 切れる（ずっと つづく ものは へらない）
  actEnd(c, held, ev) {
    if (!c.alive) return;
    const back = [];
    let bunshinGone = false;
    for (const kind of ['buffs', 'debuffs']) {
      for (const [st, b] of Object.entries(c[kind] || {})) {
        if (!b || !held.has(b) || !Number.isFinite(b.left)) continue;
        b.left--;
        if (b.left > 0) continue;
        delete c[kind][st];
        // 第134回 B1: 分身の術の かわしやすさが 切れた
        if (st === 'eva' && b.bunshin) bunshinGone = true;
        // 敵の かいひ（空を とぶ など）は だまって 切れる
        else if (c.side === 'ally' || st !== 'eva') back.push(statLabel(st));
      }
    }
    if (back.length) ev.lines.push(`${c.name}の${[...new Set(back)].join('と')}が元にもどった。`);
    if (bunshinGone) ev.lines.push(`${c.name}の分身が消えた！`);
    if (c.cover && held.has(c.cover) && Number.isFinite(c.cover.left)) {
      c.cover.left--;
      if (c.cover.left <= 0) c.cover = null;
    }
    ev.upd.push(c);
  }

  // じわじわ回復の 回数: 仲間が 自分の 技で かけた ときは いつも REGEN_SKILL 回（第118回 R1: 技の Lv は なくした）。道具・合体技・敵は REGEN_BASE
  regenTimesOf(c, ev) {
    if (c.side !== 'ally' || !ev?.ability || ev.dual) return REGEN_BASE;
    return REGEN_SKILL;
  }

  // ───────────── ひらめき ─────────────
  // 技（ふつうの 攻撃は '@atk'）を 使った 回数
  countUse(c, key) {
    if (c.side !== 'ally' || !c.use || !key) return;
    c.use[key] = (c.use[key] || 0) + 1;
    c.useN = (c.useN || 0) + 1; // 第119回 R7: もうすぐ ひらめく 技の 数えなおし（hira-soon.js の hiraSoonOf）
    this.featUse(c, key);
  }

  // ───────────── 第51回 F: 幻の職業の 記録（data/phantom.js）─────────────
  // 家族の キャラ（kind 'player'）と、つれている 人の 仲間（kind 'support'。第66回: 主人公 いがいも 数える）。魔物・ゲスト・敵は 数えない
  featOf(c) {
    if (!c || c.side !== 'ally' || !['player', 'support'].includes(c.kind) || c.mon) return null;
    return c.feat || (c.feat = newFeat());
  }
  // 第66回: 合体技を 使った（参加した みんな）。合体技の 中みから タグ（攻撃の 呪文・回復・補助・弱らせる・剣・雷の 呪文）
  featDual(members, t) {
    if (!t) return;
    const tags = new Set();
    const parts = Array.isArray(t.parts) ? t.parts : [];
    const power = parts.filter((p) => p.type === 'power');
    const foe = (p) => ['enemy', 'enemies', 'group'].includes(p.target || t.target);
    if (t.spell && power.length) tags.add('attackSpell');
    if (t.spell && (t.element === 'bolt' || power.some((p) => p.element === 'bolt'))) tags.add('thunderSpell');
    if (!t.spell && power.length && /剣|斬|刀|つるぎ/.test(t.name || '')) tags.add('sword');
    if (parts.some((p) => p.type === 'heal' || p.type === 'revive')) tags.add(t.spell ? 'healSpell' : 'support');
    for (const p of parts) if (!['power', 'heal', 'revive'].includes(p.type)) tags.add(foe(p) ? 'debuff' : 'support');
    for (const m of members) {
      const f = this.featOf(m);
      if (f) for (const tg of tags) f.use[tg] = (f.use[tg] || 0) + 1;
    }
  }
  // 技を 使った: その 技の タグの 回数
  featUse(c, id) {
    const tags = abilityTags(id);
    const f = tags.length ? this.featOf(c) : null;
    if (f) for (const t of tags) f.use[t] = (f.use[t] || 0) + 1;
  }
  // 敵に ダメージを 与えた（呪文・炎・会心・大きな 一撃）
  featDmg(c, dmg, info, ev) {
    const f = this.featOf(c);
    if (!f) return;
    f.dmg += dmg;
    if (info.element === 'fire') f.dmgFire += dmg;
    const a = ev?.id === c.id && ev.ability ? ABILITIES[ev.ability] : null;
    if (a && (a.kind === 'spell' || a.spellLike)) f.dmgSpell += dmg;
    if (info.crit) f.crit++;
    if (dmg >= BIG_HIT) f.big5000++;
  }

  // 使った 技で ひらめくか（ひらめいたら その 技の id）
  rollHirameki(c, key, cmd) {
    if (c.side !== 'ally' || !c.use || c.mon || !c.penChar?.job || this.noHira) return null; // noHira … 家族ダンジョンの 練習
    for (const [id, h] of Object.entries(HIRAMEKI)) {
      if (!(key in h.from) || c.abilities.includes(id)) continue;
      const a = ABILITIES[id];
      if (!a || !hiraAllowed(c.penChar, id)) continue;
      if (a.weapon && !weaponOk(a, c.weaponCat)) continue;
      if ((a.kind === 'spell' || a.spellLike) && (c.status.silence || this.noSpells)) continue;
      if (a.effect.type === 'mahouken' && this.noSpells) continue;
      if (a.effect.type !== 'mahouken' && !this.hiraTargets(c, a, cmd)) continue;
      const chance = hiraChance(hiraRatio(c.use, h.from));
      if (chance > 0 && this.rng.chance(chance)) return id;
    }
    return null;
  }

  // ひらめいた 技の 相手（もとの 技の 相手が つかえれば そのまま）
  hiraTargets(c, a, cmd) {
    const t0 = cmd?.target ? this.get(cmd.target) : null;
    switch (a.target) {
      case 'enemy': case 'group': {
        const t = t0 && t0.side !== c.side && t0.alive && !t0.fled ? t0 : this.rng.pick(this.sideOf(c, false).filter((x) => x.alive));
        return t ? { target: t.id } : null;
      }
      case 'ally': {
        const t = t0 && t0.side === c.side && t0.alive ? t0 : this.sideOf(c, true).filter((x) => x.alive).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
        return t ? { target: t.id } : null;
      }
      case 'deadAlly': {
        const t = this.sideOf(c, true).find((x) => !x.alive);
        return t ? { target: t.id } : null;
      }
      default: return {};
    }
  }

  // ひらめいた 技を その場で 出す（はじめの 1回は MP いらず）。覚えて、たたかいの あとも 使える
  doHirameki(c, id, cmd, ev) {
    const a = abilityFor(id, c);
    c.abilities = [...c.abilities, id];
    c.hiraNew = [...(c.hiraNew || []), id];
    ev.hirameki = { id, name: a.name, actor: c.id };
    ev.name = a.name;
    ev.ability = id;
    ev.tier = { by: c.id, ...skillMods(c.penChar, id) };
    this.featUse(c, id);
    ev.lines.push(`${c.name}はひらめいた！`);
    ev.extraLock = 900;
    if (a.effect.type === 'mahouken') {
      const spell = ['merazoma', 'merami', 'mera', 'hyadaruko', 'hyado', 'gira', 'io', 'bagi'].find((x) => c.abilities.includes(x)) || 'mera';
      const skill = ['daichi', 'kaiha', 'kuuretsu', 'kabutowari'].find((x) => c.abilities.includes(x)) || 'daichi';
      const tc = this.hiraTargets(c, { target: 'enemy' }, cmd) || {};
      this.doMahouken(c, { spell, skill, target: tc.target }, ev, true);
      return;
    }
    const tc = this.hiraTargets(c, a, cmd) || {};
    const targets = this.targetsFor(c, a, tc);
    ev.lines.push(fmtLine(a.cast || `{a}の${a.name}！`, c, targets[0]));
    this.applyAbility(c, a, tc, ev, 1, targets);
  }

  // ───────────── 合体技（2人・3人・4人。battle-dual.js） ─────────────
  // c が 今 出せる 合体技（exec: 出す しゅんかんの たしかめ。anyGauge: 仲間の ゲージが まだでも よやく できる ものも）
  dualOptionsFor(c, others = null, exec = false, anyGauge = false) { return optionsFor(this, c, others, exec, anyGauge); }
  startDual(c, cmd) { return startDual(this, c, cmd); }
  checkWaits() { checkWaits(this); }
  waitStillOk(c, p) { return waitStillOk(this, c, Array.isArray(p) ? p : (c.waitDual?.partners || [p?.id]).map((id) => this.get(id))); }
  fireWait(c, p) { return fireWait(this, c, p); }
  endWait(c, msg, back = true) { endWait(this, c, msg, back); }
  releasePartners(cmdOrId) { releasePartners(this, cmdOrId); }
  releasePartner(pid) { releasePartners(this, pid); }
  answerDual(pid, cmd) { return answerDual(this, pid, cmd); }
  endInvite(inv, reason, by) { endInvite(this, inv, reason, by); }
  performDual(c, cmd, ev) { performDual(this, c, cmd, ev); }
  dualPartners(cmd) { return partnersOf(cmd); }

  // ───────────── 魔法剣 ─────────────

  // free: ひらめいた ときの はじめの 1回（MP いらず）
  doMahouken(c, cmd, ev, free = false) {
    const sp = ABILITIES[cmd.spell], sk = ABILITIES[cmd.skill];
    const name = sp.name + sk.name;
    ev.name = name;
    ev.lines.push(`${c.name}は剣に${sp.name}を宿らせた！`);
    ev.lines.push(`${name}！`);
    if (this.noSpells) {
      ev.lines.push('しかし呪文の力が、吸い込まれてしまった！');
      return;
    }
    if (c.status.silence) {
      ev.lines.push('しかし呪文はふうじこめられている！');
      return;
    }
    const cost = free ? 0 : mpCost(c.penChar, cmd.spell) + mpCost(c.penChar, cmd.skill);
    if (cost > c.mp) {
      ev.lines.push('しかしMPが足りない！');
      return;
    }
    c.mp -= cost;
    this.countUse(c, cmd.spell);
    this.countUse(c, cmd.skill);
    const t = this.resolveTarget(c, 'enemy', cmd.target);
    if (!t) return;
    this.noteCounter(c, t, ev);
    const spPen = jobPower(c.penChar, cmd.spell);
    const skPen = jobPower(c.penChar, cmd.skill);
    ev.fx = { type: 'ability', anim: 'mahouken', actor: c.id, targets: [t.id], side: 'ally', element: sp.effect.element };
    const skEff = { ...sk.effect, element: sp.effect.element };
    const res = calcPhysCharge(this, c, t, skEff, ev, skPen, sp.effect.element);
    if (res.miss) {
      ev.lines.push(`ミス！${missLine(t)}`);
    } else {
      const magic = this.calcMagic(c, t, sp.effect, spPen);
      const total = Math.round(res.dmg + magic.dmg * 0.6);
      if (res.crit) ev.lines.push('会心の一撃！');
      this.damage(c, t, t.metal && !res.crit ? this.rng.int(0, 1) : total, ev, { crit: res.crit, element: sp.effect.element });
    }
    if (skEff.atbAfter) ev.atbAfter = skEff.atbAfter;
    this.afterDamage(c, ev, sp.effect.element);
  }

  // ───────────── どうぐ ─────────────
  useItem(c, cmd, ev) {
    // 月の鏡・そうびしたまま 使う 道具（battle-ch4.js）
    if (ch4UseItem(this, c, cmd, ev)) return;
    if (gearUse(this, c, cmd, ev)) return; // 第64回 ⑥c: 装備の「使う」効果
    const it = ITEMS[cmd.id];
    ev.name = it.name;
    ev.lines.push(`${c.name}は${it.name}を使った！`);
    if (this.hooks.consumeItem && !this.hooks.consumeItem(c, cmd.id)) {
      ev.lines.push('しかし道具が見つからなかった！');
      return;
    }
    const eff = it.effect;
    const pseudo = { target: it.target };
    const targets = this.targetsFor(c, pseudo, cmd);
    ev.fx = { type: 'item', actor: c.id, targets: targets.map((t) => t.id), side: 'ally', anim: eff.type === 'heal' ? 'heal1' : 'item' };
    switch (eff.type) {
      case 'heal': for (const t of targets) this.heal(c, t, eff, ev, 1); break;
      case 'cure': this.applyAbility(c, { effect: eff, target: it.target, anim: 'heal1' }, cmd, ev, 1); break;
      case 'revive': this.applyAbility(c, { effect: eff, target: 'deadAlly', anim: 'revive' }, cmd, ev, 1); break;
      case 'mpHeal': {
        for (const t of targets) {
          const d = Math.min(t.maxMp - t.mp, this.rng.int(eff.base[0], eff.base[1]));
          t.mp += d;
          ev.lines.push(`${t.name}のMPが${d}回復した！`);
          ev.upd.push(t);
        }
        break;
      }
      // HPと MPを いっしょに（ひみつのダンジョンの お店の 薬。data/items-secret.js）
      case 'multi': for (const t of targets) for (const p of eff.parts || []) {
        if (p.type === 'heal') this.heal(c, t, p, ev, 1);
        else if (p.type === 'mpHeal' && t.alive) { const d = Math.min(t.maxMp - t.mp, this.rng.int(p.base[0], p.base[1])); t.mp += d; ev.lines.push(`${t.name}のMPが${d}回復した！`); ev.upd.push(t); }
      } break;
      case 'escape': {
        if (!this.canFlee) {
          ev.lines.push('しかし逃げられない！');
          break;
        }
        ev.lines.push('辺りがけむりに包まれた！', 'うまく逃げ切れた！');
        ev.fx = { type: 'flee' };
        this.pendingEnd = { outcome: 'flee' };
        break;
      }
      default: ev.lines.push('しかし何も起こらなかった！');
    }
  }

  // ───────────── なかまを よぶ ─────────────
  callHelp(c, eff, ev) {
    const count = eff.count || 1;
    const room = 7 - this.aliveEnemies().length;
    const sp = eff.species || c.species;
    if (room <= 0 || (!eff.count && !this.rng.chance(0.55))) {
      ev.lines.push('しかし何も来なかった！');
      return;
    }
    const n = Math.min(room, count);
    const added = this.addEnemies(Array(n).fill(sp));
    for (const m of added) m.atb = this.rng.float(0, 30);
    ev.lines.push(n > 1 ? `${MONSTERS[sp].name}が${n}ひき現れた！` : `${added[0].name}が現れた！`);
    ev.joined = added.map(pub);
    c.helpCalls = (c.helpCalls || 0) + 1;
  }

  // ───────────── ボスの だんかい ─────────────
  checkPhase(t, ev) {
    const phases = MONSTERS[t.species]?.phases || [];
    for (let i = 0; i < phases.length; i++) {
      const p = phases[i];
      if (t.phaseDone?.[i]) continue;
      if (t.hp / t.maxHp < p.hpBelow) {
        t.phaseDone = t.phaseDone || {};
        t.phaseDone[i] = true;
        ev.phaseLines = (ev.phaseLines || []).concat(p.msg || []);
        // ボスの 段階の こうかは ずっと つづく（left: Infinity）
        if (p.buff?.atk) t.buffs.atk = { mult: p.buff.atk, left: Infinity };
        if (p.debuff?.def) t.debuffs.def = { mult: p.debuff.def, left: Infinity };
        if (p.turns) t.turns = p.turns;
        // 少し 速く なる（砂クジラ。ゲージの たまる はやさの 倍率）
        if (p.speed) t.speed = (t.speed || 1) * p.speed;
        if (p.addActions) t.actions = t.actions.concat(p.addActions);
        if (p.summon) {
          const room = 7 - this.aliveEnemies().length;
          const list = p.summon.slice(0, Math.max(0, room));
          if (list.length) {
            const added = this.addEnemies(list);
            for (const m of added) m.atb = this.rng.float(0, 40);
            ev.joined = (ev.joined || []).concat(added.map(pub));
            ev.phaseLines.push(`${MONSTERS[list[0]].name}が${list.length}ひき現れた！`);
          }
        }
        ev.phase = true;
      }
    }
    // ノクト（1回目）: HPが 半分で 戦いを やめる（勝ち。battle-earth.js）
    earthStop(this, t, ev);
    if (t.fd) fdPhase(this, t, ev);
    // ノクト（本気）の ことば・ソリトゥスの 段階（battle-final.js）
    finalPhase(this, t, ev);
    // ゼンマイ: HPが へると 2だんめ（歯車が あらわれ、文字ばんの 針が 動き出す。battle-tokei6.js）
    tokei6Phase(this, t, ev);
    if (ev.phaseLines && !ev.phaseQueued) {
      ev.phaseQueued = true;
      // メッセージの さいごに つける
      const lines = ev.phaseLines;
      ev.postLines = (ev.postLines || []).concat(lines);
    }
  }

  // ───────────── しょうはい ─────────────
  checkEnd() {
    if (this.pendingEnd || this.over) return;
    if (!this.aliveEnemies().length) {
      this.pendingEnd = { outcome: 'win' };
    } else if (!this.aliveAllies().length) {
      this.pendingEnd = { outcome: 'lose' };
    }
    if (this.pendingEnd) this.queue = [];
  }

  endBattle(res) {
    this.over = true;
    this.pendingEnd = null;
    this.result = {
      outcome: res.outcome,
      killed: this.killed.slice(),
      fled: this.fledEnemies.slice(),
      allies: this.allies.map((a) => ({ id: a.id, charId: a.charId, hp: a.hp, mp: a.mp, alive: a.alive, poison: !!a.status.poison })),
    };
    this.emit({ t: 'end', outcome: res.outcome });
  }

  // ───────────── クライアントへ おくる じょうほう ─────────────
  snapshot() {
    return {
      id: this.id,
      bg: this.bg,
      bgm: this.bgm,
      boss: this.boss,
      canFlee: this.canFlee,
      noSpells: this.noSpells,
      // 第87回 D班: もう 出した 1度だけの 合体技（とちゅうで 入りなおした 人の 一覧も うすく）
      dualUsed: [...this.dualUsed],
      // 月の鏡の 光（まぼろしの 分身が いる たたかいだけ。battle-ch4.js）
      mirror: mirrorSnap(this),
      // 水の守りの歌の のこり（battle-temple.js）
      temple: templeSnap(this),
      // 第51回 C3: 戦いの 天気（battle-weather.js）
      weather: weatherSnap(this),
      // 第143回: フィールドの 天気（battle-sky.js）
      sky: this.sky || undefined,
      skyLook: this.skyLook || undefined,
      // 第3部 第1章 第1幕: 星の子の光（{ light, max }。いない 戦いは null。battle-c9a.js）
      spica: c9aSnap(this),
      // 敵の 強さ（1 … ふつう。ハードなどの ときは 画面に しるし）
      enemyRate: this.enemyRate,
      speed: this.speed,
      textSpeed: this.textSpeed,
      // ウェイトの 設定（今 きいて いるかは 画面が familyFight で 見る。client/battle.js の choosingPause）
      wait: this.wait,
      // 第105回: 会話で 読み終わりを 待つ 戦いか・今 待って いる 会話の 番号（とちゅうから 入った 画面は 読んだ ことに する）
      talkWait: this.talkWait,
      talkSeq: this.talk?.seq || 0,
      combatants: this.combatants.filter((c) => !c.fled).map(pub),
    };
  }
}

// ───────────── つくる ─────────────
// オートで 使わない 技（作戦）。同じ 名前の 技（大神官と 大賢者の ザオリク など）は、どれか 1つが「使わない」なら みんな 使わない（第41回）
// 第118回 R2（M4）: 「使わない 技」は 1つ（autoOff と cmdOff を あわせた もの。shared/cmd-off.js の offList）。
//   オートでも（autoOffFor）、自分で 命令する 時の 技の 一覧でも（cmdOffFor）同じ
export function autoOffFor(char, abilities) {
  return sameNameOff(offList(char), abilities);
}
export function cmdOffFor(char, abilities) {
  return sameNameOff(offList(char), abilities);
}
export function allyFromCharacter(char, init = {}) {
  char = worn(char); // 家族ダンジョンで 選んだ 職業と 装備（その 間だけ。worn.js）
  const st = computeStats(char);
  const abilities = init.abilities || learnedAbilities(char);
  return {
    side: 'ally',
    kind: init.kind || 'player',
    name: char.name,
    charId: char.id,
    controller: init.controller || null,
    auto: !!init.auto,
    // 第118回 R2（K1）: なくした 作戦（じゅもんせつやく）は 読みかえ（ai.js の normTactic）
    tactics: normTactic(init.tactics || char.tactics) || 'balanced',
    // たたかいの 中で さくせんを かえられる 人（キャラの id。じぶん＝その 人、なかま＝もちぬし）と「めいれいさせろ」か
    tacBy: init.tacBy !== undefined ? init.tacBy : (init.kind || 'player') === 'player' ? char.id : null,
    manualTac: !!init.manual,
    look: char.look,
    job: char.job,
    // 顔の 絵は 見た目装備で（shared/look-equip.js。強さは char.equip）
    eq: char.equip ? shownEquipKey(char) : '',
    mon: colorMon(char.species, char.color),
    lv: fightLevel(char), // 家族と 一緒の 時は リーダーの レベルまで（level-cap.js）
    maxHp: st.maxHp,
    hp: Math.max(0, Math.min(st.maxHp, char.hp ?? st.maxHp)),
    maxMp: st.maxMp,
    mp: Math.max(0, Math.min(st.maxMp, char.mp ?? st.maxMp)),
    atk: st.atk, dfn: st.dfn, agi: st.agi, mag: st.mag, healPow: st.heal,
    weaponCat: st.weaponCat,
    weaponId: char.equip?.weapon || null, // エフェクト用（ぶきごとに みためを かえる）
    // アクセサリー（そうびしたまま 使える 道具。魔神のランプ。battle-ch4.js）
    acc: char.equip?.acc || null,
    onHit: st.onHit,
    crit: st.crit || 0, mpRegen: st.mpRegen || 0, // レア装備: 会心の 出やすさ・行動ごとの MP回復（第31回）
    // 第110回 P班: 職業レベルの ボーナスの 見えない 値（会心・呪文の 会心・状態異常・回復量・かわす・受ける ダメージ・ゲージ・MP回復・生き返り・弱点。job-bonus.js）
    jb: st.jb ? { ...st.jb } : null,
    // 第64回 ⑥c: れん金で つけた 装備の 効果（味方の 人・仲間。data/gear-fx.js）
    ...(char.species ? {} : gearFxActor(char)),
    resist: { ...st.resist },
    race: char.species ? (MONSTERS[char.species]?.race || 'beast') : 'human',
    abilities,
    // オートの ときに 使わない 技（作戦の「オートで使う技」。ai.js）
    autoOff: autoOffFor(char, abilities),
    // 第71回: 自分で 命令する ときに 技の 一覧に 出さない 技（client/battle.js の openCommand）
    cmdOff: cmdOffFor(char, abilities),
    penChar: { job: char.job, jobs: char.jobs },
    // お気に入りの 技（ならび じゅん。第72回で 30 → 60。第114回 A1班: 今の 職業の セット・FAV_MAX〈16〉こ まで。shared/favorites.js）
    // 第120回 R10: 呪文・技 それぞれ 16こ まで（favCap）
    favs: char.species ? [] : (Array.isArray(char.favorites) ? favCap(char.favorites) : []),
    // 技を 使った 回数（ひらめきの もと）と、この たたかいで ひらめいた 技
    use: char.species ? null : { ...(char.skillUse || {}) },
    hiraNew: [],
    atb: 0, ready: false, queued: false,
    buffs: {}, debuffs: {}, status: char.status?.poison ? { poison: { turns: 99 } } : {},
    alive: (char.hp ?? 1) > 0,
    charge: 1,
    cover: null,
  };
}

// 第110回 T班: 人数で かわる ダメージの 倍率（data/boss-r110.js の dmgK: { k, few: [1人, 2人, 3人, 4人, 5人], bare: [2人, 3人], solo }）
//   k × 人数の 倍率。人数の 数え方は battle-c9a.js の pickPeople と 同じ（solo … 仲間なしの ひとり → bare … 仲間なしの 人 2人・3人 → few … 家族の キャラの 数）
export function dmgKFor(d, allies) {
  const al = (allies || []).filter((a) => a.kind !== 'guest');
  const players = al.filter((a) => a.kind === 'player').length;
  let r = 1;
  if (al.length === 1 && d.solo != null) r = d.solo;
  else if (al.length >= 2 && al.length <= 3 && al.every((a) => a.kind === 'player') && Array.isArray(d.bare)) r = d.bare[al.length - 2] ?? 1;
  else if (Array.isArray(d.few)) r = d.few[Math.max(1, Math.min(5, players || 4)) - 1] ?? 1;
  return (d.k ?? 1) * r;
}

// 第135回 F6: 前ぶれの ない 1回の 行動で 1人が 受ける ダメージの 頭打ち（敵の soft: { from, k, top }。最大HPに 対する わりあい）
//   from を こえた ぶんは k だけ のこり、top より 上には ならない（満タンなら かならず 立って いる）。何回も 当たる 技は 合計で 見る。
//   前ぶれの ある 大技（ev.big）には かからない（tellK で 強さを かえられる）。ただし 身を 守って いた 人は、満タンなら かならず 立って いる（守った かいが ある ように）。
//   味方の 行動の 中の 反撃・歌い返しは 構えの 前ぶれが あるので そのまま
const softSum = new WeakMap(); // その 行動で もう 受けた ぶん（画面には 送らない）
export function softHit(c, t, dmg, ev) {
  if (ev?.big) {
    if (c.tellK > 0) dmg = Math.max(1, Math.round(dmg * c.tellK));
    if (!t.defending) return dmg;
  }
  if (!c.soft || ev?.id !== c.id) return dmg;
  const { from, k, top } = c.soft;
  const f = (x) => (x <= from ? x : Math.min(top, from + (x - from) * k));
  if (!softSum.has(ev)) softSum.set(ev, {});
  const raw = softSum.get(ev);
  const r0 = raw[t.id] || 0, r1 = (raw[t.id] = r0 + dmg / t.maxHp);
  return Math.max(1, Math.round((f(r1) - f(r0)) * t.maxHp));
}

export function enemyFromSpecies(sp) {
  const m = MONSTERS[sp];
  if (!m) throw new Error('unknown monster ' + sp);
  return {
    side: 'enemy', kind: 'monster', species: sp,
    name: m.name, baseName: m.name, letter: '',
    lv: m.lv, maxHp: m.hp, hp: m.hp, maxMp: m.mp || 0, mp: m.mp || 0,
    atk: m.str, dfn: m.def, agi: m.agi, mag: m.mag || 0, healPow: m.mag || 0,
    dmgK: m.dmgK || 0, spdK: m.spdK || null, soft: m.soft || null,
    resist: { ...(m.resist || {}) }, race: m.race, metal: !!m.metal, flying: !!m.flying, boss: !!m.boss,
    turns: m.turns || 1, size: m.size,
    // こうどうゲージの とくべつな 速さ（ボスは ATB.boss。monsters の speed が あれば そちら）
    speed: m.speed || (m.boss ? ATB.boss : 1),
    actions: m.actions.slice(),
    abilities: [],
    atb: 0, ready: false, queued: false,
    buffs: {}, debuffs: {}, status: {},
    alive: true, charge: 1, telegraph: null, used: {}, recent: [],
  };
}

// クライアントに みせる じょうほう
// 技の メッセージ（{a}＝使った人 {t}＝相手）
function fmtLine(tmpl, c, t) {
  return String(tmpl).replaceAll('{a}', c.name).replaceAll('{t}', t ? t.name : '');
}

// 属性の 効きぐあい（resist の かず → 弱点・効きにくい・効かない）
export function affinityOf(r) {
  if (r === 0) return 'null';
  if (r >= 1.2) return 'weak';
  if (r <= 0.8) return 'resist';
  return 'normal';
}

export function pub(c) {
  const st = Object.keys(c.status || {});
  // 2だんかいめは '+atk2' など（client/ui/info.js の buffNames で ↑↑）
  const lvTag = (b) => (b?.lv >= 2 ? '2' : '');
  const buffs = [...Object.entries(c.buffs || {}).filter(([, b]) => b).map(([k, b]) => '+' + k + lvTag(b)), ...Object.entries(c.debuffs || {}).filter(([, b]) => b).map(([k, b]) => '-' + k + lvTag(b))];
  // 第38回 C: のこりの 行動の 回数（'+atk' → 3。ずっと つづく ものは 入れない）
  const buffLeft = {};
  for (const [sign, map] of [['+', c.buffs], ['-', c.debuffs]]) {
    for (const [k, b] of Object.entries(map || {})) if (b && Number.isFinite(b.left)) buffLeft[sign + k] = b.left;
  }
  return {
    ...(c.fd ? fdPub(c) : {}),
    id: c.id, side: c.side, kind: c.kind, name: c.name, species: c.species, charId: c.charId,
    controller: c.controller, auto: c.auto, look: c.look, job: c.job, eq: c.eq, mon: c.mon, lv: c.lv,
    waitDual: c.waitDual ? { id: c.waitDual.id, partner: c.waitDual.partner, partners: c.waitDual.partners } : null, dualTarget: c.dualTarget || null, dualWith: c.dualWith || null, dualHold: !!c.dualHold,
    hp: c.hp, maxHp: c.maxHp, mp: c.mp, maxMp: c.maxMp,
    atb: Math.round(c.atb * 10) / 10, rate: atbRate(c),
    ready: !!c.ready, queued: !!c.queued, alive: !!c.alive, fled: !!c.fled, status: st, buffs, buffLeft,
    defending: !!c.defending, telegraph: !!c.telegraph, stance: c.stance?.kind || null, boss: !!c.boss, size: c.size, slot: c.slot,
    // じわじわ 回復が かかっている（のこりの 回数。第38回 C）
    regen: c.regen ? leftOf(c.regen) : undefined,
    // 呪文を となえて いる（よみがえりの呪文）: とぎれるまでの ダメージの たまりぐあい（0〜1）
    chant: c.chant ? Math.min(1, Math.round((c.chant.dmg / c.chant.need) * 100) / 100) : null,
    chantSpell: !!c.chant?.spell,
    // まぼろしの 分身の いる たたかいの 本物（足もとに 小さな 影。battle-ch4.js）
    shade: !!c.shade,
    // 砂に もぐっている（ねらえない）: 1 … もぐった / 2 … 砂が もり上がった（つぎの 番に とび出す）。battle-ch4.js
    burrow: c.burrow ? (c.burrow.warned ? 2 : 1) : 0,
    ...(c.burrow?.place && c.burrow.place !== 'sand' ? { burrowIn: c.burrow.place } : {}), // もぐった 所（砂 いがい。battle-ch4.js の BURROW_PLACE）
    // そうびしている アクセサリーと、この たたかいで もう 使ったか（魔神のランプ）
    acc: c.side === 'ally' ? c.acc || null : undefined,
    accUsed: c.side === 'ally' ? !!c.equipUsed?.length : undefined,
    // 第64回 ⑥c: 道具として 使える 装備の 効果（[{ slot, id, ability }]）
    gearUses: c.side === 'ally' && c.gearUses?.length ? c.gearUses : undefined,
    abilities: c.side === 'ally' ? c.abilities : undefined,
    weaponCat: c.side === 'ally' ? c.weaponCat : undefined,
    // 第88回: 品の とどく 広さ（'group' | 'enemies'。client/battle.js の ねらう 相手）
    reach: c.side === 'ally' && c.gearReach ? c.gearReach : undefined,
    // 第115回: たたかうの 弱点の しるし（武器の 属性・種族に 強い 倍。shared/skill-identity.js の attackMark）
    atkWk: c.side === 'ally' ? atkWkOf(c) : undefined,
    pc: c.side === 'ally' ? c.penChar : undefined,
    // 第119回 R7: もうすぐ ひらめく 技（[{ id, req: [[もとの 技, 回数, いる 回数]] }]。技の 一覧の 黄色・説明の 1行。shared/hira-soon.js）
    hiraSoon: c.side === 'ally' ? hiraSoonOf(c) : undefined,
    // 今の 魔力・回復魔力（バフも 入れる）。技の せつめいで 今の 魔力での ダメージを 出す（第50回 N1。shared/skill-power.js）
    //   第119回 R8: ki … ためた 気（技の せつめいの「気：2／3」。気を ためる 技を 覚えて いる 人だけ。battle-ki.js）
    pow: c.side === 'ally' ? { mag: Math.round(effMag(c)), heal: Math.round(c.healPow || 0), ki: kiPub(c).ki } : undefined,
    favs: c.side === 'ally' ? c.favs : undefined,
    // 第71回: 命令の 一覧に 出さない 技（client/battle.js の openCommand）。第118回 R2: autoOff と 同じ 中み
    cmdOff: c.side === 'ally' && c.cmdOff?.length ? c.cmdOff : undefined,
    // 第111回 A班: オートで 使わない 技（戦いの 技の 一覧の 印。client/battle.js の abilityMenu。切りかえは world/tactics.js の battleAutoOff）
    autoOff: c.side === 'ally' && c.autoOff?.length ? c.autoOff : undefined,
    tactics: c.side === 'ally' ? (c.manualTac ? 'manual' : c.tactics) : undefined,
    tacBy: c.side === 'ally' ? c.tacBy || null : undefined,
    covering: c.cover ? c.cover.target : null,
    coverLeft: c.cover && Number.isFinite(c.cover.left) ? c.cover.left : undefined,
    // 水の衣・光（呪文を はね返す）・大波の 前ぶれ・鏡のうつし身・水のろうの 中の 人（battle-temple.js）
    ...templePub(c),
    // 見通しの目に 読まれている 種類（battle-ch5.js）
    ...towerPub(c),
    // バリアの のこり・先読み・剣気・二重呪文（battle-r51b.js）
    ...r51bPub(c),
    // ようかい化・大よう化・おすわり！（第82回 A。battle-r82a.js）
    ...r82aPub(c),
    // 今の 玉・きょだい化・雷神の守り（第82回 B。battle-r82b.js）
    ...r82bPub(c),
    // おにの手・かくせい・体をはって守る（第83回 B。battle-r83b.js）
    ...r83bPub(c),
    // 作戦・強化ふうじ・先読みの策・守りの旗（第83回 A。battle-r83a.js）
    ...r83aPub(c),
    // 水と お湯の すがた・心の水・敵前だい逃亡・いかり（第84回 B。battle-r84b.js）
    ...r84bPub(c),
    // れい丸の 数・仲間のために・立ち上がり（第84回 A。battle-r84a.js）
    ...r84aPub(c),
    // まどかの けっかい・るいの まぼろしの のこり（第85回 B。battle-r85b.js）
    ...r85bPub(c),
    // となえて いる（第85回 A。battle-r85a.js）
    ...r85aPub(c),
    // れい丸・しょう天はの かまえ（第86回 B。battle-r86b.js）
    ...r86bPub(c),
    // ためた力・きずなの力・人とようかいのきずな（第86回 A。battle-r86a.js）
    ...r86aPub(c),
    // 天地魔闘の構え（第88回 M1。battle-r88m.js）
    ...r88mPub(c),
    // ともしび・スイトール1号・ホシモリの 夜明けの めもり（第3部 第1章 第1幕。battle-c9a.js）
    ...c9aPub(c),
    // 第134回 B1: 分身・影分身・敵の 力ため・バリア・剣気・二重呪文・先読み（battle-state-r134.js）
    ...stateR134Pub(c),
    // ためた 気・力ため（第119回 R8。battle-ki.js）
    ...kiPub(c),
  };
}

// ───────────── こうかを かけた あとの つよさ ─────────────
export function effAgi(c) {
  let v = c.agi;
  if (c.buffs?.agi) v *= c.buffs.agi.mult;
  if (c.debuffs?.agi) v *= c.debuffs.agi.mult;
  return v;
}
export function effAtk(c) {
  let v = c.atk;
  if (c.buffs?.atk) v *= c.buffs.atk.mult;
  if (c.debuffs?.atk) v *= c.debuffs.atk.mult;
  return v;
}
export function effMag(c) {
  let v = c.mag || 0;
  if (c.buffs?.mag) v *= c.buffs.mag.mult;
  if (c.debuffs?.mag) v *= c.debuffs.mag.mult;
  return v;
}
export function effDfn(c) {
  let v = c.dfn;
  if (c.buffs?.def) v *= c.buffs.def.mult;
  if (c.debuffs?.def) v *= c.debuffs.def.mult;
  return v;
}
// HPが 少ないほど 強く なる（社ちく・ブラックきぎょうの星。jobs.js の passive.grit）
// HPが まんたんなら 1倍、HPが 0に ちかいほど 1 + grit 倍
export function gritMult(c) {
  const g = c?.side === 'ally' ? JOBS[c.job]?.passive?.grit : 0;
  if (!g || !(c.maxHp > 0)) return 1;
  return 1 + g * clamp(1 - c.hp / c.maxHp, 0, 1);
}

// 呪文が ふうじられた 場所で 使えない 技（呪文・呪文の ような 技・魔法剣）。client/battle.js の コマンドも おなじ きまり
export const SEALED_REASON = 'ここでは呪文がふうじられている！';
export function spellSealed(a) {
  return !!a && (a.kind === 'spell' || !!a.spellLike || a.effect?.type === 'mahouken');
}


function statLabel(stat) {
  return { atk: '攻撃力', def: '守備力', agi: '素早さ', mag: '魔力', eva: 'かいひりつ', breath: 'ブレスたいせい' }[stat] || stat;
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function avg(arr) { return arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : 0; }
