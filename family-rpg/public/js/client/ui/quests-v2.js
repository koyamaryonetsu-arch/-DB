// より道 2.0「攻めの クエスト」の クエストの 画面（docs/plan-quests-v2.md。表と きまりは shared/data/quests-v2.js）
//   ・qvSection(g) … クエストの 画面（右の 見本）に「受けている」「見つけた（あとで）」「おわった」・もらった 称号
//   ・qvView(menu) … 「クエスト」を えらんだ 時: 受けて いる 物を えらぶと「やめる？」（サーバーの world/quests-v2.js の qvMenu）
import { el, toast, confirmBox } from './dom.js';
import { qvScreen, qvTitles } from '../../shared/data/quests-v2.js';
import { VEHICLES } from '../../shared/data/vehicles.js';

// ごほうびに 乗り物が ある クエスト: 1行 足す
const rideLine = (q) => (VEHICLES[q.ride] ? `\nごほうび：乗り物「${VEHICLES[q.ride].name}」` : '');

const CSS = `
.qv-list .qh { color: var(--muted); font-size: 0.9em; margin: 0 0 0.25em 1.2em; white-space: pre-line; }
.qv-list .qg { color: var(--muted); font-size: 0.85em; margin-top: 0.3em; }
.qv-view .detail { white-space: pre-line; line-height: 1.6; }
`;
function addCss() {
  if (typeof document === 'undefined' || document.getElementById('qv-css')) return;
  const st = document.createElement('style');
  st.id = 'qv-css';
  st.textContent = CSS;
  document.head.append(st);
}

// クエストの 画面の まとまり（何も ない 時は null）
export function qvSection(g) {
  addCss();
  const c = g.me;
  const sc = qvScreen(c);
  if (!sc.active.length && !sc.found.length && !sc.done.length) return null;
  const box = el('div', { class: 'qv-list' });
  box.append(el('h3', { style: { marginTop: '0.6em' }, text: '寄り道（出会い・手配書）' }));
  const group = (label, list, row) => {
    if (!list.length) return;
    box.append(el('div', { class: 'qg', text: label }));
    for (const q of list) row(q);
  };
  group('受けている', sc.active, (q) => {
    box.append(el('div', { class: 'kv' }, el('span', {}, el('i', { class: 'qdot sub' }), q.name)));
    box.append(el('div', { class: 'qh', text: q.text + rideLine(q) }));
  });
  group('見つけた（後で）', sc.found, (q) => {
    box.append(el('div', { class: 'kv' }, el('span', { class: 'muted' }, el('i', { class: 'qdot ask' }), q.name)));
    box.append(el('div', { class: 'qh', text: q.text + rideLine(q) }));
  });
  group('おわった', sc.done, (q) => box.append(el('div', { class: 'kv' }, el('span', { class: 'muted', text: q.name }), el('span', { class: 'good', text: `称号「${q.title}」` }))));
  if (sc.active.length) box.append(el('div', { class: 'small muted', text: '「クエスト」を選ぶと、受けているクエストをやめられる（後で、続きからできる）。' }));
  return box;
}

// 「クエスト」を えらんだ 時の 画面（受けて いる 物を えらぶと やめる）。より道が ない 時は null
export function qvView(menu, more = null) {
  addCss();
  const g = menu.game;
  const sc = qvScreen(g.me);
  if (!sc.active.length && !sc.found.length && !sc.done.length) return null;
  const box = el('div', { class: 'items-view qv-view' });
  const detail = el('div', { class: 'detail item-detail' });
  const rows = [
    ...sc.active.map((q) => ({ label: `受けている：${q.name}`, value: `${q.quit ? 'a' : 'n'}:${q.id}`, q })),
    ...sc.found.map((q) => ({ label: `見つけた：${q.name}`, value: `f:${q.id}`, q })),
    ...sc.done.map((q) => ({ label: `終わった：${q.name}`, value: `d:${q.id}`, q })),
    ...(more ? [{ label: '困っている人を見る（地図のしるし）', value: 'ask' }] : []),
  ];
  const titles = qvTitles(g.me);
  const show = (it) => {
    detail.textContent = '';
    if (!it) return;
    if (it.value === 'ask') { detail.textContent = 'まだ受けていない、たのまれごとの人を見る。'; return; }
    const q = it.q;
    if (it.value.startsWith('a:')) detail.textContent = `${q.text}${rideLine(q)}\n（選ぶと、このクエストをやめられる。やめても、後で続きからできる）`;
    else if (it.value.startsWith('f:') || it.value.startsWith('n:')) detail.textContent = q.text + rideLine(q);
    else detail.textContent = `もらった称号：「${q.title}」${VEHICLES[q.ride] ? `\nもらった乗り物：「${VEHICLES[q.ride].name}」` : ''}${titles.length > 1 ? `\n（称号は、全部で${titles.length}つ）` : ''}`;
  };
  const m = menu.mkSub({
    items: rows,
    onMove: (it) => show(it),
    onSelect: (it) => {
      if (it.value === 'ask') { more?.(); return; }
      if (!it.value.startsWith('a:')) return;
      menu.sub?.blur();
      confirmBox(g.input, `「${it.q.name}」をやめますか？\n（後で、続きからできる）`, 'やめる', '続ける', menu.sfx).then(async (ok) => {
        if (ok && menu.root) {
          const r = await menu.menuCall({ t: 'menu', action: 'qv', op: 'quit', id: it.value.slice(2) });
          if (r?.text) toast(r.text);
        }
        if (menu.root) menu.redraw();
      });
    },
  });
  box.append(el('div', { class: 'small gold', text: '寄り道（出会い・手配書）' }), m.root, detail);
  return box;
}
