// キーボード・タッチ・ゲームパッドを まとめて あつかう
// ・フィールドでは input.dir（いどう）と A/B を つかう
// ・メニューでは スタックの いちばん うえの ハンドラーに up/down/left/right/a/b を とどける
// ・スマホで ウインドウ（えらぶ リスト）が 出ている ときは、十字キーと A/B の パッド（#pad）でも うごかせる
import { inStickZone as stickZone } from './ui/hand.js';
import { homeStickLayout, floatStickLayout, stickSideOf } from './ui/layout.js';

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'a', Enter: 'a', Space: 'a', NumpadEnter: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b',
  KeyM: 'map', KeyC: 'chat', Tab: 'menu', KeyF: 'fly', KeyY: 'y',
  // 第35回: G … ゲームパッドの L と おなじ（大鳥・竜を 呼ぶ／空では 別の地方へ）
  KeyG: 'ride',
  // 第50回 N3: T … 大事な物の すぐ使う ボタン（時の砂時計 など。ui/quick-item.js）
  KeyT: 'quick',
  // 第69回: L・R … 戦いの 技えらびで 種類（タブ）を かえる（Q・E と PageUp・PageDown。ListMenu の onLR）
  KeyQ: 'l', KeyE: 'r', PageUp: 'l', PageDown: 'r',
  // 第111回 A班: O … 戦いの 技の 一覧で カーソルの 技の「オートで 使う／使わない」（ListMenu の onToggle。ほかの まど・フィールドでは 何も しない）
  KeyO: 'toggle',
};

