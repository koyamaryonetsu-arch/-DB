// 家族ダンジョンの 2つ目「横から見る 冒険」の 画面（表 shared/data/famact.js・計算 shared/famact-phys.js・サーバー shared/world/famact.js）
//   ・自分の 動き・攻撃・当たったかは、この 画面で すぐ 決めて すぐ 出す（通信を 待たない）
//   ・敵と ボスは、サーバーの 札（いつ・どこから・どう 動く）と 時計だけで、どの 画面でも 同じ 時に 同じ 所に いる
//   ・家族は、とどいた 点の 間を なめらかに つなぐ（少しだけ 前の ようす）
//   ・送るのは 1秒 14回まで。1回に まとめる
import { foeLook, bossArt, bossMouth } from '../shared/data/famact-dark.js'; // ★2・★3の 見た目
import { levelOf, kindsOf, ARMS, FOES, BOSS, HEARTS, COMBO5, comboNext, RED, CROWD, DOWN, WAIT_MS, SEND_MS, SIDE_H, sideBoss, SPRING_V, ROCK, GOAL, CRUM, themeBase } from '../shared/data/famact.js';
import { GAUGE, GUARD, PARRY, RUSH, SWEEP, SHOT, BEAM, STORM, DROP, COMBO, STOP, CHEER, moveOf, powerOf } from '../shared/data/famact-skills.js';
import { jobSign, HUES } from '../shared/data/job-signs.js';
import { tierFx } from '../shared/data/job-tier.js';
import { newBody, stepBody, foePos, foeBox, bodyBox, armBox, hit, bossAt, liftY, vineP, solidAt, cellAt, blocked, bombsOf, bombHurt, moverAt, crumAt, rockAt, floorAt } from '../shared/famact-phys.js';
import { F as MF, IDLE } from './render/mon-fine.js';
import { paintLayers, paintChunk, paintDeep, paintSky, paintPit, darkness, CW, THEMES } from './render/famact-bg.js';
import { save, SideArt, Sparks, putHero, putMon, stub, shadow, shotDraw, heart, flagDraw, liftDraw, vineDraw, doorDraw, signDraw, orbDraw, words, bossMarks, edgeSign, bossShots, star } from './render/famact-art.js';
import { FD_LOBBY, fdOf, clearedOf, starsOf } from '../shared/data/family-dungeon.js';
import { swingOf, swingU, swingBody, gripAt, drawSwing, drawShot, drawBack, hitFx, BACK_MS } from './render/famact-swing.js';
import { worn } from '../shared/worn.js';
import { moverDraw, crumDraw, springDraw, rockDraw, fireDraw, bombMark, bombDraw, dizzy, guardArc, poleDraw, youMark, PCOL } from './render/famact-props.js';
import { skillTint, skillName, skillBack, skillFront, shieldDraw, shotAt, dropAt } from './render/famact-skill.js';
import { wallOn, cheerOn } from './render/famact-skill2.js';
import { NEB, WIND, SKY, GAR } from '../shared/data/famact-high.js';
import { gustAt, windOf, boltsAt, boltBox, biteAt0, softAt, skyAt, skyOn, bossSky, ballsAt, ballBox } from '../shared/famact-high.js';
import { seaBack, seaFront, rain, sockDraw, gustDraw, braceSign, boltMark, boltDraw, chestDraw, nebWarm, NEB_TALL, nebBack, nebFoam, nebFront, nebCues } from './render/famact-storm.js'; // ★4から
import { ballDraw, ballEdge, skySign, diveDraw, flyLines, garWarm, garDraw, garCues, spearBack } from './render/famact-sky.js'; // ★5
import { OVER_CSS, SideOver } from './famact-over.js';
import { SideButtons, BTN_CSS, clearY, nameAlpha } from './famact-buttons.js';
import { BOND_CSS, bondIn, bondTick, bondU, bondBack, bondFront, bondBar, bondCall } from './famact-bond.js';

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const roofAt = (L, x, y) => solidAt(L, x - 0.3, y - 1.45) || solidAt(L, x + 0.3, y - 1.45); // 頭が 天井に つかえる
const grown = (o, q) => (q.z > 1 ? { x0: q.x + (o.x0 - q.x) * q.z, x1: q.x + (o.x1 - q.x) * q.z, y0: q.y + (o.y0 - q.y) * q.z, y1: q.y + (o.y1 - q.y) * q.z } : o); // 段の 高い 職業の 技は 一回り 大きい（絵 famact-skill.js の sized と 同じ）
const FAR = 16, SAFE_MS = 1300, FLOAT_MS = 850, LAST_SLOW = 1050; // LAST_SLOW … 最後の 1人が たおれた 所を ゆっくり 見せる 時間
const CSS = `
#famact{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#famact canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#famact button{position:absolute;pointer-events:auto;font:inherit;color:#fff;border:2px solid rgba(255,255,255,.8);background:rgba(20,16,44,.72);border-radius:12px;touch-action:none}
#famact .out{top:calc(8px + var(--safe-t,0px));right:calc(8px + var(--safe-r,0px));padding:4px 10px;font-size:14px}
#famact .join{top:22%;left:50%;transform:translateX(-50%);padding:10px 18px;font-size:18px;background:rgba(255,140,40,.92);animation:famact-j .7s ease-in-out infinite alternate}
@keyframes famact-j{to{transform:translateX(-50%) scale(1.07)}}
#famact .ask{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:rgba(16,14,44,.94);border:3px solid #fff;border-radius:14px;padding:16px;text-align:center;pointer-events:auto;font-size:17px;width:min(300px,84%)}
#famact .ask button{position:static;margin:12px 6px 0;padding:9px 16px;font-size:16px}#famact .ask .pad-focus,#famact .gover button.sel{outline:3px solid #fff!important;outline-offset:-1px!important;box-shadow:0 0 0 5px #ff9d2e,0 0 18px 4px rgba(255,190,80,.9)!important}
#famact [hidden]{display:none}
body.famact-on #hud,body.famact-on #labels,body.famact-on #btn-run{display:none!important}
${BTN_CSS}${OVER_CSS}${BOND_CSS}`;

export class SideGame {
  constructor(game) { this.game = game; this.st = null; this.el = null; this.q = 0; }
  get here() { return String(this.game.field?.mapId || '').startsWith('famdun_side'); }

  // 毎コマ（game.js の frame から）。true … この 画面を 出して いる（フィールドは 動かさない）
  frame(dt) {
    if (!this.here) { if (this.el) this.close(); this.ahead(); return false; }
    if (!this.el) this.open();
    const now = performance.now();
    if (!this.st) { if (now - (this.askAt || 0) > 900) { this.askAt = now; this.game.net.send({ t: 'fa', e: [['s']] }); } this.blank(); return true; }
    this.tick(Math.min(100, dt), now);
    this.pace(now); // 大きさを 変えると 絵が 消えるので、かく 前に
    this.draw(Math.min(100, dt), now);
    this.game.field.heroes.tick();
    return true;
  }

  // ───── 先に 描く ─────
  // 広間に いる 間に、敵と 主の 1枚目を うらで 描いて おく（自分の いちばん 上の ★から）。入った 時に もう ある ＝ 影だけの 敵に 当たらない
  ahead() {
    const now = performance.now(), H = this.game.field?.heroes;
    if (this.game.field?.mapId !== FD_LOBBY) { if (this.pre) { this.pre.close(); this.pre = null; } return; }
    if (!H || H.workerState === 'dead' || now < (this.preAt || 0)) return; // うらが 使えない 機械では しない（画面が 止まる）
    this.preAt = now + 300; // 1回に ★1つ分（広間の コマを 止めない）
    H.wake();
    const p = document.getElementById('hud')?.parentNode, k = this.fit(p?.clientWidth || innerWidth, p?.clientHeight || innerHeight).k;
    if (!this.pre || Math.abs(k - this.pre.k) > this.pre.k * 0.2) {
      this.pre ||= new SideArt(H); this.pre.size(k);
      const d = fdOf('side'), n = starsOf(d), top = Math.min(n, (this.game.me ? clearedOf(this.game.me, d) : 0) + 1);
      this.pre.todo = Array.from({ length: n }, (_, i) => i + 1).sort((a, b) => Math.abs(a - top) - Math.abs(b - top));
    }
    const star = this.pre.todo.shift();
    if (star) { this.foes1(this.pre, kindsOf(star), star, false); this.boss1(this.pre, star, false); }
  }
  // 敵の 1枚目（first … はじめの 2つを 先の 列へ）・主の 1枚目
  foes1(art, kinds, star, first) { [...new Set(kinds)].forEach((kind, i) => { const K = foeLook(kind, star); art.mon(K.art, 0, K.tall, first && i < 2, K.tint); }); }
  boss1(art, star, first) { if (star === 4) art.mon('side_kairyu', 0, NEB_TALL, first); else if (star === 5) art.mon('side_shou', 0, GAR.tall, first); else art.mon(bossArt(star), 0, BOSS.tall, first); }

  // ───── 開く・閉じる ─────
  open() {
    const el = this.el = document.createElement('div');
    el.id = 'famact';
    el.innerHTML = `<style>${CSS}</style><canvas></canvas><button class="join" hidden>みんなの所へ！</button><button class="out">やめる</button><div class="ask" hidden>外へ出る？<br><small>（家族は、続きを遊べる）</small><br><button class="no">まだ遊ぶ</button><button class="yes">外へ出る</button></div>`;
    document.getElementById('hud').before(el);
    document.body.classList.add('famact-on');
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d', { alpha: false });
    const on = (q, fn) => { const b = el.querySelector(q); for (const ev of ['touchstart', 'mousedown']) b.addEventListener(ev, (e) => { e.preventDefault(); fn(); }, { passive: false }); };
    this.btnJoin = el.querySelector('.join'); this.ask = el.querySelector('.ask');
    on('.join', () => this.toLead()); on('.out', () => { this.askOut(); }); on('.no', () => this.askEnd(0)); on('.yes', () => this.askEnd(1)); this.askB = [el.querySelector('.no'), el.querySelector('.yes')];
    this.btns = new SideButtons(el, (k) => { if (k === 's') this.sklQ = true; else if (k === 'k') this.bndQ = true; });
    this.over = new SideOver(el, (k) => { if (k === 'q') this.ev(['q']); else this.ev(['R']); this.send(true); });
    this.keys = new Set(); this.jumpQ = this.atkQ = this.sklQ = this.bndQ = false;
    this.onDown = (e) => { if (e.code === 'KeyV' && !e.repeat) this.sklQ = true; if (e.code === 'KeyB' && !e.repeat) this.bndQ = true; this.keys.add(e.code); }; this.onUp = (e) => { this.keys.delete(e.code); }; this.onBlur = () => { this.keys.clear(); this.btns.off(); }; this.onSize = () => this.resize();
    addEventListener('keydown', this.onDown); addEventListener('keyup', this.onUp); addEventListener('blur', this.onBlur); addEventListener('resize', this.onSize);
    this.oldHot = this.game.input.hot;
    this.game.input.hot = (a) => this.key(a); this.game.input.hotDirs = () => !this.ask.hidden || !!this.over?.on; // まどの 間だけ、十字キー・スティックも key へ
    words.font = getComputedStyle(document.body).fontFamily;
    this.game.field.heroes.wake();
    this.art = this.pre || new SideArt(this.game.field.heroes); this.pre = null;
    this.resize();
    this.askAt = performance.now();
  }
  askOut() { // 「外へ出る？」: 1人の 時は「家族は…」を 出さない
    this.ask.querySelector('small').hidden = [...(this.st?.ps.values() || [])].filter((o) => !o.away).length < 2;
    this.ask.hidden = !this.ask.hidden; this.askI = 0; this.askMark(); this.lean();
  }
  // まどが 出た 時に もう たおして いた スティックは、はなす まで 数えない（右へ 走りながら 開いて、「外へ出る」が 選ばれない ように）
  lean() { const p = this.game.input.pad, x = p?.dir?.x || 0, y = p?.dir?.y || 0, d = Math.abs(x) > Math.abs(y) ? (x > 0.5 ? 'right' : x < -0.5 ? 'left' : null) : y > 0.5 ? 'down' : y < -0.5 ? 'up' : null; if (p?.repeat && d) { p.repeat.dir = d; p.repeat.at = Infinity; } }
  askMark() { const see = !this.game.input.touch || this.game.input.padTick; this.askB.forEach((b, i) => b.classList.toggle('pad-focus', see && i === this.askI)); }
  askEnd(i) { this.ask.hidden = true; if (this.st) this.st.held = true; if (i) { this.ev(['q']); this.send(true); } } // held … 決めた 時の ボタンで、そのまま 攻撃しない
  askKey(a) { // 左右・上下で 選ぶ・Aで 決める・B と START で 閉じる
    if (a === 'left' || a === 'up' || a === 'right' || a === 'down') { this.askI = a === 'left' || a === 'up' ? 0 : 1; this.askMark(); this.snd('tick'); } else if (a === 'a') this.askEnd(this.askI); else if (a === 'b' || a === 'menu' || a === 'start') this.askEnd(0);
  }
  close() {
    removeEventListener('keydown', this.onDown); removeEventListener('keyup', this.onUp); removeEventListener('blur', this.onBlur); removeEventListener('resize', this.onSize);
    this.game.input.hot = this.oldHot || null; this.game.input.hotDirs = null;
    this.btns.close(); this.over.close(); this.el.remove(); this.art.close(); this.el = this.st = this.art = null; this.layers = null; this.chunks = null;
    document.body.classList.remove('famact-on');
    this.game.bgmTimer = 0; this.game.field.resize?.();
  }
  resize() { save.q = this.q; this.size(); this.art.size(this.k); this.layers = {}; this.chunks = new Map(); }
  size() {
    const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight;
    Object.assign(this, { W: w, H: h }, this.fit(w, h));
    this.cv.width = Math.round(w * this.r); this.cv.height = Math.round(h * this.r);
  }
  fit(w, h) {
    const r = Math.max(0.75, Math.min([2, 2, 1.5, 1.1][this.q], globalThis.devicePixelRatio || 1, Math.sqrt(2.2e6 / (w * h))));
    const u = Math.min(w / 11.4, h / 9.6); // 1マス（CSS の 画素）。たて持ちは 11マス半・よこ持ちは 高さ 9マス半が 見える
    return { r, u, k: u * r };
  }
  // 古い 機械: コマが おそい 時だけ、飾りの 粒と 影 → 絵の 細かさ → 遠くの 景色 の じゅんに へらす（3段）。へらしても 速く ならない 時は もどす（省エネで 30コマの 機械など）
  pace(now) {
    const P = this.pc ||= { t: 0, n: 0, from: 0, wait: now + 3000 };
    const gap = now - P.t; P.t = now;
    if (now < P.wait || gap > 250 || this.st?.wipe) { P.n = 0; return; } // はじめ・場面の 切りかわり・画面を はなれた 時は 数えない
    if (!P.n++) { P.from = now; return; }
    if (now - P.from < 1800) return;
    const ms = (now - P.from) / (P.n - 1); P.n = 0;
    if (P.try) { if (ms > P.try * 0.93) { P.bad = (P.bad || 0) + 1; if (P.bad > 1 || this.q > 2) { this.lighten(P.base); P.stop = true; } } else P.bad = 0; P.try = 0; }
    P.slow = ms > 19.6 ? (P.slow || 0) + 1 : 0; // つづけて 2回 おそい 時だけ（一しゅんの ひっかかりでは かえない）
    if (P.slow > 1 && !P.stop && this.q < 3) { if (!P.bad) P.base = this.q; P.try = ms; this.lighten(this.q + 1); P.wait = now + 700; }
  }
  lighten(q) { const k = this.k; this.q = save.q = q; this.size(); if (k !== this.k) { this.layers = {}; this.chunks = new Map(); } }
  blank() { this.x.fillStyle = '#1a1740'; this.x.fillRect(0, 0, this.cv.width, this.cv.height); }

  // ───── そうさ（左右・攻撃 A/Z・ジャンプ B/X・防御 C・技 V・絆技 B。コントローラーは A・B・X・Y・L）─────
  key(a) {
    if (this.game.input.stack.length) return false; // まどが 出て いる
    if (!this.ask.hidden) { this.askKey(a); return true; } // 「外へ出る？」
    if (this.over?.on) { this.over.key(a); return true; } // 「ゲームオーバー」の まど
    if (a === 'b' && this.game.input.padTick && this.pad(3) && !this.pad(1)) this.sklQ = true; else if (a === 'a') this.atkQ = true; else if (a === 'b' || a === 'up') { this.jumpQ = true; this.tapAt = performance.now(); } else if (a === 'ride') this.bndQ = true; else if (a === 'menu' || a === 'start') this.askOut();
    return true;
  }
  pad(i) { const g = navigator.getGamepads ? [...navigator.getGamepads()].find((p) => p?.connected) : null; return !!g?.buttons[i]?.pressed; }
  btn(id) { return !!document.getElementById(id)?.classList.contains('on'); }
  read(now) {
    const d = this.game.input.dir.x, k = this.keys;
    const i = { dx: Math.abs(d) > 0.28 ? Math.sign(d) : 0, jump: this.jumpQ, held: k.has('KeyX') || k.has('Escape') || k.has('Backspace') || k.has('ArrowUp') || k.has('KeyW') || this.btn('btn-b') || this.pad(1) || now - (this.tapAt || 0) < 70, atk: this.atkQ || k.has('KeyZ') || k.has('Enter') || k.has('Space') || this.btn('btn-a') || this.pad(0), guard: k.has('KeyC') || !!this.btns.on.g || this.pad(2) || this.pad(5), skill: this.sklQ, bond: this.bndQ };
    this.jumpQ = this.atkQ = this.sklQ = this.bndQ = false;
    if (!this.ask.hidden) return { dx: 0, jump: false, held: false, atk: false, guard: false, skill: false, bond: false }; // まどの 間は 動かない（家族の 遊びは 止まらない）
    return i;
  }

