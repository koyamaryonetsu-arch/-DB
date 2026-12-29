// ゲーム ぜんたいの しんこう
import { withCap } from '../shared/level-cap.js';
import { SideGame } from './famact.js';
import { RaceGame } from './race.js';
import { TennisGame } from './tennis.js';
import { FuuraFly } from './fuura-fly.js';
import { useLand } from '../shared/land-names.js'; // 第150回: 家族が つけた 名前
import { on19 } from './c19a-play.js';
import { onSail18 } from './c18c-play.js';
import { closeNameLand, quitLand } from './ui/name-land.js';
import { onTogether, closeTogether } from './ui/together.js'; // 第159回
import { clearTitle17 } from './ui/title17.js';
import { clear18, pic18Now } from './ui/pic18.js'; // 第6部: 画面 いっぱいの 絵
import { setDishes } from './dish-field.js';
import { updateTreasureAsk } from './ui/treasure.js';
import { stuckNow, turnLost, recallTurns } from './battle-ready.js';
import { applyHand } from './ui/hand.js';
import { bindLayout } from './ui/layout.js';
import { Input } from './input.js';
import { GameAudio, _TRACKS } from './audio.js';
// 第77回 C: 場面で かわる 音楽（戦いの 曲・ピンチ・だん・ダンジョンの 深さ・昼夜・まわりの音）
import { SceneAudio } from './audio-scene.js';
import { MONSTERS } from '../shared/data/monsters.js';
import { isFdMap } from '../shared/data/family-dungeon.js';
import { Field } from './field.js';
import { Hud, STAMPS } from './ui/hud.js';
import { FieldMenu, openWorldMap } from './ui/menu.js';
import { ScriptPlayer, wait } from './ui/script.js';
import { BattleScene } from './battle.js';
import { showTitle, showLogin, showSelect, showCreate, showLoading, saveWhere } from './ui/title.js';
import { showServerDown } from './ui/syncui.js';
import { toast, confirmBox, el } from './ui/dom.js';
import { pracTag } from './ui/prac-tag.js'; // 家族ダンジョンの 練習中の 札
import { fdPrizeMsg } from './fd-prize.js'; // 家族ダンジョンの ごほうび（自分の 分だけ）
import { MysteryView } from './mystery.js';
import { FdKitWindow } from './fd-kit.js'; // 家族ダンジョンの 出発の 前に 選ぶ 職業と 装備
import { fdInvite } from './fd-invite.js'; // 家族ダンジョンの 鐘の 窓
import { warpAsk, warpAskEnd } from './warp-ask.js'; // 「一緒に行く？」の 窓
import { calmAsk } from './calm.js'; // 画面の 手が あいたら 教える
import { partyInvite } from './party-invite.js'; // パーティーの さそいの 窓
import { MAPS } from '../shared/maps/index.js';
import { noteTrail } from './c15b-view.js'; // 第151回: 草の 海の 道
import { applyBattlePrefs, applyUiFont } from './prefs.js';
import { SkyClient } from './sky.js';
// 第50回 N3: 大事な物の すぐ使う ボタン
import { QuickButton } from './ui/quick-item.js';
// 第58回: マルチプレイの 自動追跡（リーダーに ついていく）の ボタン
import { FollowButton } from './ui/follow-btn.js';
// 第93回 A班: ふたごの道の「スピカをよぶ」ボタン（client/c9d-view.js）
import { C9dCallButton } from './c9d-view.js';
// 第94回 A班: 溶岩に 追われる 時の「ようがんまで、あと○だん」（client/c10a-view.js）
import { C10aLavaHud } from './c10a-view.js';
// 第95回 A班: 水鏡の うらの「水：下／中／上」・氷の 下の「もの音」（client/c10b-view.js）
import { C10bHud } from './c10b-view.js';
import { C10cHud } from './c10c-view.js';
import { HuntButton } from './ui/sources.js';
import { reportError } from './errlog.js';
import { frameSeen } from './frame-meter.js';
// 第51回 B: 家族のけいじ板（ui/family-board.js）
import { onBoardMsg, boardOnEnter } from './ui/family-board.js';
// 第67回 C班: モンスター闘技場の その場の 対戦（申しこみの まど・受付の 選びしにも 足す）
import { onMonLive } from './ui/monarena-live.js';
// 第117回 T班: 第75回・第89回の 宝の地図が いっぱいの ときに どれを 捨てるか 聞く まど（'tmAsk'）は なくした（持てる 地図は 99まい）
// 第89回: 家族の ボス・物語の 戦いに「戦いに入る」ボタン
import { JoinButton } from './ui/join-btn.js';
import { onTrapHurt } from './trap-view.js';
import { clearBack15 } from './c15b-view.js';
import { unpackSelf } from '../shared/slim-self.js'; // 第137回 T: 軽い 'self'
import { objectiveOf } from './quest-eyes.js'; // 第158回: 山ごとに ちがう 目標

// 遊びの 間 ずっと 出て いて、さわれない 箱（watchStuck）。タップを 通す・窓の 下に する きまりは style.css の「#ui > .qs-hud」の 所
const BOARDS = ['c14c-board', 'qs-hud', 'c10-lava', 'c10b-hud', 'c10c-hud', 'qs-pop'];

