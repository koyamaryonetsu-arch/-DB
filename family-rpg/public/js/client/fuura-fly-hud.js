// 「フウラと飛ぶ」の 息・説明・さわる 所（空の 絵の 上。HTML）
//   手綱: 画面の どこでも 指を おいて 動かす（スティック）。守り: ねらう 物を そのまま さわる。キーボード・コントローラーは 照準を 動かして 打つ
//   字は docs/part6/serifu-c18a.txt の「場面6」に ある 分だけ（表の lines。1つの 窓に 1行・3秒）
import { cl } from '../shared/fuura-path.js';
const CSS = `
#ffly{position:absolute;inset:0;overflow:hidden;color:#fff;font-family:inherit;-webkit-user-select:none;user-select:none;touch-action:none;background:#060814;--t:calc(12px + var(--safe-t,0px));--b:calc(18px + var(--safe-b,0px))}
#ffly>canvas,#ffly .blk{position:absolute;inset:0;width:100%;height:100%;display:block}#ffly .blk{background:#04060f;pointer-events:none}#ffly [hidden]{display:none!important}
body.ffly-on #hud,body.ffly-on #labels,body.ffly-on #touch,body.ffly-on #pad{display:none!important}
#ffly .br{position:absolute;left:50%;top:var(--t);transform:translateX(-50%);width:min(58vw,300px);height:26px;pointer-events:none;transition:opacity .5s}#ffly .br svg{width:100%;height:100%;overflow:visible;display:block}
#ffly .tip{position:absolute;left:50%;bottom:calc(var(--b) + 16px);transform:translateX(-50%);width:max-content;max-width:90vw;text-align:center;font-weight:700;font-size:clamp(16px,1.6vmin + 9px,22px);line-height:1.6;text-shadow:0 1px 3px #0a0e24,0 0 12px #0a0e24,0 0 3px #0a0e24;opacity:0;transition:opacity .5s;pointer-events:none;letter-spacing:.04em;text-wrap:balance}
#ffly .stk{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:2px solid rgba(255,255,255,.34);background:rgba(20,26,60,.16);pointer-events:none}#ffly .stk i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.4)}
#ffly .pass{position:absolute;right:calc(16px + var(--safe-r,0px));bottom:calc(var(--b) + 6px);display:flex;flex-direction:column;align-items:flex-end;gap:8px;width:max-content;max-width:60vw;font-weight:700;font-size:15px;text-shadow:0 1px 3px #0a0e24}#ffly .pass button{font:inherit;color:#fff;background:rgba(18,24,58,.72);border:1.5px solid rgba(255,255,255,.5);border-radius:999px;padding:.5em 1.1em;min-width:96px;min-height:44px;touch-action:manipulation}@media (orientation:portrait){#ffly .pass{bottom:calc(var(--b) + 72px)}}
`, ARC = 'd="M6 16Q150 4 294 16" stroke-linecap="round" fill="none"';
export class FlyHud {
  constructor(el, g) {
    this.g = g; const d = this.el = document.createElement('div'); d.innerHTML = `<style>${CSS}</style><div class="br"><svg viewBox="0 0 300 26"><defs><linearGradient id="ffg" gradientUnits="userSpaceOnUse" x1="0" x2="300"><stop offset="0" stop-color="#9fe9d6"/><stop offset=".6" stop-color="#bfe6ff"/><stop offset="1" stop-color="#fff7dc"/></linearGradient></defs><path ${ARC} stroke="rgba(8,12,36,.6)" stroke-width="9"/><path ${ARC} stroke="rgba(255,255,255,.22)" stroke-width="5"/><path class="v" ${ARC} stroke="url(#ffg)" stroke-width="5" pathLength="100" stroke-dasharray="100 200"/></svg></div><div class="tip"></div><div class="stk" hidden><i></i></div><div class="pass" hidden></div>`; el.append(d);
    const q = (k) => d.querySelector(k); this.bar = q('.v'); this.br = q('.br'); this.tip = q('.tip'); this.stk = q('.stk'); this.pas = q('.pass'); this.dir = { x: 0, y: 0 }; this.taps = []; this.id = null; this.down = false; this.v = {};
    this.pas.addEventListener('pointerdown', (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (b) { e.preventDefault(); if (b.dataset.i) g.pass(Number(b.dataset.i)); else this.keep = true; } });
    this.fs = [['pointerdown', (e) => this.start(e)], ['pointermove', (e) => this.move(e)], ['pointerup', (e) => this.end(e)], ['pointercancel', (e) => this.end(e)]]; for (const [k, f] of this.fs) el.addEventListener(k, f); const no = (e) => e.preventDefault(); el.addEventListener('touchstart', no, { passive: false }); el.addEventListener('contextmenu', no); this.box = el;
  }
  close() { for (const [k, f] of this.fs) this.box.removeEventListener(k, f); }
  touchy() { const g = this.g; return !g.padUse && g.game.input.touch !== false && (g.game.input.touch === true || matchMedia('(pointer: coarse)').matches); }
  off() { this.id = null; this.down = false; this.dir = { x: 0, y: 0 }; this.stk.hidden = true; this.taps = []; }
  xy(e) { const r = this.box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  start(e) { const [x, y] = this.xy(e); if (!this.g.mine) { if (this.taps.length < 2) this.taps.push([x, y]); this.down = e.pointerType === 'mouse'; this.id = e.pointerId; return; } if (this.id !== null) return; this.id = e.pointerId; this.at = [x, y]; if (e.pointerType !== 'mouse') { this.stk.hidden = false; this.stk.style.left = `${x}px`; this.stk.style.top = `${y}px`; } this.move(e); }
  move(e) {
    const g = this.g, [x, y] = this.xy(e); if (!g.mine) { if (e.pointerType === 'mouse' && g.st) { g.st.aim = { x: (x / g.W) * 2 - 1, y: 1 - (y / g.H) * 2 }; this.aimUse = performance.now(); } return; } if (e.pointerId !== this.id || !this.at) return;
    const dx = x - this.at[0], dy = y - this.at[1], d = Math.hypot(dx, dy), k = d > 46 ? 46 / d : 1; this.dir = d < 5 ? { x: 0, y: 0 } : { x: (dx * k) / 46, y: (-dy * k) / 46 }; this.stk.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  }
  end(e) { if (e.pointerId === this.id) { this.id = null; this.down = false; this.dir = { x: 0, y: 0 }; this.stk.hidden = true; this.stk.firstChild.style.transform = ''; } }
  // 今 出す 字（表の lines と、落ちた 後の 1行、始めの 案内）
  words(s, now) {
    if (s.ph !== 'fly' || !s.loaded) return ''; const D = s.p.D, S = s.F.secs.find((q) => D < q.end) || s.F.secs.at(-1), age = now - s.startAt; if (S.k < 2 && s.first && age > 900 && age < 4900) return this.g.mine ? s.F.tips[0] : s.F.tips[1]; if (!s.first && age > 500 && age < 3500) return s.F.again;
    for (const [d, text] of S.lines) if (D >= S.base + d && D < S.base + d + 72) return text; return '';
  }
  update(g, now) {
    const s = g.st, on = s.ph === 'fly' && s.loaded, V = this.v, set = (k, v, f) => { if (V[k] !== v) { V[k] = v; f(v); } }; set('b', Math.round(cl(s.bv) * 200) / 2, (v) => { this.bar.setAttribute('stroke-dasharray', `${v} 300`); this.bar.style.opacity = v > 0.5 ? 1 : 0; }); set('lo', s.bv < 0.36, (v) => this.bar.setAttribute('stroke', v ? '#ff9a8c' : 'url(#ffg)')); set('on', on && !s.F.secs.some((q) => q.events.some(([d, k]) => k === 'dive' && s.p.D > d)), (v) => { this.br.style.opacity = v ? 1 : 0; });
    const w = this.words(s, now); set('w', w, (v) => { if (v) this.tip.textContent = v; this.tip.style.opacity = v ? 1 : 0; });
    const sw = g.swap ? [...s.ps.values()].filter((o) => o.on && !o.auto && o.i !== s.me).map((o) => `${o.i}:${o.name}`).join() : ''; if (!sw) this.keep = false; set('sw', this.keep ? '' : sw, (v) => { this.pas.hidden = !v; this.pas.textContent = ''; if (!v) return; const b = (t, i) => { const e = document.createElement('button'); e.type = 'button'; if (i !== undefined) e.dataset.i = i; e.textContent = t; this.pas.append(e); }; this.pas.append('手綱を代わる'); for (const q of v.split(',')) { const k = q.indexOf(':'); b(q.slice(k + 1), q.slice(0, k)); } b('このまま'); });
  }
}
