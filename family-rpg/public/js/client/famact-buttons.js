// 横から見る 冒険の ボタン: 攻撃（A）・ジャンプ（B）は 今の 場所の まま、防御と 技を その そばに おく
//   防御・技の 場所は、攻撃・ジャンプの 場所から 決める（左手用・片手・自分で ならべた 時も、重ならない 近くへ）。PC では 出さない
const svg = (s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' stroke-linejoin='round' stroke-linecap='round'>${s}</svg>`)}")`;
const W = "fill='#fff' stroke='#241a2e' stroke-width='1.6'";
const ICON = {
  a: svg(`<path ${W} d='M26 3l3 3-1 6-12 12-5-5L23 5z'/><path ${W} d='M7 17l8 8-2.4 2-3-2.6L5.500 28.600 3.400 26.500 7.600 22.400 5 19.400z'/>`),
  b: svg(`<path ${W} d='M16 2.500L27 13.500h-6.500V21h-9v-7.500H5z'/><path ${W} d='M7 25.500q9-4 18 0l-1.500 3.500q-7.500-3-15 0z'/>`),
  g: svg(`<path ${W} d='M16 2.500q5.500 3.500 11.500 3.500 1 16-11.500 23.500Q3.500 22 4.500 6 10.500 6 16 2.500z'/><path d='M16 7v18Q8.500 19.500 8.300 9.500 12.500 9.300 16 7z' fill='#5bb8ff'/>`),
  s: svg(`<path ${W} d='M16 1.500l3.700 8.700 9.300-2-5.300 7.900 6.300 7.100-9.500-.6L18.700 31 14 23.400 5 26.500l3-9L1.500 11l9.300.2z'/><path d='M17.500 8.500l-6 9h4l-1.500 7 7-9.500h-4z' fill='#ff9d2e'/>`),
  k: svg(`<path ${W} d='M16 28.500C4 20 3 13.500 5.500 9.500c2.700-4 8-3 10.500 1 2.500-4 7.800-5 10.500-1 2.500 4 1.500 10.500-10.500 19z'/><path d='M16 24.500l-1.800-6.300-6.200.3 5.200-3.400-2-5.700 4.800 3.600 4.800-3.600-2 5.700 5.200 3.400-6.200-.3z' fill='#ff5a9d'/>`),
};
const NAME = { a: '攻撃', b: 'ジャンプ', g: '防御', s: '技', k: '絆技' };
export const BTN_CSS = `
body.famact-on #touch .tbtn{width:78px;height:78px}
body.famact-on #btn-a,body.famact-on #btn-b,#famact .fb{font-size:0;padding:0;background-repeat:no-repeat;background-position:50% 24%;background-size:36px 36px;text-shadow:0 1px 2px #000}
body.famact-on #btn-a::after,body.famact-on #btn-b::after,#famact .fb::after{content:'攻撃';position:absolute;left:0;right:0;bottom:12%;font:bold 13px/1 inherit;font-size:13px;color:#fff}
body.famact-on #btn-b::after{content:'ジャンプ';font-size:12px}
body.famact-on #btn-a{background-image:${ICON.a};background-color:rgba(196,54,44,.62)}
body.famact-on #btn-b{background-image:${ICON.b};background-color:rgba(38,104,196,.62)}
body.famact-on #btn-a.thin{background-color:rgba(196,54,44,.52)}body.famact-on #btn-b.thin{background-color:rgba(38,104,196,.52)}
body.famact-on #btn-a.on{background-color:rgba(255,150,96,.9)}body.famact-on #btn-b.on{background-color:rgba(130,196,255,.9)}
body.famact-on #btn-a,body.famact-on #btn-b,#famact .fb{transition:opacity .15s}body.famact-on #btn-a.thin,body.famact-on #btn-b.thin,#famact .fb.thin{opacity:.92}
#famact .fb{border-radius:50%;border:3px solid rgba(255,255,255,.75);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#famact .fb.g{background-image:${ICON.g};background-color:rgba(24,122,104,.66);background-size:32px 32px}#famact .fb.g::after{content:'防御'}
#famact .fb.g.thin{background-color:rgba(24,122,104,.54)}
#famact .fb.g.on{background-color:rgba(110,226,196,.92);border-color:#fff}
#famact .fb.s{background-image:${ICON.s};background-color:rgba(44,38,70,.72);border-color:transparent}#famact .fb.s::after{content:'技'}
#famact .fb.s.thin{background-color:rgba(44,38,70,.58)}#famact .fb.s.thin:not(.full)::after{color:#fff}
#famact .fb.s::before{content:'';position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(#ffcf3d calc(var(--g,0)*1%),rgba(255,255,255,.26) 0);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 7px),#000 calc(100% - 6px));mask:radial-gradient(closest-side,transparent calc(100% - 7px),#000 calc(100% - 6px))}
#famact .fb.s:not(.full){color:#c9c4d8}#famact .fb.s:not(.full)::after{color:#d5d0e2}
#famact .fb.s.full{background-color:rgba(236,128,22,.95);animation:famact-f .55s ease-in-out infinite alternate}
#famact .fb.s.used::before{animation:famact-u .5s ease-out}@keyframes famact-u{from{background:#fff;transform:scale(1.5);opacity:0}}
#famact .fb.k{background-image:${ICON.k};background-color:rgba(226,52,128,.96);border-color:#ffe45c;border-width:4px;animation:famact-f .4s ease-in-out infinite alternate}#famact .fb.k::after{content:'絆技'}#famact .fb.k.call{animation-duration:.2s}#famact .fb.k.in{animation:none;opacity:.55}
@keyframes famact-f{from{box-shadow:0 0 4px 1px #ffd95a}to{box-shadow:0 0 18px 7px #ffe88a;transform:scale(1.06)}}
`;

// まん中に 出す 1行（はば w・高さ h）が 丸い ボタン [{x, y, r}] に かくれない 高さ: かかる 時は、その ボタンの すぐ 上へ（上の 3分の1までは 行かない）
export function clearY(put, W, H, y, w, h) {
  const hit = (Y) => put.find((b) => Math.abs(b.x - W / 2) < w / 2 + b.r + 7 && Math.abs(b.y - Y) < h / 2 + b.r + 7);
  let Y = y; for (let n = 0, b; n < 8 && (b = hit(Y)); n++) Y = b.y - b.r - h / 2 - 8;
  return Y < H * 0.34 ? y : Y;
}
// 画面の はしの しるし（まん中 x, y・半径 r）が ボタンに かくれない 横の 場所。d … 物が 進む 向き（-1 なら 左へ よせる）
export function besides(put, x, y, r, d) {
  for (let n = 0, b; n < 8 && (b = put.find((q) => Math.hypot(q.x - x, q.y - y) < q.r + r + 3)); n++) x = b.x + d * (Math.sqrt(Math.max(0, (b.r + r + 4) ** 2 - (b.y - y) ** 2)));
  return x;
}
// 頭の 上の 名前（左の はし x・まん中の 高さ y）が、左上の ハートの 列（右の はし w・下の はし h）に かかる 時の こさ
export const nameAlpha = (box, x, y) => (box && x < box.w + 6 && y < box.h + 10 ? 0.25 : 1);

export class SideButtons {
  constructor(el, tap) {
    this.on = {}; this.val = -1; this.put = [];
    for (const k of ['g', 's', 'k']) {
      const b = this[k] = document.createElement('button'); b.className = `fb ${k}`; b.setAttribute('aria-label', NAME[k]);
      const set = (v) => { this.on[k] = v; b.classList.toggle('on', v); };
      b.addEventListener('touchstart', (e) => { e.preventDefault(); set(true); tap(k); }, { passive: false });
      for (const ev of ['touchend', 'touchcancel']) b.addEventListener(ev, () => set(false));
      el.append(b);
    }
    this.k.hidden = true;
    this.free = (e) => { if (!e.touches.length) this.off(); }; // 指が 1本も なければ、かならず はなした 事に
    for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, this.free);
  }
  close() { for (const id of ['btn-a', 'btn-b']) document.getElementById(id)?.classList.remove('thin'); for (const ev of ['touchend', 'touchcancel']) removeEventListener(ev, this.free); }
  off() { for (const k of ['g', 's', 'k']) { this.on[k] = false; this[k].classList.remove('on'); } }
  gauge(v) { v = Math.floor(v); if (v === this.val) return; if (v < this.val - 60) { this.s.classList.remove('used'); void this.s.offsetWidth; this.s.classList.add('used'); } this.val = v; this.s.style.setProperty('--g', v); this.s.classList.toggle('full', v >= 100); }
  // 絆技の ボタン: 0 … 出さない・1 … 使える・2 … 家族が さそって いる・3 … 参加した
  bond(v) { if (v === this.bd) return; this.bd = v; this.k.hidden = !v || !this.put.length; this.k.classList.toggle('call', v === 2); this.k.classList.toggle('in', v === 3); }
  // うすく する: 点 [x, y, 半径] が 下に ある ボタンだけ
  thin(l) {
    for (const b of [document.getElementById('btn-a'), document.getElementById('btn-b'), this.g, this.s]) { const q = b?.getBoundingClientRect(); if (!q?.width) continue; const X = q.left + q.width / 2, Y = q.top + q.height / 2, v = l.some(([x, y, r]) => Math.hypot(x - X, y - Y) < q.width / 2 + r); if (b.thin !== v) { b.thin = v; b.classList.toggle('thin', v); } }
  }
  // 場所: 防御は ジャンプの 上・技は 攻撃の 上。だめなら、ほかと 重ならない いちばん 近い 所
  place(W, H) {
    const c = (id) => { const q = document.getElementById(id)?.getBoundingClientRect(); return q?.width ? { x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.width / 2 } : null; };
    const A = c('btn-a'), B = c('btn-b'), S = c('stick'), key = [W, H, A?.x, A?.y, B?.x, B?.y, A?.r, B?.r].map((v) => Math.round(v || 0)).join();
    if (key === this.key) return; this.key = key;
    for (const k of ['g', 's']) this[k].hidden = !A || !B;
    this.put = [A, B].filter(Boolean);
    if (!A || !B) { this.k.hidden = true; return; }
    this.k.hidden = !this.bd;
    const z = Math.min(1.35, Math.max(0.8, A.r / 39)), put = [A, B], stick = S && !document.getElementById('stick').classList.contains('on') ? S : this.stick; this.stick = stick;
    for (const [k, base0, r0] of [['g', B, 33], ['s', A, 37], ['k', null, 38]]) { // 絆技（k）は、技の ボタンの 上が はじめの あて
      const base = base0 || put[3];
      const r = r0 * z, near = base.r + r + 9, want = { x: base.x, y: base.y - near }; let best = null;
      for (const q of k === 'k' ? [base, ...put] : [base, base === A ? B : A]) for (let i = 0; i < 24; i++) for (const far of [q.r + r + 9, q.r + r + 23, q.r + r + 49]) {
        const a = -Math.PI / 2 + (i * Math.PI) / 12, x = q.x + Math.cos(a) * far, y = q.y + Math.sin(a) * far;
        if (x < r + 7 || x > W - r - 7 || y < r + 50 || y > H - r - 7) continue;
        if (put.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + 7) || (stick && Math.hypot(stick.x - x, stick.y - y) < stick.r + r + 4)) continue;
        const v = Math.hypot(x - want.x, y - want.y) + Math.max(0, H - 236 - (y - r)) * 1.5; if (!best || v < best.v) best = { v, x, y };
      }
      const p = best || want; put.push({ ...p, r }); if (k !== 'k') this.put = put.slice();
      Object.assign(this[k].style, { width: `${2 * r}px`, height: `${2 * r}px`, left: `${Math.round(p.x - r)}px`, top: `${Math.round(p.y - r)}px` });
    }
  }
}