export class Game {
  constructor(net) {
    this.net = net;
    this.input = new Input();
    this.audio = new GameAudio();
    // 第77回 D: はじめて 聞いた 曲の 場所（音楽を聞く の 名前の かわり）
    this.audio.placeOf = () => this.field?.areaName?.();
    this.sceneAudio = new SceneAudio(this.audio, { tracks: _TRACKS, maps: MAPS, monsters: MONSTERS });
    this.field = new Field(this);
    this.side = new SideGame(this);
    this.race = new RaceGame(this);
    this.tennis = new TennisGame(this);
    this.fly = new FuuraFly(this); // フウラと飛ぶ（第6部）
    this.fdKit = new FdKitWindow(this);
    this.myst = new MysteryView(this); // 謎解きの扉（client/mystery.js）
    this.hud = new Hud(this);
    // 昼・夜の 時計と 大鳥フウラ（sky.js）
    this.sky = new SkyClient(this);
    // 第50回 N3: 大事な物の すぐ使う ボタン（大鳥・竜の ボタンの 下。ui/quick-item.js）
    this.quick = new QuickButton(this);
    this.followBtn = new FollowButton(this);
    this.c9dCallBtn = new C9dCallButton(this);
    this.c10LavaHud = new C10aLavaHud(this);
    this.c10bHud = new C10bHud(this);
    this.c10cHud = new C10cHud(this); // 第97回 A班: 音の 橋の 色（●●○○○）
    this.joinBtn = new JoinButton(this);
    this.huntBtn = new HuntButton(this); // 第64回 ⑥a: 素材を 落とす 魔物を さがす
    this.menu = new FieldMenu(this);
    this.script = new ScriptPlayer(this);
    this.state = 'boot';
    this.me = null;
    this.party = null;
    this.players = [];
    this.busy = false;
    this.menuOpen = false;
    this.follow = false;
    this.posSeq = 0;
    this.invulnUntil = 0;
    this.exploredTimer = 0;
    this.bgmTimer = 0;
    this.titleStars = null;
    this.waiters = new Set(); // 返事を まっている もの（ui/syncui.js の request）
    this.input.fieldHandler = (a) => this.onFieldAction(a);
    // ウインドウが ひらいた・とじた → 十字キーの パッドを 出す・しまう（すぐに。ウインドウが ずれない ように）
    this.input.onStack = () => this.updatePad();
    net.on((m) => this.onMessage(m));
    net.onStatus((s) => {
      this.hud.setConnection(s);
      this.onNetStatus(s);
    });
    // クラウドセーブの ようすが かわったら 画面に 出す（ひとりモード）
    net.local?.cloud?.onChange((st) => this.onCloudState(st));
    try { if (localStorage.getItem('kizuna_bigtext')) document.body.classList.add('big-text'); } catch { /* */ }
    applyHand(); // 第64回: たて持ちの ボタンの ならび（ui/hand.js）
    bindLayout(); // 第67回: 自分で ならべた ボタン（ui/layout.js。たて・よこ 別々）
    applyUiFont();
    applyBattlePrefs();
    // iPhone: さわったら おとを もどす・もどってきたら がめんを つけたままに する
    const kick = () => this.audio.resumeIfNeeded();
    addEventListener('touchend', kick, { passive: true });
    addEventListener('pointerup', kick);
    addEventListener('keydown', kick);
    document.addEventListener('visibilitychange', () => {
      this.sceneAudio.setHidden(document.hidden); // 第6部: 画面を 閉じて いる 間は 雨の 音を 止める
      if (document.hidden) return;
      this.audio.resumeIfNeeded();
      if (this.inWorld) this.keepAwake(true);
      // スリープから もどった: つなぎ直す 時間を あげてから 数えなおす
      if (this.lostAt) {
        this.lostAt = Date.now();
        this.watchDown();
      }
    });
  }

  get inWorld() {
    return !!this.me && ['field', 'battle', 'battle-intro'].includes(this.state);
  }

  // がめんが きえないように する（せっていで OFF に できる）
  get awakeOn() {
    try { return localStorage.getItem('kizuna_awake') !== 'off'; } catch { return true; }
  }

  set awakeOn(on) {
    try { localStorage.setItem('kizuna_awake', on ? 'on' : 'off'); } catch { /* */ }
    this.keepAwake(on && this.inWorld);
  }

  async keepAwake(on) {
    try {
      if (on && this.awakeOn && !this.wakeLock && navigator.wakeLock && !document.hidden) {
        const lock = await navigator.wakeLock.request('screen');
        this.wakeLock = lock;
        lock.addEventListener('release', () => { if (this.wakeLock === lock) this.wakeLock = null; });
      } else if (!on && this.wakeLock) {
        const lock = this.wakeLock;
        this.wakeLock = null;
        await lock.release();
      }
    } catch { /* ゆるされない ときは なにも しない */ }
  }

