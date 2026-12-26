// 横から見る 冒険の「ゲームオーバー」の まど: どこまで 進んだか・もう一度（同じ ★の 始めから）・広間へもどる
//   だれか 1人が「もう一度」を 選ぶと、みんなで 始まる。「広間へもどる」は その人だけ
export const OVER_CSS = `
body.famact-over #touch,body.famact-over #famact .fb,body.famact-over #famact .out{visibility:hidden}
#famact .gover{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;color:#fff;text-align:center;background:radial-gradient(ellipse at 50% 42%,rgba(40,12,34,.78),rgba(8,4,16,.95));animation:famact-g .45s ease-out}
@keyframes famact-g{from{opacity:0}}
#famact .gover h2{margin:0;font-size:min(13vw,18vh,64px);line-height:1.1;letter-spacing:.04em;color:#ffdf9a;-webkit-text-stroke:1px #5a1420;text-shadow:0 3px 0 #8a1f2c,0 6px 18px rgba(255,70,50,.65);animation:famact-t .5s cubic-bezier(.2,1.6,.4,1) .1s both}
@keyframes famact-t{from{transform:scale(1.9);opacity:0}}
#famact .gover .way{position:relative;width:min(400px,80vw);margin:min(7vh,46px) 0 6px}
#famact .gover .rail{height:14px;border-radius:9px;background:#2c2140;border:2px solid #fff;overflow:hidden}
#famact .gover .rail i{display:block;height:100%;width:0;background:linear-gradient(#ffe7a0,#ff9d2e);transition:width 1s cubic-bezier(.2,.8,.3,1) .35s}
#famact .gover .rail.boss i{background:linear-gradient(#ff9d8a,#e0342e)}
#famact .gover .num{font-size:17px;margin-top:9px;font-weight:bold}#famact .gover .num b{font-size:28px;color:#ffe45c;padding:0 3px}
#famact .gover .up{color:#8ff0c0;font-size:15px;min-height:1.3em}
#famact .gover .tip{color:#cfd6ff;font-size:14px;text-wrap:balance;margin:min(2.4vh,14px) 14px 0;max-width:520px}#famact .gover .tip span,#famact .gover .who span{display:inline-block}
#famact .gover .pick{display:flex;gap:14px;margin-top:min(4vh,26px);flex-wrap:wrap;justify-content:center}
#famact .gover button{position:static;min-width:150px;padding:13px 18px;font-size:18px;font-weight:bold;border-radius:14px}
#famact .gover button.re{background:rgba(226,96,24,.95)}#famact .gover button.sel{outline:3px solid #ffe45c;outline-offset:3px}
#famact .gover .who{font-size:13px;color:#d8d0e8;margin-top:10px;min-height:1.3em}
@media (max-height:430px){#famact .gover h2{font-size:42px}#famact .gover .way{margin-top:16px}#famact .gover button{padding:9px 18px}}
`;
// ｜ … ここでだけ 行を かえる（ことばの とちゅうで 折れない ように）
const TIPS = ['青い攻撃は、｜防御で防げる。｜赤い攻撃は、｜動いてよけよう。', '攻撃が当たる直前に｜防御を押すと、｜はじき返して｜技のゲージが｜大きくたまる。', '防御を続けると、｜たての力がへる。｜使い終わったら、｜すぐ離そう。', '技はボスにも｜よく効く。｜ひと休みのすきに｜使おう。', '後ろからの攻撃は、｜防御では防げない。｜囲まれる前に動こう。', '倒れた仲間にさわると、｜すぐ復活する。｜だれか1人が｜立っていれば、｜まだ終わらない。'];
const phrases = (el, t) => el.replaceChildren(...t.split('｜').map((w) => { const b = document.createElement('span'); b.textContent = w; return b; }));

export class SideOver {
  constructor(el, pick) {
    this.on = false; this.pick = pick; this.i = 0;
    const d = this.el = document.createElement('div'); d.className = 'gover'; d.hidden = true; el.append(d);
    d.innerHTML = '<h2>ゲームオーバー</h2><div class="way"><div class="rail"><i></i></div><div class="num"></div><div class="up"></div></div><div class="tip"></div><div class="pick"><button class="re">もう一度</button><button class="back">広間へもどる</button></div><div class="who"></div>';
    this.btns = [d.querySelector('.re'), d.querySelector('.back')];
    this.btns.forEach((b, i) => { for (const ev of ['touchstart', 'mousedown']) b.addEventListener(ev, (e) => { e.preventDefault(); this.i = i; this.go(); }, { passive: false }); });
  }
  show(o) {
    const q = (s) => this.el.querySelector(s), bar = q('.rail i'), boss = o.b !== undefined;
    this.on = true; this.el.hidden = false; document.body.classList.add('famact-over'); this.at = performance.now(); this.i = 0; this.sent = 0; this.mark();
    q('.rail').classList.toggle('boss', boss); bar.style.width = boss ? '100%' : '0';
    q('.num').innerHTML = boss ? '<span></span><b></b>％' : 'ボスの部屋まで、<b></b>％進んだ'; q('.num b').textContent = boss ? o.b : o.p; if (boss) q('.num span').textContent = `${o.boss}の残り体力 `;
    setTimeout(() => { bar.style.width = `${boss ? o.b : o.p}%`; }, 60);
    q('.up').textContent = o.up > 0 ? (boss && o.b <= 30 ? 'あと少し！前の挑戦より進んだ！' : '前の挑戦より進んだ！') : boss && o.b <= 25 ? 'あと少しだった！' : '';
    const l = o.solo ? TIPS.slice(0, 5) : TIPS; phrases(q('.tip'), l[(o.n - 1 + (boss ? 0 : 1)) % l.length]);
    phrases(q('.who'), o.solo ? '' : 'だれか1人が｜「もう一度」を選ぶと、｜全員で始めから');
  }
  hide() { if (!this.on) return; this.on = false; this.el.hidden = true; document.body.classList.remove('famact-over'); }
  mark() { this.btns.forEach((b, i) => b.classList.toggle('sel', i === this.i)); }
  // 出た すぐ後の 連打では 選ばない
  go() { const now = performance.now(); if (now - this.at < 650 || now - this.sent < 1500) return; this.sent = now; this.mark(); this.pick(this.i ? 'q' : 're'); }
  key(a) { if (a === 'a') this.go(); else if (['left', 'right', 'up', 'down'].includes(a)) { this.i = a === 'left' || a === 'up' ? 0 : 1; this.mark(); } }
  close() { this.hide(); this.el.remove(); }
}
