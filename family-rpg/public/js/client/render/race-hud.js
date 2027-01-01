// レースの 文字と ボタン（道の 絵の 上。HTML なので、絵を 粗く しても 文字は くっきり）
//   ボタン: 左右（親指を のせた まま すべらせて 切りかえられる）・ブレーキ・技。PC・ゲームパッドでは 出さない
import { cl, curveAt } from '../../shared/race-phys.js';
import { SEG } from '../../shared/data/race.js';
import { HUES } from '../../shared/data/job-signs.js';
import { colorOf } from './race-view.js';
import { esc } from '../race-ui.js';

const GOLD = 'background:linear-gradient(#fffbe0 10%,#ffd25a 52%,#c9822a);-webkit-background-clip:text;background-clip:text;color:transparent';
const CSS = `
#race{position:absolute;inset:0;pointer-events:none;overflow:hidden;color:#fff;font-family:inherit;-webkit-user-select:none;user-select:none;--t:calc(8px + var(--safe-t,0px));--l:calc(12px + var(--safe-l,0px));--r:calc(12px + var(--safe-r,0px));--b:calc(12px + var(--safe-b,0px))}
#race>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:auto}#race .ru canvas{image-rendering:auto}
#race [hidden]{display:none!important}
body.race-on #hud,body.race-on #labels,body.race-on #touch,body.race-on #pad{display:none!important}
#race .rh{position:absolute;inset:0}#race .rh.idle>*:not(.out):not(style){display:none!important}
#race .rh .o{position:absolute;white-space:nowrap;font-weight:900;line-height:1}
#race .o i{font-style:italic;filter:drop-shadow(0 2px 0 #120e24) drop-shadow(0 0 2px #120e24) drop-shadow(0 0 1px #120e24);display:inline-block;padding:0 .12em 0 .04em}
#race .rk{left:var(--l);top:var(--t);display:flex;align-items:baseline;gap:3px}#race .rk .n{font-size:58px;color:#e8eefc}#race .rk.first .n b,#race .gold b,#race .msg.gold b{${GOLD}}
#race .rk .u{font-size:22px}#race .rk .a{font-size:17px;color:#b8c2e0}
#race .bs{left:var(--l);top:var(--t)}#race .bs .nm{display:flex;align-items:center;gap:4px;color:#ffe2a0;font-size:16px;text-shadow:0 0 3px #120e24,0 0 3px #120e24,0 2px 0 #120e24}#race .bs .nm s{width:14px;height:13px;background:var(--k);clip-path:polygon(50% 0,100% 100%,0 100%)}#race .bs .nm span+s{margin-left:6px}#race .bs .nm s.dn{clip-path:polygon(0 0,100% 0,50% 100%);opacity:.6}#race .bs .nm s.ok{clip-path:circle(50%)}#race .bs .nm s.off{opacity:.22}#race .bs .ds{font-size:31px;margin-top:5px}#race .bs .ds em{display:inline-block;margin-right:5px;font-size:13px;line-height:1.15;font-style:normal;white-space:pre;text-shadow:0 0 3px #120e24,0 0 3px #120e24,0 2px 0 #120e24}#race .bs .nm.long{font-size:13px}#race .bs small{display:inline-block;font-size:14px;vertical-align:3px;text-shadow:0 0 3px #120e24,0 0 3px #120e24,0 2px 0 #120e24}#race .bs small.rage{padding:3px 9px;border:2px solid #fff;border-radius:7px;background:#d3202c;color:#fff;font-size:17px;font-weight:900;text-shadow:none;animation:race-r .4s ease-in-out infinite alternate}@keyframes race-r{to{background:#ff5a3c;box-shadow:0 0 12px 3px #ff3a2a}}
#race .tm{right:calc(var(--r) + 74px);top:calc(var(--t) + 5px);font-size:23px;font-variant-numeric:tabular-nums}
#race .pr{left:50%;top:calc(var(--t) + 8px);width:min(320px,34vw);height:7px;transform:translateX(-50%);background:rgba(12,8,28,.66);border-radius:4px}
#race .pr u{position:absolute;left:0;top:0;bottom:0;background:#e8c25a;border-radius:4px}#race .pr s{position:absolute;top:50%;width:9px;height:9px;margin:-6.500px;border:2px solid #120e24;transform:rotate(45deg)}#race .pr s.me{width:14px;height:14px;margin:-9px;z-index:2}
#race .pr s.ace{border-color:#fff;box-shadow:0 0 0 2px #ffd25a}#race .pr em{position:absolute;top:-13px;margin-left:-8px;border:8px solid transparent;border-top:11px solid #ff5a4a;border-bottom:0}
#race .bd{left:50%;top:calc(var(--t) + 34px);transform:translateX(-50%);display:flex;gap:2px;filter:drop-shadow(0 0 2px #120e24)}#race .bd.f{flex-direction:row}#race .bd b{width:22px;height:28px;background:#ffcf4a;clip-path:polygon(0 0,52% 0,100% 50%,52% 100%,0 100%,48% 50%)}#race .bd.hard b{background:#ff5a4a}#race .bd.left{transform:translateX(-50%) scaleX(-1)}#race .bd.side{top:34%;left:auto;right:calc(var(--r) + 4px);transform:none;padding:7px 9px;background:rgba(12,8,28,.8);border-radius:9px}#race .bd.side.left{right:auto;left:calc(var(--l) + 4px);transform:scaleX(-1)}#race .bd.side b{width:27px;height:34px}
#race .sp{left:50%;bottom:calc(var(--b) - 2px);transform:translateX(-50%);font-size:34px}#race .sp small{font-size:12px;color:#cfd6ea;margin-left:4px;text-shadow:0 0 3px #120e24}
#race .msg{left:50%;top:30%;transform:translateX(-50%);font-size:32px;transition:opacity .25s;text-align:center}#race .msg em{display:block;font-style:normal;font-size:.56em;margin-bottom:.3em;text-shadow:0 0 3px #120e24,0 0 3px #120e24,0 2px 0 #120e24}#race .msg.bad b{color:#ff7a6a}#race .msg.good b{color:#9ff0c0}
#race .wt{left:50%;bottom:calc(var(--b) + 26px);transform:translateX(-50%);padding:9px 18px;background:rgba(12,8,28,.8);border-radius:10px;text-align:center;line-height:1.5;font-size:16px;font-weight:700}#race .wt small{display:block;font-size:13px;color:#cfd6ea}
#race .ct{left:50%;top:36%;transform:translate(-50%,-50%);font-size:104px}
#race .sk{left:50%;top:44%;transform:translateX(-50%) skewX(-14deg);font-size:19px;padding:7px 26px;transition:opacity .2s;text-shadow:0 0 3px #120e24,0 2px 0 #120e24}
#race .st{left:var(--l);top:calc(var(--t) + 74px);font-size:13px;display:flex;flex-direction:column;gap:4px;align-items:flex-start}#race .st span{padding:3px 8px;background:rgba(12,8,28,.7);border-left:3px solid var(--c)}
#race .out{position:absolute;z-index:3;right:var(--r);top:var(--t);pointer-events:auto;font:inherit;font-size:13px;color:#fff;border:1.500px solid rgba(255,255,255,.55);background:rgba(12,8,28,.62);border-radius:8px;padding:7px 10px;touch-action:none}
#race .pad{--z:clamp(76px,22.5vw,96px)}
#race .bt{position:absolute;bottom:var(--b);width:var(--z);height:var(--z);border-radius:50%;border:2.500px solid rgba(255,255,255,.62);background:rgba(12,8,28,.52);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:13px;line-height:1.15;text-shadow:0 0 3px #120e24;text-align:center}
#race .bt.L{left:var(--l);border-radius:44% 24% 24% 44%}#race .bt.R{left:calc(var(--l) + var(--z) + 6px);border-radius:24% 44% 44% 24%}#race .bt.L::before,#race .bt.R::before{content:'';border:17px solid transparent;border-right:25px solid #fff;border-left:0}#race .bt.R::before{transform:scaleX(-1)}
#race .bt.B{right:var(--r)}#race .bt.S{right:calc(var(--r) + 2px);bottom:calc(var(--b) + var(--z) + 14px);width:calc(var(--z)*.86);height:calc(var(--z)*.86);background:rgba(12,8,28,.64)}
#race .bt.L.on,#race .bt.R.on{background:rgba(120,140,200,.72)}#race .bt.B.on{background:rgba(196,48,48,.88);border-color:#fff}
#race .bt.S::before{content:'';position:absolute;inset:-7px;border-radius:50%;background:conic-gradient(var(--c,#ffcf3d) calc(var(--g,0)*1%),rgba(12,8,28,.55) 0);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 7px),#000 calc(100% - 6px));mask:radial-gradient(closest-side,transparent calc(100% - 7px),#000 calc(100% - 6px))}
#race .bt.S.full{background:var(--d,#c97a12);border-color:#fff;animation:race-f .6s ease-in-out infinite alternate}@keyframes race-f{to{box-shadow:0 0 16px 6px var(--c,#ffcf3d)}}
#race .bt.S.help{background:#1f8a5c;border-color:#fff;--c:#8ff0b8!important;animation:race-f .35s ease-in-out infinite alternate}#race .gg.help{background:#1f8a5c}#race .bt small{font-size:10.500px;max-width:92%;font-weight:700}
#race .gg{right:var(--r);bottom:var(--b);font-size:14px;padding:9px 14px;background:rgba(12,8,28,.7);border-radius:8px}#race .gg div{height:7px;width:190px;background:rgba(255,255,255,.2);margin-top:7px}#race .gg u{display:block;height:100%;background:var(--c,#ffcf3d)}
#race.lefty .bt.L{left:auto;right:calc(var(--r) + var(--z) + 6px)}#race.lefty .bt.R{left:auto;right:var(--r)}#race.lefty .bt.B{right:auto;left:var(--l)}#race.lefty .bt.S{right:auto;left:calc(var(--l) + 2px)}
@media (orientation:portrait){#race .pr{left:var(--l);right:var(--r);top:calc(var(--t) + 72px);width:auto;transform:none}#race .bd:not(.side){top:calc(var(--t) + 100px)}#race .bd.side{top:26%}#race .st{top:calc(var(--t) + 92px)}#race .sp{bottom:calc(var(--b) + var(--z,90px) + 26px)}#race .msg{top:26%}#race .sk{top:39%}#race .bs .ds{font-size:28px;white-space:nowrap}#race .bs small.rage{padding:2px 7px;font-size:15px}}
@media (orientation:portrait) and (max-width:340px){#race .bs .ds{font-size:24px}#race .bs .ds em{font-size:11px}#race .bs small.rage{padding:1px 5px;font-size:13px}#race .tm{font-size:18px;top:calc(var(--t) - 2px)}#race .msg{font-size:26px}}
@media (orientation:landscape) and (max-height:520px){#race .bs .ds{font-size:26px}#race .bs .nm{font-size:15px}#race .pad{--z:clamp(76px,23vh,94px)}#race .sk{top:49%;font-size:17px;padding:5px 22px}#race .msg{top:28%}#race .ct{top:42%}}
`;
export class RaceHud {
  constructor(el, g) {
    this.g = g; this.on = {}; this.v = {};
    const d = document.createElement('div'); d.className = 'rh idle';
    d.innerHTML = `<style>${CSS}</style><div class="o rk"><i class="n"><b></b></i><i class="u">位</i><i class="a"></i></div><div class="o bs gold"><div class="nm"></div><i class="ds"><em></em><b></b></i> <small></small></div><div class="o tm"><i></i></div><div class="o pr"><u></u></div><div class="o bd"><b></b><b></b><b></b></div><div class="o st"></div><div class="o sp"><i></i><small>km/h</small></div><div class="o sk"></div><div class="o msg"><em></em><i><b></b></i></div><div class="o wt"></div><div class="o ct gold"><i><b></b></i></div><div class="o gg"></div><div class="pad"><div class="bt L"></div><div class="bt R"></div><div class="bt B">ブレーキ</div><div class="bt S"><span>技</span><small></small></div></div><button class="out">やめる</button>`;
    el.append(d); this.el = d; this.q = (s) => d.querySelector(s); this.box = el;
    for (const k of ['rk', 'bs', 'tm', 'pr', 'bd', 'sp', 'sk', 'msg', 'ct', 'st', 'gg', 'pad', 'wt']) this[k] = this.q(`.${k}`);
    this.B = Object.fromEntries(['L', 'R', 'B', 'S'].map((k) => [k, this.q(`.bt.${k}`)])); el.classList.toggle('lefty', /left|oneL/.test(document.body.dataset.hand || ''));
    // 指ごとに、どの ボタンの 上に いるか（すべらせても・ボタンの すきまや 少し 外でも きく）
    this.touch = (e) => { this.g.padUse = false; if (this.g.st?.ph !== 'race' || e.target?.closest?.('.out,.ask')) return; if (this.g.game.input.stack.length || !this.g.st.r) { this.set({}); return; } e.preventDefault(); const on = {}; for (const t of e.touches) { const k = this.at(t.clientX, t.clientY); if (k) on[k] = true; } this.set(on); };
    for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(k, this.touch, { passive: false });
    this.q('.out').addEventListener('click', () => g.ui.ask());
  }
  close() { for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.removeEventListener(k, this.touch); }
  at(X, Y) { let best = null; for (const [k, b] of Object.entries(this.B)) { const r = b.getBoundingClientRect(), d = Math.hypot(X - r.left - r.width / 2, Y - r.top - r.height / 2) / (r.width / 2); if (d < 1.55 && (!best || d < best[1])) best = [k, d]; } return best?.[0] || null; }
  set(on) { for (const k of ['L', 'R', 'B', 'S']) if (!!this.on[k] !== !!on[k]) this.B[k].classList.toggle('on', !!on[k]); this.on = on; }
  off() { this.set({}); }
  t(k, el, v) { if (this.v[k] !== v) { this.v[k] = v; el.textContent = v; } }
  c(k, el, cls, v) { if (this.v[k] !== v) { this.v[k] = v; el.classList.toggle(cls, !!v); } }
  h(k, el, v) { if (this.v[k] !== v) { this.v[k] = v; el.hidden = v; } }
  // sub … 上の 小さな 行（だれの 何の 技か・だれに）。長い 名前でも、はみ出さない 大きさに
  say(t, c, sub = '') { this.m = { t, c, at: performance.now() }; const W = this.box.clientWidth || 360, big = W > innerHeight ? 32 : 29; this.msg.style.fontSize = `${Math.min(big, (W * 0.93) / Math.max(5, t.length * 1.04, sub.length * 0.6)).toFixed(1)}px`; this.msg.querySelector('em').textContent = sub; this.msg.className = `o msg ${c || ''}`; this.msg.querySelector('b').textContent = t; this.msg.style.opacity = 1; }
  skill(S) { this.sk.textContent = S.name; this.sk.style.background = `linear-gradient(90deg,transparent,${HUES[S.hue][2]} 18%,${HUES[S.hue][1]} 82%,transparent)`; this.sk.style.opacity = 1; this.skAt = performance.now(); }
  // ボスを抜く: ミッションと 今の ようす。全員 … 1人ずつの 印（上むき ボスより 前・下むき 後ろ・丸 ゴール。切れて いる 人は うすく）。大きい 字は、いちばん おくれて いる 人（エース）と ボスの 間・のこりの 数
  goal(g, s) {
    const M = s.opt.mission, b = s.boss, you = (o) => (o === s.my ? 'あなた' : o?.name || ''), l = [...s.ps.values()].filter((o) => !o.cpu && (o.net || (o === s.my && s.r))), away = (o) => o !== s.my && o.f & 4096, on = l.filter((o) => !away(o)), run = on.filter((o) => !o.done).sort((x, y) => x.s - y.s), w = M === 'ace' ? s.ps.get(s.opt.ace) : run[0] || on[0] || l[0], d = Math.round(b.s - (w?.s || 0));
    const mark = M === 'all' && l.length > 1 ? l.map((o) => `<s class="${o.done ? 'ok' : o.s < b.s ? 'dn' : ''}${away(o) ? ' off' : ''}" style="--k:${colorOf(o)}"></s>`).join('') : '', head = `<span>${esc(M === 'ace' && l.length > 1 ? `エース　${you(w)}` : g.mission())}</span>${mark}`; if (this.v.nm !== head) { this.v.nm = head; const q = this.q('.bs .nm'); q.innerHTML = head; q.classList.toggle('long', q.textContent.length > 9); }
    this.t('bd', this.q('.ds b'), s.vd ? (s.vd.win ? (M === 'stop' ? '止めた！' : '追い抜いた！') : M === 'stop' ? '失敗…' : '逃げ切られた…') : M === 'stop' ? `あと ${Math.max(0, s.need - b.hits)}回` : w?.done ? 'ゴール！' : d > 0 ? `${d}m` : `${-d}m 前`);
    this.t('bm', this.q('.ds em'), M === 'stop' || s.vd ? '' : `${M === 'all' && l.length > 1 ? you(w) : ''}${w?.done ? '' : `${M === 'all' && l.length > 1 ? '\n' : ''}${d > 0 ? 'ボスまで' : 'ボスより'}`}`); // 長い 名前も 切らない（だれ・どこまで の 2だん）
    const rage = M === 'stop' && !s.vd && b.angry > performance.now(); this.t('bw', this.q('.bs small'), M !== 'stop' ? '' : rage ? '怒り中' : `${b.hits} / ${s.need}`); this.c('rg', this.q('.bs small'), 'rage', rage);
  }
  update(g, now) {
    const s = g.st, live = s.ph === 'race' && s.T, look = live && !s.r; this.c('live', this.el, 'idle', !live); if (!live) return;
    const r = g.eye(), T = s.T, t = g.srv(), touch = g.game.input.touch !== false && !g.pad() && matchMedia('(pointer: coarse)').matches || g.game.input.touch === true && !g.padUse;
    this.h('pad', this.pad, !touch || !!s.done || look); this.h('gg', this.gg, touch || !!s.done || look); this.h('sp', this.sp, !!s.done || look);
    this.h('wt', this.wt, !look); if (look) { const k = s.watch?.name || ''; if (this.v.wt !== k) { this.v.wt = k; this.wt.innerHTML = '次のレースから走れる<small></small>'; this.wt.lastChild.textContent = k ? `${k}の走りを見ています` : ''; } }
    this.h('rk', this.rk, !!s.boss || look); this.h('bs', this.bs, !s.boss);
    if (s.boss) this.goal(g, s); else { const p = g.place(); this.t('p', this.q('.n b'), String(p)); this.c('p1', this.rk, 'first', p === 1); this.t('pn', this.q('.a'), `/ ${[...s.ps.values()].filter((o) => o === s.my || o.net).length}`); }
    const sec = s.done ? s.done / 1000 : Math.max(0, (t - s.t0) / 1000), ms = Math.floor(sec * (this.g.view.q > 1 ? 10 : 20)); if (this.v.ms !== ms || s.done) { this.v.ms = ms; this.t('tm', this.tm.firstChild, `${Math.floor(sec / 60)}:${(sec % 60).toFixed(2).padStart(5, '0')}`); }
    this.t('sp1', this.sp.firstChild, String(Math.round((r.v * 4.2) / 2) * 2)); this.c('bo', this.sp, 'gold', r.boost > 0);
    // 道のり
    if (this.dots?.key !== s.seq + [...s.ps.keys()].join()) { this.pr.querySelectorAll('s,em').forEach((q) => q.remove()); this.dots = { key: s.seq + [...s.ps.keys()].join(), m: new Map() }; for (const o of s.ps.values()) { if (!(o.net || (o === s.my && s.r))) continue; const q = document.createElement('s'); q.style.background = colorOf(o); q.className = `${o === s.my ? 'me' : ''}${s.boss && s.opt.mission === 'ace' && o.i === s.opt.ace ? ' ace' : ''}`; this.pr.append(q); this.dots.m.set(o, q); } if (s.boss) this.pr.append(this.dots.b = document.createElement('em')); this.dots.W = this.pr.clientWidth; }
    if (now - (this.prAt || 0) > 120) { this.prAt = now; for (const [o, q] of this.dots.m) q.style.left = `${cl(o.s / T.len) * 100}%`; if (this.dots.b) this.dots.b.style.left = `${cl(s.boss.s / T.len) * 100}%`; this.pr.firstChild.style.width = `${cl(r.s / T.len) * 100}%`; }
    // つぎの 曲がり角（★5は 出ない）。ボスが 近い 時は、体に 重ならないよう、曲がる 方の はしへ
    let bend = null; if (T.star < 5 && r.s > 30 && !s.done) for (let d = 30; d < 150; d += SEG) { const c = curveAt(T, r.s + d); if (Math.abs(c) > 0.0105) { bend = c; break; } }
    this.h('bend', this.bd, !bend || look); if (bend && s.r) { this.c('bl', this.bd, 'left', bend < 0); this.c('bside', this.bd, 'side', !!s.boss && s.boss.s > r.s - 3 && s.boss.s - r.s < 75); const hard = Math.abs(bend) > 0.0165; this.c('bh', this.bd, 'hard', hard); this.h('b3', this.bd.lastChild, !hard); if (now - (this.blAt || 0) > 90) { this.blAt = now; [...this.bd.children].forEach((b, i) => { b.style.opacity = 0.5 + 0.5 * Math.max(0, Math.sin(now / 160 - i)); }); } }
    if (look) { this.t('ct', this.ct.querySelector('b'), ''); if (this.m && now - this.m.at > 1500) { this.m = null; this.msg.style.opacity = 0; } return; }
    // 技
    const S = s.my.form, G = Math.floor(r.gauge * 50) * 2; const P = !!g.game.input.pad?.on; if (this.v.sn !== S.name || this.v.po !== P) { this.v.sn = S.name; this.v.po = P; this.v.g = null; for (const e of [this.B.S, this.gg]) { e.style.setProperty('--c', HUES[S.hue][1]); e.style.setProperty('--d', HUES[S.hue][2]); } this.B.S.querySelector('small').textContent = S.name.length > 8 ? '' : S.name; this.gg.innerHTML = '<span></span><div><u></u></div>'; this.gg.firstChild.textContent = this.v.gt = P ? `A　${S.name}　　B　ブレーキ` : `Z　${S.name}　　X　ブレーキ`; }
    if (this.v.g !== G) { this.v.g = G; this.B.S.style.setProperty('--g', G); this.B.S.classList.toggle('full', G >= 100); this.gg.querySelector('u').style.width = `${G}%`; }
    const help = !!g.down(r); if (this.v.hp !== help) { this.v.hp = help; for (const e of [this.B.S, this.gg]) e.classList.toggle('help', help); this.B.S.querySelector('span').textContent = help ? '助ける' : '技'; this.gg.firstChild.textContent = help ? `${P ? 'A' : 'Z'}　家族を助ける` : this.v.gt; }
    // 今 かかって いる 物
    const st = [s.aid && now < s.aid.until && [`${s.aid.name}の助けで加速`, '#8ff0b8', 0], s.boss && r.tow > 0.6 && ['風よけ', '#8ff0b8', 0], r.guard && ['守りの光', '#fff3a6', r.guard], r.slow && ['足止め', '#b678ff', r.slow], r.cheer && ['鼓舞', '#ffcf3d', r.cheer], r.ram && ['突進', '#ff8a2e', r.ram]].filter(Boolean), sk = st.map((q) => q[0] + Math.ceil(q[2])).join(); if (this.v.st !== sk) { this.v.st = sk; this.st.innerHTML = st.map((q) => `<span style="--c:${q[1]}">${esc(q[0])} ${Math.ceil(q[2]) || ''}</span>`).join(''); }
    this.t('ct', this.ct.querySelector('b'), s.count && s.count < 4 ? String(s.count) : ''); if (s.count && s.count < 4 && this.v.cs !== s.count) { this.v.cs = s.count; g.snd('tick'); }
    if (this.m && now - this.m.at > 1500) { this.m = null; this.msg.style.opacity = 0; } if (this.skAt && now - this.skAt > 1000) { this.skAt = 0; this.sk.style.opacity = 0; }
  }
}
