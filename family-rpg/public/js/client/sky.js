// 空の 旅と 昼・夜の 時計（クライアント）
// ・時計: サーバーの 時こく（game.timeOffset）＋ パーティーの 時計の ずれ（party.clockShift）。宿屋の だいほんの とちゅうは
//   えんしゅつ（['clock', ずれ]）まで 前の 空の まま
// ・大鳥フウラ: サーバー（shared/world/travel.js）が きめた flying を うけて、とぶ・おりる えんしゅつと え を かく
import { el, toast, ListMenu } from './ui/dom.js';
import { dayFrac, isNightFrac, darkness } from '../shared/world/clock.js';
import { SKY_MAPS, FLUTE_ID, SKY_FLAG, RIDE_ASK_MS, edgeAt, regionsFrom, skyBox, clampSkyBox, mountKind, mountOfKind, mountsAt, callBlock, VEIL, veilShown } from '../shared/data/sky.js';
import { birdCanvas, birdRideCanvas, BIRD_W, BIRD_H, RIDE_TOP } from './render/sky-art.js';
import { dragonCanvas, dragonRideCanvas } from './render/dragon-art.js';
import { starDragonCanvas, starDragonRideCanvas } from './render/ch5-dragon.js';
import { equipKey } from './render/chars.js';
import { shownEquip } from '../shared/look-equip.js';

export const FLY_SPEED = 1.9; // 歩く はやさの この ばい
const CRUISE = 1.45; // とんでいる たかさ（マス）
const HIGH = 7; // 空の たかい ところ（よぶ・かえる えんしゅつ）
const BIG = 1.3; // 大鳥は 大きく かく
const ACTOR_LIFT = 1.1; // イベントの 大鳥の たかさ
const TS = 16;
const SWAP_MS = 1100, SWAP_AT = 450; // 空の 上の 乗り換え（自動の 時だけ）: ぜんぶの 長さ・うつる 時（ミリびょう）
const WAIT = 'wait'; // こまかい 絵を まって いる（riderCanvas・callCanvas）
const ease = (t) => 1 - (1 - t) * (1 - t);

// のりもの の え（大鳥フウラ・星の竜アステル）
// fine … こまかい え（render/vehicle-fine-sky.js。res 8 の 画面）、only … のりもの だけの え、ride … 人を のせた え、flap … はばたきの はやさ（ミリびょう）
// big … 大きさ、shadow … 2D の かげの はば、anchor・anchorOnly・shadowScale … 2.5D の たてた え
const MOUNTS = {
  bird: { fine: 'sky_bird', only: birdCanvas, ride: birdRideCanvas, flap: 170, big: BIG, shadow: 13, anchor: 14, anchorOnly: 16, shadowScale: 2.4 },
  dragon: { fine: 'sky_dragon', only: dragonCanvas, ride: dragonRideCanvas, flap: 240, big: 1.15, shadow: 17, anchor: 17, anchorOnly: 19, shadowScale: 3 },
  // 第5章: 星の羽を えた 竜（c5_wings。render/ch5-dragon.js）
  star_dragon: { fine: 'star_dragon', only: starDragonCanvas, ride: starDragonRideCanvas, flap: 240, big: 1.15, shadow: 17, anchor: 17, anchorOnly: 19, shadowScale: 3 },
};
// イベントの 役者（'sky_bird' … 大鳥、'sky_dragon' … 星の竜、'star_dragon' … 星の羽の 竜）
const ACTOR_MOUNT = { sky_bird: 'bird', sky_dragon: 'dragon', star_dragon: 'star_dragon' };
// 「別の地方へ」の 行き先の 名前（第5章の「雲の上」もふくむ）
const regionName = (id) => (id === VEIL.id ? VEIL.name : SKY_MAPS[id].name);
const regionShort = (id) => (id === VEIL.id ? VEIL.short : SKY_MAPS[id].short);

