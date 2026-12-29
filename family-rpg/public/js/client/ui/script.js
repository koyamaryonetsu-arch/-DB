// だいほんの さいせい（メッセージ・えらぶ・えんしゅつ）
import { isFdMap } from '../../shared/data/family-dungeon.js';
import { el } from './dom.js';
import { paintRare, useNames, gameNames } from './rarity.js';
import { landNow } from '../../shared/land-names.js';
import { showNames17, hideNames17 } from '../render/c17d-names.js'; // 第159回: 星の 間の 名前
import { ListMenu, askText } from './dom.js';
import { openDish } from './family-dish.js'; // 第147回: わが家の一品
import { handPic, handRow, openTe19 } from '../c19b-te.js'; // 第6部 第2章 第2幕: 手の 形
import { platterCanvas, dishCanvas } from '../render/dish-art.js'; // 第148回: 大皿・スタッフロールの 一品
import { togetherUI, closeTogether } from './together.js'; // 第159回: 家族 みんなで 答える（第5部 第3章 第4幕）
import { skyName, title17, clearTitle17 } from './title17.js';
import { nameLandUI, nameLandWait, landShownFx, closeNameLand } from './name-land.js'; // 第150回: 名前をつける
import { hikkoshiUI } from './hikkoshi18.js'; // 第6部 第3幕: 引っ越し屋の 盤
import { backAction } from '../../shared/choice-back.js';
import { seatChoice } from './choice-seat.js';
import { openServiceUI } from './services.js';
import { monsterCanvas } from '../render/monsters.js';
import { kingReady } from '../render/c15d-king.js'; // 第3章: 王の 絵を 待つ
import { monInto, monReady, fineOf } from '../render/mon-fine-cache.js'; // 第138回: こまかい 魔物の 絵
import { npcSprite } from '../field.js';
import { reportError } from '../errlog.js';
// 第76回: お仕事いらい板の 大きな はり紙
import { paperPop } from './paper-pop.js';
// 第88回 G3班: まぼろしの回廊の とびらの まど（rivals-r88.js）
import { rivalPop } from './rivals-r88.js';
import { fdPop } from './fd-pop.js';
// 第6章: 時の砂時計の 砂の うず
import { timeShiftFx, clearTimeShift } from '../time-shift.js';
// 第117回 T班: 魔物の 卵の 絵（卵を もらう・かえる 所。ui/eggs.js）
import { eggCanvas } from './eggs.js';
// 色ちがいの 魔物の 絵（卵から 色ちがいが かえった 時）
import { ensureVariantId } from '../../shared/data/variants.js';
// 第94回 A班: 見はらし台で 画面を 広く 引く（client/c10a-view.js）
import { setWide10a } from '../c10a-view.js';
import { seatMates, walkMates } from '../mate-seat.js'; // 台本の 間の 家族の 立つ 所
import { sceneWait } from '../scene-wait.js';
import { pic18, voice18, closePic18, clear18 } from './pic18.js'; // 第6部: 画面 いっぱいの 絵・遠くの 声

const TYPE_MS = 28;
// おぼえて ある 絵（1まいを 使いまわす canvas）を、画面に 置く ための 写し
const copyOf = (src, w) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.style.width = `${w}px`; c.style.height = `${w * src.height / src.width}px`; return c; };

// 第150回: まわりの 何も ない 所を 切った 絵（卵など。1まい だけ 見せる 時に まん中へ）
function trimmed(im) {
  if (!im) return im;
  const { width: w, height: h } = im, d = im.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return im;
  const c = document.createElement('canvas');
  c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.res = im.res;
  c.getContext('2d').drawImage(im, -x0, -y0);
  return c;
}

// 切れて もどった 時に、もう 読んだ 所を くり返さない（サーバーは 今の 段を 頭から 送り直す）
//   mark { runId, n, sig, who, i } … その 段の i 番めの 手前まで 見た。答えを 送る 物（えらぶ・名前など）は、答えが とどいたか 分からないので 必ず もう一度 聞く
//   画面を 開き直した 時の ために、タブの 記録（sessionStorage）にも おく。セーブには 書かない
const ASKS = new Set(['choice', 'askText', 'nameLand', 'together', 'hikkoshi18']), MARK = 'fr_script_mark';
export const scriptSig = (steps) => steps.map((st) => (st[0] === 'say' ? st[2] : st[0])).join('|').slice(0, 4000);
export const resumeAt = (mark, msg, who) => (!mark || msg.skip || msg.n === undefined || mark.runId !== msg.runId || mark.n !== msg.n || mark.who !== who || mark.sig !== scriptSig(msg.steps) ? 0 : Math.min(mark.i, msg.steps.length));