  start() {
    this.state = 'title';
    showTitle(this);
    // 2.5D（つかえる ときだけ。せっていで 2D に もどせる）
    this.field.setView(this.field.savedView());
    let last = performance.now();
    const loop = (t) => {
      const dt = Math.min(50, t - last);
      frameSeen(t - last);
      last = t;
      try {
        this.frame(dt);
      } catch (e) {
        reportError(this, e, `frame:${this.state}`);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    // どこかで おきた エラーも きろく（うごけなく なった ときの 原因さがし。errlog.js）
    addEventListener('error', (ev) => reportError(this, ev.error || ev.message, 'window'));
    addEventListener('unhandledrejection', (ev) => reportError(this, ev.reason, 'promise'));
    // テスト・デバッグ用
    window.__game = this;
  }

  afterTitle() {
    if (this.net.mode === 'server') {
      this.state = 'login';
      if (this.welcomed) this.onWelcomeReady();
      else showLogin(this);
    } else {
      this.state = 'select';
      // クラウドの セーブを 読みおわるまで まつ（そのあいだ「読みこみ中」）
      if (['loading', 'asking'].includes(this.net.local?.cloud?.state)) showLoading(this);
      this.net.send({ t: 'hello' });
    }
  }

  // 家族サーバーに つながらない（PCが 止まった など）: 案内を 出す
  onNetStatus(st) {
    if (st === 'ok') {
      clearTimeout(this.downTimer);
      this.lostAt = 0;
      showServerDown(this, false);
      return;
    }
    // つなぎ直している あいだ（connecting）も 数えつづける
    if (this.net.mode !== 'server' || st !== 'lost' || this.lostAt) return;
    this.lostAt = Date.now();
    this.watchDown();
  }

  // 家族サーバーに つながらない まま しばらく たったら、案内を 出す
  // （ゲームの 中では 長めに 待つ。スマホの 画面が 消えていた 間は 数えない）
  watchDown() {
    clearTimeout(this.downTimer);
    if (!this.lostAt || this.net.status === 'ok' || document.hidden) return;
    const left = (this.inWorld ? 15000 : 4000) - (Date.now() - this.lostAt);
    if (left > 0) {
      this.downTimer = setTimeout(() => this.watchDown(), left);
      return;
    }
    showServerDown(this, true);
  }

  onCloudState(st) {
    const label = document.querySelector('.title-save');
    if (label) {
      const w = saveWhere(this);
      label.textContent = w.long;
      label.className = `small ${w.warn ? 'warn' : 'muted'} title-save`;
    }
    if (this.state === 'select' && !this.welcomed && ['loading', 'asking'].includes(st)) showLoading(this);
    if (this.state === 'select' && this.welcomed && !document.querySelector('.create, .transfer-panel, .modal-back')) showSelect(this, this.chars || []);
    if (st === 'error' && !this.cloudErrorShown) {
      this.cloudErrorShown = true;
      toast('今はclaude.aiにセーブできません。このブラウザには残っているので、そのまま遊べます', 6000);
    }
    if (st === 'readonly') toast('見るだけの共有なので、claude.aiにはセーブできません（このブラウザだけにセーブします）', 7000);
  }

  // ───────────── まいフレーム ─────────────
  frame(dt) {
    this.input.update();
    this.input.prune();
    const inField = this.state === 'field';
    updateTreasureAsk(this); // 第142回 T: クリアした 宝の地図を どうするか 聞く（ui/treasure.js）
    const touchEl = document.getElementById('touch');
    this.updatePad();
    const hideTouch = !(inField && this.input.touch && !this.menuOpen) || this.padShown;
    if (hideTouch && !touchEl.hidden) this.input.releaseTouch();
    touchEl.hidden = hideTouch;
    // 第95回 A班: 水・もの音の 表示（戦いの 間は かくす ので フィールドの 外でも よぶ）
    this.c10bHud.update();
    this.c10cHud.update();
    if (!inField && this.side.el) this.side.close(); // 同じ キャラを 別の 機械で 始めた 時など（キャラ選びの 画面に 重ねない）
    if (inField && this.side.frame(dt)) return; // 家族ダンジョン 2つ目: 横から見る 冒険（client/famact.js）
    if (!inField && this.race.el) this.race.close();
    if (!inField && this.tennis.el) this.tennis.close();
    if (inField && this.race.frame(dt)) return; // 3つ目: レース（client/race.js）
    if (inField && this.tennis.frame(dt)) return; // 4つ目: テニス（client/tennis.js）
    if (!inField && this.fly.el) this.fly.close();
    if (inField && this.fly.frame(dt)) return; // フウラと飛ぶ（client/fuura-fly.js）
    this.myst.frame();
    if (inField) {
      const canMove = !this.busy && !this.menuOpen && !this.input.busy;
      this.watchStuck(dt, canMove);
      this.sky.update(dt);
      this.quick.update();
      this.followBtn.update();
      this.c9dCallBtn.update();
      this.c10LavaHud.update();
      this.joinBtn.update();
      this.huntBtn.update();
      this.field.update(dt, { dir: this.input.dir, canMove, run: this.input.run });
      this.field.render();
      this.hud.update(dt);
      this.bgmTimer -= dt;
      if (this.bgmTimer <= 0 && !this.busy) {
        this.bgmTimer = 600;
        this.audio.play(this.field.areaBgm());
      }
      this.syncSceneAudio();
      this.exploredTimer -= dt;
      if (this.exploredTimer <= 0 && this.field.exploredDirty) {
        this.exploredTimer = 12000;
        this.field.exploredDirty = false;
        // 第91回 A班: 大地の下（map.noExplore）は「行った 所」を 取らない（きろくが ない マップには 送らない）
        if (this.field.explored[this.field.mapId]) this.net.send({ t: 'explored', map: this.field.mapId, data: this.field.exploredB64() });
      }
    } else if (this.state === 'battle' || this.state === 'battle-intro') {
      this.battle?.update(dt);
      this.watchBattle();
      // 戦いの 画面が できない まま（こわれた など）: 立てなおす
      this.noBattleT = this.battle ? 0 : (this.noBattleT || 0) + dt;
      if (this.noBattleT > 8000) {
        this.noBattleT = 0;
        reportError(this, new Error('battle state without scene'), 'stuck:battle');
        this.rescue();
      }
    } else {
      // タイトル・キャラえらび: まわりの音は 止める
      this.sceneAudio.setAmbience(null);
      this.drawTitleBg(dt);
    }
  }

  // ウインドウ（えらぶ リスト）が 出ている ときの 十字キー・A・B（スマホ。せっていで しまえる）
  updatePad() {
    const inp = this.input;
    const on = !!(inp.touch && inp.padEl && inp.padOn && inp.padWanted && !['battle', 'battle-intro', 'boot'].includes(this.state) && !document.querySelector('.sync-cover'));
    if (on === !!this.padShown) return;
    this.padShown = on;
    if (!on) inp.stopPad?.();
    inp.padEl.hidden = !on;
    document.body.classList.toggle('pad-on', on);
  }

  drawTitleBg(dt) {
    const f = this.field;
    const x = f.ctx;
    const W = f.vw, H = f.vh;
    if (!this.titleStars || this.titleStars.w !== W) {
      this.titleStars = { w: W, list: Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.75, p: Math.random() * 6, s: Math.random() < 0.15 ? 2 : 1 })), t: 0, shoot: null };
    }
    const st = this.titleStars;
    st.t += dt;
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05071a');
    g.addColorStop(0.7, '#1a1a52');
    g.addColorStop(1, '#3a2a6a');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    for (const s of st.list) {
      const tw = (Math.sin(st.t / 500 + s.p) + 1) / 2;
      x.fillStyle = tw > 0.6 ? '#ffffff' : '#9aa8ff';
      x.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    if (!st.shoot && Math.random() < dt / 2500) st.shoot = { x: Math.random() * W * 0.7 + W * 0.2, y: Math.random() * H * 0.3, a: 0 };
    if (st.shoot) {
      st.shoot.a += dt;
      const k = st.shoot.a / 700;
      x.fillStyle = '#fff6d8';
      for (let i = 0; i < 12; i++) x.fillRect(Math.round(st.shoot.x - (k * 120) + i * 2), Math.round(st.shoot.y + (k * 60) - i), 1, 1);
      if (k > 1) st.shoot = null;
    }
    // やまと むらの かげ
    x.fillStyle = '#0c0a24';
    for (let px = 0; px < W; px++) {
      const h = 20 + Math.abs(Math.sin(px * 0.02) * 26) + Math.abs(Math.sin(px * 0.07) * 8);
      x.fillRect(px, H - h, 1, h);
    }
    x.fillStyle = '#ffd66b';
    for (let i = 0; i < 6; i++) x.fillRect(Math.round(W * (0.15 + i * 0.13)), H - 14 - (i % 2) * 4, 2, 2);
  }

  // ───────────── ボタン ─────────────
  onFieldAction(a) {
    // 会話の まどが 出ているのに ボタンを うけとる ものが ない（たたかいの はじまりで けされた など）: A・B で すすめる
    if (this.state === 'field' && this.busy && (a === 'a' || a === 'b') && this.script.advance) {
      this.script.advance();
      return;
    }
    if (this.state !== 'field' || this.busy || this.menuOpen) return;
    if (this.myst.hold(a)) return; // 謎解きの扉の 窓を 閉じた すぐ後の 押しすぎ
    if (a === 'a') this.field.interact();
    else if (a === 'b' || a === 'menu') this.openMenu();
    else if (this.myst.on && (a === 'map' || a === 'quick')) this.myst.book();
    else if (this.myst.on && a === 'chat') this.myst.openTell();
    else if (a === 'map') openWorldMap(this);
    else if (a === 'chat') this.hud.chatInput();
    else if (a === 'fly') this.sky.toggle();
    else if (a === 'ride') this.sky.padButton();
    else if (a === 'quick') this.quick.use();
  }

  openMenu(section) {
    if (this.state !== 'field' || this.busy || this.menuOpen) return;
    this.audio.sfx('confirm');
    this.menu.open();
    if (section) {
      const idx = this.menu.menu.items.findIndex((it) => it.value === section);
      if (idx >= 0) {
        this.menu.menu.idx = idx;
        this.menu.menu.updateSel();
        this.menu.preview(section);
      }
    }
  }

  // ───────────── えんしゅつ ─────────────
  fade(out) {
    const c = document.getElementById('curtain');
    c.classList.remove('flash');
    c.classList.toggle('on', out);
    return wait(480);
  }

  async flash() {
    const c = document.getElementById('curtain');
    const was = c.classList.contains('on');
    c.classList.add('flash', 'on');
    await wait(140);
    c.classList.remove('on');
    await wait(140);
    c.classList.remove('flash');
    if (was) c.classList.add('on');
  }