export class SkyClient {
  constructor(game) {
    this.game = game;
    this.flying = false;
    this.anim = null;
    this.shift = 0; // 見せている 時計の ずれ
    this.partyShift = 0;
    this.edgeT = 0;
    this.edgeCool = 0;
    this.sentAt = 0;
    this.btn = el('button', { class: 'win hud-btn hud-sky', text: '大鳥', onclick: () => this.onButton() });
    // 竜にも 大鳥にも 乗れる 時は、おなじ 場所を 半分ずつ（押した 方に 1回で 乗る）
    const half = (kind, text) => el('button', { class: 'win hud-btn hud-sky', text, onclick: () => this.press(kind) });
    this.duo = el('div', { class: 'hud-duo' }, half('dragon', '竜'), half('bird', '鳥'));
    this.btn2 = el('button', { class: 'win hud-btn hud-sky2', text: '別の地方へ', onclick: () => this.regionButton() });
    this.btn.hidden = true;
    this.btn2.hidden = true;
    this.duo.hidden = true;
    this.swaps = new Map(); // 乗り換えの えんしゅつ（人ごと。swapOf）
    game.hud.btns.append(this.duo, this.btn, this.btn2);
  }

  // ───────────── 時計 ─────────────
  now() { return Date.now() + (this.game.timeOffset || 0); }
  frac() { return dayFrac(this.now(), this.shift); }
  isNight() { return isNightFrac(this.frac()); }
  darkness() { return darkness(this.frac()); }

  onParty(p) {
    this.partyShift = Number(p?.clockShift) || 0;
    // だいほんの とちゅう（宿屋で ねている あいだ）は えんしゅつまで まつ
    if (!this.game.busy) this.shift = this.partyShift;
  }

  // だいほんの ['clock', ずれ]（宿屋: くらく なっている あいだに 時間を かえる）
  scriptClock(shift) {
    this.shift = Number(shift) || 0;
    this.partyShift = this.shift;
  }

  scriptEnd() { this.shift = this.partyShift; }

  // 夜明けのすず・夕焼けのすず
  onClock(m) {
    this.partyShift = Number(m.shift) || 0;
    this.shift = this.partyShift;
    this.game.flash?.();
  }

  // ───────────── 大鳥 ─────────────
  // さそわれて 手伝っている ときは、リーダーが 笛を 持って いれば 呼べる（world/travel.js の canCall と 同じ）
  get hasFlute() {
    const g = this.game, w = g.visitingLeader?.() && g.worldFlagSet;
    return !!g.me?.keyItems?.includes(FLUTE_ID) || !!(w && w.has(SKY_FLAG) && w.has('c2_clear'));
  }

  // 入った・つなぎなおした
  onEnter(m) {
    this.flying = !!m.fly;
    this.anim = null;
    this.onParty(m.party);
    this.shift = this.partyShift;
  }

  // サーバーが いちを きめた（ワープ・イベント・べつの 地方へ）
  setFlying(on) {
    this.flying = !!on;
    if (!on && this.anim?.kind === 'call') this.anim = null;
  }

  onFly(m) {
    if (m.refuse) {
      this.game.audio.sfx('buzz');
      return;
    }
    this.flying = !!m.on;
    const me = this.game.field.me;
    if (m.swap) {
      const to = mountOfKind(m.swap);
      if (!m.ride && this.game.me) this.game.me.skyMount = m.swap === 'bird' ? 'bird' : 'dragon';
      this.game.audio.sfx('sparkle');
      toast(`${m.ride ? 'リーダーと一緒に、' : ''}${to.title}${to.name}に乗り換えた！`);
      return;
    }
    if (m.anim && !m.ride) {
      this.anim = { kind: m.anim, t: 0, dur: m.anim === 'call' ? 1300 : 1100, x: me.x, y: me.y, dir: me.dir };
      this.game.audio.sfx(m.anim === 'call' ? 'sparkle' : 'stairs');
    }
    const mount = m.mount ? mountOfKind(m.mount) : this.mount();
    if (m.anim === 'call' && !m.ride) toast(`風の笛をふいた！\n${mount.title}${mount.name}が空からおりてきた！`);
    else if (m.on && m.ride) {
      // リーダーの のりものに 乗った: リーダーに ついていく（いっしょに とんで、いっしょに おりる）
      this.game.follow = true;
      this.game.field.leaderCrumbs = [];
      toast(`リーダーと一緒に、${mount.title}${mount.name}に乗った！`);
    }
  }