export class ScriptPlayer {
  constructor(game) {
    this.game = game;
    useNames(() => gameNames(game, landNow())); // 名前の 中の 装備の 名前には 色を つけない
    this.queue = [];
    this.running = false;
    this.gen = 0;
  }

  enqueue(msg) {
    this.queue.push(msg);
    if (!this.running) this.run();
  }

  async run() {
    const gen = this.gen;
    this.running = true;
    this.game.busy = true;
    try {
      while (this.queue.length) {
        const msg = this.queue.shift();
        this.now = msg;
        // 見て いる 人の 場面は、とちゅうで 戦いが 始まったら のこりを 飛ばす（skipForBattle）
        const skip = new Promise((r) => { this.skipNow = r; });
        let choice;
        const from = this.resume(msg), mark = msg.skip || msg.n === undefined ? null : { runId: msg.runId, n: msg.n, sig: scriptSig(msg.steps), who: this.game.me?.id, i: from };
        for (const step of from ? msg.steps.slice(from) : msg.steps) {
          let r;
          this.restUntil = msg.skip ? 0 : performance.now() + (step[0] === 'wait' ? (Number(step[1]) || 0) + 400 : step[0] === 'move' ? 8000 : step[0] === 'names17' && step[1] !== 'off' ? 111000 : 0); // 終わりの 分かって いる 長い 間・役者が 歩いて いる 間（game.js の watchStuck: 止まって いない）
          try {
            if (msg.skip) this.fastStep(step, msg);
            else r = await Promise.race([this.step(step, msg), skip]);
          } catch (e) {
            // 1つの えんしゅつが こわれても とまらない（「だいほん中」の まま うごけなく ならない ように つぎへ）
            reportError(this.game, e, `script:${step?.[0]}`);
            this.closeDialog();
          }
          if (gen !== this.gen) return; // とちゅうで リセットされた
          if (mark && !mark.stop) { if (ASKS.has(step[0])) mark.stop = true; else { mark.i += 1; this.keepMark(mark, step[0] === 'say'); } }
          // 第120回 A班: 文字を 入れる（askText）の 答えも 同じ 形で かえす
          if (step[0] === 'choice' || step[0] === 'askText' || step[0] === 'nameLand' || step[0] === 'together' || step[0] === 'hikkoshi18') choice = r;
        }
        if (!msg.spectator) {
          const ack = { t: 'ack', runId: msg.runId, n: msg.n, choice }; // n … 何番目の ところへの 返事か（shared/world/scripts.js）
          this.game.ackRun = ack; // 次の ところが 来るまで 待って いる（game.js の watchStuck）
          this.game.net.send(ack);
        }
      }
    } finally {
      if (gen === this.gen) {
        this.running = false;
        this.now = null;
        this.skipNow = null;
        this.closeDialog();
        if (this.game.scriptEnded) { closeNameLand(); closeTogether(); clearTitle17(); closePic18(); }
        if (this.game.scriptEnded) this.game.endScript();
      }
    }
  }

  keepMark(mark, save) {
    this.mark = mark;
    if (save) try { sessionStorage.setItem(MARK, JSON.stringify(mark)); } catch { /* 記録できない 画面 */ }
  }

  // もう 見た 所は、文を 出さずに 人の 出入り・場所だけ そろえる。もどり値 … 何番めから 見せるか
  resume(msg) {
    if (msg.skip || msg.n === undefined) return 0;
    let mark = this.mark;
    if (!mark) try { mark = JSON.parse(sessionStorage.getItem(MARK) || 'null'); } catch { mark = null; }
    const i = resumeAt(mark, msg, this.game.me?.id), last = {};
    for (const st of msg.steps.slice(0, i)) {
      if (['fade', 'bgm', 'showMon', 'showEgg', 'pic18'].includes(st[0])) { last[st[0]] = st; continue; } // さいごの 1つだけ
      try { this.fastStep(st, msg); } catch (e) { reportError(this.game, e, `script:${st?.[0]}`); }
    }
    for (const st of Object.values(last)) if (st[0] !== 'fade' || st[1] === 'out') this.step(st, msg);
    return i;
  }