  applyPos(map, x, y, dir, seq, fly = false) {
    if (seq !== undefined) this.posSeq = seq;
    this.sky.setFlying(fly);
    const changed = this.field.mapId !== map;
    this.field.setMap(map, x, y, dir);
    this.field.lastSent = { x, y, moving: false };
    if (changed) {
      this.audio.sfx('stairs');
      this.hud.lastArea = null;
      this.refreshObjective(); // 山ごとに ちがう 目標（第158回）
    }
  }

  setObjective(text) {
    if (this.me) this.me.objective = text;
    this.refreshObjective();
  }

  // さそわれて リーダーの 冒険を 手伝っている ときは リーダーの 目標を 出す
  visitingLeader() {
    const p = this.party;
    if (!p || (p.members?.length || 0) < 2 || !this.sid || p.leader === this.sid) return null;
    return p.members.find((m) => m.sid === p.leader) || null;
  }

  refreshObjective() {
    if (this.hud?.obj) this.hud.obj.hidden = isFdMap(this.field?.map?.id); // 家族ダンジョンの 中では 物語の 目標を 出さない（上の 1行だけ）
    const leader = this.visitingLeader();
    this.hud.setObjective(objectiveOf(this), leader?.name);
  }

  async quitToTitle() {
    this.net.send({ t: 'quit' });
    this.leaveField();
    this.state = 'select';
  }

  leaveField() {
    this.waitNote(false);
    this.field.clearLabels();
    clearBack15(this.field);
    this.hud.show(false);
    document.getElementById('ui').innerHTML = '';
    this.myst.reset();
    this.me = null;
    this.keepAwake(false);
  }

  waitBattleClosed() {
    if (this.state !== 'battle' && !this.battleClosing) return Promise.resolve();
    return new Promise((r) => { this.battleWaiters = (this.battleWaiters || []).concat(r); });
  }