  // ───────────── リーダーが 大鳥に 乗った:「いっしょに 乗る？」 ─────────────
  // サーバー（world/travel.js の askRiders）から。たたかい・メニューの あいだは まって、あとで きく
  onAsk(m) {
    this.closeAsk();
    this.ask = { ...m, at: performance.now() };
  }

  onAskEnd(m) {
    if (!this.ask || (m.id && this.ask.id !== m.id)) return;
    this.closeAsk();
    this.ask = null;
  }

  closeAsk() {
    if (!this.askBox) return;
    this.askBox.menu.blur();
    this.askBox.box.remove();
    this.askBox = null;
    this.game.menuOpen = false;
  }

  showAsk() {
    const g = this.game;
    const a = this.ask;
    const box = el('div', { class: 'win choice sky-choice sky-ask' },
      el('div', { class: 'q', text: `${a.name}が${a.title}${a.mount}に乗った！\n一緒に乗る？` }));
    const finish = (yes) => {
      if (!this.askBox) return;
      this.closeAsk();
      this.ask = null;
      g.audio.sfx('confirm');
      g.net.send({ t: 'fly', action: 'ride', id: a.id, yes: !!yes });
      if (!yes) {
        // 乗らない: 地上に のこる（空の リーダーを 追いかけない）
        if (g.follow) g.follow = false;
        toast('地上に残った。');
      }
    };
    const menu = new ListMenu(g.input, {
      items: [{ label: '一緒に乗る', value: true }, { label: '乗らない', value: false }],
      sound: (x) => g.audio.sfx(x),
      back: null,
      onSelect: (it) => finish(it.value),
      onCancel: () => finish(false),
    });
    box.append(menu.root);
    document.getElementById('ui').append(box);
    this.askBox = { box, menu };
    g.menuOpen = true;
    g.audio.sfx('sparkle');
    menu.focus();
  }

  // まっている「いっしょに 乗る？」を 出す（フィールドで ほかの まどが ない とき）
  updateAsk() {
    const g = this.game;
    if (!this.ask || this.askBox) return;
    if (performance.now() - this.ask.at > RIDE_ASK_MS) {
      this.ask = null;
      return;
    }
    if (g.state !== 'field' || g.busy || g.menuOpen || document.querySelector('.sky-choice, .choice')) return;
    this.showAsk();
  }

  send(action, extra = {}) {
    const t = performance.now();
    if (t - this.sentAt < 350) return;
    this.sentAt = t;
    this.game.net.send({ t: 'fly', action, ...extra });
  }

  // pick … 'dragon' / 'bird'（なければ さいごに 乗った 方）
  call(pick = null) {
    if (this.flying || this.anim) return;
    this.send('call', pick ? { mount: pick } : {});
  }

  // 今 立って いる 所で 呼べる のりもの（['dragon', 'bird'] / 片方 / []）。[] の 時も 笛は ふける（サーバーが わけを 知らせる）
  callable() {
    const f = this.game.field;
    if (this.flying || !this.game.me || callBlock(f.mapId, f.me.x, f.me.y, (k) => this.hasFlag(k))) return [];
    return mountsAt(this.game.me, f.mapId);
  }

  land() {
    if (!this.flying || this.anim) return;
    this.send('land');
  }

  region(edge, to = null) {
    if (!this.flying || this.anim) return;
    this.game.audio.sfx('confirm');
    this.send('region', { edge: !!edge, ...(to ? { to } : {}) });
  }

  // 世界の フラグ（さそわれて 手伝っている ときは リーダーの 世界）
  hasFlag(f) { return this.game.field.hasFlag(f); }