  // 戦いが 始まった（game.js の onBattleStart）: 見て いる 人が まだ 前の 場面を 読んで いる 時は、のこりを 飛ばす（第135回）
  //   前は リーダーが 先に 戦いに 入ると、2人目の 画面に 会話の 窓と 全面の 板（.talk-catcher）が のこって、コマンドが 押せなかった
  //   （文は 自動で 送られるが 長い・['move'] は 戦いの 間 終わらない）。人の 出入り・場所・目標などの「あとに のこる こと」だけ、すぐに そろえる
  //   自分が 進めて いる 台本（spectator で ない）は 飛ばさない … 答えを サーバーが まって いる
  skipForBattle() {
    const list = [this.now, ...this.queue].filter((m) => m?.spectator);
    this.game.field?.finishMoves();
    if (!this.running || !list.length) return;
    for (const m of list) m.skip = true;
    if (!this.now?.spectator) return;
    this.popClose?.();
    this.sayClose?.();
    this.rolling = false;
    document.querySelectorAll('#fx .roll, #fx .chapter, #fx .crest-fx').forEach((x) => x.remove());
    clearTimeShift(); closeTogether(); clearTitle17(); clear18(); // 第159回
    document.getElementById('curtain')?.classList.remove('on', 'flash');
    this.closeDialog();
    this.skipNow?.();
  }

  // その 台本を ここで 終わりに（返事は 送らない。みんなが 先へ 進んだ 時）
  cutShort(runId) {
    for (const m of [this.now, ...this.queue]) if (m?.runId === runId) m.skip = m.spectator = true;
    if (this.now?.runId !== runId) return;
    this.popClose?.();
    this.sayClose?.();
    this.closeDialog();
    this.skipNow?.();
  }

  // 選ぶ 時間が すぎた（サーバーは もう 先へ。world/scripts.js の autoPick）
  closeChoice(runId, n) { if (this.now?.runId === runId && this.now.n === n) this.choiceClose?.(0); }

  // 飛ばす 時の 1つ: 見せる だけの 物（文・待つ・音・光・題）は 出さない。あとに のこる 物は すぐに おわりの 形に
  fastStep(st, msg) {
    const g = this.game;
    const [op, ...a] = st;
    switch (op) {
      case 'actor': case 'face': case 'remove': case 'hideNpc': case 'guestHide': case 'followSeats': case 'hideMe': case 'stage': case 'night': case 'weather': case 'objective': case 'teleport': case 'clock': // 'pic18' は 出さない（見せる だけの 物。飛ばす 時は 戦い・飛ぶ 画面・場面の 終わりが 先に 来て いる。出すと 戦いの 上に かぶさる）
        this.step(st, msg);
        return;
      case 'move':
        g.field.moveActor(a[0], a[1], a[2]);
        g.field.finishMoves();
        return;
      case 'ride':
        g.field.ride(a[0], a[1], a[2]);
        g.field.finishMoves();
        return;
      case 'look':
        g.field.lookAt = a.length >= 2 ? { x: a[0], y: a[1], fit: a[2] || null } : null;
        return;
      case 'c10Wide':
        setWide10a(g.field, !!a[0]);
        return;
      case 'bgm': // 戦いの 曲は 止めない。戦いの あとの 曲だけ おぼえる
        g.scriptBgm = a[0];
        return;
      default:
    }
  }

  // つなぎなおした ときなど: いま とちゅうの だいほんを すてる
  reset() {
    this.gen += 1;
    this.rolling = false;
    document.querySelectorAll('#fx .roll').forEach((x) => x.remove());
    clearTimeShift();
    // 第76回: とちゅうの はり紙の 大きな まど
    this.popClose?.();
    this.queue = [];
    this.running = false;
    this.now = null;
    this.skipNow = null;
    this.advance = null;
    closeNameLand();
    closeTogether();
    clearTitle17();
    closePic18();
    this.closeDialog();
  }

  fill(text, msg) {
    return String(text).replaceAll('{name}', msg.who || this.game.me?.name || '');
  }

