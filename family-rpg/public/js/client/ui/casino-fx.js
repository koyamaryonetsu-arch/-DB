// 第50回 N5: カジノの 当たりの 演出（スロット・ルーレット・ポーカー・すごろく場で つかう）
//   celebrate(game, { level, title, sub }) … 画面の 上に コインの 雨・光・大きな 文字を 出す
//     level: 'tiny'（光るだけ）・'small'（当たり！ 約1びょう）・'big'（大当たり！ 約2びょう）・'mega'（超大当たり！）・'jackpot'（いちばん 上だけの 金色。約2.6びょう）
//     at: 文を 出す 所（省くと まどの 文の らん .cs-msg）。その らんの 上に ぴったり 出して、出ている 間は 下の 文を かくす
//         → 題が ボタン・絵・おなじ 文に かさならない（第141回）。らんが ない まどでは 画面の まん中より すこし 上
//   タップを じゃましない（pointer-events: none）。つぎの 勝負を はじめると stopFx() で すぐ 消える
//   casinoSfx(game, id) … カジノだけの 音（audio.js の tone・noise で その場で 作る）
import { el } from './dom.js';

const DUR = { tiny: 700, small: 1100, big: 2100, mega: 2600, jackpot: 2600 };
const COINS = { tiny: 0, small: 14, big: 44, mega: 72, jackpot: 96 };
let cur = null;

// 第141回: 当たりの 段は 倍率だけで きまる（スロット・ポーカー・ルーレット・ダブルアップ とも おなじ）
//   ×3〜 … small / ×9〜 … big / ×30〜 … mega / ×100〜 … jackpot（7が3つ・ファイブカード・ロイヤルストレートフラッシュ だけ）
export function winTier(mult) {
  if (mult >= 100) return 'jackpot';
  if (mult >= 30) return 'mega';
  if (mult >= 9 - 1e-9) return 'big';
  if (mult > 1) return 'small';
  return 'tiny';
}
// 当たりの 大きさ（かけた 数の 何倍 もどったか）→ level
export function winLevel(ratio, { big = 4, jackpot = 20 } = {}) {
  if (ratio >= jackpot) return 'jackpot';
  if (ratio >= big) return 'big';
  if (ratio > 1) return 'small';
  return 'tiny';
}

export function stopFx() {
  if (!cur) return;
  cur.end();
  cur = null;
}