  // のりもの（大鳥フウラ・星の竜アステル）の よび名
  mount() { return mountOfKind(this.mountOf(null, true)); }

  // ついていって いる リーダーが とんで いれば その人（いちの じょうほう）
  leaderRide() {
    const L = this.game.follow ? this.game.field.leaderPos() : null;
    return L?.air ? L : null;
  }

  // 行ける 地方（第5章: 星の羽の 竜なら「雲の上」も。data/sky.js の VEIL）
  regions() {
    const has = (f) => this.hasFlag(f);
    const list = regionsFrom(this.game.field.mapId, has);
    // 雲の上の 地方（クモイ地方。aboveVeil）では「雲の上」は 出さない
    return veilShown(has) && !SKY_MAPS[this.game.field.mapId]?.aboveVeil ? [...list, VEIL.id] : list;
  }

  // 「別の地方へ」ボタン: 行き先が 2つ 以上なら えらぶ
  regionButton() {
    const g = this.game;
    if (!this.flying || this.anim || g.busy || g.menuOpen || document.querySelector('.sky-choice')) return;
    const list = this.regions();
    if (list.length <= 1) return this.region(false, list[0]);
    this.choose('どの地方へ飛ぶ？', list.map((id) => ({ label: regionName(id), value: id })), (v) => this.region(false, v));
  }

  // 小さな 窓で えらぶ（start … はじめに カーソルを おく 物）
  choose(q, items, then, start = null) {
    const g = this.game;
    g.audio.sfx('confirm');
    const box = el('div', { class: 'win choice sky-choice' }, el('div', { class: 'q', text: q }));
    const menu = new ListMenu(g.input, {
      items: [...items, { label: 'やめる', value: null }],
      start: items.findIndex((i) => i.value === start),
      sound: (x) => g.audio.sfx(x),
      back: null,
      onSelect: (it) => finish(it.value),
      onCancel: () => finish(null),
    });
    box.append(menu.root);
    document.getElementById('ui').append(box);
    g.menuOpen = true;
    menu.focus();
    const finish = (v) => {
      menu.blur();
      box.remove();
      g.menuOpen = false;
      if (v) then(v);
    };
  }

  onButton() {
    const g = this.game;
    if (g.state !== 'field' || g.busy || g.menuOpen) return;
    if (this.flying) this.land();
    else this.call();
  }

  // 「竜」「鳥」の ボタン
  press(kind) {
    const g = this.game;
    if (g.state !== 'field' || g.busy || g.menuOpen) return;
    this.call(kind);
  }

  // 両方に 乗れる 時の えらぶ 物（メニューの「風の笛」も。ui/menu.js）
  mountItems() { return this.callable().map((k) => ({ label: mountOfKind(k).btn + mountOfKind(k).name, value: k })); }
  lastMount() { return mountKind(this.game.me) === 'bird' ? 'bird' : 'dragon'; }

  // フィールドの ボタン（F キー・コントローラー）: 地上で 両方に 乗れる 時は 小さな 窓で えらぶ
  toggle() {
    const g = this.game;
    if (g.state !== 'field' || g.busy || g.menuOpen || document.querySelector('.sky-choice')) return;
    const list = !this.duo.hidden && !this.anim ? this.mountItems() : [];
    if (list.length < 2) return this.onButton();
    this.choose('どちらに乗る？', list, (v) => this.call(v), this.lastMount());
  }

  // 第35回: ゲームパッドの L（キーボードの G）。地上では 呼ぶ（両方に 乗れる 時は えらぶ）、空の 上では「別の地方へ」（行き先が なければ 降りる）
  padButton() {
    if (!this.btn.hidden || !this.duo.hidden || this.flying) {
      if (this.flying && !this.btn2.hidden) return this.regionButton();
      return this.toggle();
    }
  }

  // えんしゅつ中は うごけない
  blocksMove() {
    const a = this.anim;
    return !!a && ((a.kind === 'call' && a.t < 1000) || (a.kind === 'land' && a.t < 520));
  }