  async step(st, msg) {
    const g = this.game;
    const [op, ...a] = st;
    if (op !== 'nameLand' && op !== 'landShown') closeNameLand(); // 待って いる 間の 小さな 立て札は、次の 場面で 消える
    switch (op) {
      case 'say': return this.say(a[0] ? this.fill(a[0], msg) : null, this.fill(a[1], msg), msg.spectator, a[2]);
      case 'choice':
        // 第76回: お仕事いらい板の はり紙は 大きな まど（client/ui/paper-pop.js）
        if (a[3]?.kind === 'famdun') return fdPop(this, a[3], a[0], a[1], msg.spectator, msg.who); // 家族ダンジョンの 一覧
        if (a[3]?.kind === 'rival') return rivalPop(this, a[3], a[1], msg.spectator, msg.who);
        if (a[3] && typeof a[3] === 'object') return paperPop(this, a[3], a[1], msg.spectator, msg.who);
        return this.choice(this.fill(a[0], msg), a[1], msg.spectator, msg.who, a[2]);
      // 第120回 A班: 文字を 入れる まど（第4部の 船の 名前）。見て いる なかまは 待つだけ
      case 'askText':
        if (msg.spectator) return null;
        this.closeDialog();
        return askText(g.input, { title: a[0], max: a[1]?.max || 8, placeholder: a[1]?.placeholder || '' }).then((v) => v ?? '');
      case 'hikkoshi18': this.closeDialog(); return hikkoshiUI(g, a[0], { watch: msg.spectator, who: msg.who }); // 第6部: 引っ越し屋の 盤
      // 第150回: 名前をつける・つけた 名前を 大きく 見せる
      case 'nameLand':
        this.closeDialog();
        if (msg.spectator) return nameLandWait(g, a[0], a[1] || {});
        return nameLandUI(g, a[0], a[1] || {});
      // 第159回: みんなで 答える・空の 大きな 名前・題の 字が かわる
      case 'together':
        this.closeDialog();
        return togetherUI(g, a[0] || {}, msg);
      case 'pic18': // 第6部: ['pic18', 絵, { … }]・['pic18'] で しまう。待たない（間は 台本の wait）
        return pic18(g, a[0], a[1] || {});
      case 'voice18':
        return voice18(g, this.fill(a[0], msg), a[1]);
      case 'skyName':
        this.closeDialog();
        return skyName(g, a[0], a[1]);
      case 'title17':
        this.closeDialog();
        return title17(g, a[0] || {});
      case 'landShown':
        this.closeDialog();
        return landShownFx(g, a[0], a[1], a[2]);
      case 'names17': if (a[0] === 'off') return hideNames17(g); this.closeDialog(); return showNames17(g); // 第159回: 星の 間の 名前が ぜんぶ 上がるまで
      // 第147回: わが家の一品（家族 ひとりずつ。見て いる 人も 自分の 分を 決める）
      case 'dish':
        this.closeDialog();
        if (a[0] === 'new' && g.me?.dish) return null;
        return openDish(g, { sp: this });
      case 'te19': this.closeDialog(); return openTe19(g);
      case 'fade': if (a[0] === 'in' && g.field?.game && g.field.hasFlag('c18a_start')) return sceneWait(g.field, wait).then(() => g.fade(false)); return g.fade(a[0] === 'out'); // 第6部から: 家具の 絵が できて から
      case 'flash': return g.flash();
      case 'shake':
        g.field.shakeT = 700;
        g.audio.sfx('rumble');
        return wait(500);
      case 'night':
        // 'day' … 夜でも 明るく（舞台の 明かり など。第135回 F6）・true … 夜・'dusk' … 夕方（町の 中でも。c15-light.js の 色）・false／なし … 本当の 時こくに もどす
        g.field.nightOverride = a[0] === 'day' ? false : a[0] === 'dusk' ? 'dusk' : a[0] ? true : null;
        return null;
      case 'clock':
        // 宿屋で ねている あいだに 時間が すすんだ（sky.js）
        g.sky?.scriptClock(a[0]);
        return null;
      case 'bgm':
        if (a[0] === null) g.audio.stop(0.4);
        else if (a[0] === 'resume') g.audio.play(g.field.areaBgm());
        else {
          g.audio.play(a[0]);
          // 第146回 F班: ['bgm', 曲, { level, phase }] … 曲を 止めずに 楽器の 数（強さ 0〜1）・だんを かえる（空の 荷車の 曲。次の 小節の 頭から）
          if (Number.isFinite(a[1]?.level)) g.audio.setIntensity(a[1].level);
          if (Number.isFinite(a[1]?.phase)) g.audio.setPhase(a[1].phase);
        }
        g.scriptBgm = a[0];
        g.scriptLevel = a[1]?.level ?? null; // 場面の 強さ（その 場所の 曲を 場面で 小さく する 時。audio-scene.js の level19）
        return null;
      case 'walk18': return walkMates(g.field, a[0], g.sid); // 第6部: 家族が 1人ずつ 選んだ 所へ（world/stand18.js）
      case 'sfx':
        g.audio.sfx(a[0]);
        return null;
      case 'wait': if (a[1]) this.closeDialog(); return wait(a[0]); // ['wait', ms, true] … 文の まども しまって 待つ（どちらも ボタンで 飛ばない）
      case 'actor':
        g.field.spawnActor(a[0], a[1]);
        return null;
      // ['move', id, 道, { speed, keepDir, nowait }] … nowait は 動かしながら つぎへ（何人も いっしょに 動く 場面。第135回 F3）
      case 'move': {
        const p = g.field.moveActor(a[0], a[1], a[2]);
        return a[2]?.nowait ? null : p;
      }
      case 'face':
        g.field.faceActor(a[0], a[1]);
        return null;
      case 'remove':
        g.field.removeActor(a[0]);
        return null;
      case 'chapter': return this.chapter(a[0], a[1]);
      // 第5章 Step 9: エンディングの ふりかえり（スタッフロールふう）と「第1部 完」
      case 'roll': return this.roll(a[0] || {}, msg);
      // 第6章: 時の砂時計で 時代を 切りかえる（client/time-shift.js）
      case 'timeShift': return timeShiftFx(g, a[0], a[1], a[2]);
      case 'teleport': {
        g.field.lookAt = null;
        const mine = (a[4] || []).find((e) => e[0] === g.sid);
        if (mine) { g.applyPos(a[0], mine[1], mine[2], a[3], mine[3]); if (g.field.game && g.field.hasFlag('c18a_start')) seatMates(g.field, a[0], a[4], a[3], g.sid); } // 第6部から（前の 部の 場面は、できた 時の 見え方の まま）
        return null;
      }
      case 'objective':
        // 見ている なかまは 自分の 目標は そのまま（リーダーの 目標として 出す）
        if (msg.spectator) {
          if (g.party) g.party.objective = a[0];
          g.refreshObjective();
        } else g.setObjective(a[0]);
        return null;
      // 第145回: ついて くる 仲間を 席に つける（['followSeats', [[x, y, 向き], …]]・['followSeats'] で もどす。台本の おわりにも もどる）
      case 'followSeats':
        g.field.followSeats = a[0] || null;
        return null;
      case 'guestHide':
        g.field.hideGuests = !!a[0];
        return null;
      case 'hideNpc':
        // ['hideNpc', id, false] … もう一度 見せる（イベントの さいごに、役者から 本物の NPC に もどす）
        if (a[1] === false) g.field.scriptHidden.delete(a[0]);
        else g.field.scriptHidden.add(a[0]);
        return null;
      case 'chestOpen':
        return null;
      // 第139回 M1: ['monReady', しゅぞく, ms] … 細かい 絵を 先に かく。ms が あれば できるまで 待つ（長くても ms。できなければ 今までどおり 出す）
      case 'monReady':
        return a[0] === 'c15dx_king' ? kingReady(a[1]) : monReady(a[0], a[1]);
      case 'showMon':
        this.showMon(a[0]);
        return null;
      case 'crest':
        return this.crest();
      // 第117回: ['showEgg', 卵] … 魔物の 卵の 絵（null で 消す。かえる 時は ひびが いっぱい・ゆれる）
      case 'showEgg':
        this.showEgg(a[0]);
        return null;
      case 'ui':
        if (msg.spectator) return null;
        this.closeDialog();
        return openServiceUI(g, a[0], a[1]);
      // 第3章: トロッコに のる（[[x, y], ...]）・自分を かくす・天気を かえる（null で もとに もどす）
      case 'ride':
        this.closeDialog();
        g.audio.sfx(a[2] ? { flower: 'jump', vine: 'c15b_rustle', splash: 'c15_splash' }[a[2]] || 'jump' : 'train');
        return g.field.ride(a[0], a[1], a[2]);
      case 'hideMe':
        g.field.hideMe = !!a[0];
        return null;
      // 芸の 舞台（第135回 F6）: 客席の 中の 関係の ない 人・仲間・見て いる 人を かくす。芸を する 人（by）だけ のこす。['stage'] で もどす
      case 'stage':
        g.field.stageView = a.length >= 4 ? { box: a.slice(0, 4), keep: a[4] || null, by: msg.by || null } : null;
        return null;
      case 'weather':
        g.field.weatherOverride = a[0] === undefined ? null : a[0];
        return null;
      // カメラを その 場所へ ゆっくり 向ける（大きな 竜が 画面に 入るように）。['look'] で 自分に もどす
      // 第94回 A班: 見はらし台で 画面を 広く 引く（client/c10a-view.js）
      case 'c10Wide':
        setWide10a(g.field, !!a[0]);
        return wait(a[0] ? 400 : 100);
      case 'look':
        g.field.lookAt = a.length >= 2 ? { x: a[0], y: a[1], fit: a[2] || null } : null;
        return wait(a.length >= 2 ? 650 : 250);
      default:
        return null;
    }
  }