export function celebrate(game, { level = 'small', title = '', sub = '', sound = true, at = null } = {}) {
  stopFx();
  ensureFxStyle();
  const ui = document.getElementById('ui');
  if (!ui) return;
  const dur = DUR[level] || DUR.small;
  const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const cv = el('canvas', { class: 'cfx-cv' });
  const layer = el('div', { class: `cfx cfx-${level}`, 'aria-hidden': 'true' });
  const top = level === 'jackpot', huge = top || level === 'mega';
  if (top) layer.append(el('div', { class: 'cfx-veil' })); // まわりを 暗くして 金色を 目立たせる
  if (huge) layer.append(el('div', { class: 'cfx-rays' }));
  if (level === 'big' || huge) layer.append(el('div', { class: 'cfx-flash' }));
  layer.append(cv);
  const banner = title ? el('div', { class: 'cfx-banner' }, el('div', { class: 'cfx-title', text: title }), sub ? el('div', { class: 'cfx-sub', text: sub }) : '') : null;
  if (banner) layer.append(banner);
  layer.style.setProperty('--cfx-dur', `${dur}ms`);
  ui.append(layer);
  const panel = ui.querySelector('.casino-panel');
  const said = banner ? at || panel?.querySelector('.cs-msg:not(.sg-msg)') : null;
  if (said) placeBanner(layer, banner, said, title, sub);
  // 光の まん中は 台の 絵（スロット・カード・円ばん）。ない まどでは 画面の まん中より すこし 上
  const pic = panel?.querySelector('.cs-reels, .pk-cards, .rl-wheel');
  if (pic) {
    const a = pic.getBoundingClientRect(), b = layer.getBoundingClientRect();
    if (a.width && b.width) { layer.style.setProperty('--cfx-x', `${((a.left + a.width / 2 - b.left) / b.width) * 100}%`); layer.style.setProperty('--cfx-y', `${((a.top + a.height / 2 - b.top) / b.height) * 100}%`); }
  }
  const lightCls = level === 'tiny' ? '' : `cfx-lights-${level}`;
  if (panel && lightCls) panel.classList.add(lightCls);
  if (sound) playWinSound(game, level);

  // コインの 雨（キャンバス 1まい。こまかさは 画面の 大きさ そのまま・dpr は 1）
  const w = (cv.width = Math.max(1, Math.round(layer.clientWidth || innerWidth)));
  const h = (cv.height = Math.max(1, Math.round(layer.clientHeight || innerHeight)));
  const ctx = cv.getContext('2d');
  const n = calm ? Math.round(COINS[level] / 4) : COINS[level];
  const sz = Math.max(14, Math.min(28, Math.round(Math.min(w, h) / 22)));
  const ps = [];
  for (let i = 0; i < n; i++) {
    // 大きな 当たりは 左右の 下から ふきあがる ぶんも（いちばん 上は 金と 赤の 紙ふぶき つき）
    if (huge && i % 2 === 0) {
      const left = i % 4 === 0, up = 0.75 + Math.random() * 0.5;
      ps.push({ x: left ? -sz : w + sz, y: h * 0.86, vx: (left ? 1 : -1) * w * (0.00022 + Math.random() * 0.00034), vy: -up * Math.sqrt(h) * 0.036, t0: Math.random() * dur * 0.45, spin: Math.random() * 6, vs: 0.01 + Math.random() * 0.02, s: sz * (0.8 + Math.random() * 0.5) });
      continue;
    }
    const burst = top && i % 3 === 0; // まん中から はじける ぶんも
    const a = Math.random() * Math.PI * 2;
    const sp = 0.35 + Math.random() * 0.55;
    ps.push(burst
      ? { x: w / 2, y: h * 0.42, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.45, t0: Math.random() * 200, spin: Math.random() * 6, vs: 0.01 + Math.random() * 0.02, s: sz * (0.8 + Math.random() * 0.5) }
      : { x: Math.random() * w, y: -sz - Math.random() * h * 0.5, vx: (Math.random() - 0.5) * 0.08, vy: 0.18 + Math.random() * 0.22, t0: Math.random() * dur * 0.35, spin: Math.random() * 6, vs: 0.006 + Math.random() * 0.012, s: sz * (0.7 + Math.random() * 0.6) });
  }
  const spark = Array.from({ length: n ? Math.round(n / 3) : 0 }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.8, t0: Math.random() * dur * 0.8, s: 2 + Math.random() * 3 }));
  const conf = top && !calm ? Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * w, y: -20 - Math.random() * h * 0.7, vx: (Math.random() - 0.5) * 0.05, vy: 0.2 + Math.random() * 0.2, a: Math.random() * 6, k: 0.004 + Math.random() * 0.006, c: ['#ffd84a', '#fff2b0', '#ff5a72', '#ffb02a'][i % 4], s: 6 + Math.random() * 6 })) : [];
  const sprite = coinSprite();
  const t0 = performance.now();
  let raf = 0, placed = 0;
  const frame = (now) => {
    const t = now - t0;
    // このあと ボタンが かわって らんが うごいても、題は ついて いく
    if (said && now - placed > 120) { placed = now; placeBanner(layer, banner, said, title, sub); }
    ctx.clearRect(0, 0, w, h);
    const fade = Math.min(1, Math.max(0, (dur - t) / 350));
    ctx.globalAlpha = fade;
    for (const p of ps) {
      const tt = t - p.t0;
      if (tt < 0) continue;
      const x = p.x + p.vx * tt;
      const y = p.y + p.vy * tt + 0.00045 * tt * tt;
      if (y > h + p.s) continue;
      const sx = Math.abs(Math.cos(p.spin + tt * p.vs)); // くるくる まわる（よこはばが かわる）
      ctx.drawImage(sprite, x - (p.s * sx) / 2, y - p.s / 2, Math.max(1, p.s * sx), p.s);
    }
    for (const f of conf) {
      const y = f.y + f.vy * t;
      if (y < -20 || y > h + 20) continue;
      ctx.fillStyle = f.c;
      const sw = f.s * Math.abs(Math.cos(f.a + t * f.k)) + 1;
      ctx.fillRect(f.x + f.vx * t + Math.sin(f.a + t * 0.002) * 14 - sw / 2, y, sw, f.s * 0.62);
    }
    // キラキラ
    ctx.fillStyle = '#fff8d0';
    for (const s of spark) {
      const k = (t - s.t0) / 400;
      if (k < 0 || k > 1) continue;
      const r = s.s * Math.sin(k * Math.PI);
      ctx.fillRect(s.x - r * 2, s.y - 0.75, r * 4, 1.5);
      ctx.fillRect(s.x - 0.75, s.y - r * 2, 1.5, r * 4);
    }
    ctx.globalAlpha = 1;
    if (t < dur) raf = requestAnimationFrame(frame);
    else me.end();
  };
  const me = {
    end() {
      cancelAnimationFrame(raf);
      layer.remove();
      said?.classList.remove('cfx-said');
      if (panel && lightCls) panel.classList.remove(lightCls);
      if (cur === me) cur = null;
    },
  };
  cur = me;
  raf = requestAnimationFrame(frame);
  return me;
}