  // なかまの 大鳥に いっしょに のっている（じぶんの すがたは 出さない）
  ridingAlong() {
    const g = this.game;
    if (!this.flying || !g.follow) return false;
    const leader = g.field.leaderPos();
    return !!(leader && leader.air && Math.hypot(leader.x - g.field.me.x, leader.y - g.field.me.y) < 3);
  }

  update(dt) {
    const g = this.game;
    const f = g.field;
    if (this.anim) {
      this.anim.t += dt;
      if (this.anim.t >= this.anim.dur) this.anim = null;
    }
    this.edgeCool = Math.max(0, this.edgeCool - dt);
    this.updateAsk();
    const region = SKY_MAPS[f.mapId];
    const show = g.state === 'field' && !!region && (this.flying || this.hasFlute);
    const can = show ? this.callable() : [];
    this.duo.hidden = can.length < 2;
    this.btn.hidden = !show || !this.duo.hidden;
    if (!this.btn.hidden) {
      const label = this.flying ? '降りる' : (can.length ? mountOfKind(can[0]) : this.mount()).btn;
      if (this.btn.textContent !== label) this.btn.textContent = label;
    }
    const list = show && this.flying ? this.regions() : [];
    this.btn2.hidden = !list.length;
    if (!this.btn2.hidden) {
      const label = list.length > 1 ? '別の地方へ' : `${regionShort(list[0])}へ`;
      if (this.btn2.textContent !== label) this.btn2.textContent = label;
    }
  }

  // とんでいる ときの 1歩（マップの はし まで。はしを こえようと すると となりの 地方へ）
  flyStep(me, nx, ny, iy, dt) {
    const m = this.game.field.map;
    let x = Math.max(0.3, Math.min(m.w - 0.3, nx));
    let y = Math.max(0.6, Math.min(m.h - 0.2, ny));
    // ふぶきの 地方は とべる 場所の 中だけ（data/sky.js の box）
    const box = skyBox(m.id, (f) => this.hasFlag(f));
    if (box) ({ x, y } = clampSkyBox(box, x, y));
    const moved = Math.abs(x - me.x) > 1e-4 || Math.abs(y - me.y) > 1e-4;
    me.x = x;
    me.y = y;
    const e = edgeAt(m.id, me.y, m.h);
    // 行けない 地方の はしでも おくる（サーバーが「ふぶきで 進めない」と 知らせる）
    const pushing = e && (e === 'south' ? iy > 0.5 : iy < -0.5);
    this.edgeT = pushing ? this.edgeT + dt : 0;
    if (this.edgeT > 380 && !this.edgeCool) {
      this.edgeT = 0;
      this.edgeCool = 2500;
      this.region(true);
    }
    return moved;
  }

  // ───────────── え ─────────────
  lift(time) { return CRUISE + Math.sin(time / 320) * 0.08; }

  // who … 人の 場所の 名前。こまかい 絵が まだの 間は いま 出て いる 絵、なければ WAIT（まだ 乗って いない すがた で かく。field.js の holdRide）
  riderCanvas(look, job, dir, frame, eq, mount = 'bird', who = null) {
    const id = MOUNTS[mount].fine, make = () => this.game.field.fineRide(id, look, job, eq, dir);
    const fine = who ? this.game.field.holdRide(`${who}:sky:${mount}`, id, make, () => WAIT) : make();
    if (fine) return fine;
    return this.game.field.withRider(look, job, eq, dir, (tag, riderOf) => MOUNTS[mount].ride(`${JSON.stringify(look)}:${job}:${equipKey(eq, job)}${tag}`, riderOf(dir, frame), dir, frame));
  }