  // ───── メッセージ ─────
  ensureDialog() {
    if (!this.dlg) {
      this.dlg = el('div', { class: 'win dialog', role: 'dialog', 'aria-live': 'polite' });
      this.dlgSpeaker = el('div', { class: 'speaker' });
      this.dlgText = el('div', { class: 'text' });
      this.dlgMore = el('div', { class: 'more', text: '▼' });
      this.dlg.append(this.dlgSpeaker, this.dlgText, this.dlgMore);
      this.dlg.addEventListener('click', () => this.advance?.());
      // がめんの どこを タップしても すすむ（スマホで ゆびが とどきやすいように）
      this.catcher = el('div', { class: 'talk-catcher', onclick: () => this.advance?.() });
      document.getElementById('ui').append(this.catcher, this.dlg);
      document.body.classList.add('talking');
    }
    return this.dlg;
  }

  // 家族の 一品（じぶんのが いちばん はじめ）
  ourDishes() {
    const id = this.game.me?.id;
    return (this.game.chars || []).filter((c) => c?.dish).sort((a, b) => (b.id === id) - (a.id === id)).map((c) => c.dish);
  }

  // なかまに なりたそうな モンスター（'npc:<みため>' … 人の すがた。水がめに うつる 女王 など）
  showMon(sp) {
    this.monBox?.remove();
    this.monBox = null;
    if (!sp) return;
    // 第148回: 大皿の 大きな 絵（'platter:<だん 0〜4>'。render/dish-art.js）
    if (sp.startsWith('platter:')) { this.monBox = el('div', { class: 'win mon-pop' }, copyOf(platterCanvas(Number(sp.slice(8)), 320, this.ourDishes()), Math.min(320, innerWidth * 0.8))); document.getElementById('ui').append(this.monBox); return; }
    ensureVariantId(sp); // 第117回: 色ちがい（'v_gold_…'）は ここで 作る
    const src = sp.startsWith('npc:c15_') ? trimmed(npcSprite(sp.slice(4), 'down', 0)) : sp.startsWith('npc:') ? npcSprite(sp.slice(4), 'down', 0) : monsterCanvas(sp, 0);
    if (!src) return;
    const c = document.createElement('canvas');
    // こまかい え（res 4・8）も 見た目の 大きさで
    const k = Math.max(2, Math.min(5, Math.floor((160 * (src.res || 1)) / Math.max(src.width, src.height))));
    const paint = (im, z = 1) => {
      const r = (im.res || 1) / z;
      c.width = im.width;
      c.height = im.height;
      c.getContext('2d').drawImage(im, 0, 0);
      c.style.width = `${(im.width / r) * k}px`;
      c.style.height = `${(im.height / r) * k}px`;
    };
    paint(src);
    // 第139回 M1: ほかの 魔物の 絵を 大きく して いる 魔物（artScale。進化した すがた など）は、こまかい 絵も 同じ ばいで
    if (!sp.startsWith('npc:')) monInto(sp, c, (im) => paint(im, fineOf(sp)?.k || 1));
    this.monBox = el('div', { class: 'win mon-pop' }, c);
    document.getElementById('ui').append(this.monBox);
  }