  // ───────────── メッセージ ─────────────
  async onMessage(m) {
    if (m.t === 'self') {
      const char = unpackSelf(m.char, this.me);
      if (!char) return this.net.send({ t: 'selfAll' });
      m.char = char;
    }
    for (const w of [...this.waiters]) w(m);
    switch (m.t) {
      case '_open':
        if (this.pwSent || this.me) {
          let pw = '';
          try { pw = localStorage.getItem('kizuna_pw') || ''; } catch { /* */ }
          this.net.send({ t: 'hello', pw });
        }
        break;
      case '_close':
        break;
      case 'welcome':
        this.welcomed = true;
        useLand(m.land); // 第150回
        this.chars = m.chars;
        setDishes(m.chars); // 第147回: 祭りの 食卓の わが家の一品
        this.timeOffset = (m.serverTime || Date.now()) - Date.now();
        this.pwSent = true;
        if (this.me && this.lastCharId) {
          this.net.send({ t: 'play', id: this.lastCharId });
          return;
        }
        if (this.state === 'login' || this.state === 'select') this.onWelcomeReady();
        break;
      case 'helloFail':
        // 待ってね・合言葉が 短い（外出先）の ときは、おぼえた 合言葉は そのまま
        if (!m.code) {
          try { localStorage.removeItem('kizuna_pw'); } catch { /* */ }
        }
        if (this.state !== 'title') showLogin(this, m.reason, m.code);
        break;
      case 'land': // 第150回: 家族が つけた 名前（地図・場所の 名前・目標の 文に 入る）
        useLand(m.land);
        this.refreshObjective();
        if (this.hud) this.hud.lastArea = null;
        break;
      case 'together': // 第159回: 家族の だれかが 答えた（ui/together.js）
        onTogether(this, m);
        break;
      case 'choiceClose': this.script.closeChoice(m.runId, m.n); break; // 選ぶ 時間が すぎた
      case 'landClose': // 名前を つける 人の 通信が 切れた（待って いる 窓を とじる）
        closeNameLand();
        break;
      case 'chars':
        this.chars = m.chars;
        setDishes(m.chars);
        if (this.state === 'select' && !this.pendingPlay && !document.querySelector('.create, .transfer-panel')) showSelect(this, m.chars);
        break;
      case 'exportCode':
      case 'importResult':
        this.transferWaiter?.(m);
        break;
      case 'charCreated':
        if (this.pendingPlay) {
          this.pendingPlay = false;
          this.net.send({ t: 'play', id: m.id });
        }
        break;
      case 'enter':
        useLand(m.land); // 第150回: 家族が つけた 名前
        return this.onEnter(m);
      case 'self': {
        const prevJob = this.me?.job;
        this.me = m.char;
        pracTag(m.prac);
        this.capMe(m.lvCap);
        // もくひょうは サーバーの ものに あわせる（なかまの イベントの あとも 自分の もくひょう）
        if (m.char?.objective !== undefined) this.refreshObjective();
        this.hud.renderParty();
        this.menu.refresh();
        if (prevJob && prevJob !== m.char.job) this.hud.renderParty();
        break;
      }
      case 'party':
        this.party = m.party;
        this.capMe(m.party?.members?.find((x) => x.sid === this.sid)?.lvCap);
        this.worldFlagSet = Array.isArray(m.party?.worldFlags) ? new Set(m.party.worldFlags) : null;
        this.worldVisited = Array.isArray(m.party?.worldVisited) ? new Set(m.party.worldVisited) : null;
        this.worldTreasure = Array.isArray(m.party?.worldTreasure) ? m.party.worldTreasure : null;
        this.worldCaves = m.party?.worldCaves || null; // リーダーの 見つけた 宝の洞窟
        this.sky.onParty(m.party);
        this.hud.renderParty();
        this.refreshObjective();
        this.menu.refresh();
        break;
      case 'pmap': { // 第142回 M: いっしょに 冒険して いる 家族が 別の 地図へ 行った（地図の 緑の しるし）
        const mate = this.party?.members?.find((x) => x.sid === m.sid);
        if (mate) mate.map = m.map;
        break;
      }
      case 'players':
        this.players = m.players;
        break;
      case 'fa':
        this.side.onMsg(m);
        break;
      case 'my': this.myst.onMsg(m); break;
      case 'rc':
        this.race.onMsg(m);
        break;
      case 'tn':
        this.tennis.onMsg(m);
        break;
      case 'sail18': onSail18(this, m); break; // 第6部 第3幕: 帆の 上で はずむ・下りる
      case 'c19': on19(this, m); break; // 第6部 第2章: もや
      case 'ff': this.fly.onMsg(m); break;
      case 'setPos':
        this.applyPos(m.map, m.x, m.y, m.dir, m.seq, m.fly);
        if (this.hud?.obj) this.hud.obj.hidden = isFdMap(m.map); // 家族ダンジョン
        break;
      case 'fly':
        this.sky.onFly(m);
        break;
      case 'calmAsk':
        calmAsk(this, wait);
        break;
      case 'warpAsk':
        warpAsk(this, m, wait, confirmBox, toast);
        break;
      case 'warpAskEnd':
        warpAskEnd(this, m.id);
        break;
      case 'flyAsk':
        warpAskEnd(this); // 空の「一緒に乗る？」と 重ねない
        this.sky.onAsk(m);
        break;
      case 'flyAskEnd':
        this.sky.onAskEnd(m);
        break;
      case 'clock':
        this.sky.onClock(m);
        break;
      case 'snap':
        this.field.onSnap(m);
        break;
      case 'trail':
        noteTrail(this.field, MAPS, m);
        break;
      case 'hurt':
        // ようがんの 地面（第3章。shared/world/hazards.js）
        this.onHurt(m);
        break;
      case 'script':
        if (this.staleAgain(m)) break;
        // 送った 返事への 答えが 来た（ui/script.js の ack）。戦いの けっかを 待つ 前に しるす（待って いる 間に 聞き直しの 答えが 来ても、2回 ならべない）
        this.ackRun = null;
        this.curRun = m.runId;
        this.scriptEnded = false;
        {
          // まって いる 間に 次の 戦いが 始まった（前の 戦いの けっかを ゆっくり 読んで いた など）: 見て いる だけの 場面は 飛ばす
          const n = this.battleCount || 0;
          await this.waitBattleClosed();
          if (m.spectator && n !== (this.battleCount || 0)) m.skip = true;
          if (m.runId === this.cutRun) m.skip = m.spectator = true;
        }
        // 見て いる 場面は、リーダーが 次へ 進めるまで 続いて いる（scriptEnd まで。watchStuck が「止まった」と まちがえない ように。第135回 F6）
        this.watchRun = m.spectator ? m.runId : null;
        this.script.enqueue(m);
        break;
      case 'scriptCut': this.cutRun = m.runId; this.script.cutShort(m.runId); break; // みんなが 先へ 進んだ（謎解きの扉。world/mystery.js の passOn）
      case 'scriptEnd':
        if (this.staleAgain(m)) break;
        // 次の 台本が もう 始まって いる: 前の 台本の おわりの 知らせで、次の 台本を 終わらせない
        if (m.runId !== undefined && this.curRun && m.runId !== this.curRun) break;
        this.curRun = null;
        this.ackRun = null;
        await this.waitBattleClosed();
        if (m.runId === undefined || m.runId === this.watchRun) this.watchRun = null;
        // とちゅうで 切れた 台本: 出したままの 役者・かくしたままの 人を のこさない（第135回 F6）
        if (m.cut) this.clearScene();
        this.scriptEnded = true;
        if (!this.script.running) this.endScript();
        break;
      case 'svcRes':
        if (this.svcWaiter) {
          const w = this.svcWaiter;
          this.svcWaiter = null;
          w(m);
        }
        break;
      case 'menuRes': {
        // メニューが 返事を まっている（道具を 続けて 使う。ui/menu.js の menuCall）: true なら 知らせは メニューの まどに 出す
        const w = this.menuWaiter;
        this.menuWaiter = null;
        let shown = false;
        try { shown = !!w?.(m); } catch (e) { console.error(e); }
        if (m.text && !shown) toast(m.text);
        this.audio.sfx(m.ok ? 'confirm' : 'buzz');
        break;
      }
      // 第67回 C班: その場の 対戦の 知らせ（ui/monarena-live.js）
      case 'monLive':
        onMonLive(this, m);
        break;
      case 'battleStart': return this.onBattleStart(m);
      case 'battleEv':
        // はじまりの えんしゅつ中は とっておいて、戦いの 画面が できてから わたす
        if (this.battleEvBuf) this.battleEvBuf.push(m);
        else this.battle?.onEvents(m.evs);
        break;
      case 'battleRej':
        toast(m.reason);
        this.audio.sfx('buzz');
        this.battle?.onReject();
        break;
      case 'battleEnd': return this.onBattleEnd(m);
      // 第61回: リーダーが けっかの まどを とじた（パーティーで いっしょに たたかった 時）
      case 'resultClose':
        if (this.battle && (m.id === undefined || this.battle.id === m.id)) { this.battle.leaderClose(); if (m.all) this.battle.closeResult?.(); }
        break;
      // 第155回: 待って いた リーダーの 通信が 切れた・画面が 閉じた → 自分で 閉じられる
      case 'resultFree':
        if (this.battle && (m.id === undefined || this.battle.id === m.id)) this.battle.leaderFree(m.who);
        break;
      case 'fdKit': this.fdKit.onMsg(m); break;
      case 'fdPrize': fdPrizeMsg(this, m, wait); break;
      case 'invite': {
        if (m.fd) { fdInvite(this, m, wait, confirmBox); break; } // 家族ダンジョンの 鐘（client/fd-invite.js）
        partyInvite(this, m, wait, confirmBox); // 話・戦いの 間は 出さず、終わってから（client/party-invite.js）
        break;
      }
      case 'toast':
        // afterBattle: たたかいの けっかを とじてから 出す（全滅して 目を覚ました ときなど）
        if (m.afterBattle && (this.state === 'battle' || this.battleClosing)) this.waitBattleClosed().then(() => {
          if (m.sfx) this.audio.sfx(m.sfx);
          toast(m.text, 6000);
        });
        else {
          if (m.sfx) this.audio.sfx(m.sfx);
          if (!this.myst.notice(m.text)) toast(m.text, m.afterBattle ? 6000 : m.ms, { tap: !!m.tap });
        }
        break;
      case 'chat':
        this.hud.addChat(m.from, m.text, m.stamp); this.myst.onChat(m.from, m.stamp ? `「${m.stamp}」` : m.text);
        if (this.state === 'field') this.field.bubble(m.sid === this.sid ? this.sid : m.sid, m.stamp || m.text);
        this.audio.sfx('stamp');
        break;
      // 第51回 B: 家族のけいじ板
      case 'fboardNew': case 'fboardList': case 'fboardLast':
        onBoardMsg(this, m);
        break;
      case 'dishRes': // 第147回: わが家の一品（ui/family-dish.js）
        this.dishRes?.(m);
        break;
      case 'joined':
        toast(`${m.name}が冒険にやって来た！`);
        break;
      case 'left':
        toast(`${m.name}が一休みしている`);
        break;
      case 'kicked':
        toast(m.text, 6000);
        this.leaveField();
        this.state = 'select';
        this.net.send({ t: 'hello', pw: (() => { try { return localStorage.getItem('kizuna_pw') || ''; } catch { return ''; } })() });
        break;
      case 'error':
        toast(m.text);
        this.audio.sfx('buzz');
        if (this.state === 'select' && this.pendingPlay) {
          this.pendingPlay = false;
          showCreate(this);
        }
        break;
      default:
    }
  }

