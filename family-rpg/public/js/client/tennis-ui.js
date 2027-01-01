// テニスの えらぶ 画面: 遊び方 → コート（★）→ したく（組分け・技・職業と 装備）→ 説明 ／ 結果
//   わくの 動き・まど・見た目は レースの 画面（race-ui.js）と 同じ 物
import { COURTS, TENNIS_FORMS, GOAL, CPU_LV, lvOf } from '../shared/data/tennis.js';
import { jobSign, HUES } from '../shared/data/job-signs.js';
import { timeText } from '../shared/data/fd-record.js';
import { colorOf } from './render/race-view.js';
import { pickArt } from './render/tennis-court.js';
import { RaceUi, el, esc } from './race-ui.js';
import { tierLines, tierOf } from '../shared/data/job-tier.js';
import { TIER_COLORS } from './fd-kit.js';

export const TEAMS = [['青組', '#5c94ff'], ['赤組', '#ff5a4a']];
const MORE = `
#tennis .tm2{flex:1;min-height:0;display:flex;gap:8px}#tennis .tm2 .c{flex:1;flex-direction:column;padding:.6em .8em;gap:.45em;border-color:var(--k)}#tennis .ld li{padding-left:4.7em}#tennis .tm2 .c>b{color:var(--k);font-size:1.15em;text-shadow:0 1px 0 #000}
#tennis .tm2 button{font:inherit;color:#fff;text-align:left;padding:.5em .7em;border:2px solid rgba(255,255,255,.3);border-left:5px solid var(--p);border-radius:8px;background:rgba(40,34,72,.85);display:flex;justify-content:space-between;gap:.5em;white-space:nowrap;touch-action:manipulation}#tennis .tm2 button i{font-style:normal;color:#ffe07a;font-size:.86em}#tennis .tm2 button.me{background:rgba(96,74,24,.86)}
#tennis .tr b{display:inline-block;margin-right:.8em}
@media(orientation:landscape) and (max-height:520px){#tennis .tm2 .c{flex-flow:row wrap;align-content:flex-start;padding:.4em .7em;gap:.35em}#tennis .tm2 .c>b{flex-basis:100%}#tennis .tm2 button{flex:0 1 calc(50% - .2em);padding:.35em .6em}#tennis .tm2.boss button{flex-basis:calc(33.3% - .3em)}#tennis .skl{padding:.4em .7em}#tennis .lg button{min-height:34px;padding:.3em .2em}}
#tennis .lv{flex-wrap:nowrap}#tennis .lv b{color:#ffd25a}#tennis .lg{display:flex;gap:6px;flex:1;max-width:440px}#tennis .lg button{flex:1;padding:.5em .2em;min-height:40px;white-space:nowrap}#tennis .ru .go{margin-left:auto}#tennis .skl{padding:.6em .8em;flex-direction:column;gap:.2em}
#tennis .tb div{grid-template-columns:.8em 1fr 6em 8em;max-height:80px}#tennis .tb small{grid-column:2/-1;font-size:.74em;color:#cfd6ea;white-space:normal;line-height:1.35}#tennis .tb small i{display:inline-block;white-space:nowrap;font-style:normal;margin-right:.9em}@media(max-width:370px){#tennis .tb small{font-size:.66em}#tennis .tb small i{margin-right:.7em}}#tennis .sc{font-size:2.6em;font-weight:900;font-style:italic;text-align:center;line-height:1.1;text-shadow:0 2px 0 #120e24}#tennis .sc i{font-size:.5em;margin:0 .5em;color:#cfd6ea}
@media(max-width:350px){#tennis .ld{font-size:13px;max-width:98%}}@media(orientation:portrait){#tennis .tm2.boss{flex:none}#tennis .tb div{grid-template-columns:.6em 1fr 4.6em 6.4em}#tennis .seg .who{flex-basis:100%}}
`;
const HELP = (boss, k = null) => [['動く', '球の落ちる印へ走る'], ['打つ', boss ? '印の輪が重なる時に1回だけ押す。連打は弱い球' : '印の輪が重なる時に押すと、強い球'], ['ねらう', boss ? '打つ時に左右を入れて、ボスのいない所へ' : '打つ時に、左右や前後を入れる'], ['左の球', '自動でバックハンドになる'], ['ドロップ', `${boss ? '後ろにいるボスの手前へ落とす' : '後ろの相手の手前へ落とす'}${k ? `（${k[0]}）` : ''}`], ['前に出る', '高い球は、はずむ前にスマッシュ'], ['高く打つ', `前に出た${boss ? 'ボス' : '相手'}の頭をこえる`], ['技', `打つとたまる。満タンで使える${k ? `（${k[1]}）` : ''}`]];
const LINES = { vs: '落としたら相手の1点', boss: 'ボスが返せなかった球だけが効く' };
export class TennisUi extends RaceUi {
  get cssText() { return super.cssText.replaceAll('#race', '#tennis') + MORE; }
  get word() { return 'テニス'; }
  scene() { return null; }
  thumb(star, boss) { const k = `${star}${boss ? 'b' : ''}`; let c = this.th.get(k); if (!c) this.th.set(k, c = pickArt(star, 300, 210, boss ? 'boss' : 'vs', 1)); const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o; }
  mode(s) {
    const host = s.host === s.me, o = s.opt, H = s.ps.get(s.host), n = [...s.ps.values()].filter((p) => !p.away).length;
    this.H('テニス', host ? '遊び方を選ぶ' : `${H?.name || ''}が選んでいます　${o.mode === 'boss' ? 'ボスに挑む' : '家族で対戦'}　${'★'.repeat(o.star)} ${COURTS[o.star - 1].name}`);
    const two = el('div', 'grow two'), go = (mode) => () => { if (!host) return; this.step = 'course'; this.opt({ mode }); };
    const how = n < 2 ? 'コンピューターと1対1' : n < 3 ? '1対1' : n < 4 ? '2対2（1人分はコンピューター）' : n < 5 ? '2対2' : '2対3';
    const a = this.card(o.mode === 'vs' ? 'sel' : '', this.thumb(1), `<div class="nn">家族で対戦</div><div class="mm">${how}。先に${GOAL}点で勝ち</div>`, go('vs')), b = this.card(o.mode === 'boss' ? 'sel' : '', this.thumb(1, 1), `<div class="nn">ボスに挑む</div><div class="mm">${n > 1 ? `${n}人全員で力を合わせる` : '1人で挑む練習'}。球を落とすとハートが減る</div>`, go('boss'));
    two.append(a, b); this.box.append(two); if (!host) return; this.cards = [a, b]; this.sel = o.mode === 'boss' ? 1 : 0;
  }
  course(s) {
    const o = s.opt, boss = o.mode === 'boss'; this.H('コートを選ぶ', boss ? 'ボスに挑む' : '家族で対戦'); const five = el('div', 'grow five');
    COURTS.slice(0, s.best.length).forEach((c, i) => { const off = c.star > s.top, t = s.best[i], q = el('canvas'); if (off) { q.width = 60; q.height = 42; const x = q.getContext('2d'); x.fillStyle = '#1c1836'; x.fillRect(0, 0, 60, 42); x.fillStyle = '#98a0ba'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.fillText('？', 30, 28); }
      const b = this.card(`${off ? 'off' : ''}${c.star === o.star ? ' sel' : ''}`, off ? q : this.thumb(c.star, boss), `<div class="ss">${'★'.repeat(c.star)}</div><div class="nn">${off ? '？？？' : boss ? c.boss : c.name}</div><div class="mm">${off ? `★${c.star - 1}のボスに勝つと開く` : boss ? c.name : c.sub}</div>${boss && t && !off ? `<div class="bb">最速 ${timeText(t)}</div>` : ''}`, () => { if (off) { this.g.snd('cancel'); return; } if (this.g.st.opt.star === c.star) this.go(); else this.opt({ star: c.star }); }); five.append(b); this.cards.push(b); if (c.star === o.star) this.sel = i; });
    this.box.append(five); const d = this.seg(); this.btn(d, '戻る', () => { this.step = 'mode'; this.show(this.g); }); d.append(el('span', 'sp0')); this.btn(d, 'これに決める', () => this.go(), 'go');
  }
  // したく: 組分け（えらぶ 人が、名前を おして うつす）・自分の 技・職業と 装備
  ride(s) {
    const my = s.my, host = s.host === s.me, free = host && !my.ok /* 組も 強さも、「準備よし」を おすまで かえられる */, o = s.opt, C = COURTS[o.star - 1], boss = o.mode === 'boss', S = jobSign(my.job), more = tierLines('tennis', my.job, S.form), hs = [...s.ps.values()].filter((p) => !p.cpu && !p.away); this.H(boss ? C.boss : '組分け', boss && innerWidth < 380 ? `★${o.star}` : `${'★'.repeat(o.star)} ${C.name}`);
    const box = el('div', `tm2${boss ? ' boss' : ''}`), chip = (p, tap) => { const b = el('button', p === my ? 'me' : '', `<span>${esc(p.name)}</span><i>${p.ok ? '決定' : ''}</i>`); b.style.setProperty('--p', colorOf(p)); if (tap) { b.addEventListener('click', () => this.move1(p.i)); this.btns.push(b); } else b.disabled = true; return b; };
    const T = boss ? [hs.map((p) => p.i)] : o.teams; T.forEach((l, k) => { const c = el('div', 'c', boss ? '<b>挑む仲間</b>' : `<b>${TEAMS[k][0]}</b>`); c.style.setProperty('--k', boss ? '#ffd25a' : TEAMS[k][1]); for (const i of l) { const p = s.ps.get(i); if (p) c.append(chip(p, free && !boss && hs.length > 2)); } if (!boss && l.length < T[1 - k].length && hs.length < 5) c.append(el('div', 'mm', 'コンピューター')); box.append(c); }); this.box.append(box);
    this.box.append(el('div', 'mm', boss ? LINES.boss : free && hs.length > 2 ? '名前を押すと、組を移せる' : LINES.vs)); const k = el('div', 'c skl', `<div><b style="color:${HUES[S.hue][1]}">技　${esc(S.name)}</b></div><div class="mm">${(boss && TENNIS_FORMS[S.form].boss) || TENNIS_FORMS[S.form].line}</div>${more.length ? `<div class="mm tr" style="color:${TIER_COLORS[tierOf(my.job)]}">${more.map((t) => `<b>＋${t}</b>`).join('')}</div>` : ''}`); this.box.append(k);
    if (!boss && hs.length % 2 && hs.length < 5) this.level(s, free);
    const d = this.seg(); this.bar = el('span', 'mm'); d.append(this.bar, el('span', 'sp0')); this.back = null; if (free) this.back = this.btn(d, '戻る', () => { this.g.ev(['back']); this.g.send(true); }); if (free && !boss && hs.length > 1) this.btn(d, 'くじで決める', () => { this.g.ev(['T']); this.g.send(true); this.g.snd('cursor'); }); if (s.kit && !my.ok) this.btn(d, '職業と装備', () => this.kit()); const b = this.btn(d, my.ok ? '家族を待っています' : '準備よし', () => this.ok(), 'go'); b.disabled = !!my.ok;
  }
  // コンピューターの 強さ（人数が 合わない 時だけ。えらぶ 人の 画面では ボタン・ほかの 人には 今の 強さ）
  level(s, tap) {
    const o = s.opt, W = this.wantO, v = lvOf(W && performance.now() - W.at < 1500 ? W.o.cpu : o.cpu), at = o.teams[0].length < o.teams[1].length ? 0 : 1, d = el('div', 'seg lv', `<span>${o.teams[at].includes(s.me) ? '味方' : '相手'}の<wbr>コンピューター</span>`);
    if (tap) { const g = el('div', 'lg'); CPU_LV.forEach((t, i) => this.btn(g, t, () => this.opt({ cpu: i }), i === v ? 'sel' : '')); d.append(g); } else d.append(el('b', '', CPU_LV[v])); this.box.append(d);
  }
  move1(i) { this.g.ev(['t', i]); this.g.send(true); this.g.snd('cursor'); }
  kit() { const g = this.g, k = g.st.kit; g.snd('confirm'); g.game.fdKit.openRace({ game: 'tennis', sub: '決めると、テニスの画面へ戻る', base: { ...g.game.me, job: k.job, equip: k.equip, lookEquip: k.lookEquip }, pick: k.pick, leftMs: () => (g.st?.untilAt || 0) - performance.now(), send: (pick) => { g.ev(['k', pick]); g.send(true); } }); }
  load(s) { const G = s.G, c = COURTS[G.star - 1], boss = G.mode === 'boss'; this.box.append(el('div', 'ld', `<span class="ss">${'★'.repeat(G.star)}</span> <b style="font-size:1.4em">${boss ? c.boss : c.name}</b><br><span class="mm">${boss ? c.name : c.sub}</span><ul>${HELP(boss, this.g.game.input.pad?.on ? ['Yボタン', 'XかRT'] : this.g.hud.touchy() ? null : ['Vキー', 'Cキー']).map(([k, t]) => `<li><b>${k}</b>${t}</li>`).join('')}</ul>`)); }
  result(s) {
    const R = s.res, boss = R.mode === 'boss', name = (i) => esc(s.ps.get(i)?.name || ''), port = innerHeight > innerWidth, C = COURTS[R.star - 1];
    const d0 = el('div', `hd${boss && !R.win ? ' lose' : ''}`, `<span>${boss ? (R.win ? `${C.boss}に勝った！` : `${C.boss}に負けた…`) : `${TEAMS[R.win][0]}の勝ち！`}</span>`); this.box.append(d0); const w = Math.max(160, d0.clientWidth - (port ? 148 : 170)), n = d0.firstChild.offsetWidth; if (n > w) d0.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(d0).fontSize) * w) / n)}px`;
    this.box.append(el('div', 'sc', boss ? (R.win ? timeText(Math.round(R.ms / 1000)) : `<span style="font-size:.6em">あと ${R.left}%</span>`) : `<span style="color:${TEAMS[0][1]}">${R.score[0]}</span><i>対</i><span style="color:${TEAMS[1][1]}">${R.score[1]}</span>`));
    if (s.prac) this.box.append(el('div', 'nw', '<b>練習　おわり</b>　<span style="color:#cfd6ea">記録とごほうびはなし</span>')); else if (R.short) this.box.append(el('div', 'nw', '<span style="color:#cfd6ea">すぐに終わった対戦なので、宝箱はなし</span>')); else if (R.news.includes(s.me)) this.box.append(el('div', 'nw', `${'★'.repeat(R.star + 1)}「${COURTS[R.star].name}」が開いた！`)); else if (R.rec[s.me]) this.box.append(el('div', 'nw', '新記録！')); else this.box.append(el('div', 'nw', `<span style="color:#cfd6ea">いちばん続いた打ち合い　${R.top}回</span>`));
    const tb = el('div', 'tb'); for (const [i, hits, justs, team, top, smash, fine, long] of R.l.slice().sort((a, b) => (boss ? 0 : (a[3] !== R.win) - (b[3] !== R.win)) || b[1] - a[1])) { const o = s.ps.get(i); if (!o) continue; const r = el('div', i === s.me ? 'me' : '', `<b></b><span>${name(i)}</span><span class="p">${hits}打</span><span class="t">強い球 ${justs}</span><small>${[`最速 ${top || 0}km/h`, `ラリー ${long || 0}回`, `スマッシュ ${smash || 0}`, `ファインプレー ${fine || 0}`].map((t) => `<i>${t}</i>`).join('')}</small>`); r.style.setProperty('--k', boss ? colorOf(o) : TEAMS[team][1]); tb.append(r); } this.box.append(tb);
    const d = this.seg(); d.append(el('span', 'sp0')); if (s.host !== s.me) { d.append(el('span', 'mm', `${name(s.host)}を待っています`)); return; } const ev = (e) => () => { this.g.ev([e]); this.g.send(true); this.g.snd('confirm'); }; this.btn(d, 'もう一度', ev('M')); this.btn(d, !s.prac && s.won ? '広間へ（宝箱）' : '広間へ', ev('E'), 'go');
  }
  move(a) { if (this.g.st.ph === 'ride' && (a === 'up' || a === 'down')) a = a === 'up' ? 'left' : 'right'; super.move(a); }
  early(s) { return !!s.G && this.g.srv() < s.G.t0 - 2200; }
  update(g, now) {
    const s = g.st, P = g.game.input.pad; if (this.still && !P?.dir?.x && !P?.dir?.y) this.still = false; if (!!P?.on !== !!this.padOn) { this.padOn = !!P?.on; this.ring = this.padOn; if (this.navs() && s.ph !== 'race') this.show(g); this.mark(); } if (s.ph === 'race' && !this.box.hidden && !this.early(s)) this.box.hidden = true;
    if (this.bar && now - (this.at || 0) > 250) { this.at = now; const n = s.untilAt ? Math.max(0, Math.ceil((s.untilAt - now) / 1000)) : 0; this.bar.textContent = n && n < 30 ? `あと${n}秒で始まる` : ''; }
  }
}