  // 第117回: 魔物の 卵の 絵（showMon と おなじ 所に 出す）
  showEgg(egg) {
    this.eggBox?.remove();
    this.eggBox = null;
    if (!egg) return;
    const c = eggCanvas(egg, 4);
    c.classList.add('egg-pop-pic');
    if (egg.hatching) c.classList.add('egg-shake');
    this.eggBox = el('div', { class: 'win mon-pop egg-pop' }, c);
    document.getElementById('ui').append(this.eggBox);
  }

  // 紋章が ひかる
  crest() {
    const fx = document.getElementById('fx');
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 64;
    const x = cv.getContext('2d');
    x.imageSmoothingEnabled = false;
    const star = (r1, r2, col) => {
      x.fillStyle = col;
      x.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? r2 : r1;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
      }
      x.closePath();
      x.fill();
    };
    x.strokeStyle = '#ffd66b';
    x.lineWidth = 3;
    x.beginPath(); x.arc(32, 32, 27, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = '#fff6d0';
    x.lineWidth = 1;
    x.beginPath(); x.arc(32, 32, 23, 0, Math.PI * 2); x.stroke();
    star(20, 8, '#ffd66b');
    star(12, 5, '#ffffff');
    const box = el('div', { class: 'crest-fx' }, cv);
    fx.append(box);
    return new Promise((resolve) => setTimeout(() => { box.remove(); resolve(); }, 1800));
  }

  closeDialog() {
    this.monBox?.remove();
    this.monBox = null;
    this.eggBox?.remove();
    this.eggBox = null;
    this.dlg?.remove();
    this.catcher?.remove();
    this.dlg = null;
    this.catcher = null;
    document.body.classList.remove('talking');
  }