  // ───────────── うごけない まま に ならない ための 見張り ─────────────
  // フィールドで 3びょう いじょう つづいたら なおす:
  //  ・だいほんが おわって いるのに「だいほん中」 ・何も 出ていないのに ボタンを うけとる ものが のこっている
  //  ・メニューが ないのに「メニュー中」 ・だいほんの そとで トロッコに のったまま ・まっくらの まま
  // なおせない（だいほんの とちゅうで まっている）ときは「動けない時はここ」ボタンを 出す（rescue）
  watchStuck(dt, canMove) {
    // 時計で はかる（画面の コマが おそい 端末でも おなじ 3びょう）
    const now = performance.now();
    const w = this.stuckT || (this.stuckT = {});
    // 画面が 止まって いた 間（スマホを 閉じて いた・大きな 絵を かいて いた）は、待った 時間に 数えない（1コマで 長くて 1.5びょう）
    const gap = now - (this.stuckAt || now) - 1500;
    this.stuckAt = now;
    if (gap > 0) for (const k of Object.keys(w)) if (w[k]) w[k] += gap;
    const ui = document.getElementById('ui');
    // 見えている まど（会話・メニュー・お店・えらぶ ところ など）
    const shown = [...ui.children].some((x) => !x.hidden && x.id !== 'rescue' && x.getClientRects().length > 0);
    // そのうち、文や えらぶ 所（組の ようすの 表・遊びの 案内のように、ずっと 出て いて さわれない 箱は 数えない。待ちの 知らせと 助けの ボタンが 出なく なる ため）
    const open = shown && [...ui.children].some((x) => !x.hidden && x.id !== 'rescue' && !BOARDS.some((c) => x.classList?.contains(c)) && x.getClientRects().length > 0);
    const curtain = document.getElementById('curtain');
    const dark = curtain?.classList.contains('on');
    const since = (k, on) => { w[k] = on ? (w[k] || now) : 0; return w[k] ? now - w[k] : 0; };
    if (this.script.running && this.script.restUntil > now) { w.still = w.push = 0; if (this.rescueBtn && !this.rescueBtn.hidden) this.rescueBtn.hidden = true; } // 第159回: 台本の 長い 間（文の 出ない 場面）は 止まって いない。時間が すぎても 進まない 時は、そこから 数える
    // 見て いる 人が リーダーを 待って いる 間（台本の つぎの ところが まだ 来て いない）は 止まって いない。
    //   ここで おわりに すると、場面の とちゅうで カメラや 夜の 色・役者の 前の 自分が もとに もどって しまう（第135回 F6）。
    //   ずっと 来ない 時は 下の「動けない時はここ」（動こうと した 時は 4びょう・何も しない 時は 30びょう）
    const waiting = !!this.watchRun && this.busy && !this.script.running;
    // 自分が 進めて いて、読み終わった 返事を 送った あと（サーバーから 次の ところが まだ 来て いない）も おなじ。
    //   外の 回線が 遅い・画面が 重い 時、前は 3びょうで 場面を おわりに して いた（stuck:busy）。
    //   来ない 時は 8びょうごとに、同じ 返事を もう一度 送って 聞く（again。サーバーは 番号 n で 見分けるので、2回 進まない。
    //   続きが あれば 続きが、もう おわって いれば おわりの 知らせが 来る）。番号の ない 前の 版の サーバーには、1回だけ resync
    const asked = !!this.ackRun && this.busy && !this.script.running;
    if (this.ackSeen !== this.ackRun) { this.ackSeen = this.ackRun; w.asked = w.waiting = w.note = 0; }
    if (since('asked', asked && !this.battleClosing && this.net.status === 'ok') > 8000) {
      const a = this.ackRun;
      w.asked = 0;
      a.asks = (a.asks || 0) + 1;
      if (a.asks === 1) reportError(this, new Error('no answer to script'), 'stuck:answer');
      if (a.n !== undefined) this.net.send({ t: 'ack', runId: a.runId, n: a.n, choice: a.choice, again: true });
      else if (a.asks === 1) this.net.send({ t: 'resync' });
    } else if (since('busy', this.busy && !waiting && !asked && !this.script.running && !this.battleClosing) > 3000) {
      w.busy = 0;
      reportError(this, new Error('busy without script'), 'stuck:busy');
      this.endScript();
    }
    if (since('input', !this.busy && this.input.busy && !shown) > 3000) {
      w.input = 0;
      reportError(this, new Error('input handler without window'), 'stuck:input');
      this.input.stack.length = 0;
    }
    if (since('menu', this.menuOpen && !shown) > 3000) {
      w.menu = 0;
      reportError(this, new Error('menu flag without window'), 'stuck:menu');
      this.menu.close();
      this.menuOpen = false;
    }
    if (since('ride', !!this.field.riding && !this.busy) > 3000) {
      w.ride = 0;
      reportError(this, new Error('cart ride outside script'), 'stuck:ride');
      const r = this.field.riding;
      this.field.riding = null;
      r?.resolve?.();
    }
    if (since('dark', dark && !this.busy && !this.battleClosing) > 3000) {
      w.dark = 0;
      curtain.classList.remove('on', 'flash');
    }
    // だいほんの とちゅうで 何も 出ないまま 長く とまっている・うごこうと しても うごけない: たすけの ボタン
    // （エンディングの ふりかえり〈ui/script.js の roll〉が 流れている 間は 止まっていない）
    const still = since('still', this.busy && this.script.running && !shown && !this.script.rolling);
    const push = since('push', !canMove && !open && !!(this.input.dir.x || this.input.dir.y));
    // 2びょう いじょう 待ったら、なぜ 動けないかを 小さく 知らせる
    this.waitNote(since('note', (waiting || asked) && !open && !this.battleClosing) > 2000, !waiting ? '次の場面を待っています…' : this.visitingLeader() ? undefined : 'みんなを待っています…'); // 自分が リーダーの 時（家族 みんなで 答える 所で、先に 答えた あと）は「リーダーが…」と 出さない
    const wait30 = since('waiting', (waiting || asked) && !open && !this.battleClosing);
    if (still > 15000 || push > 4000 || wait30 > 30000) this.showRescue();
    // 動ける・文が また 出た（場面が 進んだ）なら 止まって いない。大事な 場面の 絵の 上に のこさない
    else if ((canMove || (open && this.busy)) && this.rescueBtn && !this.rescueBtn.hidden) this.rescueBtn.hidden = true;
  }

  // 戦いの 見張り: 自分の 番なのに コマンドの まどが 出ない まま → 出しなおす。それでも だめなら 立てなおす
  watchBattle() {
    const b = this.battle;
    // 第105回: 会話を 読んで いる・ほかの 人を 待って いる 間は コマンドの まどを 出さない（client/battle-talk.js）
    const lost = !!b && !b.ended && !b.destroyed && !this.battleClosing && !b.menu && !b.invite && !b.talkBusy?.() && b.readyQ.some((id) => {
      const a = b.c.get(id);
      return a && a.alive && a.ready && !a.auto && !stuckNow(b, a);
    }) || (!!b && !b.destroyed && !this.battleClosing && !b.talkBusy?.() && turnLost(b));
    if (!lost) {
      this.cmdLostAt = 0;
      this.cmdRetried = false;
      return;
    }
    const now = performance.now();
    if (!this.cmdLostAt) this.cmdLostAt = now;
    const t = now - this.cmdLostAt;
    if (t > 8000) {
      this.cmdLostAt = 0;
      this.cmdRetried = false;
      this.rescue();
    } else if (t > 2500 && !this.cmdRetried) {
      this.cmdRetried = true;
      reportError(this, new Error('command window lost'), 'stuck:battlecmd');
      if (!recallTurns(b)) b.nextCommand();
    }
  }