export class Input {
  constructor() {
    this.held = new Set();
    this.stack = [];
    this.fieldHandler = null;
    this.stick = { x: 0, y: 0, active: false };
    this.pad = { prev: {}, dir: { x: 0, y: 0 }, repeat: {}, run: false };
    // 第50回 N3: 大事な物の ボタンの 番号（キャラの 設定。game.js が 入れる。-1 … なし。data/quick-item.js の QUICK_PADS）
    this.quickPad = 6;
    this.runToggle = false; // タッチの「はしる」ボタン（おすたびに ON/OFF）
    this.shift = false;
    this.touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.onStack = null; // ウインドウが ひらいた・とじた（パッドを 出す・しまう）
    this.bindKeys();
    this.bindTouch();
    this.bindPad();
    if (this.touch) document.body.classList.add('touch');
    // iPhone: ピンチで がめんが かくだい されないように
    for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) {
      document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    }
  }

  // タッチの ボタンが かくれた ときなど（ゆびを はなした あつかい）
  releaseTouch() {
    this.endStick?.();
  }

  // メニューなどが じぶんの ハンドラーを のせる
  push(h) {
    this.stack.push(h);
    this.onStack?.();
    return h;
  }

  pop(h) {
    const i = this.stack.lastIndexOf(h);
    if (i >= 0) this.stack.splice(i, 1);
    this.onStack?.();
  }

  // がめんから 消えた ウインドウの ハンドラーを かたづける（el を もつ ものだけ）。
  // メニューを とじた あとに のこって、フィールドで 動けなくなる・スティックが 出ない のを ふせぐ
  prune(now = performance.now()) {
    let changed = false;
    for (let i = this.stack.length - 1; i >= 0; i--) {
      const h = this.stack[i];
      if (!h.el) continue;
      if (h.el.isConnected) { h.goneAt = 0; continue; }
      if (!h.goneAt) { h.goneAt = now; continue; }
      if (now - h.goneAt > 400) {
        this.stack.splice(i, 1);
        h.onGone?.();
        changed = true;
      }
    }
    if (changed) this.onStack?.();
  }

  // いちばん うえの ウインドウが 十字キーで うごかせる もの（リスト など）か
  get padWanted() {
    return !!this.stack[this.stack.length - 1]?.pad;
  }

  // パッドを 出すか（せっていで しまえる）
  get padOn() {
    try {
      return localStorage.getItem('kizuna_pad') !== 'off';
    } catch {
      return true;
    }
  }

  set padOn(on) {
    try {
      localStorage.setItem('kizuna_pad', on ? 'on' : 'off');
    } catch { /* */ }
    this.onStack?.();
  }
  get busy() { return this.stack.length > 0; }

  // hot: どの まどが 出ていても 先に うけとる（第35回: 戦いの SELECT・M。battle-pad.js）。true を かえすと そこで おわり
  // hotDirs: まどの ない 画面（レースの えらぶ 画面 など）でも、コントローラーの 十字キー・左スティックを hot へ とどけるか（関数。まどと 同じ くりかえし）
  // 第106回: via … どこから 来たか（'pad' コントローラー・'key' キーボード・'touch' 画面の ボタン）。
  //   まどは this.via を 見て、コントローラーの 時だけ 新しい 操作に する（ListMenu の nav。docs/plan-r106-pad.md）
  emit(action, repeat = false, via = this.padTick ? 'pad' : 'key') {
    this.via = via;
    if (!repeat && this.hot?.(action)) return;
    if (repeat && this.padTick && this.hotDirs?.() && this.hot?.(action)) return;
    const top = this.stack[this.stack.length - 1];
    if (top) {
      top.onNav?.(action, repeat);
      return;
    }
    if (!repeat) this.fieldHandler?.(action);
  }

  // はしる？（Shift を おしている・はしるボタンが ON・ゲームパッドの X/R）
  get run() {
    return this.shift || this.runToggle || this.pad.run;
  }

  setRunToggle(on) {
    this.runToggle = !!on;
    document.getElementById('btn-run')?.classList.toggle('on', this.runToggle);
    try { localStorage.setItem('kizuna_run', this.runToggle ? '1' : ''); } catch { /* */ }
  }

  get dir() {
    let x = 0, y = 0;
    if (this.held.has('left')) x -= 1;
    if (this.held.has('right')) x += 1;
    if (this.held.has('up')) y -= 1;
    if (this.held.has('down')) y += 1;
    if (this.stick.active) {
      x += this.stick.x;
      y += this.stick.y;
    }
    x += this.pad.dir.x;
    y += this.pad.dir.y;
    const m = Math.hypot(x, y);
    if (m < 0.2) return { x: 0, y: 0 };
    if (m > 1) return { x: x / m, y: y / m };
    return { x, y };
  }

  bindKeys() {
    addEventListener('keydown', (e) => {
      if (e.key === 'Shift') this.shift = true;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') { document.activeElement.blur(); this.emit('b'); }
        return;
      }
      const a = KEYMAP[e.code];
      if (!a) return;
      e.preventDefault();
      const dirKey = ['up', 'down', 'left', 'right'].includes(a);
      if (dirKey) this.held.add(a);
      if (e.repeat && !dirKey) return;
      this.emit(a, e.repeat);
    });
    addEventListener('keyup', (e) => {
      if (e.key === 'Shift') this.shift = false;
      const a = KEYMAP[e.code];
      if (a) this.held.delete(a);
    });
    addEventListener('blur', () => { this.held.clear(); this.shift = false; });
  }

  bindTouch() {
    const touchEl = document.getElementById('touch');
    const stickEl = document.getElementById('stick');
    const knob = document.getElementById('stick-knob');
    const btnA = document.getElementById('btn-a');
    const btnB = document.getElementById('btn-b');
    const btnRun = document.getElementById('btn-run');
    let stickId = null;
    let origin = null;
    const R = 50;
    const field = document.getElementById('field');
    const field3d = document.getElementById('field3d');
    // スティックは さわった ところに でてくる（がめんの ひだり がわ）。はなすと もとの ばしょに もどる
    // 第64回: たて持ちの ならび（右手用・左手用・片手。ui/hand.js）で かわる
    // 第67回: 自分で ならべた ときは スティックの ある 側（ui/layout.js）
    const inStickZone = (t) => {
      const side = stickSideOf(innerWidth, innerHeight);
      if (side) return side === 'left' ? t.clientX < innerWidth * 0.6 : t.clientX > innerWidth * 0.4;
      return stickZone(t.clientX, t.clientY, innerWidth, innerHeight, document.body.dataset.hand);
    };
    const placeStick = (x, y) => {
      const r = touchEl.getBoundingClientRect();
      stickEl.style.left = `${x - r.left - stickEl.offsetWidth / 2}px`;
      stickEl.style.top = `${y - r.top - stickEl.offsetHeight / 2}px`;
      stickEl.style.bottom = 'auto';
      floatStickLayout(stickEl);
    };
    // もとの 場所へ（第67回: 自分で ならべた ときは その 場所。ui/layout.js）
    const homeStick = () => homeStickLayout(stickEl);
    const startStick = (t) => {
      stickId = t.identifier;
      origin = { x: t.clientX, y: t.clientY };
      placeStick(origin.x, origin.y);
      stickEl.classList.add('on', 'float');
      moveStick(t);
    };
    const moveStick = (t) => {
      let dx = t.clientX - origin.x, dy = t.clientY - origin.y;
      let m = Math.hypot(dx, dy);
      // ゆびが とおくへ いったら スティックも ついていく（むきを かえやすい）
      if (m > R * 1.6) {
        const k = (m - R * 1.6) / m;
        origin = { x: origin.x + dx * k, y: origin.y + dy * k };
        placeStick(origin.x, origin.y);
        dx = t.clientX - origin.x;
        dy = t.clientY - origin.y;
        m = Math.hypot(dx, dy);
      }
      if (m > R) {
        dx = dx / m * R;
        dy = dy / m * R;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.stick = { x: dx / R, y: dy / R, active: true };
      // メニューでは スティックを たおすと カーソルが うごく
      if (this.busy) {
        const now = performance.now();
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        if (m > R * 0.6 && (this.stickNav !== dir || now - this.stickNavAt > 260)) {
          this.emit(dir, this.stickNav === dir, 'touch');
          this.stickNav = dir;
          this.stickNavAt = now;
        } else if (m < R * 0.3) this.stickNav = null;
      }
    };
    const endStick = () => {
      stickId = null;
      knob.style.transform = '';
      this.stick = { x: 0, y: 0, active: false };
      this.stickNav = null;
      stickEl.classList.remove('on', 'float');
      homeStick();
    };
    this.endStick = endStick;
    const onFieldTouch = (e) => {
      for (const t of e.changedTouches) {
        if (stickId === null && inStickZone(t)) startStick(t);
      }
      e.preventDefault();
    };
    field.addEventListener('touchstart', onFieldTouch, { passive: false });
    field3d?.addEventListener('touchstart', onFieldTouch, { passive: false });
    stickEl.addEventListener('touchstart', (e) => {
      for (const t of e.changedTouches) if (stickId === null) startStick(t);
      e.preventDefault();
    }, { passive: false });
    addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) if (t.identifier === stickId) moveStick(t);
    }, { passive: true });
    const end = (e) => {
      for (const t of e.changedTouches) if (t.identifier === stickId) endStick();
    };
    addEventListener('touchend', end);
    addEventListener('touchcancel', end);
    const bindBtn = (el, action) => {
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        el.classList.add('on');
        this.emit(action, false, 'touch');
      }, { passive: false });
      el.addEventListener('touchend', () => el.classList.remove('on'));
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.emit(action, false, 'touch');
      });
    };
    bindBtn(btnA, 'a');
    bindBtn(btnB, 'b');
    // はしる（おすたびに ON / OFF）
    if (btnRun) {
      const toggle = (e) => {
        e.preventDefault();
        this.setRunToggle(!this.runToggle);
      };
      btnRun.addEventListener('touchstart', toggle, { passive: false });
      btnRun.addEventListener('mousedown', toggle);
      try { if (localStorage.getItem('kizuna_run')) this.setRunToggle(true); } catch { /* */ }
    }
  }

  // ウインドウ用の パッド（十字キー・A・B）。おしっぱなしで くりかえし うごく
  bindPad() {
    const pad = document.createElement('div');
    pad.id = 'pad';
    pad.hidden = true;
    const key = (k, label, cls, aria) => {
      const b = document.createElement('button');
      b.className = cls;
      b.dataset.k = k;
      b.textContent = label;
      b.setAttribute('aria-label', aria);
      return b;
    };
    const cross = document.createElement('div');
    cross.id = 'pad-cross';
    cross.append(key('up', '▲', 'pk up', '上'), key('left', '◀', 'pk left', '左'), key('right', '▶', 'pk right', '右'), key('down', '▼', 'pk down', '下'));
    const ab = document.createElement('div');
    ab.id = 'pad-ab';
    ab.append(key('b', 'B', 'tbtn pb', 'もどる'), key('a', 'A', 'tbtn pa', '決定'));
    pad.append(cross, ab);
    document.getElementById('app')?.append(pad);
    this.padEl = pad;
    let rep = null;
    const stop = () => {
      clearTimeout(rep?.t);
      rep?.el.classList.remove('on');
      rep = null;
    };
    const press = (el) => {
      stop();
      const k = el.dataset.k;
      el.classList.add('on');
      this.emit(k, false, 'touch');
      rep = { el, t: 0 };
      if (['up', 'down', 'left', 'right'].includes(k)) {
        const again = (ms) => {
          rep.t = setTimeout(() => {
            if (!rep || rep.el !== el) return;
            this.emit(k, true, 'touch');
            again(110);
          }, ms);
        };
        again(330);
      }
    };
    for (const el of pad.querySelectorAll('button')) {
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        press(el);
      }, { passive: false });
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
        press(el);
      });
    }
    for (const ev of ['touchend', 'touchcancel', 'mouseup', 'mouseleave']) pad.addEventListener(ev, stop);
    addEventListener('blur', stop);
    this.stopPad = stop;
  }

  // まいフレーム よぶ（ゲームパッド）
  // 第106回: この 間に 出す 物は コントローラー（emit の via が 'pad'）。まどは コントローラーの 時だけ 新しい 操作に する
  update() {
    this.padTick = true;
    try {
      Input.prototype.padUpdate.call(this);
    } finally {
      this.padTick = false;
    }
  }

  padUpdate() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = [...pads].find((p) => p && p.connected);
    // 第79回: コントローラーが つながって いるか（メニューの ヒントを コントローラー向けに する）
    this.pad.on = !!gp;
    if (!gp) {
      this.pad.dir = { x: 0, y: 0 };
      return;
    }
    const b = (i) => !!gp.buttons[i]?.pressed;
    let x = Math.abs(gp.axes[0]) > 0.25 ? gp.axes[0] : 0;
    let y = Math.abs(gp.axes[1]) > 0.25 ? gp.axes[1] : 0;
    if (b(14)) x = -1;
    if (b(15)) x = 1;
    if (b(12)) y = -1;
    if (b(13)) y = 1;
    this.pad.dir = { x, y };
    this.pad.run = b(2) || b(5) || b(7);
    const now = performance.now();
    const edge = (name, pressed) => {
      const was = this.pad.prev[name];
      this.pad.prev[name] = pressed;
      return pressed && !was;
    };
    // まど（メニュー・お店・戦いの コマンド など）が 出て いるか。テストの にせ物は busy を もたない ことが あるので stack で 見る
    const menuUp = this.stack.length > 0;
    if (edge('a', b(0))) this.emit('a');
    if (edge('b', b(1))) this.emit('b');
    // Y（3）: 長おしの かわり（戦いの 技の お気に入り。ListMenu の yKey）。ほかでは 今までどおり B
    // 第79回: ブラウザの ボタンの 番号は「場所」で きまる（0 下・1 右・2 左・3 上）。
    //   Xbox などは 上（3）が Y・左（2）が X だが、Switch の プロコンなどは 左（2）が Y・上（3）が X。
    //   前は 上（3）だけを Y に して いた ので、左に Y の ある コントローラーでは「Y」を おしても 何も おきなかった
    //   （覚えた技の 見方・道具の ならべかえ・戦いの お気に入り）。yKey の ある まどでは 左（2）・上（3）の どちらも Y に する。
    //   左（2）は ほかでは 走る（メニューや 戦いの 間は 何も しない）ので ぶつからない
    //   （ボタンごとに おした 時を みる。Y で まどが かわった あと、おした ままでも B に ならない）
    const yKey = !!this.stack[this.stack.length - 1]?.yKey;
    const start = edge('menu', b(9));
    const top = edge('top', b(3));
    const left = edge('left', b(2));
    if (yKey && (top || left)) this.emit('y');
    // 第100回 U1: 戦いの 中では START を 先に hot へ（まどが ない 時・コマンドの まどの 時は 戦いのメニュー。battle-pad.js）。
    //   うけとらなかった 時と ほかの 場面（フィールドの メニュー など）は 今までどおり B
    if ((start && !this.hot?.('start')) || (!yKey && top && !start)) this.emit('b');
    if (edge('map', b(8))) this.emit('map');
    // 第35回: L（4）… 大鳥・竜を 呼ぶ／空の 上では 別の地方へ（えらぶ まど）。降りるのは A（sky.js の padButton）
    // 第69回: 戦いの 技えらび（L・R を つかう まど。ListMenu の onLR）の 間は L・R で 種類（タブ）を かえる
    // 第106回: まどが 出て いる 間は いつも L・R（タブ。まどの ない 物は 何も しない）。フィールド（まどが ない）では
    //   今までどおり L は 大鳥・竜、R（5）は 走る（下の pad.run。メニューの 間は 歩かないので ぶつからない）
    if (edge('ride', b(4))) this.emit(menuUp ? 'l' : 'ride');
    if (edge('r', b(5)) && menuUp) this.emit('r');
    // 第106回: L2（6）・R2（7）… くわしい まどを 横に（まどが 出て いる 間だけ。フィールドでは R2 は 走る）
    const l2 = edge('l2', b(6));
    const r2 = edge('r2', b(7));
    if (menuUp && l2) this.emit('l2');
    if (menuUp && r2) this.emit('r2');
    // 第50回 N3: 大事な物の すぐ使う ボタン（ZL・L3・R3 から えらぶ。メニューの「設定」）
    //   第106回: まどが 出て いる 間の ZL（6）は L2（上）。すぐ使う ボタンは フィールドの 物なので、まどの 間は 出さない
    if (edge('quick', this.quickPad >= 0 && b(this.quickPad)) && !(menuUp && (this.quickPad === 6 || this.quickPad === 7))) this.emit('quick');
    // 第106回: 右スティックの 上下（axes 3）… プレビューを スクロール（まどが 出て いる 間だけ）。
    //   たおした 時に 1回・たおした ままなら すこしずつ くりかえす。R3（11）を おしこむ のとは べつ（すぐ使う ボタン）。
    //   ブラウザの きまった ならび（mapping: 'standard'）で ない コントローラーは、はじめから たおれて いる 軸（トリガー など）を つかわない
    const rs = this.pad.rs || (this.pad.rs = { dir: null, at: 0, bad: null });
    if (rs.bad === null && gp.axes.length > 3) rs.bad = gp.mapping !== 'standard' && Math.abs(gp.axes[3] || 0) > 0.5;
    const ry = !rs.bad && gp.axes.length > 3 ? gp.axes[3] || 0 : 0;
    const rdir = menuUp && Math.abs(ry) > 0.5 ? (ry > 0 ? 'pdown' : 'pup') : null;
    if (rdir) {
      if (rs.dir !== rdir) {
        rs.dir = rdir;
        rs.at = now + 220;
        this.emit(rdir);
      } else if (now > rs.at) {
        rs.at = now + 45;
        this.emit(rdir, true);
      }
    } else rs.dir = null;
    if (this.busy || this.hotDirs?.()) {
      const dir = Math.abs(x) > Math.abs(y) ? (x > 0.5 ? 'right' : x < -0.5 ? 'left' : null) : (y > 0.5 ? 'down' : y < -0.5 ? 'up' : null);
      if (dir) {
        const r = this.pad.repeat;
        if (r.dir !== dir) {
          r.dir = dir;
          r.at = now + 320;
          this.emit(dir);
        } else if (now > r.at) {
          r.at = now + 110;
          this.emit(dir, true);
        }
      } else this.pad.repeat.dir = null;
    }
  }
}
