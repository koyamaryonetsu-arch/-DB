// 第5部 第3章 第4幕（第159回 物語の 係）: 家族 みんなで 答える 1歩（台本の ['together', { kind, … }]。サーバーは shared/world/together.js）
//   shout … 大きな ボタン 1つ。だれかが おすたびに、その 人の 声が 画面に 出る（みんなの 画面で 重なる）
//   land … みんなの 画面に 同時に 名前の 窓（name-land.js）/ pick … 案から 1つ。決めるのは はじめた 人、ほかの 人は「これがいい！」の 手を 上げる
//   stand … 立つ 所を 1人ずつ 選ぶ（第6部。だれが 何を 選んだかは 出さない）
//   先に 答えた 人・もう 締めきった 所には「待って いる」の 小さな 札だけ
import { el, ListMenu } from './dom.js';
import { nameLandUI, closeNameLand } from './name-land.js';

let open = null; // 今 開いて いる 物 { n, end, votes }
let over = null; // もう 締めきった 所（読むのが おそくて、あとから 来た 時は 開かない）
const ui = () => document.getElementById('ui');
const key = (m) => `${m.runId}#${m.n}`;
const waitNote = (text) => el('div', { class: 'land-ui wait together-wait' }, el('div', { class: 'win land-wait', text }));

export function closeTogether() { const o = open; open = null; o?.end(); }

// もどり値 … 答え（締めきられたら undefined）
export function togetherUI(g, o, msg) {
  closeTogether();
  if (over === key(msg)) return Promise.resolve(undefined);
  const mine = msg.by === g.sid;
  let note = null, menu = null, box = null;
  const p = new Promise((resolve) => {
    const drop = () => { menu?.blur(); menu = null; box?.remove(); box = null; note?.remove(); note = null; };
    open = { k: key(msg), end: () => { drop(); if (o.kind === 'land') closeNameLand(); resolve(undefined); }, votes: () => {} };
    const answer = (v) => { drop(); resolve(v); };
    const list = (cls, items, onSelect, onCancel, head) => {
      menu?.blur(); box?.remove();
      menu = new ListMenu(g.input, { items, sound: (s) => g.audio.sfx(s), back: null, onSelect: (it) => onSelect(it.value), onCancel });
      box = el('div', { class: `win choice together ${cls}` }, head ? el('div', { class: 'q', text: head }) : null, menu.root);
      ui().append(box);
      menu.focus();
    };
    if (msg.spectator) { note = waitNote(o.kind === 'stand' ? 'みんなを、待っている…' : o.kind === 'shout' ? 'みんなの声を、待っている…' : 'みんなの名前を、待っている…'); ui().append(note); open.watch = true; return; }
    if (o.kind === 'shout') { list('shout', [{ label: o.label, value: 1 }], answer, () => {}); return; }
    if (o.kind === 'stand') { list('stand', o.opts.map((label, i) => ({ label, value: i })), answer, () => {}, 'どこに立つ？'); return; }
    if (o.kind === 'land') { nameLandUI(g, o.key, { who: g.me?.name, any: true }).then(answer); return; }
    // 案から 1つ
    const items = o.ideas.map((e, i) => ({ label: `「${e.n}」`, right: e.by.join('・'), value: i })), hands = el('div', { class: 'together-hands' });
    const show = () => {
      list('pick', items, (i) => { if (mine) sure(i); else { g.audio.sfx('item'); g.net.send({ t: 'ack', runId: msg.runId, n: msg.n, vote: i }); } }, () => {}, mine ? 'みんなの案だ。\nどれに決める？' : `みんなの案だ。いいと思う物を\n選ぼう！（決めるのは、${msg.who}）`);
      box.append(hands);
    };
    const sure = (i) => { list('pick', [{ label: 'これに決める！', value: 1 }, { label: 'もう一度、見る', value: 0 }], (v) => { if (v) answer(i); else show(); }, show, `「${o.ideas[i].n}」`); box.append(hands); };
    open.votes = (vs) => { hands.textContent = o.ideas.map((e, i) => [e, vs.filter((v) => v.i === i).map((v) => v.name)]).filter(([, l]) => l.length).map(([e, l]) => `${l.join('・')}：「${e.n}」がいい！`).join('\n'); };
    show();
  });
  return p.finally(() => { if (open?.k === key(msg)) open = null; });
}

// サーバーからの 知らせ（だれかが 答えた・手を 上げた・締めきり）
const at = [[50, 34], [26, 46], [74, 46], [38, 58], [62, 58]];
let nth = 0;
export function onTogether(g, m) {
  if (m.votes) { open?.votes(m.votes); return; }
  if (m.end) { over = key(m); if (open?.k === key(m)) closeTogether(); return; }
  if (m.by && m.by === g.me?.name) { if (g.ackRun?.runId === m.runId) { g.ackRun = null; g.watchRun = m.runId; } } // 自分は 答えた。あとは 家族を 待って いる（「止まった」では ない）
  if (!m.text) return;
  const [x, y] = at[nth++ % at.length], v = el('div', { class: 'voice17' }, el('b', { text: m.text }), el('i', { text: m.by }));
  v.style.left = `${x}%`; v.style.top = `${y}%`;
  document.getElementById('fx').append(v); const half = v.offsetWidth / 2 + 6; v.style.left = `clamp(${half}px, ${x}%, calc(100% - ${half}px))`; // 長い 声も はしで 切れない
  g.audio.sfx('item');
  setTimeout(() => v.remove(), 2600);
}