  // ───── 通信 ─────
  srv() { return performance.now() + (this.st?.off || 0); }
  see() { return this.srv() - (this.st?.lagT || 0); } // 絵の 時こく（最後の 1人が たおれた 時だけ、少し おくれる ＝ ゆっくり 見える）
  ev(e) { this.st?.evs.push(e); }
  send(now0 = false) {
    const s = this.st, now = performance.now();
    if (!s || (!now0 && now - s.sentAt < SEND_MS)) return;
    const b = s.b, idle = !s.evs.length && s.sentX === b.x && s.sentY === b.y && s.sentF === b.face;
    if (idle && now - s.sentAt < 420) return;
    s.sentAt = now; s.sentX = b.x; s.sentY = b.y; s.sentF = b.face;
    const f = (v) => Math.round(v * 100) / 100, m = { t: 'fa', r: `${s.run}.${s.tries}`, n: Math.round(this.srv()), p: [f(b.x), f(b.y), f(b.vx), f(b.vy), b.face, s.act, s.push || b.on || 0] };
    if (s.evs.length) { m.e = s.evs; s.evs = []; }
    if (now > s.pingAt) { s.pingAt = now + (s.pings++ < 6 ? 220 : 3000); m.k = 'ping'; m.c = Math.round(now); }
    this.game.net.send(m);
  }
  onMsg(m) {
    if (!this.here) { if (m.k === 'in') this.late = m; return; }
    if (!this.el) this.open();
    const now = performance.now();
    if (m.k === 'in') { this.begin(m, now); return; }
    const s = this.st;
    if (!s) return;
    if (m.k === 'pong') {
      const rtt = now - m.c;
      s.rtts.push([rtt, m.n + rtt / 2 - now]); if (s.rtts.length > 10) s.rtts.shift();
      const best = s.rtts.slice().sort((a, b) => a[0] - b[0])[0];
      s.want = best[1]; s.rtt = best[0]; if (s.rtts.length < 3) s.off = s.want;
      return;
    }
    if (m.k === 'who') { this.roster(m.who); return; }
    if (m.k !== 's') return;
    for (const r of m.p) this.row(r, m.n);
    for (const o of s.ps.values()) if (o !== s.my && !m.p.some((r) => r[0] === o.i)) { if (!o.away) { o.away = now; } } else o.away = 0;
    for (const r of m.f || []) this.foe(r, now);
    for (const [id, t, y, v] of m.l || []) s.lifts.set(id, { ...s.lifts.get(id), t, y, v });
    for (const [id, t, p, v] of m.v || []) s.vines.set(id, { t, p, v });
    for (const [id, t, x, v] of m.r || []) s.rocks.set(id, { ...s.rocks.get(id), t, x, v });
    if (m.z !== undefined) bondIn(this, m.z, now);
    if (m.b) this.bossIn(m.b, now);
    for (const e of m.e || []) this.event(e, now);
  }
  begin(m, now) {
    const L = levelOf(m.star, m.seed), old = this.st, b = newBody(m.at[0], m.at[1]);
    if (old && old.L !== L) this.chunks = new Map(); // ちがう ★の 道の 絵が のこらない ように
    const s = this.st = {
      L, star: m.star, me: m.me, off: old?.off ?? m.n - now, want: old?.want ?? m.n - now, rtts: old?.rtts || [], pings: 0, pingAt: 0, rtt: 0, sentAt: 0, evs: [['V', 4]], bond: { v: m.z?.[0] || 0, on: m.z?.[1] || null }, b, act: 0, safe: { x: b.x, y: b.y }, hp: HEARTS, max: HEARTS, inv: now + 1500, down: 0, hold: 0, cb: null, held: false, 
      ps: new Map(), foes: new Map(), lifts: new Map(), vines: new Map(), rocks: new Map(), crums: new Map(m.c || []), springs: new Map(), goal: m.goal ? { ...m.goal, got: new Set(m.goal.got), order: [...m.goal.got] } : null, float: null, cling: null, push: null, items: new Set(m.items), chest: new Set(m.chest), bolts: new Map(), wind: null, blown: 0, flag: m.flag, boss: null, ph: m.ph, gate: m.gate, shots: [], fx: new Sparks(), no: Math.floor(Date.now() / 100) % 1e9, atk: null, cd: 0, stop: 0, shake: 0, red: 0, wipe: null, cam: null, banner: null, start: now, farAt: 0, my: null, sks: [], run: m.run, tries: m.tries, gp: old && old.run === m.run && old.tries === m.tries ? old.gp : 0, gd: 0, gdOff: -1e9, sh: 1, broke: 0, cheer: m.cheer || 0, cup: m.cup || 0, wall: m.wall || 0, buffC: null, lastAt: 0, lagT: 0, over: null, hurtT: 0, land: 0, dist: 0,
    };
    this.over?.hide(); if (old && old.tries !== m.tries) { this.chunks = this.chunks || new Map(); s.wipe = now; }
    this.foes1(this.art, [...L.foes].sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x)).map((f) => f.kind), m.star, true); // 近くの 敵は、人の 細かい コマより 先に
    this.roster(m.who);
    for (const r of m.p) this.row(r, m.n);
    if (m.over) { s.over = { ...m.over, at: now - 9e3 }; s.lastAt = now - 9e3; }
    for (const r of m.f) this.foe(r, now);
    for (const [id, t, y, v] of m.l) s.lifts.set(id, { t, y, v });
    for (const [id, t, p, v] of m.v) s.vines.set(id, { t, p, v });
    for (const [id, t, x, v] of m.r) s.rocks.set(id, { t, x, v });
    if (m.b) this.bossIn(m.b, now);
    s.stage = this.stageOf(b.x);
    for (const k of new Set(L.foes.map((f) => f.kind))) for (let i = 0; i < IDLE; i++) this.art.mon(foeLook(k, m.star).art, i, foeLook(k, m.star).tall, !i, foeLook(k, m.star).tint);
    if (m.star === 4) nebWarm(this.art); else if (m.star === 5) garWarm(this.art); else for (const f of [0, MF.wind, MF.hit, MF.hurt, MF.down, 1, 2, 3, 4, 5]) this.art.mon(bossArt(m.star), f, BOSS.tall, false);
    if (m.tries > 1 && old && old.tries !== m.tries) this.banner(`${m.tries}回目の挑戦！`, 2600, this.why && this.why !== s.my?.name ? `${this.why}が「もう一度」を選んだ` : L.stages[s.stage].name); else this.banner(L.stages[s.stage].name, 2600, m.ph === 'play' ? L.stages[s.stage].sub : '');
    this.why = null;
    this.music();
  }
  roster(list) {
    const s = this.st;
    for (const w of list) { const o = s.ps.get(w.i) || { i: w.i, buf: [], lag: 200, x: s.b.x, y: s.b.y, vx: 0, face: 1, act: 0, hp: HEARTS, max: HEARTS, down: 0, dist: 0, gx: s.b.x, gy: s.b.y }; Object.assign(o, { wp: undefined }, w, { key: null, rough: null, sg: null, A: ARMS[w.arm] }); s.ps.set(w.i, o); }
    s.my = s.ps.get(s.me);
    for (const o of [...list.map((w) => s.ps.get(w.i))].sort((a, b) => (b === s.my) - (a === s.my))) this.art.warmHero(o, o === s.my, this.swing(o)); // 自分の 分から 焼く
  }
  // 何を ふって いるか（render/famact-swing.js）。本当の 武器の 名前は サーバーの wp。前の 版の サーバーには ないので、その 時は 自分の だけ 分かる
  swing(o) { return swingOf(o, o.wp === undefined && o === this.st.my ? worn(this.game.me)?.equip?.weapon || null : o.wp); }
  // 1人の 行 [番, x, y, vx, vy, 向き, うごき, ハート, その 時こく - n, 乗って いる 物, たおれて 何ミリ秒]
  row(r, n) {
    const s = this.st, o = s.ps.get(r[0]), now = performance.now();
    if (!o) return;
    o.max = r[11] || HEARTS; if (o === s.my) { s.max = o.max; if (now > s.hold) { if (r[7] > 0 && s.down) this.up(null, r[7]); else if (!r[7] && !s.down) this.fall0(now); s.hp = r[7]; } o.hp = s.hp; return; }
    o.hp = r[7]; o.down = r[10] ? now - r[10] : 0; o.on = r[9];
    const t = n + r[8], last = o.buf[o.buf.length - 1];
    if (last && t <= last.t) return;
    o.buf.push({ t, x: r[1], y: r[2], vx: r[3], vy: r[4], f: r[5], a: r[6], on: r[9] }); o.now = r[6]; if (o.buf.length > 12) o.buf.shift();
    if (r[6] < 2 && !r[9] && r[7]) { o.gx = r[1]; o.gy = r[2]; }
    const lag = this.srv() - t; o.lag = lag > o.lag ? lag : o.lag * 0.985 + lag * 0.015;
  }
  foe(r, now) {
    const s = this.st, [id, kind, hp, seg, sh = 0] = r; let f = s.foes.get(id);
    if (!f) { f = { id, kind, hp, seg, sh, ox: 0, oy: 0, flash: 0, dead: 0, mine: 0 }; s.foes.set(id, f); return; }
    if (f.gone) { Object.assign(f, { gone: false, cracked: false, dead: 0, hp, seg, sh, ox: 0, oy: 0, flash: 0, mine: 0 }); return; } // 旗から もう一度: また 出て くる
    if (f.dead) return;
    const t = this.srv(), a = foePos(kind, f.seg, t), b = foePos(kind, seg, t);
    f.ox += a.x - b.x; f.oy += a.y - b.y; if (Math.abs(f.ox) > 4) f.ox = 0; if (Math.abs(f.oy) > 3) f.oy = 0; // ずれは 少しずつ なおす
    f.seg = seg; f.sh = Math.min(f.sh, sh); if (now - f.mine > 700) f.hp = hp;
  }
  bossIn(b, now) {
    const s = this.st;
    if (!s.boss) { s.boss = { ...b, pend: 0, flash: 0, seen: now }; if (s.ph !== 'win') s.ph = 'boss'; this.music(); return; }
    s.boss.hz = b.hz || null; s.boss.next = b.seg; s.boss.max = b.max; if (!s.boss.pend) s.boss.hp = b.hp;
  }
  event(e, now) {
    const s = this.st, o = s.ps.get(e['hkc'.includes(e[0]) ? 2 : 1]), mine = o && o === s.my;
    switch (e[0]) {
      case 'a': if (o && !mine) { o.sw = { t: now, n: (o.sw?.n || 0) + 1, f: e[4], k: e[5] || 1 }; if (o.A.fly) s.shots.push({ t: now, x: e[2] + e[4] * 0.6, y: e[3] - 0.85, d: e[4], A: o.A, own: false, o, k: e[5] || 1 }); } break;
      case 'h': {
        const d = e[3];
        if (e[1] === 'B') { const B = s.boss; if (!B) break; if (mine) B.pend = Math.max(0, B.pend - (e[5] || s.my.A.dmg)); B.hp = Math.max(0, e[4] - B.pend); if (!mine) { B.flash = now; const p = bossAt(B.seg, this.srv()); if (o?.sw) o.sw.hit ||= now; this.hitAt(o, o?.sw?.k, p.x - d * 0.9, p.y - 1 - Math.random() * 2, d, 0.8); this.snd('hit', 0.5); } break; }
        const f = s.foes.get(e[1]); if (!f || mine) break;
        f.hp = Math.min(f.hp, e[4]); f.flash = now; const p = foePos(f.kind, f.seg, this.srv()); if (o?.sw) o.sw.hit ||= now; this.hitAt(o, o?.sw?.k, p.x, p.y - 0.6, d, 0.7); this.snd('hit', 0.5); break;
      }
      case 'k': { const f = s.foes.get(e[1]); if (f) { if (!f.dead) this.kill(f, e[3], !mine); f.gone = true; if (FOES[f.kind].elite) { s.gp = GAUGE.max; this.banner('強敵を倒した！', 2600, '全員の技のゲージが、満タンになった！'); this.snd('full'); } } break; }
      case 'o': if (o && !mine) { o.hurt = now; this.snd('ouch', 0.4); } break;
      case 'd': if (o && !mine) { o.down = now; o.hp = 0; s.fx.pop(o.x, o.y - 0.8, ['#ffd95a', '#fff', '#ffb4d0'], 9); this.snd('down', 0.7); if (!this.allDown(now, o)) this.banner(`${o.name}が倒れた！`, 1500, s.down ? '' : '光の玉にさわって助けよう'); } break;
      case 'u': {
        const by = s.ps.get(e[2]);
        s.lastAt = 0; if (mine) { if (s.down) this.up(by, e[3]); } else if (o) { o.down = 0; o.hp = e[3] ?? o.max; s.fx.pop(o.x, o.y - 0.8, ['#fff', '#ffe45c', '#8ff0c0'], 10, true); this.snd('up', 0.8); }
        if (by) s.fx.text(by === s.my ? s.b.x : by.x, (by === s.my ? s.b.y : by.y) - 2, '復活！', '#8ff0c0');
        break;
      }
      case 'g': if (e[1] > s.flag) { s.flag = e[1]; this.snd('flag'); } s.hp = s.down ? 0 : s.max; { const q = s.L.flags[e[1]]; s.fx.pop(q.x + 0.6, q.y - 2.4, ['#ffe45c', '#ff7a8a', '#fff'], 14); } break;
      case 'i': s.items.add(e[1]); break;
      case 'c': { const f = s.foes.get(e[1]); if (!f) break; f.sh = Math.min(f.sh, e[4]); if (!e[4]) this.crack(f, e[3]); else if (!mine) { f.ward = now; this.snd('clang', 0.5); } break; }
      case 'p': if (!mine && this.srv() - (s.crums.get(e[1]) || 0) > CRUM.gone) s.crums.set(e[1], e[2]); break;
      case 'R': { const q = s.L.rocks.find((k) => k.id === e[1]); if (q) { s.fx.dust(q.tx + 0.4, q.y, 1, 6); s.fx.dust(q.tx + 2.6, q.y, -1, 6); s.fx.text(q.tx + 1.5, q.y - 2.4, 'ドーン！', '#ffe45c'); this.snd('boom'); s.shake = Math.max(s.shake, 10); } break; }
      case 'Y': this.banner('ガルザードが、本気になった！', 3000, GAR.ways[e[1]]?.sub || ''); this.snd('rumble'); s.shake = Math.max(s.shake, 8); break;
      case 'D': if (s.boss) { const p = bossAt(s.boss.seg, this.srv()); s.fx.pop(p.x, p.y - 2.4, ['#fff', '#ffe45c', '#6cc8ff'], 16); s.fx.text(p.x, p.y - 5, '落とした！', '#ffe45c'); this.snd('crack'); } break;
      case 'F': this.banner('手下が来た！', 1500); this.snd('rumble'); break;
      case 'T': s.goal = { t: e[1], x: e[2], y: e[3], got: new Set(), order: [] }; break;
      case 'G': if (s.goal && !s.goal.order.includes(e[1])) s.goal.order.push(e[1]); if (s.goal && !s.goal.got.has(e[1])) { s.goal.got.add(e[1]); this.snd('flag'); if (o && !mine) s.fx.pop(s.goal.x, o.y - 1, ['#ffe45c', '#ff8aa5', '#8fe0ff'], 12, true); } break;
      case 'A': s.fin = now; s.shake = 6; this.game.audio.play('levelup'); this.snd('up'); break;
      case 'x': { const q = s.L.chests[e[1]]; if (!q || s.chest.has(e[1])) break; s.chest.add(e[1]); if (!s.down) s.hp = s.max; s.hold = now + 500; this.fill(40); s.fx.pop(q.x, q.y - 1, ['#ffe45c', '#fff', '#8ff0c0', '#ff8aa5'], 18); this.banner('宝箱を開けた！', 2400, '全員、体力回復。技のゲージも増えた！'); this.snd('up'); break; }
      case 'l': this.snd('lift'); break;
      case 'v': { const v = s.L.vines.find((q) => q.id === e[1]); if (v) s.fx.pop((v.x0 + v.x1) / 2, v.y, ['#8fdf60', '#fff'], 9); this.snd('lift'); break; }
      case 'E': s.over = { ...e[1], at: now }; s.lastAt ||= now; break;
      case 'M': this.why = e[1]; break;
      case 'S': if (o && !mine) this.cast(o, e[2], e[3], e[4], now); break;
      case 'W': s.wall = e[1]; break;
      case 'C': s.cheer = e[1]; s.cup = e[3]; if (s.my) this.fill(GAUGE.cheer); break;
      case '+': if (mine) { if (!s.down) s.hp = e[2] ?? s.max; s.hold = now + 500; s.fx.pop(s.b.x, s.b.y - 1, ['#8ff0c0', '#fff', '#ff8aa5'], 9, true); } else if (o) o.hp = e[2] ?? o.max; break;
      case 'B': if (o && !mine) { if (e[2]) { o.just = now; s.fx.pop(o.x + o.face, o.y - 1, ['#fff', '#ffe45c'], 7, true); this.snd('parry', 0.4); } else { o.bump = now; this.snd('clang', 0.35); } } break;
      case 'H': if (!s.down) s.hp = s.max; s.hold = now + 500; this.snd('up'); break;
      case 'b': s.gate = e[1]; s.ph = 'gather'; break;
      case 'win': s.ph = 'win'; s.winAt = now; s.lastAt = 0; s.over = null; this.over?.hide(); s.ms = e[1]; s.stop = 260; s.shake = 14; this.game.audio.play('victory'); this.snd('boom'); break;
      default:
    }
  }

  // ───── 音（今 ある 音に、短い 音を 少し 重ねる）─────
  snd(id, v = 1, p = 1) { // p … 音の 高さ（続けて ふるほど 高く）
    const A = this.game.audio, T = (f, d, o) => A.tone?.(f, d, { ...o, vol: (o.vol || 0.1) * v }), N = (d, o) => A.noise?.(d, { ...o, vol: (o.vol || 0.2) * v });
    if (id === 'jump') T(330, 0.13, { type: 'triangle', vol: 0.13, slide: 720 });
    else if (id === 'spring') { T(240, 0.2, { type: 'triangle', vol: 0.18, slide: 1100 }); T(480, 0.16, { type: 'sine', vol: 0.1, slide: 1600 }); } else if (id === 'clang') { T(1900, 0.09, { type: 'square', vol: 0.07, slide: 1500 }); T(2700, 0.14, { type: 'triangle', vol: 0.09, slide: 2300 }); } else if (id === 'crack') { N(0.25, { vol: 0.4, type: 'highpass', from: 2500, to: 7000 }); T(1600, 0.2, { type: 'triangle', vol: 0.12, slide: 500 }); } else if (id === 'creak') T(150, 0.16, { type: 'sawtooth', vol: 0.06, slide: 95 });
    else if (id === 'tick') T(1320, 0.05, { type: 'square', vol: 0.05 });
    else if (id === 'land') N(0.06, { vol: 0.12, from: 700, to: 160 });
    else if (id === 'swing') N(0.11, { vol: 0.2, type: 'bandpass', from: 900 * p, to: 3800 * p, q: 2 });
    else if (id === 'fin') { N(0.26, { vol: 0.34, type: 'bandpass', from: 380, to: 2600, q: 1.1 }); T(150, 0.2, { type: 'triangle', vol: 0.2, slide: 70 }); T(880, 0.12, { type: 'triangle', vol: 0.07, slide: 1500, delay: 0.03 }); } // 締めの 一振り
    else if (id === 'shot') { T(880, 0.12, { type: 'triangle', vol: 0.1, slide: 1500 }); N(0.08, { vol: 0.08, type: 'highpass', from: 3000, to: 6000 }); } else if (id === 'hit') { N(0.09, { vol: 0.42, from: 5000, to: 500 }); T(210, 0.11, { type: 'square', vol: 0.14, slide: 70 }); T(1250, 0.05, { type: 'triangle', vol: 0.08 }); } else if (id === 'kill') { N(0.2, { vol: 0.42, from: 3600, to: 160 }); [523, 784, 1175].forEach((f, i) => T(f, 0.09, { type: 'triangle', vol: 0.12, delay: 0.03 + i * 0.045 })); } else if (id === 'ouch') { N(0.15, { vol: 0.35, from: 1500, to: 150 }); T(300, 0.18, { type: 'square', vol: 0.12, slide: 90 }); } else if (id === 'down') [660, 520, 390, 260].forEach((f, i) => T(f, 0.13, { type: 'triangle', vol: 0.13, delay: i * 0.09 }));
    else if (id === 'up') [523, 659, 784, 1047].forEach((f, i) => T(f, 0.13, { type: 'triangle', vol: 0.12, delay: i * 0.06 }));
    else if (id === 'flag') [784, 988, 1319].forEach((f, i) => T(f, 0.16, { type: 'triangle', vol: 0.12, delay: i * 0.08 }));
    else if (id === 'lift') [392, 494, 587].forEach((f, i) => T(f, 0.12, { type: 'triangle', vol: 0.11, delay: i * 0.07 }));
    else if (id === 'full') [784, 1047, 1319, 1568].forEach((f, i) => T(f, 0.12, { type: 'triangle', vol: 0.13, delay: i * 0.055 }));
    else if (id === 'parry') { T(2093, 0.3, { type: 'triangle', vol: 0.2, slide: 2637 }); T(3136, 0.24, { type: 'square', vol: 0.05, delay: 0.02 }); T(130, 0.16, { type: 'triangle', vol: 0.28, slide: 60 }); N(0.08, { vol: 0.35, type: 'highpass', from: 4000, to: 8000 }); } else if (id === 'break') { N(0.35, { vol: 0.5, from: 5000, to: 300 }); [900, 620, 400].forEach((f, i) => T(f, 0.14, { type: 'square', vol: 0.09, delay: i * 0.07, slide: f * 0.6 })); } else if (id === 'cast') { T(196, 0.5, { type: 'sawtooth', vol: 0.11, slide: 784 }); N(0.42, { vol: 0.22, type: 'bandpass', from: 400, to: 4200, q: 1.5 }); T(1568, 0.3, { type: 'triangle', vol: 0.13, delay: 0.1 }); } else if (id === 'over') [392, 370, 330, 262, 196].forEach((f, i) => T(f, i === 4 ? 0.9 : 0.26, { type: 'triangle', vol: 0.16, delay: i * 0.22 })); else if (id === 'last') { T(220, 0.9, { type: 'sawtooth', vol: 0.12, slide: 55 }); N(0.8, { vol: 0.3, from: 1600, to: 90 }); }
    else if (id === 'sk_sweep') { N(0.32, { vol: 0.42, type: 'bandpass', from: 500, to: 5200, q: 1.2 }); T(740, 0.26, { type: 'triangle', vol: 0.13, slide: 1480, delay: 0.1 }); } else if (id === 'sk_storm') { N(1, { vol: 0.5, from: 2400, to: 80 }); [98, 87, 73].forEach((f, i) => T(f, 0.34, { type: 'sawtooth', vol: 0.16, delay: 0.38 + i * 0.2, slide: f * 0.5 })); } else if (id === 'sk_combo') for (let i = 0; i < 6; i++) { T(i === 5 ? 330 : 180 + i * 22, 0.08, { type: 'square', vol: 0.13, delay: 0.16 + i * 0.095, slide: 80 }); N(0.06, { vol: 0.3, from: 4200, to: 600, delay: 0.16 + i * 0.095 }); } else if (id === 'sk_guard') [392, 523, 659, 784].forEach((f) => T(f, 0.8, { type: 'triangle', vol: 0.09 })); else if (id === 'sk_stop') { [1245, 988, 784, 622].forEach((f, i) => T(f, 0.2, { type: 'sine', vol: 0.15, delay: i * 0.09, slide: f * 0.85 })); N(0.3, { vol: 0.15, type: 'bandpass', from: 2600, to: 500, q: 3 }); } else if (id === 'sk_cheer') [523, 523, 659, 784, 1047].forEach((f, i) => T(f, i === 4 ? 0.5 : 0.12, { type: 'square', vol: 0.08, delay: [0, 0.13, 0.26, 0.39, 0.52][i] }));
    else if (id === 'sk_rush') { N(0.7, { vol: 0.32, from: 300, to: 2600 }); [440, 554].forEach((f) => T(f, 0.5, { type: 'square', vol: 0.06 })); } else if (id === 'sk_shot') { N(0.5, { vol: 0.3, from: 500, to: 3200 }); T(180, 0.4, { type: 'sawtooth', vol: 0.09, slide: 620 }); } else if (id === 'sk_drop') [1568, 1319, 1047, 784, 523].forEach((f, i) => T(f, 0.16, { type: 'triangle', vol: 0.11, delay: i * 0.07, slide: f * 0.7 })); else if (id === 'sk_heal') [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.3, { type: 'sine', vol: 0.12, delay: i * 0.08 }));
    else if (id === 'gust') { N(1.2, { vol: 0.4, type: 'bandpass', from: 380, to: 1500, q: 1.1 }); N(0.9, { vol: 0.18, type: 'highpass', from: 1800, to: 4200, delay: 0.1 }); } else if (id === 'dive') { T(1400, 1.1, { type: 'sine', vol: 0.12, slide: 260 }); N(1.3, { vol: 0.32, type: 'bandpass', from: 2600, to: 500, q: 1.2 }); } else if (id === 'lean') { T(92, 0.8, { type: 'sawtooth', vol: 0.13, slide: 58 }); T(660, 0.1, { type: 'square', vol: 0.06 }); T(660, 0.1, { type: 'square', vol: 0.06, delay: 0.18 }); } else if (id === 'sock') { T(988, 0.09, { type: 'triangle', vol: 0.13 }); T(1319, 0.12, { type: 'triangle', vol: 0.13, delay: 0.1 }); } else if (id === 'bolt') { N(0.16, { vol: 0.42, type: 'highpass', from: 6000, to: 1500 }); N(0.7, { vol: 0.34, from: 900, to: 50, delay: 0.05 }); }
    else if (id === 'bond') { [392, 523, 659, 784, 1047].forEach((f, i) => T(f, i === 4 ? 0.7 : 0.14, { type: 'triangle', vol: 0.17, delay: i * 0.07 })); T(98, 0.9, { type: 'sawtooth', vol: 0.09, slide: 196 }); } else if (id === 'bondhit') { N(1.3, { vol: 0.7, from: 2600, to: 45 }); T(66, 1, { type: 'triangle', vol: 0.4, slide: 28 }); T(180, 0.5, { type: 'square', vol: 0.12, slide: 50 }); [1047, 1319, 1568, 2093].forEach((f, i) => T(f, 0.5, { type: 'triangle', vol: 0.1, delay: 0.08 + i * 0.05 })); }
    else if (id === 'warn') T(880, 0.09, { vol: 0.07 });
    else if (id === 'boom') { N(0.55, { vol: 0.6, from: 1400, to: 50 }); T(80, 0.42, { type: 'triangle', vol: 0.3, slide: 32 }); } else if (id === 'fire') N(0.4, { vol: 0.3, from: 600, to: 2600 });
    else A.sfx?.(id);
  }
  // ふりの 音: 今までの 音（swing・shot・fin）を もとに、武器ごとに 少しだけ 変える
  swingSnd(cat, p, big) {
    const A = this.game.audio, N = (d, o) => A.noise?.(d, o), T = (f, d, o) => A.tone?.(f, d, o), v = big ? 1.25 : 1;
    if (cat === 'axe') { N(0.2, { vol: 0.24, type: 'bandpass', from: 320 * p, to: 1500 * p, q: 1.4 }); T(120, 0.14, { type: 'triangle', vol: 0.09, slide: 70, delay: 0.04 }); }
    else if (cat === 'bat') N(0.15, { vol: 0.24, type: 'bandpass', from: 420 * p, to: 1900 * p, q: 1.5 });
    else if (cat === 'whip') { N(0.12, { vol: 0.13, type: 'bandpass', from: 700, to: 2400 * p, q: 2.4 }); const d = big ? 0.17 : 0.115; N(0.045, { vol: 0.3 * v, type: 'highpass', from: 7500, to: 2600, delay: d }); T(2300 * p, 0.03, { type: 'square', vol: 0.04, slide: 700, delay: d }); } // ヒュッ … ピシッ
    else if (cat === 'spear') N(0.09, { vol: 0.2, type: 'bandpass', from: 1500 * p, to: 4600 * p, q: 2.6 });
    else if (cat === 'dagger') N(0.07, { vol: 0.17, type: 'bandpass', from: 2400 * p, to: 6400 * p, q: 2.4 });
    else if (cat === 'claw' || cat === 'fist') N(0.09, { vol: 0.2, type: 'bandpass', from: cat === 'fist' ? 500 : 1300 * p, to: cat === 'fist' ? 1800 : 4400 * p, q: 1.8 });
    else if (cat === 'fan') N(0.2, { vol: 0.17, type: 'bandpass', from: 1100 * p, to: 3400 * p, q: 1.2 });
    else if (cat === 'boomerang') for (let i = 0; i < 3; i++) N(0.07, { vol: 0.15 - i * 0.035, type: 'bandpass', from: 800 * p, to: 2300 * p, q: 2, delay: i * 0.085 });
    else this.snd(cat === 'staff' ? 'shot' : 'swing', 1, p);
    if (big) this.snd('fin', cat === 'dagger' || cat === 'claw' || cat === 'fan' ? 0.75 : 1);
  }
  music() { const s = this.st, id = s.ph === 'win' ? null : s.ph === 'boss' ? 'boss' : s.fires ? 'inn' : THEMES[s.L.stages[s.stage].theme].bgm; if (id && id !== s.bgm) { s.bgm = id; this.game.audio.play(id); } }
  banner(t, ms, sub = '') { this.st.ban = { t, sub, at: performance.now(), ms }; }

  // ───── 1コマの 計算 ─────
  stageOf(x) { const l = this.st.L.stages, i = l.findIndex((q) => x < q.x1 + 6); return i < 0 ? l.length - 1 : i; }
  tick(dt, now) {
    const s = this.st; let inp = this.read(now); if (!inp.atk) s.held = false; // 攻撃ボタンを はなした
    s.off += cl(s.want - s.off, -dt * 0.06, dt * 0.06); // 時計は 少しずつ 合わせる
    if (s.lastAt && !s.my?.away) { const u = now - s.lastAt; s.lagT = u < LAST_SLOW ? s.lagT + dt * 0.8 : s.lagT; } else if (s.lagT) s.lagT = Math.max(0, s.lagT - dt * 1.5);
    const t = this.srv();
    this.others(s.lagT ? this.see() : t, dt);
    this.overTick(now);
    for (const f of s.foes.values()) { const k = Math.exp(-dt / 90); f.ox *= k; f.oy *= k; if (f.dead && !f.gone && now - f.dead > 3000) { f.dead = 0; f.hp = Math.max(1, f.hp); } } // サーバーが まだ 生きて いると 言う
    const B = s.boss;
    if (B?.next && (B.next.t <= t || B.next.m === 'down')) { const same = B.next.t === B.seg.t && B.next.m === B.seg.m; B.seg = B.next; B.next = null; if (!same) this.bossCue(B.seg); }
    if (B?.pend && now - (B.pendT || 0) > 2500) B.pend = 0; // とどかなかった 分は、サーバーの 数に もどす
    this.skyNow(now, t);
    if (bondTick(this, inp, t)) inp = { dx: 0, jump: false, held: false, atk: false, guard: false, skill: false }; // 絆技の 間は、みんな 止まって 見る
    if (s.stop > 0) s.stop -= dt; else if (s.down) this.orb(dt); else if (s.float) this.floatUp(now); else if (s.cling) this.climb(dt, now); else this.mine(dt, now, t, inp);
    this.send();
    this.follow(now);
    this.btns?.gauge(s.gp);
    s.act = s.gd && !s.down ? 7 : s.down ? 0 : s.float ? 5 : s.cling ? 6 : s.push ? 4 : s.b.ground ? (Math.abs(s.b.vx) > 0.6 ? 1 : 0) : s.b.vy < 0 ? 2 : 3;
  }
  // 動く 床: 乗る 床・つたの 段・立って いる 家族の 肩
  plats(t, dt) {
    const s = this.st, out = [], q0 = dt * 0.009;
    for (const l of s.L.lifts) { const q = s.lifts.get(l.id), y0 = q.yy ?? liftY(l, q, t), y1 = liftY(l, q, t), y = Math.abs(y1 - y0) > 3 ? y1 : y0 + cl(y1 - y0, -q0, q0); out.push({ id: l.id, x0: l.x0, x1: l.x1, y, dx: 0, dy: y - y0, step: 0.34 }); q.yy = y; for (const o of s.ps.values()) if (o !== s.my && o.on === l.id && Math.abs(o.y - y) < 1) o.y = y; }
    for (const v of s.L.vines) if (vineP(s.vines.get(v.id), t) >= 1) out.push({ id: v.id, x0: v.x0, x1: v.x1, y: v.y, dx: 0, dy: 0 });
    for (const m of s.L.moves) { if (Math.abs(m.x0 - s.b.x) > 30) continue; const a = moverAt(m, t - dt), q = moverAt(m, t); out.push({ id: m.id, x0: q.x, x1: q.x + m.w, y: q.y, dx: q.x - a.x, dy: q.y - a.y, step: 0.34 }); }
    for (const c of s.L.crums) if (Math.abs(c.x0 - s.b.x) < 9 && crumAt(s.crums.get(c.id), t).st < 2) out.push({ id: c.id, x0: c.x0, x1: c.x1, y: c.y, dx: 0, dy: 0 });
    for (const q of s.L.springs) if (Math.abs(q.x0 - s.b.x) < 9) out.push({ id: q.id, x0: q.x0 + 0.1, x1: q.x1 - 0.1, y: q.y, dx: 0, dy: 0, step: 0.4, boost: SPRING_V });
    this.walls = [];
    for (const r of s.L.rocks) { const q = s.rocks.get(r.id), at = rockAt(r, q, t), mx = dt * 0.0055; q.xx = q.xx === undefined || Math.abs(at.x - q.xx) > 3 ? at.x : q.xx + cl(at.x - q.xx, -mx, mx); q.y = at.y; q.in = at.in; if (at.in >= 1) out.push({ id: `k${r.id}`, x0: r.tx - 0.05, x1: r.tx + ROCK.w + 0.05, y: r.y, dx: 0, dy: 0, step: 0.34 }); else this.walls.push({ id: r.id, x0: q.xx, x1: q.xx + ROCK.w, y0: at.y - ROCK.h, y1: at.y }); }
    for (const o of s.ps.values()) {
      if (o === s.my || !o.buf.length) continue;
      const y = o.y - 1.42, dx = o.x - (o.px ?? o.x), dy = y - (o.py ?? y), on = s.b.on === `p${o.i}`; o.px = o.x; o.py = y;
      if (o.down || o.away || Math.abs(dx) > 1 || Math.abs(dy) > 1 || this.onMe(o)) continue; // 向こうへ とんだ 人からは おりる
      if (on ? o.act !== 5 && o.act !== 6 && !roofAt(s.L, s.b.x, y) : (o.act === 0 || o.act === 4) && (o.now === 0 || o.now === 4)) out.push({ id: `p${o.i}`, x0: o.x - 0.42, x1: o.x + 0.42, y, dx: on ? dx : 0, dy });
    }
    return out;
  }
  // その 人の 足もとを たどると、自分に もどる?（自分の 肩の 上の 人には 乗れない。乗り合うと、おたがいの 頭まで 持ち上げ合って、どこまでも 上がって しまう）
  //   絵は 少し 前の 所なので、いま 乗って いる 物と、絵の 時こくから 後に 乗って いた 物の、両方を 見る
  onMe(o, d = 0) {
    const s = this.st, me = `p${s.me}`, l = [o.on, ...o.buf.filter((q) => q.t > o.at - 120).map((q) => q.on)].filter((v) => typeof v === 'string' && v[0] === 'p');
    return l.includes(me) || (d < 4 && l.some((v) => { const q = s.ps.get(+v.slice(1)); return q && q !== o && q !== s.my && this.onMe(q, d + 1); }));
  }
  mine(dt, now, t, inp) {
    const s = this.st, b = s.b, n = Math.max(1, Math.ceil(dt / 17)), h = dt / n / 1000, stop = { ...this.stance(inp, now) };
    let ps = this.plats(t, dt); const wind = this.gust(now, t), H = s.sky?.h; if (H?.k === 'dive' && H.on) { stop.g = SKY.dive.g; stop.fall = SKY.dive.fall; } // 急降下の 間は、体が うく
    for (let i = 0; i < n; i++) {
      if (wind) { b.vx = wind * WIND.v; b.lock = Math.max(b.lock, 0.05); }
      if (s.rush) { b.vx = s.rush.f * RUSH.v * s.rush.z * (1 + 1 / 16); b.vy = Math.min(0, b.vy); }
      const air = b.vy, ev = stepBody(b, i ? { ...stop, jump: false } : stop, h, s.L, ps, this.walls);
      if (ev === 'spring') { this.snd('spring'); s.land = now; s.pop = 'up'; s.fx.dust(b.x, b.y, 0, 5); for (const q of s.L.springs) if (Math.abs(b.x - q.x0 - 1) < 1.5) s.springs.set(q.id, now); }
      if (ev === 'jump') { this.snd('jump'); s.fx.dust(b.x, b.y, 0, 4); s.land = now; s.pop = 'up'; } else if (ev === 'land' && air > 6) { this.snd('land'); s.fx.dust(b.x, b.y, 0, 4); s.land = now; s.pop = 'down'; }
      if (!i) ps = ps.map((p) => ({ ...p, dx: 0, dy: 0 }));
    }
    if (b.ground) { s.dist += Math.abs(b.vx) * dt / 1000; if (Math.abs(b.vx) > 5 && now - (s.dustAt || 0) > 230) { s.dustAt = now; s.fx.dust(b.x - b.face * 0.3, b.y, b.face, 1); } }
    const Z = s.L.stages[s.stage]; b.x = cl(b.x, Z.x0 + 0.4, Z.x1 - 0.4);
    if (b.ground && !b.on && cellAt(s.L, Math.floor(b.x - 0.9), Math.floor(b.y + 0.1)) && cellAt(s.L, Math.floor(b.x + 0.9), Math.floor(b.y + 0.1))) s.safe = { x: b.x, y: b.y };
    // 岩を おす・くずれる 板を ふむ
    const w = this.walls.find((q) => Math.abs(b.x + 0.32 - q.x0) < 0.09 && Math.abs(b.y - q.y1) < 0.4), was = s.push; s.push = w && inp.dx > 0 && b.ground ? w.id : null;
    if (s.push) { b.face = 1; if (now - (s.pushT || 0) > 330) { s.pushT = now; this.snd('creak'); s.fx.dust(b.x - 0.2, b.y, 1, 1); } } if (s.push && !was) s.sentAt = 0;
    if (b.on && b.on[0] === 'c' && crumAt(s.crums.get(b.on), t).st === 0) { s.crums.set(b.on, t); this.ev(['p', b.on]); this.snd('creak'); }
    // 穴
    if (b.y > SIDE_H + 1.5) {
      if (s.ph !== 'win') { this.ev(['f']); s.hold = now + 1200; s.hp--; s.red = now; }
      this.snd('ouch');
      if (s.hp <= 0) { b.x = s.safe.x; b.y = s.safe.y; this.fall0(now); } else { s.float = { t: now, x: b.x, y: SIDE_H + 0.6 }; s.push = null; this.snd('up', 0.6); } // 光の玉で、近くの 地面へ
      return;
    }
    if (s.ph !== 'win') { this.attack(now, t, s.gd || now < s.broke ? { ...inp, atk: false } : inp); this.skills(now, t); this.touch(now, t); } else s.atk = s.atk && now - s.atk.t < 400 ? s.atk : null;
    this.things(now);
  }
  // 突風: かまえて いない 人は、とばされる（向き を 返す）。家族の「守る」技の 間は 平気
  gust(now, t) {
    const s = this.st, b = s.b, w = s.L.winds.length ? windOf(s.L, b.x) : null, g = w && gustAt(w, t); s.wind = g ? { w, g } : null;
    if (!g) return 0;
    const id = `${w.x0}.${g.n}`; if (g.warn && s.sockN !== id) { s.sockN = id; this.snd('sock'); } if (g.on && s.gustN !== id) { s.gustN = id; this.snd('gust'); }
    if (!g.on || s.gd || s.rush || t < s.wall || s.ph === 'win') return 0;
    if (now - s.blown > 200) s.fx.dust(b.x, b.y, -w.d, 3); s.blown = now; return w.d;
  }
  // ★5: 今 いる 所の 竜の 動き s.sky = { z 所, h 動き }（ボス戦は、ボスの 札と いっしょに とどく）
  skyNow(now, t) {
    const s = this.st, L = s.L; if (!L.skies.length) return;
    const Z = L.stages[s.stage], z = Z.boss ? (s.room ||= { x0: Z.x0, x1: Z.x1, y: L.starts[L.starts.length - 1].y, ups: [] }) : skyOn(L, s.b.x), h = z && (Z.boss ? bossSky(s.boss?.hz, t) : skyAt(z, t)); s.sky = h && s.ph !== 'win' ? { z, h } : null;
    if (!s.sky) return;
    const id = `${z.x0}.${h.n}`; if (h.warn && s.leanN !== id) { s.leanN = id; this.snd(h.k === 'tilt' ? 'lean' : 'warn'); } if (h.on && s.diveN !== id) { s.diveN = id; if (h.k === 'dive') this.snd('dive'); s.shake = Math.max(s.shake, 5); }
  }
  floatUp(now) {
    const s = this.st, q = s.float, u = Math.min(1, (now - q.t) / FLOAT_MS), e = u * u * (3 - 2 * u), b = s.b;
    b.x = q.x + (s.safe.x - q.x) * e; b.y = q.y + (s.safe.y - q.y) * e - Math.sin(u * Math.PI) * 2.6; b.vx = b.vy = 0;
    if (u >= 1) { s.float = null; Object.assign(b, newBody(s.safe.x, s.safe.y)); s.inv = now + SAFE_MS + 400; s.fx.pop(b.x, b.y - 0.8, ['#fff', '#ffe45c', '#a9ecff'], 9, true); }
  }
  // ゴールの 旗: とびついたら、じゅん番に 上へ のぼる
  climb(dt, now) {
    const s = this.st, G = s.goal, b = s.b, i0 = G.order.indexOf(s.me), i = i0 < 0 ? G.order.length : i0, y = G.y - 1 - i * 1.18;
    b.vx = b.vy = 0; b.x += (G.x + (i % 2 ? 0.42 : -0.42) - b.x) * Math.min(1, dt / 90); b.y += cl(y - b.y, -dt * 0.006, dt * 0.006); b.face = i % 2 ? -1 : 1;
  }
  // ───── 防御・技 ─────
  // かまえて いる 間は ゆっくり 歩く・技の はじめは 止まる・たての 力が なくなると、少しの 間 目を 回す
  stance(inp, now) {
    const s = this.st, q = s.sks.find((k) => k.own), dt = Math.min(100, now - (s.gdT || now)) / 1000; s.gdT = now;
    if (q && q.K.form === 'rush' && now - q.t > RUSH.wind + RUSH.go - 20 && now - q.t < RUSH.wind + RUSH.go + 160 && (q.more || 0) < 24 && floorAt(s.L, s.b.x, s.b.y - 1) > s.b.y + 2.5) { q.more = (q.more || 0) + 1; q.t = now - RUSH.wind - RUSH.go + 20; } // 穴の 上では おわらない（少しだけ のびる）
    const u = q ? now - q.t : 9e9;
    s.rush = q && q.K.form === 'rush' && u >= RUSH.wind && u < RUSH.wind + RUSH.go ? q : null;
    const busy = q && u < q.busy, out = now < s.broke, was = s.gd;
    if (inp.guard && !busy && !out && s.b.ground) { if (!s.gd) { s.gd = now; s.sharp = now - s.gdOff > GUARD.again; } s.sh -= GUARD.hold * dt; if (s.sh <= 0) this.crush(now); } else { if (s.gd) s.gdOff = now; s.gd = 0; if (now - s.gdOff > GUARD.rest) s.sh = Math.min(1, s.sh + GUARD.back * dt); }
    if (was && !s.gd) s.gdOff = now;
    if (inp.skill && s.gp >= GAUGE.max && !q && !out && s.ph !== 'win') { this.cast(s.my, s.b.x, s.b.y, s.b.face, now); return { ...inp, dx: 0 }; }
    if (inp.skill && s.gp < GAUGE.max && now - (s.noT || 0) > 900) { s.noT = now; this.snd('creak'); s.fx.text(s.b.x, s.b.y - 2.6, `ゲージ ${Math.floor(s.gp)}％`, '#c9c4d8'); }
    if (busy || out) return { ...inp, dx: 0, jump: false };
    return s.gd ? { ...inp, dx: inp.dx * GUARD.slow } : inp;
  }
  crush(now) { const s = this.st; s.sh = 0; s.gd = 0; s.gdOff = now; s.broke = now + GUARD.break; s.shake = Math.max(s.shake, 7); this.snd('break'); s.fx.pop(s.b.x + s.b.face * 0.7, s.b.y - 0.9, ['#ff9d7a', '#fff', '#6cc8ff'], 14); s.fx.text(s.b.x, s.b.y - 2.6, '防御がくずれた！', '#ff9d7a'); }
  // 受けとめる: 前から 来た、防げる 物だけ。x … どこから・id … はじき返す 相手。true … 防いだ
  block(now, x, id, back = 0) {
    const s = this.st, b = s.b;
    if (!s.gd || (x - b.x) * b.face < -0.15) return false;
    const d = b.face, just = s.sharp && now - s.gd < GUARD.just;
    s.inv = Math.max(s.inv, now + (just ? 520 : 400));
    if (just) {
      this.ev(['B', 1]); s.sharp = false; s.sh = Math.min(1, s.sh + 0.35); s.just = now; s.stop = 130; s.shake = Math.max(s.shake, 7); this.snd('parry');
      s.fx.hit(b.x + d * 1, b.y - 0.95, d, 1.5); s.fx.pop(b.x + d, b.y - 0.95, ['#fff', '#ffe45c', '#6cc8ff'], 12, true); s.fx.text(b.x, b.y - 2.5, 'はじき返した！', '#ffe45c');
      if (id !== null) this.ev(['P', id, d, ++s.no]);
      const f = id !== 'B' && s.foes.get(id);
      if (f && !f.dead) { const p = foePos(f.kind, f.seg, this.srv()); f.hp -= PARRY.foe; f.mine = f.flash = now; if (f.hp <= 0) this.kill(f, d); else f.seg = { ...f.seg, t: this.srv(), x: p.x + f.ox, d: FOES[f.kind].guard ? d : -d, k: d, p: undefined, z: 2 }; }
      if (id === 'B' && s.boss) { s.boss.hp = Math.max(0, s.boss.hp - PARRY.boss); s.boss.pend += PARRY.boss; s.boss.pendT = now; if (back) { s.back = { t: now, x: b.x + d, y: b.y - 1 }; } else s.boss.flash = now; }
      this.fill(GAUGE.parry); return true;
    }
    this.ev(['B', 0]); s.bump = now; s.sh -= GUARD.block; s.stop = 35; s.shake = Math.max(s.shake, 3.5); this.snd('clang'); s.fx.hit(b.x + d * 0.9, b.y - 0.9, -d, 0.6); b.vx = -d * 6.5; b.lock = Math.max(b.lock, 0.12);
    this.fill(GAUGE.block); if (s.sh <= 0) this.crush(now);
    return true;
  }
  // 技を 出す（だれの 技でも 同じ 絵）
  cast(o, x, y, f, now) {
    const s = this.st, K = jobSign(o.job), own = o === s.my, B = s.boss && s.ph === 'boss' ? bossAt(s.boss.seg, this.srv()) : null, M = moveOf(K), F = K.form, T = tierFx(o.job);
    const q = { K, C: HUES[K.hue], T, z: T.up, o, own, x, y, f, t: now, M, hit: new Set(), n: 0, ms: M.ms, busy: F === 'rush' ? RUSH.wind + RUSH.go : F === 'combo' ? COMBO.wind + COMBO.gap * COMBO.n : M === BEAM ? BEAM.wind + BEAM.go : 420 };
    if (F === 'drop') { // ボス → 体の 上に 集める。敵 → 近い じゅんに 1体ずつ（前を 先に）。いなければ 前の 方へ
      const boss = B && Math.abs(B.x - x) < 14, foes = boss ? [] : [...s.foes.values()].filter((e) => !e.dead).map((e) => foePos(e.kind, e.seg, this.srv() + 550)).filter((p) => (p.x - x) * f > -5 && Math.abs(p.x - x) < 12.5 && Math.abs(p.y - y) < 7).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, DROP.n), c = boss ? B.x : x + f * 5.2, w = (boss ? DROP.bw : DROP.w) * q.z;
      q.pts = Array.from({ length: DROP.n }, (_, i) => { const e = foes.length && foes[i % foes.length], X = e ? e.x + [0, 0.9, -0.9, 1.7, -1.7, 2.5, -2.5][Math.floor(i / foes.length)] : c + ((((i * 3) % DROP.n) - (DROP.n - 1) / 2) * w) / DROP.n; return [X, Math.min(SIDE_H, floorAt(s.L, X, (e ? e.y : y) - 3) || y)]; });
    }
    if (F === 'heal') q.to = [...s.ps.values()].filter((p) => p !== o && !p.away && (p === s.my ? s.down : p.down)).map((p) => ({ i: p.i, x: p.x, y: p.y }));
    s.sks = s.sks.filter((k) => k.o !== o); s.sks.push(q); this.snd(`sk_${F}`, own ? 1 : 0.6); if (F === 'guard' || F === 'cheer') s.buffC = { ...s.buffC, [F]: q.C };
    if (own) { s.gp = GAUGE.max * T.keep; s.mineT = F === 'guard' || F === 'cheer' ? now + T.pause * 1000 : 0; s.usedT = now; s.gd = 0; s.stop = 90; this.snd('cast'); s.shake = Math.max(s.shake, 6); s.inv = Math.max(s.inv, now + (F === 'rush' ? q.ms : q.busy + 250)); this.ev(['S', Math.round(x * 100) / 100, Math.round(y * 100) / 100, f]); } else s.fx.pop(o.x, o.y - 0.9, q.C, 8, true);
  }
  // 技の 当たり（自分の 技だけ。強さは サーバーも 同じ 表で 決める）
  skills(now, t) {
    const s = this.st, b = s.b;
    this.fill((GAUGE.sec * Math.min(100, now - (s.gpAt || now))) / 1000); s.gpAt = now;
    s.sks = s.sks.filter((q) => now - q.t < q.ms);
    for (const q of s.sks) {
      const u = now - q.t, F = q.K.form, M = q.M, wave = (i, box, d = q.f) => { while ((q.n || 0) <= i) { q.n = (q.n || 0) + 1; q.hit = new Set(); } return this.reach(grown(box, q), q, d, t, now); }; // i … 何発めか（1発ごとに、また 当たる）
      if (F === 'drop') q.pts.forEach(([X, Y], i) => { if (dropAt(q, i, u) >= 1 && !(q.done ||= {})[i]) { q.done[i] = 1; this.snd('boom', 0.35); s.shake = Math.max(s.shake, 6); if (q.own) this.reach({ x0: X - DROP.r * q.z, x1: X + DROP.r * q.z, y0: Y - 2.6 * q.z, y1: Y + 0.1 }, { sk: q, hit: new Set() }, q.f, t, now); } });
      if (F === 'storm') { const i = Math.floor((u - M.wind) / M.gap); if (u >= M.wind && i < M.n && i !== q.boom) { q.boom = i; s.shake = Math.max(s.shake, q.own ? 9 : 5); } }
      if (!q.own) continue;
      if (F === 'rush' && s.rush === q) { this.reach({ x0: b.x - 1.6 * q.z, x1: b.x + 1.6 * q.z, y0: b.y - 2.4 * q.z, y1: b.y }, q, q.f, t, now); if (now - (s.dustAt || 0) > 60) { s.dustAt = now; s.fx.dust(b.x - q.f, b.y, q.f, 1); } }
      if (F === 'sweep' && u > SWEEP.wind && u < SWEEP.wind + SWEEP.go) this.reach(grown({ x0: q.x - SWEEP.r, x1: q.x + SWEEP.r, y0: q.y - 3.8, y1: q.y + 0.3 }, q), q, 0, t, now);
      if (M === SHOT && u > SHOT.wind && u < SHOT.wind + SHOT.go && !q.end) { const p = shotAt(q, u), r = SHOT.r; this.reach(grown({ x0: p.x - r, x1: p.x + r, y0: p.y - r, y1: p.y + r }, q), q, q.f, t, now); if (q.hit.has('B')) { q.end = true; this.snd('boom'); s.shake = 9; s.fx.pop(q.x + (p.x - q.x) * q.z, q.y + (p.y - q.y) * q.z, q.C, 16); } }
      if (M === BEAM && u > BEAM.wind && u < BEAM.wind + BEAM.go) { const L = BEAM.len * cl((u - BEAM.wind) / 130); wave(Math.min(BEAM.n, Math.floor((u - BEAM.wind) / BEAM.gap)), { x0: q.f > 0 ? q.x + 0.5 : q.x - L, x1: q.f > 0 ? q.x + L : q.x - 0.5, y0: q.y - 1.9, y1: q.y - 0.1 }); }
      if (F === 'storm' && u > STORM.wind && u < STORM.wind + STORM.go) wave(Math.min(STORM.n - 1, Math.floor((u - STORM.wind) / STORM.gap)), { x0: q.x - STORM.r, x1: q.x + STORM.r, y0: q.y - 9, y1: q.y + 5 }, 0);
      if (F === 'combo' && u > COMBO.wind && u < COMBO.wind + COMBO.gap * COMBO.n) wave(Math.min(COMBO.n - 1, Math.floor((u - COMBO.wind) / COMBO.gap)), { x0: q.f > 0 ? q.x - 0.4 : q.x - COMBO.r, x1: q.f > 0 ? q.x + COMBO.r : q.x + 0.4, y0: q.y - 2.7, y1: q.y + 0.2 });
      if (F === 'stop' && u > STOP.wind) { const R = STOP.r * cl((u - STOP.wind) / 400); this.reach(grown({ x0: q.x - R, x1: q.x + R, y0: q.y - 8, y1: q.y + 4 }, q), q, 0, t, now); }
    }
  }
  fill(v) {
    const s = this.st; if (s.ph === 'boss') v *= GAUGE.boss; if (!(v > 0) || s.sks.some((q) => q.own) || s.gpAt < s.mineT) return; // mineT … 上の 段の 守り・応援を 使った 後、少しの 間は たまらない（長く なった 分と 3割 残る 分で、切れ目なく 続けて 使えない ように。ゲージを 数えるのは 画面だけ）
    const was = s.gp; s.gp = Math.min(GAUGE.max, s.gp + v);
    if (s.gp >= GAUGE.max && was < GAUGE.max) { this.snd('full'); s.fx.text(s.b.x, s.b.y - 2.7, '技が使える！', '#ffe45c'); s.fx.pop(s.b.x, s.b.y - 0.9, ['#ffe45c', '#fff', '#ffae3d'], 9, true); }
  }
  // ───── 攻撃（おした 時に すぐ）─────
  attack(now, t, inp) {
    const s = this.st, b = s.b, A = s.my.A;
    if (inp.atk && !s.held && now >= s.cd && !(b.lock > 0)) { // 5回で ひと区切り。押しっぱなしなら 止まり、はなして 押し直すと また 始まる
      const n = comboNext(s.cb, now, A), big = n === COMBO5.n; s.cb = { k: n, t: now }; s.held = big;
      s.cd = now + A.cd + (big ? COMBO5.rest : 0); s.no++;
      s.atk = { t: now, n: s.no, hit: new Set(), f: b.face, k: n };
      this.ev(['a', Math.round(b.x * 100) / 100, Math.round(b.y * 100) / 100, b.face, s.no, n, Math.round(now)]);
      this.swingSnd(this.swing(s.my).cat, 0.94 + n * 0.06, big);
      if (A.fly) s.shots.push({ t: now, x: b.x + b.face * 0.6, y: b.y - 0.85, d: b.face, A, own: true, o: s.my, n: s.no, k: n, hit: new Set() });
    }
    const k = s.atk;
    if (k && !A.fly && now - k.t <= A.on) { k.f = b.face; this.reach(armBox(A, b), k, b.face, t, now); }
    for (const q of s.shots) if (q.own && now - q.t < q.A.fly.life) { const x = q.x + (q.d * q.A.fly.v * (now - q.t)) / 1000, r = q.A.fly.r; if (this.reach({ x0: x - r, x1: x + r, y0: q.y - r - 0.15, y1: q.y + r + 0.15 }, q, q.d, t, now)) { q.hx = x; q.t = -1e9; } }
  }
  // 当たった 光: ふつうの 攻撃は 武器ごと（刃・打つ・突く・風…）
  hitAt(o, k, X, Y, d, big) { if (o) hitFx(this.st.fx, this.swing(o), k || 1, X, Y, d, big); else this.st.fx.hit(X, Y, d, big); }
  reach(box, k, d, t, now) {
    const s = this.st, sk = k.sk || (k.K ? k : null), hot = !sk && t < s.cheer, one = k.k === COMBO5.n ? s.my.A.fin : s.my.A.dmg, dF = sk ? powerOf(sk.K, false, sk.T?.pow) : hot ? Math.round(one * (s.cup || CHEER.up)) : one, dB = sk ? powerOf(sk.K, true, sk.T?.pow) * (s.boss && softAt(s.boss.seg, t) ? NEB.soft : 1) : dF, d0 = d; let got = false;
    for (const f of s.foes.values()) {
      if (f.dead || k.hit.has(f.id)) continue;
      const p = foePos(f.kind, f.seg, t), q = foeBox(f.kind, { x: p.x + f.ox, y: p.y + f.oy });
      if (!hit(box, q)) continue;
      k.hit.add(f.id); got = true; d = d0 || Math.sign(p.x - s.b.x) || 1;
      if (!sk && blocked(f.kind, p, f.sh, d)) { // たてに はじかれた
        f.sh--; f.ward = now; this.ev(['c', f.id, d, k.n]); this.snd('clang'); s.fx.hit(d > 0 ? q.x0 : q.x1, (box.y0 + box.y1) / 2, -d, 0.55); s.stop = 40;
        if (!f.sh) this.crack(f, d); else if (!k.own) { s.b.vx = -d * 6; s.b.lock = Math.max(s.b.lock, 0.09); if (now - (s.tipT || 0) > 6000) { s.tipT = now; s.fx.text(p.x, p.y - 2.7, 'うしろからなら、当たる！', '#a9ecff'); } }
        if (k.own) break; continue;
      }
      f.hp -= dF; f.mine = now; f.flash = now;
      this.ev(sk ? ['H', f.id, d] : ['h', f.id, d, k.n]);
      this.hitAt(sk ? null : s.my, k.k, cl((box.x0 + box.x1) / 2, q.x0, q.x1), cl((box.y0 + box.y1) / 2, q.y0, q.y1), d);
      if (f.hp <= 0) this.kill(f, d); else if (FOES[f.kind].heavy && sk?.K.form !== 'stop') { this.snd('hit'); s.stop = 45; s.shake = Math.max(s.shake, 3); } else { f.seg = { ...f.seg, t, x: p.x + f.ox, d: FOES[f.kind].guard ? d : -d, k: d, p: undefined, ...(sk?.K.form === 'stop' ? { z: 2 } : null) }; f.ox = 0; this.snd('hit'); s.stop = 55; s.shake = Math.max(s.shake, 3); }
      if (!sk) this.fill(GAUGE.hit);
      if (k.own && !sk) break;
    }
    const B = s.boss;
    if (B && s.ph === 'boss' && !k.hit.has('B') && !(got && k.own && !sk)) {
      const o = bossAt(B.seg, t);
      if (hit(box, o.box) || (sk && o.sky && hit(box, o.sky))) { k.hit.add('B'); got = true; d = d0 || Math.sign(o.x - s.b.x) || 1; B.hp = Math.max(0, B.hp - dB); B.pend += dB; B.pendT = now; B.flash = now; B.push = d; this.ev(sk ? ['H', 'B', d] : ['h', 'B', d, k.n]); this.hitAt(sk ? null : s.my, k.k, cl((box.x0 + box.x1) / 2, o.box.x0 + 0.4, o.box.x1 - 0.4), (box.y0 + box.y1) / 2, d, 1.15); this.snd('hit'); s.stop = 50; s.shake = Math.max(s.shake, 3.5); if (!sk) this.fill(GAUGE.hit); }
    }
    if (got && !sk) k.at ||= now; // 当たった 時（絵を 合わせる。render/famact-swing.js の swingU）
    if (got && k.k === COMBO5.n) { s.stop = Math.max(s.stop, 85); s.shake = Math.max(s.shake, 6); this.snd('boom', 0.45); } // 締めが 当たった
    return got;
  }
  crack(f, d) {
    if (f.cracked) return;
    const s = this.st, t = this.srv(), p = foePos(f.kind, f.seg, t); f.cracked = true; f.sh = 0;
    f.seg = { ...f.seg, t, x: p.x, d: -d, k: d, z: 1 }; s.fx.pop(p.x, p.y - 0.9, ['#7fb6ff', '#fff', '#ffd95a'], 12); s.fx.text(p.x, p.y - 2.6, 'たてがこわれた！', '#ffe45c'); this.snd('crack'); s.shake = Math.max(s.shake, 5);
  }
  kill(f, d, far = false) {
    const s = this.st, p = foePos(f.kind, f.seg, this.srv()), x = p.x + f.ox, y = p.y + f.oy;
    f.dead = performance.now(); f.die = { x, y, d };
    s.fx.pop(x, y - 0.7); this.snd('kill', far ? 0.5 : 1);
    if (!far) { s.stop = 85; s.shake = Math.max(s.shake, 6); }
  }
  // ───── 自分が 当たったか（自分の 画面で 決める）─────
  touch(now, t) {
    const s = this.st, b = s.b;
    if (now < s.inv || t < s.wall || s.bond.on) return;
    const me = bodyBox(b);
    for (const f of s.foes.values()) { if (f.dead || now - f.flash < (FOES[f.kind].heavy ? 120 : 480) || f.seg.z === 2) continue; const p = foePos(f.kind, f.seg, t); if (p.kb) continue; const q = foeBox(f.kind, { x: p.x + f.ox, y: p.y + f.oy }); q.x0 += 0.12; q.x1 -= 0.12; q.y0 += 0.15; if (hit(me, q)) { if (!this.block(now, p.x + f.ox, f.id)) this.hurt(now, p.x > b.x ? -1 : 1, 1 + this.crowd(true)); return; } }
    for (const f of s.foes.values()) if (f.seg.p && !f.dead && Math.abs(f.seg.x - b.x) < 14) for (const o of bombsOf(s.L, f.seg, t)) if (o.st === 'burst' && hit(me, bombHurt(o))) { this.hurt(now, o.x1 > b.x ? -1 : 1); return; }
    for (const z of s.L.bolts) if (b.x > z.x0 - 2 && b.x < z.x1 + 2) for (const o of boltsAt(z, t)) if (o.on && hit(me, boltBox(o))) { this.hurt(now, o.x > b.x ? -1 : 1, 1 + this.crowd()); return; }
    if (s.sky?.h.k === 'tilt') for (const o of ballsAt(s.sky.z, s.sky.h)) if (hit(me, ballBox(o))) { this.hurt(now, s.sky.h.d, 1 + this.crowd()); return; }
    if (s.boss && s.ph === 'boss') { const o = bossAt(s.boss.seg, t); for (const q of o.hurt) if (hit(me, q)) { const x = q.from ?? (q.x0 + q.x1) / 2; if (!q.g || !this.block(now, q.g[0] === 'b' ? o.x : q.g[0] === 't' ? o.x : x - (o.waves.find((w) => Math.abs(w.x - x) < 0.01)?.d || 0) * 0.6, 'B', q.g[0] === 'b')) this.hurt(now, x > b.x ? -1 : 1, (q.g ? 1 : RED[s.star - 1]) + this.crowd('B')); return; } }
  }
  crowd(foe) { return CROWD(this.st.star, [...this.st.ps.values()].filter((o) => !o.away).length, foe); }
  hurt(now, d, n = 1) {
    const s = this.st, b = s.b;
    s.hp = Math.max(0, s.hp - n); s.gd = 0; s.hold = now + 1200; s.inv = now + SAFE_MS; s.red = now; s.hurtT = now; s.shake = Math.max(s.shake, 8); s.stop = 70;
    this.ev(n > 1 ? ['o', n] : ['o']); this.snd('ouch'); s.fx.hit(b.x, b.y - 0.8, d, 0.8);
    if (s.hp <= 0) { this.fall0(now); return; }
    Object.assign(b, { vx: d * 7.5, vy: -7.5, ground: false, on: null, lock: 0.26, rise: false });
  }
  fall0(now) { const s = this.st; s.hp = 0; s.down = now; s.hold = now + 1200; s.b.vx = s.b.vy = 0; s.b.on = s.push = s.float = null; s.fx.pop(s.b.x, s.b.y - 0.8, ['#ffd95a', '#fff', '#ffb4d0'], 12); s.sks = s.sks.filter((q) => !q.own || q.K.form !== 'rush'); s.rush = null; s.gd = 0; this.snd('down'); this.allDown(now, s.my); }
  // 全員が たおれた? … 最後の 1人の 所を ゆっくり 見せる
  allDown(now, o) {
    const s = this.st; if (s.ph === 'win' || s.lastAt || !s.down || [...s.ps.values()].some((q) => q !== s.my && q.buf.length && !q.down && (!q.away || (q.hp > 0 && now - q.away < WAIT_MS)))) return !!s.lastAt; // 回線が 切れた 元気な 家族も 待つ（終わりは サーバーが きめる）
    s.lastAt = now; s.lastO = o; s.shake = 12; this.snd('last'); s.ban = null; return true;
  }
  // ゲームオーバーの まど（ゆっくり 見せた 後）
  overTick(now) {
    const s = this.st; if (!s.over || this.over?.on || now - s.lastAt < LAST_SLOW + 250 || s.ph === 'win') return;
    if (!this.over?.on) this.lean(); this.over?.show({ ...s.over, boss: sideBoss(s.star), name: s.ps.get(s.over.i)?.name || '', solo: [...s.ps.values()].filter((o) => !o.away).length < 2, pc: !this.game.input.touch }); this.ask.hidden = true; this.game.audio.play?.(null); s.bgm = null; this.snd('over');
  }
  // 光の玉: 家族の 近くへ ふわふわ ついて 行く
  orb(dt) {
    const s = this.st, b = s.b, o = this.near(b.x);
    if (o) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy), v = d > 9 ? 13 : 3.4; if (d > 1.7) { b.x += (dx / d) * v * dt / 1000; b.y += (dy / d) * v * dt / 1000; b.face = dx > 0 ? 1 : -1; } }
    s.stage = this.stageOf(b.x);
  }
  near(x) { return [...this.st.ps.values()].filter((o) => o !== this.st.my && !o.down && !o.away && o.buf.length).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || null; }
  up(by, hp = this.st.max) {
    const s = this.st, now = performance.now(), o = by && by !== s.my ? by : this.near(s.b.x);
    const at = o ? { x: o.gx, y: o.gy } : s.safe;
    Object.assign(s, { down: 0, lastAt: 0, hp, inv: now + 1700, hold: now + 500 });
    Object.assign(s.b, newBody(at.x, at.y)); s.stage = this.stageOf(at.x); s.safe = { ...at };
    s.fx.pop(at.x, at.y - 0.8, ['#fff', '#ffe45c', '#8ff0c0'], 14, true); this.snd('up');
  }
  warp(x, y, all = false) {
    const s = this.st;
    Object.assign(s.b, newBody(x, y)); s.safe = { x, y }; s.float = s.push = null; s.inv = performance.now() + 1500; const z = this.stageOf(x); if (z !== s.stage || all) { s.cam = null; s.wipe = performance.now(); } s.stage = z; s.atk = null;
    s.fx.pop(x, y - 0.8, ['#fff', '#a9ecff'], 8, true); this.music();
  }
  // ───── おくれた 人 ─────
  lead() { return [...this.st.ps.values()].filter((o) => o !== this.st.my && !o.down && !o.away && o.buf.length).sort((a, b) => b.x - a.x)[0] || null; }
  toLead() { const o = this.lead(); if (o && !this.st.down) { this.warp(o.gx, o.gy, true); this.snd('up'); } }
  follow(now) {
    const s = this.st, o = this.lead(), gap = o && !s.down && !s.float && s.ph !== 'win' ? o.x - s.b.x : 0;
    s.farAt = gap > FAR ? s.farAt || now : 0;
    const show = gap > FAR && now - s.farAt > 700; if (this.btnJoin.hidden === show) this.btnJoin.hidden = !show;
    if (gap > FAR && now - s.farAt > (gap > 34 ? 3500 : 8000)) this.toLead();
    const last = s.L.stages.length - 1;
    if (s.ph === 'gather' && s.stage !== last && !s.down && this.srv() > s.gate - 900) { const q = s.L.starts[s.L.starts.length - 1]; this.warp(q.x + s.me * 0.8, q.y, true); }
    if (s.ph === 'gather' && !s.told) { s.told = true; this.banner('ボスが来る！', 2600, s.star === 4 ? '頭が橋に乗ったら、技をたたきこめ！' : s.star === 5 ? '槍をはじき返して、空から落とせ！' : '青い攻撃は防げる。赤い攻撃は、よけろ！'); this.snd('rumble'); }
  }
  // ───── 旗・ハート・門・助ける ─────
  things(now) {
    const s = this.st, b = s.b;
    for (const f of s.L.flags) if (f.i > s.flag && b.x > f.x && b.x < f.x + 40 && this.stageOf(f.x) === s.stage) { s.flag = f.i; this.ev(['g', f.i]); this.snd('flag'); s.fx.text(f.x + 0.4, f.y - 3.8, '全員、体力回復！', '#ffe45c'); }
    for (const q of s.L.items) if (!s.items.has(q.i) && Math.hypot(q.x - b.x, q.y - b.y + 0.7) < 1) { s.items.add(q.i); this.ev(['i', q.i]); s.hp = Math.min(s.max, s.hp + 1); s.hold = now + 1200; this.snd('up'); s.fx.pop(q.x, q.y, ['#ff8aa5', '#fff'], 9); }
    for (const q of s.L.chests) if (!s.chest.has(q.i) && Math.abs(q.x - b.x) < 1 && Math.abs(q.y - b.y) < 1.2 && now - (s.chestT || 0) > 600) { s.chestT = now; this.ev(['x', q.i]); }
    for (const d of s.L.doors) if (b.x > d.x - 0.7 && b.x < d.x + 3 && b.y > d.y - 4 && this.stageOf(d.x) === s.stage) { const q = s.L.starts[d.to]; this.warp(q.x + s.me * 0.8, q.y, true); this.banner(s.L.stages[s.stage].name, 2400, s.L.stages[s.stage].sub); return; }
    const fire = s.L.fires.some((q) => Math.abs(q.x - b.x) < 9 && this.stageOf(q.x) === s.stage); if (fire !== !!s.fires) { s.fires = fire; this.music(); if (fire && !s.rested) { s.rested = true; this.banner('ひと休み', 2200, '門の先に、ボスがいる'); } }
    const G = s.goal; if (G && this.srv() >= G.t) { if (!s.goalTold) { s.goalTold = true; this.banner('ゴールの旗にとびつこう！', 3200, '全員でつかまって、旗を上まで上げよう'); this.snd('flag'); } if (!b.ground && Math.abs(b.x - G.x) < 0.8 && b.y > G.y - GOAL.tall) { s.cling = { t: now }; this.ev(['G']); G.got.add(s.me); this.snd('up'); s.fx.pop(b.x, b.y - 1, ['#ffe45c', '#ff8aa5', '#8fe0ff'], 14, true); b.on = null; } }
    for (const o of s.ps.values()) if (o !== s.my && o.down && now - (o.helped || 0) > 1500 && Math.hypot(o.x - b.x, o.y - b.y) < 1.35) { o.helped = now; this.ev(['r', o.i]); this.fill(GAUGE.help); s.fx.pop(o.x, o.y - 0.8, ['#fff', '#ffe45c', '#8ff0c0'], 12, true); this.snd('up'); }
  }
  bossCue(seg) {
    const s = this.st;
    if (seg.m === 'rest' || s.bond.on) return;
    if (seg.m === 'down') { s.shake = 12; return; }
    if (seg.w) { s.cues = seg.w === 'gar' ? garCues(seg) : nebCues(seg, biteAt0); s.cueT = seg.t; if (!['dive', 'hover', 'rise', 'fall', 'spear'].includes(seg.m)) this.snd('warn'); return; }
    this.snd('warn'); s.cues = seg.m === 'stomp' ? [[BOSS.stomp.wind, 'jump', 0], [BOSS.stomp.wind + BOSS.stomp.air, 'boom', 11]] : seg.m === 'fire' ? seg.pts.flatMap((_, i) => [[BOSS.fire.wind + i * BOSS.fire.gap, 'fire', 0], [BOSS.fire.wind + i * BOSS.fire.gap + BOSS.fire.fly, 'boom', 4]]) : seg.m === 'breath' ? [[BOSS.breath.wind, 'fire', 6], [BOSS.breath.wind + 350, 'fire', 4], [BOSS.breath.wind + 750, 'fire', 4]] : seg.m === 'tail' ? [0, 1].map((i) => [BOSS.tail.wind + i * BOSS.tail.gap, 'swing', 6]) : [[200, 'rumble', 9], [BOSS.rocks.wind + BOSS.rocks.mark + BOSS.rocks.drop, 'boom', 9]];
    s.cueT = seg.t;
  }
  others(t, dt) {
    const s = this.st;
    for (const o of s.ps.values()) {
      if (o === s.my || !o.buf.length) continue;
      const q = t - o.lag - 125, l = o.buf; let i = l.length - 1; while (i > 0 && l[i - 1].t > q) i--;
      const b = l[i], a = l[i - 1] || b; let x, y;
      if (q >= b.t) { const e = Math.min(0.12, (q - b.t) / 1000); x = b.x + b.vx * e; y = b.a < 2 ? b.y : b.y + b.vy * e; } else { const u = cl((q - a.t) / Math.max(1, b.t - a.t)), h = b.t - a.t; if (Math.abs(b.x - a.x) > 5 || h > 900) { x = b.x; y = b.y; } else { x = a.x + (b.x - a.x) * u; y = a.y + (b.y - a.y) * u; } }
      const mv = o.on && s.L.moves.find((k) => k.id === o.on); if (mv) { const p1 = moverAt(mv, t), p0 = moverAt(mv, Math.max(t - 1500, q)); x += p1.x - p0.x; y += p1.y - p0.y; } // 動く 床の 上の 人は、床と いっしょに
      if (o.ready && Math.hypot(x - o.x, y - o.y) < 4) { const k = 1 - Math.exp(-dt / 45); x = o.x + (x - o.x) * k; y = o.y + (y - o.y) * k; } // 小さな がたつきを ならす
      const lift = o.on && s.lifts.get(o.on); if (lift?.yy !== undefined && Math.abs(y - lift.yy) < 3) y = lift.yy; // 乗る 床の 上の 人は、床に ぴったり
      o.vx = (x - o.x) / Math.max(1, dt) * 1000; o.x = x; o.y = y; o.ready = true; o.face = b.f; o.act = b.a; o.at = q;
      if (o.act === 1 || o.act === 7) o.dist += Math.min(8, Math.abs(o.vx)) * dt / 1000;
      o.vy = b.vy;
    }
  }

  // ボタンで かくれる はば [左, 右]（マス）。ボタンの 場所は 設定（左きき・片手）で かわるので、画面から はかる。PC など、ボタンが ない 時は 0
  hidden(now) {
    const P = this.hide ||= { t: -9e9, l: 0, r: 0 };
    if (now - P.t > 500 || P.w !== this.W) {
      Object.assign(P, { t: now, w: this.W, l: 0, r: 0, up: 0 });
      this.btns?.place(this.W, this.H);
      for (const e of [document.getElementById('btn-a'), document.getElementById('btn-b'), this.btns?.g, this.btns?.s]) { const q = e?.getBoundingClientRect(); if (!q?.width) continue; P.up = Math.max(P.up, this.H - q.top); if (q.left + q.width / 2 > this.W / 2) P.r = Math.max(P.r, this.W - q.left); else P.l = Math.max(P.l, q.right); }
    }
    const max = this.W * 0.4; return [Math.min(max, P.l) / this.u, Math.min(max, P.r) / this.u];
  }

  // カメラの 左はし（マス）
  camX(vw, tall, now) {
    const s = this.st, b = s.b, Z = s.L.stages[s.stage];
    // よこ持ちは、A・B ボタンの ある はしを「見えない 所」と 数えて、のこりの まん中に
    const [pl, pr] = tall ? [0, 0] : this.hidden(now), see = vw - pl - pr;
    if (s.lastAt && s.lastO) return cl(s.lastO.x - vw / 2, Z.x0, Math.max(Z.x0, Z.x1 - vw)); // 最後の 1人が たおれた 所
    if (bondU(s, now + s.off) >= 0 && this.bo) return cl(this.bo.x - see / 2, Z.x0, Math.max(Z.x0, Z.x1 - see)) - pl; // 絆技の 間は ボスを まん中に
    let gx = b.x + b.face * (tall ? 1.1 : pl + pr ? Math.max(2, see * 0.17) : 2) + cl(b.vx * 0.12, -1, 1) - see / 2; // よこ持ちは 自分を 後ろへ よせて、前を 広く 見せる（敵が ボタンの 下から 急に 出ない）
    if (!tall && s.ph === 'boss' && this.bo) { const X = this.bo.x; gx = cl(gx, X + 2.6 - see, X - 2.6); gx = cl(gx, b.x + 2.5 - see, b.x - 2.5); } // よこ持ちの ボス戦: ボスが 見える 所へ 要る 分だけ よせる（自分は いつも 見える）
    if (tall && s.ph === 'boss' && s.boss?.seg.w && this.bo) { const X = this.bo.x, w = s.boss.seg.w === 'neb' ? 2.8 : 1.9; gx = cl(gx, X + w - see, X - w); gx = cl(gx, b.x + 1.4 - see, b.x - 1.4); } // ★4からは たて持ちも
    return (Z.x1 - Z.x0 < see ? (Z.x0 + Z.x1 - see) / 2 : cl(gx, Z.x0, Z.x1 - see)) - pl;
  }

  // ───── 絵 ─────
  draw(dt, now) {
    const s = this.st, x = this.x, k = this.k, L = s.L, Z = L.stages[s.stage], b = s.b, t = this.see(), T = THEMES[Z.theme];
    const vw = this.W / this.u, vh = this.H / this.u, tall = this.H > this.W * 1.1, down = tall ? Math.min(0.64, 1 - cl((this.hidden(now), this.hide.up + 4), 235, this.H * 0.48) / this.H) : 0.8; // 足もとを 画面の どこに おくか（たて持ちは ボタンの 上）
    const gx = this.camX(vw, tall, now), V = { x: s.cam?.x ?? gx, y: s.cam?.y ?? 0, w: vw, h: vh };
    const foot = b.ground || s.down ? b.y : Math.max(b.y, Math.min(s.cam?.f ?? b.y, b.y + 3.2)); let gy = foot - vh * down;
    gy = cl(gy, -vh * 0.5, SIDE_H - 3 + (1 - down) * vh - vh + 0.0);
    if (!tall && Z.boss) gy = Math.min(Math.max(gy, floorAt(L, (Z.x0 + Z.x1) / 2, 0) + 0.9 - vh), b.y - 2.6); // よこ持ちの ボス戦: 高い 台に 乗っても 床まで 見える（下の 家族や ボスの 足もと）。自分の 頭も 切れない
    if (!tall && s.ph === 'boss' && s.boss?.seg.w === 'gar') gy = Math.min(floorAt(L, (Z.x0 + Z.x1) / 2, 0) + 1.25 - vh, b.y - 2.6); // ★5の よこ持ち: 空の ボスの 顔まで 見える（体力は 下に 出す）
    if (!s.cam) s.cam = { x: gx, y: gy, f: foot };
    s.cam.f = foot; s.cam.x += (gx - s.cam.x) * (1 - Math.exp(-dt / 130)); s.cam.y += (gy - s.cam.y) * (1 - Math.exp(-dt / 190));
    s.shake = Math.max(0, s.shake - dt * 0.045 - s.shake * dt * 0.004); const sh = s.shake / this.u, cx = s.cam.x + (Math.random() - 0.5) * sh, cy = s.cam.y + (Math.random() - 0.5) * sh;
    // 遠くの 景色
    const base = themeBase(Z.theme), near = (X, e = 4) => X > cx - e && X < cx + vw + e; // 画面の 近くだけ かく
    x.setTransform(1, 0, 0, 1, 0, 0);
    const cw = this.cv.width, ch = this.cv.height, px = Math.round(cx * k), py = Math.round(cy * k);
    if (!this.sky || this.sky.id !== Z.theme || this.sky.k !== k || this.sky.w !== cw || this.sky.h !== ch) { this.sky = { id: Z.theme, k, w: cw, h: ch, cv: paintSky(Z.theme, cw, ch, ch * (down + 0.05)), pit: paintPit(Z.theme, cw, Math.ceil(6 * k)) }; for (const id of Object.keys(this.layers)) if (id.replace('~', '') !== Z.theme) delete this.layers[id]; } // 前の 場面の 絵は すてる（メモリー）
    x.drawImage(this.sky.cv, 0, 0);
    const layers = (this.layers[Z.theme] ||= paintLayers(Z.theme, k)), line = Math.round((11 - cy) * k); // 地面の 線（画面の 画素）
    let full = true; for (let X = Math.floor(cx); full && X <= cx + vw; X++) full = solidAt(L, X, 11) && solidAt(L, X, 12) && solidAt(L, X, 13); // 画面の はしから はしまで 地面（その 下の 景色は 見えない）
    const under = full ? line + 2 : Math.ceil(line + (T.pit[1][0] === '#' ? 1.8 : 6) * k); // これより 下は 地面や 穴の 色で かくれる
    x.save(); x.beginPath(); x.rect(0, 0, this.cv.width, Math.max(0, under)); x.clip();
    const lean = s.leanV = T.dragon && this.q < 3 ? (s.leanV || 0) + ((s.sky?.h.lean || 0) * -0.105 - (s.leanV || 0)) * Math.min(1, dt / 140) : 0, more = Math.ceil(Math.abs(lean) * ch * 1.1); // ★5: 竜が かたむく ＝ 遠くの 景色が 回る（いちばん 軽い 絵の 時は 回さない。しるしと 鉄球で 分かる）
    for (const l of layers) { if (this.q > 2 && l !== layers[0] && l !== layers[layers.length - 1]) continue; const w = l.per * k, h = l.tall * k, X = -(((cx - Z.x0) * l.f * k + (l.go ? (now / 1000) * l.go * k : 0)) % w + w) % w, Y = Math.round(down * this.cv.height + (line - down * this.cv.height) * (0.25 + l.f * 0.7) + l.base * k - h), turn = lean && !l.fix, e = turn ? more : 0; if (turn) { x.save(); x.translate(cw / 2, line); x.rotate(lean); x.translate(-cw / 2, -line); } for (let q = X - (e ? Math.ceil(e / w) * w : 0); q < this.cv.width + e; q += w) x.drawImage(l.cv, Math.floor(q), Y, Math.ceil(w) + 1, Math.ceil(h)); if (turn) x.restore(); }
    x.restore();
    if (line < ch && !full) { x.drawImage(this.sky.pit, 0, line); const y = line + this.sky.pit.height; if (y < ch) { x.fillStyle = T.pit[2]; x.fillRect(0, y, cw, ch - y); } } // 穴の おく
    // せかい（1マス = 1）
    x.setTransform(k, 0, 0, k, -px, -py);
    if (T.storm) { this.bo = null; const B = s.boss, end = cy + vh + 1; seaBack(x, cx, vw, now, end); if (B && Math.abs((Z.x0 + Z.x1) / 2 - b.x) < 40) { const o = this.bo = bossAt(B.seg, t); nebBack(x, this.art, B, o, B.seg.y, now, B.flash); nebFoam(x, o, now); } seaFront(x, cx, vw, now, end); }
    if (cy + vh > SIDE_H) {
      const q = (this.layers[`${Z.theme}~`] ||= paintDeep(Z.theme, k)), y = Math.round((SIDE_H - 0.05) * k) - py, X0 = Math.floor(cx), X1 = Math.floor(cx + vw);
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
      if (!full) { x.beginPath(); for (let X = X0; X <= X1; X++) if (solidAt(L, X, SIDE_H - 1)) { let e = X; while (e < X1 && solidAt(L, e + 1, SIDE_H - 1)) e++; const a = Math.round(X * k) - px; x.rect(a, y, Math.round((e + 1) * k) - px - a, ch); X = e; } x.clip(); }
      for (let c = Math.floor(cx / CW); c <= Math.floor((cx + vw) / CW); c++) x.drawImage(q, Math.round(c * CW * k) - px, y);
      x.restore();
    }
    for (const l of L.lifts) if (Math.abs(l.x0 - cx - vw / 2) < vw) { const q = s.lifts.get(l.id), y = q.yy ?? liftY(l, q, t); let n = b.on === l.id && !s.down ? 1 : 0; for (const o of s.ps.values()) if (o !== s.my && o.on === l.id) n++; liftDraw(x, l, y, n, now, Z.theme); }
    x.setTransform(1, 0, 0, 1, 0, 0);
    for (let c = Math.floor(cx / CW); c <= Math.floor((cx + vw) / CW); c++) { let q = this.chunks.get(c); if (q === undefined) { q = paintChunk(L, (X) => L.stages.find((z) => X < z.x1 + 6)?.theme || 'fort', c, k); this.chunks.set(c, q); if (this.chunks.size > 5) this.chunks.delete(this.chunks.keys().next().value); } if (q) x.drawImage(q, Math.round(c * CW * k) - px, -py); }
    x.setTransform(k, 0, 0, k, -px, -py);
    if (s.stage === 0) signDraw(x, L.starts[0].x + 4.5, L.starts[0].y);
    if (base === 'cave' && cy < 0) { x.fillStyle = T.soil[1]; x.fillRect(cx - 1, cy - 1, vw + 2, 0.02 - cy + 1); }
    for (const m of L.moves) if (near(m.x0, 14)) moverDraw(x, m, moverAt(m, t), now, base);
    for (const c of L.crums) if (near(c.x0)) crumDraw(x, c, crumAt(s.crums.get(c.id), t), now, base);
    for (const q of L.springs) if (near(q.x0)) springDraw(x, q, (now - (s.springs.get(q.id) || -9e9)) / 1000, now);
    for (const r of L.rocks) { const q = s.rocks.get(r.id); if (near(q.xx ?? q.x, 5)) { let n = s.push === r.id ? 1 : 0; for (const o of s.ps.values()) if (o !== s.my && o.on === r.id && !o.away) n++; const at = rockAt(r, q, t); rockDraw(x, r, q.xx ?? at.x, at, n, now, ROCK.w, ROCK.h); } }
    for (const q of L.fires) if (near(q.x, 6)) fireDraw(x, q.x, q.y, now);
    for (const v of L.vines) if (Math.abs(v.x0 - cx - vw / 2) < vw) vineDraw(x, v, vineP(s.vines.get(v.id), t), now);
    for (const f of L.flags) if (near(f.x)) flagDraw(x, f.x, f.y, f.i <= s.flag, now);
    for (const w of L.winds) if (w.x1 > cx - 3 && w.x0 < cx + vw + 3) { const g = gustAt(w, t); for (const [X, Y] of w.poles) if (near(X)) sockDraw(x, X, Y, w, g, now); }
    for (const q of L.chests) if (near(q.x)) chestDraw(x, q.x, q.y, s.chest.has(q.i), now);
    const bolts = []; for (const z of L.bolts) if (z.x1 > cx - 3 && z.x0 < cx + vw + 3) for (const o of boltsAt(z, t)) if (near(o.x, 2)) { boltMark(x, o, now, cy - 1); if (o.on) { bolts.push(o); if (s.bolts.get(o.x) !== o.n) { s.bolts.set(o.x, o.n); const far = Math.abs(o.x - b.x); this.snd('bolt', far < 5 ? 1 : 0.5); s.shake = Math.max(s.shake, far < 4 ? 5 : 2); s.fx.dust(o.x, o.y, 0, 5); } } }
    for (const d of L.doors) if (near(d.x)) doorDraw(x, d.x, d.y, now);
    for (const q of L.items) if (!s.items.has(q.i) && near(q.x)) heart(x, q.x, q.y + Math.sin(now / 260) * 0.12, 0.42);
    if (s.goal && t > s.goal.t - 500) { const G = s.goal, up = cl((t - G.t + 500) / 700); G.k = (G.k || 0) + (G.got.size / Math.max(1, [...s.ps.values()].filter((o) => !o.away).length) - (G.k || 0)) * Math.min(1, dt / 260); poleDraw(x, G.x, G.y, GOAL.tall, 1 - (1 - up) ** 3, G.k, now); }
    const bombs = []; for (const f of s.foes.values()) if (f.seg.p && !f.dead && near(f.seg.x, 12)) { const l = bombsOf(L, f.seg, t); for (const o of l) { bombs.push([f, o]); bombMark(x, o, 1.1, now); if (o.st === 'burst' && f.boom !== f.seg.t) { f.boom = f.seg.t; this.snd('boom', 0.6); s.shake = Math.max(s.shake, 5); s.fx.pop(o.x1, o.y1 - 0.7, ['#ffd95a', '#ff8a4c', '#fff'], 8); } else if (o.st === 'fuse' && now - (f.tick || 0) > 190) { f.tick = now; this.snd('tick'); } } }
    const casts = s.sks.filter((q) => now - q.t < q.ms); for (const q of casts) if (q.own || near(q.x, 10)) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); skillTint(x, q, now - q.t, cw, ch); x.restore(); }
    bondBack(x, this, V, now, t);
    this.drawBoss(x, t, now);
    for (const f of s.foes.values()) this.drawFoe(x, f, t, now, cx, vw);
    for (const q of casts) if (near(q.o.x, 16)) skillBack(x, q, now - q.t, now, { x: q.own ? b.x : q.o.x, y: q.own ? b.y : q.o.y, floor: q.own ? b.y : q.o.y, cv: q.K.skin === 'shadow' ? this.art.hero(q.o, 'swing', 3) : null }, V);
    for (const o of s.ps.values()) if (o !== s.my && o.buf.length && !o.away) this.person(x, o, now, false);
    if (s.my) this.person(x, Object.assign(s.my, { x: b.x, y: b.y, vx: b.vx, vy: b.vy, face: b.face, act: s.act, down: s.down, dist: s.dist, sw: s.atk && { t: s.atk.t, n: s.atk.n, f: s.atk.f, k: s.atk.k, hit: s.atk.at }, hurt: s.hurtT }), now, true);
    for (const o of bolts) boltDraw(x, o, cy - 1);
    for (const [f, o] of bombs) { const hold = o.st === 'mark', p = hold && foePos(f.kind, f.seg, t); bombDraw(x, o, hold ? p.x + p.d * 0.1 : o.x, hold ? p.y - 2.15 : o.y, now); }
    if (s.boss) { const o = this.bo; if (o && s.ph === 'boss') bossShots(x, o, now, s.boss.seg.y); }
    this.drawShots(x, now);
    for (const q of casts) if (near(q.x, 16)) skillFront(x, q, now - q.t, now, V);
    if (s.back) { const u = (now - s.back.t) / 330, o = this.bo; if (u >= 1 || !o) { if (o) { s.boss.flash = now; s.boss.push = Math.sign(o.x - s.back.x) || 1; this.snd('boom', 0.7); s.fx.pop(o.x, o.y - 2, ['#fff', '#6cc8ff', '#ffe45c'], 14); } s.back = null; } else if (s.star === 5) { const tx = o.x, ty = o.y - 2.6; spearBack(x, s.back.x + (tx - s.back.x) * u, s.back.y + (ty - s.back.y) * u, Math.atan2(ty - s.back.y, tx - s.back.x)); } else shotDraw(x, s.back.x + (o.x - s.back.x) * u, s.back.y + (o.y - 2.2 - s.back.y) * u, Math.sign(o.x - s.back.x) || 1, now); } // はじき返した 火の玉
    if (T.storm) { for (const w of L.winds) if (w.x1 > cx - 1 && w.x0 < cx + vw + 1) gustDraw(x, w, gustAt(w, t), cx, cy, vw, vh, now); const g = s.wind?.g; s.slant = (s.slant || 0) + ((g?.on ? s.wind.w.d : 0) - (s.slant || 0)) * Math.min(1, dt / 160); rain(x, cx, cy, vw, vh, now, s.slant); if (g && !s.down && !s.float && s.ph !== 'win') braceSign(x, cl(b.x, cx + 1.4, cx + vw - 1.4), Math.max(cy + 2.2, b.y - 3), g, !!s.gd, now); }
    if (T.dragon) this.drawSky(x, cx, cy, vw, vh, now, t);
    if (T.dark) this.night(x, T, cx, cy, vw, vh, now, bombs);
    if (!s.fin) this.names(x, now, cx, cy); // ゴールの 文字に 重ならない ように
    for (const q of casts) if (near(q.x, 6)) { const F = q.K.form, w = (q.nw || 6) * 0.31 + 0.7, X = F === 'rush' ? (q.own ? b.x : q.o.x) : q.x; skillName(x, q, now - q.t, cl(X, cx + w, Math.max(cx + w, cx + vw - w)), Math.max(cy + 1.2, q.y - (F === 'shot' ? 4.7 : F === 'heal' || F === 'stop' || F === 'cheer' || q.K.skin === 'ship' || q.K.skin === 'train' ? 5 : 3.7))); }
    bondFront(x, this, V, now, t); s.fx.draw(x, dt);
    this.top(x, now, dt); this.thin(now, cx, cy);
  }
  // ★5: 転がる 鉄球・急降下の すじ・しるし
  drawSky(x, cx, cy, vw, vh, now, t) {
    const s = this.st, b = s.b, q = s.sky;
    for (const z of s.L.skies) if (z.x1 > cx - 1 && z.x0 < cx + vw + 1) { const h = q?.z === z ? q.h : skyAt(z, t); if (h?.k === 'tilt') for (const o of ballsAt(z, h)) if (o.x > cx - 2 && o.x < cx + vw + 2) ballDraw(x, o, h.d); }
    flyLines(x, cx, cy, vw, vh, now);
    if (!q) return;
    const h = q.h, y = Math.max(cy + 2.4, b.y - 3.3); if (q.z === s.room && h.k === 'tilt') for (const o of ballsAt(q.z, h)) ballDraw(x, o, h.d);
    if (h.k === 'tilt' && h.on) ballEdge(x, ballsAt(q.z, h), h.d, cx, cy, vw, this.u, this.btns?.put || [], now);
    diveDraw(x, h, cx, cy, vw, vh, now);
    if (!s.down && !s.float) skySign(x, cl(b.x, cx + 3.4, cx + vw - 3.4), y, h, now);
  }
  // 暗い 場面: 人・旗・火・光る 物の まわりだけ 明るい
  night(x, T, cx, cy, vw, vh, now, bombs) {
    const s = this.st, l = [], L = s.L, near = (X) => X > cx - 6 && X < cx + vw + 6;
    for (const o of s.ps.values()) if ((o === s.my || o.buf.length) && !o.away) l.push([o.x, o.y - 0.8, o === s.my ? 5.4 : 4.2]);
    for (const f of L.flags) if (near(f.x)) l.push([f.x + 0.5, f.y - 2, f.i <= s.flag ? 4 : 2.6]);
    for (const d of L.doors) if (near(d.x)) l.push([d.x, d.y - 1.6, 4.4]);
    for (const q of L.items) if (!s.items.has(q.i) && near(q.x)) l.push([q.x, q.y, 1.8]);
    for (const q of L.springs) if (near(q.x0)) l.push([q.x0 + 1, q.y, 2.6]);
    for (const r of L.rocks) { const q = s.rocks.get(r.id); if (near(q.xx ?? q.x)) l.push([(q.xx ?? q.x) + 1.5, r.y - 1.5, 3]); }
    for (const m of L.moves) if (near(m.x0)) { const q = moverAt(m, this.srv()); l.push([q.x + 1.5, q.y, 2.4]); }
    if (s.star === 3) for (const f of s.foes.values()) if (!f.dead && near(f.seg.x)) { const p = foePos(f.kind, f.seg, this.srv()); l.push([p.x, p.y - 0.8, 2.3]); } // ★3の 敵は、暗い 所でも 形が 見える
    for (const [, o] of bombs) l.push([o.x, o.y, o.st === 'burst' ? 4 : 1.6]);
    for (const q of s.shots) l.push([q.x + (q.d * q.A.fly.v * (now - q.t)) / 1000, q.y, 2]);
    this.dim = darkness(this.dim, x, T, cx, cy, vw, vh, l, L, now);
  }
  // 名前: 人や 魔物の 上に、重ならない ように つみ上げて 出す。自分は 三角の しるし
  names(x, now, cx, cy) {
    const s = this.st, put = [], free = (X, Y, w) => { for (let g = 0; g < 8; g++) { const q = put.find((p) => Math.abs(p.X - X) < (p.w + w) / 2 && Math.abs(p.Y - Y) < 0.52); if (!q) break; Y = q.Y - 0.54; } put.push({ X, Y, w }); return Y; };
    if (s.my && !s.down && !s.sks.some((q) => q.own)) youMark(x, s.my.x, free(s.my.x, Math.max(cy + 0.4, s.my.y - 2.12), 0.6), now, PCOL[s.me % 5]);
    const l = [...s.ps.values()].filter((o) => o !== s.my && o.buf.length && !o.away).sort((a, b) => b.y - a.y || a.i - b.i);
    x.font = `bold 20px ${words.font}`;
    for (const o of l) { const w = (o.nw ||= x.measureText(o.name).width / 20) * 0.42 + 0.34, Y = free(o.x, Math.max(cy + 0.4, o.y - 2.12), w); x.globalAlpha = nameAlpha(this.rows, (o.x - w / 2 - cx) * this.u, (Y - cy) * this.u); x.fillStyle = 'rgba(26,18,44,0.62)'; x.beginPath(); x.roundRect?.(o.x - w / 2, Y - 0.27, w, 0.54, 0.27); x.fill(); words(x, o.name, o.x, Y + 0.01, 0.42, PCOL[o.i % 5]); x.globalAlpha = 1; }
  }
  // とぶ 物。ブーメランは、当たるか のびきった 所から 手に もどる（もどりは 見た目だけ）
  drawShots(x, now) {
    const s = this.st, back = (s.backs ||= new Map()), last = new Map(); for (const q of s.shots) last.set(q.o, q);
    s.shots = s.shots.filter((q) => { const on = now - q.t < q.A.fly.life; if (!on && last.get(q.o) === q && this.swing(q.o).cat === 'boomerang') back.set(q.o, { k: q.k, t: now, x0: q.hx ?? q.x + (q.d * q.A.fly.v * q.A.fly.life) / 1000, y0: q.y }); return on; });
    for (const q of s.shots) { const G = this.swing(q.o); q.last = last.get(q.o) === q; if (q.last) back.delete(q.o); drawShot(x, G, q, q.x + (q.d * q.A.fly.v * (now - q.t)) / 1000, q.y, now - q.t, G.cat === 'boomerang' ? this.art.boomerang(G.id) : null); }
    for (const [o, q] of back) { const u = (now - q.t) / BACK_MS, G = this.swing(o); if (u >= 1 || o.down || o.away) { back.delete(o); continue; } drawBack(x, G, q, u, o.x + o.face * 0.4, o.y - 0.75, this.art.boomerang(G.id)); }
  }
  person(x, o, now, me) {
    const s = this.st, X = o.x, Y = o.y;
    if (me ? s.float : o.act === 5 && !o.down) { const c = this.art.hero(o, 'idle', 0); orbDraw(x, X, Y, 0, now, c); return; }
    if (o.down) { const c = this.art.hero(o, 'idle', 0); orbDraw(x, X, Y, (now - o.down) / DOWN[s.star - 1], now, c); return; }
    const T1 = this.srv(); if (T1 < s.cheer) cheerOn(x, X, Y, s.buffC?.cheer || HUES.gold, s.cheer - T1, now, o.i);
    const sk = s.sks.find((q) => q.o === o && now - q.t < (q.K.form === 'rush' ? q.ms - 200 : Math.max(q.busy, 420))), ride = sk && (sk.K.skin === 'train' || sk.K.skin === 'ship');
    if (sk) { // 技の かまえ（電車の 技は、屋根に 乗る）
      const u = (now - sk.t) / 420, c = this.art.hero(o, ride && u > 1 ? 'idle' : 'swing', ride ? (u > 1 ? 0 : 1) : sk.K.form === 'rush' ? 5 : sk.K.form === 'combo' ? Math.floor((now - sk.t) / 48) % 6 : u < 0.45 ? 1 : u < 0.6 ? 3 : 5), up = ride ? 1.68 * Math.min(1, u * 3) : sk.K.form === 'rush' ? 0 : Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.35;
      if (!ride) shadow(x, X, Y - 0.02, 0.5); putHero(x, c, X, Y - up, o.face, { rot: sk.K.form === 'rush' && u > 0.5 ? 0.14 * o.face : 0, sx: u < 0.12 ? 1.12 : 1, sy: u < 0.12 ? 0.88 : 1 }); return;
    }
    // 攻撃の 構え・体の 動き・光は 武器と 何回目かで ちがう（render/famact-swing.js）。5回目の 後は 腰を 落として 息を つく（この 間は 攻撃が 出ない）
    const no = o.sw?.k || 1, big = no >= COMBO5.n, ago = o.sw ? now - o.sw.t : 1e9, len = o.A.cd * (big ? 1.2 : 0.95), sw0 = ago < len ? ago / len : 1, tired = big && ago >= len && ago < o.A.cd + COMBO5.rest;
    const G = this.swing(o), sw = sw0 < 1 && o.sw.hit ? swingU(G.cat, no, sw0, (o.sw.hit - o.sw.t) / len, now - o.sw.hit) : sw0, S = sw < 1 ? swingBody(G.cat, no, sw) : null, gone = G.cat === 'boomerang' && !S && (s.backs?.has(o) || s.shots.some((q) => q.o === o)); // gone … ブーメランが とんで いる 間は 手に 無い
    const act = o.act === 7 ? (Math.abs(o.vx) > 0.4 ? 'run' : 'idle') : o.act >= 1 ? 'run' : 'idle', i = act === 'run' ? (o.act === 4 ? Math.floor(now / 110) % 8 : o.act === 6 ? 2 : o.act === 1 || o.act === 7 ? Math.floor(o.dist * 2.7) % 8 : o.act === 2 ? 2 : 0) : Math.floor(now / 160 + o.i * 3) % 8, c = S ? this.art.atk(o, G.cat, no, S.pose) : this.art.hero(o, act, gone && act === 'idle' ? 0 : i, true, gone);
    let sx = 1, sy = 1, rot = 0; if (me) { const q = (now - s.land) / 150; if (q < 1) { const e = Math.sin(q * Math.PI) * 0.16; sx = s.pop === 'up' ? 1 - e : 1 + e; sy = s.pop === 'up' ? 1 + e : 1 - e; } }
    if (o.act === 2) rot = -0.1 * o.face; else if (o.act === 3) rot = 0.09 * o.face; else if (o.act === 4) rot = 0.2; else if (o.act === 6) rot = Math.sin(now / 150 + o.i) * 0.1;
    let fx = 0, fy = 0; if (S) { rot += o.face * S.rot; fx = o.face * S.dx; fy = S.dy; } else if (tired) { sy *= 0.91 + Math.sin(now / 70) * 0.02; sx *= 1.06; rot += 0.13 * o.face; }
    if (o.hurt && now - o.hurt < 260) rot = -0.4 * o.face; if (me && now - s.blown < 80) rot = s.wind ? s.wind.w.d * (0.35 + Math.sin(now / 60) * 0.12) : 0;
    const blink = me && now < s.inv && now > s.start + 1600 ? (Math.floor(now / 70) % 2 ? 0.35 : 1) : 1;
    if (o.act < 2 || o.act === 4 || o.act === 7) shadow(x, X, Y - 0.02, 0.5);
    const hand = S && gripAt(c, { dx: S.dx, dy: S.dy, rot: rot * o.face });
    if (S) drawSwing(x, G, no, sw, X, Y, o.face, hand, false);
    putHero(x, c, X + fx, Y + fy, o.face, { sx, sy, rot, a: blink });
    if (o.act === 7) { const j = me ? s.just : o.just, p = me ? s.bump : o.bump; shieldDraw(x, X - (now - (p || 0) < 120 ? o.face * 0.14 : 0), Y, o.face, me ? s.sh : 1, me && !s.sharp ? 999 : now - (me ? s.gd : (o.gdAt ||= now)), now, GUARD.just); if (now - (j || 0) < 320) { const u = (now - j) / 320; x.globalAlpha = 1 - u; x.strokeStyle = '#fff6b8'; x.lineWidth = 0.4 * (1 - u) + 0.05; x.beginPath(); x.arc(X + o.face * 0.8, Y - 0.95, 0.6 + u * 3.2, 0, 7); x.stroke(); star(x, X + o.face, Y - 0.95, 2.6 * (1 - u), u, '#fff', 4, 0.16); x.globalAlpha = 1; } } else o.gdAt = 0;
    if (me && now < s.broke) dizzy(x, X, Y - 1.75, now);
    if (T1 < s.wall) wallOn(x, X, Y, s.buffC?.guard || HUES.light, s.wall - T1, now);
    if (tired) for (let i = 0; i < 2; i++) { const u = (ago / 420 + i * 0.5) % 1; x.globalAlpha = (1 - u) * 0.75; x.fillStyle = '#fff'; x.beginPath(); x.arc(X + o.face * (0.5 + u * 0.45), Y - 1.02 - u * 0.25, 0.06 + u * 0.1, 0, 7); x.fill(); x.globalAlpha = 1; } // ふう（締めの 後の ひと息）
    if (S) drawSwing(x, G, no, sw, X, Y, o.face, hand, true);
  }
  drawFoe(x, f, t, now, cx, vw) {
    const K = foeLook(f.kind, this.st.star);
    if (f.dead) { const u = (now - f.dead) / 420; if (u < 1 && f.die) { const c = this.art.mon(K.art, MF.hurt, K.tall, true, K.tint); if (c) putMon(x, c, f.die.x + f.die.d * u * 3.2, f.die.y - Math.sin(u * 2.4) * 1.6, f.die.d, { rot: f.die.d * u * 7, a: 1 - u, sx: 1 - u * 0.4, sy: 1 - u * 0.4, white: u < 0.2 ? this.art.white(c) : null }); } return; }
    const p = foePos(f.kind, f.seg, t), X = p.x + f.ox, Y = p.y + f.oy; if (X < cx - 2 || X > cx + vw + 2) return;
    const hitU = (now - f.flash) / 240, i = hitU < 1 ? MF.hurt : Math.floor(now / 130 + f.id) % IDLE, c = this.art.mon(K.art, i, K.tall, true, K.tint);
    if (K.elite) { const g = x.createRadialGradient(X, Y - K.tall * 0.45, 0.2, X, Y - K.tall * 0.45, K.tall * 0.95); g.addColorStop(0, 'rgba(255,90,70,0.5)'); g.addColorStop(1, 'rgba(255,60,60,0)'); x.globalAlpha = 0.75 + Math.sin(now / 160) * 0.25; x.fillStyle = g; x.fillRect(X - K.tall, Y - K.tall * 1.45, K.tall * 2, K.tall * 1.6); x.globalAlpha = 1; words(x, '強敵', X, Y - K.tall - 0.45, 0.55, '#ff9a7a'); }
    if (K.move === 'fly') { if (f.floor === undefined || f.fx !== Math.floor(X)) { f.fx = Math.floor(X); f.floor = Math.floor(f.seg.y); while (f.floor < SIDE_H && !cellAt(this.st.L, Math.floor(X), f.floor)) f.floor++; } if (f.floor < SIDE_H) shadow(x, X, f.floor - 0.02, 0.42); } else shadow(x, X, f.seg.y - 0.02, 0.5);
    if (!c) { stub(x, X, Y, p.d, K.w, K.h, hitU < 0.42); return; } // 絵が まだ: 当たる 大きさの 形
    const hop = K.move === 'walk' && !p.kb && !f.seg.z ? Math.abs(Math.sin(p.step * 4.2)) : 0, air = p.air || 0, sq = air < 0 ? Math.max(0, -air - 0.45) * 0.5 : air > 0 && air < 1 ? -0.14 * Math.sin(air * Math.PI) : 0, throwU = f.seg.p ? (t - f.seg.t) / 900 : 9; // はねる 前に しゃがむ・なげる 前に のけぞる
    const pose = { rot: K.move === 'walk' ? Math.sin(p.step * 4.2) * 0.07 : 0, sx: 1 + sq, sy: (1 + hop * 0.05) * (1 - sq), ...(K.move === 'stand' ? { rot: throwU < 1 ? -0.22 * throwU * p.d : throwU < 1.25 ? 0.25 * p.d : 0 } : f.seg.z ? { rot: Math.sin(now / 130) * 0.12 } : null) };
    if (this.st.star === 3 && hitU >= 0.42) putMon(x, this.art.rim(c), X, Y - hop * 0.13, p.d, pose);
    putMon(x, c, X + (hitU < 0.4 ? Math.sin(now / 9) * 0.08 : 0), Y - hop * 0.13, p.d, { ...pose, white: hitU < 0.42 ? this.art.white(c) : null });
    if (f.seg.z) dizzy(x, X, Y - K.tall - 0.05, now); else if (K.guard) guardArc(x, X, Y - 1, p.d, (now - (f.ward || 0)) / 260);
  }
  drawBoss(x, t, now) {
    const s = this.st, B = s.boss; if (B?.seg.w) { this.drawHigh(x, t, now); return; } this.bo = null;
    if (!B) return;
    const o = this.bo = bossAt(B.seg, t), hitU = (now - B.flash) / 200, rest = B.seg.m === 'rest';
    o.mouth = bossMouth(s.star);
    if (s.cues?.length && s.cueT === B.seg.t) { const u = t - B.seg.t; while (s.cues.length && u >= s.cues[0][0]) { const c = s.cues.shift(); this.snd(c[1]); s.shake = Math.max(s.shake, c[2]); if (c[1] === 'boom') { s.fx.dust(o.x - 1.4, B.seg.y, 1, 5); s.fx.dust(o.x + 1.4, B.seg.y, -1, 5); } } }
    if (s.ph === 'boss') { o.y0 = B.seg.y; const u = t - B.seg.t; if (B.seg.m === 'stomp' && u < BOSS.stomp.wind + BOSS.stomp.air) o.land = { x: B.seg.to, k: cl(u / (BOSS.stomp.wind + BOSS.stomp.air)) }; bossMarks(x, { ...o, y: B.seg.y }, now); }
    const f = o.pose === 'down' ? MF.down : o.pose === 'wind' ? MF.wind : o.pose === 'hit' ? MF.hit : o.pose === 'air' ? MF.wind : Math.floor(now / 170) % IDLE, c = this.art.mon(bossArt(s.star), f, BOSS.tall);
    if (o.pose !== 'down' || now - (s.winAt || now) < 3900) shadow(x, o.x, B.seg.y - 0.02, 2.4 - Math.min(1, (B.seg.y - o.y) / 6));
    if (!c && o.pose !== 'down') stub(x, o.x, o.y, o.d, BOSS.w, BOSS.h, hitU < 0.5); // 絵が まだ
    let sx = 1, sy = 1, a = 1, X = o.x; if (o.pose === 'wind') { X += Math.sin(now / 22) * 0.07 * o.k; sy = 1 - 0.13 * o.k; sx = 1 + 0.09 * o.k; } else if (o.pose === 'air') { sy = 1.07; sx = 0.95; } else if (B.seg.m === 'stomp' && o.pose === 'hit') { const e = Math.sin(o.k * Math.PI) * 0.2; sy = 1 - e; sx = 1 + e; }
    if (hitU < 1) X += (B.push || 1) * 0.1 * (1 - hitU);
    if (o.pose === 'down') { const u = now - (s.winAt || now); X += Math.sin(now / 25) * 0.1; a = u > 3400 ? Math.max(0, 1 - (u - 3400) / 900) : 1; if (u < 3600 && now - (s.popAt || 0) > 190) { s.popAt = now; s.fx.pop(o.x + (Math.random() - 0.5) * 3.6, o.y - Math.random() * 4.8, ['#ffd95a', '#ff8a4c', '#fff'], 9); this.snd('kill', 0.5); s.shake = Math.max(s.shake, 4); } }
    if (c) putMon(x, c, X, o.y, o.d, { sx, sy, a, white: hitU < 0.5 ? this.art.white(c) : null, wa: 0.32 });
    if (o.pose === 'wind' && s.ph === 'boss') edgeSign(x, X, Math.max(o.y - BOSS.tall - 0.35, (s.cam?.y ?? -9) + 2.6), B.seg.m === 'fire' || B.seg.m === 'tail', o.k, now, this.vis(now));
    if (rest && B.seg.z) dizzy(x, o.x + o.d * 0.6, o.y - BOSS.tall * 0.86, now);
    if (rest && !B.seg.z && s.ph === 'boss') for (let i = 0; i < 2; i++) { const u = (now / 900 + i * 0.5) % 1; x.globalAlpha = (1 - u) * 0.8; x.fillStyle = '#e8f6ff'; x.beginPath(); x.arc(o.x + o.d * (1.5 + u), o.y - 4.4 - u * 0.7, 0.16 + u * 0.24, 0, 7); x.fill(); x.globalAlpha = 1; } // ふう…（ひと休み）
  }
  vis(now) { const [l, r] = this.H > this.W * 1.1 ? [0, 0] : this.hidden(now), x = this.st.cam?.x ?? 0; return [x + l, x + this.W / this.u - r]; } // 見える はば（よこ持ちは ボタンの 所を のぞく）
  // ★4からの ボス（絵は render/famact-storm.js。橋の うしろの 分は draw の はじめに かいて ある）
  drawHigh(x, t, now) {
    const s = this.st, B = s.boss, gar = B.seg.w === 'gar', o = gar ? (this.bo = bossAt(B.seg, t)) : (this.bo ||= bossAt(B.seg, t));
    if (s.cues?.length && s.cueT === B.seg.t) { const u = t - B.seg.t; while (s.cues.length && u >= s.cues[0][0]) { const c = s.cues.shift(); this.snd(c[1]); s.shake = Math.max(s.shake, c[2]); if (c[1] === 'boom' && ['bite', 'axe', 'fall'].includes(B.seg.m)) { s.fx.dust(o.x - 1.4, B.seg.y, 1, 6); s.fx.dust(o.x + 1.4, B.seg.y, -1, 6); } } }
    if (o.pose === 'down') { const u = now - (s.winAt || now); if (u < 3000 && now - (s.popAt || 0) > 190) { s.popAt = now; s.fx.pop(o.x + (Math.random() - 0.5) * 4.4, B.seg.y - Math.random() * 3.4, ['#9fe8ff', '#ffe45c', '#fff'], 9); this.snd('kill', 0.5); s.shake = Math.max(s.shake, 4); } }
    if (gar) garDraw(x, this.art, B, o, B.seg.y, now, { cx: s.cam.x, cy: s.cam.y, vw: this.W / this.u, vis: this.vis(now), bar: this.barB ? s.cam.y + this.barB / this.u : 0, boss: s.ph === 'boss', flash: B.flash, winAt: s.winAt }); else nebFront(x, this.art, B, o, B.seg.y, now, { cx: s.cam.x, cy: s.cam.y, vw: this.W / this.u, vis: this.vis(now), boss: s.ph === 'boss', flash: B.flash });
  }
  // 上に 出す 物（ハート・ボスの 体力・知らせ）
  // 敵や 攻撃が ボタンの 下に ある 間、その ボタンを うすく する
  thin(now, cx, cy) {
    if (now - (this.thinT || 0) < 120 || !this.btns) return; this.thinT = now;
    const s = this.st, t = this.srv(), l = [];
    for (const f of s.foes.values()) if (!f.dead) { const p = foePos(f.kind, f.seg, t); l.push([p.x + f.ox, p.y + f.oy - 0.7, 0.8]); } if (this.bo && s.ph === 'boss') { for (const q of this.bo.hurt) if (q.x1 - q.x0 < 4) l.push([(q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, 0.8]); }
    this.btns.thin(l.map(([X, Y, r]) => [(X - cx) * this.u, (Y - cy) * this.u, r * this.u]));
  }
  top(x, now, dt) {
    const s = this.st, big = this.H > this.W ? 1 : cl(this.H / 540, 1, 1.7), r = this.r * big, W = this.W / big, H = this.H / big; x.setTransform(r, 0, 0, r, 0, 0); // PC の 大きな 画面では 字も 大きく
    const top = (this.safeT ??= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-t')) || 0) + 10;
    let Y = top + 12, right = 0; for (const o of [s.my, ...[...s.ps.values()].filter((q) => q !== s.my && !q.away)]) { if (!o) continue; const me = o === s.my, z = me ? 9 : 6, hp = me ? s.hp : o.hp; words(x, o.name, 12, Y, me ? 15 : 12, PCOL[o.i % 5], 'left'); x.font = `bold 20px ${words.font}`; const w = x.measureText(o.name).width * (me ? 15 : 12) / 20 + 24; const gap = Math.min(z * 2.5, (W - (me ? 96 : 20) - w) / o.max); for (let i = 0; i < o.max; i++) heart(x, w + i * gap + 4, Y, z * (me && i === hp && now - s.hurtT < 200 ? 1.4 : 1), i < hp); right = Math.max(right, w + o.max * gap + 4); Y += me ? 25 : 19; }
    this.rows = { w: right * big, h: (Y - 10) * big }; // ハートの 列の 大きさ（names で つかう）
    if (s.my && !this.game.input.touch) { const w = 92, full = s.gp >= GAUGE.max; words(x, '技', 20, Y + 2, 14, full ? '#ffe45c' : '#fff'); x.fillStyle = '#241a2e'; x.fillRect(34, Y - 5, w + 4, 13); x.fillStyle = '#4a4266'; x.fillRect(36, Y - 3, w, 9); x.fillStyle = full && Math.floor(now / 200) % 2 ? '#fff6b8' : '#ffb52e'; x.fillRect(36, Y - 3, (w * s.gp) / GAUGE.max, 9); words(x, full ? 'V：使える！' : 'V', 138, Y + 2, 12, full ? '#ffe45c' : '#fff', 'left'); Y += 22; } // PC は ボタンが ないので ここに ゲージ
    let by = Math.max(H * 0.2, Y + 40); // 知らせの 帯は、ハートと ボスの 体力の 下
    if (s.boss && (s.ph === 'boss' || (s.ph === 'win' && now - s.winAt < 2600))) { const B = s.boss, w = Math.min(420, W - 40), X = (W - w) / 2, low = H <= W && B.seg.w === 'gar', y = low ? H - (this.safeB ??= parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-b')) || 0) - 34 : Math.max(H > W ? Y + 12 : 0, H > W ? top + 78 : top + 18); this.barB = low ? 0 : (y + 23) * big; if (!low) by = Math.max(by, y + 66); B.show = B.show === undefined ? 0 : B.show + (B.hp - B.show) * Math.min(1, dt / 160); words(x, B.name, W / 2, y - 4, 15, '#ffd0c0'); x.fillStyle = '#241a2e'; x.fillRect(X - 3, y + 7, w + 6, 16); x.fillStyle = '#5a3344'; x.fillRect(X, y + 10, w, 10); x.fillStyle = '#ffe9a0'; x.fillRect(X, y + 10, w * cl(B.show / B.max), 10); x.fillStyle = B.hp > B.max / 2 ? '#ff6a4d' : '#ff3b6b'; x.fillRect(X, y + 10, w * cl(Math.min(B.hp, B.show) / B.max), 10); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(X, y + 10, w * cl(Math.min(B.hp, B.show) / B.max), 3); if (s.ph === 'boss') { bondBar(x, this, now, W / 2, low ? y - 26 : y + 29, Math.min(300, w), low); if (!low) by = Math.max(by, y + 84); } }
    if (s.my && now - s.usedT < 420) { x.globalAlpha = (1 - (now - s.usedT) / 420) * 0.4; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } else if (now - s.just < 130) { x.globalAlpha = 0.28; x.fillStyle = '#fffbe0'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } // 技・はじき返した 時の 光
    if (now - s.red < 300) { x.globalAlpha = (1 - (now - s.red) / 300) * 0.33; x.fillStyle = '#ff2438'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (s.lastAt && s.ph !== 'win') { const u = cl((now - s.lastAt) / LAST_SLOW), g = x.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * (0.62 - 0.3 * u), W / 2, H * 0.5, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(16,6,28,0)'); g.addColorStop(1, 'rgba(16,6,28,.94)'); x.fillStyle = g; x.fillRect(0, 0, W, H); if (u < 0.12) { x.globalAlpha = 0.6 * (1 - u / 0.12); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } } else if (s.down) { const L = [...s.ps.values()].filter((q) => q !== s.my && !q.down && q.hp > 0), lost = L.length && L.every((q) => q.away) && L.find((q) => now - q.away < WAIT_MS); words(x, lost ? `${lost.name}の通信がもどるのを待っている` : '家族が光の玉にさわると、復活する', W / 2, H * 0.3, Math.min(17, W / 21), '#fff3a0'); words(x, String(Math.max(1, Math.ceil((DOWN[s.star - 1] - (now - s.down)) / 1000))), W / 2, H * 0.3 + 34, 30, '#fff'); }
    const b = s.ban; if (b && !s.fin && now - b.at < b.ms) { const u = (now - b.at) / b.ms, e = u < 0.1 ? u * 10 : u > 0.88 ? (1 - u) / 0.12 : 1; x.globalAlpha = cl(e); x.fillStyle = 'rgba(20,14,40,.55)'; x.fillRect(0, by - 36, W, b.sub ? 86 : 66); words(x, b.t, W / 2 + (1 - Math.min(1, u * 9)) * 60, by - 4, Math.min(30, W / 12), '#ffe45c'); if (b.sub) words(x, b.sub, W / 2, by + 28, Math.min(17, W / 20), '#fff'); x.globalAlpha = 1; }
    if (s.ph === 'win') { const u = now - (s.winAt ??= now); if (u > 900 && (u < GOAL.wait || s.fin)) { const z = Math.min(1, (u - 900) / 260); words(x, s.fin ? (s.goal.got.size > 1 ? 'みんなでゴール！' : 'ゴール！') : '勝利！', W / 2, (s.fin ? Math.max(H * 0.19, H > W ? Y + 38 : 0) : H * 0.33), Math.min(56, W / (s.fin ? 9 : 7)) * (z < 1 ? 0.5 + z * 0.65 : 1), '#ffe45c'); const q = Math.round(s.ms / 1000); words(x, `タイム ${Math.floor(q / 60)}分${String(q % 60).padStart(2, '0')}秒`, W / 2, (s.fin ? Math.max(H * 0.19, H > W ? Y + 38 : 0) : H * 0.33) + (s.fin ? 40 : 52), Math.min(20, W / 18), '#fff'); for (let i = 0; i < 26; i++) { const a = (i * i * 37.7 + i * 91 + u * (0.05 + (i % 5) * 0.012)) % (H + 40); star(x, (i * i * 23.3 + i * 67) % W + Math.sin(u / 300 + i) * 14, a - 20, 6 + (i % 3) * 3, u / 300 + i, ['#ffe45c', '#ff8aa5', '#8fe0ff', '#a6f08a'][i % 4], 5, 0.45); } } }
    bondCall(x, this, now, this.srv(), W, H);
    if (s.wipe) { const u = (now - s.wipe) / 420; if (u >= 1) s.wipe = null; else { x.fillStyle = '#120d24'; x.globalAlpha = 1 - u; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
    if (now - s.start < 12000 && s.stage === 0 && s.tries < 2) { const pc = !this.game.input.touch, i = Math.min(3, Math.floor((now - s.start) / 3000)), y = H * (H > W ? 0.72 : 0.62), l = ['人数が少ないほど、ハートが多い', ...(pc ? ['左右：動く　Z：攻撃　X：ジャンプ', 'C：防御　攻撃の直前に押すと、はじき返す', 'V：技　ゲージが満タンで使える'] : ['防御：前からの攻撃を受け止める', '攻撃の直前に防御を押すと、はじき返す', '技：ゲージが満タンになると使える'])][i], z = Math.min(16, W / 20); x.font = `bold 20px ${words.font}`; words(x, l, W / 2, pc ? y : clearY(this.btns?.put || [], this.W, this.H, y * big, (x.measureText(l).width * z * big) / 20, z * 1.4 * big) / big, z, '#fff'); } // 遊び方（4枚が じゅん番に）
  }
}