  // のりもの だけの え
  // よぶ ときの 鳥（竜）: こまかい 絵が まだの 間は WAIT（まだ 見えない）。乗る 絵も いまの うちに たのんで おく
  callCanvas(M, bird, frame, field, look, job, eq, dir) {
    if (this.anim?.kind === 'call' && look) field.fineRide(M.fine, look, job, eq, dir);
    return field.holdRide('me:call', M.fine, () => field.fineRide(M.fine, null, null, null, bird.dir), () => WAIT) || M.only(bird.dir, frame);
  }
  onlyCanvas(M, dir, frame, field = this.game.field) { return field.fineRide?.(M.fine, null, null, null, dir || 'down') || M.only(dir, frame); }

  // のりもの（星の竜に のせて もらった 人 … フラグ c3_dragon … は 竜か えらんだ 大鳥。ほかは 大鳥フウラ）
  // じぶん は キャラの フラグと えらんだ 方（ついていって いる 間は リーダーの 方）。ほかの 人 は サーバーの いちの じょうほう（mt）
  mountOf(o, mine) {
    if (mine) {
      const L = this.flying ? this.leaderRide() : null;
      if (!L) return mountKind(this.game.me);
      o = L;
    }
    return o?.mt === 'dragon' || o?.mt === 'star_dragon' ? o.mt : 'bird';
  }

  // 乗り換えの とちゅうか（key … 人の 名前。kind … いまの のりもの）: { from, to, t }。大鳥 ⇄ 竜が かわった 時から SWAP_MS の 間
  swapOf(key, kind = null) {
    const now = performance.now();
    let w = this.swaps.get(key);
    if (kind) {
      if (!w || now - w.seen > 1000) {
        if (this.swaps.size > 40) this.swaps.clear();
        this.swaps.set(key, w = { kind });
      } else if (w.kind !== kind) {
        if (w.kind === 'bird' || kind === 'bird') { w.from = w.kind; w.at = now; }
        w.kind = kind;
      }
      w.seen = now;
    }
    return w?.from && now - w.at < SWAP_MS ? { from: w.from, to: w.kind, t: now - w.at } : null;
  }

  // 乗り換えの えんしゅつ: 新しい 方が 下から よって くる → とびうつる → 前の 方は 空へ かえって いく
  //   もどりち { kind … 人が 乗って いる 方, hop … とびうつる 高さ, extra: { kind, dx, dy, lift, dir, alpha } }
  swapPose(sw, lift, dir) {
    const { t } = sw, side = dir === 'left' ? -1 : 1, on = t >= SWAP_AT;
    const hop = Math.max(0, 1 - Math.abs(t - SWAP_AT) / 170) * 0.55;
    if (!on) {
      const k = ease(t / SWAP_AT);
      return { kind: sw.from, hop, extra: { kind: sw.to, dx: side * (4.2 - 2.9 * k), dy: 0.05, lift: lift + 2.6 * (1 - k), dir, alpha: Math.min(1, t / 160) } };
    }
    const k = (t - SWAP_AT) / (SWAP_MS - SWAP_AT);
    return { kind: sw.to, hop, extra: { kind: sw.from, dx: -side * (1.3 * Math.min(1, k * 4) + 4 * k), dy: -k, lift: lift + 4.5 * k * k, dir: side > 0 ? 'left' : 'right', alpha: 1 - Math.max(0, k - 0.6) / 0.4 } };
  }

  // いま どう かくか（mine … じぶん）。null なら ふつうに 歩く すがた
  //  { mounted: true, lift } … のっている / { bird: { x, y, lift, alpha } } … 鳥だけ（そばに いる）
  pose(o, mine, time) {
    if (!mine) return o.air ? { mounted: true, lift: this.lift(time + (o.x * 97 % 500)), hide: !!o.ride } : null;
    if (this.ridingAlong()) return { hide: true };
    const a = this.anim;
    if (a?.kind === 'call') {
      if (a.t < 700) {
        const k = ease(a.t / 700);
        return { walk: true, bird: { x: o.x + 1.3, y: o.y + 0.1, lift: HIGH + (0.25 - HIGH) * k, dir: 'left' } };
      }
      return { mounted: true, lift: 0.25 + (this.lift(time) - 0.25) * ease(Math.min(1, (a.t - 700) / 500)) };
    }
    if (a?.kind === 'land') {
      if (a.t < 500) return { mounted: true, lift: this.lift(time) + (0.2 - this.lift(time)) * ease(a.t / 500) };
      const k = (a.t - 500) / 600;
      return { walk: true, bird: { x: a.x + 0.6 + k * 5, y: a.y - k * 2, lift: 0.2 + (HIGH - 0.2) * k * k, dir: 'right', alpha: 1 - Math.max(0, k - 0.7) / 0.3 } };
    }
    return this.flying ? { mounted: true, lift: this.lift(time) } : null;
  }

