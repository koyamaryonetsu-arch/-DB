// 第141回 B組: モンスター闘技場の 演出（王者の 登場・勝ちぬき）
//   だいほんの ['ui', 'monarena', { fx: 'champ' | 'win' | 'off', … }]（shared/world/monarena.js）で よぶ。すぐ もどるので、待ち時間は ふえない
//   会話の まどの うしろに 出て、文を 読んで いる 間 見えて いる。戦いが 始まる・だいほんが おわると 消える
import { el } from './dom.js';
import { crestURL } from '../render/mona-crest.js';
import { monPicture } from './sugoroku-cards.js';
import { Sparks, confetti, firework, rocket } from '../render/sugoroku-fx.js';
import { MONSTERS } from '../../shared/data/monsters.js';

const CSS = `
#ui > .mfx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: calc(var(--safe-t) + 8px) 8px 34vh; animation: mfx-in 0.25s ease-out; container-type: size; }
@keyframes mfx-in { from { opacity: 0; } }
.mfx.out { opacity: 0; transition: opacity 0.2s; }
.mfx.champ { background: radial-gradient(ellipse 62% 48% at 50% 36%, rgba(255, 226, 150, 0.62), rgba(150, 30, 48, 0.86) 56%, rgba(24, 5, 24, 0.97)); }
.mfx.win { background: radial-gradient(ellipse 84% 58% at 50% 34%, rgba(255, 214, 110, 0.74), rgba(96, 48, 168, 0.9) 60%, rgba(22, 9, 52, 0.97)); }
.mfx-beam { position: absolute; top: -6%; width: 46%; height: 80%; background: linear-gradient(rgba(255, 250, 214, 0.5), rgba(255, 250, 214, 0)); clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%); transform-origin: 50% 0; animation: mfx-beam 3.2s ease-in-out infinite alternate; }
.mfx-beam.a { left: 2%; transform: rotate(-16deg); }
.mfx-beam.b { right: 2%; transform: rotate(16deg); animation-delay: -1.6s; }
@keyframes mfx-beam { to { transform: rotate(0); } }
.mfx-mon { position: relative; height: clamp(130px, 40cqh, 380px); max-width: 88vw; object-fit: contain; image-rendering: pixelated; filter: drop-shadow(0 8px 0 rgba(10, 0, 20, 0.45)); animation: mfx-drop 0.55s cubic-bezier(.25, 1.5, .45, 1) backwards; }
.mfx-mon.fine { image-rendering: auto; }
@keyframes mfx-drop { from { opacity: 0; transform: translateY(-90px) scale(1.5); } }
.mfx-plate { position: relative; display: flex; align-items: center; gap: 0.5em; margin-top: 0.4em; padding: 0.2em 1.1em 0.2em 0.4em; border-radius: 1.6em; background: rgba(28, 8, 36, 0.95); border: 3px solid #ffcf4a; color: #fff; font-size: clamp(16px, 2.6vmin, 26px); line-height: 1.3; white-space: nowrap; animation: mfx-slide 0.4s 0.2s cubic-bezier(.2, 1.3, .4, 1) backwards; }
@keyframes mfx-slide { from { opacity: 0; transform: translateX(-60px); } }
.mfx-plate .part { display: block; color: #ffd76a; font-size: 0.78em; }
.mfx-crest { width: 2.7em; height: 2.7em; }
.mfx-title { position: relative; display: flex; align-items: center; gap: 0.3em; color: #ffe84a; font-size: clamp(26px, 6.6vmin, 58px); line-height: 1.1; text-shadow: 0 3px 0 #7a1a3a, 0 0 14px rgba(255, 170, 40, 0.8); animation: mfx-stamp 0.45s cubic-bezier(.2, 1.4, .4, 1) backwards; }
.mfx-title .mfx-crest { width: 2.1em; height: 2.1em; }
@keyframes mfx-stamp { from { opacity: 0; transform: scale(2.4); } }
.mfx-part { position: relative; color: #fff; font-size: clamp(14px, 2.6vmin, 22px); margin: 0.1em 0 0.5em; }
.mfx-team { position: relative; display: flex; justify-content: center; align-items: flex-end; gap: 1.5vw; width: 100%; max-width: 860px; }
.mfx-one { flex: 0 1 25%; min-width: 0; display: flex; flex-direction: column; align-items: center; animation: mfx-hop 0.7s ease-in-out infinite alternate; }
.mfx-one:nth-child(even) { animation-delay: -0.35s; }
@keyframes mfx-hop { 40% { transform: none; } to { transform: translateY(-14px); } }
.mfx-one canvas { width: 100%; height: clamp(84px, 25cqh, 220px); object-fit: contain; object-position: 50% 100%; image-rendering: pixelated; filter: drop-shadow(0 5px 0 rgba(10, 0, 20, 0.4)); }
.mfx-one canvas.fine { image-rendering: auto; }
.mfx-name { margin-top: 0.3em; max-width: 100%; padding: 0.05em 0.7em; border-radius: 1em; background: rgba(28, 12, 56, 0.92); border: 2px solid #ffd76a; color: #fff; font-size: clamp(12px, 2.2vmin, 18px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mfx-cv { position: absolute; inset: 0; width: 100%; height: 100%; }
@media (prefers-reduced-motion: reduce) { .mfx-beam, .mfx-one { animation: none; } }
`;
let cur = null;
export function monaFxOff() {
  if (!cur) return;
  const { box, stop } = cur;
  cur = null;
  stop();
  box.classList.add('out');
  setTimeout(() => box.remove(), 220);
}