// 題を 文の らんの 中に おさめる（字の 大きさは らんの はばと 高さから きめる）
function placeBanner(layer, banner, said, title, sub) {
  const a = said.getBoundingClientRect(), b = layer.getBoundingClientRect();
  if (!a.width || !a.height || !b.width) return;
  const k = layer.clientWidth / b.width; // 画面ごと 大きさを かえている ときも ずれない
  const w = a.width * k, h = a.height * k;
  const len = (t) => [...t].reduce((n, c) => n + (c.charCodeAt(0) < 128 ? 0.55 : 1), 0);
  const fit = (t, hh, max) => Math.max(11, Math.min(max, hh, w / (len(t) + 1.2)));
  const ts = fit(title, sub ? h * 0.52 : h * 0.8, 64);
  banner.classList.add('at');
  Object.assign(banner.style, { left: `${(a.left - b.left) * k}px`, top: `${(a.top - b.top) * k}px`, width: `${w}px`, height: `${h}px` });
  banner.children[0].style.fontSize = `${ts}px`;
  if (sub) banner.children[1].style.fontSize = `${fit(sub, h * 0.24, 24)}px`;
  said.classList.add('cfx-said');
}

// 金の コイン（1回だけ 作る）
let spriteCv = null;
function coinSprite() {
  if (spriteCv) return spriteCv;
  const S = 32;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(S * 0.38, S * 0.32, 2, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#fff6c0');
  g.addColorStop(0.45, '#ffd84a');
  g.addColorStop(1, '#b07a10');
  x.fillStyle = g;
  x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#8a5a08';
  x.lineWidth = 2;
  x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#8a5a08';
  x.fillRect(S / 2 - 2, 9, 4, S - 18);
  spriteCv = c;
  return c;
}

// ───────────── 音 ─────────────
function playWinSound(game, level) {
  if (level === 'jackpot') {
    game.audio.play('jackpot');
    casinoSfx(game, 'seven');
    casinoSfx(game, 'shower');
  } else if (level === 'mega') {
    casinoSfx(game, 'fanfare');
    casinoSfx(game, 'shower');
  } else if (level === 'big') casinoSfx(game, 'fanfare');
  else if (level === 'small') game.audio.sfx('win');
  else game.audio.sfx('coin');
}

export function casinoSfx(game, id) {
  const a = game.audio;
  if (!a?.ctx) return;
  const T = (...x) => a.tone(...x);
  switch (id) {
    // パパパパーン（大当たり）
    case 'fanfare':
      [523, 659, 784, 1047].forEach((f, i) => T(f, 0.09, { vol: 0.08, delay: i * 0.07, type: 'pulse' }));
      [1047, 1319, 1568].forEach((f) => T(f, 0.55, { vol: 0.05, delay: 0.3, type: 'square' }));
      T(262, 0.6, { vol: 0.14, delay: 0.3, type: 'triangle' });
      [2093, 2637, 3136, 2637, 3136, 4186].forEach((f, i) => T(f, 0.12, { vol: 0.035, delay: 0.5 + i * 0.07, type: 'sine' }));
      break;
    // いちばん 上だけの 音: ドーン → 高い 所まで かけ上がる 鈴
    case 'seven':
      T(55, 0.9, { vol: 0.26, type: 'sine', slide: 38 });
      a.noise(0.5, { vol: 0.1, type: 'lowpass', from: 900, to: 200 });
      [523, 659, 784, 1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => T(f, 0.5, { vol: 0.045, delay: 0.12 + i * 0.075, type: 'triangle' }));
      [2093, 2637, 3136, 4186].forEach((f) => T(f, 1.1, { vol: 0.022, delay: 0.95, type: 'sine' }));
      break;
    // カチ…（リールや 玉が 回る 小さい 音）
    case 'tick':
      T(1250 + Math.random() * 160, 0.018, { vol: 0.02, type: 'triangle' });
      break;
    // はずれ（ポン…ポン。やわらかく 下がる 2つの 音）
    case 'lose':
      T(330, 0.16, { vol: 0.06, type: 'sine' });
      T(262, 0.26, { vol: 0.055, delay: 0.14, type: 'sine', slide: 240 });
      break;
    // ジャラジャラ（コインが ふる）
    case 'shower':
      for (let i = 0; i < 14; i++) T(1500 + Math.random() * 1400, 0.08, { vol: 0.035, delay: 0.15 + i * 0.09, type: 'triangle' });
      a.noise(1.2, { vol: 0.08, delay: 0.1, type: 'highpass', from: 5000, to: 8000 });
      break;
    // ドクン…（リーチ・玉が 止まる まえ）
    case 'heart':
      T(70, 0.12, { vol: 0.22, type: 'sine', slide: 50 });
      T(64, 0.14, { vol: 0.18, delay: 0.16, type: 'sine', slide: 44 });
      break;
    // リーチ！（キュイーン）
    case 'reach':
      T(600, 0.35, { vol: 0.07, type: 'saw', slide: 1800 });
      [1568, 1976, 2349].forEach((f, i) => T(f, 0.1, { vol: 0.05, delay: 0.3 + i * 0.06, type: 'square' }));
      break;
    // 数が 出た（ジャン！）
    case 'pop':
      T(1047, 0.18, { vol: 0.07, type: 'square' });
      T(1568, 0.25, { vol: 0.06, delay: 0.04, type: 'triangle' });
      a.noise(0.15, { vol: 0.12, type: 'highpass', from: 4000, to: 7000 });
      break;
    default:
  }
}

// ───────────── 見た目 ─────────────
let styled = false;
function ensureFxStyle() {
  if (styled) return;
  styled = true;
  const st = document.createElement('style');
  st.id = 'casino-fx-style';
  st.textContent = `
#ui > .cfx { position: absolute; inset: 0; z-index: 90; pointer-events: none !important; overflow: hidden; }
.cfx-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
.cfx { --cfx-x: 50%; --cfx-y: 42%; }
.cfx-flash { position: absolute; inset: 0; background: radial-gradient(circle at var(--cfx-x) var(--cfx-y), rgba(255, 246, 200, 0.8), rgba(255, 206, 74, 0.32) 40%, rgba(255, 206, 74, 0) 70%);
  animation: cfx-flash 0.7s ease-out forwards; }
@keyframes cfx-flash { 0% { opacity: 0; } 25% { opacity: 1; } 100% { opacity: 0; } }
.cfx-veil { position: absolute; inset: 0; background: radial-gradient(ellipse at var(--cfx-x) var(--cfx-y), rgba(40, 14, 0, 0) 26%, rgba(30, 8, 20, 0.66) 78%); animation: cfx-veil var(--cfx-dur) ease-out forwards; }
@keyframes cfx-veil { 0% { opacity: 0; } 12% { opacity: 1; } 82% { opacity: 1; } 100% { opacity: 0; } }
.cfx-rays { position: absolute; left: var(--cfx-x); top: var(--cfx-y); width: 160vmax; height: 160vmax; margin: -80vmax 0 0 -80vmax; opacity: 0;
  background: repeating-conic-gradient(rgba(150, 190, 255, 0.5) 0deg 6deg, rgba(150, 190, 255, 0) 6deg 14deg, rgba(255, 150, 220, 0.5) 14deg 20deg, rgba(255, 150, 220, 0) 20deg 30deg);
  -webkit-mask-image: radial-gradient(circle, transparent 4%, #000 12%, transparent 46%); mask-image: radial-gradient(circle, transparent 4%, #000 12%, transparent 46%);
  animation: cfx-rays var(--cfx-dur) linear forwards; }
.cfx-jackpot .cfx-rays { background: repeating-conic-gradient(rgba(255, 226, 110, 0.85) 0deg 7deg, rgba(255, 190, 40, 0) 7deg 18deg); -webkit-mask-image: radial-gradient(circle, transparent 5%, #000 15%, transparent 62%); mask-image: radial-gradient(circle, transparent 5%, #000 15%, transparent 62%); }
@keyframes cfx-rays { 0% { transform: rotate(0) scale(0.3); opacity: 0; } 15% { opacity: 0.5; } 80% { opacity: 0.42; } 100% { transform: rotate(60deg) scale(1); opacity: 0; } }
.cfx-banner { position: absolute; left: 0; right: 0; top: 34%; display: flex; flex-direction: column; align-items: center; gap: 0.2em; text-align: center;
  animation: cfx-banner var(--cfx-dur) cubic-bezier(.2, 1.4, .4, 1) forwards; }
.cfx-banner.at { right: auto; justify-content: center; gap: 0.12em; }
.cfx-said { visibility: hidden; }
.cfx-title { font-size: clamp(30px, 9vmin, 76px); line-height: 1.1; color: #fff3a8; padding: 0 0.3em; white-space: nowrap;
  text-shadow: 0 0 6px #ff9a1a, 0 0 18px #ff6a00, 3px 3px 0 #6a1a00, -2px -2px 0 #6a1a00, 2px -2px 0 #6a1a00, -2px 2px 0 #6a1a00; }
.cfx-sub { font-size: clamp(15px, 3.6vmin, 28px); color: #fff; padding: 0.1em 0.8em; border-radius: 1em; background: rgba(40, 10, 50, 0.75); border: 2px solid #ffd84a; white-space: nowrap; }
.cfx-small .cfx-title { font-size: clamp(24px, 6.5vmin, 52px); }
.cfx-small .cfx-title { color: #ffffff; text-shadow: 0 0 6px #4ac07a, 2px 2px 0 #14583a, -2px -2px 0 #14583a, 2px -2px 0 #14583a, -2px 2px 0 #14583a; }
.cfx-small .cfx-sub { border-color: #6ad89a; }
.cfx-mega .cfx-title { animation: cfx-hue 1.6s ease-in-out infinite; font-size: clamp(30px, 10vmin, 84px); text-shadow: 0 0 6px #ff5ab0, 0 0 20px #8a3aff, 3px 3px 0 #4a0a5a, -2px -2px 0 #4a0a5a, 2px -2px 0 #4a0a5a, -2px 2px 0 #4a0a5a; }
.cfx-mega .cfx-sub { border-color: #ff9ae0; }
@keyframes cfx-hue { 0%, 100% { color: #fff3a8; } 33% { color: #ffc0e8; } 66% { color: #c0f4ff; } }
/* 一番上: 金の文字に光が流れる */
.cfx-jackpot .cfx-title { font-size: clamp(32px, 10.5vmin, 90px); color: transparent; text-shadow: none;
  background: linear-gradient(100deg, transparent 40%, rgba(255, 255, 255, 0.95) 50%, transparent 60%) 120% 0 / 220% 100% no-repeat, linear-gradient(#fffbe0 12%, #ffd84a 48%, #ff9a1a 82%);
  -webkit-background-clip: text; background-clip: text; -webkit-text-stroke: 0; filter: drop-shadow(0 0 1px #5a1a00) drop-shadow(0 2px 0 #5a1a00) drop-shadow(2px 0 0 #5a1a00) drop-shadow(-2px 0 0 #5a1a00) drop-shadow(0 0 10px rgba(255, 180, 40, 0.9));
  animation: cfx-shine 1.3s linear 2; }
.cfx-jackpot .cfx-sub { background: linear-gradient(#ffe88a, #f0b030); color: #4a1a00; border-color: #fff6c8; font-weight: bold; }
@keyframes cfx-shine { from { background-position: 120% 0, 0 0; } to { background-position: -60% 0, 0 0; } }
@keyframes cfx-banner { 0% { transform: scale(0.2); opacity: 0; } 14% { transform: scale(1.12); opacity: 1; } 22% { transform: scale(1); } 82% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.06) translateY(-12px); opacity: 0; } }
.casino-panel.cfx-lights-small { box-shadow: 0 0 0 3px #6ad89a, 0 0 18px 4px rgba(106, 216, 154, 0.6); }
.casino-panel.cfx-lights-big { animation: cfx-glow 0.7s ease-in-out infinite alternate; }
.casino-panel.cfx-lights-mega { animation: cfx-glow-m 1.1s ease-in-out infinite; }
.casino-panel.cfx-lights-jackpot { animation: cfx-glow-j 0.8s ease-in-out infinite alternate; }
@keyframes cfx-glow { from { box-shadow: 0 0 0 3px #ffd84a, 0 0 16px 4px rgba(255, 216, 74, 0.55); } to { box-shadow: 0 0 0 3px #ffb03a, 0 0 28px 9px rgba(255, 176, 58, 0.85); } }
@keyframes cfx-glow-m { 0%, 100% { box-shadow: 0 0 0 4px #ff7ad0, 0 0 28px 8px rgba(255, 122, 208, 0.8); } 50% { box-shadow: 0 0 0 4px #7ac8ff, 0 0 28px 8px rgba(122, 200, 255, 0.8); } }
@keyframes cfx-glow-j { from { box-shadow: 0 0 0 5px #ffd84a, 0 0 30px 10px rgba(255, 200, 60, 0.8); } to { box-shadow: 0 0 0 5px #fff2b0, 0 0 46px 18px rgba(255, 220, 110, 0.95); } }
@media (prefers-reduced-motion: reduce) { .cfx-rays { display: none; } .cfx-jackpot .cfx-title, .cfx-mega .cfx-title { animation: none; } }
`;
  document.head.append(st);
}