  // いま 乗って いる すがた: { M, c（え か WAIT）, lift, extra（乗り換えで よって くる・かえって いく 方）}
  rideNow(field, o, mine, look, job, eq, ps) {
    const key = mine ? 'me' : 'p:' + o.sid, kind = this.mountOf(o, mine), dir = o.dir || 'down';
    const sw = this.swapOf(key, kind), frameOf = (k) => Math.floor(field.time / MOUNTS[k].flap) % 2;
    const pic = (k) => this.riderCanvas(look, job, dir, frameOf(k), eq, k, key);
    const next = pic(kind), from = this.swaps.get(key).from; // つぎの えは はじめから たのんで おく
    // つぎの こまかい えが まだの 間は、前の のりものの まま（歩く すがたを 空に 出さない）
    if (!sw && next !== WAIT) this.swaps.get(key).from = null; // 新しい 方が 出た: 前の 方は もう 出さない
    if (!sw) return next === WAIT && from ? { M: MOUNTS[from], c: pic(from), lift: ps.lift } : { M: MOUNTS[kind], c: next, lift: ps.lift };
    const q = this.swapPose(sw, ps.lift, dir), on = q.kind === kind && next !== WAIT, x = q.extra, M = MOUNTS[x.kind];
    const only = q.kind === kind && !on ? WAIT : field.holdRide(`${key}:swap:${x.kind}`, M.fine, () => field.fineRide(M.fine, null, null, null, x.dir), () => WAIT) || M.only(x.dir, frameOf(x.kind));
    return { M: MOUNTS[on ? kind : sw.from], c: on ? next : pic(sw.from), lift: ps.lift + q.hop, extra: only === WAIT ? null : { ...x, M, c: only } };
  }