  say(speaker, text, spectator, x) { // x.te … 文に 出て くる 手の 形（番号）
    const g = this.game;
    const d = this.ensureDialog();
    d.classList.toggle('spectator', !!spectator);
    this.dlgSpeaker.hidden = !speaker;
    this.dlgSpeaker.textContent = speaker || '';
    this.dlgText.textContent = '';
    this.dlgMore.hidden = true;
    this.dlgTe?.remove(); this.dlgTe = null; if (x?.te?.length) d.prepend((this.dlgTe = handRow(x.te)));
    return new Promise((resolve) => {
      let i = 0;
      let done = false;
      const chars = [...text];
      let timer = null;
      const finishType = () => {
        clearInterval(timer);
        paintRare(this.dlgText, text); // レア装備の 名前に 色と ★（ui/rarity.js）
        done = true;
        this.dlgMore.hidden = false;
        if (spectator) autoTimer = setTimeout(close, 1200 + chars.length * 45);
      };
      const close = () => {
        clearTimeout(autoTimer);
        g.input.pop(h);
        if (this.dlgMore) this.dlgMore.hidden = true; // 読み終わった 文を のこした まま 場面が 動く 間に「▼」を 出さない（おしても 進まない）
        this.advance = null;
        this.sayClose = null;
        resolve();
      };
      let autoTimer = null;
      this.sayClose = () => { if (!done) finishType(); close(); };
      this.advance = () => {
        if (!done) finishType();
        else {
          g.audio.sfx('cursor');
          close();
        }
      };
      const h = { onNav: (act) => { if (act === 'a' || act === 'b') this.advance(); } };
      g.input.push(h);
      timer = setInterval(() => {
        i += 1;
        paintRare(this.dlgText, chars.slice(0, i).join(''), text);
        // 第77回 C: 話す 人ごとに 高さの ちがう 文字の 音（名前の ない 地の 文は 今まで どおり）
        if (i % 3 === 0 && chars[i - 1] !== ' ') {
          if (speaker) g.audio.blip(speaker);
          else g.audio.sfx('talk');
        }
        if (i >= chars.length) finishType();
      }, TYPE_MS);
    });
  }

  // info … えらぶ 物ごとの せつめい（第65回 お仕事いらい板: カーソルを 合わせた はり紙の 職業・ごほうび）。
  //   第76回: せつめいの ある ときは 画面を 大きく 使う まど（よこ画面は 右・たて画面は 下に せつめい）
  choice(question, options, spectator, who, info = null) {
    const g = this.game;
    if (spectator) {
      return this.say(null, `（${who}が選んでいます…）\n${question}`, true).then(() => 0);
    }
    return new Promise((resolve) => {
      const hasInfo = Array.isArray(info) && info.some(Boolean);
      const box = el('div', { class: `win choice${hasInfo ? ' has-info' : ''}` });
      if (question) box.append(el('div', { class: isFdMap(g.field?.mapId) ? 'q ln' : 'q', text: question })); // ln … 書いた 所で 行を かえる（家族ダンジョン）
      const infoBox = hasInfo ? el('div', { class: 'choice-info' }) : null;
      const showInfo = (i) => {
        if (!infoBox) return;
        const t = String(info[i] || '');
        infoBox.textContent = t;
        infoBox.classList.toggle('empty', !t);
      };
      // えらぶ 物は 文字か { label, right, off }（手配書の 強さの 段。off … まだ えらべない〈灰色〉。H 係）
      const menu = new ListMenu(g.input, {
        items: options.map((o, i) => (hasInfo && !info[i] && typeof o === 'string' ? { label: o, value: i, cls: 'ch-nav' } : o && typeof o === 'object' ? { label: String(o.label ?? ''), right: o.right ? String(o.right) : undefined, disabled: !!o.off, value: i, ...(o.te ? { icon: () => handPic(o.te, 30) } : {}) } : { label: o, value: i })),
        sound: (s) => g.audio.sfx(s),
        back: null,
        onSelect: (it) => finish(it.value),
        // 第135回 F4班: B は「やめる側」の 行だけ（なければ 決まらない。shared/choice-back.js）
        onCancel: () => {
          const b = backAction(question, options);
          if (b.pick >= 0) { finish(b.pick); return; }
          if (b.move >= 0 && menu.idx !== b.move) {
            menu.idx = b.move;
            menu.updateSel();
            showInfo(b.move);
            return;
          }
          // どれかを えらぶ 所: 問いの 上に 小さく 知らせる
          if (!box.querySelector('.choice-must')) box.prepend(el('div', { class: 'choice-must', text: '一つ選んで、決定してね' }));
        },
        onMove: (it, i) => showInfo(it?.value ?? i),
      });
      box.append(menu.root);
      if (infoBox) { box.append(infoBox); showInfo(menu.idx || 0); }
      document.getElementById('ui').append(box);
      // 第76回: せつめいの ある えらぶ まど（お仕事いらい板の 一らん）は 画面を 大きく 使う（下の メッセージは かくす）
      if (hasInfo) document.body.classList.add('big-choice');
      const unseat = hasInfo ? null : seatChoice(box, this.dlg);
      menu.focus();
      const finish = (v) => {
        if (this.choiceClose === finish) this.choiceClose = null;
        menu.blur(); unseat?.();
        box.remove();
        if (hasInfo) document.body.classList.remove('big-choice');
        resolve(v);
      };
      this.choiceClose = finish;
    });
  }