export function monaFx(game, d = {}) {
  monaFxOff();
  const ui = document.getElementById('ui');
  if (!ui || d.fx === 'off') return;
  if (!document.getElementById('monarena-fx-css')) document.head.append(el('style', { id: 'monarena-fx-css', text: CSS }));
  const box = d.fx === 'champ' ? champ(d) : d.fx === 'win' ? win(d) : null;
  if (!box) return;
  ui.append(box);
  let raf = 0, idle = 0;
  const stop = () => { cancelAnimationFrame(raf); clearInterval(watch); };
  // 戦いが 始まった・だいほんが おわった（とちゅうで きれた 時も）→ 消す
  const watch = setInterval(() => {
    idle = game.script?.running ? 0 : idle + 1;
    if (idle > 4 || (d.fx === 'champ' && game.state === 'battle')) monaFxOff();
  }, 150);
  cur = { box, stop };
  if (d.fx === 'win') raf = shower(box, (id) => { raf = id; });
}

const crest = (rank) => (rank ? el('img', { class: 'mfx-crest', src: crestURL(rank), alt: '' }) : '');
function champ(d) {
  return el('div', { class: 'mfx champ', 'aria-hidden': 'true' }, el('span', { class: 'mfx-beam a' }), el('span', { class: 'mfx-beam b' }),
    monPicture(d.sp, 'mfx-mon'),
    el('div', { class: 'mfx-plate' }, crest(d.rank), el('span', {}, el('span', { class: 'part', text: `${d.part || ''}の王者` }), el('span', { text: d.name || MONSTERS[d.sp]?.name || '' }))));
}
function win(d) {
  return el('div', { class: 'mfx win', 'aria-hidden': 'true' }, el('span', { class: 'mfx-beam a' }), el('span', { class: 'mfx-beam b' }), el('canvas', { class: 'mfx-cv' }),
    el('div', { class: 'mfx-title' }, crest(d.rank), el('span', { text: d.title || '勝ち抜き！' })), el('div', { class: 'mfx-part', text: d.part || '' }),
    el('div', { class: 'mfx-team' }, ...(d.team || []).map((m) => el('div', { class: 'mfx-one' }, monPicture(m.sp), el('span', { class: 'mfx-name', text: m.name })))));
}
// 紙ふぶきと 花火（はじめの 8びょう。あとは とめる）
function shower(box, keep) {
  const cv = box.querySelector('.mfx-cv'), w = box.clientWidth || innerWidth, h = box.clientHeight || innerHeight, sp = new Sparks();
  const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'), t0 = performance.now();
  let last = t0, n = 0;
  if (!calm) confetti(sp, w, 50);
  const tick = (now) => {
    const t = now - t0, dt = Math.min(60, now - last);
    last = now;
    if (!calm && t < 7000 && Math.random() < dt / 220) confetti(sp, w, 3);
    if (!calm && n < 6 && t > n * 700) { n++; rocket(sp, w * (0.12 + Math.random() * 0.76), h * 0.8, h * (0.08 + Math.random() * 0.26), (x, y) => firework(sp, x, y, 0.7 + Math.random() * 0.4)); }
    sp.update(dt);
    ctx.clearRect(0, 0, w, h);
    sp.draw(ctx, null, 1, true);
    if (t < 7000 || sp.list.length) keep(requestAnimationFrame(tick));
  };
  return requestAnimationFrame(tick);
}