  // 2D: 人を かく かわりに 鳥を かく（かいたら true。walk の ときは 人は ふつうに かく）
  draw2D(field, o, camX, camY, look, job, mine, eq) {
    const ps = this.pose(o, mine, field.time);
    if (!ps) return false;
    if (ps.hide) return true;
    const mount = this.mountOf(o, mine), M = MOUNTS[mount];
    const frame = Math.floor(field.time / M.flap) % 2;
    const ctx = field.ctx;
    const shadow = (x, y, lift) => {
      const k = Math.max(0.35, 1 - lift / 12);
      ctx.fillStyle = `rgba(0,0,0,${0.3 * k})`;
      ctx.beginPath();
      ctx.ellipse(Math.round(x * TS - camX), Math.round(y * TS - camY - 1), M.shadow * k, 4 * k, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const put = (c, x, y, lift, alpha = 1, m = M) => {
      const r = c.res || 1;
      const w = (c.width / r) * m.big, h = (c.height / r) * m.big;
      const px = Math.round(x * TS - w / 2 - camX);
      const py = Math.round((y - lift) * TS - h + 8 - camY);
      if (alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
      field.drawFine(c, px, py, w, h);
      ctx.globalAlpha = 1;
    };
    if (ps.bird) {
      const b = this.callCanvas(M, ps.bird, frame, field, look, job, eq, o.dir || 'down');
      if (b !== WAIT) shadow(ps.bird.x, ps.bird.y, ps.bird.lift);
      if (ps.walk) field.drawPlayerOnFoot(o, camX, camY, look, job, mine, eq);
      if (b !== WAIT) put(b, ps.bird.x, ps.bird.y, ps.bird.lift, ps.bird.alpha ?? 1);
      return true;
    }
    const r = this.rideNow(field, o, mine, look, job, eq, ps), e = r.extra;
    if (r.c === WAIT) return false;
    if (e) put(e.c, o.x + e.dx, o.y + e.dy, e.lift, e.alpha, e.M);
    shadow(o.x, o.y, r.lift);
    put(r.c, o.x, o.y, r.lift, 1, r.M);
    return true;
  }

  // 2.5D: 人の かわりの たてた え（out に 入れる）。入れたら true
  entity3d(field, o, mine, out, look, job, eq) {
    const ps = this.pose(o, mine, field.time);
    if (!ps) return false;
    if (ps.hide) return true;
    const key = mine ? 'me' : 'p:' + o.sid;
    if (ps.bird) {
      if (ps.walk) return false; // 人は ふつうに（鳥は extra3d で）
    }
    const { M, c, lift, extra: e } = this.rideNow(field, o, mine, look, job, eq, ps);
    if (c === WAIT) return false;
    out.push({ key: key + ':sky', canvas: c, x: o.x, y: o.y, lift, anchor: M.anchor, scale: M.big, shadowScale: M.shadowScale, air: true, ghost: mine ? '#9fd6ff' : null });
    if (e) out.push({ key: key + ':swap', canvas: e.c, x: o.x + e.dx, y: o.y + e.dy, lift: e.lift, anchor: e.M.anchorOnly, scale: e.M.big, shadowScale: e.M.shadowScale * 0.92, air: true, alpha: e.alpha });
    return true;
  }

  // 2.5D: よぶ・かえる ときの 鳥（竜）だけの え
  extra3d(field, out) {
    const ps = this.pose(field.me, true, field.time);
    if (!ps?.bird) return;
    const M = MOUNTS[this.mountOf(field.me, true)];
    const frame = Math.floor(field.time / M.flap) % 2;
    const me = this.game.me, c = this.callCanvas(M, ps.bird, frame, field, me?.look, me?.job, me && shownEquip(me), field.me.dir || 'down');
    if (c === WAIT) return;
    out.push({ key: 'sky:bird', canvas: c, x: ps.bird.x, y: ps.bird.y, lift: ps.bird.lift, anchor: M.anchorOnly, scale: M.big, shadowScale: M.shadowScale * 0.92, air: true, alpha: ps.bird.alpha ?? 1 });
  }

  // イベントの 役者の 大鳥（風のさいだん）・星の竜: 空に うかべて かく
  drawActor2D(field, a, camX, camY) {
    const M = MOUNTS[ACTOR_MOUNT[a.sprite]];
    if (!M) return false;
    const c = this.onlyCanvas(M, a.dir, Math.floor(field.time / M.flap) % 2, field);
    const r = c.res || 1;
    const w = (c.width / r) * M.big, h = (c.height / r) * M.big;
    const ctx = field.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(Math.round(a.x * TS - camX), Math.round(a.y * TS - camY - 1), M.shadow - 1, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    field.drawFine(c, Math.round(a.x * TS - w / 2 - camX), Math.round((a.y - ACTOR_LIFT) * TS - h + 8 - camY), w, h);
    return true;
  }

  actor3d(a, field) {
    const M = MOUNTS[ACTOR_MOUNT[a.sprite]];
    if (!M) return null;
    return { key: 'a:' + a.id, canvas: this.onlyCanvas(M, a.dir, Math.floor(field.time / M.flap) % 2, field), x: a.x, y: a.y, lift: ACTOR_LIFT, anchor: M.anchorOnly, scale: M.big, shadowScale: M.shadowScale * 0.92, air: true };
  }

  // じぶんの なかま（酒場の なかま など）は 鳥の 上
  hidesFollowers() {
    return this.flying || this.anim?.kind === 'call' && this.anim.t >= 700;
  }
}

export { BIRD_W, BIRD_H, RIDE_TOP };