  chapter(title, sub) {
    const g = this.game;
    this.closeDialog();
    g.audio.play('chapter');
    const fx = document.getElementById('fx');
    const card = el('div', { class: 'chapter' }, el('div', { class: 'c1', text: title }), el('div', { class: 'c2', text: sub }));
    fx.append(card);
    document.body.classList.add('titling'); // 遊びの 札を 題に 重ねない（qv-scene-view.js）
    return new Promise((resolve) => setTimeout(() => { card.remove(); document.body.classList.remove('titling'); resolve(); }, 4200));
  }
}

// ───── エンディングの ふりかえり（第5章 Step 9。data/story-castle-top.js の PART1_ROLL）─────
// lines: [['h', 見出し] | ['t', 文] | ['d', 一品（料理の 絵）] | ['s']]。dawn: true … 夜明けの 空（第148回）。星空の 上を 下から 上へ ゆっくり ながれる。
// タップ（決定）で 3ばいの はやさ。さいごに end（「第1部 完」）と sub を 出して おわる
const ROLL_PX_PER_S = 34;
ScriptPlayer.prototype.roll = function roll(o, msg) {
  const g = this.game;
  this.closeDialog();
  const fx = document.getElementById('fx');
  const box = el('div', { class: `roll${o.dawn ? ' dawn' : ''}` });
  const sky = el('div', { class: 'roll-sky' });
  for (let i = 0; i < 46; i++) {
    const st = el('i', { class: 'roll-star' });
    st.style.left = `${(i * 37) % 100}%`;
    st.style.top = `${(i * 53) % 100}%`;
    st.style.animationDelay = `${(i % 7) * 0.4}s`;
    sky.append(st);
  }
  const col = el('div', { class: 'roll-col' });
  for (const [kind, text] of o.lines || []) {
    if (kind === 's') col.append(el('div', { class: 'roll-gap' }));
    else if (kind === 'd') col.append(el('div', { class: 'roll-d' }, copyOf(dishCanvas(text, 120), 120)));
    else col.append(el('div', { class: kind === 'h' ? 'roll-h' : 'roll-t', text: this.fill(text || '', msg) }));
  }
  const end = el('div', { class: 'roll-end' }, el('div', { class: 'e1', text: this.fill(o.end || '', msg) }), el('div', { class: 'e2', text: this.fill(o.sub || '', msg) }));
  box.append(sky, col, end);
  fx.append(box);
  let speed = 1;
  const fast = () => { speed = 3; };
  box.addEventListener('click', fast);
  const h = { onNav: (act) => { if (act === 'a' || act === 'b') fast(); } };
  g.input.push(h);
  this.rolling = true;
  return new Promise((resolve) => {
    let y = box.clientHeight || 600;
    let last = performance.now();
    const stop = col.offsetHeight || 1200;
    col.style.transform = `translateY(${Math.round(y)}px)`;
    const tick = (now) => {
      // つなぎなおし などで すてられた（reset）
      if (!box.isConnected) { g.input.pop(h); resolve(); return; }
      // コマが おそい 端末でも 時計で すすむ（かくれていた 時の 大きな とびだけ おさえる）
      const dt = Math.min(0.5, Math.max(0, (now - last) / 1000));
      last = now;
      y -= ROLL_PX_PER_S * speed * dt;
      col.style.transform = `translateY(${Math.round(y)}px)`;
      if (y > -stop) { requestAnimationFrame(tick); return; }
      col.remove();
      end.classList.add('show');
      setTimeout(() => {
        box.classList.add('out');
        setTimeout(() => { g.input.pop(h); box.remove(); this.rolling = false; resolve(); }, 1200);
      }, speed > 1 ? 2600 : 4200);
    };
    requestAnimationFrame(tick);
  });
};

export function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