  // 「動けない時はここ」ボタン（見張りが 出す・メニューの 設定からも）
  showRescue() {
    if (!this.rescueBtn) {
      this.rescueBtn = el('button', { id: 'rescue', class: 'win rescue-btn', text: '動けない時はここをタップ', onclick: () => this.rescue() });
      document.getElementById('app').append(this.rescueBtn);
    }
    this.rescueBtn.hidden = false;
  }

  // 立てなおす: 画面の「とちゅう」を ぜんぶ かたづけて、サーバーから いまの ようすを もらいなおす
  // （つなぎなおしと おなじ。だいほんの とちゅう なら そこから もう一度。world.js の resync）
  rescue() {
    reportError(this, new Error(`rescue busy=${this.busy} menu=${this.menuOpen} input=${this.input.stack.length} script=${this.script.running}`), 'rescue');
    if (this.rescueBtn) this.rescueBtn.hidden = true;
    this.stuckT = null;
    const f = this.field;
    if (f) {
      const r = f.riding;
      f.riding = null;
      r?.resolve?.();
      f.slide = null;
      f.lookAt = null;
      f.hideMe = false;
      f.stageView = null;
      f.weatherOverride = null;
    }
    document.getElementById('curtain')?.classList.remove('on', 'flash');
    this.resetUI();
    if (this.state === 'field' || this.state === 'battle') this.net.send({ t: 'resync' });
    toast('立てなおしています…');
  }

  // 台本の 役者を けして、かくした 人を もどす（とちゅうで 切れた 時・つなぎなおして もう その 台本が ない 時）
  clearScene() {
    this.field?.actors?.clear();
    this.field?.scriptHidden?.clear();
    if (this.field) this.field.stageView = null;
  }

  // つなぎなおして もう その 台本が ない 時（家族サーバーが 動き直した など）: 場面の のこりを ぜんぶ かたづける
  //   カメラが 場面の 所を 向いた まま（自分が 見えない）・暗転の まま（まっ暗）・題や スタッフロールが のこる、を ふせぐ
  dropScene() {
    this.clearScene();
    const f = this.field;
    if (f) {
      const r = f.riding;
      Object.assign(f, { riding: null, slide: null, lookAt: null, nightOverride: null, hideGuests: false, followSeats: null, hideMe: false, weatherOverride: null });
      r?.resolve?.();
    }
    this.scriptBgm = null;
    this.sky?.scriptEnd?.();
    document.querySelectorAll('#fx .roll, #fx .chapter, #fx .crest-fx').forEach((x) => x.remove());
    document.getElementById('curtain')?.classList.remove('on', 'flash');
  }

  // 見て いる 人が リーダーを 待って いる 間の 小さな 知らせ（トーストと 同じ 所・同じ 形。待ち おわったら すぐ 消える。第135回 F6）
  waitNote(on, text = 'リーダーが読み終わるのを\n待っています') {
    if (on === !!this.waitEl) return;
    this.waitEl?.remove();
    this.waitEl = on ? el('div', { class: 'win t wait-note', text }) : null;
    if (on) document.getElementById('toast')?.append(this.waitEl);
  }

  endScript() {
    this.waitNote(false);
    closeNameLand(); // 第150回: 待って いる 立て札
    closeTogether();
    clearTitle17();
    this.busy = false;
    if (this.field) this.field.lookAt = null;
    this.sky.scriptEnd();
    this.scriptBgm = null;
    this.field.nightOverride = null;
    this.field.hideGuests = false;
    this.field.followSeats = null;
    this.field.hideMe = false;
    this.field.stageView = null;
    this.field.weatherOverride = null;
  }

  // ようがんの 地面で ダメージ: 画面が 赤く 光る（はじめての ときだけ せつめい）
  onHurt(m) {
    // 時間の わな（kind 'trap'・わなの 毒 'trapPoison'。shared/world/traps.js）。文は わなごと
    if (m.kind === 'trapPoison') return void onTrapHurt(this, m);
    if (m.kind === 'trap') onTrapHurt(this, m);
    // 第5章 Step 6: 大地の こどう（kind 'tremor' … ふるえ始めた・'rock' … 落石に 当たった。shared/world/tremor.js）。ことばは サーバーの toast
    if (m.kind === 'tremor') {
      this.audio.sfx('rumble');
      if (this.field) this.field.shakeT = 900;
      return;
    }
    if (m.kind === 'rock') {
      this.audio.sfx('hurt');
      if (this.field) this.field.shakeT = 400;
      const cr = document.getElementById('curtain');
      cr.classList.add('hurt');
      clearTimeout(this.hurtT);
      this.hurtT = setTimeout(() => cr.classList.remove('hurt'), 180);
      return;
    }
    this.audio.sfx('hurt');
    const c = document.getElementById('curtain');
    c.classList.add('hurt');
    clearTimeout(this.hurtT);
    this.hurtT = setTimeout(() => c.classList.remove('hurt'), 180);
    const now = performance.now();
    if (m.kind !== 'trap' && !(this.hurtToastAt > now - 20000) && !this.field?.qs?.h) { // 第142回 Q: 竜の卵を 運ぶ 間は、上の 帯（卵の 温かさ）を かくさない
      this.hurtToastAt = now;
      toast('あつい！溶岩の熱で、ダメージを受けた！\n（熱を防ぐ方法が、どこかにあるかもしれない…）', 4200);
    }
  }

  onWelcomeReady() {
    this.state = 'select';
    showSelect(this, this.chars || []);
  }

  // がめんの じょうたいを まっさらに する（つなぎなおし など）
  resetUI() {
    this.menu.close();
    this.fdKit.reset();
    this.script.reset();
    this.input.stack.length = 0;
    if (this.battle) {
      try {
        this.battle.destroy();
      } catch (e) {
        reportError(this, e, 'battle destroy');
      }
      this.battle = null;
    }
    this.battleClosing = false;
    this.battleWaiters = []; // まえの だいほんは つかわない（サーバーが いまの ところを おくりなおす）
    this.hud.stampBox = null;
    document.getElementById('ui').innerHTML = '';
    this.busy = false;
    this.scriptEnded = false;
    this.watchRun = null;
    this.ackRun = null;
    this.curRun = null;
    this.waitNote(false);
  }

  // 家族と 一緒の 時の レベルの 上限（shared/level-cap.js）: 送られた 数を 自分と 仲間に つける（強さ・装備の 画面も 今の 強さで 計算する）
  capMe(lv) {
    if (!this.me) return;
    withCap(this.me, lv);
    const on = new Map([...(this.party?.supports || []), ...(this.party?.wagon || [])].filter((x) => x.owner === this.me.id).map((x) => [x.key, x.lvCap]));
    for (const e of this.me.companions || []) withCap(e?.char, on.get(e?.key));
  }

  onEnter(m) {
    this.resetUI();
    pracTag(m.prac);
    this.me = m.char;
    this.sid = m.sid;
    this.lastCharId = m.char.id;
    this.party = m.party;
    this.capMe(m.lvCap);
    this.worldFlagSet = Array.isArray(m.party?.worldFlags) ? new Set(m.party.worldFlags) : null;
    this.worldVisited = Array.isArray(m.party?.worldVisited) ? new Set(m.party.worldVisited) : null;
    this.worldTreasure = Array.isArray(m.party?.worldTreasure) ? m.party.worldTreasure : null;
    this.worldCaves = m.party?.worldCaves || null; // リーダーの 見つけた 宝の洞窟
    this.players = m.players || [];
    this.posSeq = m.posSeq || 0;
    // サーバーの 時こく（昼・夜の 時計を あわせる）
    if (m.serverTime) this.timeOffset = m.serverTime - Date.now();
    this.sky.onEnter(m);
    this.busy = false;
    this.state = 'field';
    this.field.setMap(m.map, m.x, m.y, m.dir);
    // 第152回: 台本の 待ちから 放された 時も おなじ（暗く した 幕・題も のこさない）
    if (!m.inScript || m.freed) this.dropScene();
    this.hud.show(true);
    this.hud.renderParty();
    this.refreshObjective();
    this.audio.play(this.field.areaBgm());
    this.syncSceneAudio(true);
    this.keepAwake(true);
    if (m.rescued) toast('立てなおしました。動けるか、ためしてみてね', 5000);
    else if (m.resumed) toast('つなぎ直しました。続きから遊べます');
    // 家族の パーティーで 仲間に なった まもの（いない 間に 酒場へ 来た。world/recruit-share.js）
    for (const text of m.tavernNews || []) toast(text, 7000);
    boardOnEnter(this);
    for (const log of m.supportLog || []) {
      toast(`${log.helper}の冒険を${log.count}回手伝って\n経験値${log.exp}と${log.gold}ゴールドをもらった！${log.level ? `\nレベルが${log.level}に上がった！` : ''}`, 6000);
    }
    if (this.net.mode === 'offline' && !this.saveWarned) {
      this.saveWarned = true;
      const cloud = this.net.local?.cloud;
      import('./offline.js').then(({ offlineStorage }) => {
        offlineStorage.load();
        if (cloud?.state === 'on') return;
        if (!offlineStorage.ok) toast('このブラウザではセーブができないかもしれません', 5000);
        else if (cloud?.inViewer && cloud.state === 'off') toast('claude.aiにセーブできないので、このブラウザだけにセーブします。ブラウザを閉じると消えることがあるので、大事なキャラは引っ越しコードをメモしておいてください', 8000);
      });
    }
  }

  // 聞き直し（watchStuck）への 答え（again）が、もとの 答えより あとに 来た: もう 先へ 進んで いるので 使わない（同じ 場面を 2回 出さない）
  staleAgain(m) {
    const a = this.ackRun;
    return !!m.again && !(a && a.runId === m.runId && (m.t === 'battleStart' ? !a.fights?.includes(m.snap?.id) : m.n === undefined || m.n !== a.n));
  }

  async onBattleStart(m) {
    if (this.staleAgain(m)) return;
    this.battleCount = (this.battleCount || 0) + 1;
    this.menu.close();
    this.waitNote(false);
    if (this.field) this.field.stageView = null;
    if (this.ackRun) (this.ackRun.fights ||= []).push(m.snap?.id); // もう 見た 戦い（1つの 返事の あとに 戦いが 2つ 続く ことも ある）
    this.script.skipForBattle();
    quitLand(); // 待って いる 札・引っ越し屋の 盤
    clear18(); // 進めて いる 人・もう 読み終えた 人も（絵が 戦いの 上に かぶさらない）
    this.closeFieldUI();
    if (this.battle) {
      this.battle.destroy();
      this.battle = null;
    }
    // フラッシュの 間に とどいた できごと（自分の 番が きた など）を 落とさないように とっておく
    const buf = [];
    this.battleEvBuf = buf;
    if (!m.resume) {
      this.audio.sfx('encounter');
      this.state = 'battle-intro';
      await this.flash();
      if (this.battleEvBuf === buf) document.getElementById('curtain')?.classList.remove('on'); // 飛ばした 場面の 暗転を のこさない
    }
    if (this.battleEvBuf !== buf) return; // その 間に べつの 戦いが はじまった
    this.battleEvBuf = null;
    this.hud.show(false);
    this.field.clearLabels();
    this.state = 'battle';
    this.battle = new BattleScene(this, m);
    for (const x of buf) if (!x.id || x.id === this.battle.id) this.battle.onEvents(x.evs);
  }

  // 第77回 C: フィールドの 場面の 音（ダンジョンの 深さ・昼夜・まわりの音）。曲を 鳴らした すぐ あとは force
  syncSceneAudio(force = false) {
    if (!this.field?.map || !this.field.me || this.sceneAudioBroken) return;
    try {
      this.sceneAudio.pic = pic18Now();
      this.sceneAudio.syncField(this, performance.now(), force);
    } catch (e) {
      // こわれても 音楽は そのまま（1回だけ 記録）
      this.sceneAudioBroken = true;
      reportError(this, e, 'scene audio');
    }
  }

  closeFieldUI() {
    for (const p of document.querySelectorAll('#ui .panel, #ui .modal-back')) {
      if (!p.classList.contains('dialog')) p.remove();
    }
    this.input.stack.length = 0;
  }

  async onBattleEnd(m) {
    // はじまりの えんしゅつ中に おわった ときは、画面が できるのを まつ
    for (let i = 0; i < 40 && this.battleEvBuf && !this.battle; i++) await wait(50);
    const b = this.battle;
    if (!b) {
      this.net.send({ t: 'resultDone' });
      return;
    }
    this.battleClosing = true;
    // のこりの えんしゅつを まつ
    for (let i = 0; i < 100 && (b.queue.length || b.showing); i++) await wait(100);
    await wait(300);
    // けっかは ボタンで 1行ずつ（そのあいだ フィールドは うごかない。サーバーは またない）
    // まどが こわれても フィールドへ もどる（とまった まま に しない）
    try {
      await b.showResult(m);
    } catch (e) {
      reportError(this, e, 'result');
    }
    // 読みおわった（サーバー: つぎの たたかいに まきこめる ように なる・すこしだけ むてき）
    this.net.send({ t: 'resultDone' });
    // 読んでいる あいだに つぎの たたかいが はじまった（ものがたりの つづき など）: その 画面は そのまま
    if (this.battle !== b) return;
    await this.fade(true);
    try {
      b.destroy();
    } catch (e) {
      reportError(this, e, 'battle destroy');
    }
    this.battle = null;
    this.state = 'field';
    this.hud.show(true);
    this.invulnUntil = performance.now() + 2500;
    this.audio.play(this.scriptBgm && this.scriptBgm !== 'resume' ? this.scriptBgm : this.field.areaBgm(), { force: true });
    this.syncSceneAudio(true);
    await this.fade(false);
    this.battleClosing = false;
    const ws = this.battleWaiters || [];
    this.battleWaiters = [];
    for (const w of ws) w();
  }
}
